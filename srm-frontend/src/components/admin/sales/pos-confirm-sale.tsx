'use client';

import React, { useMemo, useState } from 'react';
import {
  Banknote,
  Building2,
  Check,
  ChevronLeft,
  CreditCard,
  Landmark,
  Plus,
  Trash2,
  User,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  SRI_LANKAN_BANKS,
  computeItemDiscount,
  formatSaleLkr,
  type CartItem,
  type PosCustomerSelection,
} from './sales-data';

export interface PaymentLegInput {
  id: string;
  method: 'CASH' | 'CARD' | 'BANK_TRANSFER';
  amount: string;
  bankName: string;
  referenceLast4: string;
}

interface PosConfirmSaleProps {
  branchName: string;
  cart: CartItem[];
  customer: PosCustomerSelection;
  onChangeCustomer: () => void;
  subtotal: number;
  itemDiscounts: number;
  orderDiscount: number;
  vatAmount: number;
  totalDue: number;
  note: string;
  onNoteChange: (val: string) => void;
  onBackToCart: () => void;
  isSubmitting: boolean;
  onConfirmSale: (payments: Array<{
    method: 'CASH' | 'CARD' | 'BANK_TRANSFER';
    amount: number;
    bankName?: string;
    referenceLast4?: string;
  }>) => void;
}

