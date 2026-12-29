'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronRight,
  Clock,
  ListChecks,
  Lock,
  X,
} from 'lucide-react';
import {
  PRICE_LIST,
  formatLkrExact,
  type NewJobDraft,
  type PaymentMethodOption,
  type PriorityOption,
  type TechnicianOption,
} from './new-job-types';

interface StepQuoteProps {
  draft: NewJobDraft;
  technicians: TechnicianOption[];
  onChange: (patch: Partial<NewJobDraft>) => void;
  onEditCustomer: () => void;
  errors: { advance?: string; promisedDate?: string };
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export const StepQuote: React.FC<StepQuoteProps> = ({
  draft,
  technicians,
  onChange,
  onEditCustomer,
  errors,
}) => {
  const [priceListOpen, setPriceListOpen] = useState(false);
  const [secureNoteOpen, setSecureNoteOpen] = useState(Boolean(draft.secureNote));

  const balanceDue = Math.max(0, draft.quotedPrice - draft.advancePayment);

  const todayIso = addDaysIso(0);
  const tomorrowIso = addDaysIso(1);
  const plus3Iso = addDaysIso(3);
  const plus7Iso = addDaysIso(7);

  return (
    <div className="space-y-5">
      {/* Context Bar */}
      {draft.customer && (
        <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#E4ECEE] bg-[#F5F9FA] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11px] font-bold text-[#038593]">
              {draft.customer.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-[#1F2937]">
                {draft.customer.name}{' '}
                <span className="font-normal text-[#6B7280]">{draft.customer.maskedPhone}</span>
              </p>
              <p className="truncate text-[11.5px] text-[#6B7280]">
                {draft.brand} {draft.model}
                {draft.imei ? ` · IMEI ...${draft.imei.replace(/\D/g, '').slice(-6)}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onEditCustomer}
            className="shrink-0 text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            Edit
          </button>
        </div>
      )}

      <div>
        <p className="text-[12px] font-medium text-[#6B7280]">Step 4 of 6: Quote and technician</p>
        <h1 className="mt-1 text-[24px] font-bold leading-tight tracking-[-0.015em] text-[#038593] sm:text-[26px]">
          Quote and technician
        </h1>
        <p className="mt-1 text-[13.5px] text-[#656062]">
          Tell the customer the estimate and when it will be ready. You can change these later.
        </p>
      </div>

      {/* Quoted Price + Advance Payment */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="quoted-price" className="text-[12.5px] font-semibold text-[#4B5563]">
              Quoted price (optional)
            </label>
            <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
              From price list
            </span>
          </div>
          <div className="flex h-[44px] overflow-hidden rounded-[11px] border border-[#DCE6E8] bg-white focus-within:border-[#038593] focus-within:ring-2 focus-within:ring-[#02A9B7]/20">
            <span className="flex items-center bg-[#F3F6F7] px-3 text-[12.5px] font-semibold text-[#4B5563]">
              LKR
            </span>
            <input
              id="quoted-price"
              type="number"
              min={0}
              value={draft.quotedPrice || ''}
              onChange={(e) => onChange({ quotedPrice: Math.max(0, Number(e.target.value) || 0) })}
              placeholder="0.00"
              className="w-full px-3 text-right text-[14px] font-semibold text-[#1F2937] focus:outline-none"
            />
          </div>
          <p className="mt-1 text-[11px] text-[#6B7280]">
            This is an estimate. The final price is set when the job is invoiced.
          </p>
          <button
            type="button"
            onClick={() => setPriceListOpen(true)}
            className="mt-1.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            <ListChecks className="h-3.5 w-3.5" />
            <span>Pick from price list</span>
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="advance-pay" className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]">
              Advance payment (optional)
            </label>
            <div
              className={`flex h-[44px] overflow-hidden rounded-[11px] border bg-white focus-within:ring-2 ${
                errors.advance
                  ? 'border-[#DC2626] focus-within:ring-[#DC2626]/20'
                  : 'border-[#DCE6E8] focus-within:border-[#038593] focus-within:ring-[#02A9B7]/20'
              }`}
            >
              <span className="flex items-center bg-[#F3F6F7] px-3 text-[12.5px] font-semibold text-[#4B5563]">
                LKR
              </span>
              <input
                id="advance-pay"
                type="number"
                min={0}
                value={draft.advancePayment || ''}
                onChange={(e) =>
                  onChange({ advancePayment: Math.max(0, Number(e.target.value) || 0) })
                }
                placeholder="0.00"
                className="w-full px-3 text-right text-[14px] font-semibold text-[#1F2937] focus:outline-none"
              />
            </div>
            {errors.advance && (
              <p className="mt-1 flex items-center gap-1 text-[11.5px] text-[#DC2626]">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.advance}
              </p>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-[12px] font-semibold text-[#4B5563]">Payment method</p>
            <div className="flex gap-2">
              {(['Cash', 'Card', 'Transfer'] as PaymentMethodOption[]).map((m) => {
                const active = draft.paymentMethod === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChange({ paymentMethod: m })}
                    className={`inline-flex flex-1 items-center justify-center gap-1 rounded-full border py-1.5 text-[12px] font-semibold transition-colors ${
                      active
                        ? 'border-[#038593] bg-[#E8F6F7] text-[#038593]'
                        : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" strokeWidth={2.5} />}
                    <span>{m}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {draft.advancePayment > 0 && draft.paymentMethod !== 'Cash' && (
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-[#4B5563]">
                Reference (last 4 digits or slip no.)
              </label>
              <input
                type="text"
                value={draft.paymentReference}
                onChange={(e) => onChange({ paymentReference: e.target.value })}
                placeholder="e.g. 4821"
                className="h-[40px] w-full rounded-[10px] border border-[#DCE6E8] bg-white px-3 text-[13px] focus:border-[#038593] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[#6B7280]">
                A payment record is created when the job is created.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Live Quote Summary Box */}
      <div className="rounded-[14px] bg-[#EBF5F6] px-4 py-3.5 text-[13px]">
        <div className="flex justify-between py-1 text-[#4B5563]">
          <span>Quoted price</span>
          <span className="font-bold text-[#038593]">{formatLkrExact(draft.quotedPrice)}</span>
        </div>
        <div className="flex justify-between py-1 text-[#4B5563]">
          <span>Advance paid</span>
          <span className="font-bold text-[#038593]">{formatLkrExact(draft.advancePayment)}</span>
        </div>
        <div className="mt-1 flex justify-between border-t border-[#D2E6E8] pt-2 text-[14px]">
          <span className="font-semibold text-[#1F2937]">Balance due</span>
          <span className="font-bold text-[#038593]">{formatLkrExact(balanceDue)}</span>
        </div>
      </div>

      {/* Promised Date & Time */}
      <div>
        <p className="mb-1.5 text-[12.5px] font-semibold text-[#4B5563]">
          Promised date and time (required)
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="date"
            value={draft.promisedDate}
            onChange={(e) => onChange({ promisedDate: e.target.value })}
            className={`h-[44px] w-full rounded-[11px] border bg-white px-3 text-[13.5px] focus:outline-none focus:ring-2 ${
              errors.promisedDate
                ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                : 'border-[#DCE6E8] focus:border-[#038593] focus:ring-[#02A9B7]/20'
            }`}
          />
          <input
            type="time"
            value={draft.promisedTime}
            onChange={(e) => onChange({ promisedTime: e.target.value })}
            className="h-[44px] w-full rounded-[11px] border border-[#DCE6E8] bg-white px-3 text-[13.5px] focus:border-[#038593] focus:outline-none"
          />
        </div>
        {errors.promisedDate && (
          <p className="mt-1 flex items-center gap-1 text-[11.5px] text-[#DC2626]">
            <AlertCircle className="h-3.5 w-3.5" />
            {errors.promisedDate}
          </p>
        )}

        <div className="mt-2.5 flex flex-wrap gap-2">
          {[
            { label: 'Today', date: todayIso },
            { label: 'Tomorrow', date: tomorrowIso },
            { label: '+3 days', date: plus3Iso },
            { label: '+1 week', date: plus7Iso },
          ].map((opt) => {
            const active = draft.promisedDate === opt.date;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => onChange({ promisedDate: opt.date })}
                className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1 text-[12px] font-semibold transition-colors ${
                  active
                    ? 'border-[#038593] bg-[#E8F6F7] text-[#038593]'
                    : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7]'
                }`}
              >
                {active && <Check className="h-3 w-3" strokeWidth={2.5} />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-[11px] text-[#6B7280]">
          Branch hours: Mon to Sat, 9:00 AM to 6:00 PM
        </p>
      </div>

      {/* Priority */}
      <div>
        <p className="mb-1.5 text-[12.5px] font-semibold text-[#4B5563]">Priority</p>
        <div className="flex gap-2.5">
          {(['Normal', 'Urgent'] as PriorityOption[]).map((p) => {
            const active = draft.priority === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => onChange({ priority: p })}
                className={`inline-flex items-center gap-1.5 rounded-full border px-5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                  active
                    ? p === 'Urgent'
                      ? 'border-[#D97706] bg-[#FDF1E0] text-[#B45309]'
                      : 'border-[#038593] bg-[#E8F6F7] text-[#038593]'
                    : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7]'
                }`}
              >
                {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                <span>{p}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Assign Technician */}
      <div>
        <p className="mb-2 text-[12.5px] font-semibold text-[#4B5563]">Assign technician</p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* Assign Later */}
          <button
            type="button"
            onClick={() => onChange({ technicianId: 'later' })}
            className={`flex items-center justify-between gap-3 rounded-[14px] border p-3.5 text-left transition-all ${
              draft.technicianId === 'later'
                ? 'border-[#038593] bg-[#EBF7F8] shadow-[0_0_0_1px_#038593]'
                : 'border-[#E2ECEE] bg-white hover:border-[#02A9B7]'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF2F3] text-[#4B5563]">
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-bold text-[#038593]">Assign later</p>
                <p className="text-[11px] text-[#6B7280]">The job appears in the unassigned list.</p>
              </div>
            </div>
            <span
              className={`h-4 w-4 shrink-0 rounded-full border ${
                draft.technicianId === 'later'
                  ? 'border-[#038593] bg-[#038593]'
                  : 'border-[#CBD5D7]'
              }`}
            />
          </button>

          {technicians.map((tech) => {
            const active = draft.technicianId === tech.id;
            return (
              <button
                key={tech.id}
                type="button"
                disabled={tech.onLeave}
                onClick={() => onChange({ technicianId: tech.id })}
                className={`flex items-center justify-between gap-3 rounded-[14px] border p-3.5 text-left transition-all ${
                  tech.onLeave
                    ? 'cursor-not-allowed border-[#E6ECEE] bg-[#F5F7F7] opacity-65'
                    : active
                      ? 'border-[#038593] bg-[#EBF7F8] shadow-[0_0_0_1px_#038593]'
                      : 'border-[#E2ECEE] bg-white hover:border-[#02A9B7]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11.5px] font-bold ${
                      tech.onLeave
                        ? 'bg-[#E5E7EB] text-[#6B7280]'
                        : 'bg-[#D9EFF1] text-[#038593]'
                    }`}
                  >
                    {tech.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-[#038593]">{tech.name}</p>
                    {tech.leastBusy && (
                      <span className="inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10px] font-bold text-[#B45309]">
                        Least busy
                      </span>
                    )}
                    <p className="mt-0.5 text-[11px] text-[#6B7280]">
                      {tech.onLeave
                        ? 'On leave'
                        : `${tech.openJobs} open jobs · ${tech.dueToday} due today`}
                    </p>
                  </div>
                </div>
                {active ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#038593] text-white">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                ) : (
                  <span className="h-4 w-4 shrink-0 rounded-full border border-[#CBD5D7]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Internal Note + Secure Note */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
          <label htmlFor="internal-note" className="font-semibold text-[#4B5563]">
            Internal note (optional)
          </label>
          <span className="text-[11px] text-[#6B7280]">{draft.internalNote.length} / 300</span>
        </div>
        <textarea
          id="internal-note"
          rows={3}
          maxLength={300}
          value={draft.internalNote}
          onChange={(e) => onChange({ internalNote: e.target.value })}
          placeholder="Add a note for staff..."
          className="w-full resize-none rounded-[12px] border border-[#DCE6E8] bg-white px-3.5 py-2.5 text-[13.5px] focus:border-[#038593] focus:outline-none"
        />
        <p className="mt-1 text-[11px] text-[#6B7280]">
          Only staff see this. Do not write passcodes here.
        </p>

        <button
          type="button"
          onClick={() => setSecureNoteOpen((p) => !p)}
          className="mt-2.5 flex w-full items-center justify-between rounded-[12px] bg-[#EAF2F3] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#038593] hover:bg-[#DFECEE]"
        >
          <span className="inline-flex items-center gap-2">
            <Lock className="h-3.5 w-3.5" />
            Add secure note for the technician
          </span>
          <ChevronRight
            className={`h-4 w-4 transition-transform ${secureNoteOpen ? 'rotate-90' : ''}`}
          />
        </button>

        {secureNoteOpen && (
          <input
            type="text"
            value={draft.secureNote}
            onChange={(e) => onChange({ secureNote: e.target.value })}
            placeholder="Encrypted device passcode / pattern hint"
            className="mt-2 h-[42px] w-full rounded-[11px] border border-[#0297A5] bg-white px-3.5 text-[13px] focus:outline-none"
          />
        )}
      </div>

      {/* Price List Picker Modal */}
      {priceListOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-[460px] rounded-[20px] bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF3F4]">
              <h3 className="text-[16px] font-bold text-[#038593]">Standard price list</h3>
              <button
                type="button"
                onClick={() => setPriceListOpen(false)}
                className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F6F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-3 max-h-[340px] divide-y divide-[#EEF3F4] overflow-y-auto">
              {PRICE_LIST.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ quotedPrice: item.price });
                      setPriceListOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-[#F8FBFC] rounded-lg px-2"
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-[#1F2937]">{item.label}</p>
                      <p className="text-[11px] text-[#6B7280]">{item.category}</p>
                    </div>
                    <span className="shrink-0 text-[13px] font-bold text-[#038593]">
                      {formatLkrExact(item.price)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
