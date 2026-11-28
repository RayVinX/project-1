// src/hooks/usePerformanceGuard.ts
import { useEffect } from 'react';
import { useSceneStore } from '../store/useSceneStore';
import type { PerformanceTier } from '../types/architecture';

export function usePerformanceGuard(): void {
  const setPerformanceState = useSceneStore((s) => s.setPerformanceState);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const applyMotionPreference = (matches: boolean) => {
      const tier: PerformanceTier = matches ? 'reduced-motion' : 'high';
      const dpr: [number, number] = matches ? [1, 1.25] : [1, Math.min(window.devicePixelRatio || 1, 2)];
      setPerformanceState({
        prefersReducedMotion: matches,
        performanceTier: tier,
        dpr,
      });
    };

    applyMotionPreference(mediaQuery.matches);

    const onMediaChange = (e: MediaQueryListEvent) => applyMotionPreference(e.matches);
    mediaQuery.addEventListener('change', onMediaChange);

    const onVisibilityChange = () => {
      setPerformanceState({ isTabVisible: !document.hidden });
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      mediaQuery.removeEventListener('change', onMediaChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [setPerformanceState]);
}
