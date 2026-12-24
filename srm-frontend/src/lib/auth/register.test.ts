import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createJSONStorage } from 'zustand/middleware';
import {
  evaluatePasswordRules,
  formatE164Phone,
  isValidPhoneForCode,
  validateAccountStep,
  validateRoleStep,
} from './registerSchema';
import {
  createAccount,
  resendVerificationEmail,
  verifyEmailCode,
} from './registerService';
import {
  buildStepQuery,
  extractAndStripSensitiveParams,
  parseWizardStepParam,
  resolveWizardStep,
} from './registerWizardState';
import {
  REGISTER_DRAFT_STORAGE_KEY,
  clearRegisterDraft,
  useRegisterStore,
} from '../../store/registration/registerStore';

test('validateRoleStep enforces role choice and Admin invitation requirement', () => {
  const noRole = validateRoleStep({ role: null, inviteCode: '' });
  assert.equal(noRole.success, false);

  const techOk = validateRoleStep({ role: 'TECHNICIAN', inviteCode: '' });
  assert.equal(techOk.success, true);

  const frontDeskOk = validateRoleStep({ role: 'FRONT_DESK', inviteCode: '' });
  assert.equal(frontDeskOk.success, true);

  const staffOk = validateRoleStep({ role: 'STAFF', inviteCode: '' });
  assert.equal(staffOk.success, true);

  const adminNoInvite = validateRoleStep({ role: 'ADMIN', inviteCode: '' });
  assert.equal(adminNoInvite.success, false);
  assert.equal(adminNoInvite.inviteError, 'Admin accounts need an invitation');

  const adminShortInvite = validateRoleStep({ role: 'ADMIN', inviteCode: 'ab' });
  assert.equal(adminShortInvite.success, false);

  const adminWithInvite = validateRoleStep({ role: 'ADMIN', inviteCode: 'INV-9988' });
  assert.equal(adminWithInvite.success, true);
});

test('Sri Lankan phone validation and E.164 normalization', () => {
  assert.equal(isValidPhoneForCode('+94', '077 123 4567'), true);
  assert.equal(isValidPhoneForCode('+94', '771234567'), true);
  assert.equal(isValidPhoneForCode('+94', '071-234-5678'), true);
  assert.equal(isValidPhoneForCode('+94', '0112345678'), false);
  assert.equal(isValidPhoneForCode('+94', '12345'), false);

  assert.equal(formatE164Phone('+94', '077 123 4567'), '+94771234567');
  assert.equal(formatE164Phone('+94', '771234567'), '+94771234567');
});

