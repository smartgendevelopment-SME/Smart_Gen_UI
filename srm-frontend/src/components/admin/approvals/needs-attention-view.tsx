'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowUpDown,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Info,
  Loader2,
  Menu,
  Package,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { useSelectedBranch } from '@/hooks/useSelectedBranch';
import { useSelectedDepartment } from '@/hooks/useSelectedDepartment';
import { useGetApprovalsQuery } from '@/services/api/adminScreensApiSlice';

type FilterTab = 'all' | 'registration' | 'payment' | 'stock' | 'overdue';

function ItemIcon({ type }: { type: FilterTab }) {
  if (type === 'registration') {
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#E6F6F7] text-[#038593]">
        <UserPlus className="h-4 w-4" />
      </span>
    );
  }
  if (type === 'payment') {
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#E6F6F7] text-[#038593]">
        <FileText className="h-4 w-4" />
      </span>
    );
  }
  if (type === 'stock') {
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#FDF1E0] text-[#D97706]">
        <Package className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#FDECEC] text-[#DC2626]">
      <AlertTriangle className="h-4 w-4" />
    </span>
  );
}

const GROUP_META: Record<Exclude<FilterTab, 'all'>, string> = {
  registration: 'Registration requests',
  payment: 'Pending payments',
  stock: 'Stock alerts',
  overdue: 'Overdue jobs',
};

