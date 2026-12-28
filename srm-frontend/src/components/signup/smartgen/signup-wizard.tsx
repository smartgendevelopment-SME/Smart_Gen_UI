'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  buildStepQuery,
  extractAndStripSensitiveParams,
  parseWizardStepParam,
  resolveWizardStep,
  type RegistrationStepNumber,
} from '@/lib/auth/registerWizardState';
import { generateIdempotencyKey } from '@/lib/auth/registerService';
import { clearRegisterDraft, useRegisterStore } from '@/store/registration/registerStore';
import { PENDING_APPROVAL_KEY } from '@/lib/auth/signInService';
import { RegisterLayout } from './register-layout';
import { StepRole } from './step-role';
import { StepAccount } from './step-account';
import { StepVerify } from './step-verify';
import { StepBranch, type StepBranchData } from './step-branch';
import { StepDetails, type StepDetailsData } from './step-details';
import { StepReview } from './step-review';
import { StepSubmitted } from './step-submitted';

export function SmartGenSignupWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mounted = useIsMounted();

  const role = useRegisterStore((s) => s.role);
  const fullName = useRegisterStore((s) => s.fullName);
  const email = useRegisterStore((s) => s.createdEmail || s.email);
  const phone = useRegisterStore((s) => `${s.phoneCode} ${s.phone}`.trim());
  const inviteCode = useRegisterStore((s) => s.inviteCode);
  const syncInviteFromUrl = useRegisterStore((s) => s.syncInviteFromUrl);

  const [branchData, setBranchData] = useState<StepBranchData>({
    companyCode: 'SG-MAIN',
    companyName: 'SmartGen Lanka',
    companyInitials: 'SG',
    selectedBranchIds: ['smartgen-shop-main'],
    primaryBranchId: 'smartgen-shop-main',
  });

  const [realCompanyId, setRealCompanyId] = useState<string>('smartgen-tenant-main');
  const [referenceCode, setReferenceCode] = useState<string>('SG-REG-PENDING');

  // Hydrate real company & branches from Smart_Gen_API when entering Step 4+
  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return;
    const storedCompanyId = window.sessionStorage.getItem('smartgen_company_id');
    if (storedCompanyId) setRealCompanyId(storedCompanyId);

    const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
    if (!apiBase) return;

    fetch(`${apiBase}/v1/register/company?code=${encodeURIComponent(branchData.companyCode)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.success || !data.company) return;
        setRealCompanyId(data.company.id);
        const firstBranchId = data.branches?.[0]?.id;
        setBranchData((prev) => ({
          ...prev,
          companyName: data.company.name,
          companyInitials: data.company.initials || 'SG',
          ...(firstBranchId && prev.selectedBranchIds.length === 0
            ? { selectedBranchIds: [firstBranchId], primaryBranchId: firstBranchId }
            : {}),
        }));
      })
      .catch(() => undefined);
  }, [mounted, branchData.companyCode]);

  const [detailsData, setDetailsData] = useState<StepDetailsData>({
    jobTitle: '',
    employeeId: '',
    preferredLanguage: 'en',
    managerName: '',
    noteToAdmin: '',
    handlePos: false,
  });

  const rawSearch = searchParams.toString();
  const requestedStep = parseWizardStepParam(searchParams.get('step'));

  // Block duplicate signups: once a registration request is submitted and pending,
  // redirect directly to /pending-approval until the administrator approves it.
  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return;
    if (requestedStep === 7) return;
    const pendingRaw = window.sessionStorage.getItem(PENDING_APPROVAL_KEY);
    const pendingFlag = window.localStorage.getItem('smartgen_pending_registration_status');
    if (pendingRaw || pendingFlag === 'PENDING') {
      router.replace('/pending-approval');
    }
  }, [mounted, requestedStep, router]);

  // Extract invite/code/token once from URL and immediately strip them from browser URL
  useEffect(() => {
    const { extractedCode, hasSensitiveParams } = extractAndStripSensitiveParams(rawSearch);
    if (extractedCode) {
      syncInviteFromUrl(extractedCode);
    }
    if (hasSensitiveParams) {
      const cleanedQuery = buildStepQuery(rawSearch, requestedStep);
      router.replace(`/signup?${cleanedQuery}`);
    }
  }, [rawSearch, requestedStep, router, syncInviteFromUrl]);

  const activeStep = mounted
    ? resolveWizardStep({
        requestedStep,
        role,
        inviteCode,
      })
    : 1;

  useEffect(() => {
    if (!mounted) return;
    if (activeStep !== requestedStep) {
      const nextQuery = buildStepQuery(rawSearch, activeStep);
      router.replace(`/signup?${nextQuery}`);
    }
  }, [mounted, activeStep, requestedStep, rawSearch, router]);

  const goToStep = (targetStep: RegistrationStepNumber) => {
    const nextQuery = buildStepQuery(rawSearch, targetStep);
    router.push(`/signup?${nextQuery}`);
  };

  const handleBack = () => {
    if (activeStep === 1) {
      clearRegisterDraft();
      router.push('/login');
    } else if (activeStep === 7) {
      clearRegisterDraft();
      router.push('/login');
    } else {
      goToStep((activeStep - 1) as RegistrationStepNumber);
    }
  };

  const handleExitToSignIn = () => {
    clearRegisterDraft();
  };

  return (
    <RegisterLayout
      currentStep={activeStep}
      onBack={handleBack}
      onSignInNavigate={handleExitToSignIn}
    >
      {activeStep === 1 && (
        <StepRole
          onContinue={() => goToStep(2)}
          onExitToSignIn={handleExitToSignIn}
        />
      )}
      {activeStep === 2 && (
        <StepAccount
          onChangeRole={() => goToStep(1)}
          onSuccess={() => goToStep(3)}
          onExitToSignIn={handleExitToSignIn}
        />
      )}
      {activeStep === 3 && (
        <StepVerify
          onBackToAccount={() => goToStep(2)}
          onGoToRole={() => goToStep(1)}
          onVerified={() => goToStep(4)}
        />
      )}
      {activeStep === 4 && (
        <StepBranch
          role={role}
          value={branchData}
          onChange={setBranchData}
          onChangeRole={() => goToStep(1)}
          onContinue={() => goToStep(5)}
        />
      )}
      {activeStep === 5 && (
        <StepDetails
          role={role}
          companyId={realCompanyId}
          companyName={branchData.companyName}
          primaryBranchId={branchData.primaryBranchId}
          value={detailsData}
          onChange={setDetailsData}
          onChangeRole={() => goToStep(1)}
          onChangeBranch={() => goToStep(4)}
          onContinue={() => goToStep(6)}
        />
      )}
      {activeStep === 6 && (
        <StepReview
          role={role}
          fullName={fullName}
          email={email}
          phone={phone}
          branchData={branchData}
          detailsData={detailsData}
          onEditStep={(target) => goToStep(target)}
          onBack={() => goToStep(5)}
          onSubmit={async () => {
            const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
            const regToken =
              typeof window !== 'undefined'
                ? window.sessionStorage.getItem('smartgen_registration_token')
                : null;

            if (!apiBase || !regToken) {
              toast.error('Your registration session expired. Please verify your email again.');
              goToStep(2);
              return;
            }

            try {
              const normalizedRole =
                role === 'ADMIN' || role === 'MANAGER' || role === 'FRONT_DESK' || role === 'TECHNICIAN'
                  ? role
                  : 'TECHNICIAN';

              const res = await fetch(`${apiBase}/v1/register/request`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Accept: 'application/json',
                  Authorization: `Bearer ${regToken}`,
                  'Idempotency-Key': generateIdempotencyKey(),
                },
                body: JSON.stringify({
                  role: normalizedRole,
                  company_id: realCompanyId,
                  branch_id: branchData.primaryBranchId,
                  job_title: detailsData.jobTitle.trim() || `${normalizedRole.replace('_', ' ')} Officer`,
                  employee_id: detailsData.employeeId.trim() || null,
                  approver: detailsData.managerId || null,
                  note_to_admin: detailsData.noteToAdmin.trim() || null,
                  preferred_language: detailsData.preferredLanguage,
                  pos_enabled: normalizedRole === 'FRONT_DESK' ? detailsData.handlePos : false,
                  invite_token: inviteCode?.trim() || null,
                }),
              });

              const payload = (await res.json().catch(() => ({}))) as {
                request_id?: string;
                message?: string;
              };

              if (!res.ok) {
                toast.error(payload?.message || 'Could not submit registration request.');
                return;
              }

              const reqId = payload?.request_id || 'SG-REG-SUBMITTED';
              setReferenceCode(reqId);

              if (typeof window !== 'undefined') {
                window.sessionStorage.setItem(
                  PENDING_APPROVAL_KEY,
                  JSON.stringify({
                    email,
                    fullName,
                    branchName: branchData.companyName,
                    role: normalizedRole,
                  }),
                );
                window.localStorage.setItem('smartgen_pending_registration_status', 'PENDING');
              }

              toast.success('Registration request submitted for admin approval!');
              goToStep(7);
            } catch {
              toast.error('Network error while submitting your request. Please try again.');
            }
          }}
        />
      )}
      {activeStep === 7 && (
        <StepSubmitted
          role={role}
          fullName={fullName}
          email={email}
          companyName={branchData.companyName}
          primaryBranchId={branchData.primaryBranchId}
          referenceCode={referenceCode}
        />
      )}
    </RegisterLayout>
  );
}
