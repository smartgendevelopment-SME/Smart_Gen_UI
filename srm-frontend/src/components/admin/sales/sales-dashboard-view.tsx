'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Battery,
  Check,
  ChevronRight,
  Coins,
  CreditCard,
  FileText,
  Headphones,
  Hourglass,
  PauseCircle,
  Percent,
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
import {
  PAYMENT_METHODS_DATA,
  RECENT_INVOICES,
  SALES_BY_BRANCH,
  SALES_TREND_DATA,
  TOP_SELLING_ITEMS,
  formatSaleLkr,
  type SalesInvoiceRow,
} from './sales-data';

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

interface SalesDashboardViewProps {
  summary?: { totalRevenue: number; totalInvoices: number; pendingPayments: number };
  liveInvoices?: Array<{
    id: string;
    reference: string;
    customerName: string;
    branch: string;
    method: string;
    status: string;
    amount: number;
    date: string;
  }>;
  onNewSale: () => void;
  onOpenHeld: () => void;
}

export const SalesDashboardView: React.FC<SalesDashboardViewProps> = ({
  summary,
  liveInvoices,
  onNewSale,
  onOpenHeld,
}) => {
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'custom'>('7d');
  const [seriesFilter, setSeriesFilter] = useState<'all' | 'repair' | 'counter'>('all');
  const [invoiceFilter, setInvoiceFilter] = useState<'All' | SalesInvoiceRow['status']>('All');
  const [showTable, setShowTable] = useState(false);

  const mappedInvoices: SalesInvoiceRow[] = liveInvoices
    ? liveInvoices.map((inv) => ({
        id: inv.reference || inv.id,
        customer: inv.customerName || 'Walk-in Customer',
        total: Number(inv.amount ?? 0),
        status: inv.status === 'COMPLETED' ? 'Paid' : inv.status === 'PENDING' ? 'Unpaid' : 'Part-paid',
        method: inv.method.replace(/_/g, ' '),
        cashier: inv.branch || 'Colombo',
        time: new Date(inv.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      }))
    : RECENT_INVOICES;

  const visibleInvoices =
    invoiceFilter === 'All'
      ? mappedInvoices
      : mappedInvoices.filter((inv) => inv.status === invoiceFilter);

  return (
    <div className="space-y-5">
      {/* Action Buttons + Date Range */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onNewSale}
            className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#038593] px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            <span>New sale</span>
          </button>
          <button
            type="button"
            className="inline-flex h-[42px] items-center justify-center rounded-full border border-[#DDE7E9] bg-white px-5 text-[13px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
          >
            Record payment
          </button>
        </div>

        <div className="inline-flex w-fit items-center gap-1 rounded-[10px] border border-[#E6ECEE] bg-white p-1">
          {(
            [
              { key: '7d', label: '7 days' },
              { key: '30d', label: '30 days' },
              { key: '90d', label: '90 days' },
              { key: 'custom', label: 'Custom' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setRange(opt.key)}
              className={`rounded-[7px] px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                range === opt.key
                  ? 'bg-[#038593] text-white'
                  : 'text-[#4B5563] hover:text-[#038593]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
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
            {formatSaleLkr(summary?.totalRevenue ?? 0)}
          </p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
            Live DB revenue
          </span>
          <MiniSparkline data={[22, 26, 21, 24, 19, 17, 25]} color="#0297A5" />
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
          <MiniSparkline data={[14, 16, 15, 19, 18, 22, summary?.totalInvoices ?? 1]} color="#0297A5" />
        </div>

        <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
              <Wallet className="h-3.5 w-3.5" />
            </span>
            <span>Collected</span>
          </div>
          <p className="mt-3 text-[20px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[24px]">
            {formatSaleLkr(summary?.totalRevenue ?? 0)}
          </p>
          <p className="mt-1.5 text-[11px] text-[#6B7280]">Cash, Card, Transfer</p>
          <MiniSparkline data={[12, 17, 16, 19, 21, 22, 24]} color="#0297A5" />
        </div>

        <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FDF1E0] text-[#D97706]">
              <Hourglass className="h-3.5 w-3.5" />
            </span>
            <span>Unpaid balance</span>
          </div>
          <p className="mt-3 text-[20px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[24px]">
            LKR 43,500.00
          </p>
          <span className="mt-1.5 inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
            9 invoices
          </span>
          <MiniSparkline data={[16, 18, 17, 19, 20, 21, 22]} color="#EA9127" />
        </div>
      </div>

      {/* Row 2: Sales and collections + Needs your attention */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-8 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[14px] font-bold text-[#1F2937]">
                Sales and collections
              </h3>
              <p className="mt-1 text-[24px] font-bold tracking-[-0.02em] text-[#038593]">
                LKR 1,842,300.00
              </p>
              <span className="mt-1 inline-flex rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
                +8.4% vs last week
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
                  data={SALES_TREND_DATA}
                  margin={{ top: 10, right: 6, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3F4" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11.5 }} />
                  <YAxis yAxisId="left" domain={[0, 45]} axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11 }} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 450000]}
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
                  {SALES_TREND_DATA.map((row) => (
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
              <li className="flex items-center justify-between rounded-[14px] border border-[#EEF3F4] px-3 py-2.5">
                <span className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#374151]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDECEC] text-[#DC2626]">
                    <AlertCircle className="h-4 w-4" />
                  </span>
                  Overdue invoices
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="rounded-full bg-[#FDECEC] px-2 py-0.5 text-[11px] font-bold text-[#DC2626]">• 4</span>
                  <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                </span>
              </li>

              <li className="flex items-center justify-between rounded-[14px] border border-[#EEF3F4] px-3 py-2.5">
                <span className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#374151]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF1E0] text-[#B45309]">
                    <CreditCard className="h-4 w-4" />
                  </span>
                  Credit note approvals
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[11px] font-bold text-[#B45309]">2</span>
                  <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                </span>
              </li>

              <li className="flex items-center justify-between rounded-[14px] border border-[#EEF3F4] px-3 py-2.5">
                <span className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#374151]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF1E0] text-[#B45309]">
                    <Percent className="h-4 w-4" />
                  </span>
                  Discounts awaiting approval
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[11px] font-bold text-[#B45309]">1</span>
                  <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                </span>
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
                    <span className="rounded-full bg-[#EEF2F3] px-2 py-0.5 text-[11px] font-bold text-[#4B5563]">3</span>
                    <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                  </span>
                </button>
              </li>
            </ul>
          </div>

          <div className="mt-4 flex justify-end">
            <Link href="/admin/repairs" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline">
              <span>See all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>

      {/* Row 3: Payment methods + Top selling items + Sales by branch */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Payment methods */}
        <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
          <h3 className="text-[14.5px] font-bold text-[#1F2937]">Payment methods</h3>
          <div className="mt-4 flex items-center gap-4">
            <div className="relative h-[126px] w-[126px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={PAYMENT_METHODS_DATA} dataKey="pct" cx="50%" cy="50%" innerRadius={42} outerRadius={58} stroke="none">
                    {PAYMENT_METHODS_DATA.map((seg) => (
                      <Cell key={seg.name} fill={seg.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center leading-tight">
                <span className="text-[10.5px] text-[#6B7280]">Total</span>
                <span className="text-[15px] font-bold text-[#038593]">241.0K</span>
              </div>
            </div>
            <ul className="flex-1 space-y-2 text-[12.5px]">
              {PAYMENT_METHODS_DATA.map((m) => (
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
            {PAYMENT_METHODS_DATA.map((m) => (
              <div key={m.name} className="flex justify-between">
                <span className="text-[#4B5563]">{m.name}</span>
                <span className="font-semibold text-[#1F2937]">{formatSaleLkr(m.amount)}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11.5px] text-[#6B7280]">
            Collected <span className="font-bold text-[#038593]">LKR 241,000.00</span>
          </p>
        </section>

        {/* Top selling items */}
        <section className="flex flex-col justify-between rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-4">
          <div>
            <h3 className="text-[14.5px] font-bold text-[#1F2937]">Top selling items</h3>
            <ul className="mt-3.5 space-y-3">
              {TOP_SELLING_ITEMS.map((item) => (
                <li key={item.name} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#E6F6F7] text-[#038593]">
                      {item.icon === 'screen' && <Smartphone className="h-4 w-4" />}
                      {item.icon === 'battery' && <Battery className="h-4 w-4" />}
                      {item.icon === 'charger' && <Plug className="h-4 w-4" />}
                      {item.icon === 'case' && <Shield className="h-4 w-4" />}
                      {item.icon === 'audio' && <Headphones className="h-4 w-4" />}
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-[#1F2937]">{item.name}</p>
                      <p className="text-[11px] text-[#6B7280]">{item.units} units</p>
                    </div>
                  </div>
                  <span className="text-[12.5px] font-bold text-[#038593]">
                    {formatSaleLkr(item.amount)}
                  </span>
                </li>
              ))}
            </ul>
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
              {SALES_BY_BRANCH.map((b) => (
                <li key={b.name}>
                  <div className="flex justify-between text-[12.5px]">
                    <span className="font-semibold text-[#374151]">{b.name}</span>
                    <span className="font-bold text-[#038593]">{formatSaleLkr(b.amount)}</span>
                  </div>
                  <div className="mt-1.5 h-[6px] w-full overflow-hidden rounded-full bg-[#E6EFF0]">
                    <div
                      className="h-full rounded-full bg-[#02A9B7]"
                      style={{ width: `${Math.round((b.amount / b.max) * 100)}%` }}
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
                <th className="py-2.5 pr-3 font-medium">Method</th>
                <th className="py-2.5 pr-3 font-medium">Cashier</th>
                <th className="py-2.5 text-right font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F4]">
              {visibleInvoices.map((inv, idx) => (
                <tr key={inv.id} className={idx === 1 ? 'bg-[#EAF7F8]/70' : 'hover:bg-[#F8FCFC]'}>
                  <td className="py-3 pr-3 font-bold text-[#038593]">{inv.id}</td>
                  <td className="py-3 pr-3 text-[#374151]">
                    {inv.customer}
                    {inv.phoneSuffix && <span className="ml-1.5 text-[#9CA3AF]">•••• {inv.phoneSuffix}</span>}
                  </td>
                  <td className="py-3 pr-3 text-right font-semibold text-[#1F2937]">{formatSaleLkr(inv.total)}</td>
                  <td className="py-3 px-3"><StatusBadge status={inv.status} /></td>
                  <td className="py-3 pr-3 text-[#4B5563]">{inv.method}</td>
                  <td className="py-3 pr-3 text-[#4B5563]">{inv.cashier}</td>
                  <td className="py-3 text-right text-[#6B7280]">{inv.time}</td>
                </tr>
              ))}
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
