'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart2,
  Briefcase,
  ChevronRight,
  Coins,
  FileSpreadsheet,
  FileText,
  ListChecks,
  Package,
  Plus,
  Table2,
  Truck,
  UserPlus,
  Wrench,
  X,
} from 'lucide-react';
import {
  Bar,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { OverviewSidebar } from './overview-sidebar';
import { OverviewHeader } from './overview-header';
import { ManageStocksModal } from './modals/manage-stocks-modal';
import { ManageInvoicesModal } from './modals/manage-invoices-modal';
import { useGetOverviewDashboardQuery } from '@/services/api/overviewApiSlice';
import { useGetSetupStatusQuery } from '@/services/api/adminScreensApiSlice';
import {
  SETUP_DISMISS_DURATION_MS,
  SETUP_DISMISS_STORAGE_KEY,
} from '@/components/admin/setup/finish-setup-wizard';
import { useSelectedBranch } from '@/hooks/useSelectedBranch';
import { useSelectedDepartment } from '@/hooks/useSelectedDepartment';
import type { CustomDateRange } from './modals/date-range-popover';
import {
  formatLkr,
  type ActivityItem,
  type AttentionItem,
  type DateRangeKey,
  type OverviewKpiItem,
} from './overview-data';

/** Small decorative orange gear/sun icon inside the greeting hero banner. */
function SunGearIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className={className}
      fill="#F5921E"
    >
      <circle cx="24" cy="24" r="10.5" />
      <rect x="21.5" y="4" width="5" height="7" rx="2.5" />
      <rect x="21.5" y="37" width="5" height="7" rx="2.5" />
      <rect x="4" y="21.5" width="7" height="5" rx="2.5" />
      <rect x="37" y="21.5" width="7" height="5" rx="2.5" />
      <rect x="21.5" y="4" width="5" height="7" rx="2.5" transform="rotate(45 24 24)" />
      <rect x="21.5" y="37" width="5" height="7" rx="2.5" transform="rotate(45 24 24)" />
      <rect x="4" y="21.5" width="7" height="5" rx="2.5" transform="rotate(45 24 24)" />
      <rect x="37" y="21.5" width="7" height="5" rx="2.5" transform="rotate(45 24 24)" />
      <circle cx="24" cy="24" r="6" fill="#038593" />
    </svg>
  );
}

function AttentionIcon({ variant }: { variant: AttentionItem['variant'] }) {
  switch (variant) {
    case 'registration':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#E6F6F7] text-[#038593]">
          <UserPlus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </span>
      );
    case 'credit':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#E6F6F7] text-[#038593]">
          <FileText className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </span>
      );
    case 'stock':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#FDF1E0] text-[#D97706]">
          <Package className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </span>
      );
    case 'overdue':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#FDECEC] text-[#DC2626]">
          <AlertTriangle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </span>
      );
  }
}

function ActivityIcon({ variant }: { variant: ActivityItem['variant'] }) {
  switch (variant) {
    case 'repair':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
          <Wrench className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </span>
      );
    case 'stock':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FDF1E0] text-[#D97706]">
          <Package className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </span>
      );
    case 'transfer':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FDF1E0] text-[#D97706]">
          <Truck className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </span>
      );
    case 'user':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF2F3] text-[#4B5563]">
          <UserPlus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </span>
      );
    case 'credit':
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
          <FileText className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </span>
      );
  }
}

