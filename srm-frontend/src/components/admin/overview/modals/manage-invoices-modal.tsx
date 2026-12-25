'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart2,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  FileEdit,
  FileText,
  HandCoins,
  Lock,
  Percent,
  Plus,
  Printer,
  ReceiptText,
  Search,
  Store,
  Wrench,
  X,
} from 'lucide-react';

interface ManageInvoicesModalProps {
  open: boolean;
  onClose: () => void;
  selectedBranch: string;
  onOpenBranchSwitcher: () => void;
}

const MOBILE_BROWSE_TILES = [
  { label: 'Invoice list', icon: FileText, href: '/admin/invoices' },
  {
    label: 'Unpaid and overdue',
    icon: Clock,
    href: '/admin/invoices',
    badge: { text: 'Unpaid 12', tone: 'amber' as const },
  },
  { label: 'Payment history', icon: CreditCard, href: '/admin/invoices' },
  { label: 'Credit and debit notes', icon: ReceiptText, href: '/admin/invoices' },
  {
    label: 'Corrections awaiting approval',
    icon: CheckCircle2,
    href: '/admin/invoices',
    badge: { text: '1', tone: 'amber' as const },
  },
  { label: "Today's sales", icon: Store, href: '/admin/invoices' },
  { label: 'Revenue report', icon: BarChart2, href: '/admin/reports' },
  {
    label: 'Invoice numbering and VAT',
    icon: Percent,
    href: '/admin/settings',
    badge: { text: 'Admin only', tone: 'muted' as const },
  },
  {
    label: 'Invoice and print templates',
    icon: Printer,
    href: '/admin/settings',
    badge: { text: 'Admin only', tone: 'muted' as const },
  },
];

export const ManageInvoicesModal: React.FC<ManageInvoicesModalProps> = ({
  open,
  onClose,
  selectedBranch,
  onOpenBranchSwitcher,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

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
          {/* Search Input */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find by invoice number or customer"
              className="h-[46px] w-full rounded-[13px] border-[1.5px] border-[#0297A5] bg-white pl-10 pr-4 text-[13.5px] text-[#1F2937] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#93DCE1]/55 lg:h-[42px]"
            />
          </div>

          {/* Money to Collect Strip */}
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Money to collect
          </p>
          <div className="mt-2.5 flex gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-4">
            <div className="min-w-[164px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[11px] font-medium text-[#6B7280]">Unpaid</p>
              <p className="mt-1 text-[16px] font-bold text-[#038593] lg:text-[15px]">
                LKR 186,500.00
              </p>
              <span className="mt-1.5 inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                12 invoices
              </span>
            </div>
            <div className="min-w-[156px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[11px] font-medium text-[#6B7280]">Overdue</p>
              <p className="mt-1 text-[16px] font-bold text-[#038593] lg:text-[15px]">
                LKR 64,000.00
              </p>
              <span className="mt-1.5 inline-flex rounded-full bg-[#FDECEC] px-2 py-0.5 text-[10px] font-semibold text-[#DC2626]">
                • 3 invoices
              </span>
            </div>
            <div className="min-w-[116px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[11px] font-medium text-[#6B7280]">Part-paid</p>
              <p className="mt-1 text-[18px] font-bold text-[#038593]">4</p>
              <span className="mt-1 inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                4 invoices
              </span>
            </div>
            <div className="min-w-[132px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[11px] font-medium text-[#6B7280]">Awaiting approval</p>
              <p className="mt-1 text-[18px] font-bold text-[#038593]">1</p>
              <span className="mt-1 inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                Needs sign-off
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

          {/* Browse and Manage */}
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Browse and manage
          </p>

          {/* Mobile 2-column cards */}
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 lg:hidden">
            {MOBILE_BROWSE_TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.label}
                  href={tile.href}
                  onClick={onClose}
                  className="flex flex-col justify-between gap-2 rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 hover:border-[#02A9B7]"
                >
                  <div className="flex items-start justify-between gap-1">
                    <Icon className="h-4 w-4 text-[#038593]" strokeWidth={2} />
                    {tile.badge && (
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold ${
                          tile.badge.tone === 'amber'
                            ? 'bg-[#FDF1E0] text-[#B45309]'
                            : 'bg-[#EEF2F3] text-[#4B5563]'
                        }`}
                      >
                        {tile.badge.text === 'Admin only' && (
                          <Lock className="h-2.5 w-2.5" />
                        )}
                        {tile.badge.text}
                      </span>
                    )}
                  </div>
                  <span className="text-[12.5px] font-semibold leading-snug text-[#038593]">
                    {tile.label}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Desktop 2-column rows */}
          <div className="mt-2 hidden grid-cols-2 gap-x-6 lg:grid">
            {MOBILE_BROWSE_TILES.slice(0, 4).map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onClose}
                  className="flex items-center justify-between gap-2 border-b border-[#EEF3F4] py-2.5 text-[13px] font-semibold text-[#038593] hover:text-[#026A75]"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#038593]" strokeWidth={1.9} />
                    <span>{item.label}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    {item.badge && (
                      <span className="rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                        {item.badge.text}
                      </span>
                    )}
                    <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
                  </span>
                </Link>
              );
            })}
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
