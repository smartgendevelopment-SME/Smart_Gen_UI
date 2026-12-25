import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';

export interface CompanySummary {
  id: string;
  name: string;
  code: string;
  logoInitials: string;
}

export interface BranchSummary {
  id: string;
  companyId: string;
  name: string;
  address: string;
}

export interface CompanySearchResult {
  ok: boolean;
  companies: CompanySummary[];
  error?: string;
}

export interface BranchListResult {
  ok: boolean;
  branches: BranchSummary[];
  error?: string;
}

export interface RegisterCompanyServiceDeps {
  apiBaseUrl?: string;
  fetchImpl?: typeof fetch;
  getSupabaseClient?: () => SupabaseClient | null;
  hasSupabaseConfig?: () => boolean;
  registrationToken?: string | null;
}

function getApiBaseUrl(override?: string): string {
  if (override !== undefined) return override;
  return (process.env.NEXT_PUBLIC_API_URL || '').trim();
}

export function getCompanyInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'SG';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function normalizeCompany(raw: unknown): CompanySummary | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = String(obj.id ?? obj.company_id ?? obj.shop_id ?? '').trim();
  const name = String(obj.name ?? obj.company_name ?? obj.shop_name ?? '').trim();
  const code = String(obj.code ?? obj.company_code ?? obj.shop_code ?? '').trim();
  if (!id || !name) return null;
  return {
    id,
    name,
    code,
    logoInitials: getCompanyInitials(name),
  };
}

function normalizeBranch(raw: unknown, fallbackCompanyId: string): BranchSummary | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = String(obj.id ?? obj.branch_id ?? '').trim();
  const name = String(obj.name ?? obj.branch_name ?? '').trim();
  const companyId = String(obj.company_id ?? obj.companyId ?? obj.shop_id ?? fallbackCompanyId).trim();
  const address = String(obj.address ?? obj.location ?? obj.city ?? '').trim();
  if (!id || !name) return null;
  return {
    id,
    companyId,
    name,
    address,
  };
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.companies)) return obj.companies;
    if (Array.isArray(obj.branches)) return obj.branches;
    if (Array.isArray(obj.items)) return obj.items;
    if (obj.company && typeof obj.company === 'object') return [obj.company];
    if (obj.data && typeof obj.data === 'object') {
      const inner = obj.data as Record<string, unknown>;
      if (Array.isArray(inner.items)) return inner.items;
      if (Array.isArray(inner.companies)) return inner.companies;
      if (Array.isArray(inner.branches)) return inner.branches;
      if (inner.company && typeof inner.company === 'object') return [inner.company];
      if (inner.id || inner.company_id || inner.shop_id) return [inner];
    }
  }
  return [];
}

function buildAuthHeaders(registrationToken?: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (registrationToken?.trim()) {
    headers.Authorization = `Bearer ${registrationToken.trim()}`;
  }
  return headers;
}

/**
 * Looks up companies by name query or company code (e.g. "Lanka" or "SG-4K7M-2Q9X").
 * Supports AbortSignal so stale debounced keystrokes never overwrite newer results.
 */
