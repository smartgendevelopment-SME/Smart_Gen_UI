'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronRight,
  Clock,
  Info,
  Layers,
  LayoutGrid,
  Lightbulb,
  MapPin,
  Package,
  Settings,
  Shield,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { setCredentials } from '@/store/slices/authSlice';
import {
  DEMO_ACCESS_TOKEN,
  DEMO_USER,
} from '@/lib/auth/signInService';

const SETUP_STEPS = [
  {
    id: 'company',
    title: 'Company profile',
    required: true,
    description: 'Name, address, logo, TIN and VAT-registered toggle',
    icon: Building2,
    active: true,
  },
  {
    id: 'branches',
    title: 'Branches',
    required: true,
    description: 'Add each branch with name, address and invoice code',
    icon: MapPin,
  },
  {
    id: 'departments',
    title: 'Departments',
    required: true,
    description: 'Confirm Repair and Inventory, and who works in each',
    icon: Layers,
  },
  {
    id: 'team',
    title: 'Your team',
    required: true,
    description: 'Share the company code, approve requests or invite people by role and department',
    icon: Users,
  },
  {
    id: 'settings',
    title: 'Business settings',
    required: false,
    description: 'VAT rate, invoice numbering, warranty defaults, languages and approval rules',
    icon: Settings,
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [previewBranch, setPreviewBranch] = useState('Colombo Main');
  const [previewDept, setPreviewDept] = useState('Repair');

  const navigateToDashboard = () => {
    // Ensure demo auth cookies & Redux state are set so proxy.ts allows /admin/dashboard
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('auth_token', DEMO_ACCESS_TOKEN);
      window.localStorage.setItem('selected_branch', 'main');
      const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
      const maxAgeAttr = `; max-age=${60 * 60 * 24 * 7}`;
      document.cookie = `token=${encodeURIComponent(DEMO_ACCESS_TOKEN)}; path=/${maxAgeAttr}; SameSite=Lax${secureFlag}`;
      document.cookie = `user_role=ADMIN; path=/${maxAgeAttr}; SameSite=Lax${secureFlag}`;
      document.cookie = `user_branch=main; path=/${maxAgeAttr}; SameSite=Lax${secureFlag}`;
    }
    dispatch(
      setCredentials({
        user: DEMO_USER,
        accessToken: DEMO_ACCESS_TOKEN,
      }),
    );
    router.push('/admin/dashboard?branch=main');
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#FCFDFE] px-5 py-6 sm:px-8 lg:px-12">
      {/* Subtle Ambient Shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-20 h-[260px] w-[260px] rounded-full bg-[#E3F0F1] opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-[280px] w-[280px] rounded-full bg-[#D7ECEE] opacity-75"
      />

      {/* Top Logo */}
      <header className="relative z-10 mx-auto max-w-[1040px]">
        <Link href="/login" className="inline-flex items-center">
          <Image
            src="/SmartGen Teal Techburst Logo.png"
            alt="SmartGen"
            width={263}
            height={88}
            priority
            className="h-[40px] w-auto object-contain sm:h-[44px]"
          />
        </Link>
      </header>

      <main className="relative z-10 mx-auto mt-6 max-w-[980px] pb-10">
        {/* Top Split: Welcome + 5 Setup Steps */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Welcome Summary */}
          <div className="flex flex-col items-center text-center lg:col-span-5">
            <div className="relative flex h-[86px] w-[86px] items-center justify-center rounded-full bg-[#E8F6F7]">
              <ShieldCheck className="h-9 w-9 text-[#038593]" strokeWidth={2} />
              <span
                aria-hidden="true"
                className="absolute right-0 top-1 h-2 w-2 rounded-full bg-[#F5921E]"
              />
            </div>

            <h1 className="mt-5 text-[28px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[32px]">
              Welcome, Nimal
            </h1>
            <p className="mt-2 max-w-[300px] text-[14px] leading-[21px] text-[#656062]">
              You&apos;re the Admin for Lanka Law Solutions. Let&apos;s get your branches and teams ready.
            </p>

            {/* Pills */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F6F7] px-3 py-1 text-[12px] font-semibold text-[#038593]">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                Admin
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E8] bg-white px-3 py-1 text-[12px] font-medium text-[#374151]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E6F6F7] text-[9px] font-bold text-[#038593]">
                  LL
                </span>
                Lanka Law Solutions
              </span>
            </div>

            {/* Progress */}
            <div className="mt-6 w-full max-w-[320px]">
              <div className="mb-2 flex items-center justify-between text-[12px] font-medium text-[#656062]">
                <span>0 of 5 steps done</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  About 10 minutes
                </span>
              </div>
              <div className="h-[5px] w-full overflow-hidden rounded-full bg-[#E2EEF0]">
                <div className="h-full w-[8%] rounded-full bg-[#038593]" />
              </div>
            </div>
          </div>

          {/* Right Setup Cards */}
          <div className="space-y-3 lg:col-span-7">
            {SETUP_STEPS.map((step) => {
              const Icon = step.icon;
              if (step.active) {
                return (
                  <div
                    key={step.id}
                    className="rounded-[18px] border-[1.5px] border-[#0297A5] bg-white p-4 shadow-[0_8px_24px_rgba(3,133,147,0.08)] sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E8F6F7] text-[#038593]">
                          <Icon className="h-4 w-4" strokeWidth={2} />
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-[14.5px] font-bold text-[#038593]">
                              {step.title}
                            </h2>
                            <span className="text-[10px] font-bold uppercase tracking-[0.04em] text-[#4B5563]">
                              Required
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12px] text-[#656062]">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="rounded-full bg-[#F1F5F6] px-2.5 py-1 text-[11px] font-medium text-[#4B5563]">
                        To do
                      </span>
                      <button
                        type="button"
                        onClick={navigateToDashboard}
                        className="inline-flex h-[36px] items-center gap-1 rounded-[10px] bg-[#038593] px-4 text-[12.5px] font-semibold text-white hover:bg-[#02717D]"
                      >
                        <span>Start</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={navigateToDashboard}
                  className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-[#E2ECEE] bg-white p-4 text-left shadow-[0_2px_10px_rgba(3,133,147,0.03)] transition-colors hover:border-[#02A9B7] hover:bg-[#F8FCFC]"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E8F6F7] text-[#038593]">
                      <Icon className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14px] font-bold text-[#038593]">
                          {step.title}
                        </span>
                        {step.required && (
                          <span className="text-[10px] font-bold uppercase tracking-[0.04em] text-[#4B5563]">
                            Required
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[12px] text-[#656062]">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded-full bg-[#F1F5F6] px-2.5 py-0.5 text-[10.5px] font-medium text-[#4B5563]">
                      To do
                    </span>
                    {!step.required && (
                      <span className="rounded-full border border-[#DCE6E8] bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-[#6B7280]">
                        Optional
                      </span>
                    )}
                    <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Two Switches to Know Callout */}
        <section className="mt-8 rounded-[20px] border border-[#CFE7E9] bg-[#EBF7F8] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-[14.5px] font-bold text-[#038593]">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              <span>Two switches to know</span>
            </h2>
            <button
              type="button"
              onClick={navigateToDashboard}
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
            >
              <span>Try it</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Branch toggle preview */}
            <div>
              <p className="text-[12.5px] font-bold text-[#038593]">Branch toggle</p>
              <p className="mt-1 text-[12px] text-[#4B5563]">
                Switch between one branch or All branches to see each branch&apos;s activity.
              </p>

              <div className="mt-3 max-w-[240px]">
                <div className="flex h-[36px] items-center justify-between rounded-[10px] border border-[#DCE6E8] bg-white px-3 text-[12px] font-semibold text-[#038593]">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" />
                    {previewBranch}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </div>

                <div className="mt-2 rounded-[12px] border border-[#DCE6E8] bg-white p-1.5 shadow-sm">
                  {['Colombo Main', 'Kandy', 'Galle', 'All branches'].map((b) => {
                    const active = previewBranch === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setPreviewBranch(b)}
                        className={`flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors ${
                          active
                            ? 'bg-[#E6F6F7] font-semibold text-[#038593]'
                            : 'text-[#4B5563] hover:bg-[#F5FAFA]'
                        }`}
                      >
                        {b === 'All branches' ? (
                          <LayoutGrid className="h-3.5 w-3.5" />
                        ) : (
                          <Building2 className="h-3.5 w-3.5" />
                        )}
                        <span>{b}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Department dropdown preview */}
            <div>
              <p className="text-[12.5px] font-bold text-[#038593]">
                Department dropdown
              </p>
              <p className="mt-1 text-[12px] text-[#4B5563]">
                Switch between Repair, Inventory or All to open that department&apos;s dashboard.
              </p>

              <div className="mt-3 max-w-[240px]">
                <div className="flex h-[36px] items-center justify-between rounded-[10px] border border-[#DCE6E8] bg-white px-3 text-[12px] font-semibold text-[#038593]">
                  <span className="inline-flex items-center gap-1.5">
                    <Wrench className="h-3.5 w-3.5" />
                    {previewDept}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </div>

                <div className="mt-2 rounded-[12px] border border-[#DCE6E8] bg-white p-1.5 shadow-sm">
                  {[
                    { name: 'Repair', icon: Wrench, tone: 'teal' },
                    { name: 'Inventory', icon: Package, tone: 'amber' },
                    { name: 'All', icon: LayoutGrid, tone: 'teal' },
                  ].map((d) => {
                    const Icon = d.icon;
                    const active = previewDept === d.name;
                    return (
                      <button
                        key={d.name}
                        type="button"
                        onClick={() => setPreviewDept(d.name)}
                        className={`flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors ${
                          active
                            ? 'bg-[#E6F6F7] font-semibold text-[#038593]'
                            : 'text-[#4B5563] hover:bg-[#F5FAFA]'
                        }`}
                      >
                        <Icon
                          className={`h-3.5 w-3.5 ${
                            d.tone === 'amber' ? 'text-[#D97706]' : 'text-[#038593]'
                          }`}
                        />
                        <span>{d.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-[11.5px] text-[#4B5563]">
            They sit in the top bar of the Admin dashboard. Other roles don&apos;t see them; Front Desk and Technician stay in Repair, Staff in their own department.
          </p>
        </section>

        {/* Info Banner */}
        <div className="mt-4 flex items-center gap-2.5 rounded-[12px] bg-[#DCE6E7] px-4 py-3 text-[12px] text-[#4B5563]">
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#038593] text-white">
            <Info className="h-2.5 w-2.5" strokeWidth={3} />
          </span>
          <span>You can do this later from Settings. Your progress is saved.</span>
        </div>

        {/* Footer Actions */}
        <div className="mt-5 flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={navigateToDashboard}
            className="px-4 py-2 text-[13.5px] font-semibold text-[#656062] transition-colors hover:text-[#038593]"
          >
            Go to dashboard
          </button>
          <button
            type="button"
            onClick={navigateToDashboard}
            className="inline-flex h-[44px] items-center justify-center rounded-[12px] bg-[#038593] px-6 text-[14px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] transition-colors hover:bg-[#02717D]"
          >
            Continue setup
          </button>
        </div>
      </main>
    </div>
  );
}
