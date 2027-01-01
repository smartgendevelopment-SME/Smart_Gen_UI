'use client';

import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'smartgen_selected_branch';
const CHANGE_EVENT = 'smartgen:branch-change';
const DEFAULT_BRANCH = 'All branches';

function readStoredBranch(): string {
  if (typeof window === 'undefined') return DEFAULT_BRANCH;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY)?.trim();
    return val || DEFAULT_BRANCH;
  } catch {
    return DEFAULT_BRANCH;
  }
}

export function persistSelectedBranch(branch: string) {
  const next = branch.trim() || DEFAULT_BRANCH;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage quota / privacy mode errors
  }
  window.dispatchEvent(new CustomEvent<string>(CHANGE_EVENT, { detail: next }));
}

/**
 * Shared persistent branch filter across every SmartGen dashboard screen.
 * Saves to localStorage immediately and syncs across all mounted components/tabs.
 */
export function useSelectedBranch(): [string, (branch: string) => void] {
  const [selectedBranch, setSelectedBranchState] = useState<string>(DEFAULT_BRANCH);

  useEffect(() => {
    setSelectedBranchState(readStoredBranch());

    const onCustomChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setSelectedBranchState(detail || readStoredBranch());
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setSelectedBranchState(e.newValue?.trim() || DEFAULT_BRANCH);
      }
    };

    window.addEventListener(CHANGE_EVENT, onCustomChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onCustomChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setSelectedBranch = useCallback((branch: string) => {
    const next = branch.trim() || DEFAULT_BRANCH;
    setSelectedBranchState(next);
    persistSelectedBranch(next);
  }, []);

  return [selectedBranch, setSelectedBranch];
}
