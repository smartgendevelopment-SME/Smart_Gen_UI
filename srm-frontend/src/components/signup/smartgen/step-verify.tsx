'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail, RefreshCw, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useIsMounted } from '@/hooks/useIsMounted';
import { resendVerificationEmail } from '@/lib/auth/registerService';
import { clearRegisterDraft, useRegisterStore } from '@/store/registration/registerStore';

interface StepVerifyProps {
  onBackToAccount: () => void;
  onGoToRole: () => void;
}

export function StepVerify({ onBackToAccount, onGoToRole }: StepVerifyProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const mounted = useIsMounted();

  const email = useRegisterStore((s) => s.createdEmail || s.email);
  const userId = useRegisterStore((s) => s.createdUserId);
  const role = useRegisterStore((s) => s.role);
  const resendAvailableAt = useRegisterStore((s) => s.resendAvailableAt);
  const setResendCooldown = useRegisterStore((s) => s.setResendCooldown);

  const [isResending, setIsResending] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);

  const tx = (key: string, fallback: string) => (mounted ? t(key, fallback) : fallback);

  // Sync cooldown countdown strictly from server-provided resendAvailableAt timestamp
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

  const secondsLeft =
    resendAvailableAt && nowMs !== null
      ? Math.max(0, Math.ceil((resendAvailableAt - nowMs) / 1000))
      : 0;

  const handleResend = async () => {
    if (isResending || secondsLeft > 0 || !email || !userId) return;
    setIsResending(true);
    setFeedback(null);

    const res = await resendVerificationEmail({ userId, email });
    if (res.cooldownSeconds) {
      setResendCooldown(res.cooldownSeconds);
    }
    setFeedback({ ok: res.ok, text: res.message });
    setIsResending(false);
  };

  const handleCancelRegistration = () => {
    clearRegisterDraft();
    router.push('/login');
  };

  // Friendly empty/recovery state if user opens ?step=3 directly with no user_id
  if (!userId || !email) {
    return (
      <div className="w-full max-w-[500px] mx-auto">
        <div className="text-center mb-6">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F49423]">
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-[24px] sm:text-[26px] font-bold leading-[32px] text-[#038593]">
            {tx('register.verify.missingSessionTitle', 'Account details needed first')}
          </h1>
          <p className="mt-2 text-[14px] leading-[21px] text-[#656062]">
            {tx(
              'register.verify.missingSessionBody',
              "We couldn't find an active registration session for this step. Complete Step 2 (Account details) first, or sign in if you already created your account.",
            )}
          </p>
        </div>

        <div className="rounded-[20px] border border-[#D9E7E8] bg-white p-6 shadow-[0_8px_24px_rgba(3,133,147,0.08)] flex flex-col gap-3">
          {role ? (
            <button
              type="button"
              onClick={onBackToAccount}
              className="flex h-[46px] w-full items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[14px] font-semibold text-[#FCFDFE] hover:bg-[#02717D] transition-colors"
            >
              {tx('register.verify.goToAccountStep', 'Go to Account details')}
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToRole}
              className="flex h-[46px] w-full items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[14px] font-semibold text-[#FCFDFE] hover:bg-[#02717D] transition-colors"
            >
              {tx('register.verify.chooseRoleStep', 'Choose a role')}
            </button>
          )}

          <Link
            href="/login"
            onClick={() => clearRegisterDraft()}
            className="flex h-[46px] w-full items-center justify-center rounded-[12px] border border-[#D9E7E8] bg-[#FCFDFE] px-4 text-[14px] font-semibold text-[#038593] hover:bg-[#E9F5F6] transition-colors"
          >
            {tx('register.verify.goToSignIn', 'Go to Sign in')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[500px] mx-auto">
      <div className="text-center mb-6">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E9F5F6] text-[#038593]">
          <Mail className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="text-[24px] sm:text-[26px] font-bold leading-[32px] text-[#038593]">
          {tx('register.verify.heading', 'Confirm your email')}
        </h1>
        <p className="mt-2 text-[14px] sm:text-[15px] leading-[22px] text-[#656062]">
          {tx(
            'register.verify.subtitlePrefix',
            'Your unverified account has been created. We sent a verification link/code to',
          )}{' '}
          <span className="font-semibold text-[#1F2937]">{email}</span>.
        </p>
      </div>

      <div className="rounded-[20px] border border-[#D9E7E8] bg-white p-6 shadow-[0_8px_24px_rgba(3,133,147,0.08)] space-y-4">
        <div className="flex items-start gap-3 rounded-[14px] border border-[#D9E7E8] bg-[#FCFDFE] p-4 text-[13px] text-[#656062]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#02A9B7]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#038593]">
              {tx('register.verify.pendingTitle', 'Account created (pending verification)')}
            </p>
            <p className="mt-1">
              {tx('register.verify.roleSelected', 'Role selected:')}{' '}
              <span className="font-semibold text-[#1F2937]">{role ?? 'TECHNICIAN'}</span>.{' '}
              {tx(
                'register.verify.pendingHint',
                'Check your inbox to verify your email and continue onboarding.',
              )}
            </p>
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            className={`rounded-xl px-3.5 py-2.5 text-[13px] font-medium ${
              feedback.ok
                ? 'bg-[#E9F5F6] text-[#038593] border border-[#BFE4E7]'
                : 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
            }`}
          >
            {feedback.text}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending || secondsLeft > 0 || !email}
            className="flex h-[46px] flex-1 items-center justify-center gap-2 rounded-[12px] border border-[#D9E7E8] bg-[#FCFDFE] px-4 text-[14px] font-semibold text-[#038593] hover:bg-[#E9F5F6] disabled:opacity-60 transition-colors"
          >
            <RefreshCw
              className={`h-4 w-4 ${isResending ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>
              {isResending
                ? tx('register.verify.resending', 'Sending...')
                : secondsLeft > 0
                  ? mounted
                    ? t('register.verify.resendCooldown', { seconds: secondsLeft })
                    : `Resend in ${secondsLeft}s`
                  : tx('register.verify.resend', 'Resend email')}
            </span>
          </button>

          <Link
            href="/login"
            onClick={() => clearRegisterDraft()}
            className="flex h-[46px] flex-1 items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[14px] font-semibold text-[#FCFDFE] hover:bg-[#02717D] transition-colors"
          >
            {tx('register.verify.goToSignIn', 'Go to Sign in')}
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-[#EBF2F3]">
          <button
            type="button"
            onClick={onBackToAccount}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#656062] hover:text-[#038593] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tx('register.verify.editAccount', 'Edit account details')}</span>
          </button>

          <button
            type="button"
            onClick={handleCancelRegistration}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#656062] hover:text-[#DC2626] transition-colors"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tx('register.verify.cancelRegistration', 'Cancel registration')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
