'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Check,
  ChevronRight,
  Coins,
  Copy,
  Eye,
  Info,
  Link2,
  PenTool,
  Plus,
  Printer,
  Smartphone,
  Tag,
  User,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  formatLkrCompact,
  formatPromisedLabel,
  type NewJobDraft,
  type TechnicianOption,
} from './new-job-types';
import { useDeleteIntakeJobMutation } from '@/services/api/repairIntakeApiSlice';

interface StepCreatedProps {
  draft: NewJobDraft;
  technicians: TechnicianOption[];
  jobId: string;
  onCreateAnother: () => void;
}

/** Deterministic minimal QR-like SVG visual matching the SmartGen teal brand style. */
function JobQrSvg({ seed }: { seed: string }) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const cells: React.ReactElement[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const isFinder = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
      const bit = ((hash >>> ((r * 9 + c) % 28)) & 1) === 1;
      if (isFinder || bit) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={8 + c * 9.5}
            y={8 + r * 9.5}
            width={8}
            height={8}
            rx={1.5}
            fill="#038593"
          />,
        );
      }
    }
  }
  return (
    <svg viewBox="0 0 100 100" className="mx-auto h-[132px] w-[132px]" aria-label="Job QR code">
      <rect width="100" height="100" rx="10" fill="#FCFDFE" />
      {cells}
    </svg>
  );
}

