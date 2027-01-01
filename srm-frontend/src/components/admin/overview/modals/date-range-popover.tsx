'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface CustomDateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

interface DateRangePopoverProps {
  open: boolean;
  onClose: () => void;
  value: CustomDateRange | null;
  onApply: (range: CustomDateRange) => void;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatShort(iso: string): string {
  if (!iso) return 'Select date';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRangeChip(range: CustomDateRange | null): string {
  if (!range?.startDate || !range?.endDate) return 'Custom';
  const fmt = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return iso;
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
    });
  };
  return `${fmt(range.startDate)} – ${fmt(range.endDate)}`;
}

export const DateRangePopover: React.FC<DateRangePopoverProps> = ({
  open,
  onClose,
  value,
  onApply,
}) => {
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [draftStart, setDraftStart] = useState<string>(value?.startDate ?? '');
  const [draftEnd, setDraftEnd] = useState<string>(value?.endDate ?? '');

  React.useEffect(() => {
    if (open) {
      setDraftStart(value?.startDate ?? '');
      setDraftEnd(value?.endDate ?? '');
      if (value?.endDate) {
        const [y, m] = value.endDate.split('-').map(Number);
        if (y && m) setViewMonth(new Date(y, m - 1, 1));
      }
    }
  }, [open, value]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Monday-start offset (0=Mon .. 6=Sun)
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      const prev = new Date(year, month, -i);
      cells.push({ iso: toIso(prev), day: prev.getDate(), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const cur = new Date(year, month, d);
      cells.push({ iso: toIso(cur), day: d, inMonth: true });
    }
    while (cells.length < 42) {
      const nextDay = cells.length - (startOffset + daysInMonth) + 1;
      const nxt = new Date(year, month + 1, nextDay);
      cells.push({ iso: toIso(nxt), day: nxt.getDate(), inMonth: false });
    }
    return cells;
  }, [viewMonth]);

  if (!open) return null;

  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handleDayClick = (iso: string) => {
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(iso);
      setDraftEnd('');
      return;
    }
    if (iso < draftStart) {
      setDraftEnd(draftStart);
      setDraftStart(iso);
    } else {
      setDraftEnd(iso);
    }
  };

  const canApply = Boolean(draftStart && draftEnd);

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[1px] lg:bg-transparent lg:backdrop-blur-none"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Select custom date range"
        className="fixed inset-x-4 top-1/2 z-50 -translate-y-1/2 rounded-[18px] border border-[#E2ECEE] bg-white p-4 shadow-[0_18px_42px_rgba(3,133,147,0.18)] lg:absolute lg:inset-x-auto lg:right-0 lg:top-[44px] lg:w-[320px] lg:translate-y-0"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2 text-[14px] font-bold text-[#038593]">
            <Calendar className="h-4 w-4" />
            <span>Custom date range</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#F3F8F8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selected Range Display */}
        <div className="grid grid-cols-2 gap-2 rounded-[12px] bg-[#F4FAFA] p-2 text-[11.5px]">
          <div className="rounded-[8px] bg-white px-2.5 py-1.5 ring-1 ring-[#E2ECEE]">
            <p className="text-[10px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">Start</p>
            <p className="font-semibold text-[#038593]">{formatShort(draftStart)}</p>
          </div>
          <div className="rounded-[8px] bg-white px-2.5 py-1.5 ring-1 ring-[#E2ECEE]">
            <p className="text-[10px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">End</p>
            <p className="font-semibold text-[#038593]">{formatShort(draftEnd)}</p>
          </div>
        </div>

        {/* Month Navigation */}
        <div className="mt-3 flex items-center justify-between px-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() =>
              setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
            }
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#E2ECEE] text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[13px] font-bold text-[#1F2937]">{monthLabel}</span>
          <button
            type="button"
            aria-label="Next month"
            onClick={() =>
              setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
            }
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#E2ECEE] text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="mt-2.5 grid grid-cols-7 text-center text-[10.5px] font-bold uppercase text-[#6B7280]">
          {WEEKDAYS.map((w) => (
            <span key={w} className="py-1">
              {w}
            </span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-[12px]">
          {calendarDays.map((cell) => {
            const isStart = draftStart === cell.iso;
            const isEnd = draftEnd === cell.iso;
            const inRange =
              draftStart && draftEnd && cell.iso > draftStart && cell.iso < draftEnd;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => handleDayClick(cell.iso)}
                className={`h-8 w-full font-semibold transition-colors ${
                  isStart || isEnd
                    ? 'rounded-[8px] bg-[#038593] text-white shadow-sm'
                    : inRange
                      ? 'bg-[#E6F6F7] text-[#038593]'
                      : cell.inMonth
                        ? 'rounded-[8px] text-[#1F2937] hover:bg-[#F3FAFA] hover:text-[#038593]'
                        : 'rounded-[8px] text-[#B8C4C6] hover:bg-[#F5F9FA]'
                }`}
              >
                {cell.day}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#EEF3F4] pt-3">
          <button
            type="button"
            onClick={() => {
              setDraftStart('');
              setDraftEnd('');
            }}
            className="rounded-[9px] px-3 py-1.5 text-[12.5px] font-semibold text-[#6B7280] hover:bg-[#F3F6F7] hover:text-[#1F2937]"
          >
            Clear
          </button>

          <button
            type="button"
            disabled={!canApply}
            onClick={() => {
              if (!canApply) return;
              onApply({ startDate: draftStart, endDate: draftEnd });
              onClose();
            }}
            className="inline-flex h-[36px] items-center justify-center rounded-[10px] bg-[#038593] px-4 text-[12.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#02717D] disabled:cursor-not-allowed disabled:bg-[#CFE0E2]"
          >
            Apply range
          </button>
        </div>
      </div>
    </>
  );
};
