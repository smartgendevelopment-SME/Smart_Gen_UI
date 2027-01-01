'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Download,
  HelpCircle,
  Package,
  RotateCcw,
  Shield,
  Star,
  Table2,
  Truck,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import type { CustomDateRange } from '@/components/admin/overview/modals/date-range-popover';
import { DateRangeSelector } from '@/components/admin/overview/modals/date-range-selector';
import { useSelectedBranch } from '@/hooks/useSelectedBranch';
import { useSelectedDepartment } from '@/hooks/useSelectedDepartment';
import {
  RECENT_EXPORTS,
  REPORT_CARDS,
  formatRepLkr,
  type ReportCardItem,
  type ReportKpi,
} from './reports-dashboard-data';
import { useGetReportsScreenQuery } from '@/services/api/adminScreensApiSlice';
import { toast } from 'sonner';

function KpiSparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-[28px] w-[72px] shrink-0" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <Line
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function KpiIcon({ type }: { type: ReportKpi['icon'] }) {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
      {type === 'revenue' && <Coins className="h-4 w-4" />}
      {type === 'check' && <CheckCircle2 className="h-4 w-4" />}
      {type === 'clock' && <Clock className="h-4 w-4" />}
      {type === 'rework' && <RotateCcw className="h-4 w-4" />}
    </span>
  );
}

