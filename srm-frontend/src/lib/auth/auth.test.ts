import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSignInField, validateSignInForm } from './signInSchema';
import {
  getRoleHomePath,
  normalizeApprovalState,
  normalizeRole,
} from './roleRedirect';
import { authenticateUser } from './signInService';

test('signInSchema validates email format and required password', () => {
  const emptyResult = validateSignInForm({
    email: '',
    password: '',
    rememberMe: true,
  });
  assert.equal(emptyResult.success, false);
  assert.equal(emptyResult.fieldErrors.email, 'Email address is required');
  assert.equal(emptyResult.fieldErrors.password, 'Password is required');

  const badEmailResult = validateSignInForm({
    email: 'not-an-email',
    password: 'secret',
    rememberMe: false,
  });
  assert.equal(badEmailResult.success, false);
  assert.equal(badEmailResult.fieldErrors.email, 'Please enter a valid email address');
  assert.equal(badEmailResult.fieldErrors.password, undefined);

  const validResult = validateSignInForm({
    email: '  tech@smartgen.lk  ',
    password: 'my-password',
    rememberMe: true,
  });
  assert.equal(validResult.success, true);
  assert.equal(validResult.data?.email, 'tech@smartgen.lk');
  assert.equal(validateSignInField('email', 'bad'), 'Please enter a valid email address');
  assert.equal(validateSignInField('password', ''), 'Password is required');
});

test('roleRedirect maps roles, departments, and branches with least-privilege fallback', () => {
  assert.equal(normalizeRole(undefined), 'TECHNICIAN');
  assert.equal(normalizeRole('unknown_role'), 'TECHNICIAN');
  assert.equal(normalizeRole('admin'), 'ADMIN');
  assert.equal(normalizeRole('Front Desk'), 'FRONT_DESK');
  assert.equal(normalizeRole('Staff'), 'STAFF');
  assert.equal(normalizeRole('Manager'), 'MANAGER');

  assert.equal(
    getRoleHomePath({ role: 'ADMIN', branchCode: 'colombo-01' }),
    '/admin/dashboard?branch=colombo-01',
  );
  assert.equal(
    getRoleHomePath({ role: 'FRONT_DESK', branchCode: 'kandy' }),
    '/admin/repairs?branch=kandy',
  );
  assert.equal(
    getRoleHomePath({ role: 'TECHNICIAN', department: 'inventory', branchCode: 'galle' }),
    '/technician/inventory/dashboard?branch=galle',
  );
  assert.equal(
    getRoleHomePath({ role: 'TECHNICIAN', branchId: 'main' }),
    '/technician/dashboard?branch=main',
  );
  assert.equal(
    getRoleHomePath({ role: 'MANAGER', shopCode: 'SHOP-102' }),
    '/manager/dashboard?branch=SHOP-102',
  );
  assert.equal(
    getRoleHomePath({ role: 'STAFF', branchCode: 'main' }),
    '/admin/inventory?branch=main',
  );
});

test('normalizeApprovalState detects pending, locked, rejected, and approved states', () => {
  assert.equal(normalizeApprovalState({ approvalStatus: 'PENDING' }), 'PENDING');
  assert.equal(normalizeApprovalState({ isApproved: false }), 'PENDING');
  assert.equal(normalizeApprovalState({ isLocked: true }), 'LOCKED');
  assert.equal(normalizeApprovalState({ status: 'SUSPENDED' }), 'LOCKED');
  assert.equal(
    normalizeApprovalState({ bannedUntil: new Date(Date.now() + 60_000).toISOString() }),
    'LOCKED',
  );
  assert.equal(normalizeApprovalState({ approvalStatus: 'REJECTED' }), 'REJECTED');
  assert.equal(normalizeApprovalState({ approvalStatus: 'APPROVED' }), 'APPROVED');
});

