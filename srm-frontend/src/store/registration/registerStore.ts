'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AccountFormValues, RegisterRoleId } from '@/lib/auth/registerSchema';

export interface RegisterDraftState {
  // Persisted in sessionStorage (never includes passwords)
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

  // In-memory only (excluded from sessionStorage persistence)
  password: string;
  confirmPassword: string;

  // Actions
  setRole: (role: RegisterRoleId) => void;
  setInviteCode: (code: string) => void;
  syncInviteFromUrl: (code: string) => void;
  setAccountField: <K extends keyof AccountFormValues>(
    field: K,
    value: AccountFormValues[K],
  ) => void;
  markAccountCreated: (payload: { email: string; userId: string | null }) => void;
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

      setRole: (role) => set({ role }),

      setInviteCode: (inviteCode) => set({ inviteCode }),

      syncInviteFromUrl: (code) => {
        const trimmed = code.trim();
        if (!trimmed) return;
        set({ inviteCode: trimmed, inviteFromUrl: true });
      },

      setAccountField: (field, value) =>
        set((state) => {
          // If the user changes email after creating an unverified account, reset accountCreated flag
          if (field === 'email' && state.createdEmail && String(value).trim().toLowerCase() !== state.createdEmail) {
            return { [field]: value, accountCreated: false, createdEmail: null, createdUserId: null } as Partial<RegisterDraftState>;
          }
          return { [field]: value } as Partial<RegisterDraftState>;
        }),

      markAccountCreated: ({ email, userId }) =>
        set({
          accountCreated: true,
          createdEmail: email.trim().toLowerCase(),
          createdUserId: userId,
          password: '',
          confirmPassword: '',
        }),

      resetDraft: () =>
        set({
          ...initialPersistedState,
          password: '',
          confirmPassword: '',
        }),
    }),
    {
      name: 'smartgen_register_draft',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? window.sessionStorage : noopStorage,
      ),
      // Strictly exclude password & confirmPassword from sessionStorage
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
      }),
    },
  ),
);
