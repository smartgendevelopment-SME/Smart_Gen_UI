'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ConciergeBell,
  Loader2,
  Package,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebounce } from '@/hooks/useDebounce';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  fetchCompanyBranches,
  searchCompanies,
  type BranchSummary,
  type CompanySummary,
} from '@/lib/auth/registerCompanyService';
import { REGISTER_ROLES, type RegisterRoleId } from '@/lib/auth/registerSchema';
import { clearRegisterDraft, useRegisterStore } from '@/store/registration/registerStore';

interface StepBranchProps {
  onChangeRole: () => void;
  onExitToSignIn: () => void;
}

const ROLE_ICONS: Record<RegisterRoleId, React.ComponentType<{ className?: string }>> = {
  FRONT_DESK: ConciergeBell,
  TECHNICIAN: Wrench,
  STAFF: Package,
  ADMIN: ShieldCheck,
};

export function FindYourTeamSidebarFooter() {
  const { t } = useTranslation();
  const mounted = useIsMounted();
  const tx = (key: string, fallback: string) => (mounted ? t(key, fallback) : fallback);

  return (
    <div className="flex items-start gap-4 pt-2">
      {/* 8-ray orange SmartGen starburst */}
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className="h-14 w-14 shrink-0"
        fill="none"
      >
        <g stroke="#F49423" strokeWidth="3.5" strokeLinecap="round">
          <line x1="32" y1="6" x2="32" y2="22" />
          <line x1="32" y1="42" x2="32" y2="58" />
          <line x1="6" y1="32" x2="22" y2="32" />
          <line x1="42" y1="32" x2="58" y2="32" />
          <line x1="13.6" y1="13.6" x2="24.9" y2="24.9" />
          <line x1="39.1" y1="39.1" x2="50.4" y2="50.4" />
          <line x1="50.4" y1="13.6" x2="39.1" y2="24.9" />
          <line x1="24.9" y1="39.1" x2="13.6" y2="50.4" />
        </g>
      </svg>
      <div>
        <h3 className="text-[22px] font-bold leading-[28px] text-[#FCFDFE]">
          {tx('register.branch.sidebarTitle', 'Find your team')}
        </h3>
        <p className="mt-1 text-[13.5px] leading-[20px] text-[#D9E7E8]">
          {tx(
            'register.branch.sidebarSubtitle',
            'Your administrator confirms your branches before you get access.',
          )}
        </p>
      </div>
    </div>
  );
}

