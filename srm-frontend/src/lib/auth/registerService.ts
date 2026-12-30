import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { formatE164Phone, type RegisterRoleId } from '@/lib/auth/registerSchema';
import { DEMO_AUTH_ENABLED } from '@/lib/auth/signInService';

export interface CreateAccountInput {
  role: RegisterRoleId;
  inviteCode?: string;
  fullName: string;
  email: string;
  phoneCode: string;
  phone: string;
  password: string;
  idempotencyKey?: string;
}

export type CreateAccountResult =
  | {
      outcome: 'CREATED';
      email: string;
      userId: string | null;
      requiresEmailVerification: boolean;
      resendCooldownSeconds: number | null;
    }
  | {
      outcome: 'EMAIL_EXISTS';
      message: string;
    }
  | {
      outcome: 'ERROR';
      code:
        | 'VALIDATION_ERROR'
        | 'INVITE_REQUIRED'
        | 'TOO_MANY_ATTEMPTS'
        | 'CONFIG_ERROR'
        | 'NETWORK_ERROR';
      message: string;
      cooldownSeconds?: number | null;
    };

export interface ResendVerificationResult {
  ok: boolean;
  code?: 'TOO_MANY_ATTEMPTS' | 'CONFIG_ERROR' | 'NETWORK_ERROR' | 'ERROR';
  cooldownSeconds: number | null;
  message: string;
}

export interface VerifyEmailCodeResult {
  ok: boolean;
  code?: 'CODE_INVALID' | 'CODE_EXPIRED' | 'TOO_MANY_ATTEMPTS' | 'CONFIG_ERROR' | 'NETWORK_ERROR';
  attemptsLeft?: number | null;
  cooldownSeconds?: number | null;
  registrationToken?: string | null;
  message: string;
}

export interface RegisterServiceDeps {
  getSupabaseClient?: () => SupabaseClient | null;
  hasSupabaseConfig?: () => boolean;
  apiBaseUrl?: string;
  fetchImpl?: typeof fetch;
}

function getApiBaseUrl(override?: string): string {
  if (override !== undefined) return override;
  return (process.env.NEXT_PUBLIC_API_URL || '').trim();
}

