'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftRight,
  ArrowRight,
  Barcode,
  Bell,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Download,
  Folder,
  History,
  Layers,
  Lock,
  Package,
  Plus,
  Printer,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Tag,
  Truck,
  X,
} from 'lucide-react';

interface ManageStocksModalProps {
  open: boolean;
  onClose: () => void;
  selectedBranch: string;
  onOpenBranchSwitcher: () => void;
}

const BROWSE_LINKS = [
  { label: 'Items', icon: Tag, href: '/admin/inventory' },
  { label: 'Suppliers', icon: Truck, href: '/admin/inventory' },
  { label: 'Stock levels', icon: Layers, href: '/admin/inventory' },
  { label: 'Categories', icon: Folder, href: '/admin/inventory' },
  { label: 'Stock movements', icon: History, href: '/admin/inventory' },
  { label: 'Stock count', icon: ClipboardList, href: '/admin/inventory' },
  {
    label: 'Low-stock alerts',
    icon: Bell,
    href: '/admin/inventory',
    badge: { text: 'Low 9', tone: 'amber' as const },
  },
  { label: 'Print barcode labels', icon: Printer, href: '/admin/inventory' },
  {
    label: 'Stock adjustment approvals',
    icon: CheckCircle2,
    href: '/admin/inventory',
    badge: { text: 'Awaiting sign-off 1', tone: 'amber' as const },
  },
  {
    label: 'Reorder rules',
    icon: RefreshCw,
    href: '/admin/inventory',
    badge: { text: 'Admin only', tone: 'muted' as const },
  },
  {
    label: 'Branch transfers',
    icon: ArrowLeftRight,
    href: '/admin/inventory',
    badge: { text: 'In transit 3', tone: 'muted' as const },
  },
];

