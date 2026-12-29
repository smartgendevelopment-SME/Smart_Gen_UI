'use client';

import React, { useRef } from 'react';
import {
  AlertCircle,
  Battery,
  Camera,
  Check,
  Code2,
  Droplets,
  Hammer,
  Mic,
  MoreHorizontal,
  Plug,
  Power,
  Smartphone,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  COMMON_FAULTS,
  CONDITION_ROWS,
  type ConditionAnswer,
  type ConditionChecklist,
  type IntakePhoto,
  type NewJobDraft,
} from './new-job-types';

interface StepFaultProps {
  draft: NewJobDraft;
  onChange: (patch: Partial<NewJobDraft>) => void;
  onEditCustomer: () => void;
  errors: { description?: string; photos?: string };
}

function FaultIcon({ label }: { label: string }) {
  switch (label) {
    case 'Screen':
      return <Smartphone className="h-3.5 w-3.5" />;
    case 'Battery':
      return <Battery className="h-3.5 w-3.5" />;
    case 'Charging port':
      return <Plug className="h-3.5 w-3.5" />;
    case 'Water damage':
      return <Droplets className="h-3.5 w-3.5" />;
    case 'Software':
      return <Code2 className="h-3.5 w-3.5" />;
    case 'Camera':
      return <Camera className="h-3.5 w-3.5" />;
    case 'Speaker':
      return <Volume2 className="h-3.5 w-3.5" />;
    default:
      return <MoreHorizontal className="h-3.5 w-3.5" />;
  }
}

function ConditionIcon({ field }: { field: keyof ConditionChecklist }) {
  switch (field) {
    case 'powersOn':
      return <Power className="h-4 w-4 text-[#038593]" />;
    case 'screenCracked':
      return <Smartphone className="h-4 w-4 text-[#038593]" />;
    case 'bodyDamage':
      return <Hammer className="h-4 w-4 text-[#038593]" />;
    case 'waterMarks':
      return <Droplets className="h-4 w-4 text-[#038593]" />;
    default:
      return <Volume2 className="h-4 w-4 text-[#038593]" />;
  }
}