export async function searchCompanies(
  rawQuery: string,
  options: { signal?: AbortSignal } & RegisterCompanyServiceDeps = {},
): Promise<CompanySearchResult> {
  const query = rawQuery.trim();
  if (!query) {
    return { ok: true, companies: [] };
  }

  const apiBaseUrl = getApiBaseUrl(options.apiBaseUrl);
  const fetchImpl = options.fetchImpl ?? fetch;
  const hasSupabase = options.hasSupabaseConfig ?? isSupabaseConfigured;
  const getClient = options.getSupabaseClient ?? (() => getSupabaseBrowserClient('session'));

  if (apiBaseUrl) {
    try {
      const base = apiBaseUrl.replace(/\/+$/, '');
      const url = `${base}/v1/companies?q=${encodeURIComponent(query)}`;
      const res = await fetchImpl(url, {
        method: 'GET',
        headers: buildAuthHeaders(options.registrationToken),
        signal: options.signal,
      });

      if (options.signal?.aborted) {
        return { ok: false, companies: [], error: 'ABORTED' };
      }

      if (res.status === 404) {
        return { ok: true, companies: [] };
      }

      if (!res.ok) {
        return {
          ok: false,
          companies: [],
          error: 'Unable to load companies right now. Please try again.',
        };
      }

      const payload = await res.json().catch(() => []);
      const companies = extractArray(payload)
        .map(normalizeCompany)
        .filter((item): item is CompanySummary => item !== null);

      return { ok: true, companies };
    } catch (err) {
      if (
        options.signal?.aborted ||
        (err instanceof Error && err.name === 'AbortError')
      ) {
        return { ok: false, companies: [], error: 'ABORTED' };
      }
      return {
        ok: false,
        companies: [],
        error: 'Unable to reach the company directory. Check your connection and try again.',
      };
    }
  }

  if (hasSupabase()) {
    const supabase = getClient();
    if (supabase) {
      try {
        const sanitized = query.replace(/[,()%]/g, '');
        const { data, error } = await supabase
          .from('companies')
          .select('id, name, code')
          .or(`name.ilike.%${sanitized}%,code.ilike.%${sanitized}%`)
          .limit(10);

        if (options.signal?.aborted) {
          return { ok: false, companies: [], error: 'ABORTED' };
        }

        if (error) {
          return {
            ok: false,
            companies: [],
            error: 'Unable to load companies right now. Please try again.',
          };
        }

        const companies = (data ?? [])
          .map(normalizeCompany)
          .filter((item): item is CompanySummary => item !== null);

        return { ok: true, companies };
      } catch {
        return {
          ok: false,
          companies: [],
          error: 'Unable to reach the company directory. Check your connection and try again.',
        };
      }
    }
  }

  return {
    ok: false,
    companies: [],
    error: 'Company directory service is not configured. Please contact your administrator.',
  };
}

/**
 * Fetches branches belonging exclusively to the specified company ID.
 * Filters defensively on companyId so branches from another company can never leak in.
 */
export async function fetchCompanyBranches(
  companyId: string,
  options: { signal?: AbortSignal } & RegisterCompanyServiceDeps = {},
): Promise<BranchListResult> {
  const trimmedId = companyId.trim();
  if (!trimmedId) {
    return { ok: true, branches: [] };
  }

  const apiBaseUrl = getApiBaseUrl(options.apiBaseUrl);
  const fetchImpl = options.fetchImpl ?? fetch;
  const hasSupabase = options.hasSupabaseConfig ?? isSupabaseConfigured;
  const getClient = options.getSupabaseClient ?? (() => getSupabaseBrowserClient('session'));

  if (apiBaseUrl) {
    try {
      const base = apiBaseUrl.replace(/\/+$/, '');
      const url = `${base}/v1/companies/${encodeURIComponent(trimmedId)}/branches`;
      const res = await fetchImpl(url, {
        method: 'GET',
        headers: buildAuthHeaders(options.registrationToken),
        signal: options.signal,
      });

      if (options.signal?.aborted) {
        return { ok: false, branches: [], error: 'ABORTED' };
      }

      if (res.status === 404) {
        return { ok: true, branches: [] };
      }

      if (!res.ok) {
        return {
          ok: false,
          branches: [],
          error: 'Unable to load branches right now. Please try again.',
        };
      }

      const payload = await res.json().catch(() => []);
      const branches = extractArray(payload)
        .map((item) => normalizeBranch(item, trimmedId))
        .filter((item): item is BranchSummary => item !== null && item.companyId === trimmedId);

      return { ok: true, branches };
    } catch (err) {
      if (
        options.signal?.aborted ||
        (err instanceof Error && err.name === 'AbortError')
      ) {
        return { ok: false, branches: [], error: 'ABORTED' };
      }
      return {
        ok: false,
        branches: [],
        error: 'Unable to load branches. Check your connection and try again.',
      };
    }
  }

  if (hasSupabase()) {
    const supabase = getClient();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('branches')
          .select('id, company_id, name, address')
          .eq('company_id', trimmedId)
          .order('name', { ascending: true });

        if (options.signal?.aborted) {
          return { ok: false, branches: [], error: 'ABORTED' };
        }

        if (error) {
          return {
            ok: false,
            branches: [],
            error: 'Unable to load branches right now. Please try again.',
          };
        }

        const branches = (data ?? [])
          .map((item) => normalizeBranch(item, trimmedId))
          .filter((item): item is BranchSummary => item !== null && item.companyId === trimmedId);

        return { ok: true, branches };
      } catch {
        return {
          ok: false,
          branches: [],
          error: 'Unable to load branches. Check your connection and try again.',
        };
      }
    }
  }

  return {
    ok: false,
    branches: [],
    error: 'Branch directory service is not configured. Please contact your administrator.',
  };
}
