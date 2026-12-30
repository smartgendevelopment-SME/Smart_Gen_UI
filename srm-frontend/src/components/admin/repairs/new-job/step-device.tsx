'use client';

import React from 'react';
import {
  AlertCircle,
  Barcode,
  Cpu,
  Laptop,
  Smartphone,
  Tablet,
} from 'lucide-react';
import {
  DEVICE_BRANDS,
  DEVICE_COLOURS,
  LEFT_WITH_DEVICE_OPTIONS,
  type DeviceType,
  type NewJobDraft,
  type ScreenLockOption,
} from './new-job-types';

interface StepDeviceProps {
  draft: NewJobDraft;
  onChange: (patch: Partial<NewJobDraft>) => void;
  onEditCustomer: () => void;
  errors: { brand?: string; model?: string; imei?: string };
}

const DEVICE_CARDS: { type: DeviceType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: 'Phone', label: 'Phone', icon: Smartphone },
  { type: 'Tablet', label: 'Tablet', icon: Tablet },
  { type: 'Laptop', label: 'Laptop', icon: Laptop },
  { type: 'Other', label: 'Other', icon: Cpu },
];

export const StepDevice: React.FC<StepDeviceProps> = ({
  draft,
  onChange,
  onEditCustomer,
  errors,
}) => {
  const toggleAccessory = (item: string) => {
    if (item === 'None') {
      onChange({ accessories: draft.accessories.includes('None') ? [] : ['None'] });
      return;
    }
    const clean = draft.accessories.filter((a) => a !== 'None');
    const exists = clean.includes(item);
    onChange({
      accessories: exists ? clean.filter((a) => a !== item) : [...clean, item],
    });
  };

  const imeiDigits = draft.imei.replace(/\D/g, '');

  return (
    <div className="space-y-5">
      {/* Selected Customer Context Pill */}
      {draft.customer && (
        <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#E4ECEE] bg-[#F5F9FA] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11px] font-bold text-[#038593]">
              {draft.customer.initials}
            </span>
            <p className="truncate text-[13px] font-semibold text-[#1F2937]">
              {draft.customer.name}{' '}
              <span className="font-normal text-[#6B7280]">{draft.customer.maskedPhone}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onEditCustomer}
            className="shrink-0 text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            Change
          </button>
        </div>
      )}

      <div>
        <p className="text-[12px] font-medium text-[#6B7280]">Step 2 of 6: Device</p>
        <h1 className="mt-1 text-[24px] font-bold leading-tight tracking-[-0.015em] text-[#038593] sm:text-[26px]">
          Which device is it?
        </h1>
        <p className="mt-1 text-[13.5px] text-[#656062]">
          Tell us what the customer brought in. The IMEI lets us check warranty and avoid duplicate jobs.
        </p>
      </div>

      {/* Device Type Cards */}
      <div>
        <p className="mb-2 text-[12.5px] font-semibold text-[#4B5563]">Device type (required)</p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {DEVICE_CARDS.map(({ type, label, icon: Icon }) => {
            const active = draft.deviceType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => onChange({ deviceType: type })}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-[12px] border py-3.5 text-[13px] font-semibold transition-all ${
                  active
                    ? 'border-[#038593] bg-[#EBF7F8] text-[#038593] shadow-[0_0_0_1px_#038593]'
                    : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7]'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'text-[#038593]' : 'text-[#6B7280]'}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand + Model */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="device-brand" className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]">
            Brand (required)
          </label>
          <select
            id="device-brand"
            value={draft.brand}
            onChange={(e) => onChange({ brand: e.target.value })}
            className={`h-[44px] w-full rounded-[11px] border bg-white px-3 text-[13.5px] text-[#1F2937] focus:outline-none focus:ring-2 ${
              errors.brand
                ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                : 'border-[#DCE6E8] focus:border-[#038593] focus:ring-[#02A9B7]/20'
            }`}
          >
            <option value="">Search or choose a brand</option>
            {DEVICE_BRANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          {errors.brand && (
            <p className="mt-1 flex items-center gap-1 text-[11.5px] text-[#DC2626]">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.brand}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="device-model" className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]">
            Model (required)
          </label>
          <input
            id="device-model"
            type="text"
            value={draft.model}
            onChange={(e) => onChange({ model: e.target.value })}
            placeholder="e.g. Galaxy A54"
            className={`h-[44px] w-full rounded-[11px] border bg-white px-3 text-[13.5px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 ${
              errors.model
                ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                : 'border-[#DCE6E8] focus:border-[#038593] focus:ring-[#02A9B7]/20'
            }`}
          />
          {errors.model ? (
            <p className="mt-1 flex items-center gap-1 text-[11.5px] text-[#DC2626]">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.model}
            </p>
          ) : (
            <p className="mt-1 text-[11.5px] text-[#6B7280]">
              Type what is written on the device if you can&apos;t find it.
            </p>
          )}
        </div>
      </div>

      {/* IMEI or Serial Number */}
      <div>
        <label htmlFor="device-imei" className="mb-1.5 block text-[12.5px] font-semibold text-[#4B5563]">
          IMEI or serial number {draft.deviceType === 'Phone' ? '(required for phones)' : '(optional)'}
        </label>
        <div className="relative flex items-center">
          <input
            id="device-imei"
            type="text"
            disabled={draft.noImeiFound}
            value={draft.imei}
            onChange={(e) => onChange({ imei: e.target.value.slice(0, 20) })}
            placeholder="35 123456 123456 7"
            className={`h-[44px] w-full rounded-[11px] border bg-white pl-3.5 pr-24 text-[13.5px] tracking-wide text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 disabled:bg-[#F3F6F7] disabled:text-[#9CA3AF] ${
              errors.imei
                ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                : 'border-[#DCE6E8] focus:border-[#038593] focus:ring-[#02A9B7]/20'
            }`}
          />
          <div className="absolute right-2 flex items-center gap-2">
            <span className="text-[11px] font-medium text-[#6B7280]">
              {imeiDigits.length} / 15
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#E6F6F7] text-[#038593]">
              <Barcode className="h-4 w-4" />
            </span>
          </div>
        </div>
        {errors.imei && (
          <p className="mt-1 flex items-center gap-1 text-[11.5px] text-[#DC2626]">
            <AlertCircle className="h-3.5 w-3.5" />
            {errors.imei}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
          <span className="text-[#6B7280]">Dial *#06# on the phone to see the IMEI.</span>
          {!draft.noImeiFound && (
            <button
              type="button"
              onClick={() => onChange({ showSecondImei: !draft.showSecondImei })}
              className="font-semibold text-[#038593] hover:underline"
            >
              {draft.showSecondImei ? '− Remove second IMEI' : '+ Dual SIM? Add a second IMEI'}
            </button>
          )}
        </div>

        {draft.showSecondImei && !draft.noImeiFound && (
          <input
            type="text"
            value={draft.imei2}
            onChange={(e) => onChange({ imei2: e.target.value.slice(0, 20) })}
            placeholder="Second IMEI (optional)"
            className="mt-2 h-[42px] w-full rounded-[11px] border border-[#DCE6E8] bg-white px-3.5 text-[13.5px] focus:border-[#038593] focus:outline-none"
          />
        )}

        <label className="mt-2.5 flex items-center gap-2 text-[12.5px] text-[#4B5563]">
          <input
            type="checkbox"
            checked={draft.noImeiFound}
            onChange={(e) =>
              onChange({
                noImeiFound: e.target.checked,
                imei: e.target.checked ? '' : draft.imei,
              })
            }
            className="h-4 w-4 rounded border-[#B9C8CC] accent-[#038593]"
          />
          <span>I can&apos;t find the IMEI or serial number</span>
        </label>
      </div>

      {/* Colour */}
      <div>
        <p className="mb-2 text-[12.5px] font-semibold text-[#4B5563]">Colour (optional)</p>
        <div className="flex flex-wrap gap-2">
          {DEVICE_COLOURS.map((c) => {
            const active = draft.colour === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ colour: active ? '' : c })}
                className={`rounded-full border px-4 py-1.5 text-[12.5px] font-semibold transition-colors ${
                  active
                    ? 'border-[#038593] bg-[#038593] text-white'
                    : 'border-[#DCE6E8] bg-white text-[#038593] hover:bg-[#F3FAFA]'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Left with the device */}
      <div>
        <p className="text-[12.5px] font-semibold text-[#4B5563]">Left with the device</p>
        <p className="mb-2 text-[11.5px] text-[#6B7280]">Record everything the customer leaves.</p>
        <div className="flex flex-wrap gap-2">
          {LEFT_WITH_DEVICE_OPTIONS.map((item) => {
            const active = draft.accessories.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleAccessory(item)}
                className={`rounded-full border px-4 py-1.5 text-[12.5px] font-semibold transition-colors ${
                  active
                    ? 'border-[#038593] bg-[#E8F6F7] text-[#038593]'
                    : 'border-[#DCE6E8] bg-white text-[#038593] hover:bg-[#F3FAFA]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Screen lock */}
      <div>
        <p className="mb-2 text-[12.5px] font-semibold text-[#4B5563]">Screen lock</p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { value: 'none', label: 'No lock' },
              { value: 'provided', label: 'Lock provided' },
              { value: 'not_provided', label: 'Lock not provided' },
            ] as { value: ScreenLockOption; label: string }[]
          ).map((opt) => {
            const active = draft.screenLock === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ screenLock: opt.value })}
                className={`rounded-full border px-4 py-1.5 text-[12.5px] font-semibold transition-colors ${
                  active
                    ? 'border-[#038593] bg-[#E8F6F7] text-[#038593]'
                    : 'border-[#DCE6E8] bg-white text-[#038593] hover:bg-[#F3FAFA]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
