import { z } from "zod";

export const RESEND_COOLDOWN_SECONDS = 45;
export const RESET_LINK_EXPIRY_MINUTES = 30;
export const PASSWORD_RECOVERY_STORAGE_KEY = "smartgen_password_recovery_state";

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Please enter a valid email address"),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export type RecoveryStep = "form" | "sent";
export type RecoveryStatus = "idle" | "submitting" | "rate_limited" | "error";

export interface PasswordRecoveryState {
  step: RecoveryStep;
  email: string;
  status: RecoveryStatus;
  errorMessage: string | null;
  cooldownEndsAt: number | null;
  requestCount: number;
}

export interface PersistedRecoveryState {
  step: RecoveryStep;
  email: string;
  cooldownEndsAt: number | null;
  updatedAt: number;
}

export type PasswordRecoveryAction =
  | { type: "SET_EMAIL"; email: string }
  | { type: "SUBMIT_START" }
  | { type: "SUBMIT_SUCCESS"; email: string; cooldownEndsAt: number }
  | { type: "SUBMIT_RATE_LIMITED"; message: string; cooldownEndsAt: number }
  | { type: "SUBMIT_ERROR"; message: string }
  | { type: "CHANGE_EMAIL" }
  | { type: "CLEAR_ERROR" }
  | { type: "HYDRATE"; payload: Partial<PersistedRecoveryState> };

export function createInitialRecoveryState(): PasswordRecoveryState {
  return {
    step: "form",
    email: "",
    status: "idle",
    errorMessage: null,
    cooldownEndsAt: null,
    requestCount: 0,
  };
}

export function passwordRecoveryReducer(
  state: PasswordRecoveryState,
  action: PasswordRecoveryAction,
): PasswordRecoveryState {
  switch (action.type) {
    case "SET_EMAIL":
      return {
        ...state,
        email: action.email,
        errorMessage: null,
        status: state.status === "error" ? "idle" : state.status,
      };
    case "SUBMIT_START":
      return {
        ...state,
        status: "submitting",
        errorMessage: null,
      };
    case "SUBMIT_SUCCESS":
      return {
        ...state,
        step: "sent",
        email: action.email,
        status: "idle",
        errorMessage: null,
        cooldownEndsAt: action.cooldownEndsAt,
        requestCount: state.requestCount + 1,
      };
    case "SUBMIT_RATE_LIMITED":
      return {
        ...state,
        status: "rate_limited",
        errorMessage: action.message,
        cooldownEndsAt: action.cooldownEndsAt,
      };
    case "SUBMIT_ERROR":
      return {
        ...state,
        status: "error",
        errorMessage: action.message,
      };
    case "CHANGE_EMAIL":
      return {
        ...state,
        step: "form",
        status: "idle",
        errorMessage: null,
        // Intentionally keeps `email` and `cooldownEndsAt` so the user can edit
        // their email without resetting an active rate-limit cooldown.
      };
    case "CLEAR_ERROR":
      return {
        ...state,
        errorMessage: null,
        status: state.status === "error" ? "idle" : state.status,
      };
    case "HYDRATE":
      return {
        ...state,
        step: action.payload.step ?? state.step,
        email: action.payload.email ?? state.email,
        cooldownEndsAt:
          typeof action.payload.cooldownEndsAt === "number"
            ? action.payload.cooldownEndsAt
            : state.cooldownEndsAt,
      };
    default:
      return state;
  }
}

export function isPhoneInput(raw: string): boolean {
  const value = raw.trim();
  if (!value || value.includes("@")) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15 && /^[+\d\s\-()]+$/.test(value);
}

export function validateForgotPasswordEmail(input: string): string | undefined {
  const trimmed = input.trim();
  if (!trimmed) return "Mobile number or email address is required";
  if (isPhoneInput(trimmed)) return undefined;
  const result = forgotPasswordSchema.shape.email.safeParse(trimmed);
  if (result.success) return undefined;
  return "Please enter a valid mobile number (e.g. 0771234567) or email address";
}

export function normalizeRecoveryEmail(input: string): string {
  const trimmed = input.trim();
  if (isPhoneInput(trimmed)) return trimmed.replace(/\s+/g, "");
  return trimmed.toLowerCase();
}

/**
 * Masks an email address or mobile number for display on the confirmation screen
 * (e.g. "alex.perera@smartgen.lk" -> "al***@smartgen.lk", "0752570435" -> "+94 *** **0435").
 */
export function maskEmail(rawValue: string): string {
  const value = rawValue.trim();
  if (isPhoneInput(value)) {
    const digits = value.replace(/\D/g, "");
    const tail = digits.slice(-4);
    return `+94 *** **${tail}`;
  }
  const atIndex = value.indexOf("@");
  if (atIndex <= 0 || atIndex === value.length - 1) {
    return value;
  }

  const local = value.slice(0, atIndex);
  const domain = value.slice(atIndex + 1);

  if (local.length <= 2) {
    return `${local[0]}***@${domain}`;
  }

  return `${local.slice(0, 2)}***@${domain}`;
}

