'use client';

import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'smartgen_selected_department';
const CHANGE_EVENT = 'smartgen:department-change';
const DEFAULT_DEPARTMENT = 'All departments';

function readStoredDepartment(): string {
  if (typeof window === 'undefined') return DEFAULT_DEPARTMENT;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY)?.trim();
    return val || DEFAULT_DEPARTMENT;
  } catch {
    return DEFAULT_DEPARTMENT;
  }
}

export function persistSelectedDepartment(department: string) {
  const next = department.trim() || DEFAULT_DEPARTMENT;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent<string>(CHANGE_EVENT, { detail: next }));
}

/**
 * Shared persistent department filter across SmartGen dashboard screens.
 * Saves to localStorage immediately and syncs across all mounted components.
 */
export function useSelectedDepartment(): [string, (dept: string) => void] {
  const [selectedDepartment, setSelectedDepartmentState] = useState<string>(DEFAULT_DEPARTMENT);

  useEffect(() => {
    setSelectedDepartmentState(readStoredDepartment());

    const onCustomChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setSelectedDepartmentState(detail || readStoredDepartment());
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setSelectedDepartmentState(e.newValue?.trim() || DEFAULT_DEPARTMENT);
      }
    };

    window.addEventListener(CHANGE_EVENT, onCustomChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onCustomChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setSelectedDepartment = useCallback((dept: string) => {
    const next = dept.trim() || DEFAULT_DEPARTMENT;
    setSelectedDepartmentState(next);
    persistSelectedDepartment(next);
  }, []);

  return [selectedDepartment, setSelectedDepartment];
}
