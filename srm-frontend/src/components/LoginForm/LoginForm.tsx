'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { AlertCircle, ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { setCredentials } from '@/store/slices/authSlice';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  DEMO_AUTH_ENABLED,
  DEMO_CREDENTIALS,
  authenticateUser,
  REMEMBER_ME_PREF_KEY,
  REMEMBERED_EMAIL_KEY,
} from '@/lib/auth/signInService';
import {
  type SignInFieldErrors,
  validateSignInField,
  validateSignInForm,
} from '@/lib/auth/signInSchema';

function readSavedEmail(mounted: boolean): string {
  if (!mounted || typeof window === 'undefined') return '';
  return window.localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? '';
}

function readSavedRememberPref(mounted: boolean): boolean {
  if (!mounted || typeof window === 'undefined') return true;
  return window.localStorage.getItem(REMEMBER_ME_PREF_KEY) !== 'false';
}

function LoginFormContent({ mounted }: { mounted: boolean }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const emailId = useId();
  const emailErrorId = useId();
  const passwordId = useId();
  const passwordErrorId = useId();
  const rememberId = useId();
  const formErrorId = useId();

  const passwordInputRef = useRef<HTMLInputElement | null>(null);
  const redirectSafetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [email, setEmail] = useState(() =>
    readSavedEmail(mounted) || (DEMO_AUTH_ENABLED ? DEMO_CREDENTIALS.email : ''),
  );
  const [password, setPassword] = useState(() =>
    DEMO_AUTH_ENABLED ? DEMO_CREDENTIALS.password : '',
  );
  const [rememberMe, setRememberMe] = useState(() => readSavedRememberPref(mounted));
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<SignInFieldErrors>({});
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectSafetyTimerRef.current) {
        clearTimeout(redirectSafetyTimerRef.current);
      }
    };
  }, []);

  const labelText = (key: string, fallback: string) => (mounted ? t(key, fallback) : fallback);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    setEmail(nextValue);
    if (formError) setFormError(null);
    if (touched.email || fieldErrors.email) {
      const nextErr = validateSignInField('email', nextValue);
      setFieldErrors((prev) => ({ ...prev, email: nextErr }));
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    setPassword(nextValue);
    if (formError) setFormError(null);
    if (touched.password || fieldErrors.password) {
      const nextErr = validateSignInField('password', nextValue);
      setFieldErrors((prev) => ({ ...prev, password: nextErr }));
    }
  };

  const handleBlur = (field: 'email' | 'password') => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const value = field === 'email' ? email : password;
    const err = validateSignInField(field, value);
    setFieldErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setFormError(null);
    setTouched({ email: true, password: true });

    const validation = validateSignInForm({ email, password, rememberMe });
    if (!validation.success || !validation.data) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const result = await authenticateUser(validation.data);

      if (result.outcome === 'SUCCESS') {
        dispatch(
          setCredentials({
            user: result.user,
            accessToken: result.accessToken,
          }),
        );
        redirectSafetyTimerRef.current = setTimeout(() => {
          setIsSubmitting(false);
        }, 6000);
        router.replace(result.redirectTo);
        return;
      }

      if (result.outcome === 'PENDING_APPROVAL') {
        setPassword('');
        redirectSafetyTimerRef.current = setTimeout(() => {
          setIsSubmitting(false);
        }, 6000);
        router.replace(result.redirectTo);
        return;
      }

      if (result.clearPassword) {
        setPassword('');
      }
      setFormError(result.message);
      setIsSubmitting(false);

      if (result.clearPassword) {
        requestAnimationFrame(() => {
          passwordInputRef.current?.focus();
        });
      }
    } catch {
      setPassword('');
      setFormError('Unable to sign in right now. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[420px] mx-auto flex flex-col items-center">
      {/* SmartGen Logo */}
      <div className="mb-6 flex items-center justify-center">
        <Link
          href="/"
          aria-label="SmartGen Home"
          className="inline-flex items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2"
        >
          <Image
            src="/SmartGen Teal Techburst Logo.png"
            alt="SmartGen"
            width={263}
            height={88}
            priority
            className="h-[64px] sm:h-[72px] w-auto object-contain"
          />
        </Link>
      </div>

      {/* Heading */}
      <div className="text-center mb-7">
        <h1 className="text-[28px] font-bold leading-[34px] text-[#038593]">
          {labelText('auth.welcomeBack', 'Welcome back')}
        </h1>
        <p className="mt-2 text-[15px] font-normal leading-[22px] tracking-[0.001em] text-[#656062]">
          {labelText('auth.signInSubtitle', 'Sign in to continue to your branch')}
        </p>
      </div>

      {/* Sign in Card */}
      <div className="w-full rounded-[20px] border border-[#D9E7E8] bg-white p-6 sm:p-[25px] shadow-[0_8px_24px_rgba(3,133,147,0.08)]">
        <form
          onSubmit={handleSubmit}
          method="post"
          noValidate
          aria-describedby={formError ? formErrorId : undefined}
          className="space-y-4"
        >
          {/* Generic / Status Error Banner */}
          {formError && (
            <div
              id={formErrorId}
              role="alert"
              aria-live="assertive"
              className="flex items-start gap-2.5 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-medium leading-[18px] text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          {/* Email Field */}
          <div>
            <label
              htmlFor={emailId}
              className="mb-2 block text-[13px] font-semibold leading-[20px] text-[#656062]"
            >
              {labelText('auth.emailLabel', 'Email address')}
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                <Mail className="h-[18px] w-[18px] text-[#656062]" aria-hidden="true" />
              </div>
              <input
                id={emailId}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={email}
                onChange={handleEmailChange}
                onBlur={() => handleBlur('email')}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? emailErrorId : undefined}
                className={`h-[52px] w-full rounded-[14px] border bg-[#FCFDFE] pl-[46px] pr-4 text-[14px] sm:text-[15px] text-[#1F2937] placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:ring-2 disabled:opacity-70 ${
                  fieldErrors.email
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                    : 'border-[#D9E7E8] focus:border-[#038593] focus:ring-[#02A9B7]/25'
                }`}
              />
            </div>
            {fieldErrors.email && (
              <p
                id={emailErrorId}
                role="alert"
                className="mt-1.5 text-[12px] font-medium leading-[16px] text-[#DC2626]"
              >
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor={passwordId}
              className="mb-2 block text-[13px] font-semibold leading-[20px] text-[#656062]"
            >
              {labelText('auth.passwordLabel', 'Password')}
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                <Lock className="h-[18px] w-[18px] text-[#656062]" aria-hidden="true" />
              </div>
              <input
                ref={passwordInputRef}
                id={passwordId}
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={handlePasswordChange}
                onBlur={() => handleBlur('password')}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? passwordErrorId : undefined}
                className={`h-[52px] w-full rounded-[14px] border bg-[#FCFDFE] pl-[46px] pr-[52px] text-[14px] sm:text-[15px] text-[#1F2937] placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:ring-2 disabled:opacity-70 ${
                  fieldErrors.password
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                    : 'border-[#D9E7E8] focus:border-[#038593] focus:ring-[#02A9B7]/25'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isSubmitting}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute right-1 top-1 flex h-[44px] w-[44px] items-center justify-center rounded-[10px] text-[#656062] hover:text-[#038593] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] transition-colors disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                ) : (
                  <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p
                id={passwordErrorId}
                role="alert"
                className="mt-1.5 text-[12px] font-medium leading-[16px] text-[#DC2626]"
              >
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <div className="relative flex h-5 w-5 items-center justify-center">
                <input
                  id={rememberId}
                  name="rememberMe"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isSubmitting}
                  className="peer h-5 w-5 cursor-pointer appearance-none rounded-[4px] border border-[#D9E7E8] bg-[#FCFDFE] checked:border-[#02A9B7] checked:bg-[#02A9B7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-1 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                />
                <Check
                  aria-hidden="true"
                  strokeWidth={3}
                  className="pointer-events-none absolute h-3 w-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity"
                />
              </div>
              <label
                htmlFor={rememberId}
                className="cursor-pointer select-none text-[13px] font-normal leading-[20px] text-[#656062]"
              >
                {labelText('auth.rememberMe', 'Remember me')}
              </label>
            </div>

            <Link
              href="/forgot-password"
              className="rounded text-[13px] font-semibold leading-[20px] tracking-[0.001em] text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-1 transition-colors"
            >
              {labelText('auth.forgotPassword', 'Forgot password?')}
            </Link>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#038593] px-4 text-[16px] font-semibold leading-[24px] tracking-[0.0078em] text-[#FCFDFE] shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D] active:bg-[#02616B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 transition-all disabled:cursor-not-allowed disabled:opacity-75"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{labelText('auth.signingIn', 'Signing in...')}</span>
                </>
              ) : (
                <>
                  <span>{labelText('auth.signIn', 'Sign in')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Demo Credentials Helper (visible only while DEMO_AUTH_ENABLED is true) */}
      {DEMO_AUTH_ENABLED && (
        <div className="mt-4 w-full rounded-[14px] border border-[#CFE7E9] bg-[#EEF8F9] px-4 py-3 text-[12px] text-[#038593]">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold text-[#026A75]">Demo Login Enabled</p>
              <p className="mt-0.5 truncate text-[#4B5563]">
                {DEMO_CREDENTIALS.email} · {DEMO_CREDENTIALS.password}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail(DEMO_CREDENTIALS.email);
                setPassword(DEMO_CREDENTIALS.password);
                setFieldErrors({});
                setFormError(null);
              }}
              className="shrink-0 rounded-lg bg-[#038593] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#02717D]"
            >
              Use demo
            </button>
          </div>
        </div>
      )}

      {/* Signup Link */}
      <p className="mt-6 text-center text-[13px] font-normal leading-[20px] tracking-[0.001em] text-[#656062]">
        {labelText('auth.needAccess', 'Need access?')}{' '}
        <Link
          href="/signup"
          className="rounded font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-1 transition-colors"
        >
          {labelText('auth.signup', 'Signup')}
        </Link>
      </p>

      {/* Footer Attribution */}
      <footer className="mt-8 text-center">
        <p className="text-[11px] font-normal leading-[16px] tracking-[0.02em] text-[#656062]/60">
          {labelText('auth.poweredBy', 'Powered by Futura Solutions')}
        </p>
      </footer>
    </div>
  );
}

export default function LoginForm() {
  const mounted = useIsMounted();
  return <LoginFormContent key={mounted ? 'client' : 'ssr'} mounted={mounted} />;
}
