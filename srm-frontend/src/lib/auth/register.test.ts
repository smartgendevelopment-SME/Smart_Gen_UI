import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluatePasswordRules,
  formatE164Phone,
  isValidPhoneForCode,
  validateAccountStep,
  validateRoleStep,
} from './registerSchema';
import { createAccount } from './registerService';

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
