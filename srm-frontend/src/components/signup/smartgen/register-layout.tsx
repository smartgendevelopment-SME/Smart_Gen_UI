'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, ChevronLeft, Send } from 'lucide-react';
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
  onSignInNavigate?: () => void;
  backLabel?: string;
  sidebarFooter?: React.ReactNode;
  children: React.ReactNode;
}

export function RegisterLayout({
  currentStep,
  onBack,
  onSignInNavigate,
  backLabel = 'Back',
  sidebarFooter,
  children,
}: RegisterLayoutProps) {
  const { t } = useTranslation();
  const mounted = useIsMounted();

  const tx = (key: string, fallback: string) => (mounted ? t(key, fallback) : fallback);
  const stepDisplay = Math.min(currentStep, 6);
  const stepLabelText = mounted
    ? t('register.stepLabel', { step: stepDisplay })
    : `Step ${stepDisplay} of 6`;
  const isSubmitted = currentStep >= 7;

  return (
    <div className="flex min-h-screen w-full bg-[#FCFDFE] lg:grid lg:grid-cols-[44.5%_55.5%]">
      {/* Left Brand + Vertical Stepper Panel (Desktop) */}
      <aside
        aria-label={tx('register.aria.progressRegion', 'Registration progress')}
        className="relative hidden lg:flex flex-col justify-center overflow-hidden bg-[#038593] px-12 xl:px-16 py-12 select-none"
      >
        {/* Decorative geometric circles matching Figma */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-[380px] w-[380px] rounded-full bg-[#02A9B7] opacity-25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-[28%] h-[360px] w-[360px] rounded-full bg-[#89D0D6] opacity-12"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-10 h-[340px] w-[340px] rounded-full bg-[#02A9B7] opacity-15"
        />

        {/* Bottom-left SmartGen orange sunburst rays (when no custom sidebarFooter is provided) */}
        {!sidebarFooter && (
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute bottom-0 left-0 h-28 w-28"
            fill="none"
          >
            <path d="M0 120 L14 48 L28 54 Z" fill="#F49423" />
            <path d="M0 120 L40 58 L52 68 Z" fill="#F49423" />
            <path d="M0 120 L66 76 L76 88 Z" fill="#F49423" />
            <path d="M0 120 L84 98 L90 110 Z" fill="#F49423" />
            <path d="M0 120 L92 114 L96 120 Z" fill="#F49423" />
          </svg>
        )}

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
          <ol
            className="mt-10 space-y-0"
            aria-label={tx('register.aria.stepsList', 'Registration steps')}
          >
            {REGISTER_STEPS.map((item, idx) => {
              const isCompleted = item.step < currentStep;
              const isCurrent = item.step === currentStep;
              const isLast = idx === REGISTER_STEPS.length - 1;

              return (
                <li
                  key={item.step}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="relative flex items-start gap-4 pb-6"
                >
                  {(!isLast || isSubmitted) && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[11.25px] top-6 h-[calc(100%-20px)] w-[1.5px] ${
                        isCompleted ? 'bg-white/75' : 'bg-white/25'
                      }`}
                    />
                  )}

                  <span
                    className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-all ${
                      isCompleted
                        ? 'bg-white text-[#038593] shadow-sm'
                        : isCurrent
                          ? 'bg-white text-[#038593] ring-[5px] ring-white/25'
                          : 'border-[1.5px] border-white/45 bg-[#038593] text-white/60'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    ) : isCurrent ? (
                      <span className="h-2 w-2 rounded-full bg-[#038593]" />
                    ) : null}
                  </span>

                  <div className="-mt-0.5">
                    <p
                      className={`text-[14px] leading-[19px] ${
                        isCurrent || isCompleted
                          ? 'font-semibold text-white'
                          : 'font-medium text-white/70'
                      }`}
                    >
                      {tx(`register.steps.${item.title.toLowerCase()}.title`, item.title)}
                    </p>
                    <p
                      className={`text-[12px] leading-[16px] ${
                        isCurrent || isCompleted ? 'text-[#D9E7E8]' : 'text-white/55'
                      }`}
                    >
                      {tx(`register.steps.${item.title.toLowerCase()}.subtitle`, item.subtitle)}
                    </p>
                  </div>
                </li>
              );
            })}
            {isSubmitted && (
              <li className="relative flex items-center gap-4 pt-1">
                <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5921E] text-white ring-[5px] ring-[#F5921E]/25">
                  <Send className="h-3 w-3" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <p className="text-[14px] font-semibold text-white">Submitted</p>
              </li>
            )}
          </ol>

          {sidebarFooter && <div className="mt-10">{sidebarFooter}</div>}
        </div>
      </aside>

      {/* Right Main Form Column */}
      <main className="relative flex flex-1 flex-col overflow-hidden bg-[#FCFDFE]">
        {/* Ambient Decorative Circles matching Figma */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-[250px] w-[250px] sm:h-[320px] sm:w-[320px] rounded-full bg-[#E3F1F2] opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-[320px] w-[320px] rounded-full bg-[#89D0D6] opacity-25 blur-[80px]"
        />

        {/* Top Header Bar: Logo flush top-left, Language switcher top-right, Back + Step X of 6 right below */}
        <header className="relative z-20 w-full px-5 pt-3.5 sm:px-8 sm:pt-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col items-start">
              <Link
                href="/login"
                onClick={onSignInNavigate}
                aria-label={tx('register.aria.homeLink', 'SmartGen')}
                className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
              >
                <Image
                  src="/SmartGen Teal Techburst Logo.png"
                  alt="SmartGen"
                  width={263}
                  height={88}
                  priority
                  className="h-[30px] sm:h-[36px] w-auto object-contain"
                />
              </Link>

              <button
                type="button"
                onClick={onBack}
                className="mt-0.5 ml-1.5 sm:ml-2.5 inline-flex min-h-[28px] items-center gap-0.5 rounded-md px-1 text-[12.5px] sm:text-[13px] font-semibold text-[#038593] hover:text-[#026A75] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tx('register.back', backLabel)}</span>
              </button>
            </div>

            <div className="flex flex-col items-end gap-1">
              <LanguageSwitcher className="-mr-1.5 -mt-1" />
              <span className="text-[12px] sm:text-[12.5px] font-medium text-[#656062]">
                {stepLabelText}
              </span>
            </div>
          </div>

          {/* Segmented Progress Stepper */}
          <div
            role="progressbar"
            aria-label={stepLabelText}
            aria-valuenow={currentStep}
            aria-valuemin={1}
            aria-valuemax={6}
            className="mx-auto mt-2.5 grid w-full max-w-[600px] grid-cols-6 gap-2"
          >
            {REGISTER_STEPS.map((item) => {
              const filled = item.step <= currentStep;
              return (
                <div
                  key={item.step}
                  className={`h-[3.5px] rounded-full transition-colors duration-300 ${
                    filled ? 'bg-[#038593]' : 'bg-[#D9E7E8]'
                  }`}
                />
              );
            })}
          </div>
        </header>

        {/* Centered Step Content */}
        <div className="relative z-10 mx-auto flex w-full max-w-[740px] flex-1 flex-col justify-center px-5 py-6 sm:px-8 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