export const StepCreated: React.FC<StepCreatedProps> = ({
  draft,
  technicians,
  jobId,
  onCreateAnother,
}) => {
  const [slipModalOpen, setSlipModalOpen] = useState(false);
  const [deleteJobApi, { isLoading: isDeleting }] = useDeleteIntakeJobMutation();

  const tech = technicians.find((t) => t.id === draft.technicianId);

  const handleDeleteJob = async () => {
    try {
      await deleteJobApi(jobId).unwrap();
      toast.success(`Deleted repair job ${jobId}`);
      onCreateAnother();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || `Failed to delete ${jobId}`);
    }
  };
  const isSigned = Boolean(draft.signatureDataUrl || draft.typedSignature.trim());
  const jobUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/admin/repairs?job=${encodeURIComponent(jobId)}`
      : `https://app.smartgen.lk/admin/repairs?job=${encodeURIComponent(jobId)}`;

  const handleCopyId = () => {
    navigator.clipboard?.writeText(jobId).catch(() => undefined);
    toast.success(`Copied ${jobId}`);
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(jobUrl).catch(() => undefined);
    toast.success('Job tracking link copied');
  };

  // Keyboard shortcuts matching badges on buttons: P, N
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setSlipModalOpen(true);
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        onCreateAnother();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCreateAnother]);

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col items-center py-4 sm:py-6">
      {/* Celebratory Check Circle with Sunburst Accents */}
      <div className="relative flex h-[142px] w-[142px] items-center justify-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 142 142"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Teal ring glow */}
          <circle cx="71" cy="71" r="46" fill="#E6F1F2" />
          {/* Orange & teal radiating rays */}
          <rect x="69.5" y="6" width="3" height="11" rx="1.5" fill="#F5921E" />
          <rect x="69.5" y="125" width="3" height="11" rx="1.5" fill="#F5921E" />
          <rect x="6" y="69.5" width="11" height="3" rx="1.5" fill="#F5921E" />
          <rect x="125" y="69.5" width="11" height="3" rx="1.5" fill="#F5921E" />
          <circle cx="34" cy="24" r="3" fill="#F5921E" />
          <circle cx="108" cy="24" r="3" fill="#02A9B7" />
          <circle cx="24" cy="108" r="3" fill="#02A9B7" />
          <circle cx="116" cy="104" r="3" fill="#F5921E" />
          <circle cx="71" cy="71" r="31" fill="#038593" />
        </svg>
        <Check className="relative z-10 h-9 w-9 text-white" strokeWidth={3} />
      </div>

      <h1 className="mt-2 text-center text-[24px] font-bold text-[#038593] sm:text-[26px]">
        Job created
      </h1>
      <p className="mt-1.5 max-w-[380px] text-center text-[13.5px] leading-[20px] text-[#656062]">
        The job is saved with status Received. Print the slip for the customer and tag the device.
      </p>

      {/* JOB ID */}
      <p className="mt-5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#6B7280]">
        Job ID
      </p>
      <div className="mt-1 flex items-center gap-2.5">
        <span className="text-[28px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[32px]">
          {jobId}
        </span>
        <button
          type="button"
          onClick={handleCopyId}
          aria-label="Copy job ID"
          className="flex h-8 w-8 items-center justify-center rounded-[9px] border border-[#DCE6E8] bg-white text-[#038593] hover:bg-[#E6F6F7]"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>

      {/* Status Pills */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-3 py-1 text-[11.5px] font-semibold text-[#038593]">
          <Check className="h-3 w-3" strokeWidth={2.6} />
          Received
        </span>
        {draft.priority === 'Urgent' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF1E0] px-3 py-1 text-[11.5px] font-semibold text-[#B45309]">
            <Zap className="h-3 w-3" />
            Urgent
          </span>
        )}
        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-semibold ${
            isSigned ? 'bg-[#E6F6F7] text-[#038593]' : 'bg-[#FDF1E0] text-[#B45309]'
          }`}
        >
          <PenTool className="h-3 w-3" />
          {isSigned ? 'Signed intake' : 'Unsigned intake'}
        </span>
      </div>

      {/* Contextual Notice Banners */}
      <div className="mt-5 w-full space-y-2.5">
        {!isSigned && (
          <div className="flex items-center gap-2.5 rounded-[12px] bg-[#FEF4E6] px-4 py-2.5 text-[12.5px] text-[#9A5B13]">
            <PenTool className="h-4 w-4 shrink-0" />
            <span>No signature yet. The customer signs at collection.</span>
          </div>
        )}

        {draft.advancePayment > 0 && (
          <div className="flex items-center gap-2.5 rounded-[12px] bg-[#E8F4F5] px-4 py-2.5 text-[12.5px] text-[#374151]">
            <Info className="h-4 w-4 shrink-0 text-[#038593]" />
            <span>
              Advance of {formatLkrCompact(draft.advancePayment)} recorded as a payment ({draft.paymentMethod}).
            </span>
          </div>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="mt-5 grid w-full grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Summary + Next Steps */}
        <div className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_4px_18px_rgba(3,133,147,0.05)] lg:col-span-8">
          <ul className="divide-y divide-[#F0F4F5] text-[13px]">
            <li className="flex items-center gap-3 pb-3">
              <User className="h-4 w-4 shrink-0 text-[#038593]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-[#6B7280]">
                  Customer
                </p>
                <p className="font-semibold text-[#1F2937]">
                  {draft.customer?.name} · {draft.customer?.maskedPhone}
                </p>
              </div>
            </li>
            <li className="flex items-center gap-3 py-3">
              <Smartphone className="h-4 w-4 shrink-0 text-[#038593]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-[#6B7280]">
                  Device
                </p>
                <p className="font-semibold text-[#1F2937]">
                  {draft.brand} {draft.model}
                  {draft.imei ? ` · IMEI ...${draft.imei.replace(/\D/g, '').slice(-6)}` : ''}
                </p>
              </div>
            </li>
            <li className="flex items-center gap-3 py-3">
              <UserCheck className="h-4 w-4 shrink-0 text-[#038593]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-[#6B7280]">
                  Technician
                </p>
                <p className="font-semibold text-[#1F2937]">
                  {tech ? tech.name : 'Unassigned'}
                </p>
              </div>
            </li>
            <li className="flex items-center gap-3 py-3">
              <Calendar className="h-4 w-4 shrink-0 text-[#038593]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-[#6B7280]">
                  Promised
                </p>
                <p className="font-semibold text-[#1F2937]">
                  {formatPromisedLabel(draft.promisedDate, draft.promisedTime)}
                </p>
              </div>
            </li>
            <li className="flex items-center gap-3 pt-3">
              <Coins className="h-4 w-4 shrink-0 text-[#038593]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-[#6B7280]">
                  Quote and advance
                </p>
                <p className="font-semibold text-[#1F2937]">
                  {formatLkrCompact(draft.quotedPrice)} quote ·{' '}
                  {formatLkrCompact(draft.advancePayment)} advance
                </p>
              </div>
            </li>
          </ul>

          {/* Next Steps */}
          <p className="mt-5 mb-2.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Next steps
          </p>
          <div className="space-y-2">
            {[
              { icon: Printer, label: 'Print job slip for the customer', action: () => setSlipModalOpen(true) },
              { icon: Tag, label: 'Print device tag', action: () => toast.success(`Device tag queued for ${jobId}`) },
              { icon: Link2, label: 'Send tracking link', action: () => toast.success('Tracking link ready to share via SMS') },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.label}
                  type="button"
                  onClick={row.action}
                  className="flex w-full items-center justify-between rounded-[12px] border border-[#E4ECEE] px-3.5 py-2.5 text-left text-[13px] font-medium text-[#374151] transition-colors hover:border-[#02A9B7] hover:bg-[#F6FBFB]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#038593]" />
                    {row.label}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: QR + Preview Slip */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 text-center shadow-[0_4px_18px_rgba(3,133,147,0.05)]">
            <JobQrSvg seed={jobId} />
            <p className="mt-2 text-[11.5px] text-[#6B7280]">Scan to open this job</p>
            <button
              type="button"
              onClick={handleCopyLink}
              className="mt-2 text-[12.5px] font-semibold text-[#038593] hover:underline"
            >
              Copy job link
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSlipModalOpen(true)}
            className="flex flex-col items-center rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_4px_18px_rgba(3,133,147,0.05)] transition-colors hover:border-[#02A9B7]"
          >
            <div className="w-[104px] rounded-[10px] border border-[#DCE6E8] bg-[#F8FBFC] p-2.5">
              <div className="h-2 w-10 rounded bg-[#038593]" />
              <div className="mt-2 h-1.5 w-full rounded bg-[#DCE6E8]" />
              <div className="mt-1 h-1.5 w-4/5 rounded bg-[#DCE6E8]" />
              <div className="mt-1 h-1.5 w-full rounded bg-[#DCE6E8]" />
              <div className="mt-3 flex justify-end">
                <div className="h-6 w-6 rounded bg-[#038593]/20 ring-1 ring-[#038593]" />
              </div>
            </div>
            <span className="mt-3 text-[12.5px] font-semibold text-[#038593]">Preview slip</span>
          </button>
        </div>
      </div>

      {/* Bottom Action Buttons */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setSlipModalOpen(true)}
          className="inline-flex h-[44px] items-center gap-2 rounded-[12px] bg-[#038593] px-5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
        >
          <Printer className="h-4 w-4" />
          <span>Print job slip</span>
          <kbd className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">P</kbd>
        </button>

        <Link
          href="/admin/repairs"
          className="inline-flex h-[44px] items-center gap-2 rounded-[12px] border border-[#038593] bg-white px-5 text-[13.5px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
        >
          <Eye className="h-4 w-4" />
          <span>View job</span>
          <kbd className="rounded bg-[#E6F6F7] px-1.5 py-0.5 text-[10px] font-bold">V</kbd>
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-6 text-[13px] font-semibold text-[#038593]">
        <button
          type="button"
          onClick={onCreateAnother}
          className="inline-flex items-center gap-1.5 hover:underline"
        >
          <Plus className="h-4 w-4" />
          <span>Create another job</span>
          <kbd className="rounded bg-[#E6F6F7] px-1.5 py-0.5 text-[10px] font-bold">N</kbd>
        </button>

        <Link href="/admin/dashboard" className="hover:underline">
          Back to Overview
        </Link>

        <button
          type="button"
          disabled={isDeleting}
          onClick={handleDeleteJob}
          className="text-[#DC2626] hover:underline disabled:opacity-60"
        >
          {isDeleting ? 'Deleting...' : 'Delete job'}
        </button>
      </div>

      {/* Printable Job Slip Modal */}
      {slipModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <div className="w-full max-w-[440px] rounded-[20px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EEF3F4] pb-3">
              <h3 className="text-[16px] font-bold text-[#038593]">SmartGen Job Slip</h3>
              <button
                type="button"
                onClick={() => setSlipModalOpen(false)}
                className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F6F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Job ID</span>
                <span className="font-bold text-[#038593]">{jobId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Customer</span>
                <span className="font-semibold">{draft.customer?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Device</span>
                <span className="font-semibold">
                  {draft.brand} {draft.model}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Quote</span>
                <span className="font-semibold">{formatLkrCompact(draft.quotedPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Advance paid</span>
                <span className="font-semibold">{formatLkrCompact(draft.advancePayment)}</span>
              </div>
              <div className="flex justify-between border-t border-[#EEF3F4] pt-2">
                <span className="font-semibold">Promised</span>
                <span className="font-semibold">
                  {formatPromisedLabel(draft.promisedDate, draft.promisedTime)}
                </span>
              </div>
            </div>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setSlipModalOpen(false)}
                className="h-[42px] flex-1 rounded-[12px] border border-[#DCE6E8] text-[13px] font-semibold text-[#4B5563]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  setSlipModalOpen(false);
                }}
                className="h-[42px] flex-1 rounded-[12px] bg-[#038593] text-[13px] font-semibold text-white hover:bg-[#02717D]"
              >
                Print slip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
