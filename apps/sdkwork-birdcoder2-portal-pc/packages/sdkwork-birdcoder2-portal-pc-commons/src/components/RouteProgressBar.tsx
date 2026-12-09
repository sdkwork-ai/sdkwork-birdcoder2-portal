import React, { useEffect, useRef, useState } from 'react';
import { usePreferences } from '../contexts/PreferencesContext';

interface RouteProgressBarProps {
  triggerKey: number;
}

export function RouteProgressBar({ triggerKey }: RouteProgressBarProps) {
  const { accentPalette } = usePreferences();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [externalTick, setExternalTick] = useState(0);
  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPulse = () => setExternalTick((prev) => prev + 1);
    window.addEventListener('birdcoder:route-progress', onPulse);
    return () => window.removeEventListener('birdcoder:route-progress', onPulse);
  }, []);

  const combinedTrigger = triggerKey + externalTick;

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setVisible(true);
      setProgress(1);
      const hideTimer = window.setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 140);
      timersRef.current.push(hideTimer);
      return;
    }

    setVisible(true);
    setProgress(0.18);

    const step1 = window.setTimeout(() => setProgress(0.74), 45);
    const step2 = window.setTimeout(() => setProgress(1), 220);
    const step3 = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 460);

    timersRef.current.push(step1, step2, step3);

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [combinedTrigger]);

  return (
    <div
      data-testid="global-route-progress"
      aria-hidden="true"
      data-active={visible ? 'true' : 'false'}
      className={`fixed top-0 left-0 right-0 z-[60] h-[2.5px] pointer-events-none transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className="h-full origin-left transition-transform duration-200 ease-out"
        style={{
          transform: `scaleX(${progress})`,
          background: `linear-gradient(90deg, ${accentPalette.primary} 0%, ${accentPalette.darkAccent} 100%)`,
        }}
      />
    </div>
  );
}
