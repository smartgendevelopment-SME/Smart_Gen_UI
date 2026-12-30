'use client';

import React, { useState } from 'react';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import {
  type CartItem,
  type HeldSale,
  type PosProduct,
  type SalesTabKey,
} from './sales-data';
import { useGetSalesScreenQuery } from '@/services/api/adminScreensApiSlice';
import { PosNewSale } from './pos-new-sale';
import { HeldSalesView } from './held-sales-view';
import { SalesDashboardView } from './sales-dashboard-view';
import { toast } from 'sonner';

export const SalesHub: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SalesTabKey>('new-sale');
  const [selectedBranch, setSelectedBranch] = useState('All branches');
  const [selectedDepartment, setSelectedDepartment] = useState('All departments');
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: salesRes, isLoading: isSalesLoading } = useGetSalesScreenQuery({ branch: selectedBranch });
  const liveProducts: PosProduct[] = (salesRes?.data.products ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    category: p.category,
    price: p.price,
    stock: p.stock,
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
    frequent: p.stock >= 10,
  }));

  // POS cart starts empty so the right cart opens automatically when a product is selected
  const [cart, setCart] = useState<CartItem[]>([]);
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

  const handleAddProduct = (product: PosProduct) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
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
            </div>
          </div>
        </div>

        {/* Active Tab View */}
        <main className="flex-1 px-4 pb-10 pt-3 sm:px-6 lg:px-7 lg:pt-4">
          <div className="mx-auto w-full max-w-[1440px]">
            {activeTab === 'new-sale' && (
              <PosNewSale
                products={liveProducts}
                isLoading={isSalesLoading && liveProducts.length === 0}
                cart={cart}
                onAddProduct={handleAddProduct}
                onUpdateQty={handleUpdateQty}
                onRemoveItem={handleRemoveItem}
                onClearCart={() => setCart([])}
                onHoldSale={handleHoldSale}
                onCharge={() => setCart([])}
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
                summary={salesRes?.data.summary}
                liveInvoices={salesRes?.data.invoices}
                onNewSale={() => setActiveTab('new-sale')}
                onOpenHeld={() => setActiveTab('held')}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
