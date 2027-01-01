'use client';

import React, { useMemo, useState } from 'react';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import type { CustomDateRange } from '@/components/admin/overview/modals/date-range-popover';
import { useSelectedBranch } from '@/hooks/useSelectedBranch';
import { useSelectedDepartment } from '@/hooks/useSelectedDepartment';
import {
  computeItemDiscount,
  type CartItem,
  type HeldSale,
  type PosCustomerSelection,
  type PosProduct,
  type PosReceiptData,
  type SalesTabKey,
} from './sales-data';
import {
  useCheckoutPosSaleMutation,
  useGetSalesScreenQuery,
} from '@/services/api/adminScreensApiSlice';
import { PosNewSale } from './pos-new-sale';
import { PosConfirmSale } from './pos-confirm-sale';
import { PosSaleCompleteModal } from './pos-sale-complete-modal';
import { HeldSalesView } from './held-sales-view';
import { SalesDashboardView } from './sales-dashboard-view';
import { toast } from 'sonner';

export const SalesHub: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SalesTabKey>('new-sale');
  const [selectedBranch, setSelectedBranch] = useSelectedBranch();
  const [selectedDepartment, setSelectedDepartment] = useSelectedDepartment();
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [customDateRange, setCustomDateRange] = useState<CustomDateRange | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    data: salesRes,
    isLoading: isSalesLoading,
    isFetching: isSalesFetching,
    isError: isSalesError,
    refetch: refetchSales,
  } = useGetSalesScreenQuery({
    branch: selectedBranch,
    range: dateRange,
    department: selectedDepartment,
    ...(dateRange === 'custom' && customDateRange
      ? { startDate: customDateRange.startDate, endDate: customDateRange.endDate }
      : {}),
  });

  const liveProducts: PosProduct[] = useMemo(
    () =>
      (salesRes?.data.products ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        category: p.category,
        branch: p.branch,
        price: Number(p.price ?? 0),
        stock: Number(p.stock ?? 0),
        visual:
          p.visual === 'screen'
            ? 'oled'
            : p.visual === 'charger'
              ? 'charger'
              : p.visual === 'battery'
                ? 'powerbank'
                : p.visual === 'glass'
                  ? 'lcd'
                  : 'case',
        frequent: Number(p.stock ?? 0) >= 10,
      })),
    [salesRes],
  );

  // POS cart starts empty so the right cart opens automatically when a product is selected
  const [cart, setCart] = useState<CartItem[]>([]);
  const [posStep, setPosStep] = useState<'cart' | 'confirm'>('cart');
  const [customer, setCustomer] = useState<PosCustomerSelection>({
    id: null,
    name: 'Walk-in customer',
  });
  const [orderDiscountMode, setOrderDiscountMode] = useState<'%' | 'LKR'>('LKR');
  const [orderDiscountValue, setOrderDiscountValue] = useState(0);
  const [posNote, setPosNote] = useState('');
  const [customerModalRequest, setCustomerModalRequest] = useState(false);
  const [completedReceipt, setCompletedReceipt] = useState<PosReceiptData | null>(null);
  const [checkoutPosSale, { isLoading: isCheckingOut }] = useCheckoutPosSaleMutation();

  const [localHeldSales, setLocalHeldSales] = useState<HeldSale[]>([]);
  const [dismissedHeldIds, setDismissedHeldIds] = useState<string[]>([]);
  // Held detail drawer starts closed so it opens automatically when a held sale is selected
  const [selectedHeldId, setSelectedHeldId] = useState<string | null>(null);

  // Derive real held sales from PENDING payments in Supabase Postgres + any newly held in this session
  const pendingDbHeld: HeldSale[] = (salesRes?.data.invoices ?? [])
    .filter((inv) => inv.status === 'PENDING' && !dismissedHeldIds.includes(inv.id))
    .map((inv) => ({
      id: inv.id,
      customerName: inv.customerName || 'Walk-in',
      isWalkIn: inv.customerName === 'Walk-in Customer',
      itemCount: 1,
      time: new Date(inv.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      note: `Pending ${inv.method.replace(/_/g, ' ')} payment · ${inv.reference}`,
      total: Number(inv.amount ?? 0),
      expiresLabel: 'Pending payment',
      urgent: false,
      expired: false,
      fromJob: inv.reference,
      mine: true,
      items: [],
      discount: 0,
    }));

  const heldSales = [...localHeldSales, ...pendingDbHeld];
  const setHeldSales = (updater: HeldSale[] | ((prev: HeldSale[]) => HeldSale[])) => {
    const next = typeof updater === 'function' ? updater(heldSales) : updater;
    const nextIds = new Set(next.map((s) => s.id));
    const removed = heldSales.filter((s) => !nextIds.has(s.id)).map((s) => s.id);
    if (removed.length > 0) setDismissedHeldIds((prev) => [...prev, ...removed]);
    setLocalHeldSales(next.filter((s) => s.id.startsWith('h-')));
  };

  const activeHeldCount = heldSales.filter((s) => !s.expired).length;

  const handleAddProductWithOptions = (
    product: PosProduct,
    qty: number,
    discountMode: '%' | 'LKR',
    discountValue: number,
  ) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: qty, discountMode, discountValue }
            : i,
        );
      }
      return [...prev, { product, quantity: qty, discountMode, discountValue }];
    });
  };

  const handleUpdateItemDiscount = (
    productId: string,
    discountMode: '%' | 'LKR',
    discountValue: number,
  ) => {
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, discountMode, discountValue } : i,
      ),
    );
  };

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    [cart],
  );
  const cartItemDiscounts = useMemo(
    () => cart.reduce((sum, i) => sum + computeItemDiscount(i), 0),
    [cart],
  );
  const afterItemDisc = Math.max(0, cartSubtotal - cartItemDiscounts);
  const cartOrderDiscount = useMemo(() => {
    if (!orderDiscountValue || orderDiscountValue <= 0) return 0;
    if (orderDiscountMode === '%') {
      return Math.min(afterItemDisc, Math.round((afterItemDisc * Math.min(100, orderDiscountValue)) / 100));
    }
    return Math.min(afterItemDisc, orderDiscountValue);
  }, [afterItemDisc, orderDiscountMode, orderDiscountValue]);
  const cartTotalDue = Math.max(0, afterItemDisc - cartOrderDiscount);

  const handleCompleteSale = async (
    payments: Array<{
      method: 'CASH' | 'CARD' | 'BANK_TRANSFER';
      amount: number;
      bankName?: string;
      referenceLast4?: string;
    }>,
  ) => {
    try {
      const res = await checkoutPosSale({
        branch: selectedBranch,
        customerId: customer.id,
        customerName: customer.name,
        customerPhone: customer.phone,
        repairId: customer.repairId,
        items: cart.map((c) => ({
          partId: c.product.id,
          name: c.product.name,
          sku: c.product.sku,
          qty: c.quantity,
          unitPrice: c.product.price,
          discountAmount: computeItemDiscount(c),
        })),
        subtotal: cartSubtotal,
        itemDiscounts: cartItemDiscounts,
        orderDiscount: cartOrderDiscount,
        vatAmount: 0,
        total: cartTotalDue,
        notes: posNote,
        payments,
      }).unwrap();

      setCompletedReceipt(res.data);
      setCart([]);
      setPosStep('cart');
      setOrderDiscountValue(0);
      setPosNote('');
      setCustomer({ id: null, name: 'Walk-in customer' });
      toast.success(`Sale ${res.data.invoiceRef} completed!`);
    } catch (err: any) {
      toast.error(err?.data?.message || 'Could not complete sale');
    }
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId
            ? { ...i, quantity: i.quantity + delta }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleHoldSale = (note: string, discountAmount: number) => {
    const newHeld: HeldSale = {
      id: `h-${Date.now()}`,
      customerName: 'Walk-in',
      isWalkIn: true,
      isMine: true,
      heldAt: new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }),
      expiresLabel: 'Expires in 24h',
      note: note || undefined,
      discount: discountAmount,
      vatRate: 0,
      items: cart.map((c, idx) => ({
        id: `hi-${Date.now()}-${idx}`,
        name: c.product.name,
        qty: c.quantity,
        unitPrice: c.product.price,
        icon:
          c.product.category === 'Screens'
            ? 'screen'
            : c.product.category === 'Batteries'
              ? 'battery'
              : c.product.category === 'Chargers' || c.product.category === 'Cables'
                ? 'charger'
                : 'case',
      })),
    };
    setHeldSales((prev) => [newHeld, ...prev]);
    setCart([]);
  };

  const handleResumeHeld = (sale: HeldSale) => {
    const nextCart: CartItem[] = sale.items.map((item, idx) => {
      const matched = POS_PRODUCTS.find((p) =>
        p.name.toLowerCase().includes(item.name.toLowerCase().split(' ')[0]),
      );
      return {
        product: matched ?? {
          id: `resumed-${sale.id}-${idx}`,
          name: item.name,
          sku: 'RESUMED',
          category: 'Accessories',
          price: item.unitPrice,
          stock: 10,
          visual:
            item.icon === 'screen'
              ? 'oled'
              : item.icon === 'battery'
                ? 'battery'
                : item.icon === 'charger'
                  ? 'charger'
                  : 'case',
        },
        quantity: item.qty,
      };
    });
    setCart(nextCart);
    setHeldSales((prev) => prev.filter((s) => s.id !== sale.id));
    setSelectedHeldId(null);
    setActiveTab('new-sale');
    toast.success(`Resumed held sale for ${sale.customerName}`);
  };

  const handleDiscardHeld = (id: string) => {
    setHeldSales((prev) => prev.filter((s) => s.id !== id));
    if (selectedHeldId === id) setSelectedHeldId(null);
    toast.success('Held sale discarded');
  };

  const handleDiscardExpired = () => {
    setHeldSales((prev) => prev.filter((s) => !s.expired));
    toast.success('Expired held sales discarded');
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FBFC]">
      <OverviewSidebar
        activeNavId="sales"
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'lg:ml-[76px]' : 'lg:ml-[228px]'
        }`}
      >
        {/* Reuse the exact OverviewHeader with all interactive modals (Branch, Department, Search, Notifications, Account) */}
        <OverviewHeader
          title="Sales"
          showDateRange={false}
          selectedBranch={selectedBranch}
          onBranchChange={setSelectedBranch}
          selectedDepartment={selectedDepartment}
          onDepartmentChange={setSelectedDepartment}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* 3-Tab Toggle: New sale | Held <count> | Sales Dashboard (Today on mobile) */}
        <div className="px-4 py-4 sm:px-6 lg:px-7 lg:pt-6 lg:pb-3">
          <div className="mx-auto w-full max-w-[1440px]">
            {/* Desktop underline tabs with generous spacing */}
            <nav
              aria-label="Sales sections"
              className="hidden items-center gap-12 border-b border-[#E6ECEE] lg:flex"
            >
              <button
                type="button"
                onClick={() => setActiveTab('new-sale')}
                className={`border-b-2 px-2 pb-3.5 pt-1 text-[14px] font-semibold transition-colors ${
                  activeTab === 'new-sale'
                    ? 'border-[#038593] text-[#038593]'
                    : 'border-transparent text-[#6B7280] hover:text-[#038593]'
                }`}
              >
                New sale
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('held')}
                className={`inline-flex items-center gap-2 border-b-2 px-2 pb-3.5 pt-1 text-[14px] font-semibold transition-colors ${
                  activeTab === 'held'
                    ? 'border-[#038593] text-[#038593]'
                    : 'border-transparent text-[#6B7280] hover:text-[#038593]'
                }`}
              >
                <span>Held</span>
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E6F6F7] px-1.5 text-[10.5px] font-bold text-[#038593]">
                  {activeHeldCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className={`border-b-2 px-2 pb-3.5 pt-1 text-[14px] font-semibold transition-colors ${
                  activeTab === 'dashboard'
                    ? 'border-[#038593] text-[#038593]'
                    : 'border-transparent text-[#6B7280] hover:text-[#038593]'
                }`}
              >
                Sales Dashboard
              </button>
            </nav>

            {/* Mobile segmented toggle with clean spacing */}
            <div className="grid grid-cols-3 gap-2.5 rounded-[12px] bg-[#F1F3F4] p-1.5 lg:hidden">
              <button
                type="button"
                onClick={() => setActiveTab('new-sale')}
                className={`rounded-[9px] py-2.5 text-[12.5px] font-semibold transition-colors ${
                  activeTab === 'new-sale'
                    ? 'bg-white text-[#038593] shadow-sm'
                    : 'text-[#6B7280]'
                }`}
              >
                New sale
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('held')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-[9px] py-2.5 text-[12.5px] font-semibold transition-colors ${
                  activeTab === 'held'
                    ? 'bg-[#E6F6F7] text-[#038593] shadow-sm'
                    : 'text-[#6B7280]'
                }`}
              >
                <span>Held</span>
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#038593] px-1 text-[10px] font-bold text-white">
                  {activeHeldCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className={`rounded-[9px] py-2.5 text-[12.5px] font-semibold transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-white text-[#038593] shadow-sm'
                    : 'text-[#6B7280]'
                }`}
              >
                Today
              </button>
              <PosSaleCompleteModal
        receipt={completedReceipt}
        onClose={() => setCompletedReceipt(null)}
        onViewInvoices={() => {
          setCompletedReceipt(null);
          setActiveTab('dashboard');
        }}
        onNewSale={() => {
          setCompletedReceipt(null);
          setPosStep('cart');
          setActiveTab('new-sale');
        }}
      />
    </div>
            <PosSaleCompleteModal
        receipt={completedReceipt}
        onClose={() => setCompletedReceipt(null)}
        onViewInvoices={() => {
          setCompletedReceipt(null);
          setActiveTab('dashboard');
        }}
        onNewSale={() => {
          setCompletedReceipt(null);
          setPosStep('cart');
          setActiveTab('new-sale');
        }}
      />
    </div>
          <PosSaleCompleteModal
        receipt={completedReceipt}
        onClose={() => setCompletedReceipt(null)}
        onViewInvoices={() => {
          setCompletedReceipt(null);
          setActiveTab('dashboard');
        }}
        onNewSale={() => {
          setCompletedReceipt(null);
          setPosStep('cart');
          setActiveTab('new-sale');
        }}
      />
    </div>

        {/* Active Tab View */}
        <main className="flex-1 px-4 pb-10 pt-3 sm:px-6 lg:px-7 lg:pt-4">
          <div className="mx-auto w-full max-w-[1440px]">
            {activeTab === 'new-sale' && posStep === 'cart' && (
              <PosNewSale
                branchName={selectedBranch}
                products={liveProducts}
                isLoading={(isSalesLoading || isSalesFetching) && liveProducts.length === 0}
                isError={isSalesError}
                onRetry={() => refetchSales()}
                cart={cart}
                customer={customer}
                onCustomerChange={setCustomer}
                discountMode={orderDiscountMode}
                onDiscountModeChange={setOrderDiscountMode}
                discountValue={orderDiscountValue}
                onDiscountValueChange={setOrderDiscountValue}
                note={posNote}
                onNoteChange={setPosNote}
                onAddProductWithOptions={handleAddProductWithOptions}
                onUpdateQty={handleUpdateQty}
                onUpdateItemDiscount={handleUpdateItemDiscount}
                onRemoveItem={handleRemoveItem}
                onClearCart={() => {
                  setCart([]);
                  setOrderDiscountValue(0);
                  setPosNote('');
                }}
                onHoldSale={handleHoldSale}
                onProceedToConfirm={() => setPosStep('confirm')}
                customerModalRequest={customerModalRequest}
                onCustomerModalHandled={() => setCustomerModalRequest(false)}
              />
            )}

            {activeTab === 'new-sale' && posStep === 'confirm' && (
              <PosConfirmSale
                branchName={selectedBranch}
                cart={cart}
                customer={customer}
                onChangeCustomer={() => {
                  setPosStep('cart');
                  setCustomerModalRequest(true);
                }}
                subtotal={cartSubtotal}
                itemDiscounts={cartItemDiscounts}
                orderDiscount={cartOrderDiscount}
                vatAmount={0}
                totalDue={cartTotalDue}
                note={posNote}
                onNoteChange={setPosNote}
                onBackToCart={() => setPosStep('cart')}
                isSubmitting={isCheckingOut}
                onConfirmSale={handleCompleteSale}
              />
            )}

            {activeTab === 'held' && (
              <HeldSalesView
                heldSales={heldSales}
                selectedHeldId={selectedHeldId}
                onSelectHeld={setSelectedHeldId}
                onResumeHeld={handleResumeHeld}
                onDiscardHeld={handleDiscardHeld}
                onDiscardExpired={handleDiscardExpired}
              />
            )}

            {activeTab === 'dashboard' && (
              <SalesDashboardView
                salesData={salesRes?.data}
                selectedBranch={selectedBranch}
                selectedDepartment={selectedDepartment}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                customDateRange={customDateRange}
                onCustomDateRangeChange={setCustomDateRange}
                searchQuery={searchQuery}
                heldCount={activeHeldCount}
                onNewSale={() => setActiveTab('new-sale')}
                onOpenHeld={() => setActiveTab('held')}
              />
            )}
            <PosSaleCompleteModal
        receipt={completedReceipt}
        onClose={() => setCompletedReceipt(null)}
        onViewInvoices={() => {
          setCompletedReceipt(null);
          setActiveTab('dashboard');
        }}
        onNewSale={() => {
          setCompletedReceipt(null);
          setPosStep('cart');
          setActiveTab('new-sale');
        }}
      />
    </div>
        </main>
        <PosSaleCompleteModal
        receipt={completedReceipt}
        onClose={() => setCompletedReceipt(null)}
        onViewInvoices={() => {
          setCompletedReceipt(null);
          setActiveTab('dashboard');
        }}
        onNewSale={() => {
          setCompletedReceipt(null);
          setPosStep('cart');
          setActiveTab('new-sale');
        }}
      />
    </div>
      <PosSaleCompleteModal
        receipt={completedReceipt}
        onClose={() => setCompletedReceipt(null)}
        onViewInvoices={() => {
          setCompletedReceipt(null);
          setActiveTab('dashboard');
        }}
        onNewSale={() => {
          setCompletedReceipt(null);
          setPosStep('cart');
          setActiveTab('new-sale');
        }}
      />
    </div>
  );
};
