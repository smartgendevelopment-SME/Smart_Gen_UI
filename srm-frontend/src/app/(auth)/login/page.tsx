'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import LoginForm from '@/components/LoginForm/LoginForm';
import LoginSidebar from '@/components/LoginSidebar/LoginSidebar';
import { LanguageSwitcher } from '@/components/common/language-switcher';
import { useIsMounted } from '@/hooks/useIsMounted';

export default function LoginPage() {
  const { t } = useTranslation();
  const mounted = useIsMounted();

  const heading = mounted
    ? t('auth.branchHeading', 'One system for every branch')
    : 'One system for every branch';
  const subheading = mounted
    ? t(
        'auth.branchSubheading',
        'Manage your repair workflow, inventory, and point of sale from a single unified dashboard.',
      )
    : 'Manage your repair workflow, inventory, and point of sale from a single unified dashboard.';

  return (
    <div className="flex min-h-screen w-full bg-[#FCFDFE] lg:grid lg:grid-cols-2">
      {/* Left Panel - Desktop only */}
      <div className="hidden lg:block lg:min-h-screen">
        <LoginSidebar heading={heading} subheading={subheading} />
      </div>

      {/* Right Panel - Auth Form */}
      <main className="relative flex flex-1 flex-col justify-center overflow-hidden bg-[#FCFDFE] px-6 py-12 sm:px-10">
        {/* Ambient Decorative Blur Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 h-[300px] w-[300px] rounded-full bg-[#D9E7E8] opacity-70 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 h-[380px] w-[380px] rounded-full bg-[#89D0D6] opacity-25 blur-[120px]"
        />

        {/* Top-right Language Switcher */}
        <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-5">
          <LanguageSwitcher />
        </div>

        {/* Form Container */}
        <div className="relative z-10 w-full py-4">
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
