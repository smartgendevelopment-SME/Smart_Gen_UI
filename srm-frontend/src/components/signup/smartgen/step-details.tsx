'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  ConciergeBell,
  Headphones,
  Info,
  KeyRound,
  Lock,
  MapPin,
  Package,
  Shield,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { clearRegisterDraft } from '@/store/registration/registerStore';
import { ONBOARDING_BRANCHES } from './step-branch';

export interface ApproverOption {
  id: string;
  fullName: string;
  email: string;
  role: string;
  branchName: string;
}

export interface StepDetailsData {
  jobTitle: string;
  employeeId: string;
  preferredLanguage: 'en' | 'si' | 'ta';
  managerId?: string;
  managerName: string;
  noteToAdmin: string;
  handlePos: boolean;
}

interface StepDetailsProps {
  role: string | null;
  companyId?: string;
  companyName: string;
  primaryBranchId: string;
  value: StepDetailsData;
  onChange: (next: StepDetailsData) => void;
  onChangeRole: () => void;
  onChangeBranch: () => void;
  onContinue: () => void;
}

const ROLE_META: Record<
  string,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    canDo: string[];
    hidden: string[];
  }
> = {
  TECHNICIAN: {
    label: 'Technician',
    icon: Wrench,
    canDo: [
      'View assigned repair jobs and notes',
      'Update repair progress and status',
      'Request spare parts from inventory',
      'Add diagnostic photos and findings',
      'Mark completed repairs ready for pickup',
    ],
    hidden: [
      'Admin dashboard and staff performance',
      'User and role management',
      'Financial reports and VAT settings',
    ],
  },
  FRONT_DESK: {
    label: 'Front Desk',
    icon: ConciergeBell,
    canDo: [
      'Register customers and devices',
      'Take intake photos and customer signatures',
      'Assign technicians and enter quotes',
      'Issue tax invoices and record payments',
      'Hand over repaired devices',
      'Convert online requests into jobs',
    ],
    hidden: [
      'Admin dashboard and staff performance',
      'User and role management',
      'Stock adjustments and approvals',
    ],
  },
  STAFF: {
    label: 'Inventory',
    icon: Package,
    canDo: [
      'Receive supplier shipments and stock',
      'Track low-stock and out-of-stock alerts',
      'Request stock adjustments with reasons',
      'Dispatch and receive branch transfers',
      'Manage item SKUs and barcode labels',
    ],
    hidden: [
      'Admin dashboard and staff performance',
      'User and role management',
      'Invoice numbering and VAT settings',
    ],
  },
  ADMIN: {
    label: 'Admin',
    icon: Shield,
    canDo: [
      'Full access to all branches and departments',
      'Approve registrations and credit notes',
      'Manage users, roles, and branch settings',
      'View financial and performance reports',
    ],
    hidden: ['None — full platform access'],
  },
  MANAGER: {
    label: 'Manager',
    icon: Shield,
    canDo: [
      'Oversee branch repair and sales workflow',
      'Approve credit notes and stock adjustments',
      'Monitor technician performance',
      'Review daily branch reports',
    ],
    hidden: ['System-wide VAT and company billing'],
  },
  CUSTOMER: {
    label: 'Customer',
    icon: Headphones,
    canDo: ['Track repair job status', 'View invoices and warranty details'],
    hidden: ['Internal staff and admin screens'],
  },
};

const DEFAULT_JOB_TITLES: Record<string, string> = {
  TECHNICIAN: 'Repair Technician',
  FRONT_DESK: 'Front Desk Officer',
  STAFF: 'Inventory Specialist',
  ADMIN: 'System Administrator',
  MANAGER: 'Branch Manager',
  CUSTOMER: 'Customer',
};

function generateEmployeeId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `EMP-${num}`;
}

