'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Info } from 'lucide-react';
import { getAdminSupportMailto } from '@/lib/auth/passwordRecovery';

const SECURITY_CHECKLIST = [
  'Password changed',
  'Other devices signed out',
  'Reset link can no longer be used',
] as const;

const AUTO_REDIRECT_SECONDS = 5;

/** Left teal brand panel matching the Password Updated desktop design. */
function SuccessSidePanel() {
  return (
    <aside
      aria-label="SmartGen password updated overview"
      className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#038593] px-12 py-16 xl:px-20 select-none"
    >
      {/* Translucent geometric circles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 -top-36 h-[480px] w-[480px] rounded-full bg-[#02A9B7] opacity-25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[48%] top-[8%] h-[160px] w-[160px] rounded-full bg-[#89D0D6] opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-[16%] h-[360px] w-[360px] rounded-full bg-[#02A9B7] opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-[240px] w-[240px] rounded-full bg-[#89D0D6] opacity-12"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 left-[36%] h-[340px] w-[340px] rounded-full bg-[#02A9B7] opacity-20"
      />

      {/* Brand Messaging */}
      <div className="relative z-10 max-w-[440px]">
        <h2 className="text-[32px] font-bold leading-[40px] tracking-[-0.015em] text-[#FCFDFE]">
          You&apos;re all set
        </h2>
        <p className="mt-3 max-w-[380px] text-[15px] font-normal leading-[23px] text-[#D9E7E8]">
          Your account is secure again.
        </p>
      </div>

      {/* Bottom-left orange sunburst rays */}
      <svg
        aria-hidden="true"
        viewBox="0 0 110 110"
        className="pointer-events-none absolute bottom-0 left-0 h-[120px] w-[120px]"
        fill="none"
      >
        <line x1="-6" y1="104" x2="18" y2="16" stroke="#F5921E" strokeWidth="8" strokeLinecap="round" />
        <line x1="-6" y1="104" x2="40" y2="26" stroke="#F5921E" strokeWidth="8" strokeLinecap="round" />
        <line x1="-6" y1="104" x2="62" y2="48" stroke="#F5921E" strokeWidth="8" strokeLinecap="round" />
        <line x1="-6" y1="104" x2="78" y2="74" stroke="#F5921E" strokeWidth="8" strokeLinecap="round" />
        <line x1="-6" y1="104" x2="88" y2="100" stroke="#F5921E" strokeWidth="8" strokeLinecap="round" />
      </svg>
    </aside>
  );
}

