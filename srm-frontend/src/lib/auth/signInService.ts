import type { SupabaseClient, User as SupabaseUser } from '@supabase/supabase-js';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  getRoleHomePath,
  normalizeApprovalState,
  normalizeRole,
  resolveBranchIdentifier,
  resolveDepartmentSlug,
  type AuthRoutingProfile,
} from '@/lib/auth/roleRedirect';
import type { User } from '@/store/slices/authSlice';

export const REMEMBERED_EMAIL_KEY = 'smartgen_remembered_email';
export const REMEMBER_ME_PREF_KEY = 'smartgen_remember_me';
export const PENDING_APPROVAL_KEY = 'smartgen_pending_approval';
export const SELECTED_BRANCH_KEY = 'selected_branch';
export const AUTH_TOKEN_KEY = 'auth_token';

/**
 * Temporary frontend-only demo authentication toggle.
 * Set to `false` when re-enabling official Supabase / REST backend authentication.
 */
export const DEMO_AUTH_ENABLED = false;
export const DEMO_ACCESS_TOKEN = 'demo-smartgen-token';
export const DEMO_CREDENTIALS = {
  email: 'admin@smartgen.lk',
  password: 'SmartGen@123',
} as const;

export const DEMO_USER: User = {
  id: 'demo-admin-001',
  email: DEMO_CREDENTIALS.email,
  fullName: 'Nimal Perera',
  role: 'ADMIN',
  department: 'all',
  branchId: 'main',
  branchCode: 'main',
  branchName: 'All branches',
  tenantId: 'demo-tenant',
  shopId: 'demo-shop',
  shopCode: 'SG-MAIN',
  shopName: 'SmartGen HQ',
  approvalStatus: 'APPROVED',
};

export interface SignInCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface PendingUserSummary {
  email: string;
  fullName?: string | null;
  branchName?: string | null;
  role?: string | null;
}

export type SignInResult =
  | {
      outcome: 'SUCCESS';
      redirectTo: string;
      user: User;
      accessToken: string;
    }
  | {
      outcome: 'PENDING_APPROVAL';
      redirectTo: '/pending-approval';
      pendingUser: PendingUserSummary;
    }
  | {
      outcome: 'ERROR';
      code:
        | 'INVALID_CREDENTIALS'
        | 'LOCKED'
        | 'REJECTED'
        | 'RATE_LIMITED'
        | 'UNCONFIRMED'
        | 'CONFIG_ERROR'
        | 'NETWORK_ERROR';
      message: string;
      clearPassword: boolean;
    };

export interface SignInDeps {
  getSupabaseClient?: (mode: 'local' | 'session') => SupabaseClient | null;
  hasSupabaseConfig?: () => boolean;
  apiBaseUrl?: string;
  fetchImpl?: typeof fetch;
  storage?: {
    setAuthSession: (opts: {
      accessToken: string;
      user: User;
      rememberMe: boolean;
      email: string;
      branch: string;
      dept: string;
    }) => void;
    setPendingApproval: (summary: PendingUserSummary) => void;
    clearAuthSession: () => void;
  };
}

function getApiBaseUrl(override?: string): string {
  if (override !== undefined) return override;
  return (process.env.NEXT_PUBLIC_API_URL || '').trim();
}

function defaultSetAuthSession({
  accessToken,
  user,
  rememberMe,
  email,
  branch,
  dept,
}: {
  accessToken: string;
  user: User;
  rememberMe: boolean;
  email: string;
  branch: string;
  dept: string;
}) {
  if (typeof window === 'undefined') return;

  const targetStorage = rememberMe ? window.localStorage : window.sessionStorage;
  const otherStorage = rememberMe ? window.sessionStorage : window.localStorage;

  otherStorage.removeItem(AUTH_TOKEN_KEY);
  targetStorage.setItem(AUTH_TOKEN_KEY, accessToken);

  if (rememberMe) {
    window.localStorage.setItem(REMEMBER_ME_PREF_KEY, 'true');
    window.localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
  } else {
    window.localStorage.setItem(REMEMBER_ME_PREF_KEY, 'false');
    window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
  }

  window.localStorage.setItem(SELECTED_BRANCH_KEY, branch);
  if (dept) {
    window.localStorage.setItem('staff_dept', dept);
  } else {
    window.localStorage.removeItem('staff_dept');
  }
  window.sessionStorage.removeItem(PENDING_APPROVAL_KEY);

  const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
  const maxAgeAttr = rememberMe ? `; max-age=${60 * 60 * 24 * 7}` : '';
  document.cookie = `token=${encodeURIComponent(accessToken)}; path=/${maxAgeAttr}; SameSite=Lax${secureFlag}`;
  document.cookie = `user_role=${encodeURIComponent(user.role)}; path=/${maxAgeAttr}; SameSite=Lax${secureFlag}`;
  document.cookie = `user_branch=${encodeURIComponent(branch)}; path=/${maxAgeAttr}; SameSite=Lax${secureFlag}`;
  if (dept) {
    document.cookie = `user_dept=${encodeURIComponent(dept)}; path=/${maxAgeAttr}; SameSite=Lax${secureFlag}`;
  } else {
    document.cookie = 'user_dept=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  }
}

function defaultSetPendingApproval(summary: PendingUserSummary) {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(PENDING_APPROVAL_KEY, JSON.stringify(summary));
}

export function clearAuthCookiesAndStorage() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
  window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
  window.sessionStorage.removeItem('smartgen_register_draft');
  window.localStorage.removeItem('staff_dept');
  document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie = 'user_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie = 'user_branch=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie = 'user_dept=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
}

