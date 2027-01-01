'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  Clock,
  Info,
  Loader2,
  Menu,
  Plus,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import {
  useGetSetupStatusQuery,
  useUpdateSetupStepMutation,
} from '@/services/api/adminScreensApiSlice';

export const SETUP_DISMISS_STORAGE_KEY = 'smartgen_setup_dismissed_until';
export const SETUP_DISMISS_DURATION_MS = 34 * 60 * 60 * 1000; // 34 hours

type StepId = 'branches' | 'invoice_numbering' | 'templates' | 'team' | 'notifications';

function ProgressRing({ completed, total }: { completed: number; total: number }) {
  const pct = total > 0 ? Math.min(1, completed / total) : 0;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  return (
    <div className="relative mx-auto flex h-[116px] w-[116px] items-center justify-center">
      <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="54" cy="54" r={radius} fill="none" stroke="#E4ECEE" strokeWidth="8" />
        <circle
          cx="54"
          cy="54"
          r={radius}
          fill="none"
          stroke="#038593"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute text-[24px] font-bold tracking-[-0.02em] text-[#038593]">
        {completed}/{total}
      </span>
    </div>
  );
}

export const FinishSetupWizard: React.FC = () => {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: setupRes, isLoading } = useGetSetupStatusQuery();
  const [updateStepApi, { isLoading: isSaving }] = useUpdateSetupStepMutation();

  const [activeStepModal, setActiveStepModal] = useState<StepId | null>(null);

  // Form states for step editors
  const [branchName, setBranchName] = useState('');
  const [branchCode, setBranchCode] = useState('');
  const [branchAddress, setBranchAddress] = useState('');
  const [branchCity, setBranchCity] = useState('');
  const [branchPhone, setBranchPhone] = useState('');

  const [invoicePrefix, setInvoicePrefix] = useState('SG-INV-');
  const [taxRate, setTaxRate] = useState(18);
  const [taxNumber, setTaxNumber] = useState('');

  const [companyName, setCompanyName] = useState('');
  const [template, setTemplate] = useState('Classic');
  const [paperSize, setPaperSize] = useState('A4');

  const [smsJobReceived, setSmsJobReceived] = useState(true);
  const [smsJobReady, setSmsJobReady] = useState(true);
  const [smsInvoicePaid, setSmsInvoicePaid] = useState(true);
  const [adminApprovals, setAdminApprovals] = useState(true);

  const setup = setupRes?.data;

  useEffect(() => {
    if (!setup?.data) return;
    setInvoicePrefix(setup.data.invoicePrefix);
    setTaxRate(setup.data.taxRate);
    setTaxNumber(setup.data.taxNumber);
    setCompanyName(setup.data.companyName);
    setTemplate(setup.data.template);
    setPaperSize(setup.data.paperSize);
    setSmsJobReceived(setup.data.notifications.smsJobReceived);
    setSmsJobReady(setup.data.notifications.smsJobReady);
    setSmsInvoicePaid(setup.data.notifications.smsInvoicePaid);
    setAdminApprovals(setup.data.notifications.adminApprovals);
  }, [setup]);

  const completedCount = setup?.completedCount ?? 0;
  const totalCount = setup?.totalCount ?? 5;
  const remainingMinutes = setup?.remainingMinutes ?? 0;
  const steps = setup?.steps ?? [];
  const nextStep = steps.find((s) => !s.done) ?? null;

  const handleSkipForNow = () => {
    try {
      window.localStorage.setItem(
        SETUP_DISMISS_STORAGE_KEY,
        String(Date.now() + SETUP_DISMISS_DURATION_MS),
      );
    } catch {
      // ignore
    }
    router.push('/admin/dashboard');
  };

  const handleSaveStep = async (step: StepId, values: Record<string, any>) => {
    try {
      await updateStepApi({ step, values }).unwrap();
      toast.success('Setup step saved to database');
      setActiveStepModal(null);
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || 'Failed to save step');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F5FAFB]">
      <OverviewSidebar
        activeNavId="dashboard"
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
        <main className="flex-1 px-4 pb-12 pt-5 sm:px-6 lg:px-10 lg:pt-8">
          <div className="mx-auto w-full max-w-[1120px]">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/admin/dashboard"
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#038593] hover:underline"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDE7E9] bg-white text-[#1F2937] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>

            <h1 className="mt-2.5 text-[24px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[26px]">
              Finish setup
            </h1>

            {/* Mobile Progress Hero Card */}
            <section className="mt-4 rounded-[18px] border border-[#DDEEEF] bg-[#E8F6F7] p-4 lg:hidden">
              <p className="text-[14.5px] font-bold text-[#038593]">
                {nextStep ? "You're almost there" : 'Setup complete!'}
              </p>
              <p className="mt-0.5 text-[12px] text-[#4B5563]">
                {nextStep
                  ? `${totalCount - completedCount} ${totalCount - completedCount === 1 ? 'step' : 'steps'} left. It takes about ${remainingMinutes} minutes.`
                  : 'All 5 SmartGen setup steps are configured.'}
              </p>
              <div className="mt-3 h-[5px] w-full overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-[#038593] transition-all duration-500"
                  style={{ width: `${totalCount ? (completedCount / totalCount) * 100 : 0}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11.5px] font-semibold text-[#038593]">
                {completedCount} of {totalCount} done
              </p>
            </section>

            {/* Main 2-Column Layout */}
            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left: Setup Steps Card */}
              <section className="rounded-[22px] border border-[#E4ECEE] bg-white p-4 shadow-[0_6px_24px_rgba(3,133,147,0.05)] sm:p-6 lg:col-span-8">
                <h2 className="text-[13.5px] font-bold text-[#1F2937]">Your setup steps</h2>

                {isLoading ? (
                  <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-[#6B7280]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#038593]" />
                    <span>Loading setup progress...</span>
                  </div>
                ) : (
                  <ul className="mt-4 space-y-3.5">
                    {steps.map((step) => {
                      const isNext = nextStep?.id === step.id;
                      return (
                        <li
                          key={step.id}
                          className={`rounded-[16px] border p-4 transition-colors ${
                            step.done
                              ? 'border-[#E0F1F2] bg-[#EAF6F7]'
                              : isNext
                                ? 'border-[1.5px] border-[#0297A5] bg-white shadow-[0_4px_14px_rgba(3,133,147,0.08)]'
                                : 'border-[#E4ECEE] bg-white'
                          }`}
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3.5">
                              {/* Circle Number / Check */}
                              <span
                                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
                                  step.done
                                    ? 'bg-[#038593] text-white'
                                    : isNext
                                      ? 'border-[1.5px] border-[#038593] bg-white text-[#038593]'
                                      : 'border border-[#CBD5D7] bg-white text-[#6B7280]'
                                }`}
                              >
                                {step.done ? <Check className="h-4 w-4" strokeWidth={2.8} /> : step.number}
                              </span>

                              <div className="min-w-0">
                                <p
                                  className={`text-[14.5px] font-bold ${
                                    isNext ? 'text-[#038593]' : 'text-[#1F2937]'
                                  }`}
                                >
                                  {step.title}
                                </p>
                                <p className="mt-0.5 text-[12.5px] text-[#6B7280]">
                                  {step.description}
                                </p>

                                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 font-medium text-[#6B7280] ring-1 ring-[#E2ECEE]">
                                    <Clock className="h-3 w-3" />
                                    About {step.minutes} min
                                  </span>

                                  {step.done && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#038593] ring-1 ring-[#CDE7E9]">
                                      <Check className="h-3 w-3" strokeWidth={2.6} />
                                      Done
                                    </span>
                                  )}

                                  {isNext && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2.5 py-0.5 font-semibold text-[#038593]">
                                      <ArrowRight className="h-3 w-3" />
                                      Next
                                    </span>
                                  )}

                                  {step.optional && (
                                    <span className="rounded-full bg-[#F1F5F6] px-2.5 py-0.5 font-semibold text-[#6B7280]">
                                      Optional
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {step.done ? (
                              <button
                                type="button"
                                onClick={() => setActiveStepModal(step.id)}
                                className="w-fit self-end text-[13px] font-semibold text-[#038593] hover:underline sm:self-center"
                              >
                                Review
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setActiveStepModal(step.id)}
                                className="inline-flex h-[40px] w-full items-center justify-center rounded-[11px] bg-[#038593] px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D] sm:w-auto"
                              >
                                Start
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Right: Summary Progress Card + Info Tip */}
              <aside className="flex flex-col gap-4 lg:col-span-4">
                <div className="rounded-[22px] border border-[#E4ECEE] bg-white p-6 text-center shadow-[0_6px_24px_rgba(3,133,147,0.05)]">
                  <div className="hidden lg:block">
                    <ProgressRing completed={completedCount} total={totalCount} />
                    <h2 className="mt-4 text-[18px] font-bold text-[#038593]">
                      {nextStep
                        ? `${totalCount - completedCount === 1 ? 'One step' : `${totalCount - completedCount} steps`} left`
                        : 'All set!'}
                    </h2>
                    <p className="mt-1 text-[12.5px] text-[#6B7280]">
                      {nextStep
                        ? `About ${remainingMinutes} minutes remaining`
                        : 'Your shop is fully configured'}
                    </p>
                  </div>

                  {nextStep ? (
                    <button
                      type="button"
                      onClick={() => setActiveStepModal(nextStep.id)}
                      className="mt-5 flex h-[46px] w-full items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.22)] hover:bg-[#02717D]"
                    >
                      Continue: {nextStep.title}
                    </button>
                  ) : (
                    <Link
                      href="/admin/dashboard"
                      className="mt-5 flex h-[46px] w-full items-center justify-center rounded-[12px] bg-[#038593] px-4 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.22)] hover:bg-[#02717D]"
                    >
                      Go to Dashboard
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleSkipForNow}
                    className="mt-3 text-[13px] font-semibold text-[#038593] hover:underline"
                  >
                    Skip for now
                  </button>

                  <div className="mt-6 hidden border-t border-[#EEF3F4] pt-5 text-left lg:block">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#4B5563]">
                      Why set this up
                    </p>
                    <ul className="mt-3 space-y-2.5 text-[12.5px] text-[#4B5563]">
                      {[
                        'Invoices match your branding',
                        'Your team can sign in',
                        'Customers get clear messages',
                      ].map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-[14px] bg-[#E3EFF1] px-4 py-3 text-[12px] leading-[18px] text-[#4B5563]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" />
                  <span>
                    You can finish setup later. Everything here can also be changed in{' '}
                    <Link href="/admin/settings" className="font-semibold text-[#038593] hover:underline">
                      Settings
                    </Link>
                    .
                  </span>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>

      {/* ── Step Editor Modal ── */}
      {activeStepModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <div className="w-full max-w-[500px] rounded-[22px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EEF3F4] pb-3.5">
              <h3 className="text-[17px] font-bold text-[#038593]">
                {steps.find((s) => s.id === activeStepModal)?.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveStepModal(null)}
                className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F6F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeStepModal === 'branches' && (
              <div className="mt-4 space-y-3">
                <p className="text-[12.5px] text-[#6B7280]">
                  Active branches: <strong>{setup?.data.branches.length ?? 0}</strong>
                </p>
                <ul className="max-h-[150px] space-y-1.5 overflow-y-auto text-[12.5px]">
                  {(setup?.data.branches ?? []).map((b) => (
                    <li key={b.id} className="flex items-center justify-between rounded-[10px] bg-[#F4FAFA] px-3 py-2">
                      <span className="font-semibold text-[#038593]">{b.name} ({b.shopCode})</span>
                      <span className="text-[#6B7280]">{b.phone || b.city || 'Active'}</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-[#EEF3F4] pt-3 space-y-2.5">
                  <p className="text-[12px] font-bold text-[#1F2937]">Add new branch</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input value={branchName} onChange={(e) => setBranchName(e.target.value)} placeholder="Branch name" className="h-[40px] rounded-[10px] border border-[#DCE6E8] px-3 text-[13px]" />
                    <input value={branchCode} onChange={(e) => setBranchCode(e.target.value)} placeholder="Code e.g. SG-MAT" className="h-[40px] rounded-[10px] border border-[#DCE6E8] px-3 text-[13px]" />
                  </div>
                  <input value={branchAddress} onChange={(e) => setBranchAddress(e.target.value)} placeholder="Street address" className="h-[40px] w-full rounded-[10px] border border-[#DCE6E8] px-3 text-[13px]" />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input value={branchCity} onChange={(e) => setBranchCity(e.target.value)} placeholder="City" className="h-[40px] rounded-[10px] border border-[#DCE6E8] px-3 text-[13px]" />
                    <input value={branchPhone} onChange={(e) => setBranchPhone(e.target.value)} placeholder="Phone" className="h-[40px] rounded-[10px] border border-[#DCE6E8] px-3 text-[13px]" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setActiveStepModal(null)} className="h-[40px] rounded-[10px] border border-[#DCE6E8] px-4 text-[13px] font-semibold text-[#4B5563]">Close</button>
                  <button
                    type="button"
                    disabled={isSaving || !branchName.trim() || !branchCode.trim()}
                    onClick={() => handleSaveStep('branches', { name: branchName, shopCode: branchCode, address: branchAddress, city: branchCity, phone: branchPhone })}
                    className="inline-flex h-[40px] items-center gap-1.5 rounded-[10px] bg-[#038593] px-5 text-[13px] font-semibold text-white hover:bg-[#02717D] disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{isSaving ? 'Saving...' : 'Save branch'}</span>
                  </button>
                </div>
              </div>
            )}

            {activeStepModal === 'invoice_numbering' && (
              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#4B5563]">Invoice number prefix</label>
                  <input value={invoicePrefix} onChange={(e) => setInvoicePrefix(e.target.value)} className="h-[42px] w-full rounded-[10px] border border-[#DCE6E8] px-3 text-[13.5px]" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-[#4B5563]">VAT / Tax rate (%)</label>
                    <input type="number" min={0} max={100} value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value) || 0)} className="h-[42px] w-full rounded-[10px] border border-[#DCE6E8] px-3 text-[13.5px]" />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-[#4B5563]">Tax number (TIN)</label>
                    <input value={taxNumber} onChange={(e) => setTaxNumber(e.target.value)} placeholder="e.g. TIN-4821" className="h-[42px] w-full rounded-[10px] border border-[#DCE6E8] px-3 text-[13.5px]" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setActiveStepModal(null)} className="h-[40px] rounded-[10px] border border-[#DCE6E8] px-4 text-[13px] font-semibold text-[#4B5563]">Cancel</button>
                  <button type="button" disabled={isSaving} onClick={() => handleSaveStep('invoice_numbering', { invoicePrefix, taxRate, taxNumber })} className="h-[40px] rounded-[10px] bg-[#038593] px-5 text-[13px] font-semibold text-white hover:bg-[#02717D] disabled:opacity-60">
                    {isSaving ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
              </div>
            )}

            {activeStepModal === 'templates' && (
              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#4B5563]">Company display name</label>
                  <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="h-[42px] w-full rounded-[10px] border border-[#DCE6E8] px-3 text-[13.5px]" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-[#4B5563]">Template style</label>
                    <select value={template} onChange={(e) => setTemplate(e.target.value)} className="h-[42px] w-full rounded-[10px] border border-[#DCE6E8] px-3 text-[13.5px]">
                      <option value="Classic">Classic</option>
                      <option value="Modern">Modern</option>
                      <option value="Minimal">Minimal</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-[#4B5563]">Paper size</label>
                    <select value={paperSize} onChange={(e) => setPaperSize(e.target.value)} className="h-[42px] w-full rounded-[10px] border border-[#DCE6E8] px-3 text-[13.5px]">
                      <option value="A4">A4</option>
                      <option value="A5">A5</option>
                      <option value="80mm Thermal">80mm Thermal</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setActiveStepModal(null)} className="h-[40px] rounded-[10px] border border-[#DCE6E8] px-4 text-[13px] font-semibold text-[#4B5563]">Cancel</button>
                  <button type="button" disabled={isSaving} onClick={() => handleSaveStep('templates', { companyName, template, paperSize })} className="h-[40px] rounded-[10px] bg-[#038593] px-5 text-[13px] font-semibold text-white hover:bg-[#02717D] disabled:opacity-60">
                    {isSaving ? 'Saving...' : 'Save template'}
                  </button>
                </div>
              </div>
            )}

            {activeStepModal === 'team' && (
              <div className="mt-4 space-y-4">
                <p className="text-[13px] text-[#4B5563]">
                  You currently have <strong>{setup?.data.userCount ?? 0} approved users</strong> and{' '}
                  <strong>{setup?.data.invitationCount ?? 0} invite codes</strong> configured.
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setActiveStepModal(null)} className="h-[40px] rounded-[10px] border border-[#DCE6E8] px-4 text-[13px] font-semibold text-[#4B5563]">Close</button>
                  <Link href="/admin/users" className="inline-flex h-[40px] items-center rounded-[10px] bg-[#038593] px-5 text-[13px] font-semibold text-white hover:bg-[#02717D]">
                    Manage Users &amp; Invites
                  </Link>
                </div>
              </div>
            )}

            {activeStepModal === 'notifications' && (
              <div className="mt-4 space-y-3">
                {[
                  { label: 'SMS when repair job is received', checked: smsJobReceived, set: setSmsJobReceived },
                  { label: 'SMS when device is ready for pickup', checked: smsJobReady, set: setSmsJobReady },
                  { label: 'SMS confirmation when invoice is paid', checked: smsInvoicePaid, set: setSmsInvoicePaid },
                  { label: 'Notify admins on new staff requests', checked: adminApprovals, set: setAdminApprovals },
                ].map((opt) => (
                  <label key={opt.label} className="flex items-center justify-between gap-3 rounded-[12px] border border-[#E4ECEE] px-3.5 py-3 text-[13px] font-medium text-[#374151]">
                    <span>{opt.label}</span>
                    <input type="checkbox" checked={opt.checked} onChange={(e) => opt.set(e.target.checked)} className="h-4 w-4 accent-[#038593]" />
                  </label>
                ))}
                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setActiveStepModal(null)} className="h-[40px] rounded-[10px] border border-[#DCE6E8] px-4 text-[13px] font-semibold text-[#4B5563]">Cancel</button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleSaveStep('notifications', { smsJobReceived, smsJobReady, smsInvoicePaid, adminApprovals })}
                    className="h-[40px] rounded-[10px] bg-[#038593] px-5 text-[13px] font-semibold text-white hover:bg-[#02717D] disabled:opacity-60"
                  >
                    {isSaving ? 'Saving...' : 'Save & finish setup'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
