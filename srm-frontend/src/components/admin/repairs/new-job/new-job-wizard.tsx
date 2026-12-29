'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Coins,
  FileWarning,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Menu,
  PenTool,
  Smartphone,
  User,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import {
  JOB_DRAFT_STORAGE_KEY,
  STEP_LABELS,
  createInitialJobDraft,
  formatLkrExact,
  formatPromisedLabel,
  type IntakeCustomer,
  type JobStep,
  type NewJobDraft,
} from './new-job-types';
import {
  useCreateIntakeJobMutation,
  useGetIntakeMetaQuery,
} from '@/services/api/repairIntakeApiSlice';
import { StepCustomer } from './step-customer';
import { StepDevice } from './step-device';
import { StepFault } from './step-fault';
import { StepQuote } from './step-quote';
import { StepSignature } from './step-signature';
import { StepReview } from './step-review';
import { StepCreated } from './step-created';

export const NewJobWizard: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [step, setStep] = useState<JobStep>(1);
  const [draft, setDraft] = useState<NewJobDraft>(() => createInitialJobDraft('Colombo'));
  const [isCreating, setIsCreating] = useState(false);
  const [savedNotice, setSavedNotice] = useState('Draft');

  const [step1Error, setStep1Error] = useState<string | undefined>();
  const [step2Errors, setStep2Errors] = useState<{ brand?: string; model?: string; imei?: string }>({});
  const [step3Errors, setStep3Errors] = useState<{ description?: string; photos?: string }>({});
  const [step4Errors, setStep4Errors] = useState<{ advance?: string; promisedDate?: string }>({});
  const [step5Error, setStep5Error] = useState<string | undefined>();

  // Hydrate saved draft once on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(JOB_DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<NewJobDraft>;
        if (parsed && typeof parsed === 'object' && !parsed.createdJobId) {
          setDraft((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const updateDraft = (patch: Partial<NewJobDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(JOB_DRAFT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors (e.g. large base64 photos)
      }
      return next;
    });
    setSavedNotice('Saved');
  };

  const handleSaveDraft = () => {
    try {
      window.localStorage.setItem(JOB_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage errors
    }
    setSavedNotice('Saved');
    toast.success('Draft saved');
  };

  const validateAndAdvance = () => {
    if (step === 1) {
      if (!draft.customer) {
        setStep1Error('Please select an existing customer or add a new one to continue.');
        return;
      }
      setStep1Error(undefined);
      setStep(2);
      return;
    }

    if (step === 2) {
      const errs: { brand?: string; model?: string; imei?: string } = {};
      if (!draft.brand.trim()) errs.brand = 'Please choose a brand.';
      if (!draft.model.trim()) errs.model = 'Please enter the device model.';
      const digits = draft.imei.replace(/\D/g, '');
      if (draft.deviceType === 'Phone' && !draft.noImeiFound && digits.length < 15) {
        errs.imei = 'Enter the 15-digit IMEI or tick "I can\'t find the IMEI or serial number".';
      }
      setStep2Errors(errs);
      if (Object.keys(errs).length > 0) return;
      setStep(3);
      return;
    }

    if (step === 3) {
      const errs: { description?: string; photos?: string } = {};
      if (draft.faultDescription.trim().length < 5) {
        errs.description = 'Please describe the fault (at least 5 characters).';
      }
      if (draft.photos.length === 0 && !draft.photosDeclined) {
        errs.photos = 'Add at least 1 intake photo or select "Customer declined photos".';
      }
      setStep3Errors(errs);
      if (Object.keys(errs).length > 0) return;
      setStep(4);
      return;
    }

    if (step === 4) {
      const errs: { advance?: string; promisedDate?: string } = {};
      if (draft.quotedPrice > 0 && draft.advancePayment > draft.quotedPrice) {
        errs.advance = 'Advance payment cannot exceed the quoted price.';
      }
      if (!draft.promisedDate) {
        errs.promisedDate = 'Choose a promised date.';
      }
      setStep4Errors(errs);
      if (Object.keys(errs).length > 0) return;
      setStep(5);
      return;
    }

    if (step === 5) {
      const isSigned = Boolean(draft.signatureDataUrl || draft.typedSignature.trim());
      if (!draft.customerAbsent && (!isSigned || !draft.termsAccepted)) {
        setStep5Error(
          'Please draw a signature (or type the customer name) and tick the agreement box, or click "Customer isn\'t here".',
        );
        return;
      }
      setStep5Error(undefined);
      setStep(6);
      return;
    }
  };

  const { data: metaRes, isLoading: isMetaLoading, refetch: refetchMeta } = useGetIntakeMetaQuery({
    branch: draft.branch,
  });
  const [createJobApi] = useCreateIntakeJobMutation();

  const liveCustomers: IntakeCustomer[] = metaRes?.data.customers ?? [];
  const liveTechnicians = metaRes?.data.technicians ?? [];
  const liveBranches = metaRes?.data.branches ?? ['Colombo'];

  const handleCreateJob = async () => {
    setIsCreating(true);
    try {
      const res = await createJobApi({
        branch: draft.branch,
        customerId: draft.customer?.id,
        deviceType: draft.deviceType,
        brand: draft.brand,
        model: draft.model,
        imei: draft.imei,
        imei2: draft.imei2,
        noImeiFound: draft.noImeiFound,
        colour: draft.colour,
        accessories: draft.accessories,
        screenLock: draft.screenLock,
        commonFaults: draft.commonFaults,
        faultDescription: draft.faultDescription,
        condition: draft.condition as unknown as Record<string, string | null>,
        photos: draft.photos.map((p) => ({ name: p.name, dataUrl: p.dataUrl })),
        photosDeclined: draft.photosDeclined,
        customerNotes: draft.customerNotes,
        quotedPrice: draft.quotedPrice,
        advancePayment: draft.advancePayment,
        paymentMethod: draft.paymentMethod,
        paymentReference: draft.paymentReference,
        promisedDate: draft.promisedDate,
        promisedTime: draft.promisedTime,
        priority: draft.priority,
        technicianId: draft.technicianId,
        internalNote: draft.internalNote,
        secureNote: draft.secureNote,
        signatureDataUrl: draft.signatureDataUrl,
        typedSignature: draft.typedSignature,
        termsAccepted: draft.termsAccepted,
        customerAbsent: draft.customerAbsent,
        signedAt: draft.signedAt,
      }).unwrap();

      const newRef = res.data.reference;
      setDraft((prev) => ({
        ...prev,
        createdJobId: newRef,
        createdAt: res.data.createdAt,
      }));
      try {
        window.localStorage.removeItem(JOB_DRAFT_STORAGE_KEY);
      } catch {
        // Ignore
      }
      setStep(7);
      toast.success(`Repair job ${newRef} saved to database`);
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || 'Failed to create repair job. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCreateAnother = () => {
    setDraft(createInitialJobDraft(draft.branch));
    setStep1Error(undefined);
    setStep2Errors({});
    setStep3Errors({});
    setStep4Errors({});
    setStep5Error(undefined);
    setSavedNotice('Draft');
    setStep(1);
  };

  const activeTech = liveTechnicians.find((t) => t.id === draft.technicianId);
  const balanceDue = Math.max(0, draft.quotedPrice - draft.advancePayment);
  const isSigned = Boolean(draft.signatureDataUrl || draft.typedSignature.trim());
  const currentStepLabel =
    step === 7 ? 'Created' : STEP_LABELS.find((s) => s.step === step)?.label || '';

  return (
    <div className="min-h-screen w-full bg-[#F5FAFB]">
      <OverviewSidebar
        activeNavId="repair"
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
        {/* Top Breadcrumb Bar */}
        <header className="sticky top-0 z-20 flex h-[60px] items-center justify-between border-b border-[#E6EFF0] bg-[#F8FCFC]/90 px-4 backdrop-blur sm:px-6 lg:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#DCE6E8] bg-white text-[#038593] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px]">
              <Link href="/admin/repairs" className="text-[#6B7280] hover:text-[#038593]">
                Repair
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
              <span className={step === 7 ? 'text-[#6B7280]' : 'font-semibold text-[#038593]'}>
                New job
              </span>
              {currentStepLabel && step > 1 && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
                  <span className="font-semibold text-[#038593]">{currentStepLabel}</span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={draft.branch}
              onChange={(e) => updateDraft({ branch: e.target.value })}
              aria-label="Select branch"
              className="hidden h-[30px] rounded-full border border-[#DCE6E8] bg-white px-3 text-[12px] font-semibold text-[#038593] focus:outline-none sm:inline-flex"
            >
              {liveBranches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            {step < 7 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2F3] px-3 py-1 text-[12px] font-semibold text-[#4B5563]">
                {savedNotice === 'Saved' && <Check className="h-3 w-3 text-[#038593]" />}
                {savedNotice}
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-7">
          <div className="mx-auto w-full max-w-[1320px]">
            {step === 7 && draft.createdJobId ? (
              <StepCreated
                draft={draft}
                technicians={liveTechnicians}
                jobId={draft.createdJobId}
                onCreateAnother={handleCreateAnother}
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Main Wizard Card (Left Stepper + Step Content) */}
                <div className="rounded-[22px] border border-[#E4ECEE] bg-white shadow-[0_6px_24px_rgba(3,133,147,0.05)] lg:col-span-8">
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    {/* Vertical Stepper (Desktop/Tablet) */}
                    <aside className="hidden border-r border-[#EEF3F4] p-5 md:col-span-4 md:block lg:col-span-3">
                      <p className="mb-4 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                        New repair job
                      </p>
                      <ol className="space-y-4">
                        {STEP_LABELS.map((s) => {
                          const completed = s.step < step;
                          const active = s.step === step;
                          return (
                            <li key={s.step}>
                              <button
                                type="button"
                                disabled={s.step > step}
                                onClick={() => setStep(s.step)}
                                className="flex w-full items-center gap-2.5 text-left disabled:cursor-default"
                              >
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold transition-colors ${
                                    completed || active
                                      ? 'bg-[#038593] text-white'
                                      : 'border border-[#D3E0E2] bg-white text-[#6B7280]'
                                  }`}
                                >
                                  {completed ? <Check className="h-3.5 w-3.5" strokeWidth={2.8} /> : s.step}
                                </span>
                                <span
                                  className={`text-[12.5px] leading-tight ${
                                    active
                                      ? 'font-bold text-[#038593]'
                                      : completed
                                        ? 'font-medium text-[#374151]'
                                        : 'text-[#6B7280]'
                                  }`}
                                >
                                  {s.label}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    </aside>

                    {/* Step Body */}
                    <div className="flex flex-col justify-between p-5 sm:p-7 md:col-span-8 lg:col-span-9">
                      <div>
                        {/* Horizontal Segmented Progress Bar */}
                        <div className="mb-5 grid grid-cols-6 gap-1.5">
                          {STEP_LABELS.map((s) => (
                            <div
                              key={s.step}
                              className={`h-[4px] rounded-full transition-colors ${
                                s.step <= step ? 'bg-[#038593]' : 'bg-[#E2ECEE]'
                              }`}
                            />
                          ))}
                        </div>

                        {step === 1 && (
                          <StepCustomer
                            customers={liveCustomers}
                            isLoading={isMetaLoading}
                            branch={draft.branch}
                            selectedCustomer={draft.customer}
                            onSelectCustomer={(customer) => {
                              updateDraft({ customer });
                              setStep1Error(undefined);
                            }}
                            onCustomerCreated={() => {
                              refetchMeta();
                            }}
                            error={step1Error}
                          />
                        )}

                        {step === 2 && (
                          <StepDevice
                            draft={draft}
                            onChange={updateDraft}
                            onEditCustomer={() => setStep(1)}
                            errors={step2Errors}
                          />
                        )}

                        {step === 3 && (
                          <StepFault
                            draft={draft}
                            onChange={updateDraft}
                            onEditCustomer={() => setStep(1)}
                            errors={step3Errors}
                          />
                        )}

                        {step === 4 && (
                          <StepQuote
                            draft={draft}
                            technicians={liveTechnicians}
                            onChange={updateDraft}
                            onEditCustomer={() => setStep(1)}
                            errors={step4Errors}
                          />
                        )}

                        {step === 5 && (
                          <StepSignature
                            draft={draft}
                            onChange={updateDraft}
                            onEditCustomer={() => setStep(1)}
                            error={step5Error}
                          />
                        )}

                        {step === 6 && (
                          <StepReview
                            draft={draft}
                            technicians={liveTechnicians}
                            onJumpToStep={(target) => setStep(target)}
                          />
                        )}
                      </div>

                      {/* Wizard Footer Actions */}
                      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF3F4] pt-5">
                        <div className="flex items-center gap-3">
                          {step > 1 && (
                            <button
                              type="button"
                              onClick={() => setStep((prev) => Math.max(1, prev - 1) as JobStep)}
                              className="inline-flex h-[42px] items-center gap-1.5 rounded-[12px] border border-[#038593] bg-white px-4 text-[13.5px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
                            >
                              <ArrowLeft className="h-4 w-4" />
                              <span>Back</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={handleSaveDraft}
                            className="text-[13px] font-semibold text-[#038593] hover:underline"
                          >
                            Save draft
                          </button>
                        </div>

                        {step < 6 ? (
                          <button
                            type="button"
                            onClick={validateAndAdvance}
                            className="inline-flex h-[44px] items-center gap-1.5 rounded-[12px] bg-[#038593] px-6 text-[13.5px] font-semibold text-white shadow-[0_6px_14px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
                          >
                            <span>Next</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isCreating}
                            onClick={handleCreateJob}
                            className="inline-flex h-[44px] items-center gap-2 rounded-[12px] bg-[#038593] px-6 text-[13.5px] font-semibold text-white shadow-[0_6px_14px_rgba(3,133,147,0.2)] hover:bg-[#02717D] disabled:opacity-70"
                          >
                            {isCreating ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Creating...</span>
                              </>
                            ) : (
                              <>
                                <Check className="h-4 w-4" strokeWidth={2.6} />
                                <span>Create job</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Live Summary Sidebar */}
                <aside className="lg:col-span-4">
                  {step === 6 ? (
                    <div className="sticky top-[80px] rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_4px_18px_rgba(3,133,147,0.04)]">
                      <h2 className="text-[15px] font-bold text-[#038593]">What happens next</h2>
                      <ol className="mt-4 space-y-3 text-[13px] text-[#4B5563]">
                        {[
                          'Job ID is created (for example CMB-2025-00418)',
                          'Status is Received',
                          activeTech ? `${activeTech.name} is notified` : 'Appears in unassigned queue',
                          draft.advancePayment > 0
                            ? 'The advance is recorded as a payment'
                            : 'Final balance collected at pickup',
                          'You can print the job slip',
                        ].map((item, idx) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6F6F7] text-[10.5px] font-bold text-[#038593]">
                              {idx + 1}
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ol>
                      <p className="mt-4 border-t border-[#EEF3F4] pt-3 text-[11.5px] text-[#6B7280]">
                        Nothing is created until you tap Create job.
                      </p>
                    </div>
                  ) : (
                    <div className="sticky top-[80px] rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_4px_18px_rgba(3,133,147,0.04)]">
                      <h2 className="text-[15px] font-bold text-[#038593]">Job summary</h2>

                      <ul className="mt-4 divide-y divide-[#F0F4F5] text-[12.5px]">
                        <li className="flex items-start gap-2.5 pb-3">
                          <User className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" />
                          <div>
                            <p className="text-[#6B7280]">Customer</p>
                            <p className="font-semibold text-[#1F2937]">
                              {draft.customer ? draft.customer.name : 'Not added yet'}
                            </p>
                          </div>
                        </li>

                        <li className="flex items-start gap-2.5 py-3">
                          <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" />
                          <div>
                            <p className="text-[#6B7280]">Device</p>
                            <p className="font-semibold text-[#1F2937]">
                              {draft.brand || draft.model
                                ? `${draft.brand} ${draft.model}`.trim()
                                : 'Not added yet'}
                            </p>
                          </div>
                        </li>

                        <li className="flex items-start gap-2.5 py-3">
                          <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" />
                          <div>
                            <p className="text-[#6B7280]">Fault</p>
                            <p className="font-semibold text-[#1F2937]">
                              {draft.commonFaults.length > 0
                                ? draft.commonFaults.join(', ')
                                : draft.faultDescription
                                  ? `${draft.faultDescription.slice(0, 32)}...`
                                  : 'Not added yet'}
                            </p>
                          </div>
                        </li>

                        <li className="flex items-start gap-2.5 py-3">
                          <Coins className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" />
                          <div>
                            <p className="text-[#6B7280]">Quote / Balance due</p>
                            <p className="font-semibold text-[#038593]">
                              {draft.quotedPrice > 0
                                ? `${formatLkrExact(draft.quotedPrice)} (${formatLkrExact(balanceDue)} due)`
                                : 'Not set'}
                            </p>
                          </div>
                        </li>

                        <li className="flex items-start gap-2.5 py-3">
                          <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" />
                          <div>
                            <p className="text-[#6B7280]">Due date</p>
                            <p className="font-semibold text-[#1F2937]">
                              {formatPromisedLabel(draft.promisedDate, draft.promisedTime)}
                            </p>
                          </div>
                        </li>

                        <li className="flex items-start gap-2.5 py-3">
                          <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" />
                          <div>
                            <p className="text-[#6B7280]">Technician</p>
                            <p className="font-semibold text-[#1F2937]">
                              {activeTech ? activeTech.name : 'Assign later'}
                            </p>
                          </div>
                        </li>

                        <li className="flex items-start gap-2.5 py-3">
                          <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" />
                          <div>
                            <p className="text-[#6B7280]">Photos</p>
                            <p className="font-semibold text-[#1F2937]">
                              {draft.photos.length} of 6
                            </p>
                          </div>
                        </li>

                        {step >= 5 && (
                          <li className="flex items-start gap-2.5 pt-3">
                            <PenTool className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" />
                            <div>
                              <p className="text-[#6B7280]">Signature status</p>
                              <span
                                className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                                  isSigned
                                    ? 'bg-[#E6F6F7] text-[#038593]'
                                    : 'bg-[#FDF1E0] text-[#B45309]'
                                }`}
                              >
                                {isSigned ? 'Signed' : 'Unsigned intake'}
                              </span>
                            </div>
                          </li>
                        )}
                      </ul>

                      <div className="mt-4 rounded-[11px] bg-[#F1F5F6] px-3.5 py-2.5 text-[11.5px] text-[#4B5563]">
                        {savedNotice === 'Saved'
                          ? '✓ Saved · Draft autosaved just now'
                          : 'Job ID is created when you finish.'}
                      </div>
                    </div>
                  )}
                </aside>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
