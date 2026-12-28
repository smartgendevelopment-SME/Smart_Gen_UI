'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Globe,
  Info,
  Lock,
  Package,
  RefreshCw,
  Settings,
  Shield,
  SlidersHorizontal,
  Smartphone,
  Table2,
  Truck,
  UserPlus,
  Wrench,
  X,
} from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import {
  AUDIT_CATEGORIES,
  EVENTS_SPARKLINE,
  type AuditCategory,
  type AuditLogEntry,
  type AuditResult,
} from './audit-log-data';
import { useGetAuditLogScreenQuery } from '@/services/api/adminScreensApiSlice';
import { toast } from 'sonner';

function EventIcon({ icon }: { icon: AuditLogEntry['icon'] }) {
  const isAmber = icon === 'transfer' || icon === 'security' || icon === 'stock';
  const isSlate = icon === 'user' || icon === 'export';
  const cls = isAmber
    ? 'bg-[#FDF1E0] text-[#B45309]'
    : isSlate
      ? 'bg-[#EEF2F3] text-[#4B5563]'
      : 'bg-[#E6F6F7] text-[#038593]';

  return (
    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${cls}`}>
      {icon === 'repair' && <Wrench className="h-4 w-4" />}
      {icon === 'credit' && <FileText className="h-4 w-4" />}
      {icon === 'transfer' && <Truck className="h-4 w-4" />}
      {icon === 'security' && <Shield className="h-4 w-4" />}
      {icon === 'user' && <UserPlus className="h-4 w-4" />}
      {icon === 'stock' && <Package className="h-4 w-4" />}
      {icon === 'export' && <Settings className="h-4 w-4" />}
    </span>
  );
}

function ResultBadge({ result }: { result: AuditResult }) {
  if (result === 'Success') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#038593]">
        <Check className="h-3 w-3" strokeWidth={2.6} />
        Success
      </span>
    );
  }
  if (result === 'Pending') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
        <Clock className="h-3 w-3" />
        Pending
      </span>
    );
  }
  if (result === 'Security') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
        <Shield className="h-3 w-3" />
        Security
      </span>
    );
  }
  if (result === 'Declined') {
    return (
      <span className="inline-flex rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4B5563]">
        Declined
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#DC2626]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
      Failed
    </span>
  );
}

export const AuditLogDashboard: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState('All branches');
  const [selectedDepartment, setSelectedDepartment] = useState('All departments');
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [headerSearch, setHeaderSearch] = useState('');

  const [category, setCategory] = useState<AuditCategory>('All activity');
  const [resultFilter, setResultFilter] = useState<'All' | AuditResult>('All');
  const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');
  const [selectedIds, setSelectedIds] = useState<string[]>(['al-3']);
  const [showJobFilterChip, setShowJobFilterChip] = useState(true);
  const [showNewBanner, setShowNewBanner] = useState(true);
  const [rowsPerPage, setRowsPerPage] = useState<25 | 50 | 100>(50);

  const { data: auditRes } = useGetAuditLogScreenQuery();
  const auditData = auditRes?.data;

  const liveEntries: AuditLogEntry[] = useMemo(() => {
    return (auditData?.entries ?? []).map((e) => {
      const icon: AuditLogEntry['icon'] =
        e.module === 'Security'
          ? 'security'
          : e.module === 'Users'
            ? 'user'
            : e.module === 'Repair'
              ? 'repair'
              : 'export';
      const category: AuditCategory =
        e.module === 'Security'
          ? 'Security events'
          : e.module === 'Users'
            ? 'Approvals'
            : 'All activity';
      const userInitials =
        e.user
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase() || '')
          .join('') || 'AD';
      return {
        id: e.id,
        icon,
        category,
        timeLabel: e.time,
        relativeTime: e.relative,
        title: e.event,
        subtitle: `${e.module} · ${e.branch}`,
        userInitials,
        userName: e.user,
        userRole: e.role,
        recordCode: e.record === '—' ? undefined : e.record,
        result: e.result,
        source: e.source === 'Mobile app' ? 'Mobile app' : 'Web',
      };
    });
  }, [auditData]);

  const filteredEntries = useMemo(() => {
    const q = headerSearch.trim().toLowerCase();
    return liveEntries.filter((entry) => {
      if (category !== 'All activity' && entry.category !== category) return false;
      if (resultFilter !== 'All' && entry.result !== resultFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.userName.toLowerCase().includes(q) ||
        entry.recordCode?.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q)
      );
    });
  }, [liveEntries, category, resultFilter, headerSearch]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredEntries.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredEntries.map((e) => e.id));
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FBFC]">
      <OverviewSidebar
        activeNavId="audit"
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
          title="Audit log"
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

        <main className="flex-1 px-4 pb-12 pt-3 sm:px-6 lg:px-7">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
            {/* Back Link */}
            <Link
              href="/admin/dashboard"
              className="inline-flex w-fit items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </Link>

            {/* Action Toolbar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toast.success('Audit log export queued')}
                  className="inline-flex h-[40px] items-center justify-center gap-2 rounded-[10px] bg-[#038593] px-4 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
                >
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </button>
                <button
                  type="button"
                  onClick={() => toast.success('Audit log refreshed')}
                  className="inline-flex h-[40px] items-center justify-center gap-2 rounded-[10px] border border-[#DDE7E9] bg-white px-4 text-[13px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="inline-flex w-fit items-center gap-1 rounded-[10px] border border-[#E6ECEE] bg-white p-1">
                {(
                  [
                    { key: '7d', label: '7 days' },
                    { key: '30d', label: '30 days' },
                    { key: '90d', label: '90 days' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setDateRange(opt.key)}
                    className={`rounded-[7px] px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                      dateRange === opt.key
                        ? 'bg-[#E6F6F7] text-[#038593]'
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
              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <p className="text-[12px] font-medium text-[#6B7280]">Events in this range</p>
                <div className="mt-2 flex items-end justify-between gap-2">
                  <p className="text-[24px] font-bold text-[#038593] sm:text-[26px]">{auditData?.stats.totalEvents ?? filteredEntries.length}</p>
                  <div className="h-[28px] w-[72px] shrink-0" aria-hidden="true">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={EVENTS_SPARKLINE}>
                        <Line type="monotone" dataKey="v" stroke="#0297A5" strokeWidth={2} dot={false} isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <p className="text-[12px] font-medium text-[#6B7280]">Approvals</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-[24px] font-bold text-[#038593] sm:text-[26px]">{auditData?.stats.approvals ?? 0}</p>
                  <span className="rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                    5 pending
                  </span>
                </div>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <p className="text-[12px] font-medium text-[#6B7280]">Security events</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-[24px] font-bold text-[#038593] sm:text-[26px]">{auditData?.stats.securityEvents ?? 0}</p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                    <Shield className="h-3 w-3" />
                    Review
                  </span>
                </div>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <p className="text-[12px] font-medium text-[#6B7280]">Exports</p>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <p className="text-[24px] font-bold text-[#038593] sm:text-[26px]">4</p>
                  <span className="text-[11px] text-[#6B7280]">This range</span>
                </div>
              </div>
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {AUDIT_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                      active
                        ? 'border-[#0297A5] bg-[#E8F6F7] text-[#038593]'
                        : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" strokeWidth={2.6} />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>

            {/* Secondary Filter Bar */}
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <button
                type="button"
                className="inline-flex h-[34px] items-center gap-1.5 rounded-[9px] border border-[#DCE6E8] bg-white px-3 font-semibold text-[#038593] sm:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
              </button>

              <span className="inline-flex h-[34px] items-center gap-1 rounded-[9px] border border-[#DCE6E8] bg-white px-3 text-[#4B5563]">
                <strong className="text-[#038593]">Date range:</strong> Last 7 days
              </span>

              <select
                value={resultFilter}
                onChange={(e) => setResultFilter(e.target.value as 'All' | AuditResult)}
                aria-label="Filter by result"
                className="h-[34px] rounded-[9px] border border-[#DCE6E8] bg-white px-3 font-semibold text-[#038593] focus:outline-none"
              >
                <option value="All">Result: All</option>
                <option value="Success">Success</option>
                <option value="Pending">Pending</option>
                <option value="Security">Security</option>
                <option value="Declined">Declined</option>
                <option value="Failed">Failed</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setCategory('All activity');
                  setResultFilter('All');
                  setHeaderSearch('');
                  setShowJobFilterChip(false);
                }}
                className="ml-1 font-semibold text-[#038593] hover:underline"
              >
                Clear filters
              </button>
            </div>

            {showJobFilterChip && (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#EEF2F3] px-3 py-1 text-[11.5px] font-medium text-[#4B5563]">
                Filtered from Job detail
                <button
                  type="button"
                  onClick={() => setShowJobFilterChip(false)}
                  aria-label="Remove job filter"
                  className="hover:text-[#038593]"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {/* Sort + Count + Table/Timeline Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-[34px] items-center gap-1.5 rounded-[9px] border border-[#DCE6E8] bg-white px-3 text-[12px] font-semibold text-[#038593]">
                  <ArrowDown className="h-3.5 w-3.5" />
                  Newest first
                </span>
                <span className="text-[12.5px] text-[#6B7280]">1,284 entries</span>
              </div>

              <div className="hidden items-center rounded-[10px] border border-[#DCE6E8] bg-white p-0.5 sm:inline-flex">
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1 text-[12px] font-semibold ${
                    viewMode === 'table' ? 'bg-[#E6F6F7] text-[#038593]' : 'text-[#4B5563]'
                  }`}
                >
                  <Table2 className="h-3.5 w-3.5" />
                  Table
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('timeline')}
                  className={`inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1 text-[12px] font-semibold ${
                    viewMode === 'timeline' ? 'bg-[#E6F6F7] text-[#038593]' : 'text-[#4B5563]'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  Timeline
                </button>
              </div>
            </div>

            {/* New Entries + Export Selected Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              {showNewBanner ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowNewBanner(false);
                    toast.success('Loaded latest audit entries');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6F7] px-3.5 py-1.5 text-[12px] font-semibold text-[#038593] hover:bg-[#D5EEF0]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#02A9B7]" />
                  New entries · tap to show
                </button>
              ) : (
                <span />
              )}

              {selectedIds.length > 0 && (
                <div className="inline-flex items-center gap-2 rounded-full bg-[#E6F6F7] py-1 pl-3 pr-1.5 text-[12px]">
                  <span className="font-semibold text-[#038593]">
                    {selectedIds.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => toast.success(`Exporting ${selectedIds.length} entries`)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#038593] px-3 py-1 text-[11.5px] font-semibold text-white hover:bg-[#02717D]"
                  >
                    <Download className="h-3 w-3" />
                    Export selected
                  </button>
                </div>
              )}
            </div>

            {/* Activity Table / Cards Card */}
            <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF3F4] pb-3.5">
                <div>
                  <h2 className="text-[15px] font-bold text-[#038593]">Activity</h2>
                  <p className="text-[11.5px] text-[#6B7280]">
                    1,284 entries · times shown in Asia/Colombo
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6B7280]">
                  <Lock className="h-3.5 w-3.5" />
                  Read-only record
                </span>
              </div>

              {/* Desktop Table */}
              {viewMode === 'table' ? (
                <div className="mt-2 hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-[#EEF3F4] text-[11px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
                        <th className="w-9 py-2.5">
                          <input
                            type="checkbox"
                            checked={selectedIds.length === filteredEntries.length && filteredEntries.length > 0}
                            onChange={toggleSelectAll}
                            aria-label="Select all entries"
                            className="h-4 w-4 rounded border-[#CFE0E2] accent-[#038593]"
                          />
                        </th>
                        <th className="py-2.5 pr-3">Time ↓</th>
                        <th className="py-2.5 pr-3">Event ↑</th>
                        <th className="py-2.5 pr-3">User</th>
                        <th className="py-2.5 pr-3">Record</th>
                        <th className="py-2.5 pr-3">Result</th>
                        <th className="py-2.5 pr-3">Source</th>
                        <th className="w-6 py-2.5" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3F4]">
                      {filteredEntries.map((entry) => {
                        const checked = selectedIds.includes(entry.id);
                        return (
                          <tr
                            key={entry.id}
                            className={checked ? 'bg-[#EAF7F8]/70' : 'hover:bg-[#F8FCFC]'}
                          >
                            <td className="py-3">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSelect(entry.id)}
                                aria-label={`Select ${entry.title}`}
                                className="h-4 w-4 rounded border-[#CFE0E2] accent-[#038593]"
                              />
                            </td>
                            <td className="py-3 pr-3 whitespace-nowrap">
                              <p className="font-semibold text-[#038593]">{entry.time}</p>
                              <p className="text-[11px] text-[#6B7280]">{entry.relativeTime}</p>
                            </td>
                            <td className="py-3 pr-3">
                              <div className="flex items-center gap-3">
                                <EventIcon icon={entry.icon} />
                                <div>
                                  <p className="font-bold text-[#038593]">{entry.title}</p>
                                  <p className="text-[11px] text-[#6B7280]">{entry.subtitle}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 pr-3">
                              <div className="flex items-center gap-2">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[10px] font-bold text-[#038593]">
                                  {entry.userInitials}
                                </span>
                                <div>
                                  <p className="font-semibold text-[#038593]">{entry.userName}</p>
                                  <span className="inline-flex rounded-full bg-[#EEF2F3] px-1.5 py-0.5 text-[9.5px] font-medium text-[#4B5563]">
                                    {entry.userRole}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 pr-3">
                              {entry.recordCode ? (
                                <span className="font-semibold text-[#038593] underline">
                                  {entry.recordCode}
                                </span>
                              ) : (
                                <span className="text-[#9CA3AF]">—</span>
                              )}
                            </td>
                            <td className="py-3 pr-3">
                              <ResultBadge result={entry.result} />
                            </td>
                            <td className="py-3 pr-3">
                              <span className="inline-flex items-center gap-1.5 text-[12px] text-[#4B5563]">
                                {entry.source === 'Web' ? (
                                  <Globe className="h-3.5 w-3.5" />
                                ) : (
                                  <Smartphone className="h-3.5 w-3.5" />
                                )}
                                {entry.source}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <ol className="mt-4 hidden space-y-3 border-l-2 border-[#E6F6F7] pl-5 md:block">
                  {filteredEntries.map((entry) => (
                    <li key={entry.id} className="relative flex items-center justify-between rounded-[14px] border border-[#EEF3F4] p-3.5">
                      <span className="absolute -left-[27px] h-3 w-3 rounded-full bg-[#02A9B7] ring-4 ring-white" />
                      <div className="flex items-center gap-3">
                        <EventIcon icon={entry.icon} />
                        <div>
                          <p className="text-[13px] font-bold text-[#038593]">{entry.title}</p>
                          <p className="text-[11px] text-[#6B7280]">
                            {entry.userName} · {entry.subtitle} · {entry.time}
                          </p>
                        </div>
                      </div>
                      <ResultBadge result={entry.result} />
                    </li>
                  ))}
                </ol>
              )}

              {/* Mobile Cards */}
              <ul className="mt-4 space-y-2.5 md:hidden">
                {filteredEntries.map((entry) => (
                  <li key={entry.id} className="rounded-[16px] border border-[#EEF3F4] p-3.5">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex min-w-0 items-start gap-3">
                        <EventIcon icon={entry.icon} />
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold leading-snug text-[#038593]">
                            {entry.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#6B7280]">{entry.subtitle}</p>
                          <p className="mt-1 text-[11px] text-[#6B7280]">
                            <span className="font-semibold text-[#038593]">{entry.userName}</span> · {entry.time}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <ResultBadge result={entry.result} />
                        <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Pagination Footer */}
              <div className="mt-4 flex flex-col gap-3 border-t border-[#EEF3F4] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] text-[#6B7280]">
                  Showing 1 to {rowsPerPage} of 1,284
                </p>

                <div className="flex items-center gap-1.5">
                  <button type="button" className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#DCE6E8] px-2.5 text-[12px] font-medium text-[#4B5563]">
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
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
                    26
                  </button>
                  <button type="button" className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#DCE6E8] px-2.5 text-[12px] font-semibold text-[#038593]">
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="hidden items-center gap-2 text-[12px] text-[#6B7280] lg:flex">
                  <span>Rows per page</span>
                  <div className="inline-flex rounded-[8px] border border-[#DCE6E8] bg-white p-0.5">
                    {([25, 50, 100] as const).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRowsPerPage(n)}
                        className={`rounded-[6px] px-2 py-0.5 text-[11.5px] font-semibold ${
                          rowsPerPage === n ? 'bg-[#E6F6F7] text-[#038593]' : 'text-[#4B5563]'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Footer Info Pill */}
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#E8EFF0] px-3.5 py-2 text-[12px] text-[#5C6668]">
              <Info className="h-3.5 w-3.5 text-[#4B5563]" />
              <span>Showing the last 12 months.</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