export const ManageStocksModal: React.FC<ManageStocksModalProps> = ({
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
      aria-label="Manage stocks"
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
              <Package className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-[18px] font-bold leading-tight text-[#038593]">
                Manage stocks
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#6B7280]">
                Pick a task or browse your stock.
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
              aria-label="Close Manage stocks"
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
              placeholder="Find an item by name, SKU or barcode"
              className="h-[46px] w-full rounded-[13px] border-[1.5px] border-[#0297A5] bg-white pl-10 pr-11 text-[13.5px] text-[#1F2937] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#93DCE1]/55 lg:h-[42px]"
            />
            <Barcode className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#038593]" />
          </div>

          {/* Stock Today KPI Strip */}
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Stock today
          </p>
          <div className="mt-2.5 flex gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-4">
            <div className="min-w-[120px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[20px] font-bold text-[#038593]">9</p>
              <span className="mt-1 inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                Low stock
              </span>
            </div>
            <div className="min-w-[128px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[20px] font-bold text-[#038593]">2</p>
              <span className="mt-1 inline-flex rounded-full bg-[#FDECEC] px-2 py-0.5 text-[10.5px] font-semibold text-[#DC2626]">
                • Out of stock
              </span>
            </div>
            <div className="min-w-[132px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[20px] font-bold text-[#038593]">1</p>
              <span className="mt-1 inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                Awaiting sign-off
              </span>
            </div>
            <div className="min-w-[116px] rounded-[14px] border border-[#E4ECEE] bg-white p-3.5 lg:min-w-0">
              <p className="text-[20px] font-bold text-[#038593]">3</p>
              <span className="mt-1 inline-flex rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                In transit
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Quick actions
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 lg:grid-cols-2 lg:gap-3">
            <Link
              href="/admin/inventory"
              onClick={onClose}
              className="flex items-center justify-between gap-3 rounded-[14px] border-[1.5px] border-[#0297A5] bg-white p-3.5 transition-colors hover:bg-[#F3FAFA]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#E6F6F7] text-[#038593]">
                  <Download className="h-4 w-4" strokeWidth={2.2} />
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13.5px] font-bold text-[#038593]">
                      Add stock
                    </span>
                    <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10px] font-semibold text-[#038593]">
                      Most used
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Receive items from a supplier
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <kbd className="hidden rounded border border-[#DCE6E8] bg-[#F8FBFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280] lg:inline-block">
                  A
                </kbd>
                <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
              </div>
            </Link>

            <Link
              href="/admin/inventory"
              onClick={onClose}
              className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E2ECEE] bg-white p-3.5 transition-colors hover:border-[#02A9B7] hover:bg-[#F8FBFC]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#FDF1E0] text-[#D97706]">
                  <SlidersHorizontal className="h-4 w-4" strokeWidth={2.2} />
                </span>
                <div>
                  <p className="text-[13.5px] font-bold text-[#038593]">
                    Stock adjustment
                  </p>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Correct a quantity with a reason
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <kbd className="hidden rounded border border-[#DCE6E8] bg-[#F8FBFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280] lg:inline-block">
                  J
                </kbd>
                <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
              </div>
            </Link>

            <Link
              href="/admin/inventory"
              onClick={onClose}
              className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E2ECEE] bg-white p-3.5 transition-colors hover:border-[#02A9B7] hover:bg-[#F8FBFC]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#FDF1E0] text-[#D97706]">
                  <ArrowLeftRight className="h-4 w-4" strokeWidth={2.2} />
                </span>
                <div>
                  <p className="text-[13.5px] font-bold text-[#038593]">
                    Transfer stock
                  </p>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Send items to another branch
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <kbd className="hidden rounded border border-[#DCE6E8] bg-[#F8FBFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280] lg:inline-block">
                  T
                </kbd>
                <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
              </div>
            </Link>

            <Link
              href="/admin/inventory"
              onClick={onClose}
              className="hidden items-center justify-between gap-3 rounded-[14px] border border-[#E2ECEE] bg-white p-3.5 transition-colors hover:border-[#02A9B7] hover:bg-[#F8FBFC] lg:flex"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#E6F6F7] text-[#038593]">
                  <Plus className="h-4 w-4" strokeWidth={2.4} />
                </span>
                <div>
                  <p className="text-[13.5px] font-bold text-[#038593]">
                    Add item
                  </p>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Create a new product
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <kbd className="rounded border border-[#DCE6E8] bg-[#F8FBFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280]">
                  N
                </kbd>
                <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
              </div>
            </Link>

            <Link
              href="/admin/inventory"
              onClick={onClose}
              className="hidden items-center justify-between gap-3 rounded-[14px] border border-[#E2ECEE] bg-white p-3.5 transition-colors hover:border-[#02A9B7] hover:bg-[#F8FBFC] lg:flex"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#E6F6F7] text-[#038593]">
                  <Barcode className="h-4 w-4" strokeWidth={2} />
                </span>
                <div>
                  <p className="text-[13.5px] font-bold text-[#038593]">
                    Scan to find
                  </p>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Scan a barcode to open an item
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
            </Link>
          </div>

          {/* Browse and Manage Links (Desktop) */}
          <p className="mt-5 hidden text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280] lg:block">
            Browse and manage
          </p>
          <div className="mt-2 hidden grid-cols-2 gap-x-6 lg:grid">
            {BROWSE_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onClose}
                  className="flex items-center justify-between gap-2 border-b border-[#EEF3F4] py-2.5 text-[13px] font-semibold text-[#038593] transition-colors hover:text-[#026A75]"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0 text-[#038593]" strokeWidth={1.9} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {item.badge && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          item.badge.tone === 'amber'
                            ? 'bg-[#FDF1E0] text-[#B45309]'
                            : 'bg-[#F2F4F5] text-[#4B5563]'
                        }`}
                      >
                        {item.badge.text === 'Admin only' && (
                          <Lock className="h-2.5 w-2.5" />
                        )}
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
        <div className="flex flex-col gap-3 border-t border-[#EEF3F4] px-5 py-3.5 lg:flex-row lg:items-center lg:justify-between lg:px-6">
          <div className="flex items-center justify-between gap-3 w-full">
            <span className="text-[11.5px] text-[#6B7280]">Updated just now</span>
            <Link
              href="/admin/inventory"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
            >
              <span>Open Inventory dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-[46px] w-full items-center justify-center rounded-[13px] border border-[#038593] text-[14px] font-semibold text-[#038593] hover:bg-[#E8F6F7] lg:hidden"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
