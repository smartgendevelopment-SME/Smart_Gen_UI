'use client';

import { useEffect, useState } from 'react';
import { computeRemainingSeconds, formatCountdown } from '@/lib/auth/passwordRecovery';

export interface UseResendCountdownResult {
  remainingSeconds: number;
  formatted: string;
  isActive: boolean;
}

/**
 * Timestamp-backed countdown hook that stays accurate across browser tab
 * throttling and page refreshes.
 */
export function useResendCountdown(cooldownEndsAt: number | null): UseResendCountdownResult {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    computeRemainingSeconds(cooldownEndsAt),
  );

  useEffect(() => {
    const sync = () => {
      setRemainingSeconds(computeRemainingSeconds(cooldownEndsAt));
    };

    sync();

    if (!cooldownEndsAt || computeRemainingSeconds(cooldownEndsAt) <= 0) {
      return;
    }

    const intervalId = window.setInterval(sync, 250);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        sync();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [cooldownEndsAt]);

  return {
    remainingSeconds,
    formatted: formatCountdown(remainingSeconds),
    isActive: remainingSeconds > 0,
  };
}
