'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Headphones,
  Info,
  KeyRound,
  Package,
  Shield,
  Wrench,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  REGISTER_ROLES,
  type RegisterRoleId,
  validateRoleStep,
} from '@/lib/auth/registerSchema';
import { useRegisterStore } from '@/store/registration/registerStore';

const ROLE_ICONS: Record<RegisterRoleId, React.ComponentType<{ className?: string }>> = {
  FRONT_DESK: Headphones,
  TECHNICIAN: Wrench,
  STAFF: Package,
  ADMIN: Shield,
};

interface StepRoleProps {
  onContinue: () => void;
  onExitToSignIn?: () => void;
}

export function StepRole({ onContinue, onExitToSignIn }: StepRoleProps) {
  const { t } = useTranslation();
  const mounted = useIsMounted();

  const role = useRegisterStore((s) => s.role);
  const inviteCode = useRegisterStore((s) => s.inviteCode);
  const inviteFromUrl = useRegisterStore((s) => s.inviteFromUrl);
  const setRole = useRegisterStore((s) => s.setRole);
  const setInviteCode = useRegisterStore((s) => s.setInviteCode);

  const [roleError, setRoleError] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [showRoleGuide, setShowRoleGuide] = useState(false);

  const tx = (key: string, fallback: string) => (mounted ? t(key, fallback) : fallback);

  const handleSelectRole = (selected: RegisterRoleId) => {
    setRole(selected);
    setRoleError(null);
    setInviteError(null);
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateRoleStep({ role, inviteCode });
    if (!validation.success) {
      setRoleError(validation.roleError ?? null);
      setInviteError(validation.inviteError ?? null);
      return;
    }
    setRoleError(null);
    setInviteError(null);
    onContinue();
  };

  return (
    <div className="w-full max-w-[580px] mx-auto">
      {/* Heading */}
      <div className="text-center mb-6">
        <h1
          id="register-role-heading"
          className="text-[24px] sm:text-[26px] font-bold leading-[32px] text-[#038593]"
        >
          {tx('register.roleHeading', 'Create your account')}
        </h1>
        <p className="mt-2 mx-auto max-w-[420px] text-[13.5px] sm:text-[14.5px] leading-[21px] text-[#656062]">
          {tx(
            'register.roleSubtitle',
            "First, choose the role that matches your work. You'll only see the screens for your role.",
          )}
        </p>
      </div>

      <form onSubmit={handleContinue} noValidate>
        {/* Role Cards Grid (2x2 on sm+, stacked on mobile) */}
        <div
          role="radiogroup"
          aria-labelledby="register-role-heading"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4"
        >
          {REGISTER_ROLES.map((item) => {
            const Icon = ROLE_ICONS[item.id];
            const isSelected = role === item.id;

            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectRole(item.id)}
                className={`group relative flex sm:flex-col items-center sm:items-start gap-3.5 sm:gap-0 rounded-[16px] border p-4 sm:p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 ${
                  isSelected
                    ? 'border-[#038593] bg-[#F2FAFB] shadow-[0_6px_18px_rgba(3,133,147,0.12)] ring-1 ring-[#038593]'
                    : 'border-[#D9E7E8] bg-white hover:border-[#89D0D6] hover:bg-[#FAFDFD] shadow-[0_2px_10px_rgba(3,133,147,0.04)]'
                }`}
              >
                {/* Icon + Mobile/Desktop Header */}
                <div className="flex shrink-0 sm:w-full items-center justify-between sm:mb-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                      isSelected
                        ? 'bg-[#038593] text-white'
                        : 'bg-[#E9F5F6] text-[#038593] group-hover:bg-[#DCF0F2]'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>

                  {/* Desktop right badges & radio */}
                  <div className="hidden sm:flex items-center gap-2">
                    {item.inviteRequired && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF3E7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#F49423]"
                        />
                        {tx('register.inviteRequired', 'Invite required')}
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-[#038593] bg-[#038593] text-white'
                          : 'border-[#D9E7E8] bg-white'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                  </div>
                </div>

                {/* Role Title & Description */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-bold leading-[20px] text-[#038593]">
                      {tx(`register.roles.${item.id}.title`, item.title)}
                    </span>
                    {item.inviteRequired && (
                      <span className="inline-flex sm:hidden items-center gap-1 rounded-full bg-[#FDF3E7] px-2 py-0.5 text-[11px] font-semibold text-[#038593]">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#F49423]"
                        />
                        {tx('register.inviteRequired', 'Invite required')}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[12px] leading-[17.5px] text-[#656062]">
                    {tx(`register.roles.${item.id}.description`, item.description)}
                  </p>
                </div>

                {/* Mobile Radio Indicator */}
                <span
                  aria-hidden="true"
                  className={`flex sm:hidden h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-[#038593] bg-[#038593] text-white'
                      : 'border-[#D9E7E8] bg-white'
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>

        {/* Admin Invite Section (shown when Admin is selected) */}
        {role === 'ADMIN' && (
          <div className="mt-4 rounded-[14px] border border-[#FCD9B6] bg-[#FFFBF5] p-4">
            {inviteFromUrl && inviteCode ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-[13px] font-medium text-[#038593]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#02A9B7]" aria-hidden="true" />
                  <span>
                    {tx('register.inviteApplied', 'Invitation code applied:')}{' '}
                    <code className="rounded bg-[#E9F5F6] px-1.5 py-0.5 font-mono text-xs font-semibold">
                      {inviteCode}
                    </code>
                  </span>
                </div>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="admin-invite-code"
                  className="mb-1.5 block text-[13px] font-semibold text-[#656062]"
                >
                  {tx('register.inviteCodeLabel', 'Administrator invitation code')}
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <KeyRound className="h-4 w-4 text-[#656062]" aria-hidden="true" />
                  </div>
                  <input
                    id="admin-invite-code"
                    type="text"
                    placeholder={tx(
                      'register.inviteCodePlaceholder',
                      'Enter invite code from your admin',
                    )}
                    value={inviteCode}
                    onChange={(e) => {
                      setInviteCode(e.target.value);
                      if (inviteError) setInviteError(null);
                    }}
                    aria-invalid={Boolean(inviteError)}
                    aria-describedby={inviteError ? 'admin-invite-error' : undefined}
                    className={`h-[44px] w-full rounded-[12px] border bg-white pl-10 pr-4 text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 ${
                      inviteError
                        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                        : 'border-[#D9E7E8] focus:border-[#038593] focus:ring-[#02A9B7]/25'
                    }`}
                  />
                </div>
                {inviteError ? (
                  <p
                    id="admin-invite-error"
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-[12.5px] font-semibold text-[#DC2626]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{inviteError}</span>
                  </p>
                ) : (
                  <p className="mt-1.5 text-[12px] text-[#656062]">
                    {tx(
                      'register.inviteCodeHelper',
                      'Admin accounts need an invitation link or code from an existing administrator.',
                    )}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {roleError && (
          <p role="alert" className="mt-3 text-center text-[13px] font-medium text-[#DC2626]">
            {roleError}
          </p>
        )}

        {/* Info Note Banner */}
        <div className="mt-4 flex items-start gap-2.5 rounded-[12px] border border-[#D9E7E8] bg-[#E5EFF0] px-4 py-3 text-[12px] leading-[17.5px] text-[#4E595B]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#038593]" aria-hidden="true" />
          <p>
            {tx(
              'register.roleNote',
              "Not sure which role to pick? Ask your administrator. You can't change your role later without their approval.",
            )}
          </p>
        </div>

        {/* Continue Button */}
        <div className="mt-4">
          <button
            type="submit"
            disabled={!role}
            className="flex h-[48px] w-full items-center justify-center rounded-[12px] bg-[#038593] px-5 text-[15px] font-semibold text-[#FCFDFE] shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 transition-all disabled:cursor-not-allowed disabled:bg-[#D8E4E5] disabled:text-[#656062]/75 disabled:shadow-none"
          >
            {tx('register.continue', 'Continue')}
          </button>
        </div>
      </form>

      {/* Bottom Links */}
      <div className="mt-5 space-y-1.5 text-center text-[12.5px] sm:text-[13px] text-[#656062]">
        <p>
          {tx('register.alreadyHaveAccount', 'Already have an account?')}{' '}
          <Link
            href="/login"
            onClick={onExitToSignIn}
            className="font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded"
          >
            {tx('register.signIn', 'Sign in')}
          </Link>
        </p>
        <p className="hidden sm:block text-[12.5px]">
          <button
            type="button"
            onClick={() => setShowRoleGuide(true)}
            className="font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded"
          >
            {tx('register.askAdminLink', 'Ask your administrator')}
          </button>
        </p>
      </div>

      {/* Role Help Dialog */}
      {showRoleGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="role-guide-title"
            className="w-full max-w-[460px] rounded-[20px] border border-[#D9E7E8] bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="role-guide-title" className="text-[18px] font-bold text-[#038593]">
                  Which role should I choose?
                </h2>
                <p className="mt-1 text-[13px] text-[#656062]">
                  Your branch administrator confirms your role before activating your access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRoleGuide(false)}
                aria-label="Close role guide"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#656062] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#4E595B]">
              {REGISTER_ROLES.map((item) => (
                <li key={item.id} className="rounded-xl border border-[#D9E7E8] bg-[#FCFDFE] p-3">
                  <span className="font-semibold text-[#038593]">
                    {tx(`register.roles.${item.id}.title`, item.title)}:
                  </span>{' '}
                  {tx(`register.roles.${item.id}.description`, item.description)}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setShowRoleGuide(false)}
              className="mt-5 h-10 w-full rounded-xl bg-[#038593] text-[14px] font-semibold text-white hover:bg-[#02717D]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
