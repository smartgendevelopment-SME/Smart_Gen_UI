'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ConciergeBell,
  Headphones,
  Package,
  Shield,
  Wrench,
} from 'lucide-react';
import { clearRegisterDraft } from '@/store/registration/registerStore';

export interface BranchSelectionOption {
  id: string;
  name: string;
  address: string;
}

export const ONBOARDING_BRANCHES: BranchSelectionOption[] = [
  { id: 'colombo', name: 'Colombo Main', address: 'No. 12, Galle Road, Colombo 03' },
  { id: 'kandy', name: 'Kandy', address: 'No. 45, Peradeniya Road, Kandy' },
  { id: 'galle', name: 'Galle', address: 'No. 8, Wakwella Road, Galle' },
];

export interface StepBranchData {
  companyCode: string;
  companyName: string;
  companyInitials: string;
  selectedBranchIds: string[];
  primaryBranchId: string;
}

interface StepBranchProps {
  role: string | null;
  value: StepBranchData;
  onChange: (next: StepBranchData) => void;
  onChangeRole: () => void;
  onContinue: () => void;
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

export function StepBranch({
  role,
  value,
  onChange,
  onChangeRole,
  onContinue,
}: StepBranchProps) {
  const [editingCode, setEditingCode] = useState(false);
  const roleMeta = ROLE_META[role ?? 'FRONT_DESK'] ?? ROLE_META.FRONT_DESK;
  const RoleIcon = roleMeta.icon;

  const toggleBranch = (id: string) => {
    const exists = value.selectedBranchIds.includes(id);
    if (exists) {
      if (value.selectedBranchIds.length === 1) return; // keep at least 1 selected
      const nextIds = value.selectedBranchIds.filter((b) => b !== id);
      const nextPrimary =
        value.primaryBranchId === id ? nextIds[0] : value.primaryBranchId;
      onChange({
        ...value,
        selectedBranchIds: nextIds,
        primaryBranchId: nextPrimary,
      });
    } else {
      onChange({
        ...value,
        selectedBranchIds: [...value.selectedBranchIds, id],
        primaryBranchId: value.primaryBranchId || id,
      });
    }
  };

  const makePrimary = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextIds = value.selectedBranchIds.includes(id)
      ? value.selectedBranchIds
      : [...value.selectedBranchIds, id];
    onChange({
      ...value,
      selectedBranchIds: nextIds,
      primaryBranchId: id,
    });
  };

  const count = value.selectedBranchIds.length;

