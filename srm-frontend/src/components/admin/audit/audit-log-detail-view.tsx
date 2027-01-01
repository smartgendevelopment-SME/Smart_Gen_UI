'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  FileText,
  GitBranch,
  Lock,
  Network,
  Package,
  Shield,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import { useSelectedBranch } from '@/hooks/useSelectedBranch';
import { useGetAuditLogDetailQuery } from '@/services/api/adminScreensApiSlice';

function DetailResultBadge({ result }: { result: string }) {
  if (result === 'Success') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
        <Check className="h-3 w-3" strokeWidth={2.5} />
        Success
      </span>
    );
  }
  if (result === 'Pending') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
        <Clock className="h-3 w-3" />
        Pending
      </span>
    );
  }
  if (result === 'Security') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
        <Shield className="h-3 w-3" />
        Security
      </span>
    );
  }
  if (result === 'Declined') {
    return (
      <span className="inline-flex rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5563]">
        Declined
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2.5 py-0.5 text-[11px] font-semibold text-[#DC2626]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
      Failed
    </span>
  );
}

function DetailModuleIcon({ module }: { module: string }) {
  const isAmber = module === 'Security' || module === 'Inventory';
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] ${
        isAmber ? 'bg-[#FDF1E0] text-[#B45309]' : 'bg-[#E6F6F7] text-[#038593]'
      }`}
    >
      {module === 'Repair' ? (
        <Wrench className="h-5 w-5" />
      ) : module === 'Security' ? (
        <Shield className="h-5 w-5" />
      ) : module === 'Inventory' ? (
        <Package className="h-5 w-5" />
      ) : (
        <FileText className="h-5 w-5" />
      )}
    </span>
  );
}

export const AuditLogDetailView: React.FC<{ id: string }> = ({ id }) => {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useSelectedBranch();
  const [selectedDepartment, setSelectedDepartment] = useState('All departments');
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [headerSearch, setHeaderSearch] = useState('');
  const [techOpen, setTechOpen] = useState(false);

  const { data: res, isLoading, isError } = useGetAuditLogDetailQuery(id);
  const detail = res?.data;

  const handleCopyId = () => {
    if (!detail) return;
    navigator.clipboard?.writeText(detail.code);
    toast.success(`Copied ${detail.code}`);
  };

  const handleExport = () => {
    if (!detail) return;
    const blob = new Blob([JSON.stringify(detail, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${detail.code.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${detail.code}.json`);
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
          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
            {/* Back + Prev/Next */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/admin/audit-log"
                className="inline-flex w-fit items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Back to audit log</span>
              </Link>

              {detail && (
                <div className="flex items-center gap-2 text-[12px]">
                  <button
                    type="button"
                    disabled={!detail.prevId}
                    onClick={() => detail.prevId && router.push(`/admin/audit-log/${encodeURIComponent(detail.prevId)}`)}
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] bg-white text-[#4B5563] hover:text-[#038593] disabled:opacity-40"
                    aria-label="Previous entry"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-medium text-[#6B7280]">
                    {detail.position} of {detail.total}
                  </span>
                  <button
                    type="button"
                    disabled={!detail.nextId}
                    onClick={() => detail.nextId && router.push(`/admin/audit-log/${encodeURIComponent(detail.nextId)}`)}
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] bg-white text-[#4B5563] hover:text-[#038593] disabled:opacity-40"
                    aria-label="Next entry"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleExport}
                    className="ml-1 inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#DCE6E8] bg-white px-3 font-semibold text-[#038593] hover:bg-[#F3FAFA]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export
                  </button>
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="rounded-[20px] border border-[#E4ECEE] bg-white p-10 text-center text-[13px] text-[#6B7280]">
                Loading audit entry details…
              </div>
            ) : isError || !detail ? (
              <div className="rounded-[20px] border border-[#E4ECEE] bg-white p-10 text-center">
                <p className="text-[15px] font-bold text-[#1F2937]">Audit entry not found</p>
                <p className="mt-1 text-[13px] text-[#6B7280]">
                  It may have been removed or belongs to a different tenant.
                </p>
                <Link
                  href="/admin/audit-log"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-[10px] bg-[#038593] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#02717D]"
                >
                  Back to Audit log
                </Link>
              </div>
            ) : (
              <>
                {/* Header Card */}
                <section className="flex flex-col justify-between gap-4 rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:flex-row sm:items-center sm:p-6">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <DetailModuleIcon module={detail.module} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-[18px] font-bold leading-snug text-[#038593] sm:text-[20px]">
                          {detail.title}
                        </h1>
                        <DetailResultBadge result={detail.result} />
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-[#6B7280]">
                        {detail.module} · {detail.branch}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <div className="flex items-center gap-2 sm:justify-end">
                      <span className="font-mono text-[13.5px] font-bold text-[#038593]">
                        {detail.code}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyId}
                        aria-label="Copy entry ID"
                        className="rounded-[7px] border border-[#E4ECEE] bg-[#F3FAFA] p-1.5 text-[#038593] hover:bg-[#E6F6F7]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 text-[11.5px] font-medium text-[#374151]">
                      {detail.time} · {detail.relative}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">Server time: {detail.serverTime}</p>
                  </div>
                </section>

                {/* What changed table */}
                <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
                  <h2 className="text-[15px] font-bold text-[#1F2937]">What changed</h2>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-[12.5px]">
                      <thead>
                        <tr className="border-b border-[#EEF3F4] text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
                          <th className="py-2.5 pr-4">Field</th>
                          <th className="py-2.5 pr-4">Before</th>
                          <th className="py-2.5 pr-4">After</th>
                          <th className="py-2.5 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF3F4]">
                        {detail.changes.map((ch) => (
                          <tr key={ch.field}>
                            <td className="py-3 pr-4 font-medium text-[#374151]">{ch.field}</td>
                            <td className="py-3 pr-4">
                              {ch.hidden ? (
                                <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#F3F4F6] px-2.5 py-0.5 text-[11.5px] font-medium text-[#6B7280]">
                                  <Lock className="h-3 w-3" />
                                  Hidden for security
                                </span>
                              ) : (
                                <span className="inline-flex rounded-[6px] bg-[#F3F4F6] px-2.5 py-0.5 text-[11.5px] font-medium text-[#6B7280]">
                                  {ch.before ?? '—'}
                                </span>
                              )}
                            </td>
                            <td className="py-3 pr-4">
                              {ch.hidden ? (
                                <span className="text-[#9CA3AF]">—</span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5">
                                  <ArrowRight className="h-3 w-3 text-[#9CA3AF]" />
                                  <span className="rounded-[6px] bg-[#E6F6F7] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#038593]">
                                    {ch.after ?? '—'}
                                  </span>
                                </span>
                              )}
                            </td>
                            <td className="py-3 text-right">
                              <span className="inline-flex rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5563]">
                                {ch.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Record details grid */}
                <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[15px] font-bold text-[#1F2937]">
                      {detail.record.label} details
                    </h2>
                    <Link
                      href={detail.record.href}
                      className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                    >
                      Open {detail.record.code}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {detail.details.map((item) => (
                      <div key={item.label}>
                        <p className="text-[11px] font-medium text-[#6B7280]">{item.label}</p>
                        <p
                          className={`mt-1 text-[13.5px] font-semibold text-[#1F2937] ${
                            item.mono ? 'font-mono text-[#038593]' : ''
                          }`}
                        >
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Summary + Around this event */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-5 sm:p-6">
                    <h2 className="text-[15px] font-bold text-[#1F2937]">Summary</h2>
                    <div className="mt-4 space-y-4 text-[12.5px]">
                      <div>
                        <p className="text-[11px] font-medium text-[#6B7280]">Who</p>
                        <div className="mt-1.5 flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11px] font-bold text-[#038593]">
                            {detail.who.initials}
                          </span>
                          <div>
                            <p className="flex items-center gap-1.5 font-bold text-[#1F2937]">
                              <span>{detail.who.name}</span>
                              <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10px] font-semibold text-[#038593]">
                                {detail.who.role}
                              </span>
                            </p>
                            <p className="text-[11px] text-[#6B7280]">{detail.who.branch}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-[#F0F4F5] pt-3">
                        <span className="text-[#6B7280]">When</span>
                        <span className="font-semibold text-[#1F2937]">{detail.time}</span>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-[#F0F4F5] pt-3">
                        <span className="text-[#6B7280]">Where</span>
                        <span className="text-right font-medium text-[#1F2937]">{detail.where}</span>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-[#F0F4F5] pt-3">
                        <span className="text-[#6B7280]">Record</span>
                        <Link
                          href={detail.record.href}
                          className="inline-flex items-center gap-1 font-semibold text-[#038593] hover:underline"
                        >
                          {detail.record.code}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>

                      <div className="border-t border-[#F0F4F5] pt-3">
                        <p className="text-[11px] font-medium text-[#6B7280]">Reason</p>
                        <p className="mt-1 italic text-[#374151]">&ldquo;{detail.reason}&rdquo;</p>
                      </div>
                    </div>
                  </section>

                  <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-7 sm:p-6">
                    <div className="flex items-center gap-2">
                      <GitBranch className="h-4 w-4 text-[#038593]" />
                      <h2 className="text-[15px] font-bold text-[#1F2937]">Around this event</h2>
                      <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                        {detail.related.length}
                      </span>
                    </div>

                    {detail.related.length === 0 ? (
                      <p className="mt-4 text-[12.5px] text-[#6B7280]">
                        No related events recorded on this item yet.
                      </p>
                    ) : (
                      <ol className="mt-4 space-y-2 border-l-2 border-[#E6F6F7] pl-4">
                        {detail.related.map((rel) => (
                          <li key={rel.id} className="relative">
                            <span
                              className={`absolute -left-[22px] top-3 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                                rel.isCurrent ? 'bg-[#038593]' : 'bg-[#89D0D6]'
                              }`}
                            />
                            <Link
                              href={`/admin/audit-log/${encodeURIComponent(rel.id)}`}
                              className={`block rounded-[12px] px-3.5 py-2.5 transition-colors ${
                                rel.isCurrent
                                  ? 'bg-[#EAF7F8] border border-[#BCE4E8]'
                                  : 'hover:bg-[#F8FCFC]'
                              }`}
                            >
                              <p className="text-[13px] font-semibold text-[#038593]">{rel.title}</p>
                              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#6B7280]">
                                <span>{rel.time}</span>
                                {rel.isCurrent && (
                                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#038593]">
                                    This entry
                                  </span>
                                )}
                              </div>
                            </Link>
                          </li>
                        ))}
                      </ol>
                    )}

                    <Link
                      href="/admin/audit-log"
                      className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                    >
                      <span>View all history in Audit log</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </section>
                </div>

                {/* Collapsible Technical details */}
                <section className="rounded-[20px] border border-[#E4ECEE] bg-white shadow-[0_2px_10px_rgba(3,133,147,0.03)]">
                  <button
                    type="button"
                    onClick={() => setTechOpen((p) => !p)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left sm:px-6"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E6F6F7] text-[#038593]">
                        <Network className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[13.5px] font-bold text-[#1F2937]">Technical details</p>
                        <p className="text-[11.5px] text-[#6B7280]">Session, network and request</p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-[#6B7280] transition-transform ${
                        techOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {techOpen && (
                    <div className="grid grid-cols-1 gap-4 border-t border-[#EEF3F4] px-5 py-4 text-[12px] sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
                      <div>
                        <p className="text-[11px] text-[#6B7280]">Raw Record ID</p>
                        <p className="mt-0.5 break-all font-mono font-medium text-[#1F2937]">
                          {detail.technical.rawId}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#6B7280]">Event Type</p>
                        <p className="mt-0.5 font-mono font-medium text-[#1F2937]">
                          {detail.technical.eventType}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#6B7280]">IP Address</p>
                        <p className="mt-0.5 font-mono font-medium text-[#1F2937]">
                          {detail.technical.ip}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#6B7280]">Source</p>
                        <p className="mt-0.5 font-medium text-[#1F2937]">{detail.technical.source}</p>
                      </div>
                      <div className="sm:col-span-2">
                        <p className="text-[11px] text-[#6B7280]">User Agent</p>
                        <p className="mt-0.5 break-all font-mono text-[11px] text-[#374151]">
                          {detail.technical.userAgent}
                        </p>
                      </div>
                    </div>
                  )}
                </section>

                {/* Immutable footer banner */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-[#EBF1F2] px-4 py-3 text-[12px] text-[#4B5563]">
                  <span className="inline-flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    Audit entries are recorded by the system and can&apos;t be edited or deleted.
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5563]">
                    Retention: 12 months
                  </span>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
