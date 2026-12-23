'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Info, RefreshCw } from 'lucide-react';
import {
  clearPersistedRecoveryState,
  getAdminSupportMailto,
} from '@/lib/auth/passwordRecovery';

/** Left teal brand panel matching the Link Expired desktop design. */
function ExpiredSidePanel() {
  return (
    <aside
      aria-label="SmartGen link expired overview"
      className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#038593] px-12 py-16 xl:px-20 select-none"
    >
      {/* Translucent geometric circles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 -top-36 h-[500px] w-[500px] rounded-full bg-[#02A9B7] opacity-25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-[12%] h-[360px] w-[360px] rounded-full bg-[#89D0D6] opacity-18"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 right-[-60px] h-[380px] w-[380px] rounded-full bg-[#02A9B7] opacity-20"
      />

      {/* Brand Messaging */}
      <div className="relative z-10 max-w-[440px]">
        <h2 className="text-[32px] font-bold leading-[40px] tracking-[-0.015em] text-[#FCFDFE]">
          Let&apos;s get you a fresh link
        </h2>
        <p className="mt-3 max-w-[380px] text-[15px] font-normal leading-[23px] text-[#D9E7E8]">
          Reset links expire to keep your account safe.
        </p>
      </div>

      {/* Bottom-left orange sunburst rays */}
      <svg
        aria-hidden="true"
        viewBox="0 0 110 110"
        className="pointer-events-none absolute bottom-0 left-0 h-[120px] w-[120px]"
        fill="none"
      >
        <line x1="-6" y1="104" x2="18" y2="16" stroke="#F5921E" strokeWidth="10" strokeLinecap="round" />
        <line x1="-6" y1="104" x2="48" y2="34" stroke="#F5921E" strokeWidth="10" strokeLinecap="round" />
        <line x1="-6" y1="104" x2="72" y2="62" stroke="#F5921E" strokeWidth="10" strokeLinecap="round" />
        <line x1="-6" y1="104" x2="86" y2="96" stroke="#F5921E" strokeWidth="10" strokeLinecap="round" />
      </svg>
    </aside>
  );
}

/** 8-ray orange radial spinner/burst accent placed at the top-right corner. */
function CornerSunburst() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="pointer-events-none h-11 w-11 sm:h-12 sm:w-12"
      fill="none"
    >
      <g stroke="#F5921E" strokeWidth="4" strokeLinecap="round">
        <line x1="32" y1="8" x2="32" y2="20" />
        <line x1="32" y1="44" x2="32" y2="56" />
        <line x1="8" y1="32" x2="20" y2="32" />
        <line x1="44" y1="32" x2="56" y2="32" />
        <line x1="15.03" y1="15.03" x2="23.51" y2="23.51" />
        <line x1="40.49" y1="40.49" x2="48.97" y2="48.97" />
        <line x1="48.97" y1="15.03" x2="40.49" y2="23.51" />
        <line x1="23.51" y1="40.49" x2="15.03" y2="48.97" />
      </g>
    </svg>
  );
}