export function generateIdempotencyKey(): string {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `reg-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function parseServerCooldownSeconds(
  payload: Record<string, unknown> | null | undefined,
  headers?: Headers | null,
): number | null {
  const candidates = [
    payload?.cooldown_seconds,
    payload?.cooldownSeconds,
    payload?.resend_available_in,
    payload?.resendAvailableIn,
    payload?.retry_after,
    payload?.retryAfter,
    (payload?.data as Record<string, unknown> | undefined)?.cooldown_seconds,
    (payload?.data as Record<string, unknown> | undefined)?.cooldownSeconds,
    (payload?.data as Record<string, unknown> | undefined)?.retry_after,
  ];

  for (const val of candidates) {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      return Math.ceil(val);
    }
    if (typeof val === 'string' && val.trim()) {
      const parsed = Number(val);
      if (Number.isFinite(parsed) && parsed > 0) return Math.ceil(parsed);
    }
  }

  const retryHeader = headers?.get('Retry-After');
  if (retryHeader) {
    const parsedHeader = Number(retryHeader);
    if (Number.isFinite(parsedHeader) && parsedHeader > 0) {
      return Math.ceil(parsedHeader);
    }
  }

  return null;
}

function isDuplicateEmailError(err: { message?: string; code?: string; status?: number }): boolean {
  const code = (err.code ?? '').toLowerCase();
  const msg = (err.message ?? '').toLowerCase();
  return (
    err.status === 409 ||
    (err.status === 422 && (msg.includes('already') || code.includes('exists'))) ||
    code.includes('user_already_exists') ||
    code.includes('email_exists') ||
    msg.includes('already registered') ||
    msg.includes('already exists') ||
    msg.includes('email address is already')
  );
}

/**
 * Registers an unverified user account for Step 2 (FE-07 / BE-05).
 * Supports Supabase Auth `signUp` + optional backend sync, or `POST /v1/auth/register`
 * with `Idempotency-Key` and BE-05 status/code mapping (`409 EMAIL_EXISTS`,
 * `403 INVITE_REQUIRED`, `429 TOO_MANY_ATTEMPTS`).
 * Never logs passwords or sends credentials/codes in URL parameters.
 */
export async function createAccount(
  input: CreateAccountInput,
  deps: RegisterServiceDeps = {},
): Promise<CreateAccountResult> {
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();
  const formattedPhone = formatE164Phone(input.phoneCode, input.phone);
  const inviteCode = input.inviteCode?.trim() || undefined;
  const idempotencyKey = input.idempotencyKey || generateIdempotencyKey();

  if (input.role === 'ADMIN' && !inviteCode) {
    return {
      outcome: 'ERROR',
      code: 'INVITE_REQUIRED',
      message: 'Admin accounts need an invitation',
    };
  }

  // Demo mode: allow full signup wizard flow without backend / Supabase
  if (
    DEMO_AUTH_ENABLED &&
    !deps.getSupabaseClient &&
    !deps.hasSupabaseConfig &&
    deps.apiBaseUrl === undefined
  ) {
    return {
      outcome: 'CREATED',
      email,
      userId: 'demo-reg-user-001',
      requiresEmailVerification: true,
      resendCooldownSeconds: 45,
    };
  }

  const hasSupabase = deps.hasSupabaseConfig ?? isSupabaseConfigured;
  const getClient = deps.getSupabaseClient ?? (() => getSupabaseBrowserClient('session'));
  const fetchImpl = deps.fetchImpl ?? fetch;
  const apiBaseUrl = getApiBaseUrl(deps.apiBaseUrl);

  if (hasSupabase()) {
    const supabase = getClient();
    if (!supabase) {
      return {
        outcome: 'ERROR',
        code: 'CONFIG_ERROR',
        message: 'Registration service is not configured. Please contact your administrator.',
      };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: input.password,
        options: {
          data: {
            full_name: fullName,
            phone: formattedPhone,
            role: input.role,
            ...(inviteCode ? { invite_code: inviteCode } : {}),
            approval_status: 'PENDING',
          },
        },
      });

      if (error) {
        if (isDuplicateEmailError(error)) {
          return {
            outcome: 'EMAIL_EXISTS',
            message: 'Email already registered',
          };
        }

        const msg = (error.message ?? '').toLowerCase();
        const code = (error.code ?? '').toLowerCase();
        if (error.status === 429 || code.includes('rate_limit') || msg.includes('rate limit')) {
          return {
            outcome: 'ERROR',
            code: 'TOO_MANY_ATTEMPTS',
            message: 'Too many registration attempts. Please wait a moment and try again.',
          };
        }

        if (error.status === 403 || msg.includes('invite') || code.includes('invite')) {
          return {
            outcome: 'ERROR',
            code: 'INVITE_REQUIRED',
            message: 'Admin accounts need an invitation',
          };
        }

        if (msg.includes('fetch') || msg.includes('network')) {
          return {
            outcome: 'ERROR',
            code: 'NETWORK_ERROR',
            message:
              'Unable to create your account right now. Please check your connection and try again.',
          };
        }

        return {
          outcome: 'ERROR',
          code: 'VALIDATION_ERROR',
          message: 'Could not create your account. Please verify your details and try again.',
        };
      }

      // Supabase anti-enumeration behavior returns empty identities when email already exists
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return {
          outcome: 'EMAIL_EXISTS',
          message: 'Email already registered',
        };
      }

      let serverCooldown: number | null = null;

      // Optional non-password profile sync with BE-05 API if configured
      if (apiBaseUrl && data.user?.id) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1500);
        try {
          const syncRes = await fetchImpl(
            `${apiBaseUrl.replace(/\/+$/, '')}/v1/auth/register-profile`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'Idempotency-Key': idempotencyKey,
              },
              body: JSON.stringify({
                user_id: data.user.id,
                full_name: fullName,
                email,
                phone: formattedPhone,
                role: input.role,
                ...(inviteCode ? { invite_code: inviteCode } : {}),
              }),
              signal: controller.signal,
            },
          );
          const syncPayload = await syncRes.json().catch(() => null);
          serverCooldown = parseServerCooldownSeconds(syncPayload, syncRes.headers);
        } catch {
          // Non-fatal: Supabase Auth metadata already captures the registration fields
        } finally {
          clearTimeout(timeoutId);
        }
      }

      return {
        outcome: 'CREATED',
        email,
        userId: data.user?.id ?? null,
        requiresEmailVerification: !data.session,
        resendCooldownSeconds: serverCooldown,
      };
    } catch {
      return {
        outcome: 'ERROR',
        code: 'NETWORK_ERROR',
        message:
          'Unable to create your account right now. Please check your connection and try again.',
      };
    }
  }

  // Fallback to BE-05 backend REST API when Supabase env vars are unset
  if (!apiBaseUrl) {
    return {
      outcome: 'ERROR',
      code: 'CONFIG_ERROR',
      message: 'Registration service is not configured. Please contact your administrator.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetchImpl(`${apiBaseUrl.replace(/\/+$/, '')}/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({
        full_name: fullName,
        email,
        phone: formattedPhone,
        password: input.password,
        role: input.role,
        ...(inviteCode ? { invite_code: inviteCode } : {}),
      }),
      signal: controller.signal,
    });

    const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;

    if (!response.ok) {
      const errCode = String(payload?.code ?? '').toUpperCase();
      const errMsg = String(payload?.message ?? '');

      if (
        response.status === 409 ||
        errCode === 'EMAIL_EXISTS' ||
        isDuplicateEmailError({
          status: response.status,
          code: errCode,
          message: errMsg,
        })
      ) {
        return {
          outcome: 'EMAIL_EXISTS',
          message: 'Email already registered',
        };
      }

      if (
        response.status === 403 ||
        errCode === 'INVITE_REQUIRED' ||
        errMsg.toLowerCase().includes('invite')
      ) {
        return {
          outcome: 'ERROR',
          code: 'INVITE_REQUIRED',
          message: 'Admin accounts need an invitation',
        };
      }

      if (response.status === 429 || errCode === 'TOO_MANY_ATTEMPTS') {
        const cooldownSeconds = parseServerCooldownSeconds(payload, response.headers);
        return {
          outcome: 'ERROR',
          code: 'TOO_MANY_ATTEMPTS',
          cooldownSeconds,
          message: 'Too many registration attempts. Please wait a moment and try again.',
        };
      }

      return {
        outcome: 'ERROR',
        code: 'VALIDATION_ERROR',
        message: 'Could not create your account. Please check your details and try again.',
      };
    }

    const dataObj = payload?.data as Record<string, unknown> | undefined;
    const userObj = (dataObj?.user ?? payload?.user) as Record<string, unknown> | undefined;
    const userId =
      (typeof payload?.user_id === 'string' && payload.user_id) ||
      (typeof payload?.userId === 'string' && payload.userId) ||
      (typeof payload?.id === 'string' && payload.id) ||
      (typeof userObj?.id === 'string' && userObj.id) ||
      (typeof dataObj?.user_id === 'string' && dataObj.user_id) ||
      (typeof dataObj?.id === 'string' && dataObj.id) ||
      null;

    const regToken =
      (typeof payload?.registration_token === 'string' && payload.registration_token) ||
      (typeof dataObj?.registration_token === 'string' && dataObj.registration_token) ||
      null;
    const companyId =
      (typeof payload?.company_id === 'string' && payload.company_id) ||
      (typeof dataObj?.company_id === 'string' && dataObj.company_id) ||
      null;
    const devOtp =
      typeof payload?.dev_verification_code === 'string' ? payload.dev_verification_code : null;

    if (typeof window !== 'undefined') {
      if (regToken) window.sessionStorage.setItem('smartgen_registration_token', regToken);
      if (companyId) window.sessionStorage.setItem('smartgen_company_id', companyId);
      if (devOtp) window.sessionStorage.setItem('smartgen_dev_otp', devOtp);
      else window.sessionStorage.removeItem('smartgen_dev_otp');
    }

    return {
      outcome: 'CREATED',
      email,
      userId,
      requiresEmailVerification: true,
      resendCooldownSeconds: parseServerCooldownSeconds(payload, response.headers),
    };
  } catch {
    return {
      outcome: 'ERROR',
      code: 'NETWORK_ERROR',
      message:
        'Unable to create your account right now. Please check your connection and try again.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function resendVerificationEmail(
  input: string | { userId?: string | null; email: string },
  deps: RegisterServiceDeps = {},
): Promise<ResendVerificationResult> {
  const email = (typeof input === 'string' ? input : input.email).trim().toLowerCase();
  const userId = typeof input === 'string' ? undefined : (input.userId ?? undefined);

  if (!email) {
    return { ok: false, code: 'ERROR', cooldownSeconds: null, message: 'Missing email address.' };
  }

  // Demo mode: simulate resend verification email without backend
  if (
    DEMO_AUTH_ENABLED &&
    !deps.getSupabaseClient &&
    !deps.hasSupabaseConfig &&
    deps.apiBaseUrl === undefined
  ) {
    return {
      ok: true,
      cooldownSeconds: 45,
      message: 'Verification email sent (demo mode).',
    };
  }

  const hasSupabase = deps.hasSupabaseConfig ?? isSupabaseConfigured;
  const getClient = deps.getSupabaseClient ?? (() => getSupabaseBrowserClient('session'));
  const fetchImpl = deps.fetchImpl ?? fetch;
  const apiBaseUrl = getApiBaseUrl(deps.apiBaseUrl);

  if (hasSupabase() && !apiBaseUrl) {
    const supabase = getClient();
    if (!supabase) {
      return {
        ok: false,
        code: 'CONFIG_ERROR',
        cooldownSeconds: null,
        message: 'Verification service is not configured.',
      };
    }
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
      });
      if (error) {
        if (error.status === 429) {
          return {
            ok: false,
            code: 'TOO_MANY_ATTEMPTS',
            cooldownSeconds: null,
            message: 'Too many resend attempts. Please wait before trying again.',
          };
        }
        return {
          ok: false,
          code: 'ERROR',
          cooldownSeconds: null,
          message:
            'Could not resend verification email right now. Please wait a moment and try again.',
        };
      }
      return { ok: true, cooldownSeconds: null, message: 'Verification email sent.' };
    } catch {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        cooldownSeconds: null,
        message: 'Unable to resend verification email. Check your connection.',
      };
    }
  }

  if (!apiBaseUrl) {
    return {
      ok: false,
      code: 'CONFIG_ERROR',
      cooldownSeconds: null,
      message: 'Verification service is not configured.',
    };
  }

  try {
    const res = await fetchImpl(`${apiBaseUrl.replace(/\/+$/, '')}/v1/auth/resend-verification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        email,
        ...(userId ? { user_id: userId } : {}),
      }),
    });
    const payload = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const cooldownSeconds = parseServerCooldownSeconds(payload, res.headers);

    if (res.status === 429 || String(payload?.code ?? '').toUpperCase() === 'TOO_MANY_ATTEMPTS') {
      return {
        ok: false,
        code: 'TOO_MANY_ATTEMPTS',
        cooldownSeconds,
        message: 'Too many attempts. Please wait before requesting another code.',
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        code: 'ERROR',
        cooldownSeconds,
        message: 'Could not resend verification email right now.',
      };
    }

    return { ok: true, cooldownSeconds, message: 'Verification email sent.' };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      cooldownSeconds: null,
      message: 'Unable to resend verification email. Check your connection.',
    };
  }
}

/**
 * Verifies an email OTP/code via POST body only (never via URL params).
 * Maps BE-05 contract responses: 422 CODE_INVALID (with attempts_left),
 * 410 CODE_EXPIRED, and 429 TOO_MANY_ATTEMPTS (with server cooldown).
 */
export async function verifyEmailCode(
  input: { userId?: string | null; email: string; code: string },
  deps: RegisterServiceDeps = {},
): Promise<VerifyEmailCodeResult> {
  const email = input.email.trim().toLowerCase();
  const code = input.code.trim();

  // Demo mode: accept verification code without backend
  if (
    DEMO_AUTH_ENABLED &&
    !deps.getSupabaseClient &&
    !deps.hasSupabaseConfig &&
    deps.apiBaseUrl === undefined
  ) {
    return {
      ok: true,
      registrationToken: 'demo-registration-token',
      message: 'Email verified (demo mode).',
    };
  }

  const fetchImpl = deps.fetchImpl ?? fetch;
  const apiBaseUrl = getApiBaseUrl(deps.apiBaseUrl);

  if (!apiBaseUrl) {
    const hasSupabase = deps.hasSupabaseConfig ?? isSupabaseConfigured;
    const getClient = deps.getSupabaseClient ?? (() => getSupabaseBrowserClient('session'));
    if (hasSupabase()) {
      const supabase = getClient();
      if (supabase) {
        try {
          const { data, error } = await supabase.auth.verifyOtp({
            email,
            token: code,
            type: 'signup',
          });
          if (error) {
            const msg = (error.message ?? '').toLowerCase();
            if (error.status === 429) {
              return {
                ok: false,
                code: 'TOO_MANY_ATTEMPTS',
                message: 'Too many verification attempts. Please wait and try again.',
              };
            }
            if (msg.includes('expired')) {
              return {
                ok: false,
                code: 'CODE_EXPIRED',
                message: 'Verification code has expired. Please request a new code.',
              };
            }
            return {
              ok: false,
              code: 'CODE_INVALID',
              message: 'Invalid verification code.',
            };
          }
          return {
            ok: true,
            registrationToken: data.session?.access_token ?? null,
            message: 'Email verified.',
          };
        } catch {
          return {
            ok: false,
            code: 'NETWORK_ERROR',
            message: 'Unable to verify code right now. Check your connection.',
          };
        }
      }
    }

    return {
      ok: false,
      code: 'CONFIG_ERROR',
      message: 'Verification service is not configured.',
    };
  }

  try {
    const res = await fetchImpl(`${apiBaseUrl.replace(/\/+$/, '')}/v1/auth/verify-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        ...(input.userId ? { user_id: input.userId } : {}),
        email,
        code,
      }),
    });
    const payload = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const errCode = String(payload?.code ?? '').toUpperCase();

    if (!res.ok) {
      if (res.status === 422 || errCode === 'CODE_INVALID') {
        const rawAttempts =
          payload?.attempts_left ??
          payload?.attemptsLeft ??
          (payload?.data as Record<string, unknown> | undefined)?.attempts_left;
        const attemptsLeft =
          typeof rawAttempts === 'number' && Number.isFinite(rawAttempts) ? rawAttempts : null;
        return {
          ok: false,
          code: 'CODE_INVALID',
          attemptsLeft,
          message:
            attemptsLeft !== null
              ? `Invalid code. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} remaining.`
              : 'Invalid verification code.',
        };
      }

      if (res.status === 410 || errCode === 'CODE_EXPIRED') {
        return {
          ok: false,
          code: 'CODE_EXPIRED',
          message: 'Verification code has expired. Please request a new code.',
        };
      }

      if (res.status === 429 || errCode === 'TOO_MANY_ATTEMPTS') {
        return {
          ok: false,
          code: 'TOO_MANY_ATTEMPTS',
          cooldownSeconds: parseServerCooldownSeconds(payload, res.headers),
          message: 'Too many verification attempts. Please wait and try again.',
        };
      }

      return {
        ok: false,
        code: 'CODE_INVALID',
        message: 'Could not verify code. Please try again.',
      };
    }

    const dataObj = payload?.data as Record<string, unknown> | undefined;
    const registrationToken =
      (typeof payload?.registration_token === 'string' && payload.registration_token) ||
      (typeof payload?.registrationToken === 'string' && payload.registrationToken) ||
      (typeof dataObj?.registration_token === 'string' && dataObj.registration_token) ||
      (typeof dataObj?.registrationToken === 'string' && dataObj.registrationToken) ||
      null;

    const companyId =
      (typeof payload?.company_id === 'string' && payload.company_id) ||
      (typeof dataObj?.company_id === 'string' && dataObj.company_id) ||
      null;

    if (typeof window !== 'undefined') {
      if (registrationToken) {
        window.sessionStorage.setItem('smartgen_registration_token', registrationToken);
      }
      if (companyId) {
        window.sessionStorage.setItem('smartgen_company_id', companyId);
      }
      window.sessionStorage.removeItem('smartgen_dev_otp');
    }

    return {
      ok: true,
      registrationToken,
      message: 'Email verified.',
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Unable to verify code right now. Check your connection.',
    };
  }
}
