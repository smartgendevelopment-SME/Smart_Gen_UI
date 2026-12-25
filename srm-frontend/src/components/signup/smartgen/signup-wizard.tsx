'use client';

import React, { useEffect } from 'react';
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
import { FindYourTeamSidebarFooter, StepBranch } from './step-branch';

export function SmartGenSignupWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mounted = useIsMounted();

  const role = useRegisterStore((s) => s.role);
  const inviteCode = useRegisterStore((s) => s.inviteCode);
  const emailVerified = useRegisterStore((s) => s.emailVerified);
  const syncInviteFromUrl = useRegisterStore((s) => s.syncInviteFromUrl);
  const setPendingVerifyCode = useRegisterStore((s) => s.setPendingVerifyCode);

  const rawSearch = searchParams.toString();
  const requestedStep = parseWizardStepParam(searchParams.get('step'));

  // Extract invite/code/token once from URL and immediately strip them from browser URL
  useEffect(() => {
    const { extractedInviteCode, extractedVerifyCode, hasSensitiveParams } =
      extractAndStripSensitiveParams(rawSearch);
    if (extractedInviteCode) {
      syncInviteFromUrl(extractedInviteCode);
    }
    if (extractedVerifyCode) {
      setPendingVerifyCode(extractedVerifyCode);
    }
    if (hasSensitiveParams) {
      const cleanedQuery = buildStepQuery(rawSearch, requestedStep);
      router.replace(`/signup?${cleanedQuery}`);
    }
  }, [rawSearch, requestedStep, router, setPendingVerifyCode, syncInviteFromUrl]);

  const activeStep = mounted
    ? resolveWizardStep({
        requestedStep,
        role,
        inviteCode,
        emailVerified,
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
    } else if (activeStep === 2) {
      goToStep(1);
    } else if (activeStep === 3) {
      goToStep(2);
    } else {
      goToStep(3);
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
      sidebarFooter={activeStep === 4 ? <FindYourTeamSidebarFooter /> : undefined}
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
          onChangeRole={() => goToStep(1)}
          onExitToSignIn={handleExitToSignIn}
        />
      )}
    </RegisterLayout>
  );
}