/**
 * Formats seconds as M:SS (e.g. 45 -> "0:45", 5 -> "0:05", 75 -> "1:15").
 */
export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function computeRemainingSeconds(
  cooldownEndsAt: number | null,
  now: number = Date.now(),
): number {
  if (!cooldownEndsAt || !Number.isFinite(cooldownEndsAt)) return 0;
  return Math.max(0, Math.ceil((cooldownEndsAt - now) / 1000));
}

export function readPersistedRecoveryState(): PersistedRecoveryState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PASSWORD_RECOVERY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedRecoveryState>;
    if (!parsed || typeof parsed !== "object") return null;

    const cooldownEndsAt =
      typeof parsed.cooldownEndsAt === "number" &&
      Number.isFinite(parsed.cooldownEndsAt)
        ? parsed.cooldownEndsAt
        : null;
    const email = typeof parsed.email === "string" ? parsed.email : "";
    const step: RecoveryStep =
      parsed.step === "sent" && email ? "sent" : "form";

    // If cooldown has expired and we weren't viewing a sent email, clear stale data
    if (step === "form" && (!cooldownEndsAt || cooldownEndsAt <= Date.now())) {
      window.localStorage.removeItem(PASSWORD_RECOVERY_STORAGE_KEY);
      return null;
    }

    return {
      step,
      email,
      cooldownEndsAt,
      updatedAt:
        typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function writePersistedRecoveryState(state: {
  step: RecoveryStep;
  email: string;
  cooldownEndsAt: number | null;
}): void {
  if (typeof window === "undefined") return;
  try {
    const payload: PersistedRecoveryState = {
      step: state.step,
      email: state.email,
      cooldownEndsAt: state.cooldownEndsAt,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(
      PASSWORD_RECOVERY_STORAGE_KEY,
      JSON.stringify(payload),
    );
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function clearPersistedRecoveryState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PASSWORD_RECOVERY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getAdminSupportMailto(): string {
  const email =
    typeof process !== "undefined"
      ? process.env?.NEXT_PUBLIC_ADMIN_SUPPORT_EMAIL?.trim() ?? ""
      : "";
  return `mailto:${email}?subject=${encodeURIComponent("Password Reset Assistance")}`;
}

export interface PasswordResetApiError {
  status?: number | string;
  data?: {
    message?: string;
    retryAfter?: number;
    retryAfterSeconds?: number;
  };
  message?: string;
}

export interface ClassifiedResetResponse {
  kind: "sent" | "rate_limited" | "error";
  message: string;
  retryAfterSeconds: number;
}

/**
 * Classifies a password-reset API outcome while preventing account enumeration.
 * Any "not found" / 404 / unknown-email error is intentionally treated as `sent`
 * so existing and unknown emails always show the exact same confirmation screen.
 */
export function classifyPasswordResetError(
  error: PasswordResetApiError | unknown,
): ClassifiedResetResponse {
  const err = (error ?? {}) as PasswordResetApiError;
  const numericStatus = typeof err.status === "number" ? err.status : undefined;
  const rawMessage = (err.data?.message ?? err.message ?? "").toLowerCase();

  if (
    numericStatus === 429 ||
    rawMessage.includes("rate limit") ||
    rawMessage.includes("too many")
  ) {
    const retryAfter =
      typeof err.data?.retryAfterSeconds === "number" &&
      err.data.retryAfterSeconds > 0
        ? err.data.retryAfterSeconds
        : typeof err.data?.retryAfter === "number" && err.data.retryAfter > 0
          ? err.data.retryAfter
          : RESEND_COOLDOWN_SECONDS;

    return {
      kind: "rate_limited",
      message: `Too many requests. Please wait ${formatCountdown(retryAfter)} before trying again.`,
      retryAfterSeconds: retryAfter,
    };
  }

  // Explicit account-not-found feedback requested for email/mobile lookup.
  if (
    numericStatus === 404 ||
    rawMessage.includes("not found") ||
    rawMessage.includes("no user") ||
    rawMessage.includes("no account") ||
    rawMessage.includes("does not exist") ||
    rawMessage.includes("unknown email")
  ) {
    return {
      kind: "error",
      message:
        err.data?.message ||
        "No account found with that email or mobile number.",
      retryAfterSeconds: 0,
    };
  }

  // Network / unreachable backend error (e.g. RTK Query FETCH_ERROR)
  if (
    err.status === "FETCH_ERROR" ||
    rawMessage.includes("failed to fetch") ||
    rawMessage.includes("network error")
  ) {
    return {
      kind: "error",
      message:
        "Cannot reach the authentication server. Make sure the backend API is running or Supabase environment variables are configured.",
      retryAfterSeconds: 0,
    };
  }

  // Surface specific non-enumeration error details (e.g. redirect URL, SMTP, config)
  const displayMessage = (err.data?.message ?? err.message ?? "").trim();
  if (displayMessage) {
    return {
      kind: "error",
      message: displayMessage,
      retryAfterSeconds: 0,
    };
  }

  return {
    kind: "error",
    message:
      "We could not process your request right now. Please try again in a moment.",
    retryAfterSeconds: 0,
  };
}
