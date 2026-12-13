import { z } from 'zod';

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required'),
  rememberMe: z.boolean(),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

export interface SignInFieldErrors {
  email?: string;
  password?: string;
}

export function validateSignInForm(values: SignInFormValues): {
  success: boolean;
  data?: SignInFormValues;
  fieldErrors: SignInFieldErrors;
} {
  const parsed = signInSchema.safeParse(values);
  if (parsed.success) {
    return {
      success: true,
      data: parsed.data,
      fieldErrors: {},
    };
  }

  const fieldErrors: SignInFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (field === 'email' && !fieldErrors.email) {
      fieldErrors.email = issue.message;
    } else if (field === 'password' && !fieldErrors.password) {
      fieldErrors.password = issue.message;
    }
  }

  return {
    success: false,
    fieldErrors,
  };
}

export function validateSignInField(
  field: keyof SignInFieldErrors,
  value: string,
): string | undefined {
  const result = signInSchema.shape[field].safeParse(value);
  if (result.success) return undefined;
  return result.error.issues[0]?.message;
}
