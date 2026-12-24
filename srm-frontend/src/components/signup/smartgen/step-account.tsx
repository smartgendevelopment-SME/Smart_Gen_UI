'use client';

import React, { useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  Lock,
  Mail,
  Package,
  Shield,
  Smartphone,
  User,
  Wrench,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PasswordStrength } from '@/components/common/inputs/password-strength';
import { TermsConditionsModal } from '@/components/shared/modals/TermsConditionsModal';
import { PrivacyPolicyModal } from '@/components/shared/modals/PrivacyPolicyModal';
import {
  type AccountFieldErrors,
  type AccountFormValues,
  REGISTER_COUNTRY_CODES,
  REGISTER_ROLES,
  type RegisterRoleId,
  validateAccountField,
  validateAccountStep,
} from '@/lib/auth/registerSchema';
import { createAccount, generateIdempotencyKey } from '@/lib/auth/registerService';
import { useRegisterStore } from '@/store/registration/registerStore';

const ROLE_ICONS: Record<RegisterRoleId, React.ComponentType<{ className?: string }>> = {
  FRONT_DESK: Headphones,
  TECHNICIAN: Wrench,
  STAFF: Package,
  ADMIN: Shield,
};

interface StepAccountProps {
  onChangeRole: () => void;
  onSuccess: () => void;
  onExitToSignIn?: () => void;
}

