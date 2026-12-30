'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Building2,
  Check,
  ConciergeBell,
  Headphones,
  Package,
  Pencil,
  Send,
  Shield,
  User,
  Wrench,
} from 'lucide-react';
import { TermsConditionsModal } from '@/components/shared/modals/TermsConditionsModal';
import { PrivacyPolicyModal } from '@/components/shared/modals/PrivacyPolicyModal';
import { clearRegisterDraft } from '@/store/registration/registerStore';
import { ONBOARDING_BRANCHES, type StepBranchData } from './step-branch';
import type { StepDetailsData } from './step-details';

interface StepReviewProps {
  role: string | null;
  fullName: string;
  email: string;
  phone: string;
  branchData: StepBranchData;
  detailsData: StepDetailsData;
  onEditStep: (step: 1 | 2 | 4 | 5) => void;
  onBack: () => void;
  onSubmit: () => void;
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

const LANG_LABEL: Record<string, string> = {
  en: 'English',
  si: 'සිංහල',
  ta: 'தமிழ்',
};

export function StepReview({
  role,
  fullName,
  email,
  phone,
  branchData,
  detailsData,
  onEditStep,
  onBack,
  onSubmit,
}: StepReviewProps) {
  const [confirmed, setConfirmed] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const roleMeta = ROLE_META[role ?? 'TECHNICIAN'] ?? ROLE_META.TECHNICIAN;
  const RoleIcon = roleMeta.icon;
  const primaryBranchName =
    ONBOARDING_BRANCHES.find((b) => b.id === branchData.primaryBranchId)?.name ??
    'Colombo Main';

  return (
    <div className="mx-auto w-full max-w-[680px]">
      <div className="text-center">
        <h1 className="text-[26px] font-bold leading-[34px] tracking-[-0.015em] text-[#038593] sm:text-[30px]">
          Review your request
        </h1>
        <p className="mt-1.5 text-[14px] text-[#656062]">
          Check your details. You can change anything before you submit.
        </p>
      </div>

      {/* 2x2 Summary Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Role Card */}
        <div className="rounded-[18px] border border-[#E2ECEE] bg-white p-5 shadow-[0_4px_16px_rgba(3,133,147,0.04)]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[14px] font-bold text-[#038593]">
              <RoleIcon className="h-4 w-4" aria-hidden="true" />
              Role
            </span>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#038593] hover:underline"
            >
              <Pencil className="h-3 w-3" />
              Edit
            </button>
          </div>
          <p className="mt-3 text-[11.5px] font-medium text-[#6B7280]">Registering as</p>
          <p className="mt-0.5 text-[13.5px] font-semibold text-[#1F2937]">
            {roleMeta.label}
          </p>
          <span className="mt-2 inline-flex rounded-full bg-[#E8F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
            {roleMeta.label}
          </span>
        </div>

        {/* Account Card */}
        <div className="rounded-[18px] border border-[#E2ECEE] bg-white p-5 shadow-[0_4px_16px_rgba(3,133,147,0.04)]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[14px] font-bold text-[#038593]">
              <User className="h-4 w-4" aria-hidden="true" />
              Account
            </span>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#038593] hover:underline"
            >
              <Pencil className="h-3 w-3" />
              Edit
            </button>
          </div>

          <dl className="mt-3 space-y-2.5 text-[12.5px]">
            <div>
              <dt className="text-[11px] text-[#6B7280]">Full name</dt>
              <dd className="font-semibold text-[#1F2937]">
                {fullName || 'Amara Perera'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#6B7280]">Work email</dt>
              <dd className="truncate font-semibold text-[#1F2937]">
                {email || 'amara.perera@smartgen.lk'}
              </dd>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#E8F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
                Verified
              </span>
            </div>
            <div>
              <dt className="text-[11px] text-[#6B7280]">Mobile number</dt>
              <dd className="font-semibold text-[#1F2937]">
                {phone || '+94 77 123 4567'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#6B7280]">Password</dt>
              <dd className="font-medium text-[#4B5563]">
                Set (hidden for security)
              </dd>
            </div>
          </dl>
        </div>

        {/* Company and branch Card */}
        <div className="rounded-[18px] border border-[#E2ECEE] bg-white p-5 shadow-[0_4px_16px_rgba(3,133,147,0.04)]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[14px] font-bold text-[#038593]">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              Company and branch
            </span>
            <button
              type="button"
              onClick={() => onEditStep(4)}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#038593] hover:underline"
            >
              <Pencil className="h-3 w-3" />
              Edit
            </button>
          </div>
          <dl className="mt-3 space-y-2.5 text-[12.5px]">
            <div>
              <dt className="text-[11px] text-[#6B7280]">Company</dt>
              <dd className="font-semibold text-[#1F2937]">
                {branchData.companyName}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#6B7280]">Branch</dt>
              <dd className="flex flex-wrap items-center gap-1.5 font-semibold text-[#1F2937]">
                <span>{primaryBranchName}</span>
                <span className="rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                  Primary
                </span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Role details Card */}
        <div className="rounded-[18px] border border-[#E2ECEE] bg-white p-5 shadow-[0_4px_16px_rgba(3,133,147,0.04)]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[14px] font-bold text-[#038593]">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              Role details
            </span>
            <button
              type="button"
              onClick={() => onEditStep(5)}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#038593] hover:underline"
            >
              <Pencil className="h-3 w-3" />
              Edit
            </button>
          </div>

          <dl className="mt-3 space-y-2 text-[12.5px]">
            <div>
              <dt className="text-[11px] text-[#6B7280]">Job title</dt>
              <dd className="font-semibold text-[#1F2937]">
                {detailsData.jobTitle || `${roleMeta.label} Officer`}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#6B7280]">Employee ID</dt>
              <dd className="italic text-[#6B7280]">
                {detailsData.employeeId || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#6B7280]">Preferred language</dt>
              <dd className="font-semibold text-[#1F2937]">
                {LANG_LABEL[detailsData.preferredLanguage] ?? 'English'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#6B7280]">Manager or approver</dt>
              <dd className="font-semibold text-[#1F2937]">
                {detailsData.managerName || 'Not provided'}
              </dd>
            </div>
            {detailsData.noteToAdmin && (
              <div>
                <dt className="text-[11px] text-[#6B7280]">Note to administrator</dt>
                <dd className="text-[#374151]">&ldquo;{detailsData.noteToAdmin}&rdquo;</dd>
              </div>
            )}
            <div>
              <dt className="text-[11px] text-[#6B7280]">Counter sales (POS)</dt>
              <dd className="font-semibold text-[#1F2937]">
                {detailsData.handlePos ? 'Yes' : 'No'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* What happens next */}
      <div className="mt-5 rounded-[18px] border border-[#CFE7E9] bg-[#E8F6F7] p-5">
        <h2 className="text-[14px] font-bold text-[#038593]">What happens next</h2>
        <ol className="mt-3 space-y-2.5 text-[12.5px] text-[#374151]">
          {[
            'Your administrator reviews your request.',
            "You get an email when it's approved or if something needs changing.",
            'Sign in and start working in your branch.',
          ].map((step, i) => (
            <li key={step} className="flex items-center gap-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#038593] text-[11px] font-bold text-white">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Confirmation Checkbox */}
      <div className="mt-5 flex items-start gap-2.5">
        <input
          id="review-confirm-checkbox"
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-0.5 h-4 w-4 cursor-pointer rounded border-[#CFE0E2] text-[#038593] accent-[#038593] focus:ring-[#02A9B7]"
        />
        <label
          htmlFor="review-confirm-checkbox"
          className="text-[12.5px] leading-[18px] text-[#4B5563]"
        >
          I confirm the details above are correct and I agree to the{' '}
          <button
            type="button"
            onClick={() => setShowTerms(true)}
            className="font-semibold text-[#038593] hover:underline"
          >
            Terms of Use
          </button>{' '}
          and{' '}
          <button
            type="button"
            onClick={() => setShowPrivacy(true)}
            className="font-semibold text-[#038593] hover:underline"
          >
            Privacy Policy
          </button>
          .
        </label>
      </div>

      {/* Actions */}
      <div className="mt-6 flex items-center justify-end gap-4">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 text-[14px] font-semibold text-[#038593] hover:underline"
        >
          Back
        </button>
        <button
          type="button"
          disabled={!confirmed}
          onClick={onSubmit}
          className={`inline-flex h-[48px] items-center justify-center gap-2 rounded-[14px] px-7 text-[14.5px] font-semibold transition-all ${
            confirmed
              ? 'bg-[#038593] text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D]'
              : 'cursor-not-allowed bg-[#DCE7E8] text-[#6B7280]'
          }`}
        >
          <span>Submit request</span>
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-5 text-center text-[12.5px] text-[#656062]">
        Already have an account?{' '}
        <Link
          href="/login"
          onClick={() => clearRegisterDraft()}
          className="font-semibold text-[#038593] hover:underline"
        >
          Sign in
        </Link>
      </p>

      <TermsConditionsModal isOpen={showTerms} onClose={() => setShowTerms(false)} />
      <PrivacyPolicyModal isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} />
    </div>
  );
}