function mapSupabaseAuthError(error: {
  message?: string;
  code?: string;
  status?: number;
}): SignInResult {
  const code = (error.code ?? '').toLowerCase();
  const msg = (error.message ?? '').toLowerCase();
  const status = error.status ?? 0;

  if (
    code.includes('pending') ||
    code.includes('not_approved') ||
    msg.includes('pending approval') ||
    msg.includes('not approved') ||
    msg.includes('awaiting approval')
  ) {
    return {
      outcome: 'PENDING_APPROVAL',
      redirectTo: '/pending-approval',
      pendingUser: { email: '' },
    };
  }

  if (
    status === 423 ||
    code.includes('locked') ||
    code.includes('banned') ||
    msg.includes('user is banned') ||
    msg.includes('account locked') ||
    msg.includes('account is locked') ||
    msg.includes('suspended')
  ) {
    return {
      outcome: 'ERROR',
      code: 'LOCKED',
      message: 'Your account is locked. Please contact your branch administrator.',
      clearPassword: true,
    };
  }

  if (
    status === 429 ||
    code.includes('rate_limit') ||
    code.includes('over_request_rate_limit') ||
    msg.includes('rate limit') ||
    msg.includes('too many requests')
  ) {
    return {
      outcome: 'ERROR',
      code: 'RATE_LIMITED',
      message: 'Too many sign-in attempts. Please wait a moment and try again.',
      clearPassword: false,
    };
  }

  if (code === 'email_not_confirmed' || msg.includes('email not confirmed')) {
    return {
      outcome: 'ERROR',
      code: 'UNCONFIRMED',
      message:
        'Your account is awaiting email verification or administrator approval.',
      clearPassword: true,
    };
  }

  if (
    status === 400 ||
    status === 401 ||
    code.includes('invalid') ||
    code.includes('user_not_found') ||
    msg.includes('invalid login credentials') ||
    msg.includes('invalid email or password') ||
    msg.includes('user not found')
  ) {
    return {
      outcome: 'ERROR',
      code: 'INVALID_CREDENTIALS',
      message: 'Email or password is incorrect',
      clearPassword: true,
    };
  }

  if (msg.includes('fetch') || msg.includes('network') || msg.includes('timeout')) {
    return {
      outcome: 'ERROR',
      code: 'NETWORK_ERROR',
      message: 'Unable to sign in right now. Please check your connection and try again.',
      clearPassword: false,
    };
  }

  return {
    outcome: 'ERROR',
    code: 'INVALID_CREDENTIALS',
    message: 'Email or password is incorrect',
    clearPassword: true,
  };
}

