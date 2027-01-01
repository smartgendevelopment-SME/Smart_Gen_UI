'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  FileText,
  Lock,
  Package,
  Shield,
  Wrench,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useGetAuditLogDetailQuery } from '@/services/api/adminScreensApiSlice';

interface AuditLogDetailModalProps {
  entryId: string | null;
  onClose: () => void;
  onSelectEntry: (id: string) => void;
}

function ModalResultBadge({ result }: { result: string }) {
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

function ModuleIcon({ module }: { module: string }) {
  const isAmber = module === 'Security' || module === 'Inventory';
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${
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

export const AuditLogDetailModal: React.FC<AuditLogDetailModalProps> = ({
  entryId,
  onClose,
  onSelectEntry,
}) => {
  const { data: res, isLoading, isFetching } = useGetAuditLogDetailQuery(entryId ?? '', {
    skip: !entryId,
  });
  const detail = res?.data;

  if (!entryId) return null;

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
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F2C30]/35 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Audit entry details"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-[24px] border border-[#DCE6E8] bg-white shadow-[0_24px_60px_rgba(3,53,61,0.22)] sm:max-w-[700px] sm:rounded-[20px]"
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-[#DCE6E8]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF3F4] px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <ModuleIcon module={detail?.module ?? 'Repair'} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-[16px] font-bold text-[#038593] sm:text-[17px]">
                  {detail?.title ?? (isLoading ? 'Loading audit entry…' : 'Audit entry')}
                </h2>
                {detail && <ModalResultBadge result={detail.result} />}
              </div>
              {detail && (
                <>
                  <p className="mt-0.5 text-[12px] text-[#6B7280]">
                    {detail.module} · {detail.branch}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11.5px]">
                    <span className="font-mono font-bold text-[#1F2937]">{detail.code}</span>
                    <button
                      type="button"
                      onClick={handleCopyId}
                      aria-label="Copy entry ID"
                      className="rounded p-0.5 text-[#038593] hover:bg-[#E6F6F7]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-[#6B7280]">
                      {detail.time} · {detail.relative}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#F3F8F8] hover:text-[#038593]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {isLoading || (isFetching && !detail) ? (
            <div className="space-y-3 py-8 text-center text-[13px] text-[#6B7280]">
              Loading live audit record…
            </div>
          ) : !detail ? (
            <div className="py-8 text-center text-[13px] text-[#6B7280]">
              Could not load details for this audit entry.
            </div>
          ) : (
            <>
              {/* Summary grid */}
              <div className="grid grid-cols-1 gap-4 rounded-[16px] border border-[#E6ECEE] bg-[#FBFDFE] p-4 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-medium text-[#6B7280]">Who</p>
                  <div className="mt-1.5 flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11px] font-bold text-[#038593]">
                      {detail.who.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-1.5 text-[13px] font-bold text-[#1F2937]">
                        <span className="truncate">{detail.who.name}</span>
                        <span className="rounded-full bg-[#EEF2F3] px-2 py-0.5 text-[10px] font-semibold text-[#4B5563]">
                          {detail.who.role}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#6B7280]">{detail.who.branch}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#6B7280]">What</p>
                  <p className="mt-1.5 text-[13px] font-medium text-[#1F2937]">{detail.title}</p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#6B7280]">When</p>
                  <p className="mt-1 text-[12.5px] font-semibold text-[#1F2937]">
                    {detail.serverTime}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#6B7280]">Where</p>
                  <p className="mt-1 text-[12.5px] font-medium text-[#1F2937]">{detail.where}</p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#6B7280]">Record</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[12.5px]">
                    <span className="font-medium text-[#1F2937]">
                      {detail.record.label} {detail.record.code}
                    </span>
                    <Link
                      href={detail.record.href}
                      onClick={onClose}
                      className="inline-flex items-center gap-0.5 font-semibold text-[#038593] hover:underline"
                    >
                      Open
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#6B7280]">Reason</p>
                  <p className="mt-1 text-[12.5px] italic text-[#374151]">
                    &ldquo;{detail.reason}&rdquo;
                  </p>
                </div>
              </div>

              {/* What changed */}
              <div>
                <div className="mb-2.5 flex items-center gap-2">
                  <h3 className="text-[13.5px] font-bold text-[#1F2937]">What changed</h3>
                  <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                    {detail.changes.length} changes
                  </span>
                </div>

                <div className="divide-y divide-[#EEF3F4] rounded-[14px] border border-[#E6ECEE] bg-white">
                  {detail.changes.map((ch) => (
                    <div
                      key={ch.field}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[12px]"
                    >
                      <span className="min-w-[140px] font-medium text-[#374151]">{ch.field}</span>
                      <div className="flex flex-1 flex-wrap items-center gap-1.5">
                        {ch.hidden ? (
                          <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#6B7280]">
                            <Lock className="h-3 w-3" />
                            Hidden for security
                          </span>
                        ) : (
                          <>
                            <span className="rounded-[6px] bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#6B7280]">
                              {ch.before ?? '—'}
                            </span>
                            <ArrowRight className="h-3 w-3 text-[#9CA3AF]" />
                            <span className="rounded-[6px] bg-[#E6F6F7] px-2 py-0.5 text-[11px] font-semibold text-[#038593]">
                              {ch.after ?? '—'}
                            </span>
                          </>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-[#038593]">{ch.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF3F4] bg-[#FBFDFE] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2 text-[12px] text-[#6B7280]">
            <button
              type="button"
              disabled={!detail?.prevId}
              onClick={() => detail?.prevId && onSelectEntry(detail.prevId)}
              className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-[#DCE6E8] bg-white text-[#4B5563] hover:text-[#038593] disabled:opacity-40"
              aria-label="Previous entry"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="font-medium">
              {detail ? `${detail.position} of ${detail.total}` : '—'}
            </span>
            <button
              type="button"
              disabled={!detail?.nextId}
              onClick={() => detail?.nextId && onSelectEntry(detail.nextId)}
              className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-[#DCE6E8] bg-white text-[#4B5563] hover:text-[#038593] disabled:opacity-40"
              aria-label="Next entry"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleCopyId}
              className="ml-2 hidden font-semibold text-[#038593] hover:underline sm:inline"
            >
              Copy entry id
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-[36px] items-center gap-1.5 rounded-[10px] border border-[#DCE6E8] bg-white px-3.5 text-[12.5px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
            >
              <Download className="h-3.5 w-3.5" />
              Export entry
            </button>
            <Link
              href={`/admin/audit-log/${encodeURIComponent(entryId)}`}
              onClick={onClose}
              className="inline-flex h-[36px] items-center gap-1.5 rounded-[10px] bg-[#038593] px-4 text-[12.5px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
            >
              Open record
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
