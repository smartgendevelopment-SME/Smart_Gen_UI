'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Mail, RefreshCw } from 'lucide-react';
import { resendVerificationEmail } from '@/lib/auth/registerService';
import { useRegisterStore } from '@/store/registration/registerStore';

interface StepVerifyProps {
  onBackToAccount: () => void;
}

export function StepVerify({ onBackToAccount }: StepVerifyProps) {
  const email = useRegisterStore((s) => s.createdEmail || s.email);
  const role = useRegisterStore((s) => s.role);

  const [isResending, setIsResending] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleResend = async () => {
    if (isResending || !email) return;
    setIsResending(true);
    setFeedback(null);
    const res = await resendVerificationEmail(email);
    setFeedback({ ok: res.ok, text: res.message });
    setIsResending(false);
  };

  return (
    <div className="w-full max-w-[500px] mx-auto">
      <div className="text-center mb-6">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E9F5F6] text-[#038593]">
          <Mail className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="text-[26px] sm:text-[28px] font-bold leading-[34px] text-[#038593]">
          Confirm your email
        </h1>
        <p className="mt-2 text-[14px] sm:text-[15px] leading-[22px] text-[#656062]">
          Your unverified account has been created. We sent a verification link/code to{' '}
          <span className="font-semibold text-[#1F2937]">{email}</span>.
        </p>
      </div>

      <div className="rounded-[20px] border border-[#D9E7E8] bg-white p-6 shadow-[0_8px_24px_rgba(3,133,147,0.08)] space-y-4">
        <div className="flex items-start gap-3 rounded-[14px] border border-[#D9E7E8] bg-[#FCFDFE] p-4 text-[13px] text-[#656062]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#02A9B7]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#038593]">Account created (pending verification)</p>
            <p className="mt-1">
              Role selected:{' '}
              <span className="font-semibold text-[#1F2937]">{role ?? 'TECHNICIAN'}</span>. Check
              your inbox to verify your email and continue onboarding.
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
            disabled={isResending || !email}
            className="flex h-[46px] flex-1 items-center justify-center gap-2 rounded-[12px] border border-[#D9E7E8] bg-[#FCFDFE] px-4 text-[14px] font-semibold text-[#038593] hover:bg-[#E9F5F6] disabled:opacity-60 transition-colors"
          >
            <RefreshCw
              className={`h-4 w-4 ${isResending ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isResending ? 'Sending...' : 'Resend email'}</span>
          </button>

          <Link
            href="/login"
            className="flex h-[46px] flex-1 items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[14px] font-semibold text-[#FCFDFE] hover:bg-[#02717D] transition-colors"
          >
            Go to Sign in
          </Link>
        </div>

        <button
          type="button"
          onClick={onBackToAccount}
          className="inline-flex w-full items-center justify-center gap-1.5 pt-2 text-[13px] font-semibold text-[#656062] hover:text-[#038593] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit account details</span>
        </button>
      </div>
    </div>
  );
}
