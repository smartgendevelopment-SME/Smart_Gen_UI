import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: string;
  email: string | null;
  fullName?: string | null;
  role: 'ADMIN' | 'MANAGER' | 'FRONT_DESK' | 'TECHNICIAN' | 'STAFF' | 'CUSTOMER';
  department?: string | null;
  branchId?: string | null;
  branchCode?: string | null;
  branchName?: string | null;
  approvalStatus?: string | null;
  tenantId: string;
  shopId: string | null;
  shopCode?: string | null;
  shopName?: string | null;
  shopEmail?: string | null;
  shopPhone?: string | null;
  shopAddress?: string | null;
  shopCity?: string | null;
  shopCountry?: string | null;
  shopPostalCode?: string | null;
  shopTaxNumber?: string | null;
  shopWebsite?: string | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

function readStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('auth_token') ?? window.sessionStorage.getItem('auth_token');
}

const initialState: AuthState = {
  user: null,
  token: readStoredToken(),
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; accessToken: string }>
    ) => {
      state.user = {
        ...action.payload.user,
        role: (action.payload.user.role?.toUpperCase() || 'TECHNICIAN') as User['role'],
      };
      state.token = action.payload.accessToken;
      state.isAuthenticated = true;
      state.error = null;
      if (typeof window !== 'undefined') {
        const useSessionOnly = window.localStorage.getItem('smartgen_remember_me') === 'false';
        if (useSessionOnly) {
          window.sessionStorage.setItem('auth_token', action.payload.accessToken);
        } else {
          window.localStorage.setItem('auth_token', action.payload.accessToken);
        }
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('auth_token');
        window.sessionStorage.removeItem('auth_token');
        window.localStorage.removeItem('staff_dept');
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setCredentials, logout, setLoading, setError } = authSlice.actions;

export default authSlice.reducer;
