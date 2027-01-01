'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Battery,
  Building2,
  Check,
  ChevronRight,
  Coins,
  CreditCard,
  FileText,
  Headphones,
  Hourglass,
  Landmark,
  PauseCircle,
  Plug,
  Plus,
  Shield,
  Smartphone,
  Table2,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import type { CustomDateRange } from '@/components/admin/overview/modals/date-range-popover';
import { DateRangeSelector } from '@/components/admin/overview/modals/date-range-selector';
import { formatSaleLkr, type SalesInvoiceRow } from './sales-data';

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <div className="mt-3 h-[34px] w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <Line
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function StatusBadge({ status }: { status: SalesInvoiceRow['status'] }) {
  switch (status) {
    case 'Paid':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
          <Check className="h-3 w-3" strokeWidth={2.6} />
          Paid
        </span>
      );
    case 'Part-paid':
      return (
        <span className="inline-flex rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
          Part-paid
        </span>
      );
    case 'Unpaid':
      return (
        <span className="inline-flex rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
          Unpaid
        </span>
      );
    case 'Overdue':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2.5 py-0.5 text-[11px] font-semibold text-[#DC2626]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
          Overdue
        </span>
      );
    case 'Voided':
      return (
        <span className="inline-flex rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5563]">
          Voided
        </span>
      );
  }
}

export interface LiveSalesPayload {
  summary: {
    totalRevenue: number;
    salesToday?: number;
    totalInvoices: number;
    pendingPayments: number;
    unpaidAmount?: number;
    unpaidCount?: number;
    overdueInvoices?: number;
  };
  trend?: Array<{
    day: string;
    invoices: number;
    sales: number;
    repairInvoices: number;
    repairSales: number;
    counterInvoices: number;
    counterSales: number;
  }>;
  paymentMethods?: Array<{
    name: string;
    pct: number;
    amount: number;
    color: string;
  }>;
  bankBreakdown?: Array<{
    bank: string;
    cardAmount: number;
    transferAmount: number;
    total: number;
    count: number;
  }>;
  topSellingItems?: Array<{
    name: string;
    units: number;
    amount: number;
    icon: 'screen' | 'battery' | 'charger' | 'case' | 'audio';
  }>;
  salesByBranch?: Array<{
    name: string;
    amount: number;
    max: number;
  }>;
  invoices: Array<{
    id: string;
    reference: string;
    customerName: string;
    phoneSuffix?: string;
    branch: string;
    cashier?: string;
    method: string;
    bankName?: string | null;
    isRepair?: boolean;
    status: string;
    amount: number;
    date: string;
  }>;
}

interface SalesDashboardViewProps {
  salesData?: LiveSalesPayload;
  selectedBranch: string;
  selectedDepartment: string;
  dateRange: DateRangeKey;
  onDateRangeChange: (range: DateRangeKey) => void;
  customDateRange: CustomDateRange | null;
  onCustomDateRangeChange: (range: CustomDateRange) => void;
  searchQuery?: string;
  heldCount: number;
  onNewSale: () => void;
  onOpenHeld: () => void;
}