export function StepAccount({ onChangeRole, onSuccess, onExitToSignIn }: StepAccountProps) {
  const { t } = useTranslation();
  const mounted = useIsMounted();

  const role = useRegisterStore((s) => s.role);
  const inviteCode = useRegisterStore((s) => s.inviteCode);
  const fullName = useRegisterStore((s) => s.fullName);
  const email = useRegisterStore((s) => s.email);
  const phoneCode = useRegisterStore((s) => s.phoneCode);
  const phone = useRegisterStore((s) => s.phone);
  const password = useRegisterStore((s) => s.password);
  const confirmPassword = useRegisterStore((s) => s.confirmPassword);
  const agreeTerms = useRegisterStore((s) => s.agreeTerms);
  const accountCreated = useRegisterStore((s) => s.accountCreated);
  const createdEmail = useRegisterStore((s) => s.createdEmail);
  const createdUserId = useRegisterStore((s) => s.createdUserId);
  const setAccountField = useRegisterStore((s) => s.setAccountField);
  const markAccountCreated = useRegisterStore((s) => s.markAccountCreated);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AccountFieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof AccountFormValues, boolean>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [emailAlreadyExists, setEmailAlreadyExists] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);

  // Synchronous lock & stable Idempotency-Key across retries of the same attempt
  const submitLockRef = useRef(false);
  const idempotencyKeyRef = useRef<string | null>(null);

  const fullNameId = useId();
  const fullNameErrId = useId();
  const emailId = useId();
  const emailErrId = useId();
  const phoneId = useId();
  const phoneErrId = useId();
  const passwordId = useId();
  const passwordErrId = useId();
  const confirmId = useId();
  const confirmErrId = useId();
  const termsId = useId();
  const termsErrId = useId();
  const formErrorId = useId();

  const tx = (key: string, fallback: string) => (mounted ? t(key, fallback) : fallback);

  const activeRoleMeta = REGISTER_ROLES.find((r) => r.id === role) ?? REGISTER_ROLES[1];
  const RoleIcon = ROLE_ICONS[activeRoleMeta.id];
  const countryMeta =
    REGISTER_COUNTRY_CODES.find((c) => c.code === phoneCode) ?? REGISTER_COUNTRY_CODES[0];

  const getCurrentValues = (overrides: Partial<AccountFormValues> = {}): AccountFormValues => ({
    fullName,
    email,
    phoneCode,
    phone,
    password,
    confirmPassword,
    agreeTerms,
    ...overrides,
  });

  const handleFieldChange = <K extends keyof AccountFormValues>(
    field: K,
    value: AccountFormValues[K],
  ) => {
    setAccountField(field, value);
    // Reset idempotency key when input changes so a new distinct payload gets a fresh key
    if (field === 'email' || field === 'phone' || field === 'fullName') {
      idempotencyKeyRef.current = null;
    }
    if (formError) setFormError(null);
    if (field === 'email' && emailAlreadyExists) {
      setEmailAlreadyExists(false);
    }
    if (touched[field] || fieldErrors[field]) {
      const nextErr = validateAccountField(field, getCurrentValues({ [field]: value }));
      setFieldErrors((prev) => ({ ...prev, [field]: nextErr }));
    }
    if (field === 'password' && (touched.confirmPassword || fieldErrors.confirmPassword)) {
      const confirmErr = validateAccountField(
        'confirmPassword',
        getCurrentValues({ password: String(value) }),
      );
      setFieldErrors((prev) => ({ ...prev, confirmPassword: confirmErr }));
    }
  };

  const handleBlur = (field: keyof AccountFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateAccountField(field, getCurrentValues());
    setFieldErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    setFormError(null);
    setEmailAlreadyExists(false);

    if (
      accountCreated &&
      createdUserId &&
      createdEmail &&
      createdEmail === email.trim().toLowerCase()
    ) {
      onSuccess();
      return;
    }

    const currentValues = getCurrentValues();
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      password: true,
      confirmPassword: true,
      agreeTerms: true,
    });

    const validation = validateAccountStep(currentValues);
    if (!validation.success || !validation.data) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    if (!role) {
      onChangeRole();
      return;
    }

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = generateIdempotencyKey();
    }

    setFieldErrors({});
    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const result = await createAccount({
        role,
        inviteCode,
        fullName: validation.data.fullName,
        email: validation.data.email,
        phoneCode: validation.data.phoneCode,
        phone: validation.data.phone,
        password: validation.data.password,
        idempotencyKey: idempotencyKeyRef.current,
      });

      if (result.outcome === 'CREATED') {
        idempotencyKeyRef.current = null;
        markAccountCreated({
          email: result.email,
          userId: result.userId,
          cooldownSeconds: result.resendCooldownSeconds,
        });
        onSuccess();
        return;
      }

      if (result.outcome === 'EMAIL_EXISTS') {
        idempotencyKeyRef.current = null;
        setEmailAlreadyExists(true);
        setFieldErrors((prev) => ({ ...prev, email: result.message }));
        return;
      }

      setFormError(result.message);
    } catch {
      setFormError('Unable to create your account right now. Please try again.');
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const inputBaseClass = (hasError: boolean) =>
    `h-[46px] w-full rounded-[12px] border bg-[#FCFDFE] text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:ring-2 disabled:opacity-70 ${
      hasError
        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
        : 'border-[#D9E7E8] focus:border-[#038593] focus:ring-[#02A9B7]/25'
    }`;

  return (
    <div className="w-full max-w-[580px] mx-auto">
      {/* Heading */}
      <div className="text-center mb-5">
        <h1 className="text-[24px] sm:text-[26px] font-bold leading-[32px] text-[#038593]">
          {tx('register.accountHeading', 'Your account details')}
        </h1>
        <p className="mt-1.5 mx-auto max-w-[400px] text-[13.5px] sm:text-[14.5px] leading-[21px] text-[#656062]">
          {tx(
            'register.accountSubtitle',
            "Use your work details. We'll send a code to your email in the next step.",
          )}
        </p>

        {/* Selected Role Summary Pill */}
        <div className="mt-3.5 inline-flex items-center gap-2.5 rounded-full border border-[#D9E7E8] bg-white px-3.5 py-1.5 shadow-[0_2px_8px_rgba(3,133,147,0.06)]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E9F5F6] text-[#038593]">
            <RoleIcon className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="text-[12.5px] text-[#656062]">
            {tx('register.registeringAs', 'Registering as')}{' '}
            <span className="rounded-md bg-[#E9F5F6] px-2 py-0.5 font-semibold text-[#038593]">
              {tx(`register.roles.${activeRoleMeta.id}.title`, activeRoleMeta.title)}
            </span>
          </span>
          <button
            type="button"
            onClick={onChangeRole}
            disabled={isSubmitting}
            className="text-[12.5px] font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded disabled:opacity-50"
          >
            {tx('register.changeRole', 'Change')}
          </button>
        </div>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        method="post"
        noValidate
        aria-describedby={formError ? formErrorId : undefined}
      >
        <div className="w-full rounded-[20px] border border-[#D9E7E8] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(3,133,147,0.08)]">
          {formError && (
            <div
              id={formErrorId}
              role="alert"
              aria-live="assertive"
              className="mb-4 flex items-start gap-2.5 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-medium text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            {/* Full Name */}
            <div>
              <label
                htmlFor={fullNameId}
                className="mb-1.5 block text-[12.5px] font-semibold text-[#656062]"
              >
                {tx('register.fullNameLabel', 'Full name')}
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <User className="h-4 w-4 text-[#656062]" aria-hidden="true" />
                </div>
                <input
                  id={fullNameId}
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="As on your ID"
                  value={fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  onBlur={() => handleBlur('fullName')}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={fieldErrors.fullName ? fullNameErrId : undefined}
                  className={`${inputBaseClass(Boolean(fieldErrors.fullName))} pl-10 pr-3.5`}
                />
              </div>
              {fieldErrors.fullName && (
                <p id={fullNameErrId} role="alert" className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                  {fieldErrors.fullName}
                </p>
              )}
            </div>

            {/* Work Email */}
            <div>
              <label
                htmlFor={emailId}
                className="mb-1.5 block text-[12.5px] font-semibold text-[#656062]"
              >
                {tx('register.emailLabel', 'Work email')}
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <Mail className="h-4 w-4 text-[#656062]" aria-hidden="true" />
                </div>
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={emailErrId}
                  className={`${inputBaseClass(Boolean(fieldErrors.email))} pl-10 pr-3.5`}
                />
              </div>
              {fieldErrors.email ? (
                <p id={emailErrId} role="alert" className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                  {fieldErrors.email}
                  {emailAlreadyExists && (
                    <>
                      {' · '}
                      <Link
                        href="/login"
                        onClick={onExitToSignIn}
                        className="font-semibold text-[#038593] underline hover:text-[#026A75]"
                      >
                        {tx('register.signIn', 'Sign in')}
                      </Link>
                    </>
                  )}
                </p>
              ) : (
                <p id={emailErrId} className="mt-1.5 text-[11.5px] text-[#656062]">
                  {tx('register.emailHelper', "We'll verify this in step 3")}
                </p>
              )}
            </div>

            {/* Mobile Number (full width) */}
            <div className="sm:col-span-2">
              <label
                htmlFor={phoneId}
                className="mb-1.5 block text-[12.5px] font-semibold text-[#656062]"
              >
                {tx('register.phoneLabel', 'Mobile number')}
              </label>
              <div className="flex gap-2.5">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      aria-label={
                        mounted
                          ? t('register.aria.countryCode', { code: phoneCode })
                          : `Country calling code ${phoneCode}`
                      }
                      className="inline-flex h-[46px] shrink-0 items-center gap-2 rounded-[12px] border border-[#D9E7E8] bg-[#FCFDFE] px-3.5 text-[14px] font-medium text-[#1F2937] hover:border-[#89D0D6] focus-visible:border-[#038593] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7]/25 disabled:opacity-70 transition-colors"
                    >
                      <span>{phoneCode}</span>
                      <ChevronDown className="h-4 w-4 text-[#656062]" aria-hidden="true" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className="w-52 rounded-xl border border-[#D9E7E8] bg-white p-1.5 shadow-lg"
                  >
                    {REGISTER_COUNTRY_CODES.map((c) => {
                      const active = phoneCode === c.code;
                      return (
                        <DropdownMenuItem
                          key={c.code}
                          onSelect={() => handleFieldChange('phoneCode', c.code)}
                          className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                            active
                              ? 'bg-[#038593]/10 text-[#038593] font-semibold'
                              : 'text-[#656062] hover:bg-[#FCFDFE] hover:text-[#038593]'
                          }`}
                        >
                          <span>{c.label}</span>
                          {active && <Check className="h-4 w-4 text-[#038593]" aria-hidden="true" />}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>

                <div className="relative flex-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Smartphone className="h-4 w-4 text-[#038593]" aria-hidden="true" />
                  </div>
                  <input
                    id={phoneId}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder={countryMeta.placeholder}
                    value={phone}
                    onChange={(e) =>
                      handleFieldChange('phone', e.target.value.replace(/[^\d\s-]/g, ''))
                    }
                    onBlur={() => handleBlur('phone')}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={fieldErrors.phone ? phoneErrId : undefined}
                    className={`${inputBaseClass(Boolean(fieldErrors.phone))} pl-10 pr-3.5`}
                  />
                </div>
              </div>
              {fieldErrors.phone && (
                <p id={phoneErrId} role="alert" className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                  {fieldErrors.phone}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor={passwordId}
                className="mb-1.5 block text-[12.5px] font-semibold text-[#656062]"
              >
                {tx('register.passwordLabel', 'Password')}
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <Lock className="h-4 w-4 text-[#656062]" aria-hidden="true" />
                </div>
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => handleFieldChange('password', e.target.value)}
                  onBlur={() => handleBlur('password')}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? passwordErrId : undefined}
                  className={`${inputBaseClass(Boolean(fieldErrors.password))} pl-10 pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={isSubmitting}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-1 top-0.5 flex h-[42px] w-[42px] items-center justify-center rounded-[10px] text-[#038593] hover:text-[#026A75] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] disabled:opacity-50"
                >
                  {showPassword ? (
                    <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                  )}
                </button>
              </div>
              <PasswordStrength password={password} showChecklist />
              {fieldErrors.password && (
                <p id={passwordErrId} role="alert" className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor={confirmId}
                className="mb-1.5 block text-[12.5px] font-semibold text-[#656062]"
              >
                {tx('register.confirmPasswordLabel', 'Confirm password')}
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <Lock className="h-4 w-4 text-[#656062]" aria-hidden="true" />
                </div>
                <input
                  id={confirmId}
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
                  onBlur={() => handleBlur('confirmPassword')}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  aria-describedby={fieldErrors.confirmPassword ? confirmErrId : undefined}
                  className={`${inputBaseClass(Boolean(fieldErrors.confirmPassword))} pl-10 pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  disabled={isSubmitting}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  aria-pressed={showConfirmPassword}
                  className="absolute right-1 top-0.5 flex h-[42px] w-[42px] items-center justify-center rounded-[10px] text-[#038593] hover:text-[#026A75] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] disabled:opacity-50"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p id={confirmErrId} role="alert" className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          {/* Terms & Privacy Checkbox */}
          <div className="mt-4 border-t border-[#EBF2F3] pt-4">
            <div className="flex items-start gap-2.5">
              <div className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                <input
                  id={termsId}
                  name="agreeTerms"
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => handleFieldChange('agreeTerms', e.target.checked)}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.agreeTerms)}
                  aria-describedby={fieldErrors.agreeTerms ? termsErrId : undefined}
                  className={`peer h-5 w-5 cursor-pointer appearance-none rounded-[4px] border bg-[#FCFDFE] checked:border-[#02A9B7] checked:bg-[#02A9B7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-1 transition-colors disabled:opacity-60 ${
                    fieldErrors.agreeTerms ? 'border-[#DC2626]' : 'border-[#D9E7E8]'
                  }`}
                />
                <Check
                  aria-hidden="true"
                  strokeWidth={3}
                  className="pointer-events-none absolute h-3 w-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity"
                />
              </div>
              <label
                htmlFor={termsId}
                className="text-[12.5px] leading-[19px] text-[#656062] select-none"
              >
                {tx('register.termsAgreePrefix', 'I agree to the')}{' '}
                <button
                  type="button"
                  onClick={() => setIsTermsModalOpen(true)}
                  className="font-semibold text-[#038593] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded"
                >
                  {tx('register.termsOfService', 'Terms of Service')}
                </button>{' '}
                {tx('register.termsAnd', 'and')}{' '}
                <button
                  type="button"
                  onClick={() => setIsPrivacyModalOpen(true)}
                  className="font-semibold text-[#038593] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded"
                >
                  {tx('register.privacyPolicy', 'Privacy Policy')}
                </button>
              </label>
            </div>
            {fieldErrors.agreeTerms && (
              <p id={termsErrId} role="alert" className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                {fieldErrors.agreeTerms}
              </p>
            )}
          </div>
        </div>

        {/* Privacy Note + Sign In Link */}
        <div className="mt-4 space-y-1.5 text-center">
          <p className="inline-flex items-center justify-center gap-1.5 text-[12px] text-[#656062]">
            <Lock className="h-3.5 w-3.5 text-[#656062]" aria-hidden="true" />
            <span>
              {tx('register.privacyNote', "Your details are only shared with your company's Admin.")}
            </span>
          </p>
          <p className="text-[12.5px] sm:text-[13px] text-[#656062]">
            {tx('register.alreadyHaveAccount', 'Already have an account?')}{' '}
            <Link
              href="/login"
              onClick={onExitToSignIn}
              className="font-semibold text-[#038593] hover:text-[#026A75] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded"
            >
              {tx('register.signIn', 'Sign in')}
            </Link>
          </p>
        </div>

        {/* Continue Button */}
        <div className="mt-4 flex sm:justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="flex h-[48px] w-full sm:w-auto sm:min-w-[164px] items-center justify-center gap-2 rounded-[12px] bg-[#038593] px-6 text-[15px] font-semibold text-[#FCFDFE] shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] focus-visible:ring-offset-2 transition-all disabled:cursor-not-allowed disabled:opacity-75"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{tx('register.creatingAccount', 'Creating account...')}</span>
              </>
            ) : (
              <>
                <span>{tx('register.continue', 'Continue')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>

      <TermsConditionsModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
      />
      <PrivacyPolicyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />
    </div>
  );
}