function KpiCard({ item }: { item: OverviewKpiItem }) {
  const sparkData = useMemo(
    () => item.sparkline.map((v, i) => ({ idx: i, v })),
    [item.sparkline],
  );

  const iconWrapClass =
    item.iconType === 'inventory'
      ? 'bg-[#FDF1E0] text-[#D97706]'
      : 'bg-[#E6F6F7] text-[#038593]';

  const deltaClass =
    item.deltaTone === 'amber'
      ? 'bg-[#FDF1E0] text-[#B45309]'
      : 'bg-[#E6F6F7] text-[#038593]';

  return (
    <div className="flex min-w-[168px] flex-1 flex-col justify-between rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:min-w-0 sm:p-5">
      <div className="flex items-center gap-2.5">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconWrapClass}`}>
          {item.iconType === 'repair' && <Wrench className="h-4 w-4" strokeWidth={2} aria-hidden="true" />}
          {item.iconType === 'revenue' && <Coins className="h-4 w-4" strokeWidth={2} aria-hidden="true" />}
          {item.iconType === 'inventory' && <Package className="h-4 w-4" strokeWidth={2} aria-hidden="true" />}
        </span>
        <span className="text-[13px] font-medium leading-tight text-[#4B5563]">
          {item.label}
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[20px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[22px] xl:text-[24px]">
            {item.value}
          </p>
          <span
            className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${deltaClass}`}
          >
            {item.deltaDirection === 'up' ? (
              <ArrowUp className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
            ) : (
              <ArrowDown className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
            )}
            <span>{item.delta}</span>
          </span>
        </div>

        <div className="h-[34px] w-[72px] shrink-0 sm:w-[82px]" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkData}>
              <Line
                type="monotone"
                dataKey="v"
                stroke={item.sparklineColor}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export const OverviewDashboard: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useSelectedBranch();
  const [selectedDepartment, setSelectedDepartment] = useSelectedDepartment();
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [customDateRange, setCustomDateRange] = useState<CustomDateRange | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSetupBanner, setShowSetupBanner] = useState(false);
  const [showDataTable, setShowDataTable] = useState(false);
  const [stocksModalOpen, setStocksModalOpen] = useState(false);
  const [invoicesModalOpen, setInvoicesModalOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);

  const { data: setupRes } = useGetSetupStatusQuery();
  const setupCompleted = setupRes?.data.completedCount ?? 4;
  const setupTotal = setupRes?.data.totalCount ?? 5;
  const isSetupComplete = setupRes?.data ? setupCompleted >= setupTotal : false;

  React.useEffect(() => {
    if (isSetupComplete) {
      setShowSetupBanner(false);
      return;
    }
    try {
      const raw = window.localStorage.getItem(SETUP_DISMISS_STORAGE_KEY);
      const dismissedUntil = raw ? Number(raw) : 0;
      setShowSetupBanner(!dismissedUntil || Date.now() >= dismissedUntil);
    } catch {
      setShowSetupBanner(true);
    }
  }, [isSetupComplete]);

  const handleDismissSetupBanner = () => {
    setShowSetupBanner(false);
    try {
      window.localStorage.setItem(
        SETUP_DISMISS_STORAGE_KEY,
        String(Date.now() + SETUP_DISMISS_DURATION_MS),
      );
    } catch {
      // ignore storage errors
    }
  };

  const { data: overviewRes } = useGetOverviewDashboardQuery({
    range: dateRange,
    branch: selectedBranch,
    ...(dateRange === 'custom' && customDateRange
      ? { startDate: customDateRange.startDate, endDate: customDateRange.endDate }
      : {}),
  });
  const overview = overviewRes?.data;

  const greetingName = overview?.greetingName || 'Admin';
  const totalAttention = overview?.totalAttention ?? 0;

  const isAllDepts = selectedDepartment === 'All departments';
  const showRepair = isAllDepts || selectedDepartment === 'Repair';
  const showInventory = isAllDepts || selectedDepartment === 'Inventory';
  const showSales = isAllDepts || selectedDepartment === 'Sales';
  const showUsers = isAllDepts || selectedDepartment === 'Users & Approvals';
  const showFinance = isAllDepts || selectedDepartment === 'Finance';

  const attentionItems: AttentionItem[] = useMemo(() => {
    const all: AttentionItem[] = [
      {
        id: 'registrations',
        variant: 'registration',
        title: 'Registration requests',
        subtitle: 'Waiting for approval',
        count: overview?.attention.pendingRegistrations ?? 0,
        href: '/admin/approvals?type=registration',
      },
      {
        id: 'credit',
        variant: 'credit',
        title: 'Pending payments',
        subtitle: 'Pending review',
        count: overview?.attention.pendingPayments ?? 0,
        href: '/admin/approvals?type=payment',
      },
      {
        id: 'stock',
        variant: 'stock',
        title: 'Stock alerts',
        subtitle: 'Low or out of stock',
        count: overview?.attention.stockAlerts ?? 0,
        href: '/admin/approvals?type=stock',
      },
      {
        id: 'overdue',
        variant: 'overdue',
        title: 'Overdue jobs',
        subtitle: 'Past promised date',
        count: overview?.attention.overdueJobs ?? 0,
        href: '/admin/approvals?type=overdue',
      },
    ];
    if (isAllDepts) return all;
    if (selectedDepartment === 'Repair') return all.filter((i) => i.id === 'overdue');
    if (selectedDepartment === 'Inventory') return all.filter((i) => i.id === 'stock');
    if (selectedDepartment === 'Sales') return all.filter((i) => i.id === 'credit');
    if (selectedDepartment === 'Users & Approvals') return all.filter((i) => i.id === 'registrations');
    if (selectedDepartment === 'Finance') return all.filter((i) => i.id === 'credit');
    return all;
  }, [overview, isAllDepts, selectedDepartment]);

  const overviewKpis: OverviewKpiItem[] = useMemo(() => {
    const all: OverviewKpiItem[] = [
      {
        id: 'open-jobs',
        label: 'Open jobs',
        value: String(overview?.kpis.openJobs ?? 0),
        delta: 'Active in queue',
        tone: 'teal',
        href: '/admin/repairs',
        sparkline: [4, 6, 5, 8, 7, 9, overview?.kpis.openJobs ?? 0],
      },
      {
        id: 'completed-today',
        label: 'Completed today',
        value: String(overview?.kpis.completedToday ?? 0),
        delta: 'Updated live',
        tone: 'teal',
        href: '/admin/repairs',
        sparkline: [2, 3, 2, 4, 3, 5, overview?.kpis.completedToday ?? 0],
      },
      {
        id: 'revenue-today',
        label: 'Revenue today',
        value: formatLkr(overview?.kpis.revenueToday ?? 0),
        delta: 'Collected today',
        tone: 'teal',
        href: '/admin/invoices',
        sparkline: [120, 150, 140, 190, 180, 210, Math.round((overview?.kpis.revenueToday ?? 0) / 1000)],
      },
      {
        id: 'low-stock',
        label: 'Low-stock items',
        value: String(overview?.kpis.lowStockCount ?? 0),
        delta: `${overview?.kpis.outOfStockCount ?? 0} out of stock`,
        tone: 'amber',
        href: '/admin/inventory',
        sparkline: [3, 4, 5, 4, 6, 5, overview?.kpis.lowStockCount ?? 0],
      },
    ];
    if (isAllDepts) return all;
    if (selectedDepartment === 'Repair') return all.filter((k) => k.id === 'open-jobs' || k.id === 'completed-today');
    if (selectedDepartment === 'Inventory') return all.filter((k) => k.id === 'low-stock');
    if (selectedDepartment === 'Sales' || selectedDepartment === 'Finance') return all.filter((k) => k.id === 'revenue-today');
    if (selectedDepartment === 'Users & Approvals') {
      return [
        {
          id: 'pending-registrations',
          label: 'Registration requests',
          value: String(overview?.attention.pendingRegistrations ?? 0),
          delta: 'Waiting for approval',
          tone: 'teal',
          href: '/admin/users',
          sparkline: [1, 2, 1, 3, 2, overview?.attention.pendingRegistrations ?? 0],
        },
      ];
    }
    return all;
  }, [overview, isAllDepts, selectedDepartment]);

  const revenueView = useMemo(
    () => ({
      total: formatLkr(overview?.revenueSummary.totalRevenue ?? 0),
      totalCost: formatLkr(overview?.revenueSummary.totalCost ?? 0),
      totalProfit: formatLkr(overview?.revenueSummary.totalProfit ?? 0),
      delta:
        dateRange === 'custom' && customDateRange
          ? `${customDateRange.startDate} to ${customDateRange.endDate} · live`
          : `Last ${dateRange === '30d' ? '30 days' : dateRange === '90d' ? '90 days' : '7 days'} · live`,
      data: (overview?.revenueSummary.series ?? []).map((pt) => ({
        day: pt.label,
        jobs: pt.jobs,
        sales: pt.sales ?? 0,
        revenue: pt.revenue,
        cost: pt.cost ?? 0,
        netProfit: pt.netProfit ?? pt.revenue - (pt.cost ?? 0),
      })),
    }),
    [overview, dateRange, customDateRange],
  );

  const maxBranchJobs = useMemo(() => {
    const list = overview?.branchComparison ?? [];
    return Math.max(1, ...list.map((b) => b.jobs));
  }, [overview]);

  const filteredBranches = useMemo(() => {
    let list = (overview?.branchComparison ?? []).map((b) => ({
      name: b.name,
      revenue: b.revenue,
      jobs: b.jobs,
      maxJobs: maxBranchJobs,
      lowStock: b.lowStock,
      pendingRepairs: b.pendingRepairs ?? 0,
    }));
    if (selectedBranch !== 'All branches') {
      list = list.filter((b) => b.name === selectedBranch);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((b) => b.name.toLowerCase().includes(q));
    }
    return list;
  }, [overview, maxBranchJobs, selectedBranch, searchQuery]);

  const repairSnapshotSegments = useMemo(
    () => [
      { name: 'Received', value: overview?.repairSnapshot.received ?? 0, color: '#038593' },
      { name: 'In repair', value: overview?.repairSnapshot.inRepair ?? 0, color: '#02A9B7' },
      { name: 'Ready', value: overview?.repairSnapshot.readyToTake ?? 0, color: '#EA9127' },
      { name: 'Completed', value: overview?.repairSnapshot.completed ?? 0, color: '#89D0D6' },
    ],
    [overview],
  );

  const teamPerformance = useMemo(
    () =>
      (overview?.teamPerformance ?? []).map((m) => ({
        initials: m.initials,
        name: m.name,
        jobs: m.jobsCompleted,
        rework: m.reworkRate,
        reworkTone: (m.reworkRate >= 4 ? 'amber' : 'teal') as 'amber' | 'teal',
      })),
    [overview],
  );

  const filteredActivity: ActivityItem[] = useMemo(() => {
    let list = (overview?.recentActivity ?? []).map((a) => ({
      id: a.id,
      variant: a.variant,
      title: a.title,
      subtitle: `${a.module} · ${a.branch}`,
      time: a.timeAgo,
    }));
    if (!isAllDepts) {
      const deptKey =
        selectedDepartment === 'Users & Approvals'
          ? 'user'
          : selectedDepartment === 'Finance'
            ? 'credit'
            : selectedDepartment.toLowerCase();
      list = list.filter((a) => a.subtitle.toLowerCase().includes(deptKey) || a.title.toLowerCase().includes(deptKey));
    }
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q),
    );
  }, [overview, searchQuery, isAllDepts, selectedDepartment]);

  return (
    <div className="min-h-screen w-full bg-[#F8FBFC]">
      <OverviewSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'lg:ml-[76px]' : 'lg:ml-[228px]'
        }`}
      >
        <OverviewHeader
          selectedBranch={selectedBranch}
          onBranchChange={setSelectedBranch}
          selectedDepartment={selectedDepartment}
          onDepartmentChange={setSelectedDepartment}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          customDateRange={customDateRange}
          onCustomDateRangeChange={setCustomDateRange}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          branchModalOpen={branchModalOpen}
          onBranchModalOpenChange={setBranchModalOpen}
        />

        <main className="flex-1 px-4 pb-10 pt-4 sm:px-6 lg:px-7 lg:pt-3">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
            {/* ── Finish Setup Banner ── */}
            {showSetupBanner && (
              <section
                aria-label="Setup progress"
                className="relative flex flex-col gap-3.5 rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3.5"
              >
                <div className="flex items-center gap-3 pr-7 sm:pr-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
                    <ListChecks className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="text-[13.5px] font-semibold text-[#1F2937] whitespace-nowrap">
                    Finish setup
                  </span>
                </div>

                {/* Progress bar */}
                <div className="flex flex-1 items-center gap-3 sm:mx-4">
                  <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-[#E3EFF0]">
                    <div
                      className="h-full rounded-full bg-[#038593] transition-all duration-500"
                      style={{ width: `${setupTotal > 0 ? Math.min(100, (setupCompleted / setupTotal) * 100) : 0}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-[12px] font-medium text-[#6B7280] whitespace-nowrap">
                    {setupCompleted} of {setupTotal} done
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href="/admin/setup"
                    className="flex h-[42px] w-full items-center justify-center rounded-full bg-[#038593] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#02717D] sm:h-[36px] sm:w-auto whitespace-nowrap"
                  >
                    Continue setup
                  </Link>

                  <button
                    type="button"
                    onClick={handleDismissSetupBanner}
                    aria-label="Dismiss setup banner for 34 hours"
                    className="absolute right-3.5 top-3.5 flex h-7 w-7 items-center justify-center rounded-full text-[#4B5563] transition-colors hover:bg-[#F3F8F8] hover:text-[#1F2937] sm:static"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </section>
            )}

            {/* ── Row 1: Greeting Hero + Needs Your Attention (Desktop) ── */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Greeting Hero Banner */}
              <section
                aria-label="Greeting summary"
                className="relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-[20px] bg-gradient-to-br from-[#027D8A] via-[#038593] to-[#02A2B0] p-6 text-white shadow-[0_10px_24px_rgba(3,133,147,0.16)] lg:col-span-8 lg:min-h-[224px] lg:p-8"
              >
                {/* Translucent decorative circles */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-14 -top-16 h-[220px] w-[220px] rounded-full bg-[#1CC2CF] opacity-20"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 right-12 h-[220px] w-[220px] rounded-full bg-[#025E68] opacity-30"
                />

                {/* Top-right sun/gear icon on Mobile */}
                <SunGearIcon className="pointer-events-none absolute right-5 top-5 h-9 w-9 lg:hidden" />

                <div className="relative z-10 flex flex-col items-start">
                  {/* Desktop sun/gear above greeting */}
                  <SunGearIcon className="mb-3 hidden h-10 w-10 lg:block" />
                  <h2 className="text-[24px] font-bold leading-tight tracking-[-0.02em] sm:text-[28px] lg:text-[30px]">
                    Good morning, {greetingName}
                  </h2>
                  <p className="mt-1.5 text-[13.5px] font-normal text-[#E1F4F5] sm:text-[14.5px]">
                    {totalAttention} {totalAttention === 1 ? 'item needs' : 'items need'} your attention today
                  </p>
                </div>

                <div className="relative z-10 mt-6">
                  <Link
                    href="/admin/approvals"
                    className="inline-flex h-[40px] items-center gap-2 rounded-full bg-white px-5 text-[13px] font-semibold text-[#038593] shadow-sm transition-colors hover:bg-[#EEF9FA]"
                  >
                    <span>Review now</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                  </Link>
                </div>
              </section>

              {/* Needs your attention — Desktop sits next to Hero, Mobile sits below Quick Actions */}
              <section
                aria-labelledby="attention-heading-desktop"
                className="hidden flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4 lg:flex"
              >
                <div>
                  <h3
                    id="attention-heading-desktop"
                    className="text-[14.5px] font-bold text-[#1F2937]"
                  >
                    Needs your attention
                  </h3>
                  <ul className="mt-3 divide-y divide-[#F0F4F5]">
                    {attentionItems.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:bg-[#F8FBFC] -mx-2 px-2 rounded-lg"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <AttentionIcon variant={item.variant} />
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-semibold text-[#1F2937]">
                                {item.title}
                              </p>
                              <p className="truncate text-[11px] text-[#6B7280]">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {item.variant === 'overdue' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2 py-0.5 text-[11px] font-bold text-[#DC2626]">
                                <AlertCircle className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                                {item.count}
                              </span>
                            ) : (
                              <span
                                className={`inline-flex h-5 min-w-[22px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                                  item.variant === 'stock'
                                    ? 'bg-[#FDF1E0] text-[#B45309]'
                                    : 'bg-[#E6F6F7] text-[#038593]'
                                }`}
                              >
                                {item.count}
                              </span>
                            )}
                            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/admin/approvals"
                  className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>See all approvals</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </section>
            </div>

            {/* ── KPI Cards (Mobile: horizontal scroll above actions; Desktop: below actions) ── */}
            <div className="flex gap-3 overflow-x-auto pb-1 lg:hidden">
              {overviewKpis.map((item) => (
                <KpiCard key={item.id} item={item} />
              ))}
            </div>

            {/* ── Quick Actions Row ── */}
            <div
              className={`grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:gap-4 ${
                isAllDepts
                  ? 'lg:grid-cols-4'
                  : selectedDepartment === 'Sales'
                    ? 'lg:grid-cols-2'
                    : 'lg:grid-cols-1 lg:max-w-[320px]'
              }`}
            >
              {showRepair && (
                <Link
                  href="/admin/repairs/new"
                  className="flex h-[44px] items-center justify-center gap-2 rounded-full border border-[#DDE7E9] bg-white px-4 text-[13px] font-semibold text-[#038593] shadow-[0_1px_4px_rgba(3,133,147,0.04)] transition-colors hover:border-[#02A9B7] hover:bg-[#F3FAFA]"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                  <span>New job</span>
                </Link>
              )}
              {showInventory && (
                <button
                  type="button"
                  onClick={() => setStocksModalOpen(true)}
                  className="flex h-[44px] items-center justify-center gap-2 rounded-full border border-[#DDE7E9] bg-white px-4 text-[13px] font-semibold text-[#4B5563] shadow-[0_1px_4px_rgba(3,133,147,0.04)] transition-colors hover:border-[#F5921E] hover:bg-[#FFF9F0]"
                >
                  <Briefcase className="h-4 w-4 text-[#B45309]" strokeWidth={2} aria-hidden="true" />
                  <span className="lg:hidden">Add stock</span>
                  <span className="hidden lg:inline">Manage Stocks</span>
                </button>
              )}
              {(showSales || showFinance) && (
                <>
                  {showSales && (
                    <Link
                      href="/admin/invoices"
                      className="flex h-[44px] items-center justify-center gap-2 rounded-full border border-[#DDE7E9] bg-white px-4 text-[13px] font-semibold text-[#038593] shadow-[0_1px_4px_rgba(3,133,147,0.04)] transition-colors hover:border-[#02A9B7] hover:bg-[#F3FAFA]"
                    >
                      <BarChart2 className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                      <span>New sale</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setInvoicesModalOpen(true)}
                    className="flex h-[44px] items-center justify-center gap-2 rounded-full border border-[#DDE7E9] bg-white px-4 text-[13px] font-semibold text-[#4B5563] shadow-[0_1px_4px_rgba(3,133,147,0.04)] transition-colors hover:border-[#F5921E] hover:bg-[#FFF9F0]"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-[#B45309]" strokeWidth={2} aria-hidden="true" />
                    <span>Manage Invoices</span>
                  </button>
                </>
              )}
              {selectedDepartment === 'Users & Approvals' && (
                <Link
                  href="/admin/users"
                  className="flex h-[44px] items-center justify-center gap-2 rounded-full border border-[#DDE7E9] bg-white px-4 text-[13px] font-semibold text-[#038593] shadow-[0_1px_4px_rgba(3,133,147,0.04)] transition-colors hover:border-[#02A9B7] hover:bg-[#F3FAFA]"
                >
                  <UserPlus className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                  <span>Review approvals</span>
                </Link>
              )}
            </div>

            {/* ── Mobile-only Needs Your Attention Card ── */}
            <section
              aria-labelledby="attention-heading-mobile"
              className="flex flex-col rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:hidden"
            >
              <h3
                id="attention-heading-mobile"
                className="text-[14.5px] font-bold text-[#1F2937]"
              >
                Needs your attention
              </h3>
              <ul className="mt-3 divide-y divide-[#F0F4F5]">
                {attentionItems.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <AttentionIcon variant={item.variant} />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-[#1F2937]">
                            {item.title}
                          </p>
                          <p className="truncate text-[11px] text-[#6B7280]">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {item.variant === 'overdue' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2 py-0.5 text-[11px] font-bold text-[#DC2626]">
                            <AlertCircle className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                            {item.count}
                          </span>
                        ) : (
                          <span
                            className={`inline-flex h-5 min-w-[22px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                              item.variant === 'stock'
                                ? 'bg-[#FDF1E0] text-[#B45309]'
                                : 'bg-[#E6F6F7] text-[#038593]'
                            }`}
                          >
                            {item.count}
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/admin/approvals"
                className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
              >
                <span>See all approvals</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </section>

            {/* ── Desktop KPI Cards Grid ── */}
            <div
              className={`hidden gap-4 lg:grid ${
                overviewKpis.length >= 4
                  ? 'grid-cols-4'
                  : overviewKpis.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-1 max-w-[360px]'
              }`}
            >
              {overviewKpis.map((item) => (
                <KpiCard key={item.id} item={item} />
              ))}
            </div>

            {/* ── Row 2: Revenue and Jobs + Branch Comparison ── */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Revenue and jobs card (shown for All, Sales, Repair, Finance) */}
              {(showSales || showRepair || showFinance) && (
              <section
                aria-labelledby="revenue-jobs-heading"
                className="flex flex-col rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-8 sm:p-6"
              >
                <div className="flex flex-col gap-3">
                  <h3
                    id="revenue-jobs-heading"
                    className="text-[14.5px] font-bold text-[#1F2937]"
                  >
                    Revenue and jobs
                  </h3>

                  {/* Mobile inline segmented range picker */}
                  <div className="grid grid-cols-3 rounded-full bg-[#F1F5F6] p-1 lg:hidden">
                    {(['7d', '30d', '90d'] as const).map((key) => {
                      const active = dateRange === key;
                      const labelText =
                        key === '7d' ? '7 days' : key === '30d' ? '30 days' : '90 days';
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setDateRange(key)}
                          className={`rounded-full py-1.5 text-[12px] font-semibold transition-colors ${
                            active
                              ? 'bg-white text-[#038593] shadow-sm'
                              : 'text-[#6B7280]'
                          }`}
                        >
                          {labelText}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[24px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[26px]">
                        {revenueView.total}
                      </p>
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
                        <ArrowUp className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                        <span>{revenueView.delta}</span>
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-[12px]">
                      <div>
                        <p className="text-[11px] font-medium text-[#6B7280]">Total cost</p>
                        <p className="font-bold text-[#DC2626]">{revenueView.totalCost}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium text-[#6B7280]">Net profit</p>
                        <p
                          className={`font-bold ${
                            (overview?.revenueSummary.totalProfit ?? 0) < 0
                              ? 'text-[#DC2626]'
                              : 'text-[#059669]'
                          }`}
                        >
                          {revenueView.totalProfit}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Chart legend */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] font-medium text-[#4B5563]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#02A9B7]" />
                      Jobs completed
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#6366F1]" />
                      Sales completed
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-[2.5px] w-3.5 rounded-full bg-[#EA9127]" />
                      Revenue (LKR)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-[2.5px] w-3.5 rounded-full bg-[#DC2626]" />
                      Cost (LKR)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-[2.5px] w-3.5 rounded-full bg-[#059669]" />
                      Net profit (LKR)
                    </span>
                  </div>
                </div>

                {!showDataTable ? (
                  <div className="mt-4 h-[230px] w-full sm:h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={revenueView.data}
                        margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3F4" />
                        <XAxis
                          dataKey="day"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6B7280', fontSize: 11.5 }}
                        />
                        <YAxis
                          yAxisId="left"
                          allowDecimals={false}
                          domain={[0, (max: number) => Math.max(10, Math.ceil(max / 5) * 5)]}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6B7280', fontSize: 11 }}
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          domain={['auto', 'auto']}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6B7280', fontSize: 11 }}
                          tickFormatter={(val: number) =>
                            val === 0
                              ? '0.0'
                              : Math.abs(val) >= 1000
                                ? `${Math.round(val / 1000)}k`
                                : `${Math.round(val)}`
                          }
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: '12px',
                            border: '1px solid #DDE7E9',
                            boxShadow: '0 8px 20px rgba(3,133,147,0.08)',
                            fontSize: '12px',
                          }}
                          formatter={(value: number, name: string) => {
                            if (name === 'revenue') return [formatLkr(value), 'Revenue'];
                            if (name === 'cost') return [formatLkr(value), 'Cost'];
                            if (name === 'netProfit') return [formatLkr(value), 'Net profit'];
                            if (name === 'sales') return [value, 'Sales completed'];
                            return [value, 'Jobs completed'];
                          }}
                        />
                        <Bar
                          yAxisId="left"
                          dataKey="jobs"
                          fill="#02A9B7"
                          radius={[4, 4, 0, 0]}
                          barSize={18}
                        />
                        <Bar
                          yAxisId="left"
                          dataKey="sales"
                          fill="#6366F1"
                          radius={[4, 4, 0, 0]}
                          barSize={18}
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="revenue"
                          stroke="#EA9127"
                          strokeWidth={2.5}
                          dot={false}
                          activeDot={{ r: 5, fill: '#EA9127' }}
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="cost"
                          stroke="#DC2626"
                          strokeWidth={2.2}
                          dot={false}
                          activeDot={{ r: 5, fill: '#DC2626' }}
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="netProfit"
                          stroke="#059669"
                          strokeWidth={2.2}
                          dot={false}
                          activeDot={{ r: 5, fill: '#059669' }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="mt-4 overflow-x-auto rounded-[12px] border border-[#E6ECEE]">
                    <table className="w-full text-left text-[12.5px]">
                      <thead className="bg-[#F3F8F8] text-[#4B5563]">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">Day</th>
                          <th className="px-4 py-2.5 font-semibold">Jobs completed</th>
                          <th className="px-4 py-2.5 font-semibold">Sales completed</th>
                          <th className="px-4 py-2.5 font-semibold text-right">Revenue (LKR)</th>
                          <th className="px-4 py-2.5 font-semibold text-right">Cost (LKR)</th>
                          <th className="px-4 py-2.5 font-semibold text-right">Net profit (LKR)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF3F4]">
                        {revenueView.data.map((row) => (
                          <tr key={row.day} className="hover:bg-[#F8FBFC]">
                            <td className="px-4 py-2.5 font-medium text-[#1F2937]">{row.day}</td>
                            <td className="px-4 py-2.5 text-[#038593] font-semibold">{row.jobs}</td>
                            <td className="px-4 py-2.5 text-[#6366F1] font-semibold">{row.sales}</td>
                            <td className="px-4 py-2.5 text-right text-[#1F2937]">
                              {formatLkr(row.revenue)}
                            </td>
                            <td className="px-4 py-2.5 text-right text-[#DC2626]">
                              {formatLkr(row.cost)}
                            </td>
                            <td
                              className={`px-4 py-2.5 text-right font-semibold ${
                                row.netProfit < 0 ? 'text-[#DC2626]' : 'text-[#059669]'
                              }`}
                            >
                              {formatLkr(row.netProfit)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowDataTable((prev) => !prev)}
                    className="inline-flex w-fit items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                  >
                    <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showDataTable ? 'View chart' : 'View data table'}</span>
                  </button>

                  <Link
                    href="/admin/reports"
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                  >
                    <span>View all</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </section>
              )}

              {/* Branch comparison card */}
              <section
                aria-labelledby="branch-comparison-heading"
                className={`flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6 ${
                  showSales || showRepair || showFinance ? 'lg:col-span-4' : 'lg:col-span-12'
                }`}
              >
                <div>
                <h3
                  id="branch-comparison-heading"
                  className="text-[14.5px] font-bold text-[#1F2937]"
                >
                  Branch comparison
                </h3>

                <ul className="mt-4 space-y-4">
                  {filteredBranches.map((branch) => {
                    const widthPct = Math.max(12, Math.round((branch.jobs / branch.maxJobs) * 100));
                    return (
                      <li key={branch.name} className="group">
                        <div className="flex items-center justify-between gap-2 text-[12.5px]">
                          <span className="font-semibold text-[#1F2937]">{branch.name}</span>
                          <span className="text-[11.5px] text-[#6B7280]">
                            <span className="hidden lg:inline">{formatLkr(branch.revenue)} · </span>
                            {branch.jobs} jobs
                          </span>
                        </div>

                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-[#E6EFF0]">
                            <div
                              className="h-full rounded-full bg-[#02A9B7]"
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" aria-hidden="true" />
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] text-[#6B7280] lg:hidden">
                            {formatLkr(branch.revenue)}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {branch.lowStock > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#FDF1E0] px-2 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                                <Briefcase className="h-2.5 w-2.5" aria-hidden="true" />
                                {branch.lowStock} low stock
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                              <Wrench className="h-2.5 w-2.5" aria-hidden="true" />
                              {branch.pendingRepairs} pending
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setBranchModalOpen(true)}
                  className="mt-4 inline-flex w-fit items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>View all</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </section>
            </div>

            {/* ── Row 3: Repair Snapshot + Inventory Snapshot + Team Performance ── */}
            {(showRepair || showInventory || showUsers) && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Repair snapshot */}
              {showRepair && (
              <section
                aria-labelledby="repair-snapshot-heading"
                className={`flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] ${
                  showInventory ? 'lg:col-span-5' : 'lg:col-span-7'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6F7] px-2.5 py-1 text-[11.5px] font-semibold text-[#038593]">
                      <Wrench className="h-3 w-3" aria-hidden="true" />
                      Repair
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2.5 py-1 text-[11px] font-bold text-[#DC2626]">
                      <AlertCircle className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                      Overdue {overview?.repairSnapshot.overdue ?? 0}
                    </span>
                  </div>

                  <h3
                    id="repair-snapshot-heading"
                    className="mt-3 text-[14.5px] font-bold text-[#1F2937]"
                  >
                    Repair snapshot
                  </h3>

                  <div className="mt-4 flex items-center gap-4 sm:gap-6">
                    {/* Donut chart with centered total */}
                    <div className="relative h-[132px] w-[132px] shrink-0">
                      <span className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center text-[24px] font-bold text-[#038593]">
                        {overview?.repairSnapshot.total ?? 0}
                      </span>
                      <div className="relative z-10 h-full w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={repairSnapshotSegments}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={44}
                              outerRadius={60}
                              paddingAngle={1.5}
                              stroke="none"
                            >
                              {repairSnapshotSegments.map((seg) => (
                                <Cell key={seg.name} fill={seg.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              allowEscapeViewBox={{ x: true, y: true }}
                              wrapperStyle={{ zIndex: 50, pointerEvents: 'none' }}
                              contentStyle={{
                                borderRadius: '10px',
                                border: '1px solid #DDE7E9',
                                boxShadow: '0 8px 20px rgba(3,133,147,0.12)',
                                fontSize: '12px',
                                padding: '6px 10px',
                                backgroundColor: '#FFFFFF',
                                whiteSpace: 'nowrap',
                              }}
                              formatter={(value: number, name: string) => [`${value} jobs`, name]}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Legend */}
                    <ul className="space-y-2 text-[12.5px] text-[#4B5563]">
                      {repairSnapshotSegments.map((seg) => (
                        <li key={seg.name} className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span>
                            {seg.name} · {seg.value}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-4 text-[12.5px] text-[#6B7280]">
                    Avg turnaround{' '}
                    <span className="font-bold text-[#038593]">{overview?.repairSnapshot.avgTurnaroundDays ?? 2.1} days</span>
                  </p>
                </div>

                <Link
                  href="/admin/repairs"
                  className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>Open Repair dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </section>
              )}

              {/* Inventory snapshot */}
              {showInventory && (
              <section
                aria-labelledby="inventory-snapshot-heading"
                className={`flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] ${
                  showRepair ? 'lg:col-span-3' : 'lg:col-span-12'
                }`}
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF1E0] px-2.5 py-1 text-[11.5px] font-semibold text-[#B45309]">
                    <Package className="h-3 w-3" aria-hidden="true" />
                    Inventory
                  </span>

                  <h3
                    id="inventory-snapshot-heading"
                    className="mt-3 text-[14.5px] font-bold text-[#1F2937]"
                  >
                    Inventory snapshot
                  </h3>

                  <p className="mt-3 text-[11.5px] text-[#6B7280]">Stock value</p>
                  <p className="mt-0.5 text-[21px] font-bold tracking-[-0.02em] text-[#038593] xl:text-[23px]">
                    {formatLkr(overview?.inventorySnapshot.stockValue ?? 0)}
                  </p>

                  <ul className="mt-4 space-y-2.5 text-[12.5px] text-[#4B5563]">
                    <li className="flex items-center justify-between">
                      <span>Low stock</span>
                      <span className="inline-flex h-5 min-w-[22px] items-center justify-center rounded-full bg-[#FDF1E0] px-1.5 text-[11px] font-bold text-[#B45309]">
                        {overview?.inventorySnapshot.lowStock ?? 0}
                      </span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Out of stock</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2 py-0.5 text-[11px] font-bold text-[#DC2626]">
                        <AlertCircle className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                        {overview?.inventorySnapshot.outOfStock ?? 0}
                      </span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Transfers in transit</span>
                      <span className="inline-flex h-5 min-w-[22px] items-center justify-center rounded-full bg-[#EEF2F3] px-1.5 text-[11px] font-bold text-[#4B5563]">
                        {overview?.inventorySnapshot.inTransit ?? 0}
                      </span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/admin/inventory"
                  className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>Open Inventory dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </section>
              )}

              {/* Team performance */}
              {(showRepair || showUsers) && (
              <section
                aria-labelledby="team-performance-heading"
                className={`flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] ${
                  showInventory && showRepair ? 'lg:col-span-4' : showRepair ? 'lg:col-span-5' : 'lg:col-span-12'
                }`}
              >
                <div>
                  <h3
                    id="team-performance-heading"
                    className="text-[14.5px] font-bold text-[#1F2937]"
                  >
                    Team performance
                  </h3>
                  <p className="mt-0.5 text-[11.5px] text-[#6B7280]">
                    Top technicians this week
                  </p>

                  <ul className="mt-4 space-y-3.5">
                    {teamPerformance.map((member) => (
                      <li key={member.name} className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[12px] font-bold text-[#038593]">
                            {member.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-[#1F2937]">
                              {member.name}
                            </p>
                            <p className="truncate text-[11px] text-[#6B7280]">
                              {member.jobs} jobs completed
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${
                            member.reworkTone === 'amber'
                              ? 'bg-[#FDF1E0] text-[#B45309]'
                              : 'bg-[#E6F6F7] text-[#038593]'
                          }`}
                        >
                          Rework {member.rework}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/admin/users"
                  className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>Staff performance</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </section>
              )}
            </div>
            )}

            {/* ── Row 4: Recent Activity ── */}
            <section
              aria-labelledby="recent-activity-heading"
              className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6"
            >
              <h3
                id="recent-activity-heading"
                className="text-[14.5px] font-bold text-[#1F2937]"
              >
                Recent activity
              </h3>

              <ul className="mt-3 divide-y divide-[#F0F4F5]">
                {filteredActivity.map((act) => (
                  <li
                    key={act.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <ActivityIcon variant={act.variant} />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#1F2937]">
                          {act.title}
                        </p>
                        <p className="truncate text-[11px] text-[#6B7280]">
                          {act.subtitle}
                          <span className="lg:hidden"> · {act.time}</span>
                        </p>
                      </div>
                    </div>
                    <span className="hidden shrink-0 text-[11.5px] text-[#6B7280] lg:inline">
                      {act.time}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex lg:justify-end">
                <Link
                  href="/admin/audit-log"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>Audit log</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Interactive Modals */}
      <ManageStocksModal
        open={stocksModalOpen}
        onClose={() => setStocksModalOpen(false)}
        selectedBranch={selectedBranch}
        onOpenBranchSwitcher={() => {
          setStocksModalOpen(false);
          setBranchModalOpen(true);
        }}
      />

      <ManageInvoicesModal
        open={invoicesModalOpen}
        onClose={() => setInvoicesModalOpen(false)}
        selectedBranch={selectedBranch}
        onOpenBranchSwitcher={() => {
          setInvoicesModalOpen(false);
          setBranchModalOpen(true);
        }}
      />
    </div>
  );
};