export const SalesDashboardView: React.FC<SalesDashboardViewProps> = ({
  salesData,
  selectedBranch,
  selectedDepartment,
  dateRange,
  onDateRangeChange,
  customDateRange,
  onCustomDateRangeChange,
  searchQuery = '',
  heldCount,
  onNewSale,
  onOpenHeld,
}) => {
  const [seriesFilter, setSeriesFilter] = useState<'all' | 'repair' | 'counter'>('all');
  const [invoiceFilter, setInvoiceFilter] = useState<'All' | SalesInvoiceRow['status']>('All');
  const [showTable, setShowTable] = useState(false);

  const summary = salesData?.summary;
  const totalRevenue = summary?.totalRevenue ?? 0;
  const salesToday = summary?.salesToday ?? 0;
  const unpaidAmount = summary?.unpaidAmount ?? 0;
  const unpaidCount = summary?.unpaidCount ?? summary?.pendingPayments ?? 0;
  const overdueInvoices = summary?.overdueInvoices ?? 0;

  const trendSeries = useMemo(() => {
    const raw = salesData?.trend ?? [];
    return raw.map((pt) => {
      if (seriesFilter === 'repair') {
        return { day: pt.day, invoices: pt.repairInvoices, sales: pt.repairSales };
      }
      if (seriesFilter === 'counter') {
        return { day: pt.day, invoices: pt.counterInvoices, sales: pt.counterSales };
      }
      return { day: pt.day, invoices: pt.invoices, sales: pt.sales };
    });
  }, [salesData?.trend, seriesFilter]);

  const seriesTotal = useMemo(
    () => trendSeries.reduce((sum, pt) => sum + pt.sales, 0),
    [trendSeries],
  );

  const paymentMethods = salesData?.paymentMethods ?? [
    { name: 'Cash', pct: 0, amount: 0, color: '#02A9B7' },
    { name: 'Card', pct: 0, amount: 0, color: '#EA9127' },
    { name: 'Transfer', pct: 0, amount: 0, color: '#038593' },
  ];

  const bankBreakdown = salesData?.bankBreakdown ?? [];
  const topSellingItems = salesData?.topSellingItems ?? [];
  const salesByBranch = useMemo(() => {
    const all = salesData?.salesByBranch ?? [];
    if (selectedBranch !== 'All branches') {
      return all.filter((b) => b.name === selectedBranch);
    }
    return all;
  }, [salesData?.salesByBranch, selectedBranch]);

  const mappedInvoices: Array<SalesInvoiceRow & { bankName?: string | null }> = useMemo(() => {
    return (salesData?.invoices ?? []).map((inv) => ({
      id: inv.reference || inv.id,
      customer: inv.customerName || 'Walk-in Customer',
      phoneSuffix: inv.phoneSuffix,
      total: Number(inv.amount ?? 0),
      status:
        inv.status === 'COMPLETED'
          ? 'Paid'
          : inv.status === 'FAILED'
            ? 'Voided'
            : inv.status === 'PENDING' && Date.now() - new Date(inv.date).getTime() > 24 * 60 * 60 * 1000
              ? 'Overdue'
              : 'Unpaid',
      method: inv.method.replace(/_/g, ' '),
      bankName: inv.bankName,
      cashier: inv.cashier || inv.branch || 'Colombo',
      time: new Date(inv.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
    }));
  }, [salesData?.invoices]);

  const visibleInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mappedInvoices.filter((inv) => {
      if (invoiceFilter !== 'All' && inv.status !== invoiceFilter) return false;
      if (!q) return true;
      return (
        inv.id.toLowerCase().includes(q) ||
        inv.customer.toLowerCase().includes(q) ||
        inv.method.toLowerCase().includes(q) ||
        inv.cashier.toLowerCase().includes(q) ||
        (inv.bankName && inv.bankName.toLowerCase().includes(q))
      );
    });
  }, [mappedInvoices, invoiceFilter, searchQuery]);

  const rangeLabel =
    dateRange === 'custom' && customDateRange
      ? `${customDateRange.startDate} to ${customDateRange.endDate} · live`
      : `Last ${dateRange === '30d' ? '30 days' : dateRange === '90d' ? '90 days' : '7 days'} · live`;

  const collectedShort =
    totalRevenue >= 1000
      ? `${(totalRevenue / 1000).toFixed(1)}K`
      : `${Math.round(totalRevenue)}`;

  return (
    <div className="space-y-5">
      {/* Action Buttons + Date Range (with Custom calendar popover matching Overview) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onNewSale}
            className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#038593] px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            <span>New sale</span>
          </button>
          <Link
            href="/admin/approvals?tab=payment"
            className="inline-flex h-[42px] items-center justify-center rounded-full border border-[#DDE7E9] bg-white px-5 text-[13px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
          >
            Record payment
          </Link>
          {(selectedBranch !== 'All branches' || selectedDepartment !== 'All departments') && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6F7] px-3 py-1 text-[11.5px] font-semibold text-[#038593]">
              <Building2 className="h-3.5 w-3.5" />
              {selectedBranch} · {selectedDepartment}
            </span>
          )}
        </div>

        <DateRangeSelector
          dateRange={dateRange}
          onDateRangeChange={onDateRangeChange}
          customDateRange={customDateRange}
          onCustomDateRangeChange={onCustomDateRangeChange}
        />
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
              <Coins className="h-3.5 w-3.5" />
            </span>
            <span>Sales today</span>
          </div>
          <p className="mt-3 text-[20px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[24px]">
            {formatSaleLkr(salesToday)}
          </p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
            Live · {selectedBranch}
          </span>
          <MiniSparkline
            data={trendSeries.length ? trendSeries.map((t) => Math.round(t.sales / 1000)) : [0, 0]}
            color="#0297A5"
          />
        </div>

        <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
              <FileText className="h-3.5 w-3.5" />
            </span>
            <span>Invoices</span>
          </div>
          <p className="mt-3 text-[22px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[26px]">
            {summary?.totalInvoices ?? mappedInvoices.length}
          </p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
            {summary?.pendingPayments ?? 0} pending
          </span>
          <MiniSparkline
            data={trendSeries.length ? trendSeries.map((t) => t.invoices) : [0, 0]}
            color="#0297A5"
          />
        </div>

        <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
              <Wallet className="h-3.5 w-3.5" />
            </span>
            <span>Collected</span>
          </div>
          <p className="mt-3 text-[20px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[24px]">
            {formatSaleLkr(totalRevenue)}
          </p>
          <p className="mt-1.5 text-[11px] text-[#6B7280]">Cash, Card, Transfer</p>
          <MiniSparkline
            data={trendSeries.length ? trendSeries.map((t) => Math.round(t.sales / 1000)) : [0, 0]}
            color="#0297A5"
          />
        </div>

        <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FDF1E0] text-[#D97706]">
              <Hourglass className="h-3.5 w-3.5" />
            </span>
            <span>Unpaid balance</span>
          </div>
          <p className="mt-3 text-[20px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[24px]">
            {formatSaleLkr(unpaidAmount)}
          </p>
          <span className="mt-1.5 inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
            {unpaidCount} {unpaidCount === 1 ? 'invoice' : 'invoices'}
          </span>
          <MiniSparkline data={[unpaidCount, Math.max(0, unpaidCount - 1), unpaidCount]} color="#EA9127" />
        </div>
      </div>

      {/* Row 2: Sales and collections + Needs your attention */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-8 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[14px] font-bold text-[#1F2937]">Sales and collections</h3>
              <p className="mt-1 text-[24px] font-bold tracking-[-0.02em] text-[#038593]">
                {formatSaleLkr(seriesTotal)}
              </p>
              <span className="mt-1 inline-flex rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
                {rangeLabel}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  { key: 'all', label: 'All' },
                  { key: 'repair', label: 'Repair jobs' },
                  { key: 'counter', label: 'Counter sales' },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setSeriesFilter(t.key)}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                    seriesFilter === t.key
                      ? 'bg-[#E6F6F7] text-[#038593]'
                      : 'bg-[#F1F5F6] text-[#4B5563] hover:text-[#038593]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-4 text-[11.5px] text-[#4B5563]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#02A9B7]" />
              Invoices
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-[2.5px] w-3.5 rounded-full bg-[#EA9127]" />
              Sales (LKR)
            </span>
          </div>

          {!showTable ? (
            <div className="mt-4 h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={trendSeries}
                  margin={{ top: 10, right: 6, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3F4" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11.5 }} />
                  <YAxis
                    yAxisId="left"
                    allowDecimals={false}
                    domain={[0, (max: number) => Math.max(5, Math.ceil(max * 1.2))]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6B7280', fontSize: 11 }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 'auto']}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6B7280', fontSize: 11 }}
                    tickFormatter={(v: number) => (v === 0 ? '0' : `${Math.round(v / 1000)}K`)}
                  />
                  <Tooltip
                    formatter={(val: number, name: string) =>
                      name === 'sales' ? [formatSaleLkr(val), 'Sales'] : [val, 'Invoices']
                    }
                  />
                  <Bar yAxisId="left" dataKey="invoices" fill="#02A9B7" radius={[4, 4, 0, 0]} barSize={28} />
                  <Line yAxisId="right" type="monotone" dataKey="sales" stroke="#EA9127" strokeWidth={2.5} dot={{ r: 3, fill: '#EA9127' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-[12px] border border-[#E6ECEE]">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#F3F8F8] text-[#4B5563]">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Day</th>
                    <th className="px-4 py-2 font-semibold">Invoices</th>
                    <th className="px-4 py-2 text-right font-semibold">Sales (LKR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F4]">
                  {trendSeries.map((row) => (
                    <tr key={row.day}>
                      <td className="px-4 py-2 font-medium">{row.day}</td>
                      <td className="px-4 py-2 font-semibold text-[#038593]">{row.invoices}</td>
                      <td className="px-4 py-2 text-right">{formatSaleLkr(row.sales)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => setShowTable((p) => !p)}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>{showTable ? 'View chart' : 'View data table'}</span>
            </button>
          </div>
        </section>

        {/* Needs your attention */}
        <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
          <div>
            <h3 className="text-[14.5px] font-bold text-[#1F2937]">Needs your attention</h3>
            <ul className="mt-3.5 space-y-2.5">
              <li>
                <Link
                  href="/admin/approvals?tab=payment"
                  className="flex items-center justify-between rounded-[14px] border border-[#EEF3F4] px-3 py-2.5 hover:bg-[#F5FAFA]"
                >
                  <span className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#374151]">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDECEC] text-[#DC2626]">
                      <AlertCircle className="h-4 w-4" />
                    </span>
                    Overdue invoices
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="rounded-full bg-[#FDECEC] px-2 py-0.5 text-[11px] font-bold text-[#DC2626]">
                      {overdueInvoices}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                  </span>
                </Link>
              </li>

              <li>
                <Link
                  href="/admin/approvals?tab=payment"
                  className="flex items-center justify-between rounded-[14px] border border-[#EEF3F4] px-3 py-2.5 hover:bg-[#F5FAFA]"
                >
                  <span className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#374151]">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF1E0] text-[#B45309]">
                      <CreditCard className="h-4 w-4" />
                    </span>
                    Pending payments
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[11px] font-bold text-[#B45309]">
                      {unpaidCount}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                  </span>
                </Link>
              </li>

              <li>
                <button
                  type="button"
                  onClick={onOpenHeld}
                  className="flex w-full items-center justify-between rounded-[14px] border border-[#EEF3F4] px-3 py-2.5 text-left hover:bg-[#F5FAFA]"
                >
                  <span className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#374151]">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF2F3] text-[#4B5563]">
                      <PauseCircle className="h-4 w-4" />
                    </span>
                    Held sales
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="rounded-full bg-[#EEF2F3] px-2 py-0.5 text-[11px] font-bold text-[#4B5563]">
                      {heldCount}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                  </span>
                </button>
              </li>
            </ul>
          </div>

          <div className="mt-4 flex justify-end">
            <Link href="/admin/approvals" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline">
              <span>See all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>

      {/* Row 3: Payment methods + Bank breakdown + Top selling items + Sales by branch */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Payment methods + Card/Transfer by Bank */}
        <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
          <h3 className="text-[14.5px] font-bold text-[#1F2937]">Payment methods</h3>
          <div className="mt-4 flex items-center gap-4">
            <div className="relative h-[126px] w-[126px] shrink-0">
              <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center leading-tight">
                <span className="text-[10.5px] text-[#6B7280]">Total</span>
                <span className="text-[15px] font-bold text-[#038593]">{collectedShort}</span>
              </div>
              <div className="relative z-10 h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentMethods}
                      dataKey="pct"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={58}
                      stroke="none"
                    >
                      {paymentMethods.map((seg) => (
                        <Cell key={seg.name} fill={seg.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      wrapperStyle={{ zIndex: 40, pointerEvents: 'none' }}
                      formatter={(val: number, name: string) => [`${val}%`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <ul className="flex-1 space-y-2 text-[12.5px]">
              {paymentMethods.map((m) => (
                <li key={m.name} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-[#4B5563]">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                    {m.name}
                  </span>
                  <span className="font-semibold text-[#1F2937]">{m.pct}%</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-[#EEF3F4] pt-3 text-[12.5px]">
            {paymentMethods.map((m) => (
              <div key={m.name} className="flex justify-between">
                <span className="text-[#4B5563]">{m.name}</span>
                <span className="font-semibold text-[#1F2937]">{formatSaleLkr(m.amount)}</span>
              </div>
            ))}
          </div>

          {/* Card & Bank Transfer breakdown by Bank */}
          <div className="mt-4 border-t border-[#EEF3F4] pt-3">
            <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#1F2937]">
              <Landmark className="h-3.5 w-3.5 text-[#038593]" />
              <span>Card &amp; Transfer by bank</span>
            </div>
            {bankBreakdown.length === 0 ? (
              <p className="mt-2 text-[11.5px] text-[#6B7280]">
                No Card or Bank Transfer collections in this range.
              </p>
            ) : (
              <ul className="mt-2.5 space-y-2">
                {bankBreakdown.map((bk) => (
                  <li
                    key={bk.bank}
                    className="rounded-[10px] border border-[#EEF3F4] bg-[#FBFDFE] px-3 py-2 text-[11.5px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1F2937]">{bk.bank}</span>
                      <span className="font-bold text-[#038593]">{formatSaleLkr(bk.total)}</span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[10.5px] text-[#6B7280]">
                      <span>Card: {formatSaleLkr(bk.cardAmount)}</span>
                      <span>Transfer: {formatSaleLkr(bk.transferAmount)}</span>
                      <span>{bk.count} {bk.count === 1 ? 'txn' : 'txns'}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="mt-3 text-[11.5px] text-[#6B7280]">
            Collected <span className="font-bold text-[#038593]">{formatSaleLkr(totalRevenue)}</span>
          </p>
        </section>

        {/* Top selling items */}
        <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
          <div>
            <h3 className="text-[14.5px] font-bold text-[#1F2937]">Top selling items</h3>
            {topSellingItems.length === 0 ? (
              <p className="mt-4 text-[12.5px] text-[#6B7280]">
                No item sales recorded in this range.
              </p>
            ) : (
              <ul className="mt-3.5 space-y-3">
                {topSellingItems.map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#E6F6F7] text-[#038593]">
                        {item.icon === 'screen' && <Smartphone className="h-4 w-4" />}
                        {item.icon === 'battery' && <Battery className="h-4 w-4" />}
                        {item.icon === 'charger' && <Plug className="h-4 w-4" />}
                        {item.icon === 'case' && <Shield className="h-4 w-4" />}
                        {item.icon === 'audio' && <Headphones className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#1F2937]">{item.name}</p>
                        <p className="text-[11px] text-[#6B7280]">{item.units} units</p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[12.5px] font-bold text-[#038593]">
                      {formatSaleLkr(item.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 flex justify-end">
            <Link href="/admin/inventory" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline">
              <span>Open Inventory</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Sales by branch */}
        <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
          <div>
            <h3 className="text-[14.5px] font-bold text-[#1F2937]">Sales by branch</h3>
            <ul className="mt-4 space-y-4">
              {salesByBranch.map((b) => (
                <li key={b.name}>
                  <div className="flex justify-between text-[12.5px]">
                    <span className="font-semibold text-[#374151]">{b.name}</span>
                    <span className="font-bold text-[#038593]">{formatSaleLkr(b.amount)}</span>
                  </div>
                  <div className="mt-1.5 h-[6px] w-full overflow-hidden rounded-full bg-[#E6EFF0]">
                    <div
                      className="h-full rounded-full bg-[#02A9B7]"
                      style={{ width: `${Math.round((b.amount / Math.max(1, b.max)) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex justify-end">
            <Link href="/admin/dashboard" className="text-[12.5px] font-semibold text-[#038593] hover:underline">
              See all branches
            </Link>
          </div>
        </section>
      </div>

      {/* Row 4: Recent invoices */}
      <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[14.5px] font-bold text-[#1F2937]">Recent invoices</h3>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['All', 'Paid', 'Part-paid', 'Unpaid', 'Overdue', 'Voided'] as const).map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setInvoiceFilter(chip)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                  invoiceFilter === chip
                    ? 'bg-[#E6F6F7] text-[#038593]'
                    : 'bg-[#F1F5F6] text-[#4B5563] hover:text-[#038593]'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EEF3F4] text-[11.5px] text-[#6B7280]">
                <th className="py-2.5 pr-3 font-medium">Invoice number</th>
                <th className="py-2.5 pr-3 font-medium">Customer</th>
                <th className="py-2.5 pr-3 text-right font-medium">Total</th>
                <th className="py-2.5 px-3 font-medium">Status</th>
                <th className="py-2.5 pr-3 font-medium">Method / Bank</th>
                <th className="py-2.5 pr-3 font-medium">Cashier</th>
                <th className="py-2.5 text-right font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F4]">
              {visibleInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[13px] text-[#6B7280]">
                    No invoices match the selected branch, department, or date range.
                  </td>
                </tr>
              ) : (
                visibleInvoices.map((inv, idx) => (
                  <tr key={inv.id} className={idx === 1 ? 'bg-[#EAF7F8]/70' : 'hover:bg-[#F8FCFC]'}>
                    <td className="py-3 pr-3 font-bold text-[#038593]">{inv.id}</td>
                    <td className="py-3 pr-3 text-[#374151]">
                      {inv.customer}
                      {inv.phoneSuffix && <span className="ml-1.5 text-[#9CA3AF]">•••• {inv.phoneSuffix}</span>}
                    </td>
                    <td className="py-3 pr-3 text-right font-semibold text-[#1F2937]">{formatSaleLkr(inv.total)}</td>
                    <td className="py-3 px-3"><StatusBadge status={inv.status} /></td>
                    <td className="py-3 pr-3 text-[#4B5563]">
                      <span>{inv.method}</span>
                      {inv.bankName && (
                        <span className="ml-1.5 rounded-full bg-[#EEF2F3] px-2 py-0.5 text-[10px] font-medium text-[#374151]">
                          {inv.bankName}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-[#4B5563]">{inv.cashier}</td>
                    <td className="py-3 text-right text-[#6B7280]">{inv.time}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <ul className="mt-4 space-y-2.5 md:hidden">
          {visibleInvoices.map((inv) => (
            <li key={inv.id} className="rounded-[14px] border border-[#EEF3F4] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold text-[#038593]">{inv.id}</span>
                <StatusBadge status={inv.status} />
              </div>
              <p className="mt-1 text-[12px] text-[#6B7280]">
                {inv.customer}
                {inv.phoneSuffix && ` •••• ${inv.phoneSuffix}`}
                {inv.bankName && ` · ${inv.bankName}`}
              </p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[14px] font-bold text-[#038593]">{formatSaleLkr(inv.total)}</span>
                <span className="text-[11px] text-[#6B7280]">{inv.time}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex justify-end">
          <Link href="/admin/invoices" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline">
            <span>Invoice list</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
};
