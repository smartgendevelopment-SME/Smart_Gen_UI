'use client';

import React, { useState } from 'react';
import { DATE_RANGE_OPTIONS, type DateRangeKey } from '../overview-data';
import {
  DateRangePopover,
  formatRangeChip,
  type CustomDateRange,
} from './date-range-popover';

interface DateRangeSelectorProps {
  dateRange: DateRangeKey;
  onDateRangeChange: (range: DateRangeKey) => void;
  customDateRange?: CustomDateRange | null;
  onCustomDateRangeChange?: (range: CustomDateRange) => void;
  /** 'solid' = #038593 active pill (header/sales/repairs), 'soft' = #E6F6F7 active pill (audit log) */
  variant?: 'solid' | 'soft';
  className?: string;
}

export const DateRangeSelector: React.FC<DateRangeSelectorProps> = ({
  dateRange,
  onDateRangeChange,
  customDateRange,
  onCustomDateRangeChange,
  variant = 'solid',
  className = '',
}) => {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [internalCustom, setInternalCustom] = useState<CustomDateRange | null>(null);
  const effectiveCustom = customDateRange ?? internalCustom;

  return (
    <div
      className={`relative inline-flex w-fit items-center gap-1 rounded-[10px] border border-[#E6ECEE] bg-white p-1 shadow-[0_1px_2px_rgba(3,133,147,0.03)] ${className}`}
    >
      {DATE_RANGE_OPTIONS.map((opt) => {
        const isActive = dateRange === opt.key;
        const isCustom = opt.key === 'custom';
        const activeCls =
          variant === 'soft'
            ? 'bg-[#E6F6F7] text-[#038593]'
            : 'bg-[#038593] text-white shadow-sm';
        const idleCls =
          variant === 'soft'
            ? 'text-[#4B5563] hover:text-[#038593]'
            : 'text-[#4B5563] hover:bg-[#F3F8F8] hover:text-[#038593]';

        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => {
              if (isCustom) {
                setCalendarOpen((prev) => !prev);
              } else {
                setCalendarOpen(false);
                onDateRangeChange(opt.key);
              }
            }}
            className={`rounded-[7px] px-3 py-1.5 text-[12px] font-semibold transition-colors ${
              isActive ? activeCls : idleCls
            }`}
          >
            {isCustom && dateRange === 'custom' && effectiveCustom
              ? formatRangeChip(effectiveCustom)
              : opt.label}
          </button>
        );
      })}

      <DateRangePopover
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        value={effectiveCustom}
        onApply={(range) => {
          setInternalCustom(range);
          onCustomDateRangeChange?.(range);
          onDateRangeChange('custom');
        }}
      />
    </div>
  );
};