function ReportIcon({ card }: { card: ReportCardItem }) {
  const cls =
    card.tone === 'amber'
      ? 'bg-[#FDF1E0] text-[#D97706]'
      : 'bg-[#E6F6F7] text-[#038593]';
  return (
    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] ${cls}`}>
      {card.icon === 'revenue' && <Coins className="h-4 w-4" />}
      {card.icon === 'wrench' && <Wrench className="h-4 w-4" />}
      {card.icon === 'branch' && <Building2 className="h-4 w-4" />}
      {card.icon === 'staff' && <Users className="h-4 w-4" />}
      {card.icon === 'drilldown' && <UserCheck className="h-4 w-4" />}
      {card.icon === 'valuation' && <Package className="h-4 w-4" />}
      {card.icon === 'movements' && <Truck className="h-4 w-4" />}
      {card.icon === 'warranty' && <Shield className="h-4 w-4" />}
    </span>
  );
}

export const ReportsDashboard: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useSelectedBranch();
  const [selectedDepartment, setSelectedDepartment] = useSelectedDepartment();
  const [dateRange, setDateRange] = useState<DateRangeKey>('30d');
  const [customDateRange, setCustomDateRange] = useState<CustomDateRange | null>(null);
  const [headerSearch, setHeaderSearch] = useState('');
  const { data: reportsRes } = useGetReportsScreenQuery({
    branch: selectedBranch,
    range: dateRange,
    department: selectedDepartment,
    ...(dateRange === 'custom' && customDateRange
      ? { startDate: customDateRange.startDate, endDate: customDateRange.endDate }
      : {}),
  });
  const reportsData = reportsRes?.data;
  const techOptions = (reportsData?.technicians ?? []).map((t) => t.name);

  const [showTable, setShowTable] = useState(false);
  const [selectedTech, setSelectedTech] = useState('');
  const [pinnedIds, setPinnedIds] = useState<string[]>(
    REPORT_CARDS.filter((c) => c.pinned).map((c) => c.id),
  );

  const reportKpis: ReportKpi[] = useMemo(
    () => [
      {
        id: 'revenue',
        icon: 'revenue',
        label: 'Revenue',
        value: formatRepLkr(reportsData?.kpis.revenue ?? 0),
        compactValue: `LKR ${((reportsData?.kpis.revenue ?? 0) / 1000000).toFixed(2)}M`,
        delta: 'Live DB total',
        deltaTone: 'teal',
        sparkline: (reportsData?.trend ?? []).map((t) => t.revenue),
        sparkColor: '#EA9127',
      },
      {
        id: 'jobs',
        icon: 'check',
        label: 'Jobs completed',
        value: String(reportsData?.kpis.jobsCompleted ?? 0),
        delta: 'Completed jobs',
        deltaTone: 'teal',
        sparkline: (reportsData?.trend ?? []).map((t) => t.jobs),
        sparkColor: '#0297A5',
      },
      {
        id: 'turnaround',
        icon: 'clock',
        label: 'Avg turnaround',
        value: `${reportsData?.kpis.avgTurnaroundDays ?? 2.1} days`,
        delta: 'Live average',
        deltaTone: 'teal',
        sparkline: [3.2, 2.8, 2.5, 2.3, 2.1],
        sparkColor: '#0297A5',
      },
      {
        id: 'rework',
        icon: 'rework',
        label: 'Rework rate',
        value: `${reportsData?.kpis.reworkRate ?? 2.5}%`,
        delta: 'Quality target < 3%',
        deltaTone: 'teal',
        sparkline: [3.1, 2.9, 2.6, 2.5],
        sparkColor: '#0297A5',
      },
    ],
    [reportsData],
  );

  const reportTrendData = useMemo(
    () =>
      (reportsData?.trend ?? []).map((t) => ({
        date: t.label,
        jobs: t.jobs,
        revenue: t.revenue,
      })),
    [reportsData],
  );

  const reportBranchTop3 = useMemo(() => {
    const list = reportsData?.branchTop3 ?? [];
    const maxRev = Math.max(1, ...list.map((b) => b.revenue));
    return list.map((b) => ({
      name: b.name,
      amount: b.revenue,
      max: maxRev,
    }));
  }, [reportsData]);

  const togglePin = (id: string) => {
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const isAllDepts = selectedDepartment === 'All departments';
  const showMoneySection =
    isAllDepts ||
    selectedDepartment === 'Sales' ||
    selectedDepartment === 'Repair' ||
    selectedDepartment === 'Finance';
  const showTeamSection =
    isAllDepts || selectedDepartment === 'Repair' || selectedDepartment === 'Users & Approvals';
  const showStockSection = isAllDepts || selectedDepartment === 'Inventory';

  const visibleReportKpis = useMemo(() => {
    if (isAllDepts) return reportKpis;
    if (selectedDepartment === 'Sales' || selectedDepartment === 'Finance') {
      return reportKpis.filter((k) => k.id === 'revenue');
    }
    if (selectedDepartment === 'Repair') {
      return reportKpis.filter((k) => k.id !== 'revenue');
    }
    return [];
  }, [reportKpis, isAllDepts, selectedDepartment]);

  const liveReportCards: ReportCardItem[] = useMemo(() => {
    const rev = reportsData?.kpis.revenue ?? 0;
    const totalJobs = reportsData?.kpis.totalJobs ?? reportsData?.kpis.jobsCompleted ?? 0;
    const avgTurn = reportsData?.kpis.avgTurnaroundDays ?? 2.1;
    const techCount = reportsData?.kpis.technicianCount ?? techOptions.length;
    const rework = reportsData?.kpis.reworkRate ?? 2.5;
    const topBranch = reportsData?.branchTop3?.[0];
    const stockVal = reportsData?.stock.valuation ?? 0;
    const lowStock = reportsData?.stock.lowStock ?? 0;
    const outStock = reportsData?.stock.outOfStock ?? 0;

    return REPORT_CARDS.map((c) => {
      if (c.id === 'revenue-sales') {
        return { ...c, metric: formatRepLkr(rev), metricDelta: selectedDepartment };
      }
      if (c.id === 'jobs-turnaround') {
        return { ...c, metric: `${totalJobs} jobs · avg ${avgTurn} days` };
      }
      if (c.id === 'branch-comparison') {
        return {
          ...c,
          metric: topBranch
            ? `${topBranch.name} leads with ${formatRepLkr(topBranch.revenue)}`
            : 'No branch revenue in range',
        };
      }
      if (c.id === 'staff-performance') {
        return { ...c, metric: `${techCount} technicians · rework ${rework}%` };
      }
      if (c.id === 'stock-valuation') {
        return { ...c, metric: formatRepLkr(stockVal) };
      }
      if (c.id === 'low-stock-movements') {
        return { ...c, metric: `${lowStock} low · ${outStock} out` };
      }
      return c;
    });
  }, [reportsData, techOptions.length, selectedDepartment]);

  const pinnedCards = useMemo(
    () => liveReportCards.filter((c) => pinnedIds.includes(c.id)),
    [liveReportCards, pinnedIds],
  );

  const moneyCards = liveReportCards.filter((c) => c.group === 'money');
  const teamCards = liveReportCards.filter((c) => c.group === 'team');
  const stockCards = liveReportCards.filter((c) => c.group === 'stock');

  const renderReportCard = (card: ReportCardItem) => {
    const isPinned = pinnedIds.includes(card.id);
    return (
      <div
        key={card.id}
        className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] transition-colors hover:border-[#02A9B7]"
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <ReportIcon card={card} />
              <h3 className="text-[14.5px] font-bold text-[#038593]">{card.title}</h3>
            </div>
            {card.id === 'warranty' && isPinned && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10px] font-bold text-[#038593]">
                ★ Pinned
              </span>
            )}
          </div>

          <p className="mt-3 text-[12px] leading-[18px] text-[#6B7280]">
            {card.description}
          </p>

          {card.hasTechPicker ? (
            <div className="mt-4 flex items-center gap-2.5">
              <select
                value={selectedTech}
                onChange={(e) => setSelectedTech(e.target.value)}
                aria-label="Pick a technician"
                className="h-[36px] flex-1 rounded-[10px] border border-[#DCE6E8] bg-[#FCFDFE] px-3 text-[12px] text-[#374151] focus:border-[#038593] focus:outline-none"
              >
                {techOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <div className="flex -space-x-2" aria-hidden="true">
                {['KP', 'DS', 'RA'].map((init, i) => (
                  <span
                    key={init}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white ${
                      i === 0 ? 'bg-[#038593]' : i === 1 ? 'bg-[#02A9B7]' : 'bg-[#F5921E]'
                    }`}
                  >
                    {init}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[16px] font-bold text-[#038593]">{card.metric}</span>
              {card.metricDelta && (
                <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                  {card.metricDelta}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => toast.info(`Opening ${card.title}`)}
            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            <span>Open report</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => togglePin(card.id)}
            aria-label={isPinned ? `Unpin ${card.title}` : `Pin ${card.title}`}
            className={`flex h-8 w-8 items-center justify-center rounded-[9px] border transition-colors ${
              isPinned
                ? 'border-[#02A9B7] bg-[#E6F6F7] text-[#038593]'
                : 'border-[#E4ECEE] bg-[#F8FBFC] text-[#6B7280] hover:border-[#02A9B7] hover:text-[#038593]'
            }`}
          >
            <Star className={`h-4 w-4 ${isPinned ? 'fill-[#038593]' : ''}`} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FBFC]">
      <OverviewSidebar
        activeNavId="reports"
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
          title="Reports"
          showDateRange={false}
          selectedBranch={selectedBranch}
          onBranchChange={setSelectedBranch}
          selectedDepartment={selectedDepartment}
          onDepartmentChange={setSelectedDepartment}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          searchQuery={headerSearch}
          onSearchChange={setHeaderSearch}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 pb-12 pt-4 sm:px-6 lg:px-7">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
            {/* Date Range + Export Toolbar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <DateRangeSelector
                variant="soft"
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                customDateRange={customDateRange}
                onCustomDateRangeChange={setCustomDateRange}
              />

              <button
                type="button"
                onClick={() => toast.success('Report export queued (PDF / CSV)')}
                className="inline-flex h-[40px] items-center justify-center gap-2 rounded-full bg-[#038593] px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
            </div>

            {/* KPI Summary Cards (scoped by selectedDepartment) */}
            {visibleReportKpis.length > 0 && (
            <div
              className={`grid grid-cols-2 gap-3 sm:gap-4 ${
                visibleReportKpis.length >= 4
                  ? 'lg:grid-cols-4'
                  : visibleReportKpis.length === 3
                    ? 'lg:grid-cols-3'
                    : 'lg:grid-cols-2'
              }`}
            >
              {visibleReportKpis.map((kpi) => (
                <div
                  key={kpi.id}
                  className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5"
                >
                  <div className="flex items-start justify-between">
                    <KpiIcon type={kpi.icon} />
                    <HelpCircle className="h-4 w-4 text-[#B6C2C4]" />
                  </div>
                  <p className="mt-3 text-[12px] font-medium text-[#6B7280]">{kpi.label}</p>
                  <p className="mt-1 text-[20px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[23px]">
                    <span className="sm:hidden">{kpi.compactValue || kpi.value}</span>
                    <span className="hidden sm:inline">{kpi.value}</span>
                  </p>
                  <div className="mt-2.5 flex items-end justify-between gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        kpi.deltaTone === 'amber'
                          ? 'bg-[#FDF1E0] text-[#B45309]'
                          : 'bg-[#E6F6F7] text-[#038593]'
                      }`}
                    >
                      {kpi.delta}
                    </span>
                    <KpiSparkline data={kpi.sparkline} color={kpi.sparkColor} />
                  </div>
                </div>
              ))}
            </div>
            )}

            {/* Row 2: Revenue and jobs + Branch comparison */}
            {showMoneySection && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-8 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                      Revenue and jobs
                    </h2>
                    <p className="text-[11.5px] text-[#6B7280]">
                      {dateRange === 'custom' && customDateRange
                        ? `${customDateRange.startDate} to ${customDateRange.endDate}`
                        : `Last ${dateRange === '90d' ? '90 days' : dateRange === '7d' ? '7 days' : '30 days'}`}{' '}
                      · {selectedDepartment}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-[11.5px] text-[#4B5563]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-[2px] bg-[#02A9B7]" />
                      Jobs
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-[2.5px] w-3.5 rounded-full bg-[#EA9127]" />
                      Revenue
                    </span>
                  </div>
                </div>

                {!showTable ? (
                  <div className="mt-4 h-[230px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={reportTrendData} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3F4" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11 }} />
                        <YAxis yAxisId="left" domain={[0, 32]} axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11 }} />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          domain={[0, 420000]}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6B7280', fontSize: 11 }}
                          tickFormatter={(v: number) => (v === 0 ? '0' : `${Math.round(v / 1000)}k`)}
                        />
                        <Tooltip
                          formatter={(val: number, name: string) =>
                            name === 'revenue' ? [formatRepLkr(val), 'Revenue'] : [val, 'Jobs']
                          }
                        />
                        <Bar yAxisId="left" dataKey="jobs" fill="#02A9B7" radius={[4, 4, 0, 0]} barSize={26} />
                        <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#EA9127" strokeWidth={2.5} dot={false} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="mt-4 overflow-x-auto rounded-[12px] border border-[#E6ECEE]">
                    <table className="w-full text-left text-[12.5px]">
                      <thead className="bg-[#F3F8F8] text-[#4B5563]">
                        <tr>
                          <th className="px-4 py-2 font-semibold">Date</th>
                          <th className="px-4 py-2 font-semibold">Jobs</th>
                          <th className="px-4 py-2 text-right font-semibold">Revenue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF3F4]">
                        {reportTrendData.map((row) => (
                          <tr key={row.date}>
                            <td className="px-4 py-2 font-medium">{row.date}</td>
                            <td className="px-4 py-2 font-semibold text-[#038593]">{row.jobs}</td>
                            <td className="px-4 py-2 text-right">{formatRepLkr(row.revenue)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowTable((p) => !p)}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                  >
                    <Table2 className="h-3.5 w-3.5" />
                    <span>{showTable ? 'View chart' : 'View data table'}</span>
                  </button>
                </div>
              </section>

              <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4 sm:p-6">
                <div>
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">Branch comparison</h2>
                  <p className="text-[11.5px] text-[#6B7280]">Top 3 by revenue</p>

                  <ul className="mt-5 space-y-5">
                    {reportBranchTop3.map((b) => (
                      <li key={b.name}>
                        <div className="flex justify-between text-[12.5px]">
                          <span className="font-semibold text-[#374151]">{b.name}</span>
                          <span className="font-bold text-[#038593]">{formatRepLkr(b.amount)}</span>
                        </div>
                        <div className="mt-2 h-[6px] w-full overflow-hidden rounded-full bg-[#E6EFF0]">
                          <div
                            className="h-full rounded-full bg-[#02A9B7]"
                            style={{ width: `${Math.round((b.amount / b.max) * 100)}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  className="mt-5 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>See all branches</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </section>
            </div>
            )}

            {/* Category Group: Money and Repairs */}
            {showMoneySection && (
            <section>
              <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                Money and repairs
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {moneyCards.map(renderReportCard)}
              </div>
            </section>
            )}

            {/* Category Group: Team */}
            {showTeamSection && (
            <section>
              <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                Team
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {teamCards.map(renderReportCard)}
              </div>
            </section>
            )}

            {/* Category Group: Stock and Warranty */}
            {showStockSection && (
            <section>
              <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                Stock and warranty
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {stockCards.map(renderReportCard)}
              </div>
            </section>
            )}

            {/* Bottom Row: Pinned Reports + Recent Exports */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-8 sm:p-6">
                <h2 className="text-[14.5px] font-bold text-[#1F2937]">Pinned reports</h2>
                <p className="mt-0.5 text-[11.5px] text-[#6B7280]">
                  Quick access to the reports you use most
                </p>

                {pinnedCards.length === 0 ? (
                  <p className="mt-5 text-[13px] text-[#6B7280]">
                    Star any report above to pin it here for quick access.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {pinnedCards.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => toast.info(`Opening ${card.title}`)}
                        className="flex items-center justify-between rounded-[14px] border border-[#E4ECEE] bg-[#FCFDFE] px-4 py-3 text-left transition-colors hover:border-[#02A9B7] hover:bg-[#F3FAFA]"
                      >
                        <span className="inline-flex items-center gap-2.5 text-[13px] font-bold text-[#038593]">
                          <ReportIcon card={card} />
                          <span>{card.title}</span>
                        </span>
                        <Star className="h-4 w-4 fill-[#038593] text-[#038593]" />
                      </button>
                    ))}
                  </div>
                )}
              </section>

              <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
                <div>
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">Recent exports</h2>
                  <ul className="mt-3 divide-y divide-[#EEF3F4]">
                    {RECENT_EXPORTS.map((exp) => (
                      <li key={exp.id} className="flex items-center justify-between gap-2.5 py-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#E6F6F7] text-[10px] font-bold text-[#038593]">
                            {exp.format}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-semibold text-[#1F2937]">
                              {exp.title}
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px]">
                              <span
                                className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold ${
                                  exp.status === 'Ready'
                                    ? 'bg-[#E6F6F7] text-[#038593]'
                                    : exp.status === 'Preparing'
                                      ? 'bg-[#FDF1E0] text-[#B45309]'
                                      : 'bg-[#EEF2F3] text-[#4B5563]'
                                }`}
                              >
                                {exp.status === 'Ready' && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                                {exp.status}
                              </span>
                              <span className="text-[#6B7280]">{exp.time}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toast.success(`Downloading ${exp.title}`)}
                          aria-label={`Download ${exp.title}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#E4ECEE] text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>See all exports</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
