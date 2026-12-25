'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Clock, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/common/language-switcher';
import { useIsMounted } from '@/hooks/useIsMounted';
import { PENDING_APPROVAL_KEY, type PendingUserSummary } from '@/lib/auth/signInService';

function readPendingSummary(): PendingUserSummary | null {
  if (typeof window === 'undefined') return null;
  const raw = window.sessionStorage.getItem(PENDING_APPROVAL_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PendingUserSummary;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    window.sessionStorage.removeItem(PENDING_APPROVAL_KEY);
    return null;
  }
}

export default function PendingApprovalPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const mounted = useIsMounted();
  const summary = mounted ? readPendingSummary() : null;

  const handleBackToSignIn = () => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(PENDING_APPROVAL_KEY);
    }
    router.push('/login');
  };

  const title = mounted
    ? t('auth.pendingTitle', 'Account Pending Approval')
    : 'Account Pending Approval';
  const subtitle = mounted
    ? t(
        'auth.pendingSubtitle',
        'Your account is awaiting administrator approval before you can access your branch workspace.',
      )
    : 'Your account is awaiting administrator approval before you can access your branch workspace.';
  const backLabel = mounted ? t('auth.backToSignIn', 'Back to Sign in') : 'Back to Sign in';

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#FCFDFE] px-6 py-12">
      {/* Ambient Decorative Blurs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-[320px] w-[320px] rounded-full bg-[#D9E7E8] opacity-70 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 h-[380px] w-[380px] rounded-full bg-[#89D0D6] opacity-25 blur-[120px]"
      />

      {/* Top-right Language Switcher */}
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-5">
        <LanguageSwitcher />
      </div>

      <main className="relative z-10 flex w-full max-w-[460px] flex-col items-center">
        {/* Logo */}
        <Link
          href="/login"
          aria-label="SmartGen Sign in"
          className="mb-6 inline-flex items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2"
        >
          <Image
            src="/SmartGen Teal Techburst Logo.png"
            alt="SmartGen"
            width={263}
            height={88}
            priority
            className="h-[64px] w-auto object-contain"
          />
        </Link>

        {/* Card */}
        <section
          aria-labelledby="pending-approval-heading"
          className="w-full rounded-[20px] border border-[#D9E7E8] bg-white p-6 sm:p-8 shadow-[0_8px_24px_rgba(3,133,147,0.08)]"
        >
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] text-[#F49423]">
              <Clock className="h-7 w-7" aria-hidden="true" />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] px-3 py-1 text-[12px] font-semibold text-[#C2410C] border border-[#FED7AA]">
              Pending Administrator Review
            </span>

            <h1
              id="pending-approval-heading"
              className="mt-4 text-[24px] sm:text-[26px] font-bold leading-[32px] text-[#038593]"
            >
              {title}
            </h1>

            <p className="mt-2.5 text-[14px] sm:text-[15px] leading-[22px] text-[#656062]">
              {subtitle}
            </p>
          </div>

          {/* Account Summary (non-sensitive context if available) */}
          {summary?.email && (
            <div className="mt-6 rounded-[14px] border border-[#D9E7E8] bg-[#FCFDFE] p-4 space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#656062]">Email</span>
                <span className="font-semibold text-[#1F2937] truncate">{summary.email}</span>
              </div>
              {summary.branchName && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#656062]">Branch</span>
                  <span className="font-semibold text-[#1F2937] truncate">
                    {summary.branchName}
                  </span>
                </div>
              )}
              {summary.role && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#656062]">Requested Role</span>
                  <span className="font-semibold text-[#038593] uppercase">{summary.role}</span>
                </div>
              )}
            </div>
          )}

          {/* Next Steps */}
          <div className="mt-6 space-y-3 rounded-[14px] border border-[#D9E7E8] bg-[#FCFDFE] p-4">
            <h2 className="text-[13px] font-semibold text-[#038593]">What happens next?</h2>
            <ul className="space-y-2.5 text-[13px] leading-[19px] text-[#656062]">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#02A9B7]" aria-hidden="true" />
                <span>Your branch or shop administrator verifies your role and branch access.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#02A9B7]" aria-hidden="true" />
                <span>You will receive confirmation as soon as your account is activated.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#02A9B7]" aria-hidden="true" />
                <span>Once approved, sign in again to land directly on your branch dashboard.</span>
              </li>
            </ul>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => router.push('/approved')}
              className="flex h-[48px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#038593] px-4 text-[15px] font-semibold text-[#FCFDFE] shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 transition-all"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Refresh status</span>
            </button>

            <button
              type="button"
              onClick={handleBackToSignIn}
              className="flex h-[48px] w-full items-center justify-center gap-2 rounded-[14px] border border-[#038593] bg-white px-4 text-[15px] font-semibold text-[#038593] hover:bg-[#E8F6F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 transition-all"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
          </div>
        </section>

        <footer className="mt-8 text-center">
          <p className="text-[11px] font-normal leading-[16px] text-[#656062]/60">
            Powered by Futura Solutions
          </p>
        </footer>
      </main>
    </div>
  );
}