export const NeedsAttentionView: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialType = (searchParams.get('type') as FilterTab) || 'all';

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch] = useSelectedBranch();
  const [selectedDepartment] = useSelectedDepartment();

  const [tab, setTab] = useState<FilterTab>(
    ['all', 'registration', 'payment', 'stock', 'overdue'].includes(initialType) ? initialType : 'all',
  );
  const [sortOrder, setSortOrder] = useState<'oldest' | 'newest'>('oldest');
  const [query, setQuery] = useState('');
  const [previewId, setPreviewId] = useState<string | null>(null);

  const { data: res, isLoading } = useGetApprovalsQuery({ branch: selectedBranch });
  const payload = res?.data;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = (payload?.items ?? []).filter((item) => {
      if (tab !== 'all' && item.type !== tab) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.branch.toLowerCase().includes(q)
      );
    });
    list = [...list].sort((a, b) =>
      sortOrder === 'oldest' ? b.waitingDays - a.waitingDays : a.waitingDays - b.waitingDays,
    );
    return list;
  }, [payload, tab, query, sortOrder]);

  const previewItem = useMemo(
    () => filteredItems.find((i) => i.id === previewId) ?? null,
    [filteredItems, previewId],
  );

  const groupedSections = useMemo(() => {
    const order: Array<Exclude<FilterTab, 'all'>> = ['registration', 'payment', 'stock', 'overdue'];
    return order
      .map((type) => ({
        type,
        label: GROUP_META[type],
        items: filteredItems.filter((i) => i.type === type),
      }))
      .filter((g) => g.items.length > 0);
  }, [filteredItems]);

  const handleRowClick = (id: string) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      router.push(`/admin/approvals/${encodeURIComponent(id)}`);
      return;
    }
    setPreviewId(id);
  };

  return (
    <div className="min-h-screen w-full bg-[#F5FAFB]">
      <OverviewSidebar
        activeNavId="dashboard"
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'lg:ml-[76px]' : 'lg:ml-[228px]'
        }`}
      >
        <main className="flex-1 px-4 pb-12 pt-5 sm:px-6 lg:px-8 lg:pt-6">
          <div className="mx-auto w-full max-w-[1320px]">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link
                  href="/admin/dashboard"
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </Link>
                <h1 className="mt-1 text-[22px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[24px]">
                  Needs your attention
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden items-center gap-1.5 rounded-full border border-[#DDE7E9] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#038593] sm:inline-flex">
                  <Building2 className="h-3.5 w-3.5" />
                  {selectedBranch}
                </span>
                <span className="hidden rounded-full border border-[#DDE7E9] bg-white px-3 py-1.5 text-[12px] font-medium text-[#4B5563] sm:inline-flex">
                  {selectedDepartment}
                </span>
                <div className="relative hidden md:block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search jobs, stock, users"
                    className="h-[36px] w-[220px] rounded-full border border-[#DDE7E9] bg-white pl-9 pr-3 text-[12.5px] focus:border-[#038593] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDE7E9] bg-white lg:hidden"
                >
                  <Menu className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Summary Banner */}
            <div className="mt-4 rounded-[16px] bg-[#E6F5F6] px-5 py-3.5">
              <p className="text-[15px] font-bold text-[#038593]">
                {payload?.total ?? 0} {(payload?.total ?? 0) === 1 ? 'item needs' : 'items need'} your attention
              </p>
              <p className="mt-0.5 text-[12px] text-[#4B5563]">
                {(payload?.oldestWaitingDays ?? 0) > 0
                  ? `Oldest has been waiting ${payload?.oldestWaitingDays} days`
                  : 'All active items are from today'}
              </p>
            </div>

            {/* Filter Chips + Sort */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {(
                  [
                    { key: 'all', label: 'All', count: payload?.counts.all ?? 0 },
                    { key: 'registration', label: 'Registrations', count: payload?.counts.registration ?? 0 },
                    { key: 'payment', label: 'Pending payments', count: payload?.counts.payment ?? 0 },
                    { key: 'stock', label: 'Stock alerts', count: payload?.counts.stock ?? 0 },
                    { key: 'overdue', label: 'Overdue jobs', count: payload?.counts.overdue ?? 0 },
                  ] as const
                ).map((chip) => {
                  const active = tab === chip.key;
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={() => setTab(chip.key)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                        active
                          ? 'border-[#038593] bg-[#E8F6F7] text-[#038593]'
                          : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7]'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                      <span>{chip.label}</span>
                      <span
                        className={`inline-flex h-4 min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                          active ? 'bg-[#038593] text-white' : 'bg-[#EEF2F3] text-[#4B5563]'
                        }`}
                      >
                        {chip.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setSortOrder((s) => (s === 'oldest' ? 'newest' : 'oldest'))}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E8] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>{sortOrder === 'oldest' ? 'Oldest first' : 'Newest first'}</span>
              </button>
            </div>

            {/* Main List + Optional Desktop Preview Drawer */}
            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className={previewItem ? 'space-y-6 lg:col-span-7' : 'space-y-6 lg:col-span-12'}>
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2 rounded-[18px] border border-[#E4ECEE] bg-white py-16 text-[13px] text-[#6B7280]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#038593]" />
                    <span>Loading live items from database...</span>
                  </div>
                ) : groupedSections.length === 0 ? (
                  <div className="rounded-[18px] border border-[#E4ECEE] bg-white px-6 py-16 text-center">
                    <p className="text-[15px] font-bold text-[#038593]">All caught up!</p>
                    <p className="mt-1 text-[13px] text-[#6B7280]">
                      No items need your attention in this filter right now.
                    </p>
                  </div>
                ) : (
                  groupedSections.map((group) => (
                    <section key={group.type}>
                      <h2 className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                        {group.label} · {group.items.length}
                      </h2>
                      <ul className="space-y-2.5">
                        {group.items.map((item) => {
                          const selected = previewId === item.id;
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => handleRowClick(item.id)}
                                className={`flex w-full items-center justify-between gap-3 rounded-[16px] border px-4 py-3.5 text-left transition-all ${
                                  selected
                                    ? 'border-l-[3px] border-[#038593] bg-[#EAF7F8]'
                                    : 'border-[#E4ECEE] bg-white hover:border-[#02A9B7] hover:shadow-[0_4px_14px_rgba(3,133,147,0.06)]'
                                }`}
                              >
                                <div className="flex min-w-0 items-center gap-3.5">
                                  <ItemIcon type={item.type} />
                                  <div className="min-w-0">
                                    <p className="truncate text-[13.5px] font-bold text-[#038593]">
                                      {item.title}
                                    </p>
                                    <p className="truncate text-[12px] text-[#6B7280]">
                                      {item.subtitle}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2.5">
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                                      item.badgeTone === 'red'
                                        ? 'bg-[#FDECEC] text-[#DC2626]'
                                        : 'bg-[#FDF1E0] text-[#B45309]'
                                    }`}
                                  >
                                    <Clock className="h-3 w-3" />
                                    {item.statusLabel}
                                  </span>
                                  <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))
                )}
              </div>

              {/* Right Preview Drawer (Desktop) */}
              {previewItem && (
                <aside className="hidden lg:col-span-5 lg:block">
                  <div className="sticky top-6 rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_8px_28px_rgba(3,133,147,0.08)]">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                          {GROUP_META[previewItem.type]}
                        </p>
                        <h3 className="mt-0.5 text-[18px] font-bold text-[#038593]">
                          {previewItem.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewId(null)}
                        aria-label="Close preview"
                        className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F6F7]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <dl className="mt-4 divide-y divide-[#EEF3F4] text-[13px]">
                      <div className="flex justify-between py-2.5">
                        <dt className="text-[#6B7280]">Branch</dt>
                        <dd className="font-semibold text-[#038593]">{previewItem.branch}</dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-[#6B7280]">Status</dt>
                        <dd className="font-semibold text-[#038593]">{previewItem.statusLabel}</dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-[#6B7280]">Summary</dt>
                        <dd className="max-w-[210px] text-right font-medium text-[#374151]">
                          {previewItem.subtitle}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-4 flex items-center gap-2 rounded-[12px] bg-[#F1F5F6] px-3.5 py-2.5 text-[12px] text-[#4B5563]">
                      <Info className="h-4 w-4 shrink-0 text-[#038593]" />
                      <span>Approving or resolving happens on the detail screen so the full context is visible.</span>
                    </div>

                    <Link
                      href={`/admin/approvals/${encodeURIComponent(previewItem.id)}`}
                      className="mt-4 flex h-[44px] w-full items-center justify-center rounded-[12px] bg-[#038593] text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
                    >
                      Open full detail
                    </Link>

                    <button
                      type="button"
                      onClick={() => setPreviewId(null)}
                      className="mt-2.5 w-full text-center text-[12.5px] font-semibold text-[#038593] hover:underline"
                    >
                      Close preview
                    </button>
                  </div>
                </aside>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