  return (
    <div className="mx-auto w-full max-w-[600px]">
      {/* Heading */}
      <div className="relative text-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          className="pointer-events-none absolute right-0 top-1 hidden h-7 w-7 text-[#F5921E] sm:block"
          fill="currentColor"
        >
          <path d="M18 1 L19.5 16.5 L35 18 L19.5 19.5 L18 35 L16.5 19.5 L1 18 L16.5 16.5 Z" />
        </svg>

        <h1 className="text-[26px] font-bold leading-[34px] tracking-[-0.015em] text-[#038593] sm:text-[30px]">
          Join your company
        </h1>
        <p className="mt-1.5 mx-auto max-w-[420px] text-[14px] leading-[21px] text-[#656062]">
          Enter the company code from your administrator, then choose where you work.
        </p>
      </div>

      {/* Role Summary Bar */}
      <div className="mt-5 flex items-center justify-between rounded-[12px] border border-[#CFE7E9] bg-[#E8F6F7] px-4 py-2.5 text-[13px]">
        <span className="inline-flex items-center gap-2 font-semibold text-[#038593]">
          <RoleIcon className="h-4 w-4" aria-hidden="true" />
          <span>Registering as {roleMeta.label}</span>
        </span>
        <button
          type="button"
          onClick={onChangeRole}
          className="font-semibold text-[#038593] hover:underline"
        >
          Change
        </button>
      </div>

      {/* Company Code Card */}
      <div className="mt-4 rounded-[18px] border border-[#E2ECEE] bg-white p-5 shadow-[0_6px_20px_rgba(3,133,147,0.05)]">
        <label
          htmlFor="company-code-input"
          className="mb-2 block text-[13px] font-semibold text-[#4B5563]"
        >
          Company code
        </label>
        <div className="relative">
          <Building2
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
            aria-hidden="true"
          />
          <input
            id="company-code-input"
            type="text"
            value={value.companyCode}
            onChange={(e) =>
              onChange({ ...value, companyCode: e.target.value.toUpperCase() })
            }
            readOnly={!editingCode && value.companyCode.length > 0}
            placeholder="SG-4K7M-2Q9X"
            className="h-[48px] w-full rounded-[12px] border border-[#DCE6E8] bg-[#FCFDFE] pl-10 pr-10 text-[14.5px] font-semibold tracking-[0.04em] text-[#1F2937] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/25"
          />
          <CheckCircle2
            className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 fill-[#038593] text-white"
            aria-hidden="true"
          />
        </div>
        <p className="mt-2 text-[12px] text-[#6B7280]">
          You&apos;ll find this in your invite email or from your administrator.
        </p>
      </div>

      {/* Accepted Company Card */}
      <div className="mt-4 rounded-[16px] border border-[#CFE7E9] bg-[#E8F6F7] p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-white text-[13px] font-bold text-[#038593] shadow-sm">
              {value.companyInitials}
            </span>
            <div>
              <p className="text-[14px] font-bold text-[#038593]">
                {value.companyName}
              </p>
              <p className="text-[12px] text-[#656062]">Code accepted</p>
            </div>
          </div>
          <CheckCircle2
            className="h-5 w-5 shrink-0 fill-[#038593] text-white"
            aria-hidden="true"
          />
        </div>

        <div className="mt-3 border-t border-[#D3E9EB] pt-2.5 text-[12.5px] text-[#4B5563]">
          Not your company?{' '}
          <button
            type="button"
            onClick={() => setEditingCode(true)}
            className="font-semibold text-[#038593] hover:underline"
          >
            Change code
          </button>
        </div>
      </div>

      {/* Branch Selection */}
      <div className="mt-6">
        <h2 className="text-[16px] font-bold text-[#038593]">Choose your branch</h2>
        <p className="mt-1 text-[13px] text-[#656062]">
          Select every branch where you will work. Your administrator confirms this when approving your account.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ONBOARDING_BRANCHES.map((branch) => {
            const isSelected = value.selectedBranchIds.includes(branch.id);
            const isPrimary = value.primaryBranchId === branch.id;

            return (
              <div
                key={branch.id}
                role="checkbox"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => toggleBranch(branch.id)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    toggleBranch(branch.id);
                  }
                }}
                className={`cursor-pointer rounded-[16px] border p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] ${
                  isSelected
                    ? 'border-[1.5px] border-[#0297A5] bg-[#EBF7F8]'
                    : 'border-[#DCE6E8] bg-white hover:border-[#02A9B7]'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#DCEFF1] text-[#038593]">
                      <Building2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-[#038593]">
                        {branch.name}
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-[16px] text-[#656062]">
                        {branch.address}
                      </p>

                      {isSelected && (
                        <div className="mt-2">
                          {isPrimary ? (
                            <span className="inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                              Primary
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => makePrimary(branch.id, e)}
                              className="text-[11px] font-semibold text-[#038593] hover:underline"
                            >
                              Make primary
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`mt-4 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] transition-colors ${
                      isSelected
                        ? 'bg-[#038593] text-white'
                        : 'border-[1.5px] border-[#CFE0E2] bg-white'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[13px] font-semibold text-[#1F2937]">
            {count} {count === 1 ? 'branch' : 'branches'} selected
          </p>
          <p className="text-[12px] text-[#656062]">
            Don&apos;t see your branch?{' '}
            <a
              href="mailto:?subject=Branch%20Access%20Request"
              className="font-semibold text-[#038593] hover:underline"
            >
              Ask your administrator
            </a>
          </p>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex h-[48px] items-center justify-center gap-2 rounded-[14px] bg-[#038593] px-6 text-[14.5px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] transition-colors hover:bg-[#02717D]"
        >
          <span>
            Continue with {count} {count === 1 ? 'branch' : 'branches'}
          </span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
    </div>
  );
}