test('evaluatePasswordRules and validateAccountStep enforce password, confirmation, and terms rules', () => {
  const weak = evaluatePasswordRules('password');
  assert.equal(weak.minLength, true);
  assert.equal(weak.hasLetter, true);
  assert.equal(weak.hasNumber, false);
  assert.equal(weak.hasSymbol, false);
  assert.equal(weak.isValid, false);

  const strong = evaluatePasswordRules('SmartGen@2026');
  assert.equal(strong.isValid, true);
  assert.equal(strong.score, 4);

  const emptyForm = validateAccountStep({
    fullName: '',
    email: '',
    phoneCode: '+94',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  assert.equal(emptyForm.success, false);
  assert.equal(emptyForm.fieldErrors.fullName, 'Full name is required');
  assert.equal(emptyForm.fieldErrors.email, 'Work email is required');
  assert.equal(emptyForm.fieldErrors.phone, 'Mobile number is required');
  assert.equal(emptyForm.fieldErrors.password, 'Password is required');
  assert.equal(emptyForm.fieldErrors.confirmPassword, 'Please confirm your password');
  assert.equal(
    emptyForm.fieldErrors.agreeTerms,
    'You must agree to the Terms of Service and Privacy Policy',
  );

  const invalidForm = validateAccountStep({
    fullName: '',
    email: 'invalid',
    phoneCode: '+94',
    phone: '123',
    password: 'Password1',
    confirmPassword: 'Password2',
    agreeTerms: false,
  });
  assert.equal(invalidForm.success, false);
  assert.equal(invalidForm.fieldErrors.fullName, 'Full name is required');
  assert.equal(invalidForm.fieldErrors.email, 'Please enter a valid email address');
  assert.ok(invalidForm.fieldErrors.phone?.includes('Sri Lankan'));
  assert.ok(invalidForm.fieldErrors.password?.includes('symbol'));
  assert.equal(invalidForm.fieldErrors.confirmPassword, 'Passwords do not match');
  assert.equal(
    invalidForm.fieldErrors.agreeTerms,
    'You must agree to the Terms of Service and Privacy Policy',
  );

  const validForm = validateAccountStep({
    fullName: 'Kasun Perera',
    email: 'kasun@smartgen.lk',
    phoneCode: '+94',
    phone: '077 456 7890',
    password: 'SmartGen@2026',
    confirmPassword: 'SmartGen@2026',
    agreeTerms: true,
  });
  assert.equal(validForm.success, true);
});

test('createAccount registers unverified user via Supabase and passes role + formatted phone', async () => {
  let capturedPayload: Record<string, unknown> | null = null;
  const mockSupabase = {
    auth: {
      signUp: async (payload: Record<string, unknown>) => {
        capturedPayload = payload;
        return {
          data: {
            user: {
              id: 'new-user-123',
              email: 'kasun@smartgen.lk',
              identities: [{ id: 'id-1' }],
            },
            session: null,
          },
          error: null,
        };
      },
    },
  };

  const result = await createAccount(
    {
      role: 'TECHNICIAN',
      fullName: 'Kasun Perera',
      email: 'Kasun@SmartGen.lk',
      phoneCode: '+94',
      phone: '077 456 7890',
      password: 'SmartGen@2026',
    },
    {
      hasSupabaseConfig: () => true,
      getSupabaseClient: () => mockSupabase as never,
      apiBaseUrl: '',
    },
  );

  assert.deepEqual(result, {
    outcome: 'CREATED',
    email: 'kasun@smartgen.lk',
    userId: 'new-user-123',
    requiresEmailVerification: true,
    resendCooldownSeconds: null,
  });
  assert.equal(
    (capturedPayload as { options?: { data?: { phone?: string } } } | null)?.options?.data?.phone,
    '+94774567890',
  );
  assert.equal(
    (capturedPayload as { options?: { data?: { role?: string } } } | null)?.options?.data?.role,
    'TECHNICIAN',
  );
  assert.equal(JSON.stringify(result).includes('SmartGen@2026'), false);
});

test('createAccount detects duplicate email from both Supabase error and empty identities', async () => {
  const errorDupSupabase = {
    auth: {
      signUp: async () => ({
        data: { user: null, session: null },
        error: { message: 'User already registered', status: 422 },
      }),
    },
  };

  const res1 = await createAccount(
    {
      role: 'FRONT_DESK',
      fullName: 'Nimal Silva',
      email: 'nimal@smartgen.lk',
      phoneCode: '+94',
      phone: '0712223333',
      password: 'SmartGen@2026',
    },
    {
      hasSupabaseConfig: () => true,
      getSupabaseClient: () => errorDupSupabase as never,
      apiBaseUrl: '',
    },
  );
  assert.deepEqual(res1, {
    outcome: 'EMAIL_EXISTS',
    message: 'Email already registered',
  });

  const silentDupSupabase = {
    auth: {
      signUp: async () => ({
        data: {
          user: { id: 'existing-id', email: 'nimal@smartgen.lk', identities: [] },
          session: null,
        },
        error: null,
      }),
    },
  };

  const res2 = await createAccount(
    {
      role: 'FRONT_DESK',
      fullName: 'Nimal Silva',
      email: 'nimal@smartgen.lk',
      phoneCode: '+94',
      phone: '0712223333',
      password: 'SmartGen@2026',
    },
    {
      hasSupabaseConfig: () => true,
      getSupabaseClient: () => silentDupSupabase as never,
      apiBaseUrl: '',
    },
  );
  assert.deepEqual(res2, {
    outcome: 'EMAIL_EXISTS',
    message: 'Email already registered',
  });
});

test('createAccount blocks Admin registration without invite and handles REST fallback 409', async () => {
  const adminBlocked = await createAccount(
    {
      role: 'ADMIN',
      fullName: 'Admin Attempt',
      email: 'admin@smartgen.lk',
      phoneCode: '+94',
      phone: '0779998888',
      password: 'SmartGen@2026',
    },
    {
      hasSupabaseConfig: () => true,
      apiBaseUrl: '',
    },
  );
  assert.equal(adminBlocked.outcome, 'ERROR');
  if (adminBlocked.outcome === 'ERROR') {
    assert.equal(adminBlocked.code, 'INVITE_REQUIRED');
    assert.equal(adminBlocked.message, 'Admin accounts need an invitation');
  }

  const conflictFetch = async () =>
    new Response(JSON.stringify({ message: 'Email already exists' }), {
      status: 409,
      headers: { 'Content-Type': 'application/json' },
    });

  const restConflict = await createAccount(
    {
      role: 'STAFF',
      fullName: 'Staff Member',
      email: 'staff@smartgen.lk',
      phoneCode: '+94',
      phone: '0771112222',
      password: 'SmartGen@2026',
    },
    {
      hasSupabaseConfig: () => false,
      apiBaseUrl: 'https://api.example.com',
      fetchImpl: conflictFetch as typeof fetch,
    },
  );
  assert.deepEqual(restConflict, {
    outcome: 'EMAIL_EXISTS',
    message: 'Email already registered',
  });
});

test('extractAndStripSensitiveParams and buildStepQuery remove invite, code, and token from URLs', () => {
  const extracted = extractAndStripSensitiveParams('?step=1&invite=ADM-2026&code=998877&token=secret-jwt&lang=si');
  assert.equal(extracted.extractedCode, 'ADM-2026');
  assert.equal(extracted.hasSensitiveParams, true);
  assert.equal(extracted.sanitizedQuery, 'step=1&lang=si');

  const onlyCode = extractAndStripSensitiveParams('code=123456&token=tok');
  assert.equal(onlyCode.extractedCode, '123456');
  assert.equal(onlyCode.hasSensitiveParams, true);
  assert.equal(onlyCode.sanitizedQuery, '');

  const clean = buildStepQuery('?step=1&code=123456&token=abc&lang=ta', 2);
  assert.equal(clean, 'step=2&lang=ta');
  assert.equal(clean.includes('code='), false);
  assert.equal(clean.includes('token='), false);
});

test('wizard step guards block invalid Step 2 access and keep Step 3 for recovery state', () => {
  assert.equal(parseWizardStepParam(null), 1);
  assert.equal(parseWizardStepParam('2'), 2);
  assert.equal(parseWizardStepParam('3'), 3);
  assert.equal(parseWizardStepParam('99'), 1);

  // Cannot enter Step 2 without a role
  assert.equal(resolveWizardStep({ requestedStep: 2, role: null, inviteCode: '' }), 1);
  // Cannot enter Step 2 as Admin without an invite code
  assert.equal(resolveWizardStep({ requestedStep: 2, role: 'ADMIN', inviteCode: '' }), 1);
  // Valid role allows Step 2
  assert.equal(resolveWizardStep({ requestedStep: 2, role: 'TECHNICIAN', inviteCode: '' }), 2);
  assert.equal(resolveWizardStep({ requestedStep: 2, role: 'ADMIN', inviteCode: 'INV-42' }), 2);
  // Direct Step 3 navigation stays on Step 3 so StepVerify renders missing-session recovery UI
  assert.equal(resolveWizardStep({ requestedStep: 3, role: null, inviteCode: '' }), 3);
});

test('useRegisterStore preserves back/forward draft, never stores password/tokens in sessionStorage, and clears on cancel/signout', async () => {
  const storageMap = new Map<string, string>();
  const mockSessionStorage = {
    get length() {
      return storageMap.size;
    },
    clear: () => storageMap.clear(),
    getItem: (key: string) => storageMap.get(key) ?? null,
    key: (idx: number) => Array.from(storageMap.keys())[idx] ?? null,
    removeItem: (key: string) => {
      storageMap.delete(key);
    },
    setItem: (key: string, value: string) => {
      storageMap.set(key, value);
    },
  };

  const originalWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = { sessionStorage: mockSessionStorage };
  useRegisterStore.persist.setOptions({
    storage: createJSONStorage(() => mockSessionStorage),
  });

  try {
    clearRegisterDraft();
    const store = useRegisterStore.getState();
    store.setRole('TECHNICIAN');
    store.setAccountField('fullName', 'Kasun Perera');
    store.setAccountField('email', 'kasun@smartgen.lk');
    store.setAccountField('phone', '0771234567');
    store.setAccountField('password', 'SuperSecret@2026');
    store.setAccountField('confirmPassword', 'SuperSecret@2026');
    store.setRegistrationToken('reg-token-mem-only');

    const rawPersisted = storageMap.get(REGISTER_DRAFT_STORAGE_KEY);
    assert.ok(rawPersisted, 'Draft should be persisted in sessionStorage');
    assert.equal(rawPersisted.includes('SuperSecret@2026'), false);
    assert.equal(rawPersisted.includes('reg-token-mem-only'), false);

    const parsed = JSON.parse(rawPersisted) as { state: Record<string, unknown> };
    assert.equal(parsed.state.role, 'TECHNICIAN');
    assert.equal(parsed.state.fullName, 'Kasun Perera');
    assert.equal(parsed.state.email, 'kasun@smartgen.lk');
    assert.equal('password' in parsed.state, false);
    assert.equal('confirmPassword' in parsed.state, false);
    assert.equal('registrationToken' in parsed.state, false);

    // Simulating reload/back-forward restore from sessionStorage clears memory-only secrets
    const persistedSnapshot = storageMap.get(REGISTER_DRAFT_STORAGE_KEY)!;
    useRegisterStore.getState().resetDraft();
    storageMap.set(REGISTER_DRAFT_STORAGE_KEY, persistedSnapshot);
    await useRegisterStore.persist.rehydrate();
    const restored = useRegisterStore.getState();
    assert.equal(restored.role, 'TECHNICIAN');
    assert.equal(restored.fullName, 'Kasun Perera');
    assert.equal(restored.email, 'kasun@smartgen.lk');
    assert.equal(restored.password, '');
    assert.equal(restored.registrationToken, null);

    // markAccountCreated clears password/confirmPassword and records server cooldown
    restored.setAccountField('password', 'SuperSecret@2026');
    restored.markAccountCreated({
      email: 'kasun@smartgen.lk',
      userId: 'user-123',
      cooldownSeconds: 45,
    });
    assert.equal(useRegisterStore.getState().password, '');
    assert.equal(useRegisterStore.getState().createdUserId, 'user-123');
    assert.ok((useRegisterStore.getState().resendAvailableAt ?? 0) > Date.now());

    // Cancel / sign-out clears all draft data and storage key
    clearRegisterDraft();
    assert.equal(storageMap.get(REGISTER_DRAFT_STORAGE_KEY), undefined);
    assert.equal(useRegisterStore.getState().role, null);
    assert.equal(useRegisterStore.getState().fullName, '');
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  }
});

test('BE-05 service contract: Idempotency-Key header, 403 INVITE_REQUIRED, 429 cooldown, 422 attempts_left, and 410 CODE_EXPIRED', async () => {
  let capturedHeaders: Record<string, string> = {};
  let capturedRegisterBody: Record<string, unknown> = {};

  const createCreatedFetch = async (_url: RequestInfo | URL, init?: RequestInit) => {
    capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
    capturedRegisterBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    return new Response(
      JSON.stringify({
        user_id: 'usr-901',
        requires_email_verification: true,
        cooldown_seconds: 45,
      }),
      { status: 201, headers: { 'Content-Type': 'application/json' } },
    );
  };

  const created = await createAccount(
    {
      role: 'TECHNICIAN',
      fullName: 'Kasun Perera',
      email: 'kasun@smartgen.lk',
      phoneCode: '+94',
      phone: '0771234567',
      password: 'SmartGen@2026',
      idempotencyKey: 'idem-key-001',
    },
    {
      hasSupabaseConfig: () => false,
      apiBaseUrl: 'https://api.example.com',
      fetchImpl: createCreatedFetch as typeof fetch,
    },
  );

  assert.equal(capturedHeaders['Idempotency-Key'], 'idem-key-001');
  assert.equal(capturedRegisterBody.role, 'TECHNICIAN');
  assert.deepEqual(created, {
    outcome: 'CREATED',
    email: 'kasun@smartgen.lk',
    userId: 'usr-901',
    requiresEmailVerification: true,
    resendCooldownSeconds: 45,
  });

  // 403 INVITE_REQUIRED for Admin without valid server invite
  const adminForbiddenFetch = async () =>
    new Response(JSON.stringify({ code: 'INVITE_REQUIRED', message: 'Invite needed' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });

  const adminRes = await createAccount(
    {
      role: 'ADMIN',
      inviteCode: 'BADCODE',
      fullName: 'Admin User',
      email: 'admin@smartgen.lk',
      phoneCode: '+94',
      phone: '0779998888',
      password: 'SmartGen@2026',
    },
    {
      hasSupabaseConfig: () => false,
      apiBaseUrl: 'https://api.example.com',
      fetchImpl: adminForbiddenFetch as typeof fetch,
    },
  );
  assert.equal(adminRes.outcome, 'ERROR');
  if (adminRes.outcome === 'ERROR') {
    assert.equal(adminRes.code, 'INVITE_REQUIRED');
  }

  // Resend verification respects server Retry-After / cooldown_seconds
  const resendFetch = async () =>
    new Response(JSON.stringify({ code: 'TOO_MANY_ATTEMPTS', cooldown_seconds: 60 }), {
      status: 429,
      headers: { 'Content-Type': 'application/json', 'Retry-After': '60' },
    });

  const resendRateLimited = await resendVerificationEmail(
    { userId: 'usr-901', email: 'kasun@smartgen.lk' },
    {
      hasSupabaseConfig: () => false,
      apiBaseUrl: 'https://api.example.com',
      fetchImpl: resendFetch as typeof fetch,
    },
  );
  assert.equal(resendRateLimited.ok, false);
  assert.equal(resendRateLimited.code, 'TOO_MANY_ATTEMPTS');
  assert.equal(resendRateLimited.cooldownSeconds, 60);

  // verifyEmailCode sends code in POST body and maps 422 CODE_INVALID (attempts_left), 410 CODE_EXPIRED, and 200 registration_token
  let verifyUrl = '';
  let verifyBody: Record<string, unknown> = {};
  const invalidVerifyFetch = async (url: RequestInfo | URL, init?: RequestInit) => {
    verifyUrl = String(url);
    verifyBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    return new Response(JSON.stringify({ code: 'CODE_INVALID', attempts_left: 2 }), {
      status: 422,
      headers: { 'Content-Type': 'application/json' },
    });
  };
  const invalidRes = await verifyEmailCode(
    { userId: 'usr-901', email: 'kasun@smartgen.lk', code: '111111' },
    {
      hasSupabaseConfig: () => false,
      apiBaseUrl: 'https://api.example.com',
      fetchImpl: invalidVerifyFetch as typeof fetch,
    },
  );
  assert.equal(verifyUrl.includes('111111'), false);
  assert.equal(verifyBody.code, '111111');
  assert.equal(verifyBody.user_id, 'usr-901');
  assert.equal(invalidRes.ok, false);
  assert.equal(invalidRes.code, 'CODE_INVALID');
  assert.equal(invalidRes.attemptsLeft, 2);

  const expiredVerifyFetch = async () =>
    new Response(JSON.stringify({ code: 'CODE_EXPIRED' }), {
      status: 410,
      headers: { 'Content-Type': 'application/json' },
    });
  const expiredRes = await verifyEmailCode(
    { userId: 'usr-901', email: 'kasun@smartgen.lk', code: '222222' },
    {
      hasSupabaseConfig: () => false,
      apiBaseUrl: 'https://api.example.com',
      fetchImpl: expiredVerifyFetch as typeof fetch,
    },
  );
  assert.equal(expiredRes.ok, false);
  assert.equal(expiredRes.code, 'CODE_EXPIRED');

  const okVerifyFetch = async () =>
    new Response(JSON.stringify({ registration_token: 'reg-jwt-xyz' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  const okRes = await verifyEmailCode(
    { userId: 'usr-901', email: 'kasun@smartgen.lk', code: '654321' },
    {
      hasSupabaseConfig: () => false,
      apiBaseUrl: 'https://api.example.com',
      fetchImpl: okVerifyFetch as typeof fetch,
    },
  );
  assert.equal(okRes.ok, true);
  assert.equal(okRes.registrationToken, 'reg-jwt-xyz');
});

test('i18n locales en, si, ta include all register accessibility and password strength keys', () => {
  const localesDir = path.resolve(process.cwd(), 'src', 'i18n', 'locales');
  const en = JSON.parse(fs.readFileSync(path.join(localesDir, 'en.json'), 'utf8')) as {
    common?: Record<string, unknown>;
    register?: {
      aria?: Record<string, unknown>;
      passwordStrength?: Record<string, unknown>;
      verify?: Record<string, unknown>;
    };
  };

  for (const lang of ['en', 'si', 'ta']) {
    const data = JSON.parse(fs.readFileSync(path.join(localesDir, `${lang}.json`), 'utf8')) as typeof en;
    assert.ok(typeof data.common?.selectLanguage === 'string' && data.common.selectLanguage.length > 0, `${lang}: missing common.selectLanguage`);
    for (const ariaKey of Object.keys(en.register?.aria ?? {})) {
      assert.ok(
        typeof data.register?.aria?.[ariaKey] === 'string' &&
          String(data.register?.aria?.[ariaKey]).length > 0,
        `${lang}: missing register.aria.${ariaKey}`,
      );
    }
    for (const pwKey of Object.keys(en.register?.passwordStrength ?? {})) {
      assert.ok(
        typeof data.register?.passwordStrength?.[pwKey] === 'string' &&
          String(data.register?.passwordStrength?.[pwKey]).length > 0,
        `${lang}: missing register.passwordStrength.${pwKey}`,
      );
    }
    for (const verifyKey of Object.keys(en.register?.verify ?? {})) {
      assert.ok(
        typeof data.register?.verify?.[verifyKey] === 'string' &&
          String(data.register?.verify?.[verifyKey]).length > 0,
        `${lang}: missing register.verify.${verifyKey}`,
      );
    }
  }
});
