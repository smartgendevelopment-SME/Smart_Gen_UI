'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  ChevronRight,
  FileEdit,
  FileText,
  HandCoins,
  Loader2,
  Plus,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { useGetSalesScreenQuery } from '@/services/api/adminScreensApiSlice';

interface ManageInvoicesModalProps {
  open: boolean;
  onClose: () => void;
  selectedBranch: string;
  onOpenBranchSwitcher: () => void;
}

function formatLkr(amount: number): string {
  return `LKR ${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const ManageInvoicesModal: React.FC<ManageInvoicesModalProps> = ({
  open,
  onClose,
  selectedBranch,
  onOpenBranchSwitcher,
}) => {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const { data: salesRes, isFetching } = useGetSalesScreenQuery(
    { branch: selectedBranch },
    { skip: !open },
  );

  const invoices = salesRes?.data.invoices ?? [];
  const summary = salesRes?.data.summary;

  const pendingInvoices = useMemo(
    () => invoices.filter((inv) => inv.status === 'PENDING'),
    [invoices],
  );
  const pendingTotal = useMemo(
    () => pendingInvoices.reduce((sum, inv) => sum + Number(inv.amount || 0), 0),
    [pendingInvoices],
  );
  const failedCount = useMemo(
    () => invoices.filter((inv) => inv.status === 'FAILED').length,
    [invoices],
  );

  const trimmedQuery = query.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    const tokens = trimmedQuery.split(/\s+/).filter(Boolean);
    return invoices.filter((inv) => {
      const haystack = `${inv.reference} ${inv.customerName} ${inv.branch} ${inv.method} ${inv.status} ${inv.amount}`.toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [invoices, trimmedQuery]);

  const showDropdown = searchFocused && trimmedQuery.length > 0;

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSearchFocused(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (searchFocused) {
          setSearchFocused(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, searchFocused]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-[2px] lg:items-center lg:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Manage invoices"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_-10px_40px_rgba(3,133,147,0.16)] lg:max-h-[90vh] lg:max-w-[660px] lg:rounded-[22px] lg:border lg:border-[#E2ECEE] lg:shadow-[0_24px_60px_rgba(3,133,147,0.2)]">
        {/* Mobile Handle */}
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-[#DCE6E8] lg:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-4 lg:border-b lg:border-[#EEF3F4] lg:px-6 lg:py-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#FDF1E0] text-[#D97706]">
              <FileText className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-[18px] font-bold leading-tight text-[#038593]">
                Manage invoices
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#6B7280]">
                Pick a task or find an invoice.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 rounded-full border border-[#DCE6E8] bg-[#FCFDFE] px-3 py-1.5 text-[12px] lg:inline-flex">
              <Building2 className="h-3.5 w-3.5 text-[#6B7280]" />
              <span className="text-[#4B5563]">{selectedBranch}</span>
              <button
                type="button"
                onClick={onOpenBranchSwitcher}
                className="font-semibold text-[#038593] hover:underline"
              >
                Change
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Manage invoices"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#4B5563] hover:bg-[#F3F8F8]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mobile Branch Pill */}
        <div className="px-5 pb-3 lg:hidden">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DCE6E8] bg-[#F8FBFC] px-3 py-1.5 text-[12px]">
            <Building2 className="h-3.5 w-3.5 text-[#6B7280]" />
            <span className="text-[#4B5563]">{selectedBranch}</span>
            <button
              type="button"
              onClick={onOpenBranchSwitcher}
              className="font-semibold text-[#038593] hover:underline"
            >
              Change
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 pb-5 lg:px-6 lg:pt-4">
          {/* Search Input + Live Dropdown */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchFocused(true);
              }}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
              placeholder="Find by invoice number, customer, method or branch"
              aria-label="Find by invoice number, customer, method or branch"
              aria-expanded={showDropdown}
              aria-autocomplete="list"
              className="h-[46px] w-full rounded-[13px] border-[1.5px] border-[#0297A5] bg-white pl-10 pr-10 text-[13.5px] text-[#1F2937] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#93DCE1]/55 lg:h-[42px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSearchFocused(false);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#F3F6F7] hover:text-[#1F2937]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {showDropdown && (
              <div
                role="listbox"
                aria-label="Matching invoices"
                className="absolute inset-x-0 top-[calc(100%+6px)] z-30 max-h-[280px] overflow-y-auto rounded-[14px] border border-[#DCE6E8] bg-white p-1.5 shadow-[0_14px_34px_rgba(3,133,147,0.16)]"
              >
                {isFetching && invoices.length === 0 ? (
                  <div className="flex items-center justify-center gap-2 py-6 text-[12.5px] text-[#6B7280]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#038593]" />
                    <span>Searching invoices...</span>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="px-3 py-6 text-center">
                    <p className="text-[13px] font-semibold text-[#374151]">
                      No invoices matching &ldquo;{query}&rdquo;
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#6B7280]">
                      Try an invoice number, customer name, method, or switch branch.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-[#F0F4F5]">
                    {searchResults.slice(0, 12).map((inv) => {
                      const isPaid = inv.status === 'COMPLETED';
                      const isFailed = inv.status === 'FAILED';
                      const badgeCls = isPaid
                        ? 'bg-[#E6F6F7] text-[#038593]'
                        : isFailed
                          ? 'bg-[#FDECEC] text-[#DC2626]'
                          : 'bg-[#FDF1E0] text-[#B45309]';
                      return (
                        <li key={inv.id}>
                          <Link
                            href="/admin/invoices"
                            onClick={onClose}
                            className="flex items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 transition-colors hover:bg-[#F3FAFA]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#E6F6F7] text-[#038593]">
                                <FileText className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-[13px] font-bold text-[#038593]">
                                  {inv.reference}
                                </p>
                                <p className="truncate text-[11px] text-[#6B7280]">
                                  {inv.customerName} · {inv.branch} · {inv.method.replace(/_/g, ' ')}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2 text-right">
                              <div>
                                <p className="text-[12px] font-bold text-[#1F2937]">
                                  {formatLkr(inv.amount)}
                                </p>
                                <span
                                  className={`mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${badgeCls}`}
                                >
                                  {isPaid ? 'Paid' : isFailed ? 'Failed' : 'Pending'}
                                </span>
                              </div>
                              <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Money to Collect Strip */}
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Money to collect
          </p>
          <div className="mt-2.5 flex gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-4">
            <div className="min-w-[164px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[11px] font-medium text-[#6B7280]">Pending</p>
              <p className="mt-1 text-[16px] font-bold text-[#038593] lg:text-[15px]">
                {formatLkr(pendingTotal)}
              </p>
              <span className="mt-1.5 inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                {pendingInvoices.length} {pendingInvoices.length === 1 ? 'invoice' : 'invoices'}
              </span>
            </div>
            <div className="min-w-[156px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[11px] font-medium text-[#6B7280]">Collected</p>
              <p className="mt-1 text-[16px] font-bold text-[#038593] lg:text-[15px]">
                {formatLkr(summary?.totalRevenue ?? 0)}
              </p>
              <span className="mt-1.5 inline-flex rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10px] font-semibold text-[#038593]">
                Live DB total
              </span>
            </div>
            <div className="min-w-[116px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[11px] font-medium text-[#6B7280]">Total invoices</p>
              <p className="mt-1 text-[18px] font-bold text-[#038593]">
                {summary?.totalInvoices ?? invoices.length}
              </p>
              <span className="mt-1 inline-flex rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10px] font-semibold text-[#038593]">
                All records
              </span>
            </div>
            <div className="min-w-[132px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[11px] font-medium text-[#6B7280]">Failed / Declined</p>
              <p className="mt-1 text-[18px] font-bold text-[#038593]">{failedCount}</p>
              <span className="mt-1 inline-flex rounded-full bg-[#FDECEC] px-2 py-0.5 text-[10px] font-semibold text-[#DC2626]">
                Needs review
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Quick actions
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 lg:grid-cols-2 lg:gap-3">
            <Link
              href="/admin/invoices"
              onClick={onClose}
              className="flex items-center justify-between gap-3 rounded-[14px] border-[1.5px] border-[#0297A5] bg-white p-3.5 transition-colors hover:bg-[#F3FAFA]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#02A9B7] text-white">
                  <Plus className="h-5 w-5" strokeWidth={2.4} />
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13.5px] font-bold text-[#038593]">
                      New invoice
                    </span>
                    <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10px] font-semibold text-[#038593]">
                      Most used
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Start a counter sale in the POS
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <kbd className="hidden rounded border border-[#DCE6E8] bg-[#F8FBFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280] lg:inline-block">
                  N
                </kbd>
                <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
              </div>
            </Link>

            <Link
              href="/admin/repairs"
              onClick={onClose}
              className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E2ECEE] bg-white p-3.5 transition-colors hover:border-[#02A9B7] hover:bg-[#F8FBFC]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#E6F6F7] text-[#038593]">
                  <Wrench className="h-4 w-4" strokeWidth={2} />
                </span>
                <div>
                  <p className="text-[13.5px] font-bold text-[#038593]">
                    Invoice from repair job
                  </p>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Bill a completed job and its parts
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
            </Link>

            <Link
              href="/admin/invoices"
              onClick={onClose}
              className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E2ECEE] bg-white p-3.5 transition-colors hover:border-[#02A9B7] hover:bg-[#F8FBFC]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#E6F6F7] text-[#038593]">
                  <HandCoins className="h-4 w-4" strokeWidth={2} />
                </span>
                <div>
                  <p className="text-[13.5px] font-bold text-[#038593]">
                    Record payment
                  </p>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Take a payment on an unpaid invoice
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <kbd className="hidden rounded border border-[#DCE6E8] bg-[#F8FBFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280] lg:inline-block">
                  P
                </kbd>
                <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
              </div>
            </Link>

            <Link
              href="/admin/invoices"
              onClick={onClose}
              className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E2ECEE] bg-white p-3.5 transition-colors hover:border-[#02A9B7] hover:bg-[#F8FBFC]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#E6F6F7] text-[#038593]">
                  <Search className="h-4 w-4" strokeWidth={2} />
                </span>
                <div>
                  <p className="text-[13.5px] font-bold text-[#038593]">
                    Find invoice
                  </p>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Search by number or customer
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <kbd className="hidden rounded border border-[#DCE6E8] bg-[#F8FBFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280] lg:inline-block">
                  F
                </kbd>
                <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
              </div>
            </Link>

            <Link
              href="/admin/invoices"
              onClick={onClose}
              className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E2ECEE] bg-white p-3.5 transition-colors hover:border-[#02A9B7] hover:bg-[#F8FBFC]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#FDF1E0] text-[#D97706]">
                  <FileEdit className="h-4 w-4" strokeWidth={2} />
                </span>
                <div>
                  <p className="text-[13.5px] font-bold text-[#038593]">
                    Request correction
                  </p>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Credit or debit note for an issued invoice
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <kbd className="hidden rounded border border-[#DCE6E8] bg-[#F8FBFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280] lg:inline-block">
                  C
                </kbd>
                <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
              </div>
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[#EEF3F4] px-5 py-3.5 lg:px-6">
          <span className="hidden text-[11.5px] text-[#6B7280] lg:inline">
            Updated just now
          </span>
          <Link
            href="/admin/invoices"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            <span>Open Invoice list</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[11px] border border-[#038593] px-5 py-2 text-[13px] font-semibold text-[#038593] hover:bg-[#E8F6F7] lg:hidden"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
