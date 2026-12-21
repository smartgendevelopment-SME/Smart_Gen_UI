'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/common/language-switcher';
import { useIsMounted } from '@/hooks/useIsMounted';

export const REGISTER_STEPS = [
  { step: 1, title: 'Role', subtitle: 'Choose what you do' },
  { step: 2, title: 'Account', subtitle: 'Your details' },
  { step: 3, title: 'Verify', subtitle: 'Confirm your email' },
  { step: 4, title: 'Branch', subtitle: 'Company and branch' },
  { step: 5, title: 'Details', subtitle: 'Role details' },
  { step: 6, title: 'Review', subtitle: 'Check and submit' },
] as const;

interface RegisterLayoutProps {
  currentStep: number;
  onBack: () => void;
  backLabel?: string;
  children: React.ReactNode;
}

export function RegisterLayout({
  currentStep,
  onBack,
  backLabel = 'Back',
  children,
}: RegisterLayoutProps) {
  const { t } = useTranslation();
  const mounted = useIsMounted();

  const tx = (key: string, fallback: string) => (mounted ? t(key, fallback) : fallback);

  return (
    <div className="flex min-h-screen w-full bg-[#FCFDFE] lg:grid lg:grid-cols-[minmax(360px,44%)_1fr]">
      {/* Left Brand + Vertical Stepper Panel (Desktop) */}
      <aside
        aria-label="Registration progress"
        className="relative hidden lg:flex flex-col justify-center overflow-hidden bg-[#038593] px-12 xl:px-16 py-12 select-none"
      >
        {/* Decorative geometric circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-20 h-[360px] w-[360px] rounded-full bg-[#02A9B7] opacity-25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-[36%] h-[340px] w-[340px] rounded-full bg-[#89D0D6] opacity-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-12 h-[300px] w-[300px] rounded-full bg-[#02A9B7] opacity-15"
        />

        {/* Subtle bottom-left SmartGen sunburst rays */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="pointer-events-none absolute bottom-0 left-0 h-28 w-28"
          fill="none"
        >
          <path d="M0 120 L18 52 L32 58 Z" fill="#F49423" />
          <path d="M0 120 L48 64 L58 76 Z" fill="#F49423" />
          <path d="M0 120 L74 88 L80 102 Z" fill="#F49423" />
          <path d="M0 120 L88 112 L90 120 Z" fill="#F49423" />
        </svg>

        <div className="relative z-10 max-w-[380px]">
          <h2 className="text-[30px] font-bold leading-[38px] tracking-[-0.01em] text-[#FCFDFE]">
            {tx('register.sidebarTitle', 'Join your team on SmartGen')}
          </h2>
          <p className="mt-3 text-[15px] font-normal leading-[22px] text-[#D9E7E8]">
            {tx(
              'register.sidebarSubtitle',
              'Repairs, stock and billing in one place for every branch.',
            )}
          </p>

          {/* 6-step Vertical Stepper */}
          <ol className="mt-10 space-y-0" aria-label="Registration steps">
            {REGISTER_STEPS.map((item, idx) => {
              const isCompleted = item.step < currentStep;
              const isCurrent = item.step === currentStep;
              const isLast = idx === REGISTER_STEPS.length - 1;

              return (
                <li
                  key={item.step}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="relative flex items-start gap-4 pb-6 last:pb-0"
                >
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[13px] top-7 h-[calc(100%-24px)] w-[2px] ${
                        isCompleted ? 'bg-white/75' : 'bg-white/25'
                      }`}
                    />
                  )}

                  <span
                    className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all ${
                      isCompleted
                        ? 'bg-white text-[#038593] shadow-sm'
                        : isCurrent
                          ? 'bg-white text-[#038593] ring-4 ring-white/25'
                          : 'border-2 border-white/40 bg-[#038593] text-white/60'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    ) : isCurrent ? (
                      <span className="h-2.5 w-2.5 rounded-full bg-[#038593]" />
                    ) : null}
                  </span>

                  <div className="-mt-0.5">
                    <p
                      className={`text-[14px] leading-[20px] ${
                        isCurrent || isCompleted
                          ? 'font-semibold text-white'
                          : 'font-medium text-white/70'
                      }`}
                    >
                      {tx(`register.steps.${item.title.toLowerCase()}.title`, item.title)}
                    </p>
                    <p
                      className={`text-[12px] leading-[17px] ${
                        isCurrent || isCompleted ? 'text-[#D9E7E8]' : 'text-white/55'
                      }`}
                    >
                      {tx(`register.steps.${item.title.toLowerCase()}.subtitle`, item.subtitle)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>

      {/* Right Main Form Column */}
      <main className="relative flex flex-1 flex-col overflow-hidden bg-[#FCFDFE]">
        {/* Ambient Decorative Circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-[340px] w-[340px] rounded-full bg-[#E5F2F3] opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-[340px] w-[340px] rounded-full bg-[#89D0D6] opacity-25 blur-[90px]"
        />

        {/* Top Header Bar + Progress Stepper */}
        <header className="relative z-20 mx-auto w-full max-w-[780px] px-5 pt-4 sm:px-10 sm:pt-6">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/login"
              aria-label="SmartGen"
              className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
            >
              <Image
                src="/smartgen-logo.png"
                alt="SmartGen"
                width={263}
                height={88}
                priority
                className="h-[34px] sm:h-[40px] w-auto object-contain"
              />
            </Link>

            <LanguageSwitcher />
          </div>

          <div className="mt-2.5 flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-1 text-[13px] font-semibold text-[#038593] hover:text-[#026A75] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{tx('register.back', backLabel)}</span>
            </button>

            <span className="text-[12px] sm:text-[13px] font-medium text-[#656062]">
              {mounted
                ? t('register.stepLabel', {
                    step: currentStep,
                    defaultValue: `Step ${currentStep} of 6`,
                  })
                : `Step ${currentStep} of 6`}
            </span>
          </div>

          {/* Segmented Progress Stepper */}
          <div
            role="progressbar"
            aria-label={`Step ${currentStep} of 6`}
            aria-valuenow={currentStep}
            aria-valuemin={1}
            aria-valuemax={6}
            className="mt-3 grid grid-cols-6 gap-2"
          >
            {REGISTER_STEPS.map((item) => {
              const filled = item.step <= currentStep;
              return (
                <div
                  key={item.step}
                  className={`h-1 rounded-full transition-colors duration-300 ${
                    filled ? 'bg-[#038593]' : 'bg-[#D9E7E8]'
                  }`}
                />
              );
            })}
          </div>
        </header>

        {/* Scrollable Step Body */}
        <div className="relative z-10 mx-auto flex w-full max-w-[680px] flex-1 flex-col justify-center px-5 py-8 sm:px-10 sm:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
