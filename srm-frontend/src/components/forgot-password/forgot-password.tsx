'use client';

import React, { useEffect, useId, useReducer, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  ChevronLeft,
  Clock,
  Info,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  Send,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/common/language-switcher';
import { useIsMounted } from '@/hooks/useIsMounted';
import { useResendCountdown } from '@/hooks/useResendCountdown';
import { useForgotPasswordMutation } from '@/services/api/authApiSlice';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  RESEND_COOLDOWN_SECONDS,
  classifyPasswordResetError,
  createInitialRecoveryState,
  getAdminSupportMailto,
  maskEmail,
  normalizeRecoveryEmail,
  passwordRecoveryReducer,
  readPersistedRecoveryState,
  validateForgotPasswordEmail,
  writePersistedRecoveryState,
} from '@/lib/auth/passwordRecovery';

interface ForgotPasswordProps {
  onSubmit?: (email: string) => Promise<void>;
}

/** Decorative teal side panel matching the FE-03 desktop designs. */
function RecoverySidePanel({
  heading,
  subheading,
  showSunburst = false,
}: {
  heading: string;
  subheading: string;
  showSunburst?: boolean;
}) {
  return (
    <aside
      aria-label="SmartGen password recovery overview"
      className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#038593] px-12 py-16 xl:px-20 select-none"
    >
      {/* Translucent geometric circles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 -top-24 h-[460px] w-[460px] rounded-full bg-[#02A9B7] opacity-25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-110px] top-[18%] h-[300px] w-[300px] rounded-full bg-[#02A9B7] opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 left-[20%] h-[420px] w-[420px] rounded-full bg-[#89D0D6] opacity-15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-[260px] w-[260px] rounded-full border-[32px] border-[#02A9B7]/20"
      />

      {/* Brand Messaging */}
      <div className="relative z-10 max-w-[440px]">
        <h2 className="text-[32px] font-bold leading-[40px] tracking-[-0.01em] text-[#FCFDFE]">
          {heading}
        </h2>
        <p className="mt-4 max-w-[380px] text-[16px] font-normal leading-[24px] text-[#D9E7E8]">
          {subheading}
        </p>
      </div>

      {/* Bottom-left orange rays accent shown on Check your email desktop screen */}
      {showSunburst && (
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="pointer-events-none absolute bottom-5 left-5 h-10 w-10 text-[#F49423]"
          fill="currentColor"
        >
          <polygon points="8,56 18,22 26,26" />
          <polygon points="10,56 38,30 43,38" />
          <polygon points="12,56 54,48 54,56" />
        </svg>
      )}
    </aside>
  );
}

/** Circular lock icon badge with orange notification dot. */
function LockIconBadge() {
  return (
    <div className="relative mx-auto flex h-[84px] w-[84px] items-center justify-center rounded-full bg-[#E8F6F7]">
      <Lock className="h-9 w-9 text-[#038593]" strokeWidth={2.2} aria-hidden="true" />
      <span
        aria-hidden="true"
        className="absolute right-1.5 top-1.5 h-3 w-3 rounded-full bg-[#F49423] ring-2 ring-[#FCFDFE]"
      />
    </div>
  );
}