export const StepFault: React.FC<StepFaultProps> = ({
  draft,
  onChange,
  onEditCustomer,
  errors,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const toggleFault = (fault: string) => {
    const exists = draft.commonFaults.includes(fault);
    onChange({
      commonFaults: exists
        ? draft.commonFaults.filter((f) => f !== fault)
        : [...draft.commonFaults, fault],
    });
  };

  const setCondition = (key: keyof ConditionChecklist, value: ConditionAnswer) => {
    onChange({ condition: { ...draft.condition, [key]: value } });
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = Math.max(0, 6 - draft.photos.length);
    const chosen = files.slice(0, remaining);

    Promise.all(
      chosen.map(
        (file) =>
          new Promise<IntakePhoto>((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                name: file.name,
                dataUrl: String(reader.result || ''),
              });
            reader.readAsDataURL(file);
          }),
      ),
    ).then((loaded) => {
      onChange({
        photos: [...draft.photos, ...loaded],
        photosDeclined: false,
      });
    });
    e.target.value = '';
  };

  const removePhoto = (id: string) => {
    onChange({ photos: draft.photos.filter((p) => p.id !== id) });
  };

  return (
    <div className="space-y-6">
      {/* Context Bar */}
      {draft.customer && (
        <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#E4ECEE] bg-[#F5F9FA] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11px] font-bold text-[#038593]">
              {draft.customer.initials}
            </span>
            <p className="truncate text-[13px] font-semibold text-[#1F2937]">
              {draft.customer.name}{' '}
              <span className="font-normal text-[#6B7280]">
                {draft.brand} {draft.model}
                {draft.imei ? ` · IMEI ...${draft.imei.replace(/\D/g, '').slice(-6)}` : ''}
              </span>
            </p>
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
        <p className="text-[12px] font-medium text-[#6B7280]">Step 3 of 6: Fault and photos</p>
        <h1 className="mt-1 text-[24px] font-bold leading-tight tracking-[-0.015em] text-[#038593] sm:text-[26px]">
          What&apos;s wrong with it?
        </h1>
        <p className="mt-1 text-[13.5px] text-[#656062]">
          Note the fault in the customer&apos;s words, then record how the device looks today.
        </p>
      </div>

      {/* Common Faults */}
      <div>
        <p className="mb-2 text-[12.5px] font-semibold text-[#4B5563]">
          Common faults (choose all that apply)
        </p>
        <div className="flex flex-wrap gap-2">
          {COMMON_FAULTS.map((fault) => {
            const active = draft.commonFaults.includes(fault);
            return (
              <button
                key={fault}
                type="button"
                onClick={() => toggleFault(fault)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                  active
                    ? 'border-[#038593] bg-[#E8F6F7] text-[#038593]'
                    : 'border-[#DCE6E8] bg-white text-[#038593] hover:bg-[#F3FAFA]'
                }`}
              >
                {active && <Check className="h-3.5 w-3.5" strokeWidth={2.6} />}
                <FaultIcon label={fault} />
                <span>{fault}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fault Description */}
      <div>
        <label htmlFor="fault-desc" className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]">
          Describe the fault (required)
        </label>
        <div className="relative">
          <textarea
            id="fault-desc"
            rows={4}
            maxLength={500}
            value={draft.faultDescription}
            onChange={(e) => onChange({ faultDescription: e.target.value })}
            placeholder="For example: screen cracked after a fall, touch not working at the top"
            className={`w-full resize-none rounded-[12px] border bg-white px-3.5 py-3 pr-12 text-[13.5px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 ${
              errors.description
                ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                : 'border-[#DCE6E8] focus:border-[#038593] focus:ring-[#02A9B7]/20'
            }`}
          />
          <button
            type="button"
            aria-label="Voice note"
            className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593] hover:bg-[#D4ECEE]"
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-1 flex items-center justify-between text-[11.5px]">
          {errors.description ? (
            <span className="flex items-center gap-1 text-[#DC2626]">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.description}
            </span>
          ) : (
            <span className="text-[#6B7280]">Use the customer&apos;s words. Add when it started.</span>
          )}
          <span className="text-[#6B7280]">{draft.faultDescription.length} / 500</span>
        </div>
      </div>

      {/* Condition Checklist */}
      <div>
        <p className="text-[12.5px] font-semibold text-[#4B5563]">Condition when received</p>
        <p className="mb-2.5 text-[11.5px] text-[#6B7280]">
          Answer what you can see now. Use Not tested if the device won&apos;t turn on.
        </p>

        <div className="space-y-2">
          {CONDITION_ROWS.map((row) => {
            const current = draft.condition[row.key];
            return (
              <div
                key={row.key}
                className="flex flex-col gap-2 rounded-[12px] border border-[#E4ECEE] bg-white px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#038593]">
                  <ConditionIcon field={row.key} />
                  <span>{row.label}</span>
                </div>

                <div className="inline-flex w-fit items-center gap-1 rounded-full bg-[#F1F5F6] p-1">
                  {(
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                      { value: 'not_tested', label: 'Not tested' },
                    ] as { value: ConditionAnswer; label: string }[]
                  ).map((opt) => {
                    const active = current === opt.value;
                    return (
                      <button
                        key={String(opt.value)}
                        type="button"
                        onClick={() => setCondition(row.key, opt.value)}
                        className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                          active
                            ? 'bg-white text-[#038593] shadow-sm'
                            : 'text-[#6B7280] hover:text-[#038593]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Intake Photos */}
      <div>
        <div className="flex items-center justify-between">
          <p className="text-[12.5px] font-semibold text-[#4B5563]">
            Intake photos (at least 1)
          </p>
          <span className="text-[12px] font-medium text-[#6B7280]">
            {draft.photos.length} of 6
          </span>
        </div>
        <p className="mt-0.5 text-[11.5px] text-[#6B7280]">
          Take the front, the back and any damage. Don&apos;t photograph private messages or bank apps.
        </p>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFilesSelected}
          className="hidden"
        />

        <div className="mt-3 flex flex-wrap gap-3">
          {draft.photos.map((photo) => (
            <div
              key={photo.id}
              className="group relative h-[86px] w-[86px] overflow-hidden rounded-[12px] border border-[#DCE6E8] bg-[#F5F9FA]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.dataUrl} alt={photo.name} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(photo.id)}
                aria-label={`Remove ${photo.name}`}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-90 hover:bg-[#DC2626]"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}

          {draft.photos.length < 6 && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex h-[86px] w-[86px] flex-col items-center justify-center gap-1 rounded-[12px] border border-dashed border-[#0297A5] bg-[#F3FAFA] text-[#038593] hover:bg-[#E6F6F7]"
            >
              <Camera className="h-5 w-5" />
              <span className="text-[11px] font-semibold">Add photo</span>
            </button>
          )}
        </div>

        {errors.photos && (
          <p className="mt-2 flex items-center gap-1 text-[11.5px] text-[#DC2626]">
            <AlertCircle className="h-3.5 w-3.5" />
            {errors.photos}
          </p>
        )}

        <button
          type="button"
          onClick={() => onChange({ photosDeclined: !draft.photosDeclined })}
          className="mt-2.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
        >
          {draft.photosDeclined
            ? '✓ Customer declined photos (click to undo)'
            : 'Customer declined photos'}
        </button>
      </div>

      {/* Customer Notes */}
      <div>
        <label htmlFor="cust-notes" className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]">
          Customer notes (optional)
        </label>
        <textarea
          id="cust-notes"
          rows={2}
          maxLength={200}
          value={draft.customerNotes}
          onChange={(e) => onChange({ customerNotes: e.target.value })}
          placeholder="Add a short note"
          className="w-full resize-none rounded-[12px] border border-[#DCE6E8] bg-white px-3.5 py-2.5 text-[13.5px] placeholder:text-[#9CA3AF] focus:border-[#038593] focus:outline-none"
        />
        <div className="mt-1 flex items-center justify-between text-[11.5px] text-[#6B7280]">
          <span>Anything else the customer asked for, such as keeping the data.</span>
          <span>{draft.customerNotes.length} / 200</span>
        </div>
      </div>
    </div>
  );
};
