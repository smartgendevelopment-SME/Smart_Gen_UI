'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Barcode,
  ChevronLeft,
  ChevronRight,
  Contact,
  LayoutGrid,
  List,
  Package,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Truck,
  Wrench,
} from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import { ManageStocksModal } from '@/components/admin/overview/modals/manage-stocks-modal';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import { useSelectedBranch } from '@/hooks/useSelectedBranch';
import {
  formatInvLkr,
  type InventoryItemRow,
  type StockStatus,
} from './inventory-dashboard-data';
import { useGetInventoryScreenQuery } from '@/services/api/adminScreensApiSlice';
import { toast } from 'sonner';

const STOCK_VALUE_SPARK = [
  { i: 0, v: 11.4 },
  { i: 1, v: 11.6 },
  { i: 2, v: 11.55 },
  { i: 3, v: 11.9 },
  { i: 4, v: 12.1 },
  { i: 5, v: 12.25 },
  { i: 6, v: 12.45 },
];

function ItemVisual({ visual }: { visual: InventoryItemRow['visual'] }) {
  switch (visual) {
    case 'screen':
      return (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#0B1214]">
          <span className="h-7 w-4 rounded-[3px] bg-gradient-to-br from-[#027C8A] via-[#043640] to-[#02A9B7] ring-1 ring-white/25" />
        </span>
      );
    case 'battery':
      return (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#B5C6CC] to-[#E2ECEE]">
          <span className="h-6 w-3.5 rounded-[2px] bg-gradient-to-b from-[#0297A5] via-[#F5921E] to-[#038593]" />
        </span>
      );
    case 'charger':
      return (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#161B1D]">
          <span className="h-5 w-5 rounded-[4px] bg-white shadow-sm" />
        </span>
      );
    case 'glass':
      return (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#EDF2F4]">
          <span className="h-7 w-4 rounded-[3px] border-2 border-[#B9C8CC] bg-white" />
        </span>
      );
    case 'tools':
      return (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#EDF2F4] text-[#4B5563]">
          <Wrench className="h-4 w-4" />
        </span>
      );
    case 'case':
      return (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#038593] to-[#2BC2CE]">
          <span className="h-7 w-4 rounded-[4px] bg-[#F5921E] shadow-sm" />
        </span>
      );
  }
}