test('authenticateUser redirects approved user by role and branch', async () => {
  let savedRememberMe: boolean | undefined;
  const mockSupabase = {
    auth: {
      signInWithPassword: async () => ({
        data: {
          user: {
            id: 'usr-1',
            email: 'frontdesk@smartgen.lk',
            app_metadata: {
              role: 'FRONT_DESK',
              branch_code: 'colombo-main',
              approval_status: 'APPROVED',
            },
            user_metadata: {
              // Attempted client-side privilege escalation should NOT override app_metadata
              role: 'ADMIN',
            },
          },
          session: { access_token: 'jwt-token-123' },
        },
        error: null,
      }),
      signOut: async () => ({ error: null }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: null }),
        }),
      }),
    }),
  };

  const result = await authenticateUser(
    { email: 'frontdesk@smartgen.lk', password: 'correct-password', rememberMe: false },
    {
      hasSupabaseConfig: () => true,
      getSupabaseClient: () => mockSupabase as never,
      apiBaseUrl: '',
      storage: {
        setAuthSession: (opts) => {
          savedRememberMe = opts.rememberMe;
        },
        setPendingApproval: () => {},
        clearAuthSession: () => {},
      },
    },
  );

  assert.equal(result.outcome, 'SUCCESS');
  if (result.outcome === 'SUCCESS') {
    assert.equal(result.redirectTo, '/admin/repairs?branch=colombo-main');
    assert.equal(result.user.role, 'FRONT_DESK');
    assert.equal(result.user.branchCode, 'colombo-main');
    assert.equal(result.redirectTo.includes('correct-password'), false);
  }
  assert.equal(savedRememberMe, false);
});

test('authenticateUser returns generic non-enumerating error on wrong credentials and clears password', async () => {
  const secretPassword = 'SuperSecretPassword!99';
  const mockSupabase = {
    auth: {
      signInWithPassword: async () => ({
        data: { user: null, session: null },
        error: { message: 'Invalid login credentials', status: 400 },
      }),
    },
  };

  const result = await authenticateUser(
    { email: 'unknown@smartgen.lk', password: secretPassword, rememberMe: true },
    {
      hasSupabaseConfig: () => true,
      getSupabaseClient: () => mockSupabase as never,
      apiBaseUrl: '',
    },
  );

  assert.deepEqual(result, {
    outcome: 'ERROR',
    code: 'INVALID_CREDENTIALS',
    message: 'Email or password is incorrect',
    clearPassword: true,
  });
  assert.equal(JSON.stringify(result).includes(secretPassword), false);
});

test('authenticateUser redirects pending approval accounts to /pending-approval without setting auth session', async () => {
  let authSessionWritten = false;
  let pendingRecorded: unknown = null;
  let signedOut = false;

  const mockSupabase = {
    auth: {
      signInWithPassword: async () => ({
        data: {
          user: {
            id: 'usr-pending',
            email: 'newtech@smartgen.lk',
            app_metadata: {
              role: 'TECHNICIAN',
              branch_name: 'Kandy Branch',
              approval_status: 'PENDING',
            },
            user_metadata: {},
          },
          session: { access_token: 'temp-jwt' },
        },
        error: null,
      }),
      signOut: async () => {
        signedOut = true;
        return { error: null };
      },
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: null }),
        }),
      }),
    }),
  };

  const result = await authenticateUser(
    { email: 'newtech@smartgen.lk', password: 'valid-password', rememberMe: true },
    {
      hasSupabaseConfig: () => true,
      getSupabaseClient: () => mockSupabase as never,
      apiBaseUrl: '',
      storage: {
        setAuthSession: () => {
          authSessionWritten = true;
        },
        setPendingApproval: (summary) => {
          pendingRecorded = summary;
        },
        clearAuthSession: () => {},
      },
    },
  );

  assert.equal(result.outcome, 'PENDING_APPROVAL');
  assert.equal(result.outcome === 'PENDING_APPROVAL' && result.redirectTo, '/pending-approval');
  assert.equal(authSessionWritten, false);
  assert.equal(signedOut, true);
  assert.deepEqual(pendingRecorded, {
    email: 'newtech@smartgen.lk',
    fullName: null,
    branchName: 'Kandy Branch',
    role: 'TECHNICIAN',
  });
});