/** Circular peach icon badge with clock + broken link illustration and floating dots. */
function ExpiredLinkBadge() {
  return (
    <div className="relative mx-auto flex h-[104px] w-[104px] items-center justify-center sm:h-[112px] sm:w-[112px]">
      {/* Floating accent dots */}
      <span
        aria-hidden="true"
        className="absolute right-[6px] top-[8px] h-2.5 w-2.5 rounded-full bg-[#F5921E]"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-[16px] left-[2px] h-2 w-2 rounded-full bg-[#7EC8CE]"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-[2px] right-[16px] h-1.5 w-1.5 rounded-full bg-[#F5921E]"
      />

      {/* Soft peach circular badge */}
      <div className="flex h-[96px] w-[96px] items-center justify-center rounded-full bg-[#FFF2E2] sm:h-[100px] sm:w-[100px]">
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="h-[52px] w-[52px]"
          fill="none"
        >
          {/* Clock */}
          <circle cx="32" cy="22" r="12.5" stroke="#F5921E" strokeWidth="2.6" />
          <path
            d="M32 15.5V22.5L36.5 25.5"
            stroke="#F5921E"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Tiny break sparks */}
          <line x1="27" y1="38.5" x2="29" y2="41.5" stroke="#F5921E" strokeWidth="2" strokeLinecap="round" />
          <line x1="37" y1="38.5" x2="35" y2="41.5" stroke="#F5921E" strokeWidth="2" strokeLinecap="round" />

          {/* Broken link left half */}
          <path
            d="M25.5 42.5L21 47C19.1 48.9 19.1 52 21 53.9C22.9 55.8 26 55.8 27.9 53.9L30.2 51.6"
            stroke="#F5921E"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Broken link right half */}
          <path
            d="M38.5 42.5L43 47C44.9 48.9 44.9 52 43 53.9C41.1 55.8 38 55.8 36.1 53.9L33.8 51.6"
            stroke="#F5921E"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

export const LinkExpired: React.FC = () => {
  const router = useRouter();
  const adminMailto = getAdminSupportMailto();

  const handleRequestNewLink = () => {
    clearPersistedRecoveryState();
    router.push('/forgot-password');
  };

  return (
    <div className="flex min-h-screen w-full bg-[#FCFDFE] lg:grid lg:grid-cols-2">
      {/* Left Brand Panel - Desktop only */}
      <div className="hidden lg:block lg:min-h-screen">
        <ExpiredSidePanel />
      </div>

      {/* Right Content Panel (Full screen on Mobile) */}
      <main className="relative flex flex-1 flex-col overflow-hidden bg-[#FCFDFE] px-6 py-10 sm:px-10">
        {/* Top-left subtle misty circle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-20 h-[270px] w-[270px] rounded-full bg-[#E5EEEF] lg:h-[300px] lg:w-[300px]"
        />

        {/* Bottom-right soft pale teal circle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-24 h-[300px] w-[300px] rounded-full bg-[#D7ECEE] opacity-75 lg:h-[340px] lg:w-[340px]"
        />

        {/* Top-right orange sunburst */}
        <div className="pointer-events-none absolute right-6 top-8 z-10 sm:right-10 sm:top-10">
          <CornerSunburst />
        </div>

        {/* Desktop top-left SmartGen Logo */}
        <header className="relative z-20 hidden w-full items-center lg:flex">
          <Link
            href="/login"
            aria-label="SmartGen Sign in"
            className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2"
          >
            <Image
              src="/SmartGen Teal Techburst Logo.png"
              alt="SmartGen"
              width={263}
              height={88}
              priority
              className="h-[46px] w-auto object-contain"
            />
          </Link>
        </header>

        {/* Centered Screen Content */}
        <div className="relative z-10 mx-auto flex w-full max-w-[400px] flex-1 flex-col items-center justify-center py-6 sm:max-w-[420px]">
          <section
            aria-labelledby="link-expired-heading"
            className="flex w-full flex-col items-center"
          >
            <ExpiredLinkBadge />

            <h1
              id="link-expired-heading"
              className="mt-5 text-center text-[28px] font-bold leading-[36px] tracking-[-0.015em] text-[#038593] sm:text-[32px] sm:leading-[40px]"
            >
              This link has expired
            </h1>

            <p className="mt-2.5 max-w-[330px] text-center text-[15px] font-normal leading-[22px] text-[#656062] sm:max-w-[360px]">
              This password reset link has expired or has already been used. Request a new link to continue.
            </p>

            {/* Action Card */}
            <div className="mt-7 w-full rounded-[22px] border border-[#E2ECEE] bg-white p-5 shadow-[0_10px_28px_rgba(3,133,147,0.08)] sm:p-6">
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleRequestNewLink}
                  className="flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#038593] px-4 text-[15px] font-semibold leading-[22px] text-[#FCFDFE] shadow-[0_6px_16px_rgba(3,133,147,0.2)] transition-colors hover:bg-[#02717D] active:bg-[#02616B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 sm:text-[16px]"
                >
                  <RefreshCw className="h-[17px] w-[17px]" strokeWidth={2.2} aria-hidden="true" />
                  <span>Request a new link</span>
                </button>

                <Link
                  href="/login"
                  className="flex h-[52px] w-full items-center justify-center rounded-[14px] border-[1.5px] border-[#038593] bg-white px-4 text-[15px] font-semibold leading-[22px] text-[#038593] transition-colors hover:bg-[#E8F6F7]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 sm:text-[16px]"
                >
                  Back to sign in
                </Link>
              </div>
            </div>

            {/* Expiry Info Banner */}
            <div className="mt-5 flex w-full items-start gap-3 rounded-[14px] bg-[#DCE6E7] px-4 py-3.5">
              <span className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#038593] text-white">
                <Info className="h-3 w-3" strokeWidth={2.8} aria-hidden="true" />
              </span>
              <p className="text-[12.5px] font-normal leading-[18.5px] text-[#5C6668] sm:text-[13px]">
                Reset links work once and expire after 30 minutes. Requesting a new link makes any earlier link stop working.
              </p>
            </div>

            {/* Footer Support Link */}
            <p className="mt-5 text-center text-[13px] font-normal leading-[20px] text-[#656062]">
              Still stuck?{' '}
              <a
                href={adminMailto}
                className="rounded text-[#656062] transition-colors hover:text-[#038593] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
              >
                Contact your administrator
              </a>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};