/** Circular mail-check icon badge with orange radiating burst accents. */
function MailSentIconBadge() {
  return (
    <div className="relative mx-auto flex h-[112px] w-[112px] items-center justify-center">
      {/* Subtle orange sunburst wedges matching design */}
      <svg
        aria-hidden="true"
        viewBox="0 0 112 112"
        className="pointer-events-none absolute inset-0 h-full w-full text-[#F49423]"
        fill="currentColor"
      >
        {/* Top */}
        <polygon points="56,12 52.5,2 59.5,2" />
        {/* Upper-left */}
        <polygon points="31,20 22,13 28,9" />
        {/* Upper-right */}
        <polygon points="81,20 84,9 90,13" />
        {/* Far-left */}
        <polygon points="17,41 6,36 10,30" />
        {/* Far-right */}
        <polygon points="95,41 102,30 106,36" />
        {/* Right-middle */}
        <polygon points="96,58 106,55 106,62" />
      </svg>

      <div className="relative flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#E8F6F7]">
        <MailCheck className="h-9 w-9 text-[#038593]" strokeWidth={2} aria-hidden="true" />
      </div>
    </div>
  );
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onSubmit }) => {
  const { t } = useTranslation();
  const mounted = useIsMounted();
  const [forgotPassword] = useForgotPasswordMutation();

  const [state, dispatch] = useReducer(
    passwordRecoveryReducer,
    undefined,
    createInitialRecoveryState,
  );
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);
  const [touched, setTouched] = useState(false);
  const hasHydratedRef = useRef(false);

  const emailId = useId();
  const emailErrorId = useId();
  const statusBannerId = useId();

  const countdown = useResendCountdown(state.cooldownEndsAt);
  const isSubmitting = state.status === 'submitting';
  const isRateLimited = state.status === 'rate_limited' && countdown.isActive;
  const emailValidationError = validateForgotPasswordEmail(state.email);
  const isEmailValid = !emailValidationError;
  const adminMailto = getAdminSupportMailto();

  // Hydrate persisted state on mount so page refreshes never reset the 45s timer
  useEffect(() => {
    const persisted = readPersistedRecoveryState();
    if (persisted) {
      dispatch({ type: 'HYDRATE', payload: persisted });
    }
    hasHydratedRef.current = true;
  }, []);

  // Persist recovery state whenever step, email, or active cooldown changes
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    if (state.step === 'sent' || (state.cooldownEndsAt && state.cooldownEndsAt > Date.now())) {
      writePersistedRecoveryState({
        step: state.step,
        email: state.email,
        cooldownEndsAt: state.cooldownEndsAt,
      });
    }
  }, [state.step, state.email, state.cooldownEndsAt]);

  const label = (key: string, fallback: string, options?: Record<string, string | number>) =>
    mounted ? t(key, { defaultValue: fallback, ...options }) : fallback;

  const requestResetLink = async (rawEmail: string) => {
    const normalizedEmail = normalizeRecoveryEmail(rawEmail);
    dispatch({ type: 'SUBMIT_START' });

    try {
      if (onSubmit) {
        await onSubmit(normalizedEmail);
      } else if (isSupabaseConfigured()) {
        const supabase = getSupabaseBrowserClient('local');
        if (!supabase) {
          throw { status: 500, message: 'Authentication service is not configured.' };
        }
        const redirectTo =
          typeof window !== 'undefined'
            ? `${window.location.origin}/reset-password`
            : undefined;
        const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo,
        });
        if (error) {
          throw {
            status: error.status ?? 400,
            data: { message: error.message },
            message: error.message,
          };
        }
      } else {
        await forgotPassword({ email: normalizedEmail }).unwrap();
      }

      const cooldownEndsAt = Date.now() + RESEND_COOLDOWN_SECONDS * 1000;
      dispatch({
        type: 'SUBMIT_SUCCESS',
        email: normalizedEmail,
        cooldownEndsAt,
      });
      writePersistedRecoveryState({
        step: 'sent',
        email: normalizedEmail,
        cooldownEndsAt,
      });
    } catch (err) {
      const apiErr = (err ?? {}) as { status?: number | string };
      if (
        process.env.NODE_ENV === 'development' &&
        !isSupabaseConfigured() &&
        apiErr.status === 'FETCH_ERROR'
      ) {
        // UI preview fallback when no backend or Supabase config is present in dev
        const cooldownEndsAt = Date.now() + RESEND_COOLDOWN_SECONDS * 1000;
        dispatch({
          type: 'SUBMIT_SUCCESS',
          email: normalizedEmail,
          cooldownEndsAt,
        });
        writePersistedRecoveryState({
          step: 'sent',
          email: normalizedEmail,
          cooldownEndsAt,
        });
        return;
      }

      const classified = classifyPasswordResetError(err);

      if (classified.kind === 'sent') {
        // Anti-enumeration: show the exact same confirmation screen for unknown emails
        const cooldownEndsAt = Date.now() + classified.retryAfterSeconds * 1000;
        dispatch({
          type: 'SUBMIT_SUCCESS',
          email: normalizedEmail,
          cooldownEndsAt,
        });
        writePersistedRecoveryState({
          step: 'sent',
          email: normalizedEmail,
          cooldownEndsAt,
        });
        return;
      }

      if (classified.kind === 'rate_limited') {
        const cooldownEndsAt = Date.now() + classified.retryAfterSeconds * 1000;
        dispatch({
          type: 'SUBMIT_RATE_LIMITED',
          message: classified.message,
          cooldownEndsAt,
        });
        writePersistedRecoveryState({
          step: state.step,
          email: normalizedEmail,
          cooldownEndsAt,
        });
        return;
      }

      dispatch({
        type: 'SUBMIT_ERROR',
        message: classified.message,
      });
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setTouched(true);
    const error = validateForgotPasswordEmail(state.email);
    setFieldError(error);
    if (error) return;

    if (countdown.isActive && state.step === 'form') {
      // Respect active rate-limit window if user switched back to form
      const normalizedEmail = normalizeRecoveryEmail(state.email);
      dispatch({
        type: 'SUBMIT_SUCCESS',
        email: normalizedEmail,
        cooldownEndsAt: state.cooldownEndsAt ?? Date.now() + RESEND_COOLDOWN_SECONDS * 1000,
      });
      return;
    }

    await requestResetLink(state.email);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    dispatch({ type: 'SET_EMAIL', email: nextValue });
    if (touched) {
      setFieldError(validateForgotPasswordEmail(nextValue));
    }
  };

  const handleEmailBlur = () => {
    setTouched(true);
    setFieldError(validateForgotPasswordEmail(state.email));
  };

  const handleChangeEmail = () => {
    setFieldError(undefined);
    setTouched(false);
    dispatch({ type: 'CHANGE_EMAIL' });
    writePersistedRecoveryState({
      step: 'form',
      email: state.email,
      cooldownEndsAt: state.cooldownEndsAt,
    });
  };

  const handleResend = async () => {
    // Strictly prevent resending while countdown is active or request is in-flight
    if (countdown.isActive || isSubmitting) return;
    await requestResetLink(state.email);
  };

  const isSent = state.step === 'sent';
  const panelHeading = isSent
    ? label('auth.sentPanelHeading', 'Your link is on its way')
    : label('auth.forgotPanelHeading', "We'll get you back in");
  const panelSubheading = isSent
    ? label('auth.sentPanelSubheading', 'It should arrive within a minute.')
    : label('auth.forgotPanelSubheading', 'A secure link will arrive in your inbox within a minute.');

  return (
    <div className="flex min-h-screen w-full bg-[#FCFDFE] lg:grid lg:grid-cols-2">
      {/* Left Brand Panel - Desktop only */}
      <div className="hidden lg:block lg:min-h-screen">
        <RecoverySidePanel
          heading={panelHeading}
          subheading={panelSubheading}
          showSunburst={isSent}
        />
      </div>

      {/* Right Content Panel (Full screen on Mobile) */}
      <main className="relative flex flex-1 flex-col overflow-hidden bg-[#FCFDFE] px-5 pb-10 pt-5 sm:px-10">
        {/* Ambient Decorative Shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-[260px] w-[260px] rounded-full bg-[#D9E7E8] opacity-65 blur-[2px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 h-[280px] w-[280px] rounded-full bg-[#89D0D6] opacity-25"
        />

        {/* Top Header Bar: Logo + Back link on left, Language switcher on right */}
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
                className="h-[46px] w-auto object-contain sm:h-[52px]"
              />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center gap-1 rounded px-0.5 py-0.5 text-[14px] font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{label('auth.backToSignIn', 'Back to sign in')}</span>
            </Link>
          </div>

          <div className="-mr-2 -mt-1">
            <LanguageSwitcher />
          </div>
        </header>

        {/* Centered Screen Content */}
        <div className="relative z-10 mx-auto flex w-full max-w-[440px] flex-1 flex-col items-center justify-center py-8 sm:py-10">
          {!isSent ? (
            /* -------------------- STATE 1: FORGOT PASSWORD FORM -------------------- */
            <section
              aria-labelledby="forgot-password-heading"
              className="flex w-full flex-col items-center"
            >
              <LockIconBadge />

              <h1
                id="forgot-password-heading"
                className="mt-5 text-center text-[28px] font-bold leading-[36px] tracking-[-0.015em] text-[#038593] sm:text-[32px] sm:leading-[40px]"
              >
                {label('auth.forgotTitle', 'Forgot your password?')}
              </h1>

              <p className="mt-3 max-w-[360px] text-center text-[15px] font-normal leading-[23px] text-[#656062]">
                {label(
                  'auth.forgotSubtitle',
                  "Enter the email linked to your account and we'll send you a link to reset your password.",
                )}
              </p>

              {/* Form Card */}
              <div className="mt-7 w-full rounded-[20px] border border-[#D9E7E8] bg-white p-6 shadow-[0_8px_24px_rgba(3,133,147,0.08)] sm:p-7">
                <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
                  <div>
                    <label
                      htmlFor={emailId}
                      className="mb-2 block text-[13px] font-semibold leading-[20px] text-[#656062]"
                    >
                      {label('auth.emailLabel', 'Email address')}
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
                        value={state.email}
                        onChange={handleEmailChange}
                        onBlur={handleEmailBlur}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(fieldError)}
                        aria-describedby={fieldError ? emailErrorId : undefined}
                        className={`h-[52px] w-full rounded-[14px] border bg-[#FCFDFE] pl-[46px] pr-4 text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:ring-2 disabled:opacity-70 sm:text-[15px] ${
                          fieldError
                            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                            : 'border-[#D9E7E8] focus:border-[#038593] focus:ring-[#02A9B7]/25'
                        }`}
                      />
                    </div>

                    {fieldError && (
                      <p
                        id={emailErrorId}
                        role="alert"
                        className="mt-1.5 text-[12px] font-medium leading-[16px] text-[#DC2626]"
                      >
                        {fieldError}
                      </p>
                    )}
                  </div>

                  {/* Rate-limit or generic error alert */}
                  {state.errorMessage && (
                    <div
                      id={statusBannerId}
                      role="alert"
                      className="flex items-start gap-2.5 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] leading-[18px] text-[#B91C1C]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isRateLimited
                          ? `Too many requests. Please wait ${countdown.formatted} before trying again.`
                          : state.errorMessage}
                      </span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting || !isEmailValid}
                    aria-busy={isSubmitting}
                    className={`flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] px-4 text-[15px] font-semibold leading-[22px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 sm:text-[16px] ${
                      isEmailValid && !isSubmitting
                        ? 'bg-[#038593] text-[#FCFDFE] shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D] active:bg-[#02616B]'
                        : 'cursor-not-allowed bg-[#D9E6E7] text-[#4B5563]'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{label('auth.sendingResetLink', 'Sending...')}</span>
                      </>
                    ) : (
                      <>
                        <span>{label('auth.sendResetLink', 'Send reset link')}</span>
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Footer Links */}
              <div className="mt-6 space-y-2 text-center text-[13px] leading-[20px] text-[#656062]">
                <p>
                  {label('auth.rememberedIt', 'Remembered it?')}{' '}
                  <Link
                    href="/login"
                    className="rounded font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
                  >
                    {label('auth.backToSignIn', 'Back to sign in')}
                  </Link>
                </p>
                <p>
                  {label('auth.stillStuck', 'Still stuck?')}{' '}
                  <a
                    href={adminMailto}
                    className="rounded font-medium text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
                  >
                    {label('auth.contactAdministrator', 'Contact your administrator')}
                  </a>
                </p>
              </div>
            </section>
          ) : (
            /* -------------------- STATE 2: CHECK YOUR EMAIL -------------------- */
            <section
              aria-labelledby="check-email-heading"
              className="flex w-full flex-col items-center"
            >
              <MailSentIconBadge />

              <h1
                id="check-email-heading"
                className="mt-3 text-center text-[28px] font-bold leading-[36px] tracking-[-0.015em] text-[#038593] sm:text-[32px] sm:leading-[40px]"
              >
                {label('auth.checkEmailTitle', 'Check your email')}
              </h1>

              {/* Same message regardless of whether account exists */}
              <p className="mt-3 max-w-[380px] text-center text-[15px] font-normal leading-[23px] text-[#656062]">
                {label(
                  'auth.checkEmailSubtitle',
                  "If an account exists for the email below, we've sent a link to reset your password. The link expires in 30 minutes.",
                )}
              </p>

              {/* Masked Email Pill + Change Action */}
              <div className="mt-5 flex w-full items-center justify-between gap-3 rounded-[12px] bg-[#F2F1F1] px-4 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#656062]" aria-hidden="true" />
                  <span
                    className="truncate text-[14px] font-medium text-[#374151]"
                    data-testid="masked-recovery-email"
                  >
                    {maskEmail(state.email)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleChangeEmail}
                  className="shrink-0 rounded px-1.5 py-0.5 text-[14px] font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] transition-colors"
                >
                  {label('auth.changeEmail', 'Change')}
                </button>
              </div>

              {/* Action Card */}
              <div className="mt-6 w-full rounded-[20px] border border-[#D9E7E8] bg-white p-5 shadow-[0_8px_24px_rgba(3,133,147,0.08)] sm:p-6">
                <div className="flex flex-col gap-3">
                  {/* Open email app (routes to reset-password preview in dev without Supabase) */}
                  {process.env.NODE_ENV === 'development' && !isSupabaseConfigured() ? (
                    <Link
                      href="/reset-password?token=demo"
                      className="flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#038593] px-4 text-[15px] font-semibold text-[#FCFDFE] shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D] active:bg-[#02616B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 transition-all sm:text-[16px]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>{label('auth.openEmailApp', 'Open email app')}</span>
                    </Link>
                  ) : (
                    <a
                      href="mailto:"
                      className="flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#038593] px-4 text-[15px] font-semibold text-[#FCFDFE] shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D] active:bg-[#02616B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 transition-all sm:text-[16px]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>{label('auth.openEmailApp', 'Open email app')}</span>
                    </a>
                  )}

                  {/* Back to sign in (outline) */}
                  <Link
                    href="/login"
                    className="flex h-[50px] w-full items-center justify-center rounded-[14px] border border-[#038593] bg-white px-4 text-[15px] font-semibold text-[#038593] hover:bg-[#E8F6F7]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 transition-colors sm:text-[16px]"
                  >
                    {label('auth.backToSignIn', 'Back to sign in')}
                  </Link>
                </div>

                {/* Inline rate-limit / error message */}
                {state.errorMessage && (
                  <div
                    role="alert"
                    className="mt-3.5 flex items-start gap-2 rounded-[12px] border border-[#FED7AA] bg-[#FFF7ED] px-3 py-2 text-[12px] leading-[17px] text-[#C2410C]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isRateLimited
                        ? `Too many requests. Please wait ${countdown.formatted} before trying again.`
                        : state.errorMessage}
                    </span>
                  </div>
                )}

                {/* Resend Countdown Row */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-[14px] leading-[20px]">
                  <span className="text-[#656062]">{label('auth.didntGetIt', "Didn't get it?")}</span>
                  {countdown.isActive ? (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="inline-flex cursor-not-allowed items-center gap-1 font-medium text-[#9CA3AF]"
                    >
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {label('auth.resendIn', `Resend in ${countdown.formatted}`, {
                          time: countdown.formatted,
                        })}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1.5 rounded font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          <span>{label('auth.resending', 'Resending...')}</span>
                        </>
                      ) : (
                        <span>{label('auth.resendLink', 'Resend link')}</span>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Spam / Junk Folder Tip */}
              <div className="mt-5 flex w-full items-start gap-3 rounded-[14px] bg-[#E6F0F2] px-4 py-3.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#038593] text-white">
                  <Info className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                </span>
                <p className="text-[13px] leading-[19px] text-[#4B5563]">
                  {label(
                    'auth.spamTip',
                    "Can't find it? Check your spam or junk folder, and make sure you used the email linked to your SmartGen account.",
                  )}
                </p>
              </div>

              {/* Contact Administrator */}
              <p className="mt-5 text-center text-[13px] leading-[20px] text-[#656062]">
                {label('auth.stillStuck', 'Still stuck?')}{' '}
                <a
                  href={adminMailto}
                  className="rounded font-medium text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]"
                >
                  {label('auth.contactAdministrator', 'Contact your administrator')}
                </a>
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};