export function StepBranch({ onChangeRole, onExitToSignIn }: StepBranchProps) {
  const { t } = useTranslation();
  const mounted = useIsMounted();
  const searchInputId = useId();
  const listboxId = useId();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const role = useRegisterStore((s) => s.role);
  const registrationToken = useRegisterStore((s) => s.registrationToken);
  const selectedCompany = useRegisterStore((s) => s.selectedCompany);
  const selectedBranches = useRegisterStore((s) => s.selectedBranches);
  const primaryBranchId = useRegisterStore((s) => s.primaryBranchId);
  const setSelectedCompany = useRegisterStore((s) => s.setSelectedCompany);
  const toggleBranchSelection = useRegisterStore((s) => s.toggleBranchSelection);
  const setPrimaryBranch = useRegisterStore((s) => s.setPrimaryBranch);

  const [query, setQuery] = useState(() => selectedCompany?.code || selectedCompany?.name || '');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [companies, setCompanies] = useState<CompanySummary[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [companyError, setCompanyError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [companyRetryTick, setCompanyRetryTick] = useState(0);

  const [branches, setBranches] = useState<BranchSummary[]>([]);
  const [isLoadingBranches, setIsLoadingBranches] = useState(false);
  const [branchError, setBranchError] = useState<string | null>(null);
  const [branchRetryTick, setBranchRetryTick] = useState(0);

  const [showSavedSummary, setShowSavedSummary] = useState(false);

  const companyReqSeqRef = useRef(0);
  const companyAbortRef = useRef<AbortController | null>(null);
  const branchReqSeqRef = useRef(0);
  const branchAbortRef = useRef<AbortController | null>(null);

  const debouncedQuery = useDebounce(query, 300);

  const tx = useCallback(
    (key: string, fallback: string) => (mounted ? t(key, fallback) : fallback),
    [mounted, t],
  );

  const activeRoleMeta = REGISTER_ROLES.find((r) => r.id === role) ?? REGISTER_ROLES[0];
  const RoleIcon = ROLE_ICONS[activeRoleMeta.id];
  const displayRoleTitle = mounted
    ? t(`register.roles.${activeRoleMeta.id}.title`, activeRoleMeta.title)
    : activeRoleMeta.title;

  // Debounced company search with AbortController + sequence guard so stale keystrokes never overwrite newer results
  useEffect(() => {
    const trimmed = debouncedQuery.trim();

    if (
      selectedCompany &&
      (trimmed === selectedCompany.code || trimmed === selectedCompany.name)
    ) {
      return;
    }

    if (!trimmed) {
      companyAbortRef.current?.abort();
      const clearTimer = setTimeout(() => {
        setCompanies([]);
        setCompanyError(null);
        setHasSearched(false);
        setIsSearching(false);
      }, 0);
      return () => clearTimeout(clearTimer);
    }

    companyAbortRef.current?.abort();
    const controller = new AbortController();
    companyAbortRef.current = controller;
    const reqId = ++companyReqSeqRef.current;

    const startTimer = setTimeout(() => {
      setIsSearching(true);
      setCompanyError(null);
      setDropdownOpen(true);

      void searchCompanies(trimmed, {
        signal: controller.signal,
        registrationToken,
      }).then((result) => {
        if (reqId !== companyReqSeqRef.current || controller.signal.aborted) return;
        setIsSearching(false);
        setHasSearched(true);
        if (result.ok) {
          setCompanies(result.companies);
          setCompanyError(null);
        } else if (result.error !== 'ABORTED') {
          setCompanies([]);
          setCompanyError(
            result.error ?? tx('register.branch.companySearchError', 'Unable to load companies right now.'),
          );
        }
      });
    }, 0);

    return () => {
      clearTimeout(startTimer);
      controller.abort();
    };
  }, [companyRetryTick, debouncedQuery, registrationToken, selectedCompany, tx]);

  // Dependent branch loader with AbortController + sequence guard so branches from another company can never appear
  useEffect(() => {
    const companyId = selectedCompany?.id;
    branchAbortRef.current?.abort();

    if (!companyId) {
      const clearTimer = setTimeout(() => {
        setBranches([]);
        setBranchError(null);
        setIsLoadingBranches(false);
      }, 0);
      return () => clearTimeout(clearTimer);
    }

    const controller = new AbortController();
    branchAbortRef.current = controller;
    const reqId = ++branchReqSeqRef.current;

    const startTimer = setTimeout(() => {
      setBranches([]);
      setIsLoadingBranches(true);
      setBranchError(null);

      void fetchCompanyBranches(companyId, {
        signal: controller.signal,
        registrationToken,
      }).then((result) => {
        if (reqId !== branchReqSeqRef.current || controller.signal.aborted) return;
        setIsLoadingBranches(false);
        if (result.ok) {
          // Extra safety check ensuring every branch belongs strictly to the selected company
          setBranches(result.branches.filter((b) => b.companyId === companyId));
          setBranchError(null);
        } else if (result.error !== 'ABORTED') {
          setBranches([]);
          setBranchError(
            result.error ?? tx('register.branch.branchLoadError', 'Unable to load branches for this company.'),
          );
        }
      });
    }, 0);

    return () => {
      clearTimeout(startTimer);
      controller.abort();
    };
  }, [branchRetryTick, registrationToken, selectedCompany?.id, tx]);

  const handleSelectCompany = (company: CompanySummary) => {
    setSelectedCompany(company);
    setQuery(company.code || company.name);
    setDropdownOpen(false);
    setCompanies([]);
    setCompanyError(null);
    setHasSearched(false);
    setShowSavedSummary(false);
  };

  const handleChangeCode = () => {
    companyAbortRef.current?.abort();
    branchAbortRef.current?.abort();
    setSelectedCompany(null);
    setBranches([]);
    setBranchError(null);
    setQuery('');
    setCompanies([]);
    setHasSearched(false);
    setCompanyError(null);
    setShowSavedSummary(false);
    setDropdownOpen(true);
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 0);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setShowSavedSummary(false);
    if (
      selectedCompany &&
      value.trim() !== selectedCompany.code &&
      value.trim() !== selectedCompany.name
    ) {
      setSelectedCompany(null);
      setBranches([]);
      setBranchError(null);
    }
    setDropdownOpen(Boolean(value.trim()));
  };

  const selectedCount = selectedBranches.length;
  const canContinue = Boolean(selectedCompany) && selectedCount > 0;

  const selectedCountLabel =
    selectedCount === 0
      ? tx('register.branch.selectedNone', 'No branches selected')
      : selectedCount === 1
        ? tx('register.branch.selectedOne', '1 branch selected')
        : mounted
          ? t('register.branch.selectedMany', { count: selectedCount })
          : `${selectedCount} branches selected`;

  const continueLabel = !canContinue
    ? tx('register.branch.continueDisabled', 'Continue')
    : selectedCount === 1
      ? tx('register.branch.continueOne', 'Continue with 1 branch')
      : mounted
        ? t('register.branch.continueMany', { count: selectedCount })
        : `Continue with ${selectedCount} branches`;

  if (showSavedSummary && selectedCompany && selectedBranches.length > 0) {
    return (
      <div className="w-full max-w-[540px] mx-auto">
        <div className="text-center mb-6">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E9F5F6] text-[#038593]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-[24px] sm:text-[26px] font-bold leading-[32px] text-[#038593]">
            {tx('register.branch.savedTitle', 'Company & branches saved')}
          </h1>
          <p className="mt-2 text-[14px] leading-[21px] text-[#656062]">
            {tx(
              'register.branch.savedSubtitle',
              'Your selection is saved in this registration session. Step 5 (Role details) will continue from here.',
            )}
          </p>
        </div>

        <div className="rounded-[20px] border border-[#D9E7E8] bg-white p-6 shadow-[0_8px_24px_rgba(3,133,147,0.08)] space-y-4">
          <div className="flex items-center gap-3 rounded-[14px] bg-[#EBF6F7] p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[14px] font-bold text-[#038593] border border-[#CBE7E9]">
              {selectedCompany.logoInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold text-[#038593]">{selectedCompany.name}</p>
              {selectedCompany.code && (
                <p className="text-[12.5px] text-[#656062]">{selectedCompany.code}</p>
              )}
            </div>
          </div>

          <ul className="space-y-2">
            {selectedBranches.map((branch) => {
              const isPrimary = branch.id === primaryBranchId;
              return (
                <li
                  key={branch.id}
                  className="flex items-center justify-between gap-2 rounded-[12px] border border-[#D9E7E8] bg-[#FCFDFE] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-[#038593]">{branch.name}</p>
                    {branch.address && (
                      <p className="truncate text-[12px] text-[#656062]">{branch.address}</p>
                    )}
                  </div>
                  {isPrimary && (
                    <span className="shrink-0 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                      {tx('register.branch.primaryBadge', 'Primary')}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowSavedSummary(false)}
              className="flex h-[46px] flex-1 items-center justify-center rounded-[12px] border border-[#D9E7E8] bg-[#FCFDFE] px-4 text-[14px] font-semibold text-[#038593] hover:bg-[#E9F5F6] transition-colors"
            >
              {tx('register.branch.editSelection', 'Edit company & branches')}
            </button>
            <Link
              href="/login"
              onClick={() => {
                clearRegisterDraft();
                onExitToSignIn();
              }}
              className="flex h-[46px] flex-1 items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[14px] font-semibold text-[#FCFDFE] hover:bg-[#02717D] transition-colors"
            >
              {tx('register.verify.goToSignIn', 'Go to Sign in')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[580px] mx-auto">
      {/* Heading with subtle orange 4-point sparkle */}
      <div className="relative text-center mb-5">
        <svg
          aria-hidden="true"
          viewBox="0 0 28 28"
          className="pointer-events-none hidden sm:block absolute -right-2 top-0 h-6 w-6 text-[#F49423]"
          fill="none"
        >
          <path
            d="M14 2 V26 M2 14 H26"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="14" cy="14" r="2.2" fill="currentColor" />
        </svg>

        <h1 className="text-[26px] sm:text-[28px] font-bold leading-[34px] text-[#038593]">
          {tx('register.branch.heading', 'Join your company')}
        </h1>
        <p className="mt-1.5 text-[14px] sm:text-[15px] leading-[22px] text-[#656062]">
          {tx(
            'register.branch.subtitle',
            'Enter the company code from your administrator, then choose where you work.',
          )}
        </p>
      </div>

      {/* Role Pill Banner */}
      <div className="mb-4 flex items-center justify-between gap-3 rounded-[12px] border border-[#CBE7E9] bg-[#EBF6F7] px-4 py-2.5 text-[13px]">
        <div className="flex items-center gap-2 font-semibold text-[#038593]">
          <RoleIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {tx('register.registeringAs', 'Registering as')} {displayRoleTitle}
          </span>
        </div>
        <button
          type="button"
          onClick={onChangeRole}
          className="shrink-0 font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded"
        >
          {tx('register.changeRole', 'Change')}
        </button>
      </div>

      {/* Company Code / Search Card */}
      <div className="relative rounded-[18px] border border-[#D9E7E8] bg-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(3,133,147,0.06)]">
        <label
          htmlFor={searchInputId}
          className="block text-[13px] font-semibold text-[#374151] mb-2"
        >
          {tx('register.branch.companyCodeLabel', 'Company code')}
        </label>

        <div className="relative">
          <Building2
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#038593]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id={searchInputId}
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onFocus={() => {
              if (!selectedCompany && query.trim()) setDropdownOpen(true);
            }}
            placeholder={tx(
              'register.branch.companySearchPlaceholder',
              'Enter company code or search name (e.g. SG-4K7M-2Q9X)',
            )}
            autoComplete="organization"
            role="combobox"
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-expanded={dropdownOpen && !selectedCompany}
            className="h-[48px] w-full rounded-[12px] border border-[#02A9B7]/70 bg-[#FCFDFE] pl-10 pr-10 text-[14.5px] font-medium text-[#1F2937] placeholder:text-[#9CA3AF] placeholder:font-normal focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/25"
          />

          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
            {isSearching ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#038593]" aria-hidden="true" />
            ) : selectedCompany ? (
              <CheckCircle2 className="h-5 w-5 fill-[#038593] text-white" aria-hidden="true" />
            ) : null}
          </div>
        </div>

        <p className="mt-2 text-[12px] text-[#656062]">
          {tx(
            'register.branch.companyHelper',
            "You'll find this in your invite email or from your administrator.",
          )}
        </p>

        {/* Debounced Search Dropdown */}
        {dropdownOpen && !selectedCompany && query.trim().length > 0 && (
          <div
            id={listboxId}
            role="listbox"
            aria-label={tx('register.branch.companyCodeLabel', 'Company code')}
            className="mt-2 overflow-hidden rounded-[12px] border border-[#D9E7E8] bg-white shadow-lg"
          >
            {isSearching && (
              <div className="space-y-2 p-3" aria-label={tx('register.branch.searchingCompanies', 'Searching companies...')}>
                <Skeleton className="h-11 w-full rounded-lg bg-[#EBF2F3]" />
                <Skeleton className="h-11 w-full rounded-lg bg-[#EBF2F3]" />
              </div>
            )}

            {!isSearching && companyError && (
              <div className="flex items-center justify-between gap-3 p-3.5 text-[13px] text-[#B91C1C] bg-[#FEF2F2]">
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{companyError}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setCompanyRetryTick((n) => n + 1)}
                  className="shrink-0 inline-flex items-center gap-1 font-semibold text-[#038593] hover:underline"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tx('register.branch.retry', 'Retry')}</span>
                </button>
              </div>
            )}

            {!isSearching && !companyError && hasSearched && companies.length === 0 && (
              <div className="p-4 text-center text-[13px] text-[#656062]">
                {tx('register.branch.noCompanyFound', 'No company found — ask your administrator.')}
              </div>
            )}

            {!isSearching && !companyError && companies.length > 0 && (
              <ul className="divide-y divide-[#EEF3F4] max-h-56 overflow-y-auto">
                {companies.map((company) => (
                  <li key={company.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => handleSelectCompany(company)}
                      className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-[#EBF6F7] focus:bg-[#EBF6F7] focus:outline-none transition-colors"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EBF6F7] text-[12px] font-bold text-[#038593] border border-[#CBE7E9]">
                        {company.logoInitials}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-semibold text-[#038593]">
                          {company.name}
                        </span>
                        {company.code && (
                          <span className="block truncate text-[12px] text-[#656062]">
                            {company.code}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Selected / Accepted Company Card */}
      {selectedCompany && (
        <div className="mt-4 rounded-[16px] border border-[#CBE7E9] bg-[#EBF6F7] p-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D9E7E8] bg-white text-[15px] font-bold text-[#038593] shadow-xs">
              {selectedCompany.logoInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold text-[#038593]">
                {selectedCompany.name}
              </p>
              <p className="text-[12.5px] text-[#656062]">
                {tx('register.branch.codeAccepted', 'Code accepted')}
              </p>
            </div>
            <CheckCircle2
              className="h-6 w-6 shrink-0 fill-[#038593] text-white"
              aria-hidden="true"
            />
          </div>

          <div className="mt-3 border-t border-[#D3E9EB] pt-2.5 text-[12.5px] text-[#4B5563]">
            <span>{tx('register.branch.notYourCompany', 'Not your company?')}</span>{' '}
            <button
              type="button"
              onClick={handleChangeCode}
              className="font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded"
            >
              {tx('register.branch.changeCode', 'Change code')}
            </button>
          </div>
        </div>
      )}

      {/* Dependent Branches Section */}
      {selectedCompany && (
        <section className="mt-6" aria-labelledby="choose-branch-heading">
          <h2
            id="choose-branch-heading"
            className="text-[17px] font-bold leading-[24px] text-[#038593]"
          >
            {tx('register.branch.chooseBranchHeading', 'Choose your branch')}
          </h2>
          <p className="mt-1 text-[13px] leading-[19px] text-[#656062]">
            {tx(
              'register.branch.chooseBranchSubtitle',
              'Select every branch where you will work. Your administrator confirms this when approving your account.',
            )}
          </p>

          {isLoadingBranches && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3" aria-busy="true">
              <Skeleton className="h-[104px] w-full rounded-[16px] bg-[#EBF2F3]" />
              <Skeleton className="h-[104px] w-full rounded-[16px] bg-[#EBF2F3]" />
              <Skeleton className="h-[104px] w-full rounded-[16px] bg-[#EBF2F3]" />
            </div>
          )}

          {!isLoadingBranches && branchError && (
            <div
              role="alert"
              className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[14px] border border-[#FECACA] bg-[#FEF2F2] p-4 text-[13px] text-[#B91C1C]"
            >
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{branchError}</span>
              </span>
              <button
                type="button"
                onClick={() => setBranchRetryTick((n) => n + 1)}
                className="shrink-0 inline-flex items-center gap-1 font-semibold text-[#038593] hover:underline"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tx('register.branch.retry', 'Retry')}</span>
              </button>
            </div>
          )}

          {!isLoadingBranches && !branchError && branches.length === 0 && (
            <div className="mt-4 rounded-[14px] border border-[#D9E7E8] bg-[#FCFDFE] p-5 text-center text-[13px] text-[#656062]">
              {tx(
                'register.branch.noBranchesFound',
                'No branches found for this company — ask your administrator.',
              )}
            </div>
          )}

          {!isLoadingBranches && !branchError && branches.length > 0 && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {branches.map((branch) => {
                const isSelected = selectedBranches.some((b) => b.id === branch.id);
                const isPrimary = isSelected && primaryBranchId === branch.id;

                return (
                  <div
                    key={branch.id}
                    className={`relative flex items-start gap-3 rounded-[16px] p-4 transition-all ${
                      isSelected
                        ? 'border-2 border-[#02A9B7] bg-[#F4FBFC] shadow-[0_4px_14px_rgba(2,169,183,0.12)]'
                        : 'border border-[#D9E7E8] bg-white hover:border-[#89D0D6]'
                    }`}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isSelected}
                      onClick={() => {
                        setShowSavedSummary(false);
                        toggleBranchSelection(branch);
                      }}
                      className="flex flex-1 items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded-lg"
                    >
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF6F7] text-[#038593]">
                        <Building2 className="h-4 w-4" aria-hidden="true" />
                      </span>

                      <span className="min-w-0 flex-1 pr-6">
                        <span className="block text-[14.5px] font-bold leading-[20px] text-[#038593]">
                          {branch.name}
                        </span>
                        {branch.address && (
                          <span className="mt-0.5 block text-[12px] leading-[17px] text-[#656062]">
                            {branch.address}
                          </span>
                        )}

                        {isPrimary && (
                          <span className="mt-2 inline-block rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                            {tx('register.branch.primaryBadge', 'Primary')}
                          </span>
                        )}
                      </span>
                    </button>

                    {/* Make primary button for secondary selected branches */}
                    {isSelected && !isPrimary && (
                      <button
                        type="button"
                        onClick={() => setPrimaryBranch(branch.id)}
                        className="absolute bottom-3 left-[68px] text-[12px] font-semibold text-[#038593] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded"
                      >
                        {tx('register.branch.makePrimary', 'Make primary')}
                      </button>
                    )}

                    {/* Top-right Checkbox Indicator */}
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-hidden="true"
                      onClick={() => {
                        setShowSavedSummary(false);
                        toggleBranchSelection(branch);
                      }}
                      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isSelected
                          ? 'border-[#038593] bg-[#038593] text-white'
                          : 'border-[#CBD5E1] bg-white'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Footer: Count, Help, Continue Button */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <p className="text-[13px] font-semibold text-[#374151]">{selectedCountLabel}</p>
          <p className="mt-0.5 text-[12px] text-[#656062]">
            {tx('register.branch.dontSeeBranch', "Don't see your branch?")}{' '}
            <button
              type="button"
              onClick={handleChangeCode}
              className="font-semibold text-[#038593] hover:underline"
            >
              {tx('register.branch.askAdmin', 'Ask your administrator')}
            </button>
          </p>
        </div>

        <button
          type="button"
          disabled={!canContinue}
          onClick={() => {
            if (canContinue) setShowSavedSummary(true);
          }}
          className={`flex h-[48px] w-full sm:w-auto sm:min-w-[210px] items-center justify-center gap-2 rounded-[14px] px-5 text-[14.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] ${
            canContinue
              ? 'bg-[#038593] text-[#FCFDFE] hover:bg-[#02717D]'
              : 'bg-[#D5E3E5] text-[#5D6E70] cursor-not-allowed'
          }`}
        >
          <span>{continueLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Bottom Sign-in Link */}
      <p className="mt-5 text-center text-[13px] text-[#656062]">
        {tx('register.alreadyHaveAccount', 'Already have an account?')}{' '}
        <Link
          href="/login"
          onClick={() => {
            clearRegisterDraft();
            onExitToSignIn();
          }}
          className="font-semibold text-[#038593] hover:underline"
        >
          {tx('register.signIn', 'Sign in')}
        </Link>
      </p>
    </div>
  );
}
