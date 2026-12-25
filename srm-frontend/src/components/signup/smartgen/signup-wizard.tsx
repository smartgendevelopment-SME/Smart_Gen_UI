'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  buildStepQuery,
  extractAndStripSensitiveParams,
  parseWizardStepParam,
  resolveWizardStep,
  type RegistrationStepNumber,
} from '@/lib/auth/registerWizardState';
import { clearRegisterDraft, useRegisterStore } from '@/store/registration/registerStore';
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
    companyCode: 'SG-4K7M-2Q9X',
    companyName: 'Lanka Care Group',
    companyInitials: 'LK',
    selectedBranchIds: ['colombo', 'kandy'],
    primaryBranchId: 'colombo',
  });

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
          onSubmit={() => goToStep(7)}
        />
      )}
      {activeStep === 7 && (
        <StepSubmitted
          role={role}
          fullName={fullName}
          email={email}
          companyName={branchData.companyName}
          primaryBranchId={branchData.primaryBranchId}
        />
      )}
    </RegisterLayout>
  );
}
