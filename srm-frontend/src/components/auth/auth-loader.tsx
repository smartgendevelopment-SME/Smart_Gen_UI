'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetMeQuery } from '@/services/api/authApiSlice';
import { setCredentials, logout } from '@/store/slices/authSlice';
import { RootState } from '@/store/store';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { normalizeApprovalState, normalizeRole } from '@/lib/auth/roleRedirect';
import {
  DEMO_ACCESS_TOKEN,
  DEMO_AUTH_ENABLED,
  DEMO_USER,
  clearAuthCookiesAndStorage,
} from '@/lib/auth/signInService';

export function AuthLoader({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);
  const hasApiUrl = Boolean(process.env.NEXT_PUBLIC_API_URL?.trim());
  const hasSupabase = isSupabaseConfigured();

  // Only query backend /v1/auth/me when backend API URL is configured and not in demo mode
  const isDemoSession = DEMO_AUTH_ENABLED && token === DEMO_ACCESS_TOKEN;
  const { data: meData, error, isSuccess, isError } = useGetMeQuery(undefined, {
    skip: !hasApiUrl || !token || Boolean(user) || isDemoSession,
  });

  useEffect(() => {
    if (DEMO_AUTH_ENABLED && token === DEMO_ACCESS_TOKEN && !user) {
      dispatch(
        setCredentials({
          user: DEMO_USER,
          accessToken: DEMO_ACCESS_TOKEN,
        }),
      );
    }
  }, [token, user, dispatch]);

  useEffect(() => {
    if (DEMO_AUTH_ENABLED || !hasSupabase || user) return;

    let cancelled = false;
    const restoreSupabaseSession = async () => {
      const mode =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('smartgen_remember_me') === 'false'
          ? 'session'
          : 'local';
      const supabase = getSupabaseBrowserClient(mode);
      if (!supabase) return;

      try {
        const { data } = await supabase.auth.getSession();
        const session = data.session;
        if (cancelled || !session?.user || !session.access_token) return;

        const appMeta = (session.user.app_metadata ?? {}) as Record<string, unknown>;
        const userMeta = (session.user.user_metadata ?? {}) as Record<string, unknown>;
        const roleRaw =
          (typeof appMeta.role === 'string' && appMeta.role) ||
          (typeof userMeta.role === 'string' && userMeta.role) ||
          'TECHNICIAN';
        const approvalState = normalizeApprovalState({
          approvalStatus:
            (typeof appMeta.approval_status === 'string' && appMeta.approval_status) ||
            (typeof appMeta.approvalStatus === 'string' && appMeta.approvalStatus) ||
            null,
          status:
            (typeof appMeta.status === 'string' && appMeta.status) || null,
          isLocked: typeof appMeta.is_locked === 'boolean' ? appMeta.is_locked : null,
        });

        if (approvalState !== 'APPROVED') {
          await supabase.auth.signOut().catch(() => undefined);
          clearAuthCookiesAndStorage();
          dispatch(logout());
          return;
        }

        dispatch(
          setCredentials({
            accessToken: session.access_token,
            user: {
              id: session.user.id,
              email: session.user.email ?? null,
              fullName:
                (typeof userMeta.full_name === 'string' && userMeta.full_name) ||
                (typeof userMeta.fullName === 'string' && userMeta.fullName) ||
                null,
              role: normalizeRole(roleRaw),
              department:
                (typeof appMeta.department === 'string' && appMeta.department) ||
                (typeof userMeta.department === 'string' && userMeta.department) ||
                null,
              branchId:
                (typeof appMeta.branch_id === 'string' && appMeta.branch_id) ||
                (typeof appMeta.branchId === 'string' && appMeta.branchId) ||
                null,
              branchCode:
                (typeof appMeta.branch_code === 'string' && appMeta.branch_code) ||
                (typeof appMeta.branchCode === 'string' && appMeta.branchCode) ||
                null,
              branchName:
                (typeof appMeta.branch_name === 'string' && appMeta.branch_name) ||
                (typeof appMeta.branchName === 'string' && appMeta.branchName) ||
                null,
              tenantId:
                (typeof appMeta.tenant_id === 'string' && appMeta.tenant_id) || '',
              shopId:
                (typeof appMeta.shop_id === 'string' && appMeta.shop_id) || null,
              shopCode:
                (typeof appMeta.shop_code === 'string' && appMeta.shop_code) || null,
              shopName:
                (typeof appMeta.shop_name === 'string' && appMeta.shop_name) || null,
              approvalStatus: approvalState,
            },
          }),
        );
      } catch {
        // Ignore transient recovery failures
      }
    };

    void restoreSupabaseSession();
    return () => {
      cancelled = true;
    };
  }, [hasSupabase, user, dispatch]);

  useEffect(() => {
    if (isSuccess && token) {
      const resolvedUser = meData?.data ?? meData?.user ?? null;
      if (resolvedUser && typeof resolvedUser === 'object') {
        dispatch(
          setCredentials({
            user: resolvedUser,
            accessToken: token,
          }),
        );
      }
    }
  }, [isSuccess, meData, token, dispatch]);

  useEffect(() => {
    if (!isError || hasSupabase) return;
    const status = (error as { status?: number | string } | undefined)?.status;
    // Only clear the session on an explicit 401 from the backend (never on transient network/5xx errors)
    if (status === 401) {
      clearAuthCookiesAndStorage();
      dispatch(logout());
    }
  }, [isError, error, hasSupabase, dispatch]);

  return <>{children}</>;
}
