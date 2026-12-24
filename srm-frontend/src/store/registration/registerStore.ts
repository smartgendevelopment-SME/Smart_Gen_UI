'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AccountFormValues, RegisterRoleId } from '@/lib/auth/registerSchema';

export const REGISTER_DRAFT_STORAGE_KEY = 'smartgen_register_draft';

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
  resendAvailableAt: number | null;

  // In-memory only (excluded from sessionStorage persistence)
  password: string;
  confirmPassword: string;
  registrationToken: string | null;

  // Actions
  setRole: (role: RegisterRoleId) => void;
  setInviteCode: (code: string) => void;
  syncInviteFromUrl: (code: string) => void;
  setAccountField: <K extends keyof AccountFormValues>(
    field: K,
    value: AccountFormValues[K],
  ) => void;
  markAccountCreated: (payload: {
    email: string;
    userId: string | null;
    cooldownSeconds?: number | null;
  }) => void;
  setResendCooldown: (cooldownSeconds: number | null) => void;
  setRegistrationToken: (token: string | null) => void;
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
  resendAvailableAt: null as number | null,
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

      setRole: (role) =>
        set((state) => {
          if (state.role !== role && state.accountCreated) {
            return {
              role,
              accountCreated: false,
              createdEmail: null,
              createdUserId: null,
              resendAvailableAt: null,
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
              resendAvailableAt: null,
            } as Partial<RegisterDraftState>;
          }
          return { [field]: value } as Partial<RegisterDraftState>;
        }),

      markAccountCreated: ({ email, userId, cooldownSeconds }) =>
        set({
          accountCreated: true,
          createdEmail: email.trim().toLowerCase(),
          createdUserId: userId,
          resendAvailableAt:
            typeof cooldownSeconds === 'number' && cooldownSeconds > 0
              ? Date.now() + cooldownSeconds * 1000
              : null,
          password: '',
          confirmPassword: '',
        }),

      setResendCooldown: (cooldownSeconds) =>
        set({
          resendAvailableAt:
            typeof cooldownSeconds === 'number' && cooldownSeconds > 0
              ? Date.now() + cooldownSeconds * 1000
              : null,
        }),

      setRegistrationToken: (registrationToken) => set({ registrationToken }),

      resetDraft: () =>
        set({
          ...initialPersistedState,
          password: '',
          confirmPassword: '',
          registrationToken: null,
        }),
    }),
    {
      name: REGISTER_DRAFT_STORAGE_KEY,
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? window.sessionStorage : noopStorage,
      ),
      // Strictly exclude passwords & tokens from sessionStorage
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
        resendAvailableAt: state.resendAvailableAt,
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
