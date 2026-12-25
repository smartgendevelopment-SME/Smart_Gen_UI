'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Calendar,
  Check,
  Clock,
  ConciergeBell,
  Copy,
  Headphones,
  Info,
  Mail,
  MapPin,
  Package,
  Send,
  Shield,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { clearRegisterDraft } from '@/store/registration/registerStore';
import { ONBOARDING_BRANCHES } from './step-branch';

interface StepSubmittedProps {
  role: string | null;
  fullName: string;
  email: string;
  companyName: string;
  primaryBranchId: string;
  referenceCode?: string;
}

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

function SubmittedBadge() {
  return (
    <div className="relative mx-auto flex h-[116px] w-[132px] items-center justify-center">
      {/* Confetti accents */}
      <svg
        aria-hidden="true"
        viewBox="0 0 132 116"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
      >
        <polygon points="66,12 63,3 69,3" fill="#F5921E" />
        <polygon points="28,28 21,22 25,17" fill="#F5921E" />
        <polygon points="104,28 107,17 111,22" fill="#F5921E" />
        <polygon points="20,66 11,64 13,70" fill="#F5921E" />
        <polygon points="112,66 119,70 121,64" fill="#F5921E" />
        <polygon points="40,98 35,106 42,107" fill="#F5921E" />
        <circle cx="94" cy="18" r="2.5" fill="#038593" />
        <circle cx="108" cy="48" r="2.2" fill="#7EC8CE" />
        <circle cx="24" cy="46" r="2.5" fill="#7EC8CE" />
        <circle cx="28" cy="88" r="2.2" fill="#038593" />
      </svg>

      {/* Pale-teal halo + solid teal circle */}
      <div className="relative flex h-[86px] w-[86px] items-center justify-center rounded-full bg-[#E8F6F7]">
        <div className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#038593] text-white">
          <Send className="h-5 w-5 -translate-x-0.5 translate-y-0.5" strokeWidth={2.2} />
        </div>
        {/* Orange clock corner badge */}
        <span className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#F5921E] shadow-sm ring-1 ring-[#FDE6C9]">
          <Clock className="h-4 w-4" strokeWidth={2.4} />
        </span>
      </div>
    </div>
  );
}