test('authenticateUser blocks locked accounts and clears password', async () => {
  let signedOut = false;
  let clearedSession = false;

  const mockSupabase = {
    auth: {
      signInWithPassword: async () => ({
        data: {
          user: {
            id: 'usr-locked',
            email: 'locked@smartgen.lk',
            app_metadata: {
              role: 'STAFF',
              is_locked: true,
            },
            user_metadata: {},
          },
          session: { access_token: 'temp-jwt' },
        },
        error: null,
      }),
      signOut: async () => {
        signedOut = true;
        return { error: null };
      },
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: null }),
        }),
      }),
    }),
  };

  const result = await authenticateUser(
    { email: 'locked@smartgen.lk', password: 'valid-password', rememberMe: true },
    {
      hasSupabaseConfig: () => true,
      getSupabaseClient: () => mockSupabase as never,
      apiBaseUrl: '',
      storage: {
        setAuthSession: () => {},
        setPendingApproval: () => {},
        clearAuthSession: () => {
          clearedSession = true;
        },
      },
    },
  );

  assert.equal(signedOut, true);
  assert.equal(clearedSession, true);
  assert.equal(result.outcome, 'ERROR');
  if (result.outcome === 'ERROR') {
    assert.equal(result.code, 'LOCKED');
    assert.equal(result.clearPassword, true);
  }
});

test('authenticateUser handles rate limits and network errors cleanly without leaving spinner stuck', async () => {
  const rateLimitedSupabase = {
    auth: {
      signInWithPassword: async () => ({
        data: { user: null, session: null },
        error: { message: 'Request rate limit reached', status: 429 },
      }),
    },
  };

  const rateResult = await authenticateUser(
    { email: 'user@smartgen.lk', password: 'pw', rememberMe: true },
    {
      hasSupabaseConfig: () => true,
      getSupabaseClient: () => rateLimitedSupabase as never,
      apiBaseUrl: '',
    },
  );
  assert.equal(rateResult.outcome, 'ERROR');
  if (rateResult.outcome === 'ERROR') {
    assert.equal(rateResult.code, 'RATE_LIMITED');
  }

  const networkFailSupabase = {
    auth: {
      signInWithPassword: async () => {
        throw new Error('Network request failed');
      },
    },
  };

  const netResult = await authenticateUser(
    { email: 'user@smartgen.lk', password: 'pw', rememberMe: true },
    {
      hasSupabaseConfig: () => true,
      getSupabaseClient: () => networkFailSupabase as never,
      apiBaseUrl: '',
    },
  );
  assert.equal(netResult.outcome, 'ERROR');
  if (netResult.outcome === 'ERROR') {
    assert.equal(netResult.code, 'NETWORK_ERROR');
  }
});

test('authenticateUser backend REST fallback handles approved, pending, and 401 errors', async () => {
  const okFetch = async () =>
    new Response(
      JSON.stringify({
        accessToken: 'rest-token',
        user: {
          id: 'u-2',
          email: 'manager@smartgen.lk',
          role: 'MANAGER',
          branchCode: 'galle-01',
          approvalStatus: 'APPROVED',
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );

  const okRes = await authenticateUser(
    { email: 'manager@smartgen.lk', password: 'pw', rememberMe: true },
    {
      hasSupabaseConfig: () => false,
      apiBaseUrl: 'https://api.example.com',
      fetchImpl: okFetch as typeof fetch,
      storage: {
        setAuthSession: () => {},
        setPendingApproval: () => {},
        clearAuthSession: () => {},
      },
    },
  );
  assert.equal(okRes.outcome, 'SUCCESS');
  if (okRes.outcome === 'SUCCESS') {
    assert.equal(okRes.redirectTo, '/manager/dashboard?branch=galle-01');
  }

  const unauthorizedFetch = async () =>
    new Response(JSON.stringify({ message: 'User email not found' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });

  const failRes = await authenticateUser(
    { email: 'missing@smartgen.lk', password: 'pw', rememberMe: true },
    {
      hasSupabaseConfig: () => false,
      apiBaseUrl: 'https://api.example.com',
      fetchImpl: unauthorizedFetch as typeof fetch,
    },
  );
  assert.equal(failRes.outcome, 'ERROR');
  if (failRes.outcome === 'ERROR') {
    assert.equal(failRes.message, 'Email or password is incorrect');
    assert.equal(failRes.clearPassword, true);
  }
});
