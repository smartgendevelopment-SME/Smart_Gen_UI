'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AccountFormValues, RegisterRoleId } from '@/lib/auth/registerSchema';
import type { BranchSummary, CompanySummary } from '@/lib/auth/registerCompanyService';

export const REGISTER_DRAFT_STORAGE_KEY = 'smartgen_register_draft';
export const DEFAULT_VERIFY_RESEND_COOLDOWN_SECONDS = 45;

export interface RegisterDraftState {
  // Persisted in sessionStorage (never includes passwords or tokens)
  role: RegisterRoleId | null;
  inviteCode: string;
  inviteFromUrl: boolean;
  fullName: string;
  email: string;
  phoneCode: string;
  phone: string;
  agreeTerms: boolean;
  accountCreated: boolean;
  createdEmail: string | null;
  createdUserId: string | null;
  emailVerified: boolean;
  resendAvailableAt: number | null;
  selectedCompany: CompanySummary | null;
  selectedBranches: BranchSummary[];
  primaryBranchId: string | null;

  // In-memory only (excluded from sessionStorage persistence)
  password: string;
  confirmPassword: string;
  registrationToken: string | null;
  pendingVerifyCode: string | null;

  // Actions
  setRole: (role: RegisterRoleId) => void;
  setInviteCode: (code: string) => void;
  syncInviteFromUrl: (code: string) => void;
  setPendingVerifyCode: (code: string | null) => void;
  setAccountField: <K extends keyof AccountFormValues>(
    field: K,
    value: AccountFormValues[K],
  ) => void;
  markAccountCreated: (payload: {
    email: string;
    userId: string | null;
    cooldownSeconds?: number | null;
  }) => void;
  markEmailVerified: (registrationToken?: string | null) => void;
  setResendCooldown: (cooldownSeconds: number | null) => void;
  setRegistrationToken: (token: string | null) => void;
  setSelectedCompany: (company: CompanySummary | null) => void;
  toggleBranchSelection: (branch: BranchSummary) => void;
  setPrimaryBranch: (branchId: string) => void;
  resetDraft: () => void;
}

const initialPersistedState = {
  role: null as RegisterRoleId | null,
  inviteCode: '',
  inviteFromUrl: false,
  fullName: '',
  email: '',
  phoneCode: '+94',
  phone: '',
  agreeTerms: false,
  accountCreated: false,
  createdEmail: null as string | null,
  createdUserId: null as string | null,
  emailVerified: false,
  resendAvailableAt: null as number | null,
  selectedCompany: null as CompanySummary | null,
  selectedBranches: [] as BranchSummary[],
  primaryBranchId: null as string | null,
};

const noopStorage: Storage = {
  length: 0,
  clear: () => {},
  getItem: () => null,
  key: () => null,
  removeItem: () => {},
  setItem: () => {},
};

