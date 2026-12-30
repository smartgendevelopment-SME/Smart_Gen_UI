import { validateRoleStep, type RegisterRoleId } from './registerSchema';

export const SENSITIVE_REGISTRATION_URL_PARAMS = [
  'invite',
  'inviteCode',
  'code',
  'token',
] as const;

export type RegistrationStepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export function parseWizardStepParam(rawStep: string | null): RegistrationStepNumber {
  if (rawStep === '2') return 2;
  if (rawStep === '3') return 3;
  if (rawStep === '4') return 4;
  if (rawStep === '5') return 5;
  if (rawStep === '6') return 6;
  if (rawStep === '7') return 7;
  return 1;
}

/**
 * Extracts invite/code/token query parameters once and returns a sanitized
 * query string with all sensitive parameters removed so they never remain
 * in browser history, logs, or referrers.
 *
 * Separates `invite`/`inviteCode` (Admin role invitation) from `code`/`token`
 * (email verification link-return code) so they are never mixed up.
 */
export function extractAndStripSensitiveParams(rawSearch: string): {
  extractedCode: string;
  extractedInviteCode: string;
  extractedVerifyCode: string;
  hasSensitiveParams: boolean;
  sanitizedQuery: string;
} {
  const params = new URLSearchParams(rawSearch);
  let extractedInviteCode = '';
  let extractedVerifyCode = '';
  let hasSensitiveParams = false;

  for (const key of SENSITIVE_REGISTRATION_URL_PARAMS) {
    const val = params.get(key);
    if (val !== null) {
      hasSensitiveParams = true;
      const trimmed = val.trim();
      if (trimmed) {
        if (key === 'invite' || key === 'inviteCode') {
          if (!extractedInviteCode) extractedInviteCode = trimmed;
        } else if (!extractedVerifyCode) {
          extractedVerifyCode = trimmed;
        }
      }
      params.delete(key);
    }
  }

  return {
    extractedCode: extractedInviteCode || extractedVerifyCode,
    extractedInviteCode,
    extractedVerifyCode,
    hasSensitiveParams,
    sanitizedQuery: params.toString(),
  };
}

/**
 * Builds a clean step URL without ever preserving sensitive tokens/codes in query params.
 */
export function buildStepQuery(
  rawSearch: string,
  targetStep: RegistrationStepNumber,
): string {
  const { sanitizedQuery } = extractAndStripSensitiveParams(rawSearch);
  const params = new URLSearchParams(sanitizedQuery);
  params.set('step', String(targetStep));
  return params.toString();
}

/**
 * Resolves the effective wizard step:
 * - Step 2 requires a valid Step 1 role (and invite code when Admin is chosen).
 * - Step 3 stays on Step 3 even without `user_id` so StepVerify can render a
 *   friendly session-recovery UI instead of failing silently.
 * - Steps 4–6 require a valid role and `emailVerified === true`; unverified users
 *   are redirected back to Step 3 (or Step 1 if no role is chosen yet).
 * - Step 7 (Submitted) is always allowed so confirmation can render cleanly.
 */
export function resolveWizardStep(input: {
  requestedStep: RegistrationStepNumber;
  role: RegisterRoleId | null;
  inviteCode: string;
  emailVerified?: boolean;
}): RegistrationStepNumber {
  if (input.requestedStep === 1 || input.requestedStep === 7) {
    return input.requestedStep;
  }

  const roleValid = validateRoleStep({
    role: input.role,
    inviteCode: input.inviteCode,
  }).success;

  if (input.requestedStep === 2) {
    return roleValid ? 2 : 1;
  }

  if (input.requestedStep === 3) {
    return 3;
  }

  if (!roleValid) return 1;
  return input.emailVerified ? input.requestedStep : 3;
}