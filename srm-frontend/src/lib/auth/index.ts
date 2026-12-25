export { signInSchema, validateSignInForm, validateSignInField } from './signInSchema';
export type { SignInFormValues, SignInFieldErrors } from './signInSchema';
export {
  authenticateUser,
  clearAuthCookiesAndStorage,
  REMEMBERED_EMAIL_KEY,
  REMEMBER_ME_PREF_KEY,
  PENDING_APPROVAL_KEY,
  SELECTED_BRANCH_KEY,
  AUTH_TOKEN_KEY,
} from './signInService';
export type { SignInCredentials, SignInResult, PendingUserSummary } from './signInService';
export {
  getRoleHomePath,
  normalizeRole,
  normalizeApprovalState,
  resolveBranchIdentifier,
  resolveDepartmentSlug,
} from './roleRedirect';
export type { NormalizedRole, AccountApprovalState, AuthRoutingProfile } from './roleRedirect';
export {
  REGISTER_ROLES,
  REGISTER_COUNTRY_CODES,
  evaluatePasswordRules,
  cleanPhoneDigits,
  isValidPhoneForCode,
  formatE164Phone,
  registerRoleSchema,
  validateRoleStep,
  registerAccountSchema,
  validateAccountStep,
  validateAccountField,
} from './registerSchema';
export type {
  RegisterRoleId,
  RoleOptionMeta,
  PasswordRuleEvaluation,
  AccountFormValues,
  AccountFieldErrors,
} from './registerSchema';
export {
  createAccount,
  resendVerificationEmail,
  verifyEmailCode,
  generateIdempotencyKey,
} from './registerService';
export type {
  CreateAccountInput,
  CreateAccountResult,
  ResendVerificationResult,
  VerifyEmailCodeResult,
  RegisterServiceDeps,
} from './registerService';
export {
  SENSITIVE_REGISTRATION_URL_PARAMS,
  parseWizardStepParam,
  extractAndStripSensitiveParams,
  buildStepQuery,
  resolveWizardStep,
} from './registerWizardState';
export type { RegistrationStepNumber } from './registerWizardState';
export {
  getCompanyInitials,
  searchCompanies,
  fetchCompanyBranches,
} from './registerCompanyService';
export type {
  CompanySummary,
  BranchSummary,
  CompanySearchResult,
  BranchListResult,
  RegisterCompanyServiceDeps,
} from './registerCompanyService';
export {
  RESEND_COOLDOWN_SECONDS,
  RESET_LINK_EXPIRY_MINUTES,
  PASSWORD_RECOVERY_STORAGE_KEY,
  forgotPasswordSchema,
  createInitialRecoveryState,
  passwordRecoveryReducer,
  validateForgotPasswordEmail,
  normalizeRecoveryEmail,
  maskEmail,
  formatCountdown,
  computeRemainingSeconds,
  readPersistedRecoveryState,
  writePersistedRecoveryState,
  clearPersistedRecoveryState,
  getAdminSupportMailto,
  classifyPasswordResetError,
} from './passwordRecovery';
export type {
  ForgotPasswordFormValues,
  RecoveryStep,
  RecoveryStatus,
  PasswordRecoveryState,
  PersistedRecoveryState,
  PasswordRecoveryAction,
  PasswordResetApiError,
  ClassifiedResetResponse,
} from './passwordRecovery';
