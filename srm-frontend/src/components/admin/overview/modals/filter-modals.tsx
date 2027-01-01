'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BarChart2,
  Briefcase,
  Check,
  Layers,
  LayoutGrid,
  Lock,
  Package,
  Search,
  Settings,
  Store,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import {
  DEPARTMENT_MODAL_ITEMS,
  type BranchModalItem,
  type DepartmentModalItem,
} from './modal-data';
import { useGetOverviewDashboardQuery } from '@/services/api/overviewApiSlice';

interface BranchFilterModalProps {
  open: boolean;
  onClose: () => void;
  selectedBranch: string;
  selectedDepartment: string;
  onApplyBranch: (branchShortName: string) => void;
}

export const BranchFilterModal: React.FC<BranchFilterModalProps> = ({
  open,
  onClose,
  selectedBranch,
  selectedDepartment,
  onApplyBranch,
}) => {
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState(selectedBranch);
  const { data: overviewRes } = useGetOverviewDashboardQuery({
    range: '7d',
    branch: 'All branches',
  });

  const liveBranches: BranchModalItem[] = useMemo(() => {
    const comparisons = overviewRes?.data.branchComparison ?? [];
    const totalLowStock = comparisons.reduce((sum, b) => sum + b.lowStock, 0);
    const items: BranchModalItem[] = [
      {
        id: 'all',
        name: 'All branches',
        shortName: 'All branches',
        subtitle: `${comparisons.length} active branches`,
        lowStock: totalLowStock > 0 ? totalLowStock : undefined,
      },
      ...comparisons.map((b, idx) => ({
        id: b.id,
        name: b.name,
        shortName: b.name,
        code: b.name.slice(0, 3).toUpperCase(),
        city: b.name,
        roleTag: 'Admin',
        isPrimary: idx === 0,
        lowStock: b.lowStock > 0 ? b.lowStock : undefined,
      })),
    ];
    return items;
  }, [overviewRes]);

  React.useEffect(() => {
    if (open) {
      setDraft(selectedBranch);
      setQuery('');
    }
  }, [open, selectedBranch]);

  const filtered = useMemo(() => {
    if (!query.trim()) return liveBranches;
    const q = query.toLowerCase();
    return liveBranches.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.code?.toLowerCase().includes(q) ||
        b.city?.toLowerCase().includes(q),
    );
  }, [query, liveBranches]);

  if (!open) return null;

  const handleSelectImmediate = (shortName: string, suspended?: boolean) => {
    if (suspended) return;
    setDraft(shortName);
    // Desktop popover applies immediately; mobile uses Apply button
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      onApplyBranch(shortName);
      onClose();
    }
  };

  const showingLabel =
    draft === 'All branches'
      ? `Showing All branches · ${selectedDepartment === 'All departments' ? 'All' : selectedDepartment}`
      : `Showing ${draft} · ${selectedDepartment === 'All departments' ? 'All' : selectedDepartment}`;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] lg:bg-transparent lg:backdrop-blur-none"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Mobile Bottom Sheet + Desktop Popover */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Filter branches"
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88vh] flex-col rounded-t-[24px] bg-white shadow-[0_-10px_40px_rgba(3,133,147,0.16)] lg:absolute lg:inset-x-auto lg:bottom-auto lg:left-0 lg:top-[46px] lg:max-h-[540px] lg:w-[320px] lg:rounded-[18px] lg:border lg:border-[#E2ECEE] lg:shadow-[0_14px_38px_rgba(3,133,147,0.16)]"
      >
        {/* Mobile Handle & Header */}
        <div className="px-5 pt-3 lg:hidden">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#DCE6E8]" />
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-[#038593]">Filter</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close branch filter"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#4B5563] hover:bg-[#F3F8F8]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-1 text-[12.5px] text-[#6B7280]">{showingLabel}</p>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Branch
          </p>
        </div>

        {/* Search Input */}
        <div className="px-5 pt-3 lg:px-3.5 lg:pt-3.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search branches"
              className="h-[42px] w-full rounded-[12px] border border-[#DCE6E8] bg-[#FCFDFE] pl-9 pr-3 text-[13.5px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/20 lg:h-[36px] lg:rounded-[10px] lg:text-[12.5px]"
            />
          </div>
        </div>

        {/* Branch List */}
        <ul className="mt-3 flex-1 space-y-2 overflow-y-auto px-5 pb-4 lg:mt-2 lg:space-y-1 lg:px-2.5 lg:pb-2.5">
          {filtered.map((branch) => {
            const isSelected =
              draft === branch.shortName ||
              (draft === 'All branches' && branch.id === 'all');

            return (
              <li key={branch.id}>
                <button
                  type="button"
                  disabled={branch.suspended}
                  onClick={() => handleSelectImmediate(branch.shortName, branch.suspended)}
                  className={`flex w-full items-center justify-between gap-3 rounded-[14px] px-3 py-3 text-left transition-colors lg:rounded-[11px] lg:py-2.5 ${
                    branch.suspended
                      ? 'cursor-not-allowed opacity-60'
                      : isSelected
                        ? 'border-[1.5px] border-[#0297A5] bg-[#E8F6F7]'
                        : 'border border-transparent hover:bg-[#F5FAFA]'
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] lg:h-8 lg:w-8 ${
                        branch.suspended
                          ? 'bg-[#EEF2F3] text-[#6B7280]'
                          : isSelected
                            ? 'bg-white text-[#038593]'
                            : 'bg-[#E8F6F7] text-[#038593]'
                      }`}
                    >
                      {branch.id === 'all' ? (
                        <LayoutGrid className="h-4 w-4" />
                      ) : branch.suspended ? (
                        <Lock className="h-4 w-4" />
                      ) : (
                        <Store className="h-4 w-4" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[13.5px] font-semibold lg:text-[13px] ${
                            branch.suspended ? 'text-[#6B7280]' : 'text-[#038593]'
                          }`}
                        >
                          {branch.name}
                        </span>
                        {branch.roleTag && (
                          <span className="rounded-full bg-[#D9F0F2] px-2 py-0.5 text-[10px] font-semibold text-[#038593]">
                            {branch.roleTag}
                          </span>
                        )}
                        {branch.suspended && (
                          <span className="rounded-full bg-[#EEF2F3] px-2 py-0.5 text-[10px] font-semibold text-[#6B7280]">
                            Suspended
                          </span>
                        )}
                      </div>

                      <p className="mt-0.5 text-[11.5px] text-[#6B7280]">
                        {branch.subtitle
                          ? branch.subtitle
                          : `${branch.code} · ${branch.city}`}
                      </p>

                      {(branch.isPrimary || branch.isLastUsed || branch.lowStock) && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {branch.isPrimary && (
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#038593] border border-[#CFE7E9]">
                              Primary
                            </span>
                          )}
                          {branch.isLastUsed && (
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#6B7280] border border-[#E2ECEE]">
                              Last used
                            </span>
                          )}
                          {branch.lowStock && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                              <Briefcase className="h-2.5 w-2.5" />
                              {branch.lowStock} low stock
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mobile radio check / Desktop checkmark */}
                  <span className="shrink-0">
                    {!branch.suspended && (
                      <>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full lg:hidden ${
                            isSelected
                              ? 'bg-[#038593] text-white'
                              : 'border-2 border-[#CFE0E2] bg-white'
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                        {isSelected && (
                          <Check
                            className="hidden h-4 w-4 text-[#038593] lg:block"
                            strokeWidth={2.5}
                          />
                        )}
                      </>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Desktop Footer */}
        <div className="hidden border-t border-[#EEF3F4] px-4 py-2.5 lg:block">
          <Link
            href="/admin/settings"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#038593] hover:underline"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Manage branches</span>
          </Link>
        </div>

        {/* Mobile Footer */}
        <div className="flex items-center gap-3 border-t border-[#EEF3F4] px-5 py-4 lg:hidden">
          <button
            type="button"
            onClick={() => setDraft('All branches')}
            className="px-4 py-2.5 text-[14px] font-semibold text-[#038593]"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              onApplyBranch(draft);
              onClose();
            }}
            className="flex h-[48px] flex-1 items-center justify-center rounded-[14px] bg-[#038593] text-[15px] font-semibold text-white shadow-sm hover:bg-[#02717D]"
          >
            Apply
          </button>
        </div>
      </div>
    </>
  );
};

interface DepartmentFilterModalProps {
  open: boolean;
  onClose: () => void;
  selectedDepartment: string;
  onApplyDepartment: (dept: string) => void;
}

function DepartmentIcon({ variant }: { variant: DepartmentModalItem['variant'] }) {
  switch (variant) {
    case 'all':
      return <Layers className="h-4 w-4" />;
    case 'repair':
      return <Wrench className="h-4 w-4" />;
    case 'inventory':
      return <Package className="h-4 w-4" />;
    case 'sales':
      return <BarChart2 className="h-4 w-4" />;
    case 'users':
      return <Users className="h-4 w-4" />;
    case 'finance':
      return <Wallet className="h-4 w-4" />;
  }
}

export const DepartmentFilterModal: React.FC<DepartmentFilterModalProps> = ({
  open,
  onClose,
  selectedDepartment,
  onApplyDepartment,
}) => {
  const [draft, setDraft] = useState(selectedDepartment);

  React.useEffect(() => {
    if (open) setDraft(selectedDepartment);
  }, [open, selectedDepartment]);

  if (!open) return null;

  const handleSelect = (name: string) => {
    setDraft(name);
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      onApplyDepartment(name);
      onClose();
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] lg:bg-transparent lg:backdrop-blur-none"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Filter departments"
        className="fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-[24px] bg-white shadow-[0_-10px_40px_rgba(3,133,147,0.16)] lg:absolute lg:inset-x-auto lg:bottom-auto lg:left-0 lg:top-[46px] lg:w-[270px] lg:rounded-[18px] lg:border lg:border-[#E2ECEE] lg:p-2 lg:shadow-[0_14px_38px_rgba(3,133,147,0.16)]"
      >
        {/* Mobile Header */}
        <div className="px-5 pt-3 lg:hidden">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#DCE6E8]" />
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-[#038593]">Filter</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close department filter"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#4B5563] hover:bg-[#F3F8F8]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-1 text-[12.5px] text-[#6B7280]">Showing {draft}</p>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Categories
          </p>
        </div>

        <ul className="space-y-2 px-5 py-4 lg:space-y-1 lg:p-0">
          {DEPARTMENT_MODAL_ITEMS.map((dept) => {
            const isSelected = draft === dept.name;
            const isAmber = dept.variant === 'inventory';
            return (
              <li key={dept.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(dept.name)}
                  className={`flex w-full items-center justify-between gap-3 rounded-[14px] px-3 py-3 text-left transition-colors lg:rounded-[11px] lg:py-2.5 ${
                    isSelected ? 'bg-[#E8F6F7]' : 'hover:bg-[#F5FAFA]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] lg:h-8 lg:w-8 ${
                        isAmber
                          ? 'bg-[#FDF1E0] text-[#D97706]'
                          : isSelected
                            ? 'bg-white text-[#038593]'
                            : 'bg-[#E8F6F7] text-[#038593]'
                      }`}
                    >
                      <DepartmentIcon variant={dept.variant} />
                    </span>
                    <div>
                      <p className="text-[13.5px] font-semibold text-[#038593] lg:text-[13px]">
                        {dept.name}
                      </p>
                      <p className="text-[11.5px] text-[#6B7280]">{dept.subtitle}</p>
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0 text-[#038593]" strokeWidth={2.5} />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Mobile Footer */}
        <div className="flex items-center gap-3 border-t border-[#EEF3F4] px-5 py-4 lg:hidden">
          <button
            type="button"
            onClick={() => setDraft('All departments')}
            className="px-4 py-2.5 text-[14px] font-semibold text-[#038593]"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              onApplyDepartment(draft);
              onClose();
            }}
            className="flex h-[48px] flex-1 items-center justify-center rounded-[14px] bg-[#038593] text-[15px] font-semibold text-white shadow-sm hover:bg-[#02717D]"
          >
            Apply
          </button>
        </div>
      </div>
    </>
  );
};