export function StepSubmitted({
  role,
  fullName,
  email,
  companyName,
  primaryBranchId,
  referenceCode = 'SG-REG-7K4M2Q',
}: StepSubmittedProps) {
  const [copied, setCopied] = useState(false);

  const roleMeta = ROLE_META[role ?? 'TECHNICIAN'] ?? ROLE_META.TECHNICIAN;
  const RoleIcon = roleMeta.icon;
  const firstName = (fullName || 'there').trim().split(/\s+/)[0];
  const branchName =
    ONBOARDING_BRANCHES.find((b) => b.id === primaryBranchId)?.name ?? 'Colombo Main';

  const submittedAt = new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referenceCode);
      setCopied(true);
      toast.success('Reference number copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.success(`Reference: ${referenceCode}`);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col items-center">
      <SubmittedBadge />

      <h1 className="mt-1 text-center text-[28px] font-bold leading-[36px] tracking-[-0.015em] text-[#038593] sm:text-[32px]">
        Request submitted
      </h1>

      <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FDF1E0] px-3 py-1 text-[12px] font-semibold text-[#B45309]">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Waiting for approval</span>
        <span className="h-1.5 w-1.5 rounded-full bg-[#F5921E]" aria-hidden="true" />
      </span>

      <p className="mt-3 text-center text-[13.5px] leading-[21px] text-[#656062]">
        Thanks, {firstName}. Your request to join {companyName} as {roleMeta.label} has been sent to your administrator. You can&apos;t sign in until it&apos;s approved.
      </p>

      {/* Reference Number Card */}
      <div className="mt-6 w-full rounded-[20px] border border-[#E2ECEE] bg-white p-5 shadow-[0_8px_24px_rgba(3,133,147,0.06)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11.5px] font-medium text-[#6B7280]">
              Reference number
            </p>
            <p className="mt-1 text-[22px] font-bold tracking-[0.03em] text-[#038593]">
              {referenceCode}
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[11.5px] text-[#6B7280]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Submitted {submittedAt}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy reference number"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E8F6F7] text-[#038593] transition-colors hover:bg-[#D3EEF0]"
          >
            {copied ? (
              <Check className="h-4 w-4" strokeWidth={2.5} />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="my-4 border-t border-[#EEF3F4]" />

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F6F7] px-2.5 py-1 text-[11.5px] font-semibold text-[#038593]">
            <RoleIcon className="h-3 w-3" aria-hidden="true" />
            {roleMeta.label}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F6] px-2.5 py-1 text-[11.5px] font-medium text-[#4B5563]">
            <Building2 className="h-3 w-3" aria-hidden="true" />
            {companyName}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F6] px-2.5 py-1 text-[11.5px] font-medium text-[#4B5563]">
            <MapPin className="h-3 w-3" aria-hidden="true" />
            {branchName}
          </span>
        </div>

        <p className="mt-3.5 inline-flex items-center gap-1.5 text-[11.5px] text-[#6B7280]">
          <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Confirmation sent to {email || 'you@smartgen.lk'}</span>
        </p>
      </div>

      {/* What happens next timeline */}
      <div className="mt-4 w-full rounded-[18px] border border-[#CFE7E9] bg-[#E8F6F7] p-5">
        <h2 className="text-[14px] font-bold text-[#038593]">What happens next</h2>

        <ol className="mt-4 space-y-4">
          <li className="relative flex items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#038593] text-white">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            <div>
              <p className="text-[13px] font-bold text-[#038593]">Request submitted</p>
              <p className="text-[11.5px] text-[#4B5563]">We&apos;ve received it.</p>
            </div>
          </li>

          <li className="relative flex items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#F5921E] bg-white">
              <span className="h-2 w-2 rounded-full bg-[#F5921E]" />
            </span>
            <div>
              <p className="text-[13px] font-bold text-[#B45309]">Under review</p>
              <p className="text-[11.5px] text-[#4B5563]">
                Your administrator checks your details. This usually takes about 1 business day.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#02A9B7] bg-white" />
            <div>
              <p className="text-[13px] font-bold text-[#374151]">Decision by email</p>
              <p className="text-[11.5px] text-[#4B5563]">
                You&apos;ll get an email when it&apos;s approved, or if something needs changing.
              </p>
            </div>
          </li>
        </ol>
      </div>

      {/* Info Banner */}
      <div className="mt-4 flex w-full items-start gap-2.5 rounded-[14px] bg-[#DCE6E7] px-4 py-3 text-[12px] leading-[17.5px] text-[#5C6668]">
        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#038593] text-white">
          <Info className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
        </span>
        <span>
          Keep an eye on your inbox, including spam. Save your reference number if you need to contact your administrator.
        </span>
      </div>

      <p className="mt-4 text-center text-[12.5px] text-[#656062]">
        Need to change something?{' '}
        <a
          href="mailto:?subject=Registration%20Request%20Update"
          className="font-semibold text-[#038593] underline"
        >
          Contact your administrator
        </a>
      </p>

      {/* Primary / Secondary Buttons */}
      <div className="mt-4 flex w-full flex-col gap-2.5">
        <Link
          href="/login"
          onClick={() => clearRegisterDraft()}
          className="flex h-[50px] w-full items-center justify-center rounded-[14px] bg-[#038593] text-[14.5px] font-semibold text-white ring-[3px] ring-[#93DCE1]/55 transition-colors hover:bg-[#02717D]"
        >
          Back to sign in
        </Link>
        <Link
          href="/pending-approval"
          className="flex h-[48px] w-full items-center justify-center rounded-[14px] border border-[#038593] bg-white text-[14.5px] font-semibold text-[#038593] transition-colors hover:bg-[#E8F6F7]"
        >
          Check my request status
        </Link>
      </div>
    </div>
  );
}