export const InventoryDashboard: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useSelectedBranch();
  const [selectedDepartment, setSelectedDepartment] = useState('All departments');
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [headerSearch, setHeaderSearch] = useState('');
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [stocksModalOpen, setStocksModalOpen] = useState(false);

  const { data: invRes } = useGetInventoryScreenQuery({ branch: selectedBranch });
  const invData = invRes?.data;

  const [itemSearch, setItemSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | StockStatus>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const liveItems: InventoryItemRow[] = useMemo(() => {
    return (invData?.items ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      sku: item.sku,
      category: item.category,
      branch: item.branch,
      qty: item.qty,
      status: item.status === 'Out' ? 'out' : item.status === 'Low' ? 'low' : 'in-stock',
      lowBadge: item.status === 'Low' ? `Low ${item.qty}` : undefined,
      price: item.price,
      visual: item.visual,
      frequent: item.qty >= 10,
    }));
  }, [invData]);

  const liveCategories = useMemo(
    () => invData?.categories ?? ['All'],
    [invData],
  );

  const filteredItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return liveItems.filter((item) => {
      if (selectedBranch !== 'All branches' && item.branch !== selectedBranch) return false;
      if (category === 'Frequent' && !item.frequent) return false;
      if (category !== 'All' && category !== 'Frequent' && item.category !== category) {
        return false;
      }
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [liveItems, itemSearch, category, statusFilter, selectedBranch]);

  return (
    <div className="min-h-screen w-full bg-[#F8FBFC]">
      <OverviewSidebar
        activeNavId="inventory"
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
        <OverviewHeader
          title="Inventory"
          showDateRange={false}
          showDepartment={false}
          selectedBranch={selectedBranch}
          onBranchChange={setSelectedBranch}
          selectedDepartment={selectedDepartment}
          onDepartmentChange={setSelectedDepartment}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          searchQuery={headerSearch}
          onSearchChange={setHeaderSearch}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          branchModalOpen={branchModalOpen}
          onBranchModalOpenChange={setBranchModalOpen}
        />

        <main className="flex-1 px-4 pb-12 pt-4 sm:px-6 lg:px-7">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => toast.info('Request stock workflow ready')}
                className="inline-flex h-[40px] items-center justify-center rounded-full bg-[#038593] px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
              >
                Request Stock
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toast.info('Add new item modal ready')}
                  className="inline-flex h-[40px] items-center justify-center rounded-full border border-[#DDE7E9] bg-white px-4 text-[13px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
                >
                  Add item
                </button>
                <button
                  type="button"
                  onClick={() => setStocksModalOpen(true)}
                  className="inline-flex h-[40px] items-center justify-center rounded-full bg-[#038593] px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
                >
                  Manage stock
                </button>
              </div>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-medium text-[#4B5563]">Stock value</span>
                  <ChevronRight className="h-4 w-4 text-[#6B7280]" />
                </div>
                <p className="mt-2 text-[20px] font-bold leading-tight tracking-[-0.02em] text-[#038593] sm:text-[22px]">
                  <span className="sm:hidden">LKR {((invData?.stats.stockValue ?? 0) / 1000000).toFixed(2)}M</span>
                  <span className="hidden sm:inline">{formatInvLkr(invData?.stats.stockValue ?? 0)}</span>
                </p>
                <div className="mt-2 h-[30px] w-full" aria-hidden="true">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={STOCK_VALUE_SPARK}>
                      <Line
                        type="monotone"
                        dataKey="v"
                        stroke="#0297A5"
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-medium text-[#4B5563]">Low-stock items</span>
                  <ChevronRight className="h-4 w-4 text-[#6B7280]" />
                </div>
                <p className="mt-2 text-[26px] font-bold text-[#038593]">{invData?.stats.lowStockCount ?? 0}</p>
                <span className="mt-2 inline-flex rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                  Below reorder level
                </span>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-medium text-[#4B5563]">Out of stock</span>
                  <ChevronRight className="h-4 w-4 text-[#6B7280]" />
                </div>
                <p className="mt-2 text-[26px] font-bold text-[#038593]">{invData?.stats.outOfStockCount ?? 0}</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#DC2626]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                  Out of stock
                </span>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-medium text-[#4B5563]">Transfers in transit</span>
                  <ChevronRight className="h-4 w-4 text-[#6B7280]" />
                </div>
                <p className="mt-2 text-[26px] font-bold text-[#038593]">{invData?.stats.inTransit ?? 0}</p>
                <span className="mt-2 inline-flex rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4B5563]">
                  On the way
                </span>
              </div>
            </div>

            {/* Needs Your Attention */}
            <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)]">
              <h2 className="text-[14.5px] font-bold text-[#1F2937]">Needs your attention</h2>
              <ul className="mt-3 space-y-2.5">
                <li className="flex items-center justify-between gap-3 rounded-[14px] border border-[#EEF3F4] px-3.5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#FDF1E0] text-[#D97706]">
                      <SlidersHorizontal className="h-4 w-4" />
                    </span>
                    <span className="text-[13px] font-bold text-[#038593]">
                      Stock adjustments awaiting sign-off
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-2">
                    <span className="rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[11px] font-bold text-[#B45309]">2</span>
                    <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                  </span>
                </li>

                <li className="flex items-center justify-between gap-3 rounded-[14px] border border-[#EEF3F4] px-3.5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#FDF1E0] text-[#D97706]">
                      <AlertTriangle className="h-4 w-4" />
                    </span>
                    <span className="text-[13px] font-bold text-[#038593]">
                      Low stock below reorder level
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-2">
                    <span className="rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[11px] font-bold text-[#B45309]">9</span>
                    <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                  </span>
                </li>

                <li className="flex items-center justify-between gap-3 rounded-[14px] border border-[#EEF3F4] px-3.5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#E6F6F7] text-[#038593]">
                      <Truck className="h-4 w-4" />
                    </span>
                    <span className="text-[13px] font-bold text-[#038593]">
                      Transfers waiting to be received
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-2">
                    <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[11px] font-bold text-[#038593]">1</span>
                    <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                  </span>
                </li>
              </ul>
            </section>

            {/* Manage Stock Quick Tiles */}
            <section>
              <h2 className="mb-3 text-[13.5px] font-semibold text-[#4B5563]">Manage stock</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {[
                  { title: 'Items', desc: 'Browse all items', icon: Package, tone: 'teal' as const },
                  { title: 'Stock adjustment', desc: 'Correct with a reason', icon: SlidersHorizontal, tone: 'amber' as const },
                  { title: 'Branch transfers', desc: 'Move between branches', icon: Truck, tone: 'amber' as const, badge: '3' },
                  { title: 'Suppliers', desc: 'Contacts and orders', icon: Contact, tone: 'teal' as const },
                ].map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <button
                      key={tile.title}
                      type="button"
                      onClick={() => setStocksModalOpen(true)}
                      className="relative flex flex-col items-start rounded-[16px] border border-[#E4ECEE] bg-white p-4 text-left shadow-[0_2px_10px_rgba(3,133,147,0.03)] transition-colors hover:border-[#02A9B7] hover:bg-[#F8FCFC]"
                    >
                      {tile.badge && (
                        <span className="absolute right-3.5 top-3.5 rounded-full bg-[#EEF2F3] px-2 py-0.5 text-[10.5px] font-bold text-[#4B5563]">
                          {tile.badge}
                        </span>
                      )}
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${
                          tile.tone === 'amber'
                            ? 'bg-[#FDF1E0] text-[#D97706]'
                            : 'bg-[#E6F6F7] text-[#038593]'
                        }`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2} />
                      </span>
                      <p className="mt-3 text-[13.5px] font-bold text-[#038593]">{tile.title}</p>
                      <p className="mt-0.5 text-[11.5px] text-[#6B7280]">{tile.desc}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Items Table / Catalog Card */}
            <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
              {/* Top Row */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-[15px] font-bold text-[#1F2937]">Items</h2>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-[240px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                    <input
                      type="text"
                      value={itemSearch}
                      onChange={(e) => setItemSearch(e.target.value)}
                      placeholder="Search items, SKU"
                      className="h-[38px] w-full rounded-[10px] border border-[#DCE6E8] bg-[#FCFDFE] pl-9 pr-3 text-[12.5px] text-[#1F2937] placeholder:text-[#6B7280] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/20"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Scan barcode"
                    className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border border-[#CFE7E9] bg-[#E8F6F7] text-[#038593] sm:hidden"
                  >
                    <Barcode className="h-4 w-4" />
                  </button>
                  <div className="hidden items-center rounded-[9px] border border-[#DCE6E8] bg-white p-0.5 sm:inline-flex">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-label="Grid view"
                      className={`flex h-7 w-7 items-center justify-center rounded-[6px] ${
                        viewMode === 'grid' ? 'bg-[#E6F6F7] text-[#038593]' : 'text-[#6B7280]'
                      }`}
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      aria-label="List view"
                      className={`flex h-7 w-7 items-center justify-center rounded-[6px] ${
                        viewMode === 'list' ? 'bg-[#E6F6F7] text-[#038593]' : 'text-[#6B7280]'
                      }`}
                    >
                      <List className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="hidden rounded-[9px] border border-[#DCE6E8] bg-white px-3 py-2 text-[12px] font-medium text-[#4B5563] sm:inline-block">
                    Sort: Name
                  </span>
                </div>
              </div>

              {/* Filter Chips Row */}
              <div className="mt-4 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {liveCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`shrink-0 rounded-full border px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                        category === cat
                          ? 'border-[#0297A5] bg-[#E8F6F7] text-[#038593]'
                          : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {(
                    [
                      { key: 'all', label: 'All' },
                      { key: 'in_stock', label: 'In stock' },
                      { key: 'low', label: 'Low' },
                      { key: 'out', label: 'Out of stock' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => setStatusFilter(st.key)}
                      className={`shrink-0 rounded-full border px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                        statusFilter === st.key
                          ? 'border-[#0297A5] bg-[#E8F6F7] text-[#038593]'
                          : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Table (Desktop) */}
              {viewMode === 'list' ? (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-[12.5px]">
                    <thead className="hidden border-b border-[#EEF3F4] text-[11.5px] text-[#6B7280] sm:table-header-group">
                      <tr>
                        <th className="py-2.5 pr-3 font-medium">Item</th>
                        <th className="py-2.5 px-3 font-medium">Branch</th>
                        <th className="py-2.5 px-3 font-medium">Qty</th>
                        <th className="py-2.5 px-3 font-medium">Status</th>
                        <th className="py-2.5 pl-3 text-right font-medium">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3F4]">
                      {filteredItems.map((item) => (
                        <tr key={item.id} className="hover:bg-[#F8FCFC]">
                          <td className="py-3.5 pr-3">
                            <div className="flex items-start gap-3">
                              <ItemVisual visual={item.visual} />
                              <div className="min-w-0">
                                <p className="font-bold text-[#038593]">{item.name}</p>
                                <p className="text-[11px] text-[#6B7280]">
                                  {item.sku} · {item.category}
                                </p>
                                {item.needsCount && (
                                  <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[10px] font-semibold text-[#B45309]">
                                    Quantity needs a stock count
                                    <span className="font-bold text-[#038593]">Review</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="hidden px-3 text-[#4B5563] sm:table-cell">{item.branch}</td>
                          <td
                            className={`hidden px-3 font-bold sm:table-cell ${
                              item.status === 'out'
                                ? 'text-[#DC2626]'
                                : item.status === 'low'
                                  ? 'text-[#B45309]'
                                  : 'text-[#038593]'
                            }`}
                          >
                            Qty {item.qty}
                          </td>
                          <td className="hidden px-3 sm:table-cell">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                                item.status === 'out'
                                  ? 'bg-[#FDECEC] text-[#DC2626]'
                                  : item.status === 'low'
                                    ? 'bg-[#FDF1E0] text-[#B45309]'
                                    : 'bg-[#EEF2F3] text-[#4B5563]'
                              }`}
                            >
                              {item.status === 'out'
                                ? '• Out'
                                : item.status === 'low'
                                  ? `Low ${item.qty}`
                                  : 'In stock'}
                            </span>
                          </td>
                          <td className="py-3.5 pl-3 text-right">
                            <div className="inline-flex items-center gap-2 font-semibold text-[#1F2937]">
                              <span>{formatInvLkr(item.price)}</span>
                              <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {filteredItems.map((item) => (
                    <div key={item.id} className="rounded-[14px] border border-[#E4ECEE] p-3.5">
                      <ItemVisual visual={item.visual} />
                      <p className="mt-2.5 truncate text-[13px] font-bold text-[#038593]">{item.name}</p>
                      <p className="text-[11px] text-[#6B7280]">{item.sku}</p>
                      <p className="mt-1.5 text-[13px] font-bold text-[#1F2937]">{formatInvLkr(item.price)}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Footer Pagination */}
              <div className="mt-4 flex flex-col gap-3 border-t border-[#EEF3F4] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] text-[#6B7280]">
                  Showing 1 to {filteredItems.length} of {invData?.stats.totalItems ?? filteredItems.length}
                </p>

                <div className="flex items-center gap-1.5">
                  <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] text-[#6B7280]">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#0297A5] bg-[#E8F6F7] text-[12px] font-bold text-[#038593]">
                    1
                  </button>
                  <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] text-[12px] font-medium text-[#4B5563]">
                    2
                  </button>
                  <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] text-[12px] font-medium text-[#4B5563]">
                    3
                  </button>
                  <span className="px-1 text-[12px] text-[#6B7280]">…</span>
                  <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] text-[12px] font-medium text-[#4B5563]">
                    10
                  </button>
                  <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] text-[#6B7280]">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Bottom Row: Recent stock movements + Low-stock alerts */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-8 sm:p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">Recent stock movements</h2>
                  <button type="button" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline">
                    <span>View movements</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <ul className="mt-3 divide-y divide-[#EEF3F4]">
                  {(invData?.movements ?? []).map((mv) => (
                    <li key={mv.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#E6F6F7] text-[#038593]">
                          <Truck className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-bold text-[#038593]">{mv.title}</p>
                          <p className="truncate text-[11px] text-[#6B7280]">{mv.subtitle}</p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[11.5px] text-[#6B7280]">{mv.time}</span>
                    </li>
                  ))}
                  {(invData?.movements ?? []).length === 0 && (
                    <li className="py-4 text-[12.5px] text-[#6B7280]">No recent stock movements yet.</li>
                  )}
                </ul>
              </section>

              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">Low-stock alerts</h2>
                  <button type="button" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline">
                    <span>See all alerts</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <ul className="mt-3 divide-y divide-[#EEF3F4]">
                  {(invData?.alerts ?? []).map((alert) => (
                    <li key={alert.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-[#038593]">{alert.name}</p>
                        <p className="text-[11px] text-[#6B7280]">Reorder level {alert.reorderLevel}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          alert.status === 'Out'
                            ? 'bg-[#FDECEC] text-[#DC2626]'
                            : 'bg-[#FDF1E0] text-[#B45309]'
                        }`}
                      >
                        {alert.status === 'Out' ? `• Qty ${alert.qty}` : `Qty ${alert.qty}`}
                      </span>
                    </li>
                  ))}
                  {(invData?.alerts ?? []).length === 0 && (
                    <li className="py-4 text-[12.5px] text-[#6B7280]">All items are above reorder level.</li>
                  )}
                </ul>
              </section>
            </div>
          </div>
        </main>
      </div>

      <ManageStocksModal
        open={stocksModalOpen}
        onClose={() => setStocksModalOpen(false)}
        selectedBranch={selectedBranch}
        onOpenBranchSwitcher={() => {
          setStocksModalOpen(false);
          setBranchModalOpen(true);
        }}
      />
    </div>
  );
};