export const PosConfirmSale: React.FC<PosConfirmSaleProps> = ({
  branchName,
  cart,
  customer,
  onChangeCustomer,
  subtotal,
  itemDiscounts,
  orderDiscount,
  vatAmount,
  totalDue,
  note,
  onNoteChange,
  onBackToCart,
  isSubmitting,
  onConfirmSale,
}) => {
  const [showAllItems, setShowAllItems] = useState(false);
  const [legs, setLegs] = useState<PaymentLegInput[]>([
    {
      id: 'leg-1',
      method: 'CASH',
      amount: String(totalDue),
      bankName: SRI_LANKAN_BANKS[0],
      referenceLast4: '',
    },
  ]);

  const totalTendered = useMemo(
    () => legs.reduce((s, l) => s + Math.max(0, Number(l.amount || 0)), 0),
    [legs],
  );
  const changeDue = Math.max(0, totalTendered - totalDue);
  const remainingDue = Math.max(0, totalDue - totalTendered);

  const visibleItems = showAllItems ? cart : cart.slice(0, 3);

  const updateLeg = (id: string, patch: Partial<PaymentLegInput>) => {
    setLegs((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const addSplitLeg = () => {
    const rem = Math.max(0, totalDue - totalTendered);
    setLegs((prev) => [
      ...prev,
      {
        id: `leg-${Date.now()}`,
        method: 'CARD',
        amount: rem > 0 ? String(rem) : '0',
        bankName: SRI_LANKAN_BANKS[0],
        referenceLast4: '',
      },
    ]);
  };

  const removeLeg = (id: string) => {
    setLegs((prev) => (prev.length <= 1 ? prev : prev.filter((l) => l.id !== id)));
  };

  const handleSubmit = () => {
    if (totalTendered < totalDue) {
      toast.error(`Amount received is short by ${formatSaleLkr(remainingDue)}`);
      return;
    }
    for (const l of legs) {
      if (Number(l.amount || 0) <= 0) {
        toast.error('Each payment method amount must be greater than zero');
        return;
      }
      if ((l.method === 'CARD' || l.method === 'BANK_TRANSFER') && !l.bankName) {
        toast.error('Please select a bank for Card / Bank Transfer');
        return;
      }
    }
    onConfirmSale(
      legs.map((l) => ({
        method: l.method,
        amount: Number(l.amount || 0),
        ...(l.method !== 'CASH'
          ? {
              bankName: l.bankName,
              referenceLast4: l.referenceLast4.trim() || undefined,
            }
          : {}),
      })),
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToCart}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#038593] hover:underline"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to cart</span>
        </button>

        <div className="flex items-center gap-2 text-[12px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6F7] px-3 py-1 font-semibold text-[#038593]">
            <Building2 className="h-3.5 w-3.5" />
            {branchName === 'All branches' ? 'Colombo' : branchName}
          </span>
          <span className="font-semibold text-[#6B7280]">Step 2 of 2 · Confirm &amp; Pay</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Items, Customer, Notes */}
        <div className="space-y-5 lg:col-span-7">
          {/* Review Items */}
          <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-bold text-[#1F2937]">Review items</h2>
                <span className="rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-bold text-[#038593]">
                  {cart.reduce((s, c) => s + c.quantity, 0)} items
                </span>
              </div>
              <button
                type="button"
                onClick={onBackToCart}
                className="text-[12.5px] font-semibold text-[#038593] hover:underline"
              >
                Edit cart
              </button>
            </div>

            <ul className="mt-4 divide-y divide-[#EEF3F4]">
              {visibleItems.map((item) => {
                const disc = computeItemDiscount(item);
                const net = item.product.price * item.quantity - disc;
                return (
                  <li key={item.product.id} className="flex items-start justify-between gap-3 py-3">
                    <div>
                      <p className="text-[13.5px] font-bold text-[#038593]">{item.product.name}</p>
                      <p className="text-[11.5px] text-[#6B7280]">
                        {item.quantity} × {formatSaleLkr(item.product.price)} · {item.product.sku}
                      </p>
                      {disc > 0 && (
                        <p className="mt-0.5 text-[11px] font-semibold text-[#B45309]">
                          Item discount: - {formatSaleLkr(disc)}
                          {item.discountMode === '%' && item.discountValue
                            ? ` (${item.discountValue}%)`
                            : ''}
                        </p>
                      )}
                    </div>
                    <span className="text-[13.5px] font-bold text-[#1F2937]">
                      {formatSaleLkr(net)}
                    </span>
                  </li>
                );
              })}
            </ul>

            {cart.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAllItems((p) => !p)}
                className="mt-2 text-[12px] font-semibold text-[#038593] hover:underline"
              >
                {showAllItems ? 'Show fewer items' : `Show all ${cart.length} items`}
              </button>
            )}
          </section>

          {/* Customer */}
          <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#1F2937]">Customer</h2>
              <button
                type="button"
                onClick={onChangeCustomer}
                className="text-[12.5px] font-semibold text-[#038593] hover:underline"
              >
                Change
              </button>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E6F6F7] text-[13px] font-bold text-[#038593]">
                {customer.id ? (
                  customer.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() || '')
                    .join('')
                ) : (
                  <User className="h-4 w-4" />
                )}
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-[#1F2937]">{customer.name}</p>
                <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-[#6B7280]">
                  <span>{customer.phone || 'Walk-in counter sale'}</span>
                  {customer.repairRef && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                      <Wrench className="h-3 w-3" />
                      From job {customer.repairRef}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Notes */}
          <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)]">
            <h2 className="text-[15px] font-bold text-[#1F2937]">Notes</h2>
            <div className="relative mt-3">
              <textarea
                rows={3}
                maxLength={200}
                value={note}
                onChange={(e) => onNoteChange(e.target.value)}
                placeholder="Add a note for the invoice (optional)"
                className="w-full rounded-[12px] border border-[#DCE6E8] bg-[#FCFDFE] p-3 text-[12.5px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/20"
              />
              <span className="pointer-events-none absolute bottom-2.5 right-3 text-[10.5px] text-[#6B7280]">
                {note.length}/200
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-[#6B7280]">Appears in invoice remarks only.</p>
          </section>
        </div>

        {/* Right: Totals + Payment Method + Bank Selection */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-4 rounded-[20px] border border-[#DCE6E8] bg-white p-5 shadow-[0_4px_18px_rgba(3,133,147,0.06)]">
            <h2 className="text-[15px] font-bold text-[#1F2937]">Payment</h2>

            <div className="space-y-1.5 text-[12.5px]">
              <div className="flex justify-between text-[#4B5563]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1F2937]">{formatSaleLkr(subtotal)}</span>
              </div>
              {itemDiscounts > 0 && (
                <div className="flex justify-between text-[#B45309]">
                  <span>Item discounts</span>
                  <span className="font-semibold">- {formatSaleLkr(itemDiscounts)}</span>
                </div>
              )}
              {orderDiscount > 0 && (
                <div className="flex justify-between text-[#B45309]">
                  <span>Total discount</span>
                  <span className="font-semibold">- {formatSaleLkr(orderDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4B5563]">
                <span>VAT 0%</span>
                <span className="font-semibold text-[#1F2937]">{formatSaleLkr(vatAmount)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-[14px] bg-[#E6F6F7] px-4 py-3">
              <span className="text-[13px] font-semibold text-[#038593]">Total due</span>
              <span className="text-[22px] font-bold tracking-[-0.02em] text-[#038593]">
                {formatSaleLkr(totalDue)}
              </span>
            </div>

            {/* Payment Legs */}
            <div className="space-y-3">
              {legs.map((leg, idx) => (
                <div
                  key={leg.id}
                  className="space-y-3 rounded-[14px] border border-[#E6ECEE] bg-[#FBFDFE] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold text-[#374151]">
                      {legs.length > 1 ? `Payment method ${idx + 1}` : 'Payment method'}
                    </span>
                    {legs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLeg(leg.id)}
                        className="text-[#DC2626] hover:underline"
                        aria-label="Remove payment method"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Method pills */}
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { key: 'CASH', label: 'Cash', Icon: Banknote },
                        { key: 'CARD', label: 'Card', Icon: CreditCard },
                        { key: 'BANK_TRANSFER', label: 'Transfer', Icon: Landmark },
                      ] as const
                    ).map(({ key, label, Icon }) => {
                      const active = leg.method === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => updateLeg(leg.id, { method: key })}
                          className={`inline-flex h-[38px] items-center justify-center gap-1.5 rounded-[10px] border text-[12px] font-semibold transition-colors ${
                            active
                              ? 'border-[#0297A5] bg-[#E8F6F7] text-[#038593]'
                              : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{label}</span>
                          {active && <Check className="h-3 w-3" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Bank selection when Card or Transfer */}
                  {(leg.method === 'CARD' || leg.method === 'BANK_TRANSFER') && (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#4B5563]">
                          Bank ({leg.method === 'CARD' ? 'Card POS' : 'Bank Transfer'})
                        </label>
                        <select
                          value={leg.bankName}
                          onChange={(e) => updateLeg(leg.id, { bankName: e.target.value })}
                          className="h-[36px] w-full rounded-[9px] border border-[#DCE6E8] bg-white px-2.5 text-[12px] font-medium text-[#1F2937] focus:border-[#038593] focus:outline-none"
                        >
                          {SRI_LANKAN_BANKS.map((bank) => (
                            <option key={bank} value={bank}>
                              {bank}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#4B5563]">
                          {leg.method === 'CARD' ? 'Card last 4 digits' : 'Transfer ref'}
                        </label>
                        <input
                          type="text"
                          maxLength={16}
                          value={leg.referenceLast4}
                          onChange={(e) => updateLeg(leg.id, { referenceLast4: e.target.value })}
                          placeholder={leg.method === 'CARD' ? 'e.g. 4821' : 'e.g. TRF-902'}
                          className="h-[36px] w-full rounded-[9px] border border-[#DCE6E8] bg-white px-2.5 text-[12px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#038593] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* Amount */}
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#4B5563]">
                      Amount received (LKR)
                    </label>
                    <div className="flex items-center overflow-hidden rounded-[10px] border border-[#DCE6E8] bg-white focus-within:border-[#038593]">
                      <span className="bg-[#F3F8F8] px-3 py-2 text-[12px] font-semibold text-[#6B7280]">
                        LKR
                      </span>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={leg.amount}
                        onChange={(e) => updateLeg(leg.id, { amount: e.target.value })}
                        className="h-[38px] w-full px-3 text-[14px] font-bold text-[#038593] focus:outline-none"
                      />
                    </div>

                    {leg.method === 'CASH' && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateLeg(leg.id, { amount: String(totalDue) })}
                          className="rounded-full border border-[#DCE6E8] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#038593] hover:bg-[#E8F6F7]"
                        >
                          Exact
                        </button>
                        {[500, 1000, 5000].map((inc) => (
                          <button
                            key={inc}
                            type="button"
                            onClick={() =>
                              updateLeg(leg.id, {
                                amount: String(Number(leg.amount || 0) + inc),
                              })
                            }
                            className="rounded-full border border-[#DCE6E8] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]"
                          >
                            +{inc.toLocaleString()}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addSplitLeg}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#038593] hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add another method (split payment)</span>
              </button>
            </div>

            {changeDue > 0 && (
              <div className="flex items-center justify-between rounded-[12px] bg-[#E6F6F7] px-4 py-2.5">
                <span className="text-[12.5px] font-semibold text-[#038593]">Change due</span>
                <span className="text-[18px] font-bold text-[#038593]">
                  {formatSaleLkr(changeDue)}
                </span>
              </div>
            )}

            {remainingDue > 0 && (
              <div className="rounded-[12px] bg-[#FDF1E0] px-3.5 py-2 text-[12px] font-semibold text-[#B45309]">
                Remaining balance to allocate: {formatSaleLkr(remainingDue)}
              </div>
            )}

            <button
              type="button"
              disabled={isSubmitting || remainingDue > 0}
              onClick={handleSubmit}
              className="flex h-[46px] w-full items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] transition-colors hover:bg-[#02717D] disabled:opacity-50"
            >
              {isSubmitting ? 'Completing sale…' : `Complete sale · ${formatSaleLkr(totalDue)}`}
            </button>

            <button
              type="button"
              onClick={onBackToCart}
              className="flex h-[40px] w-full items-center justify-center rounded-[12px] border border-[#DCE6E8] bg-white text-[13px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
            >
              Back to cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
