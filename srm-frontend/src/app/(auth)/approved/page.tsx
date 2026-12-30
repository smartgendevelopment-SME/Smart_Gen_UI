'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, Info, Lock, Wrench } from 'lucide-react';
import { toast } from 'sonner';

function ApprovedBadge() {
  return (
    <div className="relative mx-auto flex h-[116px] w-[132px] items-center justify-center">
      {/* Confetti triangles & dots */}
      <svg
        aria-hidden="true"
        viewBox="0 0 132 116"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
      >
        <polygon points="66,12 62,2 70,2" fill="#F5921E" />
        <polygon points="28,28 20,21 25,16" fill="#F5921E" />
        <polygon points="104,28 107,16 112,21" fill="#F5921E" />
        <polygon points="18,62 9,59 11,66" fill="#F5921E" />
        <polygon points="114,62 121,66 123,59" fill="#F5921E" />
        <polygon points="34,94 28,103 36,104" fill="#F5921E" />
        <polygon points="98,94 96,104 104,103" fill="#F5921E" />
        <circle cx="48" cy="14" r="2.2" fill="#038593" />
        <circle cx="88" cy="18" r="2.2" fill="#7EC8CE" />
        <circle cx="112" cy="84" r="2.5" fill="#038593" />
        <circle cx="20" cy="84" r="2" fill="#7EC8CE" />
      </svg>

      {/* Pale-teal halo + solid teal check circle */}
      <div className="relative flex h-[86px] w-[86px] items-center justify-center rounded-full bg-[#E8F6F7]">
        <div className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#038593] text-white shadow-sm">
          <Check className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export default function ApprovedPage() {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const reference = 'SG-2025-004817';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      toast.success('Reference number copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.success(`Reference: ${reference}`);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-[#FCFDFE] lg:grid lg:grid-cols-2">
      {/* Left Teal Brand Panel (Desktop) */}
      <aside
        aria-label="SmartGen approved overview"
        className="relative hidden flex-col justify-end overflow-hidden bg-[#038593] px-12 pb-16 pt-12 lg:flex xl:px-20 select-none"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-[440px] w-[440px] rounded-full bg-[#02A9B7] opacity-25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[12%] top-[10%] h-[160px] w-[160px] rounded-full bg-[#89D0D6] opacity-15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-[18%] h-[360px] w-[360px] rounded-full bg-[#02A9B7] opacity-18"
        />

        {/* Bottom-left orange sunburst wedges */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 180"
          className="pointer-events-none absolute bottom-0 left-0 h-[180px] w-[220px] opacity-90"
          fill="none"
        >
          <polygon points="0,180 32,22 72,38" fill="#F5921E" opacity="0.55" />
          <polygon points="0,180 82,42 128,72" fill="#F5921E" opacity="0.7" />
          <polygon points="0,180 144,90 176,132" fill="#F5921E" opacity="0.85" />
          <polygon points="0,180 184,148 198,180" fill="#F5921E" opacity="0.95" />
        </svg>

        <div className="relative z-10 max-w-[400px]">
          <h2 className="text-[32px] font-bold leading-[40px] tracking-[-0.015em] text-white">
            You&apos;re in
          </h2>
          <p className="mt-2.5 text-[15px] leading-[22px] text-[#D9E7E8]">
            Your role and branches are ready.
          </p>
        </div>
      </aside>

      {/* Right Content Panel */}
      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#FCFDFE] px-5 py-10 sm:px-10">
        {/* Top-left misty circle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-16 h-[240px] w-[240px] rounded-full bg-[#E5EEEF]"
        />
        {/* Bottom-right soft teal circle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-[280px] w-[280px] rounded-full bg-[#D7ECEE] opacity-75"
        />

        {/* Top-right peeking orange wedge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 80 80"
          className="pointer-events-none absolute right-0 top-0 h-[72px] w-[72px]"
          fill="none"
        >
          <polygon points="80,0 24,0 80,58" fill="#F5921E" opacity="0.8" />
        </svg>

        <div className="relative z-10 mx-auto flex w-full max-w-[440px] flex-col items-center">
          <ApprovedBadge />

          <h1 className="mt-1 text-center text-[28px] font-bold leading-[36px] tracking-[-0.015em] text-[#038593] sm:text-[32px]">
            Your account is approved
          </h1>
          <p className="mt-2 max-w-[340px] text-center text-[14px] leading-[21px] text-[#656062]">
            Welcome to SmartGen. Here is what your administrator set up for you. Sign in to get started.
          </p>

          {/* Details Summary Card */}
          <div className="mt-6 w-full rounded-[20px] border border-[#E2ECEE] bg-white p-5 shadow-[0_8px_24px_rgba(3,133,147,0.06)]">
            <div className="space-y-3.5 text-[13px]">
              <div className="border-b border-[#EEF3F4] pb-3">
                <p className="text-[11px] font-medium text-[#6B7280]">Name</p>
                <p className="mt-0.5 font-semibold text-[#1F2937]">Nimali Perera</p>
              </div>

              <div className="border-b border-[#EEF3F4] pb-3">
                <p className="text-[11px] font-medium text-[#6B7280]">Work email</p>
                <p className="mt-0.5 font-semibold text-[#1F2937]">n***@company.com</p>
              </div>

              <div className="border-b border-[#EEF3F4] pb-3">
                <p className="text-[11px] font-medium text-[#6B7280]">Role</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8F6F7] text-[#038593]">
                    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-bold text-[#038593]">Front Desk</span>
                </div>
                <div className="mt-2.5 flex items-center gap-2 rounded-[10px] bg-[#FFF4E5] px-3 py-2 text-[11.5px] text-[#9A5B13]">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#F5921E] text-[10px] font-bold text-[#F5921E]">
                    i
                  </span>
                  <span>
                    You requested Technician. Your administrator approved Front Desk.
                  </span>
                </div>
              </div>

              <div className="border-b border-[#EEF3F4] pb-3">
                <p className="text-[11px] font-medium text-[#6B7280]">Branches</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E8] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#374151]">
                    Colombo Fort
                    <span className="rounded-full bg-[#E6F6F7] px-1.5 py-0.5 text-[10px] font-semibold text-[#038593]">
                      Primary
                    </span>
                  </span>
                  <span className="rounded-full border border-[#DCE6E8] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#374151]">
                    Kandy City
                  </span>
                  <span className="rounded-full border border-[#DCE6E8] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#374151]">
                    Galle Road
                  </span>
                  <span className="rounded-full bg-[#F1F5F6] px-2.5 py-1 text-[11.5px] font-semibold text-[#4B5563]">
                    +2 more
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-[#6B7280]">Reference</p>
                  <p className="mt-0.5 font-semibold tracking-[0.02em] text-[#1F2937]">
                    {reference}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy reference number"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#DCE6E8] bg-[#FCFDFE] text-[#038593] hover:bg-[#E8F6F7]"
                >
                  {copied ? (
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* What you can do now */}
          <div className="mt-4 w-full rounded-[16px] border border-[#CFE7E9] bg-[#E8F6F7] p-4">
            <p className="text-[12.5px] font-bold text-[#038593]">
              What you can do now
            </p>
            <ul className="mt-2.5 space-y-1.5 text-[12.5px] text-[#374151]">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#02A9B7]" strokeWidth={2.6} />
                <span>Create repair jobs and manage customers</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#02A9B7]" strokeWidth={2.6} />
                <span>Issue invoices and take payments</span>
              </li>
            </ul>
          </div>

          {/* Sign in button -> real Login screen */}
          <button
            type="button"
            onClick={() => router.push('/login')}
            className="mt-5 flex h-[50px] w-full items-center justify-center rounded-[14px] bg-[#038593] text-[15px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] transition-colors hover:bg-[#02717D]"
          >
            Sign in
          </button>

          <p className="mt-3 text-center text-[12.5px] text-[#038593]">
            <a
              href="mailto:?subject=Approved%20Account%20Question"
              className="font-semibold hover:underline"
            >
              Something looks wrong? Contact your administrator
            </a>
          </p>

          <div className="mt-4 flex w-full items-start gap-2.5 rounded-[12px] bg-[#DCE6E7] px-3.5 py-2.5 text-[11.5px] leading-[16.5px] text-[#5C6668]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#038593]" />
            <span>
              For your security we don&apos;t sign you in automatically. Use the password you created.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
