'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Check,
  ChevronLeft,
  Clock,
  Coins,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  ReceiptText,
  Smartphone,
  Wrench,
  X,
} from 'lucide-react';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import type { CustomDateRange } from '@/components/admin/overview/modals/date-range-popover';
import { DateRangeSelector } from '@/components/admin/overview/modals/date-range-selector';
import { useSelectedBranch } from '@/hooks/useSelectedBranch';
import { useGetCustomerDetailQuery } from '@/services/api/adminScreensApiSlice';

function formatLkr(amount: number): string {
  return `LKR ${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const CustomerDetailView: React.FC<{ customerId: string }> = ({ customerId }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useSelectedBranch();
  const [selectedDepartment, setSelectedDepartment] = useState('All departments');
  const [dateRange, setDateRange] = useState<DateRangeKey>('30d');
  const [customDateRange, setCustomDateRange] = useState<CustomDateRange | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [invoiceFilter, setInvoiceFilter] = useState<'All' | 'Paid' | 'Credit'>('All');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);

  const { data: res, isLoading, isError } = useGetCustomerDetailQuery({
    id: customerId,
    range: dateRange,
    ...(dateRange === 'custom' && customDateRange
      ? { startDate: customDateRange.startDate, endDate: customDateRange.endDate }
      : {}),
  });

  const detail = res?.data;

  const visibleInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (detail?.invoices ?? []).filter((inv) => {
      if (invoiceFilter === 'Paid' && inv.status !== 'COMPLETED') return false;
      if (invoiceFilter === 'Credit' && inv.status !== 'PENDING') return false;
      if (!q) return true;
      return (
        inv.reference.toLowerCase().includes(q) ||
        inv.method.toLowerCase().includes(q) ||
        (inv.repairRef && inv.repairRef.toLowerCase().includes(q)) ||
        (inv.bankName && inv.bankName.toLowerCase().includes(q))
      );
    });
  }, [detail?.invoices, invoiceFilter, searchQuery]);

  const activeInvoice = useMemo(
    () => (detail?.invoices ?? []).find((i) => i.id === selectedInvoiceId) ?? null,
    [detail?.invoices, selectedInvoiceId],
  );

  const rangeLabel =
    dateRange === 'custom' && customDateRange
      ? `${customDateRange.startDate} to ${customDateRange.endDate}`
      : `Last ${dateRange === '90d' ? '90 days' : dateRange === '7d' ? '7 days' : '30 days'}`;

  return (
    <div className="min-h-screen w-full bg-[#F8FBFC]">
      <OverviewSidebar
        activeNavId="customers"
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
        <OverviewHeader
          title="Customer details"
          showDateRange={false}
          showDepartment={false}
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

        <main className="flex-1 px-4 pb-12 pt-4 sm:px-6 lg:px-7">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
            {/* Back + Date Range */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/admin/customers"
                className="inline-flex w-fit items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back to customers</span>
              </Link>

              <DateRangeSelector
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                customDateRange={customDateRange}
                onCustomDateRangeChange={setCustomDateRange}
              />
            </div>

            {isLoading ? (
              <div className="rounded-[20px] border border-[#E4ECEE] bg-white p-10 text-center text-[13px] text-[#6B7280]">
                Loading customer profile…
              </div>
            ) : isError || !detail ? (
              <div className="rounded-[20px] border border-[#E4ECEE] bg-white p-10 text-center">
                <p className="text-[15px] font-bold text-[#1F2937]">Customer not found</p>
                <Link
                  href="/admin/customers"
                  className="mt-4 inline-flex rounded-[10px] bg-[#038593] px-4 py-2 text-[13px] font-semibold text-white"
                >
                  Back to customers
                </Link>
              </div>
            ) : (
              <>
                {/* Customer Profile Header Card */}
                <section className="flex flex-col justify-between gap-4 rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:flex-row sm:items-center sm:p-6">
                  <div className="flex items-start gap-4">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[18px] font-bold text-[#038593]">
                      {detail.customer.initials}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-[20px] font-bold text-[#038593]">
                          {detail.customer.name}
                        </h1>
                        <span className="rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
                          {detail.customer.tier} · {detail.customer.loyaltyPoints} pts
                        </span>
                        <span className="rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[11px] font-medium text-[#4B5563]">
                          {detail.customer.customerType}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#6B7280]">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" />
                          {detail.customer.phone}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" />
                          {detail.customer.email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5" />
                          {detail.customer.branch}
                        </span>
                        {detail.customer.address !== '—' && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {detail.customer.address}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Top 4 KPIs: Purchases by Date Range, Lifetime Purchases, Credit Remaining, Invoices/Repairs */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                    <div className="flex items-center gap-2 text-[12px] font-medium text-[#4B5563]">
                      <Coins className="h-4 w-4 text-[#038593]" />
                      <span>Purchases ({rangeLabel})</span>
                    </div>
                    <p className="mt-2.5 text-[20px] font-bold text-[#038593] sm:text-[23px]">
                      {formatLkr(detail.kpis.purchasesInRange)}
                    </p>
                    <span className="mt-1 inline-flex rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                      {detail.kpis.invoicesInRangeCount} paid invoices
                    </span>
                  </div>

                  <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                    <div className="flex items-center gap-2 text-[12px] font-medium text-[#4B5563]">
                      <ReceiptText className="h-4 w-4 text-[#038593]" />
                      <span>Total lifetime purchases</span>
                    </div>
                    <p className="mt-2.5 text-[20px] font-bold text-[#038593] sm:text-[23px]">
                      {formatLkr(detail.kpis.totalPurchasesAllTime)}
                    </p>
                    <span className="mt-1 inline-flex rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4B5563]">
                      {detail.kpis.totalInvoices} total invoices
                    </span>
                  </div>

                  <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                    <div className="flex items-center gap-2 text-[12px] font-medium text-[#4B5563]">
                      <CreditCard className="h-4 w-4 text-[#D97706]" />
                      <span>Credit remaining</span>
                    </div>
                    <p
                      className={`mt-2.5 text-[20px] font-bold sm:text-[23px] ${
                        detail.kpis.creditRemaining > 0 ? 'text-[#B45309]' : 'text-[#059669]'
                      }`}
                    >
                      {formatLkr(detail.kpis.creditRemaining)}
                    </p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                        detail.kpis.creditRemaining > 0
                          ? 'bg-[#FDF1E0] text-[#B45309]'
                          : 'bg-[#E6F6F7] text-[#038593]'
                      }`}
                    >
                      {detail.kpis.pendingInvoicesCount} unpaid / credit
                    </span>
                  </div>

                  <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                    <div className="flex items-center gap-2 text-[12px] font-medium text-[#4B5563]">
                      <Wrench className="h-4 w-4 text-[#038593]" />
                      <span>Repairs &amp; devices</span>
                    </div>
                    <p className="mt-2.5 text-[20px] font-bold text-[#038593] sm:text-[23px]">
                      {detail.kpis.repairCount} jobs
                    </p>
                    <span className="mt-1 inline-flex rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4B5563]">
                      {detail.kpis.deviceCount} devices on file
                    </span>
                  </div>
                </div>

                {/* Specific Invoices Table */}
                <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF3F4] pb-3.5">
                    <div>
                      <h2 className="text-[15px] font-bold text-[#038593]">
                        Invoices &amp; purchases
                      </h2>
                      <p className="text-[11.5px] text-[#6B7280]">
                        Click any invoice to view full payment, bank, and credit details
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(['All', 'Paid', 'Credit'] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setInvoiceFilter(tab)}
                          className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                            invoiceFilter === tab
                              ? 'bg-[#E6F6F7] text-[#038593]'
                              : 'bg-[#F1F5F6] text-[#4B5563] hover:text-[#038593]'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-left text-[12.5px]">
                      <thead>
                        <tr className="border-b border-[#EEF3F4] text-[11px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
                          <th className="py-2.5 pr-3">Invoice ref</th>
                          <th className="py-2.5 pr-3">Date</th>
                          <th className="py-2.5 pr-3">Linked job / type</th>
                          <th className="py-2.5 pr-3">Method &amp; Bank</th>
                          <th className="py-2.5 pr-3">Status</th>
                          <th className="py-2.5 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF3F4]">
                        {visibleInvoices.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-[13px] text-[#6B7280]">
                              No invoices found for this customer.
                            </td>
                          </tr>
                        ) : (
                          visibleInvoices.map((inv) => (
                            <tr
                              key={inv.id}
                              onClick={() => setSelectedInvoiceId(inv.id)}
                              className="cursor-pointer transition-colors hover:bg-[#F8FCFC]"
                            >
                              <td className="py-3 pr-3 font-bold text-[#038593] underline">
                                {inv.reference}
                              </td>
                              <td className="py-3 pr-3 text-[#4B5563]">
                                {new Date(inv.date).toLocaleDateString('en-GB', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </td>
                              <td className="py-3 pr-3 text-[#374151]">
                                {inv.repairRef ? (
                                  <span className="rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
                                    Repair · {inv.repairRef}
                                  </span>
                                ) : (
                                  <span className="text-[#6B7280]">Counter sale</span>
                                )}
                              </td>
                              <td className="py-3 pr-3 text-[#4B5563]">
                                <span>{inv.method.replace(/_/g, ' ')}</span>
                                {inv.bankName && (
                                  <span className="ml-1.5 rounded-full bg-[#EEF2F3] px-2 py-0.5 text-[10px] font-medium">
                                    {inv.bankName}
                                  </span>
                                )}
                              </td>
                              <td className="py-3 pr-3">
                                {inv.status === 'COMPLETED' ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                                    <Check className="h-3 w-3" strokeWidth={2.5} />
                                    Paid
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                                    <Clock className="h-3 w-3" />
                                    Credit due
                                  </span>
                                )}
                              </td>
                              <td className="py-3 text-right font-bold text-[#1F2937]">
                                {formatLkr(inv.amount)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Repairs & Devices Row */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-7 sm:p-6">
                    <h2 className="text-[15px] font-bold text-[#1F2937]">Repair history</h2>
                    {detail.repairs.length === 0 ? (
                      <p className="mt-3 text-[12.5px] text-[#6B7280]">No repair jobs recorded.</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-[#EEF3F4]">
                        {detail.repairs.map((r) => (
                          <li key={r.id} className="flex items-center justify-between gap-3 py-3 text-[12.5px]">
                            <div>
                              <p className="font-bold text-[#038593]">
                                {r.reference} · {r.device}
                              </p>
                              <p className="text-[11px] text-[#6B7280]">
                                {r.issue} · {r.branch}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                                {r.status.replace(/_/g, ' ')}
                              </span>
                              <p className="mt-1 font-semibold text-[#1F2937]">
                                {formatLkr(r.finalCost ?? r.estimatedCost)}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-5 sm:p-6">
                    <h2 className="text-[15px] font-bold text-[#1F2937]">Registered devices</h2>
                    {detail.devices.length === 0 ? (
                      <p className="mt-3 text-[12.5px] text-[#6B7280]">No devices on file.</p>
                    ) : (
                      <ul className="mt-3 space-y-2.5">
                        {detail.devices.map((d) => (
                          <li
                            key={d.id}
                            className="flex items-center gap-3 rounded-[12px] border border-[#EEF3F4] p-3"
                          >
                            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#E6F6F7] text-[#038593]">
                              <Smartphone className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="text-[13px] font-bold text-[#1F2937]">
                                {d.brand} {d.model}
                              </p>
                              <p className="text-[11px] text-[#6B7280]">
                                {d.imei ? `IMEI: ${d.imei}` : d.serialNo ? `S/N: ${d.serialNo}` : 'Device on file'}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* Specific Invoice Detail Modal */}
      {activeInvoice && detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2C30]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedInvoiceId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-[22px] border border-[#DCE6E8] bg-white p-6 shadow-[0_24px_60px_rgba(3,53,61,0.22)]"
          >
            <div className="flex items-start justify-between border-b border-[#EEF3F4] pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                  Invoice detail
                </p>
                <h3 className="mt-0.5 font-mono text-[18px] font-bold text-[#038593]">
                  {activeInvoice.reference}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInvoiceId(null)}
                className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F8F8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-[12.5px]">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Customer</span>
                <span className="font-semibold text-[#1F2937]">{detail.customer.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Branch</span>
                <span className="font-semibold text-[#1F2937]">{activeInvoice.branch}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Date</span>
                <span className="font-semibold text-[#1F2937]">
                  {new Date(activeInvoice.date).toLocaleString('en-GB', {
                    timeZone: 'Asia/Colombo',
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Payment method</span>
                <span className="font-semibold text-[#1F2937]">
                  {activeInvoice.method.replace(/_/g, ' ')}
                  {activeInvoice.bankName ? ` (${activeInvoice.bankName})` : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Linked record</span>
                <span className="font-semibold text-[#038593]">
                  {activeInvoice.repairRef || 'Counter sale'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Status</span>
                <span
                  className={`font-bold ${
                    activeInvoice.status === 'COMPLETED' ? 'text-[#038593]' : 'text-[#B45309]'
                  }`}
                >
                  {activeInvoice.status === 'COMPLETED' ? 'Paid in full' : 'Credit / Pending'}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EEF3F4] pt-2.5 text-[14px]">
                <span className="font-bold text-[#1F2937]">Amount</span>
                <span className="font-bold text-[#038593]">{formatLkr(activeInvoice.amount)}</span>
              </div>
              {activeInvoice.notes && (
                <div className="rounded-[10px] bg-[#F8FBFC] p-3 text-[11.5px] text-[#4B5563]">
                  <span className="font-semibold">Notes:</span> {activeInvoice.notes}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
