import { useEffect, useState } from 'react';

export type WindowClass = 'compact' | 'medium' | 'expanded';

export interface ViewportAdaptationState {
  width: number;
  windowClass: WindowClass;
  isTabletOrMedium: boolean;
  isCoarsePointer: boolean;
}

export function classifyWindowWidth(widthPx: number): WindowClass {
  if (widthPx < 600) return 'compact';
  if (widthPx < 1024) return 'medium';
  return 'expanded';
}

export function useViewportClass(): ViewportAdaptationState {
  const [width, setWidth] = useState<number>(() =>
    typeof window === 'undefined' ? 1440 : window.innerWidth,
  );
  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(pointer: coarse)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    let media: MediaQueryList | null = null;
    const onPointerChange = (e: MediaQueryListEvent) => setIsCoarsePointer(e.matches);
    if (window.matchMedia) {
      media = window.matchMedia('(pointer: coarse)');
      media.addEventListener('change', onPointerChange);
    }
    return () => {
      window.removeEventListener('resize', onResize);
      media?.removeEventListener('change', onPointerChange);
    };
  }, []);

  const windowClass = classifyWindowWidth(width);
  return {
    width,
    windowClass,
    isTabletOrMedium: windowClass === 'medium',
    isCoarsePointer,
  };
}
