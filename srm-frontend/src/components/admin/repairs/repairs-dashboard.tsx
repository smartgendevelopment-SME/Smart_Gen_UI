'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Hourglass,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  Table2,
  Truck,
  UserPlus,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import {
  DUE_JOBS_DATA,
  PIPELINE_STAGES,
  REPAIR_ACTIVITY_DATA,
  REPAIR_ATTENTION_ITEMS,
  REPAIR_JOBS_IN_OUT,
  REPAIR_KPIS,
  REPAIR_SNAPSHOT_DATA,
  TECH_WORKLOAD_DATA,
  type RepairAttentionItem,
  type RepairKpiCard,
} from './repairs-dashboard-data';
import { useGetRepairsScreenQuery } from '@/services/api/adminScreensApiSlice';
import { toast } from 'sonner';

function KpiSparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <div className="mt-3 h-[34px] w-full" aria-hidden="true">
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

function KpiIcon({ type }: { type: RepairKpiCard['icon'] }) {
  switch (type) {
    case 'wrench':
      return (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
          <Wrench className="h-4 w-4" strokeWidth={2} />
        </span>
      );
    case 'check':
      return (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
          <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
        </span>
      );
    case 'clock':
      return (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
          <Clock className="h-4 w-4" strokeWidth={2} />
        </span>
      );
    case 'rework':
      return (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF1E0] text-[#D97706]">
          <RotateCcw className="h-4 w-4" strokeWidth={2} />
        </span>
      );
  }
}

