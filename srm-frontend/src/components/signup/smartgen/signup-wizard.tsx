'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  buildStepQuery,
  extractAndStripSensitiveParams,
  parseWizardStepParam,
  resolveWizardStep,
} from '@/lib/auth/registerWizardState';
import { clearRegisterDraft, useRegisterStore } from '@/store/registration/registerStore';
import { RegisterLayout } from './register-layout';
import { StepRole } from './step-role';
import { StepAccount } from './step-account';
import { StepVerify } from './step-verify';

export function SmartGenSignupWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mounted = useIsMounted();

  const role = useRegisterStore((s) => s.role);
  const inviteCode = useRegisterStore((s) => s.inviteCode);
  const syncInviteFromUrl = useRegisterStore((s) => s.syncInviteFromUrl);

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

  const effectiveInviteCode = inviteCode;

  const activeStep = mounted
    ? resolveWizardStep({
        requestedStep,
        role,
        inviteCode: effectiveInviteCode,
      })
    : 1;

  useEffect(() => {
    if (!mounted) return;
    if (activeStep !== requestedStep) {
      const nextQuery = buildStepQuery(rawSearch, activeStep);
      router.replace(`/signup?${nextQuery}`);
    }
  }, [mounted, activeStep, requestedStep, rawSearch, router]);

  const goToStep = (targetStep: 1 | 2 | 3) => {
    const nextQuery = buildStepQuery(rawSearch, targetStep);
    router.push(`/signup?${nextQuery}`);
  };

  const handleBack = () => {
    if (activeStep === 1) {
      clearRegisterDraft();
      router.push('/login');
    } else if (activeStep === 2) {
      goToStep(1);
    } else {
      goToStep(2);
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
        />
      )}
    </RegisterLayout>
  );
}
