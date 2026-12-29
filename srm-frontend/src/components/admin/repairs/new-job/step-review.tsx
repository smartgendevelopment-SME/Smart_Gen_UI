'use client';

import React from 'react';
import {
  Check,
  Coins,
  HelpCircle,
  Info,
  Lock,
  PenTool,
  Smartphone,
  User,
} from 'lucide-react';
import {
  formatLkrExact,
  formatPromisedLabel,
  type JobStep,
  type NewJobDraft,
  type TechnicianOption,
} from './new-job-types';

interface StepReviewProps {
  draft: NewJobDraft;
  technicians: TechnicianOption[];
  onJumpToStep: (step: JobStep) => void;
}

export const StepReview: React.FC<StepReviewProps> = ({ draft, technicians, onJumpToStep }) => {
  const balanceDue = Math.max(0, draft.quotedPrice - draft.advancePayment);
  const tech = technicians.find((t) => t.id === draft.technicianId);
  const isSigned = Boolean(draft.signatureDataUrl || draft.typedSignature.trim());

  const conditionParts: string[] = [];
  if (draft.condition.powersOn === 'yes') conditionParts.push('powers on');
  if (draft.condition.screenCracked === 'yes') conditionParts.push('screen cracked');
  if (draft.condition.bodyDamage === 'yes') conditionParts.push('body damage');
  if (draft.condition.waterMarks === 'no') conditionParts.push('no water marks');
  if (draft.condition.waterMarks === 'yes') conditionParts.push('water marks');

  return (
    <div className="space-y-4">
      {draft.customer && (
        <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF2F3] px-3 py-1 text-[12px] text-[#374151]">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#D9EFF1] text-[9.5px] font-bold text-[#038593]">
            {draft.customer.initials}
          </span>
          <span className="font-semibold">{draft.customer.name}</span>
          <span className="text-[#6B7280]">
            · {draft.brand} {draft.model}
            {draft.imei ? ` · IMEI ...${draft.imei.replace(/\D/g, '').slice(-6)}` : ''}
          </span>
        </div>
      )}

      <div>
        <h1 className="text-[24px] font-bold leading-tight tracking-[-0.015em] text-[#038593] sm:text-[26px]">
          Check and create
        </h1>
        <p className="mt-1 text-[13.5px] text-[#656062]">
          Make sure everything is right. You can edit any section before creating the job.
        </p>
      </div>

      {/* Customer */}
      <div className="rounded-[16px] border border-[#E4ECEE] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#E6F6F7] text-[#038593]">
              <User className="h-4 w-4" />
            </span>
            <h2 className="text-[14px] font-bold text-[#038593]">Customer</h2>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(1)}
            className="text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            Edit
          </button>
        </div>
        <dl className="mt-3 space-y-2.5 divide-y divide-[#F0F4F5] text-[13px]">
          <div className="pt-1">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">Name</dt>
            <dd className="mt-0.5 font-medium text-[#1F2937]">{draft.customer?.name || '—'}</dd>
          </div>
          <div className="pt-2.5">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">Mobile</dt>
            <dd className="mt-0.5 font-medium text-[#1F2937]">{draft.customer?.maskedPhone || '—'}</dd>
          </div>
          <div className="pt-2.5">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">Send updates by email/SMS</dt>
            <dd className="mt-0.5 font-medium text-[#1F2937]">
              {draft.customer?.sendUpdatesByEmail ? 'Yes' : 'No'}
            </dd>
          </div>
        </dl>
      </div>

      {/* Device */}
      <div className="rounded-[16px] border border-[#E4ECEE] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#E6F6F7] text-[#038593]">
              <Smartphone className="h-4 w-4" />
            </span>
            <h2 className="text-[14px] font-bold text-[#038593]">Device</h2>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(2)}
            className="text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            Edit
          </button>
        </div>
        <dl className="mt-3 space-y-2.5 divide-y divide-[#F0F4F5] text-[13px]">
          <div className="pt-1">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">Type</dt>
            <dd className="mt-0.5 font-medium text-[#1F2937]">{draft.deviceType}</dd>
          </div>
          <div className="pt-2.5">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">Brand and model</dt>
            <dd className="mt-0.5 font-medium text-[#1F2937]">
              {draft.brand} {draft.model}
            </dd>
          </div>
          <div className="pt-2.5">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">IMEI</dt>
            <dd className="mt-0.5 font-medium text-[#1F2937]">
              {draft.noImeiFound
                ? 'Not available'
                : draft.imei
                  ? `...${draft.imei.replace(/\D/g, '').slice(-6)}`
                  : '—'}
            </dd>
          </div>
          {draft.colour && (
            <div className="pt-2.5">
              <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">Colour</dt>
              <dd className="mt-0.5 font-medium text-[#1F2937]">{draft.colour}</dd>
            </div>
          )}
          <div className="pt-2.5">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">Left with the device</dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {draft.accessories.length > 0 ? (
                draft.accessories.map((a) => (
                  <span
                    key={a}
                    className="rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[11px] font-medium text-[#374151]"
                  >
                    {a}
                  </span>
                ))
              ) : (
                <span className="text-[#6B7280]">None</span>
              )}
            </dd>
          </div>
          <div className="pt-2.5">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">Screen lock</dt>
            <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-[#1F2937]">
              <Lock className="h-3.5 w-3.5 text-[#038593]" />
              {draft.screenLock === 'provided'
                ? 'Lock provided'
                : draft.screenLock === 'not_provided'
                  ? 'Lock not provided'
                  : 'No lock'}
            </dd>
          </div>
        </dl>
      </div>

      {/* Fault */}
      <div className="rounded-[16px] border border-[#E4ECEE] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#E6F6F7] text-[#038593]">
              <HelpCircle className="h-4 w-4" />
            </span>
            <h2 className="text-[14px] font-bold text-[#038593]">Fault</h2>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(3)}
            className="text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            Edit
          </button>
        </div>

        <div className="mt-3 space-y-3 text-[13px]">
          {draft.commonFaults.length > 0 && (
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
                Common faults
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {draft.commonFaults.map((f) => (
                  <span
                    key={f}
                    className="rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
              Description
            </p>
            <p className="mt-0.5 leading-relaxed text-[#374151]">
              {draft.faultDescription || '—'}
            </p>
          </div>

          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
              Condition summary
            </p>
            <p className="mt-0.5 text-[#374151]">
              {conditionParts.length > 0
                ? `Arrived: ${conditionParts.join(', ')}`
                : 'Not recorded'}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
              <span>Photos</span>
              <span>{draft.photos.length} of 6</span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {draft.photos.length > 0 ? (
                draft.photos.map((p) => (
                  <div
                    key={p.id}
                    className="h-12 w-12 overflow-hidden rounded-[8px] border border-[#DCE6E8]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.dataUrl} alt={p.name} className="h-full w-full object-cover" />
                  </div>
                ))
              ) : (
                <span className="text-[12px] text-[#6B7280]">
                  {draft.photosDeclined ? 'Customer declined photos' : 'No photos attached'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quote & Technician */}
      <div className="rounded-[16px] border border-[#E4ECEE] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#E6F6F7] text-[#038593]">
              <Coins className="h-4 w-4" />
            </span>
            <h2 className="text-[14px] font-bold text-[#038593]">Quote and technician</h2>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(4)}
            className="text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            Edit
          </button>
        </div>

        <div className="mt-3 rounded-[12px] bg-[#EBF5F6] px-4 py-3 text-[13px]">
          <div className="flex justify-between py-0.5 text-[#4B5563]">
            <span>Quoted price</span>
            <span className="font-bold text-[#038593]">{formatLkrExact(draft.quotedPrice)}</span>
          </div>
          <div className="flex justify-between py-0.5 text-[#4B5563]">
            <span>Advance paid ({draft.paymentMethod})</span>
            <span className="font-bold text-[#038593]">{formatLkrExact(draft.advancePayment)}</span>
          </div>
          <div className="mt-1 flex justify-between border-t border-[#D2E6E8] pt-1.5 font-bold">
            <span className="text-[#1F2937]">Balance due</span>
            <span className="text-[#038593]">{formatLkrExact(balanceDue)}</span>
          </div>
        </div>

        <dl className="mt-3 space-y-2.5 divide-y divide-[#F0F4F5] text-[13px]">
          <div className="pt-1">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
              Promised date and time
            </dt>
            <dd className="mt-0.5 font-medium text-[#1F2937]">
              {formatPromisedLabel(draft.promisedDate, draft.promisedTime)}
            </dd>
          </div>
          <div className="pt-2.5">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
              Priority
            </dt>
            <dd className="mt-0.5 font-medium text-[#1F2937]">{draft.priority}</dd>
          </div>
          <div className="pt-2.5">
            <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
              Technician
            </dt>
            <dd className="mt-0.5 font-medium text-[#1F2937]">
              {tech ? tech.name : 'Unassigned (Assign later)'}
            </dd>
          </div>
          {draft.internalNote && (
            <div className="pt-2.5">
              <dt className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
                Internal note
              </dt>
              <dd className="mt-0.5 text-[#374151]">{draft.internalNote}</dd>
            </div>
          )}
        </dl>

        {draft.secureNote && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#EEF2F3] px-3 py-1 text-[11.5px] font-semibold text-[#038593]">
            <Lock className="h-3 w-3" />
            Secure note added
          </div>
        )}
      </div>

      {/* Customer Signature */}
      <div className="rounded-[16px] border border-[#E4ECEE] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#E6F6F7] text-[#038593]">
              <PenTool className="h-4 w-4" />
            </span>
            <h2 className="text-[14px] font-bold text-[#038593]">Customer signature</h2>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(5)}
            className="text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            Edit
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          {draft.signatureDataUrl ? (
            <div className="flex h-[54px] w-[130px] items-center justify-center rounded-[10px] border border-[#DCE6E8] bg-[#FCFDFE] p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={draft.signatureDataUrl}
                alt="Customer signature"
                className="max-h-full max-w-full object-contain"
              />
            </div>
          ) : draft.typedSignature.trim() ? (
            <div className="flex h-[54px] min-w-[130px] items-center justify-center rounded-[10px] border border-[#DCE6E8] bg-[#FCFDFE] px-3 font-serif text-[16px] italic text-[#038593]">
              {draft.typedSignature}
            </div>
          ) : null}

          <div className="space-y-1">
            {isSigned ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
                  <Check className="h-3 w-3" strokeWidth={2.6} />
                  Signed
                </span>
                <span className="text-[12.5px] text-[#4B5563]">
                  Signed by {draft.customer?.name}
                </span>
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
                <PenTool className="h-3 w-3" />
                Unsigned intake
              </span>
            )}
            <div className="flex items-center gap-2 text-[11px] text-[#6B7280]">
              <span className="rounded bg-[#F1F5F6] px-1.5 py-0.5 font-medium">Terms v3</span>
              <span>English</span>
            </div>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="flex items-center gap-2.5 rounded-[12px] bg-[#E8F4F5] px-4 py-3 text-[12.5px] text-[#374151]">
        <Info className="h-4 w-4 shrink-0 text-[#038593]" />
        <span>
          A Job ID is created when you tap <strong>Create job</strong>. You can print the job slip on the next screen.
        </span>
      </div>
    </div>
  );
};
