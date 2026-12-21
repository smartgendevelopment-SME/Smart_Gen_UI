import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { formatE164Phone, type RegisterRoleId } from '@/lib/auth/registerSchema';

export interface CreateAccountInput {
  role: RegisterRoleId;
  inviteCode?: string;
  fullName: string;
  email: string;
  phoneCode: string;
  phone: string;
  password: string;
}

export type CreateAccountResult =
  | {
      outcome: 'CREATED';
      email: string;
      userId: string | null;
      requiresEmailVerification: boolean;
    }
  | {
      outcome: 'EMAIL_EXISTS';
      message: string;
    }
  | {
      outcome: 'ERROR';
      code: 'VALIDATION_ERROR' | 'INVITE_REQUIRED' | 'RATE_LIMITED' | 'CONFIG_ERROR' | 'NETWORK_ERROR';
      message: string;
    };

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

function isDuplicateEmailError(err: { message?: string; code?: string; status?: number }): boolean {
  const code = (err.code ?? '').toLowerCase();
  const msg = (err.message ?? '').toLowerCase();
  return (
    err.status === 409 ||
    err.status === 422 && (msg.includes('already') || code.includes('exists')) ||
    code.includes('user_already_exists') ||
    code.includes('email_exists') ||
    msg.includes('already registered') ||
    msg.includes('already exists') ||
    msg.includes('email address is already')
  );
}

/**
 * Registers an unverified user account for Step 2 (FE-07 / BE-05).
 * Uses Supabase Auth `signUp` when configured, with optional non-password
 * backend sync, or falls back to `POST /v1/auth/register`.
 * Never logs passwords or sends credentials in URL parameters.
 */
export async function createAccount(
  input: CreateAccountInput,
  deps: RegisterServiceDeps = {},
): Promise<CreateAccountResult> {
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();
  const formattedPhone = formatE164Phone(input.phoneCode, input.phone);
  const inviteCode = input.inviteCode?.trim() || undefined;

  if (input.role === 'ADMIN' && !inviteCode) {
    return {
      outcome: 'ERROR',
      code: 'INVITE_REQUIRED',
      message: 'Admin accounts need an invitation',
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
            code: 'RATE_LIMITED',
            message: 'Too many registration attempts. Please wait a moment and try again.',
          };
        }

        if (msg.includes('invite') || code.includes('invite')) {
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
            message: 'Unable to create your account right now. Please check your connection and try again.',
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

      // Optional non-password profile sync with BE-05 API if configured
      if (apiBaseUrl && data.user?.id) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1500);
        try {
          await fetchImpl(`${apiBaseUrl.replace(/\/+$/, '')}/v1/auth/register-profile`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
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
          });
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
      };
    } catch {
      return {
        outcome: 'ERROR',
        code: 'NETWORK_ERROR',
        message: 'Unable to create your account right now. Please check your connection and try again.',
      };
    }
  }

  // Fallback to backend REST API when Supabase env vars are unset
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

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errCode = String(payload?.code ?? '');
      const errMsg = String(payload?.message ?? '');

      if (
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

      if (response.status === 429) {
        return {
          outcome: 'ERROR',
          code: 'RATE_LIMITED',
          message: 'Too many registration attempts. Please wait a moment and try again.',
        };
      }

      if (errMsg.toLowerCase().includes('invite')) {
        return {
          outcome: 'ERROR',
          code: 'INVITE_REQUIRED',
          message: 'Admin accounts need an invitation',
        };
      }

      return {
        outcome: 'ERROR',
        code: 'VALIDATION_ERROR',
        message: 'Could not create your account. Please check your details and try again.',
      };
    }

    return {
      outcome: 'CREATED',
      email,
      userId: payload?.data?.user?.id ?? payload?.user?.id ?? payload?.data?.id ?? null,
      requiresEmailVerification: true,
    };
  } catch {
    return {
      outcome: 'ERROR',
      code: 'NETWORK_ERROR',
      message: 'Unable to create your account right now. Please check your connection and try again.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function resendVerificationEmail(
  email: string,
  deps: RegisterServiceDeps = {},
): Promise<{ ok: boolean; message: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    return { ok: false, message: 'Missing email address.' };
  }

  const hasSupabase = deps.hasSupabaseConfig ?? isSupabaseConfigured;
  const getClient = deps.getSupabaseClient ?? (() => getSupabaseBrowserClient('session'));
  const fetchImpl = deps.fetchImpl ?? fetch;
  const apiBaseUrl = getApiBaseUrl(deps.apiBaseUrl);

  if (hasSupabase()) {
    const supabase = getClient();
    if (!supabase) {
      return { ok: false, message: 'Verification service is not configured.' };
    }
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: normalizedEmail,
      });
      if (error) {
        return {
          ok: false,
          message: 'Could not resend verification email right now. Please wait a moment and try again.',
        };
      }
      return { ok: true, message: 'Verification email sent.' };
    } catch {
      return { ok: false, message: 'Unable to resend verification email. Check your connection.' };
    }
  }

  if (!apiBaseUrl) {
    return { ok: false, message: 'Verification service is not configured.' };
  }

  try {
    const res = await fetchImpl(`${apiBaseUrl.replace(/\/+$/, '')}/v1/auth/resend-verification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail }),
    });
    if (!res.ok) {
      return { ok: false, message: 'Could not resend verification email right now.' };
    }
    return { ok: true, message: 'Verification email sent.' };
  } catch {
    return { ok: false, message: 'Unable to resend verification email. Check your connection.' };
  }
}
