'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useIsMounted } from '@/hooks/useIsMounted';
import { validateRoleStep } from '@/lib/auth/registerSchema';
import { useRegisterStore } from '@/store/registration/registerStore';
import { RegisterLayout } from './register-layout';
import { StepRole } from './step-role';
import { StepAccount } from './step-account';
import { StepVerify } from './step-verify';

function parseStepParam(rawStep: string | null): 1 | 2 | 3 {
  if (rawStep === '2') return 2;
  if (rawStep === '3') return 3;
  return 1;
}

export function SmartGenSignupWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mounted = useIsMounted();

  const role = useRegisterStore((s) => s.role);
  const inviteCode = useRegisterStore((s) => s.inviteCode);
  const accountCreated = useRegisterStore((s) => s.accountCreated);
  const createdEmail = useRegisterStore((s) => s.createdEmail);
  const syncInviteFromUrl = useRegisterStore((s) => s.syncInviteFromUrl);

  const requestedStep = parseStepParam(searchParams.get('step'));
  const urlInvite =
    searchParams.get('invite') ||
    searchParams.get('inviteCode') ||
    searchParams.get('code') ||
    searchParams.get('token') ||
    '';

  useEffect(() => {
    if (urlInvite.trim()) {
      syncInviteFromUrl(urlInvite);
    }
  }, [urlInvite, syncInviteFromUrl]);

  // Enforce step guards only after client hydration so sessionStorage draft is ready
  const roleStepValid = validateRoleStep({
    role,
    inviteCode: urlInvite.trim() || inviteCode,
  }).success;

  let activeStep: 1 | 2 | 3 = requestedStep;
  if (mounted) {
    if (requestedStep >= 2 && !roleStepValid) {
      activeStep = 1;
    } else if (requestedStep === 3 && (!accountCreated || !createdEmail)) {
      activeStep = roleStepValid ? 2 : 1;
    }
  } else {
    activeStep = 1;
  }

  useEffect(() => {
    if (!mounted) return;
    if (activeStep !== requestedStep) {
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.set('step', String(activeStep));
      router.replace(`/signup?${nextParams.toString()}`);
    }
  }, [mounted, activeStep, requestedStep, router, searchParams]);

  const goToStep = (targetStep: 1 | 2 | 3) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set('step', String(targetStep));
    router.push(`/signup?${nextParams.toString()}`);
  };

  const handleBack = () => {
    if (activeStep === 1) {
      router.push('/login');
    } else if (activeStep === 2) {
      goToStep(1);
    } else {
      goToStep(2);
    }
  };

  return (
    <RegisterLayout currentStep={activeStep} onBack={handleBack}>
      {activeStep === 1 && <StepRole onContinue={() => goToStep(2)} />}
      {activeStep === 2 && (
        <StepAccount
          onChangeRole={() => goToStep(1)}
          onSuccess={() => goToStep(3)}
        />
      )}
      {activeStep === 3 && <StepVerify onBackToAccount={() => goToStep(2)} />}
    </RegisterLayout>
  );
}