function AttentionIcon({ item }: { item: RepairAttentionItem }) {
  const cls =
    item.tone === 'red'
      ? 'bg-[#FDECEC] text-[#DC2626]'
      : item.tone === 'amber'
        ? 'bg-[#FDF1E0] text-[#D97706]'
        : 'bg-[#E6F6F7] text-[#038593]';
  return (
    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] ${cls}`}>
      {item.icon === 'unassigned' && <UserPlus className="h-4 w-4" />}
      {item.icon === 'overdue' && <Hourglass className="h-4 w-4" />}
      {item.icon === 'parts' && <Package className="h-4 w-4" />}
      {item.icon === 'approval' && <Clock className="h-4 w-4" />}
      {item.icon === 'online' && <AlertCircle className="h-4 w-4" />}
      {item.icon === 'ready' && <CheckCircle2 className="h-4 w-4" />}
    </span>
  );
}

export const RepairsDashboard: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState('All branches');
  const [selectedDepartment, setSelectedDepartment] = useState('All departments');
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [searchQuery, setSearchQuery] = useState('');
  const [showTable, setShowTable] = useState(false);
  const { data: repairsRes } = useGetRepairsScreenQuery({
    branch: selectedBranch,
    range: dateRange,
  });
  const liveStats = repairsRes?.data.stats;
  const repairKpis = REPAIR_KPIS.map((kpi) => {
    if (!liveStats) return kpi;
    if (kpi.id === 'open-jobs') return { ...kpi, value: String(liveStats.open) };
    if (kpi.id === 'completed-today') return { ...kpi, value: String(liveStats.completedToday) };
    if (kpi.id === 'overdue') return { ...kpi, value: String(liveStats.overdue) };
    return kpi;
  });
  const pipelineStages = PIPELINE_STAGES.map((stage) => {
    if (!liveStats) return stage;
    const total = Math.max(1, liveStats.total);
    if (stage.id === 'received') return { ...stage, count: liveStats.received, max: total };
    if (stage.id === 'in-repair') return { ...stage, count: liveStats.inProgress, max: total };
    if (stage.id === 'ready') return { ...stage, count: liveStats.ready, max: total };
    return stage;
  });
  const liveSnapshotData = liveStats
    ? [
        { name: 'Received', value: liveStats.received, color: '#038593' },
        { name: 'In repair', value: liveStats.inProgress, color: '#02A9B7' },
        { name: 'Ready', value: liveStats.ready, color: '#EA9127' },
        { name: 'Completed', value: liveStats.completed, color: '#89D0D6' },
      ]
    : REPAIR_SNAPSHOT_DATA;
  const liveTechWorkload = repairsRes?.data.techWorkload
    ? repairsRes.data.techWorkload.map((t) => ({
        initials: t.initials,
        name: t.name,
        open: t.activeJobs,
        dueToday: Math.min(t.activeJobs, 2),
        maxOpen: Math.max(1, ...repairsRes.data.techWorkload.map((x) => x.activeJobs)),
        busy: t.activeJobs >= 3,
        rework: 2,
      }))
    : TECH_WORKLOAD_DATA;
  const liveDueJobs = repairsRes?.data.jobs
    ? repairsRes.data.jobs.slice(0, 4).map((j) => ({
        id: j.reference,
        device: j.device,
        customer: j.customer,
        tech: j.technician,
        branch: j.branch,
        overdue: j.isOverdue,
        dueLabel: j.isOverdue ? 'Overdue' : j.status.replace(/_/g, ' '),
        statusTag: j.issue,
        statusTone: (j.isOverdue ? 'amber' : 'teal') as 'amber' | 'teal',
      }))
    : DUE_JOBS_DATA;

  return (
    <div className="min-h-screen w-full bg-[#F8FBFC]">
      <OverviewSidebar
        activeNavId="repair"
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
          title="Repairs"
          showDateRange={false}
          selectedBranch={selectedBranch}
          onBranchChange={setSelectedBranch}
          selectedDepartment={selectedDepartment}
          onDepartmentChange={setSelectedDepartment}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 pb-12 pt-4 sm:px-6 lg:px-7">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
            {/* Action Buttons + Date Range */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => toast.info('New repair job intake ready')}
                  className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#038593] px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.4} />
                  <span>New job</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5 sm:flex">
                  <button
                    type="button"
                    onClick={() => toast.info('Showing online requests')}
                    className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full border border-[#DDE7E9] bg-white px-4 text-[12.5px] font-semibold text-[#038593] hover:bg-[#F3FAFA] sm:hidden"
                  >
                    <span>Online requests</span>
                    <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-bold">
                      6
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toast.info('Filtering unassigned jobs')}
                    className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full border border-[#DDE7E9] bg-white px-4 text-[12.5px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
                  >
                    <span>Unassigned</span>
                    <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-bold">
                      5
                    </span>
                  </button>
                </div>
              </div>

              {/* Date Range Selector */}
              <div className="inline-flex w-fit items-center gap-1 rounded-[10px] border border-[#E6ECEE] bg-white p-1">
                {(
                  [
                    { key: '7d', label: '7 days' },
                    { key: '30d', label: '30 days' },
                    { key: '90d', label: '90 days' },
                    { key: 'custom', label: 'Custom' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setDateRange(opt.key)}
                    className={`rounded-[7px] px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                      dateRange === opt.key
                        ? 'bg-[#038593] text-white'
                        : 'text-[#4B5563] hover:text-[#038593]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {repairKpis.map((kpi) => (
                <div
                  key={kpi.id}
                  className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <KpiIcon type={kpi.icon} />
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                        kpi.badgeTone === 'amber'
                          ? 'bg-[#FDF1E0] text-[#B45309]'
                          : 'bg-[#E6F6F7] text-[#038593]'
                      }`}
                    >
                      {kpi.badge}
                    </span>
                  </div>
                  <p className="mt-3 text-[12.5px] font-medium text-[#4B5563]">
                    {kpi.label}
                  </p>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-[24px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[26px]">
                      {kpi.value}
                    </span>
                    {kpi.unit && (
                      <span className="text-[13px] font-semibold text-[#038593]">
                        {kpi.unit}
                      </span>
                    )}
                  </div>
                  <KpiSparkline data={kpi.sparkline} color={kpi.sparkColor} />
                </div>
              ))}
            </div>

            {/* Row 2: Job pipeline + Needs your attention */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-8 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                    Job pipeline
                  </h2>
                  <span className="text-[11.5px] text-[#6B7280]">
                    Open jobs by status
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {pipelineStages.map((stage) => {
                    const pct = Math.max(10, Math.round((stage.count / stage.max) * 100));
                    return (
                      <div
                        key={stage.id}
                        className={`rounded-[14px] border p-3.5 ${
                          stage.waiting
                            ? 'border-[#F5DFC0] bg-[#FFFAF3]'
                            : 'border-[#E4ECEE] bg-white'
                        }`}
                      >
                        <p className="min-h-[30px] text-[11.5px] font-medium leading-tight text-[#4B5563]">
                          {stage.label}
                        </p>
                        <p className="mt-1 text-[20px] font-bold text-[#038593]">
                          {stage.count}
                        </p>
                        <div className="mt-2 h-[4px] w-full overflow-hidden rounded-full bg-[#E6EFF0]">
                          <div
                            className={`h-full rounded-full ${
                              stage.waiting ? 'bg-[#F5921E]' : 'bg-[#0297A5]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Needs your attention */}
              <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
                <div>
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                    Needs your attention
                  </h2>
                  <ul className="mt-3.5 space-y-2.5">
                    {REPAIR_ATTENTION_ITEMS.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-[14px] border border-[#EEF3F4] px-3 py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <AttentionIcon item={item} />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-[#038593]">
                              {item.title}
                            </p>
                            <p className="truncate text-[11px] text-[#6B7280]">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              item.tone === 'red'
                                ? 'bg-[#FDECEC] text-[#DC2626]'
                                : item.tone === 'amber'
                                  ? 'bg-[#FDF1E0] text-[#B45309]'
                                  : 'bg-[#E6F6F7] text-[#038593]'
                            }`}
                          >
                            {item.tone === 'red' ? `• ${item.count}` : item.count}
                          </span>
                          <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                  >
                    <span>See all jobs</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </section>
            </div>

            {/* Row 3: Jobs in and out + Repair snapshot */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-8 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                      Jobs in and out
                    </h2>
                    <div className="mt-1 flex flex-wrap items-baseline gap-2">
                      <span className="text-[26px] font-bold text-[#038593]">124</span>
                      <span className="text-[12.5px] text-[#4B5563]">completed</span>
                      <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[11px] font-semibold text-[#038593]">
                        +6% vs last week
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-[11.5px] text-[#4B5563]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-[2px] bg-[#02A9B7]" />
                      Received
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-[2px] bg-[#F5921E]" />
                      Completed
                    </span>
                  </div>
                </div>

                {!showTable ? (
                  <div className="mt-4 h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={REPAIR_JOBS_IN_OUT}
                        margin={{ top: 10, right: 6, left: -18, bottom: 0 }}
                        barGap={4}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3F4" />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11.5 }} />
                        <YAxis domain={[0, 32]} axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="received" fill="#02A9B7" radius={[4, 4, 0, 0]} barSize={18} />
                        <Bar dataKey="completed" fill="#F5921E" radius={[4, 4, 0, 0]} barSize={18} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="mt-4 overflow-x-auto rounded-[12px] border border-[#E6ECEE]">
                    <table className="w-full text-left text-[12.5px]">
                      <thead className="bg-[#F3F8F8] text-[#4B5563]">
                        <tr>
                          <th className="px-4 py-2 font-semibold">Day</th>
                          <th className="px-4 py-2 font-semibold">Received</th>
                          <th className="px-4 py-2 font-semibold">Completed</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF3F4]">
                        {REPAIR_JOBS_IN_OUT.map((row) => (
                          <tr key={row.day}>
                            <td className="px-4 py-2 font-medium">{row.day}</td>
                            <td className="px-4 py-2 font-semibold text-[#038593]">{row.received}</td>
                            <td className="px-4 py-2 font-semibold text-[#D97706]">{row.completed}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowTable((p) => !p)}
                  className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <Table2 className="h-3.5 w-3.5" />
                  <span>{showTable ? 'View chart' : 'View data table'}</span>
                </button>
              </section>

              {/* Repair snapshot */}
              <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
                <div>
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                    Repair snapshot
                  </h2>

                  <div className="mt-4 flex items-center gap-4">
                    <div className="relative h-[132px] w-[132px] shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={liveSnapshotData}
                            dataKey="value"
                            cx="50%"
                            cy="50%"
                            innerRadius={44}
                            outerRadius={60}
                            paddingAngle={1.5}
                            stroke="none"
                          >
                            {liveSnapshotData.map((seg) => (
                              <Cell key={seg.name} fill={seg.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center leading-tight">
                        <span className="text-[22px] font-bold text-[#038593]">{liveStats?.total ?? 0}</span>
                        <span className="text-[11px] text-[#6B7280]">jobs</span>
                      </div>
                    </div>

                    <ul className="flex-1 space-y-2 text-[12px]">
                      {liveSnapshotData.map((seg) => (
                        <li key={seg.name} className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[#4B5563]">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: seg.color }}
                            />
                            {seg.name}
                          </span>
                          <span className="font-bold text-[#038593]">{seg.value}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-[#EEF3F4] pt-4 text-[12.5px]">
                    <div className="flex justify-between">
                      <span className="text-[#4B5563]">Avg turnaround</span>
                      <span className="font-bold text-[#038593]">2.1 days</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#4B5563]">Overdue</span>
                      <span className="rounded-full bg-[#FDECEC] px-2.5 py-0.5 text-[11px] font-bold text-[#DC2626]">
                        • {liveStats?.overdue ?? 0}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href="/admin/repairs"
                  className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>Open jobs list</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </section>
            </div>

            {/* Row 4: Technician workload + Due today and overdue + Quoted vs actual */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Technician workload */}
              <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
                <div>
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                    Technician workload
                  </h2>
                  <ul className="mt-4 space-y-4">
                    {liveTechWorkload.map((tech) => (
                      <li key={tech.name} className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11px] font-bold text-[#038593]">
                          {tech.initials}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[13px] font-bold text-[#038593]">
                              {tech.name}
                            </span>
                            <div className="flex shrink-0 items-center gap-1.5">
                              {tech.busy && (
                                <span className="rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10px] font-bold text-[#B45309]">
                                  Busy
                                </span>
                              )}
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  tech.rework >= 5
                                    ? 'bg-[#FDF1E0] text-[#B45309]'
                                    : 'bg-[#E6F6F7] text-[#038593]'
                                }`}
                              >
                                Rework {tech.rework}%
                              </span>
                            </div>
                          </div>
                          <p className="text-[11px] text-[#6B7280]">
                            {tech.open} open · {tech.dueToday} due today
                          </p>
                          <div className="mt-1.5 h-[5px] w-full overflow-hidden rounded-full bg-[#E6EFF0]">
                            <div
                              className={`h-full rounded-full ${
                                tech.busy ? 'bg-[#F5921E]' : 'bg-[#038593]'
                              }`}
                              style={{ width: `${Math.round((tech.open / tech.maxOpen) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/admin/users"
                  className="mt-5 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>Staff performance</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </section>

              {/* Due today and overdue */}
              <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
                <div>
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                    Due today and overdue
                  </h2>
                  <ul className="mt-3.5 divide-y divide-[#EEF3F4]">
                    {liveDueJobs.map((job) => (
                      <li key={job.id} className="flex items-start justify-between gap-2.5 py-3">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                              job.overdue
                                ? 'bg-[#FDECEC] text-[#DC2626]'
                                : 'bg-[#E6F6F7] text-[#038593]'
                            }`}
                          >
                            <Wrench className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-bold leading-snug text-[#038593]">
                              {job.id} · {job.device}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#6B7280]">
                              {job.customer} · {job.tech} · {job.branch}
                            </p>
                            <span
                              className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                job.statusTone === 'amber'
                                  ? 'bg-[#FDF1E0] text-[#B45309]'
                                  : 'bg-[#E6F6F7] text-[#038593]'
                              }`}
                            >
                              {job.statusTag}
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              job.overdue
                                ? 'bg-[#FDECEC] text-[#DC2626]'
                                : 'bg-[#EEF2F3] text-[#4B5563]'
                            }`}
                          >
                            {job.dueLabel}
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/admin/repairs"
                  className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>See all</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </section>

              {/* Quoted vs actual */}
              <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
                <div>
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                    Quoted vs actual
                  </h2>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-[14px] border border-[#E4ECEE] p-3.5">
                      <p className="text-[11px] text-[#6B7280]">Avg quoted</p>
                      <p className="mt-1 text-[16px] font-bold text-[#038593]">
                        LKR 14,200.00
                      </p>
                    </div>
                    <div className="rounded-[14px] border border-[#E4ECEE] p-3.5">
                      <p className="text-[11px] text-[#6B7280]">Avg actual</p>
                      <p className="mt-1 text-[16px] font-bold text-[#038593]">
                        LKR 14,600.00
                      </p>
                    </div>
                  </div>

                  <span className="mt-3 inline-flex rounded-full bg-[#EEF2F3] px-2.5 py-1 text-[11px] font-semibold text-[#4B5563]">
                    +LKR 400.00 on average
                  </span>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#EEF3F4] pt-4">
                    <div>
                      <p className="text-[11px] text-[#6B7280]">Avg promised</p>
                      <p className="mt-0.5 text-[20px] font-bold text-[#038593]">
                        2.0 <span className="text-[12px] font-semibold">days</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#6B7280]">Avg actual</p>
                      <p className="mt-0.5 text-[20px] font-bold text-[#038593]">
                        2.1 <span className="text-[12px] font-semibold">days</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5 text-[11.5px]">
                    <div>
                      <div className="flex justify-between">
                        <span className="text-[#4B5563]">Quoted</span>
                        <span className="font-bold text-[#038593]">97%</span>
                      </div>
                      <div className="mt-1 h-[5px] w-full overflow-hidden rounded-full bg-[#E6EFF0]">
                        <div className="h-full w-[97%] rounded-full bg-[#02A9B7]" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <span className="text-[#4B5563]">Actual</span>
                        <span className="font-bold text-[#038593]">100%</span>
                      </div>
                      <div className="mt-1 h-[5px] w-full overflow-hidden rounded-full bg-[#E6EFF0]">
                        <div className="h-full w-full rounded-full bg-[#038593]" />
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  href="/admin/reports"
                  className="mt-5 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>Repair reports</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </section>
            </div>

            {/* Row 5: Recent repair activity + Warranty and returns */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-8 sm:p-6">
                <div>
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                    Recent repair activity
                  </h2>
                  <ul className="mt-3 divide-y divide-[#F0F4F5]">
                    {REPAIR_ACTIVITY_DATA.map((act) => (
                      <li key={act.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                              act.icon === 'parts'
                                ? 'bg-[#FDF1E0] text-[#D97706]'
                                : 'bg-[#E6F6F7] text-[#038593]'
                            }`}
                          >
                            {act.icon === 'repair' && <Wrench className="h-3.5 w-3.5" />}
                            {act.icon === 'parts' && <Truck className="h-3.5 w-3.5" />}
                            {act.icon === 'quote' && <FileText className="h-3.5 w-3.5" />}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-[#038593]">
                              {act.title}
                            </p>
                            <p className="truncate text-[11px] text-[#6B7280]">
                              {act.subtitle}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-[11.5px] text-[#6B7280]">
                          {act.time}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/admin/settings"
                  className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>Audit log</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </section>

              {/* Warranty and returns */}
              <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
                <div>
                  <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                    Warranty and returns
                  </h2>
                  <div className="mt-5 flex items-center gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
                      <ShieldCheck className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="text-[11.5px] text-[#6B7280]">
                        Warranty jobs this month
                      </p>
                      <p className="text-[28px] font-bold leading-tight text-[#038593]">
                        7
                      </p>
                    </div>
                  </div>

                  <span className="mt-4 inline-flex rounded-full bg-[#EEF2F3] px-2.5 py-1 text-[11px] font-semibold text-[#4B5563]">
                    8% of jobs
                  </span>

                  <div className="mt-3 h-[5px] w-full overflow-hidden rounded-full bg-[#E6EFF0]">
                    <div className="h-full w-[8%] rounded-full bg-[#038593]" />
                  </div>
                </div>

                <Link
                  href="/admin/repairs"
                  className="mt-6 inline-flex items-center justify-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <span>Open warranty return</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
