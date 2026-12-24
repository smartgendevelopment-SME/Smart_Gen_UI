'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import SplashScreen from '@/components/Splash_Screen/SplashScreen';

export default function Home() {
  const router = useRouter();

  const handleSplashComplete = useCallback(() => {
    router.replace('/login');
  }, [router]);

  return (
    <div className="app">
      <SplashScreen
        onComplete={handleSplashComplete}
        duration={3000}
      />
    </div>
  );
}