export function StepDetails({
  role,
  companyId,
  companyName,
  primaryBranchId,
  value,
  onChange,
  onChangeRole,
  onChangeBranch,
  onContinue,
}: StepDetailsProps) {
  const roleMeta = ROLE_META[role ?? 'FRONT_DESK'] ?? ROLE_META.FRONT_DESK;
  const RoleIcon = roleMeta.icon;
  const branchName =
    ONBOARDING_BRANCHES.find((b) => b.id === primaryBranchId)?.name ?? 'Colombo Main';

  const [approverOpen, setApproverOpen] = React.useState(false);
  const [approvers, setApprovers] = React.useState<ApproverOption[]>([]);
  const [loadingApprovers, setLoadingApprovers] = React.useState(false);

  // Fetch real approved Admins & Branch Managers from Smart_Gen_API
  React.useEffect(() => {
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
    if (!apiBase) return;

    const params = new URLSearchParams();
    if (companyId) params.set('company_id', companyId);
    if (primaryBranchId) params.set('branch_id', primaryBranchId);

    setLoadingApprovers(true);
    fetch(`${apiBase}/v1/register/approvers?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.approvers)) {
          setApprovers(data.approvers);
        }
      })
      .catch(() => undefined)
      .finally(() => setLoadingApprovers(false));
  }, [companyId, primaryBranchId]);

  const filteredApprovers = React.useMemo(() => {
    const q = value.managerName.trim().toLowerCase();
    if (!q) return approvers;
    return approvers.filter(
      (a) =>
        a.fullName.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.role.toLowerCase().includes(q),
    );
  }, [approvers, value.managerName]);

  // Auto-fill default Job title and auto-generate Employee ID once when entering Step 5
  React.useEffect(() => {
    const updates: Partial<StepDetailsData> = {};
    if (!value.jobTitle.trim()) {
      updates.jobTitle = DEFAULT_JOB_TITLES[role ?? 'FRONT_DESK'] ?? `${roleMeta.label} Officer`;
    }
    if (!value.employeeId.trim()) {
      updates.employeeId = generateEmployeeId();
    }
    if (Object.keys(updates).length > 0) {
      onChange({ ...value, ...updates });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  return (
    <div className="mx-auto w-full max-w-[700px]">
      {/* Heading */}
      <div className="text-center">
        <h1 className="text-[26px] font-bold leading-[34px] tracking-[-0.015em] text-[#038593] sm:text-[30px]">
          A few work details
        </h1>
        <p className="mt-1.5 text-[14px] text-[#656062]">
          This helps your administrator approve your {roleMeta.label} account faster.
        </p>

        {/* Summary Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CFE7E9] bg-[#E8F6F7] px-3 py-1 text-[12px] font-semibold text-[#038593]">
            <RoleIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{roleMeta.label}</span>
            <button
              type="button"
              onClick={onChangeRole}
              className="ml-0.5 underline hover:text-[#026A75]"
            >
              Change
            </button>
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F6] px-3 py-1 text-[12px] font-medium text-[#4B5563]">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{companyName}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F6F7] px-3 py-1 text-[12px] font-medium text-[#038593]">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{branchName}</span>
            <button
              type="button"
              onClick={onChangeBranch}
              className="ml-0.5 font-semibold underline hover:text-[#026A75]"
            >
              Change
            </button>
          </span>
        </div>
      </div>

      {/* 2-Column Content */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-12">
        {/* Left Form Card */}
        <div className="rounded-[20px] border border-[#E2ECEE] bg-white p-5 shadow-[0_6px_20px_rgba(3,133,147,0.05)] md:col-span-7 space-y-4">
          {/* Job title */}
          <div>
            <label
              htmlFor="job-title"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]"
            >
              Job title
            </label>
            <div className="relative">
              <BadgeCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                id="job-title"
                type="text"
                value={value.jobTitle}
                onChange={(e) => onChange({ ...value, jobTitle: e.target.value })}
                placeholder={`${roleMeta.label} Officer`}
                className="h-[46px] w-full rounded-[12px] border-[1.5px] border-[#0297A5] bg-white pl-10 pr-3.5 text-[13.5px] text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#93DCE1]/50"
              />
            </div>
            <p className="mt-1 text-[11px] text-[#6B7280]">
              Edit if your title is different.
            </p>
          </div>

          {/* Employee ID */}
          <div>
            <label
              htmlFor="employee-id"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]"
            >
              Employee ID (optional)
            </label>
            <div className="relative">
              <UserCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                id="employee-id"
                type="text"
                value={value.employeeId}
                onChange={(e) => onChange({ ...value, employeeId: e.target.value })}
                placeholder="e.g. EMP-0142"
                className="h-[46px] w-full rounded-[12px] border border-[#DCE6E8] bg-[#FCFDFE] pl-10 pr-3.5 text-[13.5px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/20"
              />
            </div>
            <p className="mt-1 text-[11px] text-[#6B7280]">
              Only if your company uses employee IDs.
            </p>
          </div>

          {/* Preferred language */}
          <div>
            <span className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]">
              Preferred language
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'en', label: 'English' },
                  { id: 'si', label: 'සිංහල' },
                  { id: 'ta', label: 'தமிழ்' },
                ] as const
              ).map((lang) => {
                const active = value.preferredLanguage === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() =>
                      onChange({ ...value, preferredLanguage: lang.id })
                    }
                    className={`h-[40px] rounded-[10px] border text-[12.5px] font-semibold transition-colors ${
                      active
                        ? 'border-[#038593] bg-[#038593] text-white'
                        : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7]'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-[11px] text-[#6B7280]">
              The app will use this language. You can change it later in settings.
            </p>
          </div>

          {/* Manager or approver (searchable dropdown from real DB accounts) */}
          <div className="relative">
            <label
              htmlFor="manager-name"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]"
            >
              Manager or approver (optional)
            </label>
            <input
              id="manager-name"
              type="text"
              autoComplete="off"
              value={value.managerName}
              onFocus={() => setApproverOpen(true)}
              onBlur={() => setTimeout(() => setApproverOpen(false), 160)}
              onChange={(e) =>
                onChange({
                  ...value,
                  managerName: e.target.value,
                  managerId: undefined,
                })
              }
              placeholder="Search name or email"
              className="h-[46px] w-full rounded-[12px] border border-[#DCE6E8] bg-[#FCFDFE] px-3.5 text-[13.5px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/20"
            />

            {approverOpen && (
              <div className="absolute left-0 right-0 top-[76px] z-30 max-h-[220px] overflow-y-auto rounded-[12px] border border-[#D9E7E8] bg-white p-1.5 shadow-[0_12px_28px_rgba(3,133,147,0.14)]">
                {loadingApprovers ? (
                  <p className="px-3 py-2.5 text-[12px] text-[#6B7280]">Loading accounts...</p>
                ) : filteredApprovers.length === 0 ? (
                  <p className="px-3 py-2.5 text-[12px] text-[#6B7280]">
                    No matching approvers found.
                  </p>
                ) : (
                  <ul role="listbox" aria-label="Approvers">
                    {filteredApprovers.map((person) => {
                      const selected = value.managerId === person.id;
                      return (
                        <li key={person.id}>
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              onChange({
                                ...value,
                                managerId: person.id,
                                managerName: person.fullName,
                              });
                              setApproverOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-left transition-colors ${
                              selected
                                ? 'bg-[#E6F6F7] text-[#038593]'
                                : 'hover:bg-[#F3FAFA] text-[#1F2937]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-semibold text-[#038593]">
                                {person.fullName}
                              </p>
                              <p className="truncate text-[11px] text-[#6B7280]">
                                {person.email} · {person.branchName}
                              </p>
                            </div>
                            <span className="shrink-0 rounded-full bg-[#EEF2F3] px-2 py-0.5 text-[10px] font-semibold text-[#4B5563]">
                              {person.role}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}

            <p className="mt-1 text-[11px] text-[#6B7280]">
              Tell us who can confirm you work here.
            </p>
          </div>

          {/* Note to administrator */}
          <div>
            <label
              htmlFor="admin-note"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]"
            >
              Note to administrator (optional)
            </label>
            <div className="relative">
              <textarea
                id="admin-note"
                rows={3}
                maxLength={200}
                value={value.noteToAdmin}
                onChange={(e) =>
                  onChange({ ...value, noteToAdmin: e.target.value.slice(0, 200) })
                }
                placeholder="Anything that helps with approval, for example 'Starting Monday at the counter'"
                className="w-full resize-none rounded-[12px] border border-[#DCE6E8] bg-[#FCFDFE] px-3.5 py-2.5 text-[13px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/20"
              />
              <span className="absolute bottom-2 right-3 text-[10.5px] text-[#6B7280]">
                {value.noteToAdmin.length}/200
              </span>
            </div>
          </div>

          {/* POS Toggle */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div>
              <p className="text-[12.5px] font-semibold text-[#1F2937]">
                I will also handle counter sales (POS)
              </p>
              <p className="text-[11px] text-[#6B7280]">
                Adds the POS screens to your account if approved.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={value.handlePos}
              onClick={() => onChange({ ...value, handlePos: !value.handlePos })}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                value.handlePos ? 'bg-[#038593]' : 'bg-[#D6E1E3]'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  value.handlePos ? 'left-[22px]' : 'left-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Right Capabilities Card */}
        <div className="flex flex-col gap-4 md:col-span-5">
          <div className="rounded-[20px] border border-[#CFE7E9] bg-[#E8F6F7] p-5">
            <div className="flex items-start gap-2.5">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" />
              <h2 className="text-[14px] font-bold leading-snug text-[#038593]">
                What you&apos;ll be able to do as {roleMeta.label}
              </h2>
            </div>

            <ul className="mt-4 space-y-2.5">
              {roleMeta.canDo.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[12.5px] text-[#374151]">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#02A9B7] text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
              {value.handlePos && (
                <li className="flex items-start gap-2.5 text-[12.5px] font-semibold text-[#038593]">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#038593] text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  <span>Counter sales (POS), held sales &amp; checkout</span>
                </li>
              )}
            </ul>

            <p className="mt-5 text-[12px] font-bold text-[#4B5563]">
              What stays hidden
            </p>
            <ul className="mt-2.5 space-y-2">
              {!value.handlePos && role === 'FRONT_DESK' && (
                <li className="flex items-start gap-2 text-[12px] text-[#656062]">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
                  <span>Counter sales (POS) screens</span>
                </li>
              )}
              {roleMeta.hidden.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[12px] text-[#656062]">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-[14px] bg-[#E3EFF1] px-4 py-3 text-[12px] leading-[17.5px] text-[#4B5563]">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#038593] text-white">
              <Info className="h-2.5 w-2.5" strokeWidth={3} />
            </span>
            <span>
              Your administrator reviews every request. You&apos;ll get an email when it&apos;s approved.
            </span>
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex h-[48px] items-center justify-center gap-2 rounded-[14px] bg-[#038593] px-7 text-[14.5px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] transition-colors hover:bg-[#02717D]"
        >
          <span>Continue</span>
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