export const useRegisterStore = create<RegisterDraftState>()(
  persist(
    (set) => ({
      ...initialPersistedState,
      password: '',
      confirmPassword: '',
      registrationToken: null,
      pendingVerifyCode: null,

      setRole: (role) =>
        set((state) => {
          if (state.role !== role && state.accountCreated) {
            return {
              role,
              accountCreated: false,
              createdEmail: null,
              createdUserId: null,
              emailVerified: false,
              resendAvailableAt: null,
              registrationToken: null,
              pendingVerifyCode: null,
            };
          }
          return { role };
        }),

      setInviteCode: (inviteCode) => set({ inviteCode }),

      syncInviteFromUrl: (code) => {
        const trimmed = code.trim();
        if (!trimmed) return;
        set({ inviteCode: trimmed, inviteFromUrl: true });
      },

      setPendingVerifyCode: (pendingVerifyCode) => set({ pendingVerifyCode }),

      setAccountField: (field, value) =>
        set((state) => {
          if (
            field === 'email' &&
            state.createdEmail &&
            String(value).trim().toLowerCase() !== state.createdEmail
          ) {
            return {
              [field]: value,
              accountCreated: false,
              createdEmail: null,
              createdUserId: null,
              emailVerified: false,
              resendAvailableAt: null,
              registrationToken: null,
              pendingVerifyCode: null,
            } as Partial<RegisterDraftState>;
          }
          return { [field]: value } as Partial<RegisterDraftState>;
        }),

      markAccountCreated: ({ email, userId, cooldownSeconds }) =>
        set({
          accountCreated: true,
          createdEmail: email.trim().toLowerCase(),
          createdUserId: userId,
          emailVerified: false,
          resendAvailableAt:
            Date.now() +
            (typeof cooldownSeconds === 'number' && cooldownSeconds > 0
              ? cooldownSeconds
              : DEFAULT_VERIFY_RESEND_COOLDOWN_SECONDS) *
              1000,
          password: '',
          confirmPassword: '',
        }),

      markEmailVerified: (registrationToken) =>
        set((state) => ({
          emailVerified: true,
          pendingVerifyCode: null,
          registrationToken:
            registrationToken !== undefined ? registrationToken : state.registrationToken,
        })),

      setResendCooldown: (cooldownSeconds) =>
        set({
          resendAvailableAt:
            typeof cooldownSeconds === 'number' && cooldownSeconds > 0
              ? Date.now() + cooldownSeconds * 1000
              : null,
        }),

      setRegistrationToken: (registrationToken) => set({ registrationToken }),

      setSelectedCompany: (selectedCompany) =>
        set((state) => {
          // Changing or clearing company always clears previously selected branches
          if (state.selectedCompany?.id !== selectedCompany?.id) {
            return {
              selectedCompany,
              selectedBranches: [],
              primaryBranchId: null,
            };
          }
          return { selectedCompany };
        }),

      toggleBranchSelection: (branch) =>
        set((state) => {
          // Never allow selecting a branch that does not belong to the chosen company
          if (!state.selectedCompany || branch.companyId !== state.selectedCompany.id) {
            return state;
          }
          const exists = state.selectedBranches.some((b) => b.id === branch.id);
          if (exists) {
            const nextBranches = state.selectedBranches.filter((b) => b.id !== branch.id);
            const nextPrimary =
              state.primaryBranchId === branch.id
                ? (nextBranches[0]?.id ?? null)
                : state.primaryBranchId;
            return {
              selectedBranches: nextBranches,
              primaryBranchId: nextPrimary,
            };
          }
          const nextBranches = [...state.selectedBranches, branch];
          return {
            selectedBranches: nextBranches,
            primaryBranchId: state.primaryBranchId ?? branch.id,
          };
        }),

      setPrimaryBranch: (branchId) =>
        set((state) => {
          if (!state.selectedBranches.some((b) => b.id === branchId)) return state;
          return { primaryBranchId: branchId };
        }),

      resetDraft: () =>
        set({
          ...initialPersistedState,
          password: '',
          confirmPassword: '',
          registrationToken: null,
          pendingVerifyCode: null,
        }),
    }),
    {
      name: REGISTER_DRAFT_STORAGE_KEY,
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? window.sessionStorage : noopStorage,
      ),
      // Strictly exclude passwords, OTP codes & tokens from sessionStorage
      partialize: (state) => ({
        role: state.role,
        inviteCode: state.inviteCode,
        inviteFromUrl: state.inviteFromUrl,
        fullName: state.fullName,
        email: state.email,
        phoneCode: state.phoneCode,
        phone: state.phone,
        agreeTerms: state.agreeTerms,
        accountCreated: state.accountCreated,
        createdEmail: state.createdEmail,
        createdUserId: state.createdUserId,
        emailVerified: state.emailVerified,
        resendAvailableAt: state.resendAvailableAt,
        selectedCompany: state.selectedCompany,
        selectedBranches: state.selectedBranches,
        primaryBranchId: state.primaryBranchId,
      }),
    },
  ),
);

/**
 * Clears all persisted and in-memory registration draft data.
 * Call after final submit, on cancel, or on sign-out.
 */
export function clearRegisterDraft(): void {
  useRegisterStore.getState().resetDraft();
  if (typeof window !== 'undefined') {
    window.sessionStorage.removeItem(REGISTER_DRAFT_STORAGE_KEY);
  }
}
