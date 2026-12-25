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
 */
export function extractAndStripSensitiveParams(rawSearch: string): {
  extractedCode: string;
  hasSensitiveParams: boolean;
  sanitizedQuery: string;
} {
  const params = new URLSearchParams(rawSearch);
  let extractedCode = '';
  let hasSensitiveParams = false;

  for (const key of SENSITIVE_REGISTRATION_URL_PARAMS) {
    const val = params.get(key);
    if (val !== null) {
      hasSensitiveParams = true;
      if (!extractedCode && val.trim()) {
        extractedCode = val.trim();
      }
      params.delete(key);
    }
  }

  return {
    extractedCode,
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
 */
export function resolveWizardStep(input: {
  requestedStep: RegistrationStepNumber;
  role: RegisterRoleId | null;
  inviteCode: string;
}): RegistrationStepNumber {
  if (input.requestedStep === 1) return 1;

  if (input.requestedStep === 2) {
    const roleValid = validateRoleStep({
      role: input.role,
      inviteCode: input.inviteCode,
    }).success;
    return roleValid ? 2 : 1;
  }

  return input.requestedStep;
}
