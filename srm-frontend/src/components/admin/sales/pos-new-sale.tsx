'use client';

import React, { useMemo, useState } from 'react';
import {
  Barcode,
  ChevronUp,
  LayoutGrid,
  List,
  Minus,
  PauseCircle,
  Plus,
  Search,
  User,
  Wrench,
  X,
  ZoomIn,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  POS_CATEGORIES,
  formatSaleLkr,
  type CartItem,
  type PosProduct,
} from './sales-data';

function ProductThumb({
  visual,
  size = 'lg',
}: {
  visual: PosProduct['visual'];
  size?: 'sm' | 'lg';
}) {
  const isSmall = size === 'sm';
  const boxClass = isSmall ? 'h-9 w-9 rounded-[9px]' : 'h-[110px] w-full rounded-[14px]';

  switch (visual) {
    case 'oled':
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#F2F5F6]`}>
          <div
            className={`${isSmall ? 'h-6 w-4 rounded-[3px]' : 'h-[76px] w-[42px] rounded-[7px]'} bg-gradient-to-br from-[#0F2C33] via-[#047C8B] to-[#F5921E] ring-2 ring-[#1F2937]/20`}
          />
        </div>
      );
    case 'charger':
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#F2F5F6]`}>
          <div
            className={`${isSmall ? 'h-5 w-5 rounded-[4px]' : 'h-[58px] w-[52px] rounded-[10px]'} flex items-center justify-center bg-white shadow-sm ring-1 ring-[#E5ECEE]`}
          >
            <span className={`${isSmall ? 'text-[9px]' : 'text-[20px]'} font-bold text-[#02A9B7]`}>
              ⚡
            </span>
          </div>
        </div>
      );
    case 'cable':
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#F2F5F6]`}>
          <div
            className={`${isSmall ? 'h-5 w-5 border-2' : 'h-[56px] w-[56px] border-[4px]'} rounded-full border-white shadow-sm ring-1 ring-[#D9E3E5]`}
          />
        </div>
      );
    case 'battery':
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#F2F5F6]`}>
          <div
            className={`${isSmall ? 'h-4 w-6 rounded-[2px]' : 'h-[40px] w-[66px] rounded-[6px]'} flex items-center justify-center bg-[#E4E9EB] ring-1 ring-[#C9D3D6]`}
          >
            <span className={`${isSmall ? 'h-1.5 w-2.5' : 'h-2.5 w-5'} rounded-[1px] bg-[#6B7280]`} />
          </div>
        </div>
      );
    case 'glass':
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#F2F5F6]`}>
          <div
            className={`${isSmall ? 'h-6 w-4 rounded-[3px]' : 'h-[72px] w-[42px] rounded-[7px]'} border-2 border-[#D4DFE2] bg-white/80`}
          />
        </div>
      );
    case 'case':
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#F2F5F6]`}>
          <div
            className={`${isSmall ? 'h-6 w-4 rounded-[3px]' : 'h-[72px] w-[42px] rounded-[8px]'} relative bg-[#1F2426]`}
          >
            <span
              className={`${isSmall ? 'h-1.5 w-1.5 left-0.5 top-0.5' : 'h-4 w-4 left-1.5 top-1.5'} absolute rounded-full bg-[#3A4144]`}
            />
          </div>
        </div>
      );
    case 'toolkit':
      return (
        <div className={`${boxClass} flex items-center justify-center gap-1 bg-[#F2F5F6]`}>
          <span className={`${isSmall ? 'h-4 w-0.5' : 'h-14 w-1.5'} rounded-full bg-[#038593]`} />
          <span className={`${isSmall ? 'h-5 w-0.5' : 'h-16 w-1.5'} rounded-full bg-[#F5921E]`} />
          <span className={`${isSmall ? 'h-4 w-0.5' : 'h-14 w-1.5'} rounded-full bg-[#02A9B7]`} />
          <span className={`${isSmall ? 'h-3 w-0.5' : 'h-11 w-1.5'} rounded-full bg-[#374151]`} />
        </div>
      );
    case 'earbuds':
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#F2F5F6]`}>
          <div
            className={`${isSmall ? 'h-4 w-6 rounded-[4px]' : 'h-[40px] w-[58px] rounded-[12px]'} flex items-center justify-center gap-1.5 bg-white shadow-sm ring-1 ring-[#DCE5E7]`}
          >
            <span className={`${isSmall ? 'h-1.5 w-1.5' : 'h-3 w-3'} rounded-full bg-[#CBD5D7]`} />
            <span className={`${isSmall ? 'h-1.5 w-1.5' : 'h-3 w-3'} rounded-full bg-[#CBD5D7]`} />
          </div>
        </div>
      );
    case 'powerbank':
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#F2F5F6]`}>
          <div
            className={`${isSmall ? 'h-6 w-4 rounded-[3px]' : 'h-[70px] w-[42px] rounded-[7px]'} relative bg-[#7C8284]`}
          >
            <span className="absolute bottom-2 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-[#02A9B7]" />
          </div>
        </div>
      );
    case 'holder':
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#FDF1E0]`}>
          <span className={`${isSmall ? 'text-[13px]' : 'text-[30px]'} text-[#F5921E]`}>
            🔌
          </span>
        </div>
      );
    case 'lcd':
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#F2F5F6]`}>
          <div
            className={`${isSmall ? 'h-6 w-4 rounded-[3px]' : 'h-[74px] w-[42px] rounded-[7px]'} bg-[#171A1C] ring-2 ring-[#2C3336]`}
          />
        </div>
      );
    default:
      return (
        <div className={`${boxClass} flex items-center justify-center bg-[#E8F6F7]`}>
          <div
            className={`${isSmall ? 'h-4 w-5 rounded-[2px]' : 'h-[36px] w-[46px] rounded-[6px]'} border-2 border-[#038593]/50 bg-[#02A9B7]/15`}
          />
        </div>
      );
  }
}

