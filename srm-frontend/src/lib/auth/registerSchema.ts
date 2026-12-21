import { z } from 'zod';

export type RegisterRoleId = 'FRONT_DESK' | 'TECHNICIAN' | 'STAFF' | 'ADMIN';

export interface RoleOptionMeta {
  id: RegisterRoleId;
  title: string;
  description: string;
  inviteRequired?: boolean;
}

export const REGISTER_ROLES: readonly RoleOptionMeta[] = [
  {
    id: 'FRONT_DESK',
    title: 'Front Desk',
    description:
      'Receive devices, create repair jobs, manage customers, issue invoices and take payments.',
  },
  {
    id: 'TECHNICIAN',
    title: 'Technician',
    description:
      'Work on assigned repair jobs, update job status, record parts used and add photos.',
  },
  {
    id: 'STAFF',
    title: 'Staff',
    description:
      'Manage stock: receive items, check stock levels, handle movements and branch transfers.',
  },
  {
    id: 'ADMIN',
    title: 'Admin',
    description:
      'Oversee branches, users, settings, reports and invoice approvals.',
    inviteRequired: true,
  },
] as const;

export const REGISTER_COUNTRY_CODES = [
  { code: '+94', label: 'Sri Lanka (+94)', placeholder: '07X XXX XXXX' },
  { code: '+1', label: 'USA / Canada (+1)', placeholder: '555 000 0000' },
  { code: '+44', label: 'UK (+44)', placeholder: '7700 900077' },
  { code: '+91', label: 'India (+91)', placeholder: '98765 43210' },
  { code: '+61', label: 'Australia (+61)', placeholder: '412 345 678' },
  { code: '+971', label: 'UAE (+971)', placeholder: '50 123 4567' },
  { code: '+65', label: 'Singapore (+65)', placeholder: '8123 4567' },
] as const;

export interface PasswordRuleEvaluation {
  minLength: boolean;
  hasLetter: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
  score: number;
  isValid: boolean;
}

/**
 * Shared password rules evaluator used by both Zod validation and the
 * PasswordStrength checklist UI (FE-04 / FE-07).
 */
export function evaluatePasswordRules(password: string): PasswordRuleEvaluation {
  const minLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(password);

  const score = [minLength, hasLetter, hasNumber, hasSymbol].filter(Boolean).length;

  return {
    minLength,
    hasLetter,
    hasNumber,
    hasSymbol,
    score,
    isValid: minLength && hasLetter && hasNumber && hasSymbol,
  };
}

export function cleanPhoneDigits(rawPhone: string): string {
  return rawPhone.replace(/[\s\-()]/g, '');
}

export function isValidPhoneForCode(phoneCode: string, rawPhone: string): boolean {
  const digits = cleanPhoneDigits(rawPhone);
  if (phoneCode === '+94') {
    // Sri Lankan mobile numbers: 07XXXXXXXX (10 digits) or 7XXXXXXXX (9 digits)
    return /^(?:0?7\d{8})$/.test(digits);
  }
  return /^\d{7,15}$/.test(digits);
}

export function formatE164Phone(phoneCode: string, rawPhone: string): string {
  const digits = cleanPhoneDigits(rawPhone);
  if (phoneCode === '+94') {
    const local = digits.startsWith('0') ? digits.slice(1) : digits;
    return `+94${local}`;
  }
  return `${phoneCode}${digits}`;
}

export const registerRoleSchema = z
  .object({
    role: z.enum(['FRONT_DESK', 'TECHNICIAN', 'STAFF', 'ADMIN'], {
      message: 'Please select a role to continue',
    }),
    inviteCode: z.string().trim().optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.role === 'ADMIN' && !data.inviteCode) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['inviteCode'],
        message: 'Admin accounts need an invitation',
      });
    } else if (data.role === 'ADMIN' && data.inviteCode.length < 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['inviteCode'],
        message: 'Enter a valid invitation code (at least 4 characters)',
      });
    }
  });

export function validateRoleStep(input: {
  role: RegisterRoleId | null;
  inviteCode?: string;
}): {
  success: boolean;
  roleError?: string;
  inviteError?: string;
} {
  if (!input.role) {
    return {
      success: false,
      roleError: 'Please choose a role to continue',
    };
  }

  const parsed = registerRoleSchema.safeParse({
    role: input.role,
    inviteCode: input.inviteCode ?? '',
  });

  if (parsed.success) {
    return { success: true };
  }

  const inviteIssue = parsed.error.issues.find((i) => i.path[0] === 'inviteCode');
  const roleIssue = parsed.error.issues.find((i) => i.path[0] === 'role');

  return {
    success: false,
    roleError: roleIssue?.message,
    inviteError: inviteIssue?.message,
  };
}

export interface AccountFormValues {
  fullName: string;
  email: string;
  phoneCode: string;
  phone: string;
  password: string;
  confirmPassword: string;
  agreeTerms: boolean;
}

export type AccountFieldErrors = Partial<Record<keyof AccountFormValues, string>>;

export const registerAccountSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, 'Full name is required')
      .min(2, 'Please enter your full name'),
    email: z
      .string()
      .trim()
      .min(1, 'Work email is required')
      .email('Please enter a valid email address'),
    phoneCode: z.string().trim().min(1, 'Country code is required'),
    phone: z.string().trim().min(1, 'Mobile number is required'),
    password: z
      .string()
      .min(1, 'Password is required')
      .superRefine((val, ctx) => {
        const rules = evaluatePasswordRules(val);
        if (!rules.minLength) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Password must be at least 8 characters',
          });
          return;
        }
        if (!rules.hasLetter) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Password must include at least one letter',
          });
          return;
        }
        if (!rules.hasNumber || !rules.hasSymbol) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Password must include at least one number and one symbol',
          });
        }
      }),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    agreeTerms: z.boolean().refine((val) => val === true, {
      message: 'You must agree to the Terms of Service and Privacy Policy',
    }),
  })
  .superRefine((data, ctx) => {
    if (data.phone && !isValidPhoneForCode(data.phoneCode, data.phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['phone'],
        message:
          data.phoneCode === '+94'
            ? 'Enter a valid Sri Lankan mobile number (e.g. 077 123 4567)'
            : 'Enter a valid mobile number (7–15 digits)',
      });
    }
    if (data.confirmPassword && data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }
  });

export function validateAccountStep(values: AccountFormValues): {
  success: boolean;
  data?: AccountFormValues;
  fieldErrors: AccountFieldErrors;
} {
  const parsed = registerAccountSchema.safeParse(values);
  if (parsed.success) {
    return {
      success: true,
      data: parsed.data,
      fieldErrors: {},
    };
  }

  const fieldErrors: AccountFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0] as keyof AccountFormValues | undefined;
    if (key && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }

  return {
    success: false,
    fieldErrors,
  };
}

export function validateAccountField(
  field: keyof AccountFormValues,
  values: AccountFormValues,
): string | undefined {
  const res = validateAccountStep(values);
  return res.fieldErrors[field];
}