async function fetchBackendProfile(
  apiBaseUrl: string,
  accessToken: string,
  fetchImpl: typeof fetch,
): Promise<Record<string, unknown> | null> {
  if (!apiBaseUrl) return null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1200);

  try {
    const res = await fetchImpl(`${apiBaseUrl.replace(/\/+$/, '')}/v1/auth/me`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const payload = await res.json();
    const candidate = payload?.data ?? payload?.user ?? payload;
    if (candidate && typeof candidate === 'object') {
      return candidate as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchSupabaseProfile(
  supabase: SupabaseClient,
  userId: string,
): Promise<Record<string, unknown> | null> {
  try {
    const queryPromise = supabase
      .from('profiles')
      .select(
        'id, full_name, role, department, branch_id, branch_code, branch_name, shop_id, shop_code, shop_name, tenant_id, approval_status, status, is_locked',
      )
      .eq('id', userId)
      .maybeSingle();

    const timeoutPromise = new Promise<{ data: null; error: unknown }>((resolve) =>
      setTimeout(() => resolve({ data: null, error: null }), 1000),
    );

    const result = await Promise.race([queryPromise, timeoutPromise]);
    if (result && 'data' in result && result.data && typeof result.data === 'object') {
      return result.data as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

function buildMergedProfile(
  supabaseUser: SupabaseUser,
  backendProfile: Record<string, unknown> | null,
  dbProfile: Record<string, unknown> | null,
): AuthRoutingProfile & {
  id: string;
  email: string;
  fullName: string | null;
  tenantId: string;
} {
  const appMeta = (supabaseUser.app_metadata ?? {}) as Record<string, unknown>;
  const userMeta = (supabaseUser.user_metadata ?? {}) as Record<string, unknown>;

  // Server-authoritative sources take precedence over client-editable user_metadata
  const pickString = (...keys: string[]): string | null => {
    for (const source of [backendProfile, dbProfile, appMeta, userMeta]) {
      if (!source) continue;
      for (const key of keys) {
        const val = source[key];
        if (typeof val === 'string' && val.trim().length > 0) {
          return val.trim();
        }
      }
    }
    return null;
  };

  const pickBoolean = (...keys: string[]): boolean | null => {
    for (const source of [backendProfile, dbProfile, appMeta]) {
      if (!source) continue;
      for (const key of keys) {
        const val = source[key];
        if (typeof val === 'boolean') return val;
      }
    }
    return null;
  };

  const bannedUntil = (supabaseUser as SupabaseUser & { banned_until?: string | null })
    .banned_until;

  return {
    id: pickString('id', 'user_id') || supabaseUser.id,
    email: pickString('email') || supabaseUser.email || '',
    fullName: pickString('fullName', 'full_name', 'name'),
    role: pickString('role', 'user_role') || 'TECHNICIAN',
    department: pickString('department', 'dept', 'departmentName', 'department_name'),
    branchId: pickString('branchId', 'branch_id'),
    branchCode: pickString('branchCode', 'branch_code', 'branchSlug', 'branch_slug'),
    branchName: pickString('branchName', 'branch_name', 'branch'),
    shopId: pickString('shopId', 'shop_id'),
    shopCode: pickString('shopCode', 'shop_code'),
    shopName: pickString('shopName', 'shop_name'),
    tenantId: pickString('tenantId', 'tenant_id') || '',
    approvalStatus: pickString('approvalStatus', 'approval_status'),
    status: pickString('status', 'account_status'),
    isApproved: pickBoolean('isApproved', 'is_approved', 'approved'),
    isLocked: pickBoolean('isLocked', 'is_locked', 'locked'),
    bannedUntil: bannedUntil ?? null,
  };
}

function toStoreUser(
  profile: ReturnType<typeof buildMergedProfile>,
): User {
  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.fullName ?? null,
    role: normalizeRole(profile.role),
    department: profile.department ?? null,
    branchId: profile.branchId ?? null,
    branchCode: profile.branchCode ?? null,
    branchName: profile.branchName ?? null,
    tenantId: profile.tenantId ?? '',
    shopId: profile.shopId ?? null,
    shopCode: profile.shopCode ?? null,
    shopName: profile.shopName ?? null,
    approvalStatus: normalizeApprovalState(profile),
  };
}

/**
 * Authenticates a user via Supabase Auth (primary) and syncs branch/role/approval
 * metadata from BE-02 (`/v1/auth/me` or Supabase `profiles`). Never logs or exposes
 * credentials or account existence.
 */
export async function authenticateUser(
  credentials: SignInCredentials,
  deps: SignInDeps = {},
): Promise<SignInResult> {
  const email = credentials.email.trim().toLowerCase();
  const password = credentials.password;
  const rememberMe = credentials.rememberMe;

  const hasSupabase = deps.hasSupabaseConfig ?? isSupabaseConfigured;
  const getClient = deps.getSupabaseClient ?? getSupabaseBrowserClient;
  const fetchImpl = deps.fetchImpl ?? fetch;
  const apiBaseUrl = getApiBaseUrl(deps.apiBaseUrl);
  const setAuthSession = deps.storage?.setAuthSession ?? defaultSetAuthSession;
  const setPendingApproval = deps.storage?.setPendingApproval ?? defaultSetPendingApproval;
  const clearSession = deps.storage?.clearAuthSession ?? clearAuthCookiesAndStorage;

  // Demo mode: bypass official backend/Supabase auth and sign in with demo credentials
  if (DEMO_AUTH_ENABLED && !deps.getSupabaseClient && deps.apiBaseUrl === undefined) {
    if (
      email === DEMO_CREDENTIALS.email.toLowerCase() &&
      password === DEMO_CREDENTIALS.password
    ) {
      setAuthSession({
        accessToken: DEMO_ACCESS_TOKEN,
        user: DEMO_USER,
        rememberMe,
        email: DEMO_USER.email || DEMO_CREDENTIALS.email,
        branch: 'main',
        dept: '',
      });
      return {
        outcome: 'SUCCESS',
        redirectTo: '/admin/dashboard?branch=main',
        user: DEMO_USER,
        accessToken: DEMO_ACCESS_TOKEN,
      };
    }

    return {
      outcome: 'ERROR',
      code: 'INVALID_CREDENTIALS',
      message: `Invalid credentials. Use demo account: ${DEMO_CREDENTIALS.email} / ${DEMO_CREDENTIALS.password}`,
      clearPassword: true,
    };
  }

  if (hasSupabase()) {
    const supabase = getClient(rememberMe ? 'local' : 'session');
    if (!supabase) {
      return {
        outcome: 'ERROR',
        code: 'CONFIG_ERROR',
        message: 'Authentication service is not configured. Please contact your administrator.',
        clearPassword: false,
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user || !data.session?.access_token) {
        const mapped = mapSupabaseAuthError(
          error ?? { message: 'Invalid login credentials', status: 400 },
        );
        if (mapped.outcome === 'PENDING_APPROVAL') {
          const pendingSummary: PendingUserSummary = { email };
          setPendingApproval(pendingSummary);
          return {
            outcome: 'PENDING_APPROVAL',
            redirectTo: '/pending-approval',
            pendingUser: pendingSummary,
          };
        }
        return mapped;
      }

      const accessToken = data.session.access_token;

      // Sync profile & approval status quickly in parallel so valid sign-ins finish < 2s
      const [backendProfile, dbProfile] = await Promise.all([
        fetchBackendProfile(apiBaseUrl, accessToken, fetchImpl),
        fetchSupabaseProfile(supabase, data.user.id),
      ]);

      const mergedProfile = buildMergedProfile(data.user, backendProfile, dbProfile);
      const approvalState = normalizeApprovalState(mergedProfile);

      if (approvalState === 'LOCKED') {
        await supabase.auth.signOut().catch(() => undefined);
        clearSession();
        return {
          outcome: 'ERROR',
          code: 'LOCKED',
          message: 'Your account is locked. Please contact your branch administrator.',
          clearPassword: true,
        };
      }

      if (approvalState === 'REJECTED') {
        await supabase.auth.signOut().catch(() => undefined);
        clearSession();
        return {
          outcome: 'ERROR',
          code: 'REJECTED',
          message:
            'Your access request was not approved. Please contact your branch administrator.',
          clearPassword: true,
        };
      }

      if (approvalState === 'PENDING') {
        await supabase.auth.signOut().catch(() => undefined);
        clearSession();
        const pendingUser: PendingUserSummary = {
          email: mergedProfile.email || email,
          fullName: mergedProfile.fullName,
          branchName: mergedProfile.branchName || mergedProfile.shopName,
          role: mergedProfile.role,
        };
        setPendingApproval(pendingUser);
        return {
          outcome: 'PENDING_APPROVAL',
          redirectTo: '/pending-approval',
          pendingUser,
        };
      }

      const user = toStoreUser(mergedProfile);
      const branch = resolveBranchIdentifier(mergedProfile);
      const dept = resolveDepartmentSlug(mergedProfile);
      const redirectTo = getRoleHomePath(mergedProfile);

      setAuthSession({
        accessToken,
        user,
        rememberMe,
        email,
        branch,
        dept,
      });

      return {
        outcome: 'SUCCESS',
        redirectTo,
        user,
        accessToken,
      };
    } catch {
      return {
        outcome: 'ERROR',
        code: 'NETWORK_ERROR',
        message: 'Unable to sign in right now. Please check your connection and try again.',
        clearPassword: false,
      };
    }
  }

  // Backend REST fallback when Supabase env vars are not yet configured
  if (!apiBaseUrl) {
    return {
      outcome: 'ERROR',
      code: 'CONFIG_ERROR',
      message: 'Authentication service is not configured. Please contact your administrator.',
      clearPassword: false,
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetchImpl(`${apiBaseUrl.replace(/\/+$/, '')}/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email, password }),
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errCode = String(payload?.code ?? '').toLowerCase();
      const errMsg = String(payload?.message ?? '').toLowerCase();

      if (
        response.status === 423 ||
        errCode.includes('locked') ||
        errMsg.includes('locked') ||
        errMsg.includes('suspended')
      ) {
        return {
          outcome: 'ERROR',
          code: 'LOCKED',
          message: 'Your account is locked. Please contact your branch administrator.',
          clearPassword: true,
        };
      }

      if (
        errCode.includes('pending') ||
        errCode.includes('not_approved') ||
        errMsg.includes('pending approval') ||
        errMsg.includes('not approved')
      ) {
        const pendingUser: PendingUserSummary = { email };
        setPendingApproval(pendingUser);
        return {
          outcome: 'PENDING_APPROVAL',
          redirectTo: '/pending-approval',
          pendingUser,
        };
      }

      if (response.status === 429) {
        return {
          outcome: 'ERROR',
          code: 'RATE_LIMITED',
          message: 'Too many sign-in attempts. Please wait a moment and try again.',
          clearPassword: false,
        };
      }

      return {
        outcome: 'ERROR',
        code: 'INVALID_CREDENTIALS',
        message: 'Email or password is incorrect',
        clearPassword: true,
      };
    }

    const rawUser = payload?.user ?? payload?.data?.user ?? {};
    const accessToken = payload?.accessToken ?? payload?.token ?? payload?.data?.accessToken;

    const routingProfile: AuthRoutingProfile = {
      role: rawUser.role,
      department: rawUser.department ?? rawUser.dept,
      branchId: rawUser.branchId ?? rawUser.branch_id,
      branchCode: rawUser.branchCode ?? rawUser.branch_code,
      branchName: rawUser.branchName ?? rawUser.branch_name ?? rawUser.branch,
      shopId: rawUser.shopId ?? rawUser.shop_id,
      shopCode: rawUser.shopCode ?? rawUser.shop_code,
      shopName: rawUser.shopName ?? rawUser.shop_name,
      approvalStatus: rawUser.approvalStatus ?? rawUser.approval_status,
      status: rawUser.status,
      isApproved: rawUser.isApproved ?? rawUser.is_approved,
      isLocked: rawUser.isLocked ?? rawUser.is_locked,
    };

    const approvalState = normalizeApprovalState(routingProfile);
    if (approvalState === 'LOCKED') {
      clearSession();
      return {
        outcome: 'ERROR',
        code: 'LOCKED',
        message: 'Your account is locked. Please contact your branch administrator.',
        clearPassword: true,
      };
    }

    if (approvalState === 'PENDING') {
      clearSession();
      const pendingUser: PendingUserSummary = {
        email,
        fullName: rawUser.fullName ?? rawUser.name ?? null,
        branchName: routingProfile.branchName ?? routingProfile.shopName ?? null,
        role: routingProfile.role ?? null,
      };
      setPendingApproval(pendingUser);
      return {
        outcome: 'PENDING_APPROVAL',
        redirectTo: '/pending-approval',
        pendingUser,
      };
    }

    if (!accessToken) {
      return {
        outcome: 'ERROR',
        code: 'INVALID_CREDENTIALS',
        message: 'Email or password is incorrect',
        clearPassword: true,
      };
    }

    const user: User = {
      id: rawUser.id || rawUser.user_id || '',
      email: rawUser.email || email,
      fullName: rawUser.fullName ?? rawUser.name ?? null,
      role: normalizeRole(rawUser.role),
      department: routingProfile.department ?? null,
      branchId: routingProfile.branchId ?? null,
      branchCode: routingProfile.branchCode ?? null,
      branchName: routingProfile.branchName ?? null,
      tenantId: rawUser.tenantId ?? rawUser.tenant_id ?? '',
      shopId: routingProfile.shopId ?? null,
      shopCode: routingProfile.shopCode ?? null,
      shopName: routingProfile.shopName ?? null,
      approvalStatus: 'APPROVED',
    };

    const branch = resolveBranchIdentifier(routingProfile);
    const dept = resolveDepartmentSlug(routingProfile);
    const redirectTo = getRoleHomePath(routingProfile);

    setAuthSession({
      accessToken,
      user,
      rememberMe,
      email,
      branch,
      dept,
    });

    return {
      outcome: 'SUCCESS',
      redirectTo,
      user,
      accessToken,
    };
  } catch {
    return {
      outcome: 'ERROR',
      code: 'NETWORK_ERROR',
      message: 'Unable to sign in right now. Please check your connection and try again.',
      clearPassword: false,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
