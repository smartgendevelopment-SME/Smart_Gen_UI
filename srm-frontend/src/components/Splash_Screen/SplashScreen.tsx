'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import './SplashScreen.scss';

interface SplashScreenProps {
  onComplete?: () => void;
  duration?: number;
  version?: string;
}

const SplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  duration = 3000,
  version = 'v1.0.0',
}) => {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const steps = 60;
    const increment = 100 / steps;
    const stepTime = duration / steps;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + increment, 100);
        if (next >= 100) clearInterval(interval);
        return next;
      });
    }, stepTime);

    let completeTimeout: ReturnType<typeof setTimeout> | undefined;
    const timeout = setTimeout(() => {
      setIsVisible(false);
      if (onComplete) {
        completeTimeout = setTimeout(onComplete, 450);
      }
    }, duration);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
      if (completeTimeout) clearTimeout(completeTimeout);
    };
  }, [duration, onComplete]);

  if (!isVisible && progress >= 100) return null;

  return (
    <div
      className={`splash-screen ${!isVisible ? 'fade-out' : ''}`}
      role="status"
      aria-label="Loading SmartGen"
    >
      <div className="splash-screen__ambient-glow" aria-hidden="true" />

      <div className="splash-screen__content">
        <div className="splash-screen__brand">
          <div className="splash-screen__logo-wrap">
            <Image
              src="/SmartGen Teal Techburst Logo.png"
              alt="SmartGen"
              width={263}
              height={88}
              priority
              className="splash-screen__logo-image"
            />
          </div>

          <p className="splash-screen__tagline">Smart. Connected. Reliable.</p>

          <div
            className="splash-screen__progress-bar"
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="splash-screen__progress-fill"
              style={{ width: `${progress}%` }}
            >
              {progress > 0 && (
                <span
                  className="splash-screen__progress-tip"
                  aria-hidden="true"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <span className="splash-screen__version">{version}</span>
    </div>
  );
};

export default SplashScreen;
