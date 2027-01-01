'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Check,
  ChevronRight,
  Coins,
  CreditCard,
  Plus,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import type { CustomDateRange } from '@/components/admin/overview/modals/date-range-popover';
import { DateRangeSelector } from '@/components/admin/overview/modals/date-range-selector';
import { useSelectedBranch } from '@/hooks/useSelectedBranch';
import {
  useCreateCustomerScreenMutation,
  useGetCustomersScreenQuery,
} from '@/services/api/adminScreensApiSlice';

function formatLkr(amount: number): string {
  return `LKR ${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const CustomersDashboard: React.FC = () => {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useSelectedBranch();
  const [selectedDepartment, setSelectedDepartment] = useState('All departments');
  const [dateRange, setDateRange] = useState<DateRangeKey>('30d');
  const [customDateRange, setCustomDateRange] = useState<CustomDateRange | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterChip, setFilterChip] = useState<
    'All' | 'With credit' | 'Individual' | 'Business'
  >('All');

  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newType, setNewType] = useState<'INDIVIDUAL' | 'BUSINESS'>('INDIVIDUAL');

  const { data: custRes, isLoading, isError, error, refetch } = useGetCustomersScreenQuery({
    branch: selectedBranch,
    range: dateRange,
    ...(dateRange === 'custom' && customDateRange
      ? { startDate: customDateRange.startDate, endDate: customDateRange.endDate }
      : {}),
  });
  const [createCustomer, { isLoading: isCreating }] = useCreateCustomerScreenMutation();

  const custData = custRes?.data;

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '').replace(/^94/, '0');
    const qNoZero = qDigits.replace(/^0/, '');

    return (custData?.customers ?? []).filter((c) => {
      if (filterChip === 'With credit' && c.creditRemaining <= 0) return false;
      if (filterChip === 'Individual' && c.customerType !== 'INDIVIDUAL') return false;
      if (filterChip === 'Business' && c.customerType !== 'BUSINESS') return false;
      if (!q) return true;

      const phoneDigits = c.phone.replace(/\D/g, '').replace(/^94/, '0');
      const phoneNoZero = phoneDigits.replace(/^0/, '');
      const phoneMatch =
        c.phone.toLowerCase().includes(q) ||
        (qDigits.length >= 2 && phoneDigits.includes(qDigits)) ||
        (qNoZero.length >= 2 && phoneNoZero.includes(qNoZero));

      return (
        c.name.toLowerCase().includes(q) ||
        phoneMatch ||
        c.email.toLowerCase().includes(q) ||
        c.branch.toLowerCase().includes(q)
      );
    });
  }, [custData?.customers, filterChip, searchQuery]);

  const rangeLabel =
    dateRange === 'custom' && customDateRange
      ? `${customDateRange.startDate} to ${customDateRange.endDate}`
      : `Last ${dateRange === '90d' ? '90 days' : dateRange === '7d' ? '7 days' : '30 days'}`;

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await createCustomer({
        name: newName.trim(),
        phone: newPhone.trim() || undefined,
        email: newEmail.trim() || undefined,
        address: newAddress.trim() || undefined,
        branch: selectedBranch,
        customerType: newType,
      }).unwrap();
      toast.success(`Customer ${newName.trim()} added`);
      setAddOpen(false);
      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setNewAddress('');
    } catch (err: any) {
      toast.error(err?.data?.message || 'Could not create customer');
    }
  };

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
          title="Customers"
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
            {isError && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[12.5px] text-[#B91C1C]">
                <span>
                  Could not load customers from backend (
                  {(error as any)?.status || (error as any)?.data?.message || 'FETCH_ERROR'}
                  ). Please check your backend terminal.
                </span>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="rounded-[8px] bg-[#DC2626] px-3 py-1 text-[11.5px] font-semibold text-white hover:bg-[#B91C1C]"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Top Action & Date Range Row */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="inline-flex h-[42px] w-fit items-center justify-center gap-1.5 rounded-full bg-[#038593] px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
              >
                <Plus className="h-4 w-4" strokeWidth={2.4} />
                <span>Add customer</span>
              </button>

              <DateRangeSelector
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                customDateRange={customDateRange}
                onCustomDateRangeChange={setCustomDateRange}
              />
            </div>

            {/* Top 4 KPI Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
                    <Users className="h-3.5 w-3.5" />
                  </span>
                  <span>Total customers</span>
                </div>
                <p className="mt-3 text-[24px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[26px]">
                  {custData?.stats.totalCustomers ?? 0}
                </p>
                <span className="mt-1 inline-flex rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                  {selectedBranch}
                </span>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
                    <Coins className="h-3.5 w-3.5" />
                  </span>
                  <span>Total purchases</span>
                </div>
                <p className="mt-3 text-[20px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[24px]">
                  {formatLkr(custData?.stats.totalPurchasesInRange ?? 0)}
                </p>
                <span className="mt-1 inline-flex rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                  {rangeLabel}
                </span>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FDF1E0] text-[#D97706]">
                    <CreditCard className="h-3.5 w-3.5" />
                  </span>
                  <span>Credit remaining</span>
                </div>
                <p className="mt-3 text-[20px] font-bold tracking-[-0.02em] text-[#B45309] sm:text-[24px]">
                  {formatLkr(custData?.stats.totalCreditRemaining ?? 0)}
                </p>
                <span className="mt-1 inline-flex rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                  Unpaid balance
                </span>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4B5563]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
                    <UserCheck className="h-3.5 w-3.5" />
                  </span>
                  <span>Repeat customers</span>
                </div>
                <p className="mt-3 text-[24px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[26px]">
                  {custData?.stats.repeatCustomers ?? 0}
                </p>
                <span className="mt-1 inline-flex rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4B5563]">
                  2+ orders / jobs
                </span>
              </div>
            </div>

            {/* Search & Filter Chips */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {(['All', 'With credit', 'Individual', 'Business'] as const).map((chip) => {
                  const active = filterChip === chip;
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setFilterChip(chip)}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                        active
                          ? 'border-[#0297A5] bg-[#E8F6F7] text-[#038593]'
                          : 'border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" strokeWidth={2.5} />}
                      <span>{chip}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-[280px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, email…"
                  className="h-[38px] w-full rounded-full border border-[#DCE6E8] bg-white pl-9 pr-4 text-[12.5px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#038593] focus:outline-none"
                />
              </div>
            </div>

            {/* Customers List Card */}
            <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF3F4] pb-3.5">
                <div>
                  <h2 className="text-[15px] font-bold text-[#038593]">Customer directory</h2>
                  <p className="text-[11.5px] text-[#6B7280]">
                    {filteredCustomers.length} customers · click any customer for purchase &amp; credit details
                  </p>
                </div>
              </div>

              {/* Desktop Table */}
              <div className="mt-2 hidden overflow-x-auto md:block">
                <table className="w-full text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-[#EEF3F4] text-[11px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
                      <th className="py-2.5 pr-3">Customer</th>
                      <th className="py-2.5 pr-3">Branch</th>
                      <th className="py-2.5 pr-3">Tier</th>
                      <th className="py-2.5 pr-3 text-right">Purchases ({rangeLabel})</th>
                      <th className="py-2.5 pr-3 text-right">Total spend</th>
                      <th className="py-2.5 pr-3 text-right">Credit remaining</th>
                      <th className="py-2.5 pr-3 text-right">Last activity</th>
                      <th className="w-6 py-2.5" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF3F4]">
                    {isLoading ? (
                      <tr>
                        <td colSpan={8} className="py-10 text-center text-[13px] text-[#6B7280]">
                          Loading customers…
                        </td>
                      </tr>
                    ) : filteredCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-10 text-center text-[13px] text-[#6B7280]">
                          No customers match your current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredCustomers.map((c) => (
                        <tr
                          key={c.id}
                          onClick={() => router.push(`/admin/customers/${c.id}`)}
                          className="cursor-pointer transition-colors hover:bg-[#F8FCFC]"
                        >
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11px] font-bold text-[#038593]">
                                {c.initials}
                              </span>
                              <div>
                                <p className="font-bold text-[#038593]">{c.name}</p>
                                <p className="text-[11px] text-[#6B7280]">{c.phone}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-3 text-[#4B5563]">
                            <span className="inline-flex items-center gap-1">
                              <Building2 className="h-3.5 w-3.5 text-[#6B7280]" />
                              {c.branch}
                            </span>
                          </td>
                          <td className="py-3 pr-3">
                            <span className="rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#374151]">
                              {c.tier}
                            </span>
                          </td>
                          <td className="py-3 pr-3 text-right font-semibold text-[#038593]">
                            {formatLkr(c.purchasesInRange)}
                          </td>
                          <td className="py-3 pr-3 text-right font-medium text-[#1F2937]">
                            {formatLkr(c.totalPurchasesAllTime)}
                          </td>
                          <td className="py-3 pr-3 text-right">
                            {c.creditRemaining > 0 ? (
                              <span className="inline-flex rounded-full bg-[#FDF1E0] px-2.5 py-0.5 text-[11px] font-bold text-[#B45309]">
                                {formatLkr(c.creditRemaining)}
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
                                Settled
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-3 text-right text-[#6B7280]">{c.lastActivity}</td>
                          <td className="py-3 text-right">
                            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <ul className="mt-4 space-y-2.5 md:hidden">
                {filteredCustomers.map((c) => (
                  <li
                    key={c.id}
                    onClick={() => router.push(`/admin/customers/${c.id}`)}
                    className="cursor-pointer rounded-[16px] border border-[#EEF3F4] p-3.5 hover:bg-[#F8FCFC]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11px] font-bold text-[#038593]">
                          {c.initials}
                        </span>
                        <div>
                          <p className="text-[13.5px] font-bold text-[#038593]">{c.name}</p>
                          <p className="text-[11px] text-[#6B7280]">
                            {c.phone} · {c.branch}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[12px]">
                      <span className="text-[#6B7280]">
                        Purchases: <strong className="text-[#038593]">{formatLkr(c.purchasesInRange)}</strong>
                      </span>
                      {c.creditRemaining > 0 ? (
                        <span className="rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10.5px] font-bold text-[#B45309]">
                          Credit {formatLkr(c.creditRemaining)}
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                          Settled
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>
      </div>

      {/* Add Customer Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2C30]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setAddOpen(false)}
        >
          <form
            onSubmit={handleCreateCustomer}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[22px] border border-[#DCE6E8] bg-white p-6 shadow-[0_24px_60px_rgba(3,53,61,0.22)]"
          >
            <div className="flex items-center justify-between border-b border-[#EEF3F4] pb-3">
              <h3 className="text-[16px] font-bold text-[#038593]">Add customer</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F8F8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-[12.5px]">
              <div>
                <label className="mb-1 block font-semibold text-[#374151]">Full name *</label>
                <input
                  required
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Nimal Perera"
                  className="h-10 w-full rounded-[10px] border border-[#DCE6E8] px-3 focus:border-[#038593] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-[#374151]">Mobile</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="h-10 w-full rounded-[10px] border border-[#DCE6E8] px-3 focus:border-[#038593] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#374151]">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as 'INDIVIDUAL' | 'BUSINESS')}
                    className="h-10 w-full rounded-[10px] border border-[#DCE6E8] px-3 focus:border-[#038593] focus:outline-none"
                  >
                    <option value="INDIVIDUAL">Individual</option>
                    <option value="BUSINESS">Business</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[#374151]">Email</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="customer@example.com"
                  className="h-10 w-full rounded-[10px] border border-[#DCE6E8] px-3 focus:border-[#038593] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[#374151]">Address</label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="Branch / city address"
                  className="h-10 w-full rounded-[10px] border border-[#DCE6E8] px-3 focus:border-[#038593] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="h-10 rounded-[10px] border border-[#DCE6E8] px-4 text-[12.5px] font-semibold text-[#4B5563] hover:bg-[#F3F8F8]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="h-10 rounded-[10px] bg-[#038593] px-5 text-[12.5px] font-semibold text-white hover:bg-[#02717D] disabled:opacity-50"
              >
                {isCreating ? 'Saving…' : 'Save customer'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