interface PosNewSaleProps {
  products?: PosProduct[];
  isLoading?: boolean;
  cart: CartItem[];
  onAddProduct: (product: PosProduct) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onHoldSale: (note: string, discountAmount: number) => void;
  onCharge: (total: number) => void;
}

export const PosNewSale: React.FC<PosNewSaleProps> = ({
  products = [],
  isLoading = false,
  cart,
  onAddProduct,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onHoldSale,
  onCharge,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [discountMode, setDiscountMode] = useState<'%' | 'LKR'>('LKR');
  const [discountValue, setDiscountValue] = useState(0);
  const [note, setNote] = useState('');
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category === 'Frequent' && !p.frequent) return false;
      if (category !== 'All' && category !== 'Frequent' && p.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  const qtyById = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cart) map[item.product.id] = item.quantity;
    return map;
  }, [cart]);

  const totalItemsCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );
  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart],
  );
  const discountAmount = useMemo(() => {
    if (!discountValue) return 0;
    if (discountMode === '%') {
      return Math.min(subtotal, Math.round((subtotal * discountValue) / 100));
    }
    return Math.min(subtotal, discountValue);
  }, [subtotal, discountMode, discountValue]);
  const total = Math.max(0, subtotal - discountAmount);

  const isCartVisible = cart.length > 0;

  const handleHoldClick = () => {
    if (cart.length === 0) return;
    onHoldSale(note, discountAmount);
    setNote('');
    setDiscountValue(0);
    setMobileCartOpen(false);
    toast.success('Sale placed on hold');
  };

  const handleChargeClick = () => {
    if (cart.length === 0) return;
    onCharge(total);
    setNote('');
    setDiscountValue(0);
    setMobileCartOpen(false);
    toast.success(`Charged ${formatSaleLkr(total)} successfully!`);
  };

  const cartPanel = (
    <div className="flex h-full flex-col rounded-[22px] border border-[#E2ECEE] bg-white p-5 shadow-[0_10px_28px_rgba(3,133,147,0.08)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-[16px] font-bold text-[#038593]">Current sale</h2>
          <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[11px] font-semibold text-[#038593]">
            {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
          </span>
        </div>
        <button
          type="button"
          onClick={onClearCart}
          className="text-[12px] font-semibold text-[#038593] hover:underline"
        >
          Clear cart
        </button>
      </div>

      {/* Customer row */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F6] px-3 py-1 text-[11.5px] font-medium text-[#4B5563]">
          <User className="h-3.5 w-3.5" aria-hidden="true" />
          Walk-in customer
        </span>
        <button
          type="button"
          onClick={() => toast.info('Customer picker ready for integration')}
          className="text-[12px] font-semibold text-[#038593] hover:underline"
        >
          Add customer
        </button>
      </div>

      {/* From repair job button */}
      <button
        type="button"
        onClick={() => toast.info('Select a repair job to import its parts')}
        className="mt-3 flex h-[38px] w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#038593] bg-white text-[12.5px] font-semibold text-[#038593] transition-colors hover:bg-[#E8F6F7]"
      >
        <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
        <span>From repair job</span>
      </button>

      {/* Cart Items */}
      <ul className="mt-4 flex-1 divide-y divide-[#EEF3F4] overflow-y-auto pr-0.5">
        {cart.map(({ product, quantity }) => (
          <li key={product.id} className="flex items-start gap-2.5 py-3">
            <ProductThumb visual={product.visual} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="line-clamp-2 text-[12.5px] font-semibold leading-snug text-[#038593]">
                  {product.name}
                </p>
                <button
                  type="button"
                  onClick={() => onRemoveItem(product.id)}
                  aria-label={`Remove ${product.name}`}
                  className="shrink-0 text-[#6B7280] hover:text-[#DC2626]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-0.5 text-[11px] text-[#6B7280]">
                {formatSaleLkr(product.price)}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(product.id, -1)}
                    aria-label="Decrease quantity"
                    className="flex h-6 w-6 items-center justify-center rounded-[6px] border border-[#DCE6E8] text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-6 text-center text-[12.5px] font-bold text-[#1F2937]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(product.id, 1)}
                    aria-label="Increase quantity"
                    className="flex h-6 w-6 items-center justify-center rounded-[6px] border border-[#DCE6E8] text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <span className="text-[12.5px] font-bold text-[#038593]">
                  {(product.price * quantity).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Totals */}
      <div className="mt-3 space-y-1.5 border-t border-[#EEF3F4] pt-3 text-[12.5px]">
        <div className="flex justify-between text-[#4B5563]">
          <span>Subtotal</span>
          <span className="font-semibold text-[#1F2937]">{formatSaleLkr(subtotal)}</span>
        </div>
        <div className="flex justify-between text-[#4B5563]">
          <span>Discount</span>
          <span className="font-semibold text-[#1F2937]">
            {discountAmount > 0 ? `- ${formatSaleLkr(discountAmount)}` : 'LKR 0.00'}
          </span>
        </div>
        <div className="flex justify-between text-[#4B5563]">
          <span>VAT 0%</span>
          <span className="font-semibold text-[#1F2937]">LKR 0.00</span>
        </div>
        <div className="flex items-baseline justify-between pt-2">
          <span className="text-[13.5px] font-bold text-[#038593]">Total</span>
          <span className="text-[20px] font-bold tracking-[-0.02em] text-[#038593]">
            {formatSaleLkr(total)}
          </span>
        </div>
      </div>

      {/* Discount Controls */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[12px] text-[#4B5563]">Add discount</span>
        <div className="flex items-center gap-1.5">
          {(['%', 'LKR'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setDiscountMode(m);
                setDiscountValue((prev) => (prev === 0 ? (m === '%' ? 5 : 500) : 0));
              }}
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                discountMode === m && discountValue > 0
                  ? 'border-[#0297A5] bg-[#E8F6F7] text-[#038593]'
                  : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Note */}
      <div className="relative mt-3">
        <input
          type="text"
          maxLength={200}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add note (optional)"
          className="h-[38px] w-full rounded-[10px] border border-[#DCE6E8] bg-[#FCFDFE] pl-3 pr-12 text-[12px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/20"
        />
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#6B7280]">
          {note.length}/200
        </span>
      </div>

      {/* Hold / Charge Buttons */}
      <div className="mt-3 grid grid-cols-[auto_1fr] gap-2.5">
        <button
          type="button"
          onClick={handleHoldClick}
          className="inline-flex h-[46px] items-center justify-center gap-1.5 rounded-[12px] border border-[#038593] bg-white px-4 text-[13.5px] font-semibold text-[#038593] transition-colors hover:bg-[#E8F6F7]"
        >
          <PauseCircle className="h-4 w-4" />
          <span>Hold</span>
        </button>

        <button
          type="button"
          onClick={handleChargeClick}
          className="flex h-[46px] items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] transition-colors hover:bg-[#02717D]"
        >
          Charge {formatSaleLkr(total)}
        </button>
      </div>
      <p className="mt-2 hidden text-center text-[10.5px] text-[#6B7280] lg:block">
        F8 Hold · F9 Charge
      </p>
    </div>
  );

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      {/* Left Catalog Column */}
      <div className="min-w-0 flex-1">
        {/* Search + Barcode */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search or scan item name, SKU or barcode"
              className="h-[44px] w-full rounded-[12px] border border-[#DCE6E8] bg-white pl-10 pr-12 text-[13px] text-[#1F2937] placeholder:text-[#6B7280] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/20"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[#DCE6E8] bg-[#F8FBFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280] lg:inline-block">
              F2
            </kbd>
          </div>

          <button
            type="button"
            onClick={() => toast.info('Barcode scanner ready')}
            aria-label="Scan barcode"
            className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[12px] border border-[#CFE7E9] bg-[#E8F6F7] text-[#038593] hover:bg-[#D5EEF0]"
          >
            <Barcode className="h-5 w-5" />
          </button>
        </div>

        {/* Category Filter Pills + View Toggle */}
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {POS_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                    active
                      ? 'border-[#0297A5] bg-[#E8F6F7] text-[#038593]'
                      : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]'
                  }`}
                >
                  {active && <Check className="h-3 w-3" strokeWidth={2.6} />}
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden shrink-0 items-center rounded-[10px] border border-[#DCE6E8] bg-white p-0.5 sm:inline-flex">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`flex h-7 w-7 items-center justify-center rounded-[7px] ${
                viewMode === 'grid'
                  ? 'bg-[#E6F6F7] text-[#038593]'
                  : 'text-[#6B7280] hover:text-[#038593]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`flex h-7 w-7 items-center justify-center rounded-[7px] ${
                viewMode === 'list'
                  ? 'bg-[#E6F6F7] text-[#038593]'
                  : 'text-[#6B7280] hover:text-[#038593]'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Product Cards Grid / List */}
        {isLoading ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-[18px] border border-[#E4ECEE] bg-white p-3"
              >
                <div className="h-[110px] w-full rounded-[14px] bg-[#EBF2F3]" />
                <div className="mt-3 h-3.5 w-3/4 rounded bg-[#EBF2F3]" />
                <div className="mt-2 h-3 w-1/2 rounded bg-[#F1F5F6]" />
                <div className="mt-3 h-4 w-2/3 rounded bg-[#E6F6F7]" />
              </div>
            ))}
          </div>
        ) : viewMode === 'grid' ? (
          <div
            className={`mt-4 grid grid-cols-2 gap-3 sm:gap-4 ${
              isCartVisible ? 'md:grid-cols-3 xl:grid-cols-4' : 'md:grid-cols-4 xl:grid-cols-5'
            }`}
          >
            {filteredProducts.map((product) => {
              const qty = qtyById[product.id] ?? 0;
              const isOut = product.stock === 0;
              const isLow = product.stock > 0 && product.stock <= 3;

              return (
                <button
                  key={product.id}
                  type="button"
                  disabled={isOut}
                  onClick={() => onAddProduct(product)}
                  className={`group relative flex flex-col justify-between rounded-[18px] border p-2.5 text-left transition-all sm:p-3 ${
                    isOut
                      ? 'cursor-not-allowed border-[#E4ECEE] bg-white opacity-75'
                      : qty > 0
                        ? 'border-[1.5px] border-[#0297A5] bg-white shadow-[0_4px_14px_rgba(3,133,147,0.08)]'
                        : 'border-[#E4ECEE] bg-white hover:border-[#02A9B7] hover:shadow-sm'
                  }`}
                >
                  {/* Top visual box */}
                  <div className="relative">
                    <ProductThumb visual={product.visual} />

                    {/* Quantity badge */}
                    {qty > 0 && (
                      <span className="absolute right-2 top-2 flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#038593] px-1.5 text-[11px] font-bold text-white shadow-sm">
                        {qty}
                      </span>
                    )}

                    {/* Low / Out of stock badge */}
                    {qty === 0 && isLow && (
                      <span className="absolute left-2 top-2 rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10px] font-bold text-[#B45309]">
                        Low {product.stock}
                      </span>
                    )}
                    {isOut && (
                      <span className="absolute left-2 top-2 rounded-full bg-[#FDECEC] px-2 py-0.5 text-[10px] font-bold text-[#DC2626]">
                        • Out of stock
                      </span>
                    )}

                    {/* Zoom icon */}
                    <span className="absolute bottom-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#038593] shadow-sm">
                      <ZoomIn className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {/* Metadata */}
                  <div className="mt-2.5">
                    <p className="line-clamp-2 min-h-[34px] text-[12.5px] font-semibold leading-snug text-[#038593]">
                      {product.name}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-[#6B7280]">{product.sku}</p>
                    <p className="mt-1 text-[13px] font-bold text-[#038593]">
                      {formatSaleLkr(product.price)}
                    </p>

                    <span
                      className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isOut
                          ? 'bg-[#FDECEC] text-[#DC2626]'
                          : 'bg-[#F1F5F6] text-[#4B5563]'
                      }`}
                    >
                      {isOut ? 'Out of stock' : `In stock ${product.stock}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#EEF3F4] rounded-[18px] border border-[#E4ECEE] bg-white">
            {filteredProducts.map((product) => {
              const qty = qtyById[product.id] ?? 0;
              const isOut = product.stock === 0;
              return (
                <button
                  key={product.id}
                  type="button"
                  disabled={isOut}
                  onClick={() => onAddProduct(product)}
                  className="flex w-full items-center justify-between gap-3 p-3.5 text-left hover:bg-[#F8FCFC] disabled:opacity-60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <ProductThumb visual={product.visual} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#038593]">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        {product.sku} · {isOut ? 'Out of stock' : `In stock ${product.stock}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {qty > 0 && (
                      <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#038593] px-1.5 text-[11px] font-bold text-white">
                        {qty}
                      </span>
                    )}
                    <span className="text-[13px] font-bold text-[#038593]">
                      {formatSaleLkr(product.price)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Right Cart Panel — opens automatically when at least 1 product is selected */}
      {isCartVisible && (
        <aside
          aria-label="Current sale cart"
          className="hidden lg:sticky lg:top-5 lg:block lg:w-[330px] lg:shrink-0 xl:w-[356px]"
        >
          {cartPanel}
        </aside>
      )}

      {/* Mobile Floating Cart Bar */}
      {isCartVisible && (
        <>
          <div className="h-20 lg:hidden" aria-hidden="true" />
          <div className="fixed inset-x-4 bottom-4 z-30 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileCartOpen(true)}
              className="flex h-[54px] w-full items-center justify-between rounded-full bg-[#038593] px-5 text-white shadow-[0_10px_28px_rgba(3,133,147,0.3)]"
            >
              <span className="text-[13.5px] font-semibold">
                {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
              </span>
              <span className="inline-flex items-center gap-2 text-[15px] font-bold">
                {formatSaleLkr(total)}
                <ChevronUp className="h-4 w-4" />
              </span>
            </button>
          </div>
        </>
      )}

      {/* Mobile Cart Bottom Sheet */}
      {mobileCartOpen && isCartVisible && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/35 backdrop-blur-[2px] lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileCartOpen(false);
          }}
        >
          <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-[24px] bg-white p-3">
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#DCE6E8]" />
            {cartPanel}
          </div>
        </div>
      )}
    </div>
  );
};
