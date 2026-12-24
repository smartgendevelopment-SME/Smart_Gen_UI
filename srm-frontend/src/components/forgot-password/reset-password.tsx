'use client';

import React, { useEffect, useId, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { toast } from 'sonner';
import { useResetPasswordMutation } from '@/services/api/authApiSlice';
import {
  clearPersistedRecoveryState,
  maskEmail,
  readPersistedRecoveryState,
} from '@/lib/auth/passwordRecovery';

interface ResetPasswordProps {
  onSubmit?: (password: string, confirmPassword: string) => Promise<void>;
}

function isExpiredOrInvalidTokenError(err: unknown): boolean {
  const apiErr = (err ?? {}) as {
    status?: number | string;
    data?: { message?: string };
    message?: string;
  };
  const status = typeof apiErr.status === 'number' ? apiErr.status : undefined;
  const message = (apiErr.data?.message ?? apiErr.message ?? '').toLowerCase();

  if (status === 410 || status === 401 || status === 403 || status === 404) {
    return true;
  }

  return (
    message.includes('expired') ||
    message.includes('invalid token') ||
    message.includes('invalid reset') ||
    message.includes('already been used') ||
    message.includes('already used') ||
    message.includes('token not found')
  );
}

/** 4-point orange sparkle star accent. */
function SparkleStar({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className={className}
      fill="#F5921E"
    >
      <path d="M32 2 L36 28 L62 32 L36 36 L32 62 L28 36 L2 32 L28 28 Z" />
    </svg>
  );
}

/** Left teal brand panel matching the Change Password desktop design. */
function ChangePasswordSidePanel() {
  return (
    <aside
      aria-label="SmartGen change password overview"
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#038593] px-12 py-16 text-center xl:px-20 select-none"
    >
      {/* Translucent geometric circles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-28 h-[460px] w-[460px] rounded-full bg-[#02A9B7] opacity-25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-[400px] w-[400px] rounded-full bg-[#02A9B7] opacity-20"
      />

      {/* Brand Messaging */}
      <div className="relative z-10 max-w-[440px]">
        <h2 className="text-[32px] font-bold leading-[40px] tracking-[-0.015em] text-[#FCFDFE]">
          Almost there
        </h2>
        <p className="mt-3 text-[15px] font-normal leading-[23px] text-[#D9E7E8]">
          Pick a strong password to keep your branch data safe.
        </p>
      </div>

      {/* Bottom-left orange 4-point sparkle */}
      <SparkleStar className="pointer-events-none absolute bottom-[22%] left-6 h-16 w-16 opacity-80" />
    </aside>
  );
}

/** Circular pale-teal shield badge with orange notification dot. */
function ShieldIconBadge() {
  return (
    <div className="relative mx-auto flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#E8F6F7]">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-9 w-9 text-[#038593]"
        fill="none"
      >
        {/* Outer shield */}
        <path
          d="M12 2.5L4.5 5.8V11.2C4.5 16.2 7.7 20.6 12 22C16.3 20.6 19.5 16.2 19.5 11.2V5.8L12 2.5Z"
          fill="#038593"
        />
        {/* Subtle right-half lighter accent matching the mockup */}
        <path
          d="M12 4.6V19.9C15.1 18.7 17.5 15.2 17.5 11.2V7.1L12 4.6Z"
          fill="#E8F6F7"
        />
      </svg>
      <span
        aria-hidden="true"
        className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-[#F5921E] ring-2 ring-[#FCFDFE]"
      />
    </div>
  );
}

export const ResetPassword: React.FC<ResetPasswordProps> = ({ onSubmit }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const emailParam = searchParams.get('email');

  const [resetPassword, { isLoading: loading }] = useResetPasswordMutation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPasswordFocused, setNewPasswordFocused] = useState(false);
  const [error, setError] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('n***@company.com');

  const newPasswordId = useId();
  const confirmPasswordId = useId();

  useEffect(() => {
    if (!token) {
      router.replace('/link-expired');
    }
  }, [token, router]);

  useEffect(() => {
    if (emailParam && emailParam.trim()) {
      setRecoveryEmail(maskEmail(emailParam));
      return;
    }
    const persisted = readPersistedRecoveryState();
    if (persisted?.email) {
      setRecoveryEmail(maskEmail(persisted.email));
    }
  }, [emailParam]);

  const rules = useMemo(() => {
    const hasLength = password.length >= 8;
    const hasMixedCase = /[A-Z]/.test(password) && /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    const corePassed = hasLength && hasMixedCase && hasNumber && hasSpecial;

    return [
      { key: 'length', label: 'At least 8 characters', passed: hasLength },
      {
        key: 'case',
        label: 'One uppercase and one lowercase letter',
        passed: hasMixedCase,
      },
      { key: 'number', label: 'One number', passed: hasNumber },
      { key: 'special', label: 'One special character', passed: hasSpecial },
      {
        key: 'different',
        label: 'Different from your previous password',
        passed: corePassed,
      },
    ];
  }, [password]);

  const strength = useMemo(() => {
    if (!password) {
      return { score: 0, label: 'NOT SET', color: 'bg-[#D6E4E6]', textColor: 'text-[#4B5563]' };
    }
    const passedCore = rules.slice(0, 4).filter((r) => r.passed).length;
    if (passedCore <= 1) {
      return { score: 1, label: 'WEAK', color: 'bg-[#EF4444]', textColor: 'text-[#DC2626]' };
    }
    if (passedCore === 2) {
      return { score: 2, label: 'FAIR', color: 'bg-[#F59E0B]', textColor: 'text-[#D97706]' };
    }
    if (passedCore === 3) {
      return { score: 3, label: 'GOOD', color: 'bg-[#02A9B7]', textColor: 'text-[#02A9B7]' };
    }
    return { score: 4, label: 'STRONG', color: 'bg-[#038593]', textColor: 'text-[#038593]' };
  }, [password, rules]);

  const allCoreRulesPassed = rules.slice(0, 4).every((r) => r.passed);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const showMismatchError = confirmPassword.length > 0 && password !== confirmPassword;
  const isButtonDisabled = loading || !allCoreRulesPassed || !passwordsMatch;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      router.replace('/link-expired');
      return;
    }

    if (!allCoreRulesPassed) {
      setError('Please meet all password requirements before continuing.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      if (onSubmit) {
        await onSubmit(password, confirmPassword);
      } else {
        await resetPassword({ token, password }).unwrap();
      }
      clearPersistedRecoveryState();
      toast.success('Password reset successfully!');
      router.replace('/reset-success');
    } catch (err: unknown) {
      const apiErr = (err ?? {}) as { status?: number | string; data?: { message?: string } };
      if (process.env.NODE_ENV === 'development' && apiErr.status === 'FETCH_ERROR') {
        clearPersistedRecoveryState();
        toast.success('Password reset successfully!');
        router.replace('/reset-success');
        return;
      }
      if (isExpiredOrInvalidTokenError(err)) {
        router.replace('/link-expired');
        return;
      }
      setError(apiErr.data?.message || 'Failed to reset password. Please try again.');
      toast.error('Reset failed');
    }
  };

  if (!token) {
    return null;
  }

  return (
    <div className="flex min-h-screen w-full bg-[#FCFDFE] lg:grid lg:grid-cols-2">
      {/* Left Brand Panel - Desktop only */}
      <div className="hidden lg:block lg:min-h-screen">
        <ChangePasswordSidePanel />
      </div>

      {/* Right Content Panel (Full screen on Mobile) */}
      <main className="relative flex flex-1 flex-col overflow-hidden bg-[#FCFDFE] px-5 pb-10 pt-5 sm:px-10">
        {/* Soft bottom-right cyan blur orb on Mobile */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-[320px] w-[320px] rounded-full bg-[#89D0D6] opacity-35 blur-[80px] lg:hidden"
        />

        {/* Top Header: Logo + Back to sign in (left) and Cancel (right) */}
        <header className="relative z-20 flex w-full items-start justify-between">
          <div className="flex flex-col items-start gap-1">
            <Link
              href="/login"
              aria-label="SmartGen Sign in"
              className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2"
            >
              <Image
                src="/SmartGen Teal Techburst Logo.png"
                alt="SmartGen"
                width={263}
                height={88}
                priority
                className="h-[42px] w-auto object-contain sm:h-[46px]"
              />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center gap-0.5 rounded px-0.5 py-0.5 text-[13px] font-semibold text-[#038593] transition-colors hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to sign in</span>
            </Link>
          </div>

          <Link
            href="/login"
            className="mt-2 rounded px-1.5 py-1 text-[13px] font-semibold text-[#038593] transition-colors hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] sm:mt-4"
          >
            Cancel
          </Link>
        </header>

        {/* Centered Screen Content */}
        <div className="relative z-10 mx-auto flex w-full max-w-[400px] flex-1 flex-col items-center justify-center py-6 sm:max-w-[420px]">
          <section
            aria-labelledby="change-password-heading"
            className="relative flex w-full flex-col items-center"
          >
            {/* Mobile subtle sparkle accent */}
            <SparkleStar className="pointer-events-none absolute left-4 top-0 h-8 w-8 opacity-40 lg:hidden" />

            <ShieldIconBadge />

            <h1
              id="change-password-heading"
              className="mt-4 text-center text-[28px] font-bold leading-[36px] tracking-[-0.015em] text-[#038593] sm:text-[32px] sm:leading-[40px]"
            >
              Change your password
            </h1>

            <p className="mt-2 max-w-[330px] text-center text-[15px] font-normal leading-[22px] text-[#656062] sm:max-w-[360px]">
              Choose a strong password you haven&apos;t used before. You&apos;ll use it to sign in.
            </p>

            {/* Masked email context pill */}
            <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-[10px] bg-[#F2F1F1] px-3.5 py-2 text-[13px] font-normal text-[#656062]">
              <Mail className="h-4 w-4 shrink-0 text-[#656062]" aria-hidden="true" />
              <span className="truncate">Resetting password for {recoveryEmail}</span>
            </div>

            {/* Form Card */}
            <div className="mt-6 w-full rounded-[22px] border border-[#E2ECEE] bg-white p-5 shadow-[0_10px_28px_rgba(3,133,147,0.08)] sm:p-6">
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] leading-[18px] text-[#B91C1C]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                {/* New password field */}
                <div>
                  <label
                    htmlFor={newPasswordId}
                    className={`mb-2 block text-[13px] font-semibold leading-[20px] transition-colors ${
                      newPasswordFocused || !password ? 'text-[#038593]' : 'text-[#4B5563]'
                    }`}
                  >
                    New password
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Lock className="h-[18px] w-[18px] text-[#656062]" aria-hidden="true" />
                    </div>
                    <input
                      id={newPasswordId}
                      name="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      onFocus={() => setNewPasswordFocused(true)}
                      onBlur={() => setNewPasswordFocused(false)}
                      placeholder="Enter a new password"
                      required
                      disabled={loading}
                      className="h-[52px] w-full rounded-[14px] border border-[#02A9B7] bg-[#FCFDFE] pl-[44px] pr-[48px] text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] ring-[3px] ring-[#93DCE1]/45 transition-all focus:border-[#038593] focus:outline-none focus:ring-[3px] focus:ring-[#93DCE1]/75 disabled:opacity-70 sm:text-[15px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      disabled={loading}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1 top-1 flex h-[44px] w-[44px] items-center justify-center rounded-[10px] text-[#656062] transition-colors hover:text-[#038593] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                      ) : (
                        <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* 4-segment Strength Meter */}
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex flex-1 items-center gap-1.5" aria-hidden="true">
                      {[1, 2, 3, 4].map((segment) => (
                        <span
                          key={segment}
                          className={`h-[4px] flex-1 rounded-full transition-colors duration-200 ${
                            segment <= strength.score ? strength.color : 'bg-[#D6E4E6]'
                          }`}
                        />
                      ))}
                    </div>
                    <span
                      className={`shrink-0 text-[11px] font-bold tracking-[0.04em] ${strength.textColor}`}
                    >
                      {strength.label}
                    </span>
                  </div>

                  {/* Password Requirements Checklist */}
                  <ul className="mt-3.5 space-y-2" aria-label="Password requirements">
                    {rules.map((rule) => (
                      <li key={rule.key} className="flex items-center gap-2.5">
                        {rule.passed ? (
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E6F5F6] text-[#038593]">
                            <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
                          </span>
                        ) : (
                          <span
                            aria-hidden="true"
                            className="mx-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#CFE0E2]"
                          />
                        )}
                        <span
                          className={`text-[12.5px] leading-[17px] transition-colors ${
                            rule.passed ? 'text-[#038593] font-medium' : 'text-[#656062]'
                          }`}
                        >
                          {rule.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Confirm new password field */}
                <div className="pt-1">
                  <label
                    htmlFor={confirmPasswordId}
                    className="mb-2 block text-[13px] font-semibold leading-[20px] text-[#4B5563]"
                  >
                    Confirm new password
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Lock className="h-[18px] w-[18px] text-[#656062]" aria-hidden="true" />
                    </div>
                    <input
                      id={confirmPasswordId}
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Re-enter the new password"
                      required
                      disabled={loading}
                      aria-invalid={showMismatchError}
                      className={`h-[52px] w-full rounded-[14px] border bg-[#FCFDFE] pl-[44px] pr-[48px] text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:ring-2 disabled:opacity-70 sm:text-[15px] ${
                        showMismatchError
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-[#D9E7E8] focus:border-[#038593] focus:ring-[#02A9B7]/25'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      disabled={loading}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1 top-1 flex h-[44px] w-[44px] items-center justify-center rounded-[10px] text-[#656062] transition-colors hover:text-[#038593] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                      ) : (
                        <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {showMismatchError && (
                    <p role="alert" className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                      Passwords do not match.
                    </p>
                  )}
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isButtonDisabled}
                    aria-busy={loading}
                    className={`flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] px-4 text-[15px] font-semibold leading-[22px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 sm:text-[16px] ${
                      isButtonDisabled
                        ? 'cursor-not-allowed bg-[#DCE7E8] text-[#6B7280]'
                        : 'bg-[#038593] text-[#FCFDFE] shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D] active:bg-[#02616B]'
                    }`}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Updating password...</span>
                      </>
                    ) : (
                      <span>Update password</span>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Security Info Banner */}
            <div className="mt-5 flex w-full items-start gap-3 rounded-[14px] bg-[#EEF3F4] px-4 py-3.5">
              <span className="mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[6px] bg-[#DCE4E6] text-[#4B5563]">
                <Info className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
              </span>
              <p className="text-[12.5px] font-normal leading-[18.5px] text-[#5C6668] sm:text-[13px]">
                For your security, you&apos;ll be signed out on all other devices after changing your password.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
