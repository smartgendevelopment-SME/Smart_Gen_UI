'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  ConciergeBell,
  Headphones,
  Info,
  Loader2,
  Mail,
  MailCheck,
  Package,
  Phone,
  RefreshCw,
  Shield,
  Wrench,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { useIsMounted } from '@/hooks/useIsMounted';
import { useResendCountdown } from '@/hooks/useResendCountdown';
import { maskEmail } from '@/lib/auth/passwordRecovery';
import { resendVerificationEmail, verifyEmailCode } from '@/lib/auth/registerService';
import { clearRegisterDraft, useRegisterStore } from '@/store/registration/registerStore';

interface StepVerifyProps {
  onBackToAccount: () => void;
  onGoToRole: () => void;
  onVerified?: () => void;
}

const OTP_LENGTH = 6;

const ROLE_META: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  ADMIN: { label: 'Admin', icon: Shield },
  MANAGER: { label: 'Manager', icon: Shield },
  FRONT_DESK: { label: 'Front Desk', icon: ConciergeBell },
  TECHNICIAN: { label: 'Technician', icon: Wrench },
  STAFF: { label: 'Staff', icon: Package },
  CUSTOMER: { label: 'Customer', icon: Headphones },
};

export function StepVerify({ onBackToAccount, onGoToRole, onVerified }: StepVerifyProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const mounted = useIsMounted();

  const email = useRegisterStore((s) => s.createdEmail || s.email);
  const phone = useRegisterStore((s) => s.phone);
  const userId = useRegisterStore((s) => s.createdUserId);
  const role = useRegisterStore((s) => s.role);
  const resendAvailableAt = useRegisterStore((s) => s.resendAvailableAt);
  const pendingVerifyCode = useRegisterStore((s) => s.pendingVerifyCode);
  const emailVerified = useRegisterStore((s) => s.emailVerified);
  const setResendCooldown = useRegisterStore((s) => s.setResendCooldown);
  const setPendingVerifyCode = useRegisterStore((s) => s.setPendingVerifyCode);
  const markEmailVerified = useRegisterStore((s) => s.markEmailVerified);

  const [code, setCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isVerifiedUI, setIsVerifiedUI] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const submitLockRef = useRef(false);
  const autoVerifyAttemptedRef = useRef(false);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { remainingSeconds, formatted, isActive: isCooldownActive } =
    useResendCountdown(resendAvailableAt);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDevOtp(window.sessionStorage.getItem('smartgen_dev_otp'));
    }
  }, [isResending]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const tx = useCallback(
    (key: string, fallback: string) => (mounted ? t(key, fallback) : fallback),
    [mounted, t],
  );

  const roleMeta = ROLE_META[role ?? 'TECHNICIAN'] ?? ROLE_META.TECHNICIAN;
  const RoleIcon = roleMeta.icon;
  const displayRoleTitle =
    role && mounted ? t(`register.roles.${role}.title`, roleMeta.label) : roleMeta.label;

  const submitCode = useCallback(
    async (rawCode: string) => {
      const cleanCode = rawCode.replace(/\D/g, '').slice(0, OTP_LENGTH);
      if (cleanCode.length !== OTP_LENGTH) {
        setErrorMessage(
          tx('register.verify.codeIncomplete', 'Please enter all 6 digits of the verification code.'),
        );
        return;
      }

      if (submitLockRef.current || isVerifying || isVerifiedUI || attemptsLeft === 0) {
        return;
      }

      if (!email || !userId) return;

      submitLockRef.current = true;
      setIsVerifying(true);
      setErrorMessage(null);
      setStatusMessage(null);

      try {
        const res = await verifyEmailCode({
          userId,
          email,
          code: cleanCode,
        });

        if (res.ok) {
          markEmailVerified(res.registrationToken ?? null);
          setIsVerifiedUI(true);
          toast.success(tx('register.verify.verifiedTitle', 'Email verified!'));
          advanceTimerRef.current = setTimeout(() => {
            if (onVerified) {
              onVerified();
            } else {
              clearRegisterDraft();
              router.push('/login');
            }
          }, 900);
          return;
        }

        if (res.cooldownSeconds) {
          setResendCooldown(res.cooldownSeconds);
        }

        if (res.code === 'CODE_INVALID') {
          const left = typeof res.attemptsLeft === 'number' ? res.attemptsLeft : null;
          setAttemptsLeft(left);
          setCode('');
          if (left === 0) {
            setErrorMessage(
              tx(
                'register.verify.noAttemptsLeft',
                'No attempts remaining. Please request a new code.',
              ),
            );
          } else if (left !== null) {
            const suffix = mounted
              ? t(
                  left === 1
                    ? 'register.verify.attemptsLeftOne'
                    : 'register.verify.attemptsLeftOther',
                  { count: left },
                )
              : `${left} attempt${left === 1 ? '' : 's'} remaining.`;
            setErrorMessage(`${tx('register.verify.codeIncorrect', 'Code is incorrect')}. ${suffix}`);
          } else {
            setErrorMessage(tx('register.verify.codeIncorrect', 'Code is incorrect'));
          }
          return;
        }

        if (res.code === 'CODE_EXPIRED') {
          setCode('');
          setErrorMessage(
            tx(
              'register.verify.codeExpired',
              'This code has expired. Please request a new code.',
            ),
          );
          return;
        }

        if (res.code === 'TOO_MANY_ATTEMPTS') {
          setCode('');
          setErrorMessage(
            tx(
              'register.verify.tooManyAttempts',
              'Too many attempts. Please wait before trying again.',
            ),
          );
          return;
        }

        setErrorMessage(res.message);
      } catch {
        setErrorMessage(tx('register.verify.codeIncorrect', 'Code is incorrect'));
      } finally {
        submitLockRef.current = false;
        setIsVerifying(false);
      }
    },
    [
      attemptsLeft,
      email,
      isVerifiedUI,
      isVerifying,
      markEmailVerified,
      mounted,
      onVerified,
      router,
      setResendCooldown,
      t,
      tx,
      userId,
    ],
  );

  // Support verification link return (?code=... / ?token=... stripped from URL and held only in memory)
  useEffect(() => {
    if (!pendingVerifyCode || !userId || !email || autoVerifyAttemptedRef.current || emailVerified) {
      return;
    }
    const digits = pendingVerifyCode.replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (digits.length === OTP_LENGTH) {
      autoVerifyAttemptedRef.current = true;
      setPendingVerifyCode(null);
      const timer = setTimeout(() => {
        setCode(digits);
        void submitCode(digits);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [email, emailVerified, pendingVerifyCode, setPendingVerifyCode, submitCode, userId]);

  const handleOtpChange = (nextValue: string) => {
    const digits = nextValue.replace(/\D/g, '').slice(0, OTP_LENGTH);
    setCode(digits);
    if (errorMessage) setErrorMessage(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitCode(code);
  };

  const handleResend = async () => {
    if (isResending || isCooldownActive || !email || !userId) return;
    setIsResending(true);
    setErrorMessage(null);
    setStatusMessage(null);

    const res = await resendVerificationEmail({ userId, email });
    // Honor server cooldown when provided; default to 45 s otherwise
    setResendCooldown(res.cooldownSeconds ?? 45);
    if (res.ok) {
      setAttemptsLeft(null);
      setCode('');
      setStatusMessage(
        tx(
          'register.verify.resentSuccess',
          'A new verification code has been sent to your email.',
        ),
      );
    } else {
      setErrorMessage(res.message);
    }
    setIsResending(false);
  };

  // Friendly recovery state if user opens ?step=3 directly with no user_id
  if (!userId || !email) {
    return (
      <div className="mx-auto w-full max-w-[460px]">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF7ED] text-[#F49423]">
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-[24px] font-bold leading-[32px] text-[#038593] sm:text-[26px]">
            {tx('register.verify.missingSessionTitle', 'Account details needed first')}
          </h1>
          <p className="mt-2 text-[14px] leading-[21px] text-[#656062]">
            {tx(
              'register.verify.missingSessionBody',
              "We couldn't find an active registration session for this step. Complete Step 2 (Account details) first, or sign in if you already created your account.",
            )}
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-[20px] border border-[#D9E7E8] bg-white p-6 shadow-[0_8px_24px_rgba(3,133,147,0.08)]">
          {role ? (
            <button
              type="button"
              onClick={onBackToAccount}
              className="flex h-[48px] w-full items-center justify-center rounded-[14px] bg-[#038593] px-4 text-[14px] font-semibold text-[#FCFDFE] transition-colors hover:bg-[#02717D]"
            >
              {tx('register.verify.goToAccountStep', 'Go to Account details')}
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToRole}
              className="flex h-[48px] w-full items-center justify-center rounded-[14px] bg-[#038593] px-4 text-[14px] font-semibold text-[#FCFDFE] transition-colors hover:bg-[#02717D]"
            >
              {tx('register.verify.chooseRoleStep', 'Choose a role')}
            </button>
          )}

          <Link
            href="/login"
            onClick={() => clearRegisterDraft()}
            className="flex h-[48px] w-full items-center justify-center rounded-[14px] border border-[#D9E7E8] bg-[#FCFDFE] px-4 text-[14px] font-semibold text-[#038593] transition-colors hover:bg-[#E9F5F6]"
          >
            {tx('register.verify.goToSignIn', 'Go to Sign in')}
          </Link>
        </div>
      </div>
    );
  }

  const verifiedBannerActive = isVerifiedUI || emailVerified;
  const inputsDisabled =
    isVerifying ||
    isVerifiedUI ||
    attemptsLeft === 0 ||
    (isCooldownActive &&
      errorMessage ===
        tx('register.verify.tooManyAttempts', 'Too many attempts. Please wait before trying again.'));
  const canSubmit = code.length === OTP_LENGTH && !inputsDisabled;

  return (
    <div className="mx-auto w-full max-w-[460px]">
      {/* Top Icon Badge with orange dot */}
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="relative mb-4 flex h-[64px] w-[64px] items-center justify-center rounded-full bg-[#E9F5F6]">
          {verifiedBannerActive ? (
            <CheckCircle2 className="h-7 w-7 text-[#038593]" aria-hidden="true" />
          ) : (
            <MailCheck className="h-7 w-7 text-[#038593]" aria-hidden="true" />
          )}
          <span
            aria-hidden="true"
            className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-[#F49423]"
          />
        </div>

        <h1 className="text-[26px] font-bold leading-[34px] text-[#038593] sm:text-[28px]">
          {verifiedBannerActive
            ? tx('register.verify.verifiedTitle', 'Email verified!')
            : tx('register.verify.heading', 'Verify your email')}
        </h1>
        <p className="mt-2 max-w-[380px] text-[14px] leading-[22px] text-[#656062] sm:text-[15px]">
          {verifiedBannerActive
            ? tx(
                'register.verify.verifiedSubtitle',
                'Taking you to select your company and branch...',
              )
            : tx(
                'register.verify.subtitle',
                'Enter the 6-digit code we sent to the email below. It expires in 10 minutes.',
              )}
        </p>

        {/* Contact Pill (masked email + optional phone) + Change */}
        <div className="mt-4 inline-flex max-w-full items-center gap-3 rounded-full bg-[#EFEFEF] px-4 py-2 text-[13.5px] text-[#4B5563]">
          <div className="flex min-w-0 flex-col items-start gap-0.5">
            {phone && (
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[12px] font-semibold text-[#038593]">
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">+94 {phone.replace(/^\+?94\s?/, '')}</span>
              </span>
            )}
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Mail className="h-4 w-4 shrink-0 text-[#656062]" aria-hidden="true" />
              <span className="truncate font-medium">{maskEmail(email)}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={onBackToAccount}
            className="shrink-0 rounded font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
          >
            {tx('register.verify.changeEmail', 'Change')}
          </button>
        </div>

        {/* Role Pill */}
        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#EBF6F7] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#038593]">
          <RoleIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {tx('register.registeringAs', 'Registering as')} {displayRoleTitle}
          </span>
        </div>
      </div>

      {/* Main OTP Card */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-[20px] border border-[#D9E7E8] bg-white p-5 shadow-[0_8px_24px_rgba(3,133,147,0.08)] sm:p-6"
      >
        {devOtp && (
          <div className="mb-4 rounded-[12px] border border-[#CFE7E9] bg-[#EEF8F9] px-3.5 py-2.5 text-center text-[12px] text-[#038593]">
            Dev verification code: <strong className="tracking-[0.14em]">{devOtp}</strong>
          </div>
        )}

        <label
          htmlFor="verify-otp-input"
          className="mb-3 block text-[13px] font-semibold text-[#374151]"
        >
          {tx('register.verify.codeLabel', 'Verification code')}
        </label>

        <div className="flex justify-center">
          <InputOTP
            id="verify-otp-input"
            maxLength={OTP_LENGTH}
            value={code}
            onChange={handleOtpChange}
            disabled={inputsDisabled}
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="^[0-9]*$"
            aria-label={tx('register.verify.codeAriaLabel', '6-digit verification code')}
            aria-invalid={Boolean(errorMessage)}
            containerClassName="w-full justify-between"
          >
            <InputOTPGroup className="w-full justify-between gap-2 sm:gap-2.5">
              {Array.from({ length: OTP_LENGTH }).map((_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className={`h-[56px] max-w-[56px] flex-1 rounded-[12px] border bg-[#FCFDFE] text-[20px] font-bold text-[#1F2937] transition-all first:rounded-[12px] last:rounded-[12px] sm:h-[60px] ${
                    errorMessage
                      ? 'border-[#DC2626] ring-[#DC2626]/20'
                      : 'border-[#D9E7E8] data-[active=true]:border-[#02A9B7]'
                  } data-[active=true]:ring-2 data-[active=true]:ring-[#02A9B7]/25 data-[active=true]:ring-offset-0`}
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mt-3 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12.5px] font-medium text-[#B91C1C]"
          >
            {errorMessage}
          </p>
        )}

        {statusMessage && !errorMessage && (
          <p
            role="status"
            className="mt-3 rounded-[10px] border border-[#BFE4E7] bg-[#E9F5F6] px-3 py-2 text-[12.5px] font-medium text-[#038593]"
          >
            {statusMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={!canSubmit && !isVerifiedUI}
          onClick={
            isVerifiedUI
              ? (e) => {
                  e.preventDefault();
                  if (onVerified) onVerified();
                }
              : undefined
          }
          className={`mt-5 flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] ${
            canSubmit || isVerifiedUI
              ? 'bg-[#038593] text-[#FCFDFE] hover:bg-[#02717D]'
              : 'cursor-not-allowed bg-[#D5E3E5] text-[#5D6E70]'
          }`}
        >
          {isVerifying && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>
            {isVerifying
              ? tx('register.verify.verifying', 'Verifying...')
              : isVerifiedUI
                ? tx('register.verify.verifiedTitle', 'Email verified!')
                : tx('register.verify.verifyAndContinue', 'Verify and continue')}
          </span>
        </button>

        <div className="mt-4 text-center text-[13px] text-[#656062]">
          <span>{tx('register.verify.didntGetCode', "Didn't get the code?")}</span>{' '}
          {isCooldownActive && remainingSeconds > 0 ? (
            <span className="font-medium text-[#9CA3AF]">
              {mounted
                ? t('register.verify.resendIn', { time: formatted })
                : `Resend in ${formatted}`}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="inline-flex items-center gap-1 rounded font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] disabled:opacity-60"
            >
              {isResending && <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              <span>
                {isResending
                  ? tx('register.verify.resending', 'Sending...')
                  : tx('register.verify.resendCode', 'Resend code')}
              </span>
            </button>
          )}
        </div>
      </form>

      {/* Spam / Help Info Box */}
      <div className="mt-4 flex items-start gap-2.5 rounded-[12px] bg-[#E3EFF0] px-4 py-3 text-[12.5px] leading-[18px] text-[#4B5563]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" aria-hidden="true" />
        <p>
          {tx(
            'register.verify.spamTip',
            "Can't find it? Check your spam or junk folder. Make sure the email address above is correct.",
          )}
        </p>
      </div>

      {/* Bottom Sign-in Link */}
      <p className="mt-5 text-center text-[13px] text-[#656062]">
        {tx('register.verify.alreadyVerified', 'Already verified?')}{' '}
        <Link
          href="/login"
          onClick={() => clearRegisterDraft()}
          className="font-semibold text-[#038593] hover:underline"
        >
          {tx('register.verify.signIn', 'Sign in')}
        </Link>
      </p>
    </div>
  );
}