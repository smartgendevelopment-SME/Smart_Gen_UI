'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ConciergeBell,
  Headphones,
  Info,
  Loader2,
  Mail,
  Package,
  Phone,
  Shield,
  Wrench,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  resendVerificationEmail,
  verifyEmailCode,
} from '@/lib/auth/registerService';
import {
  clearRegisterDraft,
  useRegisterStore,
} from '@/store/registration/registerStore';

interface StepVerifyProps {
  onBackToAccount: () => void;
  onGoToRole: () => void;
  onVerified?: () => void;
}

const CODE_LENGTH = 6;

const ROLE_META: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  ADMIN: { label: 'Admin', icon: Shield },
  MANAGER: { label: 'Manager', icon: Shield },
  FRONT_DESK: { label: 'Front Desk', icon: ConciergeBell },
  TECHNICIAN: { label: 'Technician', icon: Wrench },
  STAFF: { label: 'Inventory', icon: Package },
  CUSTOMER: { label: 'Customer', icon: Headphones },
};

function formatSeconds(total: number): string {
  const safe = Math.max(0, total);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/** Pale-teal circular badge with mail + shield check icon and orange dot. */
function MailShieldBadge() {
  return (
    <div className="relative mx-auto flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#E8F6F7]">
      <svg
        aria-hidden="true"
        viewBox="0 0 36 36"
        className="h-9 w-9 text-[#038593]"
        fill="none"
      >
        {/* Envelope */}
        <rect
          x="5"
          y="9"
          width="22"
          height="16"
          rx="2.8"
          stroke="#038593"
          strokeWidth="2.3"
        />
        <path
          d="M6.2 11.2L16 18.2L25.8 11.2"
          stroke="#038593"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Small shield check badge */}
        <path
          d="M25 18.2L31 20.4V24.2C31 27.6 28.4 30.3 25 31.3C21.6 30.3 19 27.6 19 24.2V20.4L25 18.2Z"
          fill="#E8F6F7"
          stroke="#038593"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M22.5 24.8L24.2 26.5L27.7 23"
          stroke="#038593"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span
        aria-hidden="true"
        className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-[#F5921E] ring-2 ring-[#FCFDFE]"
      />
    </div>
  );
}

export function StepVerify({ onBackToAccount, onGoToRole, onVerified }: StepVerifyProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const mounted = useIsMounted();

  const email = useRegisterStore((s) => s.createdEmail || s.email);
  const phone = useRegisterStore((s) => s.phone);
  const userId = useRegisterStore((s) => s.createdUserId);
  const role = useRegisterStore((s) => s.role);
  const resendAvailableAt = useRegisterStore((s) => s.resendAvailableAt);
  const setResendCooldown = useRegisterStore((s) => s.setResendCooldown);

  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [devOtp, setDevOtp] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDevOtp(window.sessionStorage.getItem('smartgen_dev_otp'));
    }
  }, [isResending]);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const tx = (key: string, fallback: string) => (mounted ? t(key, fallback) : fallback);

  // Sync cooldown countdown from store timestamp
  useEffect(() => {
    if (!resendAvailableAt) return;

    const tick = () => {
      const current = Date.now();
      setNowMs(current);
      if (current >= resendAvailableAt) {
        setResendCooldown(null);
      }
    };

    const initialTimer = setTimeout(tick, 0);
    const interval = setInterval(tick, 1000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [resendAvailableAt, setResendCooldown]);

  // Focus first OTP box on mount
  useEffect(() => {
    if (userId && email) {
      inputRefs.current[0]?.focus();
    }
  }, [userId, email]);

  const secondsLeft = resendAvailableAt
    ? Math.max(0, Math.ceil((resendAvailableAt - nowMs) / 1000))
    : 0;

  const fullCode = digits.join('');
  const isCodeComplete = fullCode.length === CODE_LENGTH;

  const roleMeta = ROLE_META[role ?? 'TECHNICIAN'] ?? ROLE_META.TECHNICIAN;
  const RoleIcon = roleMeta.icon;

  const handleDigitChange = (idx: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (feedback) setFeedback(null);

    if (!cleaned) {
      const next = [...digits];
      next[idx] = '';
      setDigits(next);
      return;
    }

    // Handle typing or pasting multiple digits
    const chars = cleaned.slice(0, CODE_LENGTH - idx).split('');
    const next = [...digits];
    chars.forEach((ch, offset) => {
      next[idx + offset] = ch;
    });
    setDigits(next);

    const targetIdx = Math.min(idx + chars.length, CODE_LENGTH - 1);
    setActiveIndex(targetIdx);
    inputRefs.current[targetIdx]?.focus();
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      const prevIdx = idx - 1;
      setActiveIndex(prevIdx);
      inputRefs.current[prevIdx]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      setActiveIndex(idx - 1);
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < CODE_LENGTH - 1) {
      setActiveIndex(idx + 1);
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCodeComplete || isVerifying || !email) return;

    setIsVerifying(true);
    setFeedback(null);

    try {
      const res = await verifyEmailCode({
        userId,
        email,
        code: fullCode,
      });

      if (res.ok) {
        toast.success('Email verified successfully!');
        if (onVerified) {
          onVerified();
        } else {
          clearRegisterDraft();
          router.push('/login');
        }
        return;
      }

      if (res.cooldownSeconds) {
        setResendCooldown(res.cooldownSeconds);
      }
      setFeedback({ ok: false, text: res.message });
    } catch {
      setFeedback({
        ok: false,
        text: 'Could not verify the code right now. Please try again.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (isResending || secondsLeft > 0 || !email || !userId) return;
    setIsResending(true);
    setFeedback(null);

    const res = await resendVerificationEmail({ userId, email });
    if (res.cooldownSeconds) {
      setResendCooldown(res.cooldownSeconds);
      setNowMs(Date.now());
    }
    setFeedback({ ok: res.ok, text: res.message });
    setIsResending(false);
  };

  // Recovery view if opened directly without an active session
  if (!userId || !email) {
    return (
      <div className="mx-auto w-full max-w-[500px]">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F49423]">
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
              className="flex h-[46px] w-full items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[14px] font-semibold text-[#FCFDFE] transition-colors hover:bg-[#02717D]"
            >
              {tx('register.verify.goToAccountStep', 'Go to Account details')}
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToRole}
              className="flex h-[46px] w-full items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[14px] font-semibold text-[#FCFDFE] transition-colors hover:bg-[#02717D]"
            >
              {tx('register.verify.chooseRoleStep', 'Choose a role')}
            </button>
          )}

          <Link
            href="/login"
            onClick={() => clearRegisterDraft()}
            className="flex h-[46px] w-full items-center justify-center rounded-[12px] border border-[#D9E7E8] bg-[#FCFDFE] px-4 text-[14px] font-semibold text-[#038593] transition-colors hover:bg-[#E9F5F6]"
          >
            {tx('register.verify.goToSignIn', 'Go to Sign in')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col items-center">
      {/* Top Circular Icon Badge */}
      <MailShieldBadge />

      {/* Heading & Subtitle */}
      <h1 className="mt-4 text-center text-[28px] font-bold leading-[36px] tracking-[-0.015em] text-[#038593] sm:text-[32px] sm:leading-[40px]">
        Verify your account
      </h1>
      <p className="mt-2 max-w-[330px] text-center text-[14.5px] leading-[22px] text-[#656062]">
        Enter the 6-digit code we sent via SMS to your mobile number below. It expires in 10 minutes.
      </p>

      {/* Contact Pill + Change Action */}
      <div className="mt-5 flex max-w-full flex-col items-center gap-1.5 rounded-[12px] bg-[#F2F1F1] px-4 py-2.5 sm:flex-row sm:gap-3">
        <div className="flex min-w-0 flex-col items-center gap-1 sm:items-start">
          {phone && (
            <span className="inline-flex min-w-0 items-center gap-2 text-[13.5px] font-semibold text-[#038593]">
              <Phone className="h-4 w-4 shrink-0 text-[#038593]" aria-hidden="true" />
              <span className="truncate">+94 {phone.replace(/^\+?94\s?/, '')}</span>
            </span>
          )}
          <span className="inline-flex min-w-0 items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#656062]" aria-hidden="true" />
            <span className="truncate">{email}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={onBackToAccount}
          className="shrink-0 text-[13px] font-semibold text-[#038593] hover:underline"
        >
          Change
        </button>
      </div>

      {/* Role Pill */}
      <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#D4ECEE] bg-[#E8F6F7] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#038593]">
        <RoleIcon className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Registering as {roleMeta.label}</span>
      </div>

      {/* Verification Code Card */}
      <div className="mt-6 w-full rounded-[22px] border border-[#E2ECEE] bg-white p-5 shadow-[0_10px_28px_rgba(3,133,147,0.08)] sm:p-6">
        {devOtp && (
          <div className="mb-4 rounded-[12px] border border-[#CFE7E9] bg-[#EEF8F9] px-3.5 py-2.5 text-center text-[12px] text-[#038593]">
            Dev verification code: <strong className="tracking-[0.14em]">{devOtp}</strong>
          </div>
        )}
        <form onSubmit={handleVerify} className="space-y-5">
          <div>
            <label className="mb-3 block text-[13px] font-semibold text-[#4B5563]">
              Verification code
            </label>

            <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
              {digits.map((digit, idx) => {
                const isFocused = activeIndex === idx;
                return (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                    maxLength={6}
                    value={digit}
                    aria-label={`Verification digit ${idx + 1}`}
                    onFocus={() => setActiveIndex(idx)}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    disabled={isVerifying}
                    className={`h-[52px] w-full rounded-[12px] border bg-white text-center text-[20px] font-bold text-[#038593] transition-all focus:outline-none sm:h-[56px] ${
                      isFocused
                        ? 'border-[#0297A5] ring-[3px] ring-[#93DCE1]/45'
                        : 'border-[#DCE6E8] hover:border-[#02A9B7]'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {feedback && (
            <p
              role="status"
              className={`rounded-[12px] px-3.5 py-2.5 text-[12.5px] font-medium ${
                feedback.ok
                  ? 'border border-[#BFE4E7] bg-[#E9F5F6] text-[#038593]'
                  : 'border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
              }`}
            >
              {feedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={!isCodeComplete || isVerifying}
            aria-busy={isVerifying}
            className={`flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] text-[15px] font-semibold transition-all ${
              isCodeComplete && !isVerifying
                ? 'bg-[#038593] text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D] active:bg-[#02616B]'
                : 'cursor-not-allowed bg-[#DCE7E8] text-[#6B7280]'
            }`}
          >
            {isVerifying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Verifying...</span>
              </>
            ) : (
              <span>Verify and continue</span>
            )}
          </button>

          {/* Resend countdown row */}
          <p className="text-center text-[13px] text-[#656062]">
            Didn&apos;t get the code?{' '}
            {secondsLeft > 0 ? (
              <span className="font-medium text-[#9CA3AF]">
                Resend in {formatSeconds(secondsLeft)}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="font-semibold text-[#038593] hover:underline disabled:opacity-60"
              >
                {isResending ? 'Sending...' : 'Resend code'}
              </button>
            )}
          </p>
        </form>
      </div>

      {/* Spam Tip Banner */}
      <div className="mt-5 flex w-full items-start gap-3 rounded-[14px] bg-[#DCE6E7] px-4 py-3.5">
        <span className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#038593] text-white">
          <Info className="h-3 w-3" strokeWidth={2.8} aria-hidden="true" />
        </span>
        <p className="text-[12.5px] leading-[18.5px] text-[#5C6668]">
          Can&apos;t find it? Check your spam or junk folder. Make sure the email address above is correct.
        </p>
      </div>

      {/* Footer Sign In Link */}
      <p className="mt-5 text-center text-[13px] text-[#656062]">
        Already verified?{' '}
        <Link
          href="/login"
          onClick={() => clearRegisterDraft()}
          className="font-semibold text-[#038593] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
