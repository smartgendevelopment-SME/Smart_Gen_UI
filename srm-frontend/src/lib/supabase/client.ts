import { createClient, type SupabaseClient, type SupportedStorage } from '@supabase/supabase-js';

type StorageMode = 'local' | 'session';

const clients: Partial<Record<StorageMode, SupabaseClient>> = {};

function createSafeStorage(mode: StorageMode): SupportedStorage {
  return {
    getItem(key: string): string | null {
      if (typeof window === 'undefined') return null;
      const primary = mode === 'local' ? window.localStorage : window.sessionStorage;
      const secondary = mode === 'local' ? window.sessionStorage : window.localStorage;
      return primary.getItem(key) ?? secondary.getItem(key);
    },
    setItem(key: string, value: string): void {
      if (typeof window === 'undefined') return;
      const primary = mode === 'local' ? window.localStorage : window.sessionStorage;
      const secondary = mode === 'local' ? window.sessionStorage : window.localStorage;
      secondary.removeItem(key);
      primary.setItem(key, value);
    },
    removeItem(key: string): void {
      if (typeof window === 'undefined') return;
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    },
  };
}

export function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

/**
 * Returns a browser Supabase client configured for either persistent (`local`)
 * or browser-session (`session`) storage according to the "Remember me" choice.
 */
export function getSupabaseBrowserClient(mode: StorageMode = 'local'): SupabaseClient | null {
  const config = getSupabaseConfig();
  if (!config) return null;

  if (!clients[mode]) {
    clients[mode] = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: createSafeStorage(mode),
      },
    });
  }

  return clients[mode] ?? null;
}