/** Teal checkmark badge surrounded by subtle celebration confetti triangles and dots. */
function SuccessCheckBadge() {
  return (
    <div className="relative mx-auto flex h-[156px] w-[176px] items-center justify-center sm:h-[164px] sm:w-[184px]">
      {/* Confetti burst SVG */}
      <svg
        aria-hidden="true"
        viewBox="0 0 184 164"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
      >
        {/* Top orange triangle */}
        <polygon points="92,16 88,6 96,6" fill="#F5921E" />
        {/* Upper-left orange triangle */}
        <polygon points="48,36 39,29 45,23" fill="#F5921E" />
        {/* Upper-right orange triangle */}
        <polygon points="136,36 139,23 145,29" fill="#F5921E" />
        {/* Left orange triangle */}
        <polygon points="28,82 17,77 18,86" fill="#F5921E" />
        {/* Right orange triangle */}
        <polygon points="156,82 166,77 165,86" fill="#F5921E" />
        {/* Lower-left orange triangle */}
        <polygon points="56,126 48,137 56,140" fill="#F5921E" />
        {/* Lower-right orange triangle */}
        <polygon points="122,126 125,140 132,135" fill="#F5921E" />

        {/* Decorative teal and orange dots */}
        <circle cx="29" cy="34" r="4.5" fill="#038593" />
        <circle cx="63" cy="18" r="2.8" fill="#F5921E" />
        <circle cx="151" cy="57" r="3" fill="#7EC8CE" />
        <circle cx="144" cy="116" r="4.2" fill="#F5921E" />
        <circle cx="34" cy="117" r="3" fill="#7EC8CE" />
        <circle cx="122" cy="138" r="2.5" fill="#038593" />
      </svg>

      {/* Outer pale-teal halo */}
      <div className="relative flex h-[112px] w-[112px] items-center justify-center rounded-full bg-[#E6F5F6]">
        {/* Inner solid SmartGen teal circle */}
        <div className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-[#038593]">
          <Check className="h-9 w-9 text-white" strokeWidth={3} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export const ResetSuccess: React.FC = () => {
  const router = useRouter();
  const [countdown, setCountdown] = useState(AUTO_REDIRECT_SECONDS);
  const [autoRedirect, setAutoRedirect] = useState(true);
  const adminMailto = getAdminSupportMailto();

  useEffect(() => {
    if (!autoRedirect) return;

    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [autoRedirect]);

  useEffect(() => {
    if (autoRedirect && countdown === 0) {
      router.replace('/login');
    }
  }, [autoRedirect, countdown, router]);

  return (
    <div className="flex min-h-screen w-full bg-[#FCFDFE] lg:grid lg:grid-cols-2">
      {/* Left Brand Panel - Desktop only */}
      <div className="hidden lg:block lg:min-h-screen">
        <SuccessSidePanel />
      </div>

      {/* Right Content Panel (Full screen on Mobile) */}
      <main className="relative flex flex-1 flex-col overflow-hidden bg-[#FCFDFE] px-6 py-10 sm:px-10">
        {/* Mobile top-left soft misty rounded shape */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-12 h-[180px] w-[200px] rounded-[64px] bg-[#E3ECEE] lg:hidden"
        />

        {/* Desktop top-right soft misty rounded shape */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 hidden h-[170px] w-[220px] rounded-bl-[64px] bg-[#E6EFEF] lg:block"
        />

        {/* Bottom-right soft pale teal circle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-24 h-[290px] w-[290px] rounded-full bg-[#D7ECEE] opacity-75 lg:h-[340px] lg:w-[340px]"
        />

        {/* Mobile bottom-right peeking orange rays */}
        <svg
          aria-hidden="true"
          viewBox="0 0 80 80"
          className="pointer-events-none absolute bottom-0 right-0 h-[64px] w-[64px] lg:hidden"
          fill="none"
        >
          <line x1="78" y1="78" x2="26" y2="66" stroke="#F5921E" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="78" y1="78" x2="36" y2="48" stroke="#F5921E" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="78" y1="78" x2="54" y2="34" stroke="#F5921E" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="78" y1="78" x2="72" y2="24" stroke="#F5921E" strokeWidth="5.5" strokeLinecap="round" />
        </svg>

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
            aria-labelledby="password-updated-heading"
            className="flex w-full flex-col items-center"
          >
            <SuccessCheckBadge />

            <h1
              id="password-updated-heading"
              className="mt-2 text-center text-[28px] font-bold leading-[36px] tracking-[-0.015em] text-[#038593] sm:text-[32px] sm:leading-[40px]"
            >
              Password updated
            </h1>

            <p className="mt-2.5 max-w-[330px] text-center text-[15px] font-normal leading-[22px] text-[#656062] sm:max-w-[360px]">
              Your password has been changed. Sign in with your new password to continue.
            </p>

            {/* Primary Card with Back to sign in + Security Checklist */}
            <div className="mt-7 w-full rounded-[22px] border border-[#E2ECEE] bg-white p-5 shadow-[0_10px_28px_rgba(3,133,147,0.08)] sm:p-6">
              <Link
                href="/login"
                className="flex h-[52px] w-full items-center justify-center rounded-[14px] bg-[#038593] px-4 text-[15px] font-semibold leading-[22px] text-[#FCFDFE] ring-[4px] ring-[#93DCE1]/75 transition-colors hover:bg-[#02717D] active:bg-[#02616B] focus-visible:outline-none focus-visible:ring-[#02A9B7] sm:text-[16px]"
              >
                Back to sign in
              </Link>

              <ul className="mt-5 space-y-3" aria-label="Security updates applied">
                {SECURITY_CHECKLIST.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E6F5F6]">
                      <Check
                        className="h-3.5 w-3.5 text-[#038593]"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="text-[14px] font-normal leading-[20px] text-[#656062]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Security Notice Banner */}
            <div className="mt-5 flex w-full items-start gap-3 rounded-[14px] bg-[#DCE6E7] px-4 py-3.5">
              <span className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#038593] text-white">
                <Info className="h-3 w-3" strokeWidth={2.8} aria-hidden="true" />
              </span>
              <p className="text-[12.5px] font-normal leading-[18.5px] text-[#5C6668] sm:text-[13px]">
                If this wasn&apos;t you,{' '}
                <a
                  href={adminMailto}
                  className="rounded text-[#5C6668] transition-colors hover:text-[#038593] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
                >
                  contact your administrator
                </a>{' '}
                right away.
              </p>
            </div>

            {/* Auto-redirect countdown */}
            <div className="mt-5 text-center text-[13px] font-normal leading-[20px] text-[#656062]">
              {autoRedirect ? (
                <p>
                  Taking you to sign in in {countdown} {countdown === 1 ? 'second' : 'seconds'}...{' '}
                  <button
                    type="button"
                    onClick={() => setAutoRedirect(false)}
                    className="rounded font-semibold text-[#038593] transition-colors hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
                  >
                    Stay here
                  </button>
                </p>
              ) : (
                <p>
                  Auto-redirect paused.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setCountdown(AUTO_REDIRECT_SECONDS);
                      setAutoRedirect(true);
                    }}
                    className="rounded font-semibold text-[#038593] transition-colors hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
                  >
                    Resume
                  </button>
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
