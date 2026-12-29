'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ChevronRight,
  Loader2,
  Plus,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCreateIntakeCustomerMutation } from '@/services/api/repairIntakeApiSlice';
import {
  type IntakeCustomer,
} from './new-job-types';

interface StepCustomerProps {
  customers: IntakeCustomer[];
  isLoading?: boolean;
  branch?: string;
  selectedCustomer: IntakeCustomer | null;
  onSelectCustomer: (customer: IntakeCustomer) => void;
  onCustomerCreated?: (customer: IntakeCustomer) => void;
  error?: string;
}

export const StepCustomer: React.FC<StepCustomerProps> = ({
  customers,
  isLoading = false,
  branch,
  selectedCustomer,
  onSelectCustomer,
  onCustomerCreated,
  error,
}) => {
  const [query, setQuery] = useState('');
  const [createCustomerApi, { isLoading: isSavingCustomer }] = useCreateIntakeCustomerMutation();
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [sendUpdates, setSendUpdates] = useState(true);
  const [formErrors, setFormErrors] = useState<{ name?: string; phone?: string; email?: string }>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers.slice(0, 4);
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) ||
        (c.email ?? '').toLowerCase().includes(q),
    );
  }, [customers, query]);

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { name?: string; phone?: string; email?: string } = {};
    if (newName.trim().length < 2) errs.name = 'Enter the customer full name.';
    const phoneDigits = newPhone.replace(/\D/g, '');
    if (phoneDigits.length < 9) errs.phone = 'Enter a valid mobile number (at least 9 digits).';
    if (newEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      const res = await createCustomerApi({
        name: newName.trim(),
        phone: newPhone.trim(),
        email: newEmail.trim() || undefined,
        branch,
        sendUpdatesByEmail: Boolean(newEmail.trim()) && sendUpdates,
      }).unwrap();

      const created = res.data;
      onCustomerCreated?.(created);
      onSelectCustomer(created);
      setShowAddForm(false);
      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setFormErrors({});
      toast.success(`Customer ${created.name} saved to database`);
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || 'Could not create customer.');
    }
  };

  return (
    <div>
      <h1 className="text-[24px] font-bold leading-tight tracking-[-0.015em] text-[#038593] sm:text-[26px]">
        Who is the customer?
      </h1>
      <p className="mt-1.5 text-[14px] text-[#656062]">
        Find an existing customer or add a new one.
      </p>

      {/* Error banner if Next clicked with no selection */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search Box */}
      <div className="mt-5">
        <label htmlFor="customer-search" className="mb-1.5 block text-[12.5px] font-medium text-[#4B5563]">
          Search by name or phone
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            id="customer-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Nimal or 077 234 5482"
            className="h-[46px] w-full rounded-[12px] border border-[#DCE6E8] bg-white pl-10 pr-9 text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#038593] focus:outline-none focus:ring-2 focus:ring-[#02A9B7]/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#4B5563]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Matching Customer Cards */}
      {!showAddForm && (
        <div className="mt-4 space-y-2.5">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-[14px] border border-[#E2ECEE] bg-[#F8FBFC] px-4 py-6 text-[13px] text-[#6B7280]">
              <Loader2 className="h-4 w-4 animate-spin text-[#038593]" />
              <span>Loading customers from database...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-[14px] border border-dashed border-[#CFE0E2] bg-[#F8FBFC] px-4 py-6 text-center">
              <p className="text-[13.5px] font-medium text-[#4B5563]">
                No customer matched &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-[12px] text-[#6B7280]">
                Add them as a new customer below to continue.
              </p>
            </div>
          ) : (
            filtered.map((cust) => {
              const selected = selectedCustomer?.id === cust.id;
              return (
                <button
                  key={cust.id}
                  type="button"
                  onClick={() => onSelectCustomer(cust)}
                  className={`flex w-full items-center justify-between gap-3 rounded-[14px] border bg-white px-4 py-3 text-left transition-all ${
                    selected
                      ? 'border-[#038593] bg-[#F3FAFA] shadow-[0_0_0_1px_#038593]'
                      : 'border-[#E2ECEE] hover:border-[#02A9B7] hover:bg-[#FCFDFE]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12.5px] font-bold ${
                        selected
                          ? 'bg-[#038593] text-white'
                          : 'bg-[#E6F6F7] text-[#038593]'
                      }`}
                    >
                      {cust.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-bold text-[#038593]">
                        {cust.name}
                      </p>
                      <p className="truncate text-[12px] text-[#6B7280]">
                        {cust.maskedPhone} · {cust.jobsCount}{' '}
                        {cust.jobsCount === 1 ? 'job' : 'jobs'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 ${
                      selected ? 'text-[#038593]' : 'text-[#CBD5D7]'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>
      )}

      {/* + New customer toggle / inline form */}
      {!showAddForm ? (
        <button
          type="button"
          onClick={() => {
            setShowAddForm(true);
            if (query && !/\d/.test(query)) setNewName(query);
            if (query && /\d/.test(query)) setNewPhone(query);
          }}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg px-1 py-1 text-[13.5px] font-semibold text-[#038593] hover:text-[#026A75] hover:underline"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          <span>New customer</span>
        </button>
      ) : (
        <form
          onSubmit={handleCreateCustomer}
          noValidate
          className="mt-4 space-y-3.5 rounded-[16px] border border-[#CFE7E9] bg-[#F4FBFC] p-4 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#038593]">
              <UserPlus className="h-4 w-4" />
              <span>Add new customer</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setFormErrors({});
              }}
              className="text-[12.5px] font-semibold text-[#6B7280] hover:text-[#1F2937]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#4B5563]">
                Full name (required)
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Kamal Silva"
                className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-[13.5px] focus:outline-none focus:ring-2 ${
                  formErrors.name
                    ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                    : 'border-[#DCE6E8] focus:border-[#038593] focus:ring-[#02A9B7]/20'
                }`}
              />
              {formErrors.name && (
                <p className="mt-1 text-[11.5px] text-[#DC2626]">{formErrors.name}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#4B5563]">
                Mobile number (required)
              </label>
              <input
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+94 77 123 4567"
                className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-[13.5px] focus:outline-none focus:ring-2 ${
                  formErrors.phone
                    ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                    : 'border-[#DCE6E8] focus:border-[#038593] focus:ring-[#02A9B7]/20'
                }`}
              />
              {formErrors.phone && (
                <p className="mt-1 text-[11.5px] text-[#DC2626]">{formErrors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#4B5563]">
              Email (optional)
            </label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="name@example.com"
              className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-[13.5px] focus:outline-none focus:ring-2 ${
                formErrors.email
                  ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#DCE6E8] focus:border-[#038593] focus:ring-[#02A9B7]/20'
              }`}
            />
            {formErrors.email && (
              <p className="mt-1 text-[11.5px] text-[#DC2626]">{formErrors.email}</p>
            )}
          </div>

          <label className="flex items-center gap-2 text-[12.5px] text-[#4B5563]">
            <input
              type="checkbox"
              checked={sendUpdates}
              onChange={(e) => setSendUpdates(e.target.checked)}
              className="h-4 w-4 rounded border-[#B9C8CC] accent-[#038593]"
            />
            <span>Send job status updates by email/SMS</span>
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSavingCustomer}
              className="inline-flex h-[38px] items-center gap-1.5 rounded-[10px] bg-[#038593] px-4 text-[13px] font-semibold text-white hover:bg-[#02717D] disabled:opacity-65"
            >
              {isSavingCustomer ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Save &amp; select customer</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
