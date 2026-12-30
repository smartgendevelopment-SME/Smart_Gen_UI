'use client';

import React, { useMemo, useState } from 'react';
import {
  Battery,
  Check,
  ChevronRight,
  Clock,
  Plug,
  Search,
  Shield,
  Smartphone,
  X,
} from 'lucide-react';
import { formatSaleLkr, type HeldSale, type HeldSaleItem } from './sales-data';

function HeldIcon({
  icon,
  tone = 'teal',
}: {
  icon: HeldSaleItem['icon'];
  tone?: 'teal' | 'amber' | 'slate';
}) {
  const cls =
    tone === 'amber'
      ? 'bg-[#FDF1E0] text-[#B45309]'
      : tone === 'slate'
        ? 'bg-[#EEF2F3] text-[#6B7280]'
        : 'bg-[#E6F6F7] text-[#038593]';

  return (
    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${cls}`}>
      {icon === 'screen' && <Smartphone className="h-4 w-4" />}
      {icon === 'battery' && <Battery className="h-4 w-4" />}
      {icon === 'charger' && <Plug className="h-4 w-4" />}
      {icon === 'case' && <Shield className="h-4 w-4" />}
    </span>
  );
}

type HeldFilter = 'All' | 'Mine' | 'Walk-in' | 'With customer' | 'From job';

interface HeldSalesViewProps {
  heldSales: HeldSale[];
  selectedHeldId: string | null;
  onSelectHeld: (id: string | null) => void;
  onResumeHeld: (sale: HeldSale) => void;
  onDiscardHeld: (id: string) => void;
  onDiscardExpired: () => void;
}

export const HeldSalesView: React.FC<HeldSalesViewProps> = ({
  heldSales,
  selectedHeldId,
  onSelectHeld,
  onResumeHeld,
  onDiscardHeld,
  onDiscardExpired,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<HeldFilter>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return heldSales.filter((sale) => {
      if (filter === 'Mine' && !sale.isMine) return false;
      if (filter === 'Walk-in' && !sale.isWalkIn) return false;
      if (filter === 'With customer' && sale.isWalkIn) return false;
      if (filter === 'From job' && !sale.jobCode) return false;
      if (!q) return true;
      return (
        sale.customerName.toLowerCase().includes(q) ||
        sale.items.some((i) => i.name.toLowerCase().includes(q)) ||
        sale.jobCode?.toLowerCase().includes(q)
      );
    });
  }, [heldSales, search, filter]);

  const selectedSale = useMemo(
    () => heldSales.find((s) => s.id === selectedHeldId) ?? null,
    [heldSales, selectedHeldId],
  );

  const calcTotals = (sale: HeldSale) => {
    const subtotal = sale.items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
    const vat = Math.round((subtotal - sale.discount) * sale.vatRate);
    const total = subtotal - sale.discount + vat;
    return { subtotal, vat, total };
  };

  const detailPanel = selectedSale
    ? (() => {
        const { subtotal, vat, total } = calcTotals(selectedSale);
        return (
          <div className="flex h-full flex-col rounded-[22px] border border-[#E2ECEE] bg-white p-5 shadow-[0_10px_28px_rgba(3,133,147,0.08)]">
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[#038593]">
                Held {selectedSale.heldAt}
              </h2>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    selectedSale.expiresUrgent
                      ? 'bg-[#FDF1E0] text-[#B45309]'
                      : 'bg-[#F1F5F6] text-[#4B5563]'
                  }`}
                >
                  {selectedSale.expiresLabel}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectHeld(null)}
                  aria-label="Close detail panel"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#F3F8F8] lg:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Customer Card */}
            <div className="mt-4 flex items-center gap-3 rounded-[14px] border border-[#E2ECEE] bg-[#FCFDFE] p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E6F6F7] text-[12px] font-bold text-[#038593]">
                {selectedSale.customerInitials || 'WI'}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-bold text-[#038593]">
                  {selectedSale.customerName}
                </p>
                <p className="text-[11.5px] text-[#6B7280]">
                  {selectedSale.customerPhone || 'Walk-in customer'}
                </p>
              </div>
            </div>

            {/* Note */}
            {selectedSale.note && (
              <div className="mt-3 rounded-[10px] bg-[#EEF2F3] px-3 py-2 text-[12px] text-[#4B5563]">
                {selectedSale.note}
              </div>
            )}

            {/* Items */}
            <ul className="mt-4 flex-1 divide-y divide-[#EEF3F4] overflow-y-auto">
              {selectedSale.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <HeldIcon
                      icon={item.icon}
                      tone={item.icon === 'battery' ? 'amber' : item.icon === 'charger' ? 'slate' : 'teal'}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#038593]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        {item.qty} x {formatSaleLkr(item.unitPrice)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[12.5px] font-bold text-[#038593]">
                    {formatSaleLkr(item.unitPrice * item.qty)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Totals */}
            <div className="mt-3 space-y-1.5 border-t border-[#EEF3F4] pt-3 text-[12.5px]">
              <div className="flex justify-between text-[#4B5563]">
                <span>Subtotal</span>
                <span>{formatSaleLkr(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Discount</span>
                <span>
                  {selectedSale.discount > 0
                    ? `- ${formatSaleLkr(selectedSale.discount)}`
                    : 'LKR 0.00'}
                </span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>VAT {Math.round(selectedSale.vatRate * 100)}%</span>
                <span>{formatSaleLkr(vat)}</span>
              </div>
              <div className="flex items-baseline justify-between pt-2">
                <span className="text-[13.5px] font-bold text-[#038593]">Total</span>
                <span className="text-[20px] font-bold text-[#038593]">
                  {formatSaleLkr(total)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-4 space-y-2.5">
              {!selectedSale.expired && (
                <button
                  type="button"
                  onClick={() => onResumeHeld(selectedSale)}
                  className="flex h-[48px] w-full items-center justify-center rounded-[12px] bg-[#038593] text-[14.5px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
                >
                  Resume
                </button>
              )}
              <button
                type="button"
                onClick={() => onDiscardHeld(selectedSale.id)}
                className="flex h-[46px] w-full items-center justify-center rounded-[12px] border border-[#DCE6E8] bg-white text-[14px] font-semibold text-[#038593] hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#DC2626]"
              >
                Discard
              </button>
            </div>

            <p className="mt-3 text-center text-[11px] text-[#6B7280]">
              Held sales don&apos;t reserve stock. Prices are checked when you resume.
            </p>
          </div>
        );
      })()
    : null;

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      {/* Left List */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-semibold text-[#4B5563]">
            {heldSales.filter((s) => !s.expired).length} held sales
          </span>
          <button
            type="button"
            onClick={onDiscardExpired}
            className="font-semibold text-[#038593] hover:underline"
          >
            Discard expired
          </button>
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer or item"
            className="h-[44px] w-full rounded-[12px] border border-[#DCE6E8] bg-white pl-10 pr-4 text-[13px] text-[#1F2937] placeholder:text-[#6B7280] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/20"
          />
        </div>

        {/* Filter Chips */}
        <div className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1">
          {(['All', 'Mine', 'Walk-in', 'With customer', 'From job'] as const).map((chip) => {
            const active = filter === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setFilter(chip)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                  active
                    ? 'border-[#0297A5] bg-[#E8F6F7] text-[#038593]'
                    : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]'
                }`}
              >
                {active && <Check className="h-3 w-3" strokeWidth={2.6} />}
                <span>{chip}</span>
              </button>
            );
          })}
        </div>

        {/* Cards Grid */}
        <div
          className={`mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 ${
            selectedSale ? 'xl:grid-cols-2' : 'xl:grid-cols-3'
          }`}
        >
          {filtered.map((sale) => {
            const { total } = calcTotals(sale);
            const isSelected = selectedHeldId === sale.id;
            const firstIcon = sale.items[0]?.icon ?? 'screen';

            return (
              <div
                key={sale.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectHeld(sale.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectHeld(sale.id);
                  }
                }}
                className={`cursor-pointer rounded-[18px] border p-4 transition-all ${
                  sale.expired
                    ? 'border-[#E4ECEE] bg-white/80 opacity-80'
                    : isSelected
                      ? 'border-[1.5px] border-[#0297A5] bg-[#EBF7F8] shadow-[0_6px_18px_rgba(3,133,147,0.08)]'
                      : 'border-[#E4ECEE] bg-white hover:border-[#02A9B7] hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-3">
                    <HeldIcon
                      icon={firstIcon}
                      tone={sale.needsApproval ? 'amber' : sale.expired ? 'slate' : 'teal'}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-bold text-[#038593]">
                        {sale.customerName}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        {sale.items.length} items · {sale.heldAt}
                      </p>
                      {sale.note && (
                        <p className="mt-0.5 truncate text-[11px] text-[#4B5563]">
                          {sale.note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#038593]">
                    <span>{formatSaleLkr(total)}</span>
                    {!sale.expired && (
                      <ChevronRight className="h-3.5 w-3.5 text-[#6B7280]" />
                    )}
                  </div>
                </div>

                {/* Tags + Resume/Discard */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {sale.needsApproval && (
                      <span className="rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                        Needs approval
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                        sale.expiresUrgent
                          ? 'bg-[#FDF1E0] text-[#B45309]'
                          : 'bg-[#F1F5F6] text-[#4B5563]'
                      }`}
                    >
                      {sale.expiresUrgent && <Clock className="h-3 w-3" />}
                      {sale.expiresLabel}
                    </span>
                    {sale.jobCode && (
                      <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                        From job {sale.jobCode}
                      </span>
                    )}
                  </div>

                  {isSelected && !sale.expired && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onResumeHeld(sale);
                      }}
                      className="rounded-[9px] bg-[#038593] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#02717D]"
                    >
                      Resume
                    </button>
                  )}

                  {sale.expired && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDiscardHeld(sale.id);
                      }}
                      className="rounded-[9px] border border-[#DCE6E8] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#038593] hover:bg-[#FEF2F2]"
                    >
                      Discard
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Desktop Right Detail Drawer — opens when a held sale is selected */}
      {selectedSale && (
        <aside
          aria-label="Held sale details"
          className="hidden lg:sticky lg:top-5 lg:block lg:w-[330px] lg:shrink-0 xl:w-[356px]"
        >
          {detailPanel}
        </aside>
      )}

      {/* Mobile Bottom Sheet */}
      {selectedSale && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/35 backdrop-blur-[2px] lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onSelectHeld(null);
          }}
        >
          <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-[24px] bg-white p-3">
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#DCE6E8]" />
            {detailPanel}
          </div>
        </div>
      )}
    </div>
  );
};
