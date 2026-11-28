// src/hooks/usePerformanceGuard.ts
import { useEffect } from 'react';
import { useSceneStore } from '../store/useSceneStore';
import type { PerformanceTier } from '../types/architecture';

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

const LOW_POWER_GPU_REGEX =
  /swiftshader|llvmpipe|software|microsoft basic render|mali-4|mali-t|adreno \(tm\) [345]|intel\(r\) hd graphics [345]|powervr/i;

const MEDIUM_POWER_GPU_REGEX =
  /intel\(r\) uhd|intel\(r\) iris|adreno \(tm\) 6|mali-g5|apple a1[012]/i;

const TIER_DPR_MAP: Record<PerformanceTier, [number, number]> = {
  high: [1, 1.75],
  medium: [1, 1.25],
  low: [1, 1],
  'reduced-motion': [1, 1.25],
};

function clampDprForDevice(range: [number, number]): [number, number] {
  if (typeof window === 'undefined') return range;
  const nativeDpr = Math.max(1, window.devicePixelRatio || 1);
  return [range[0], Math.max(range[0], Math.min(nativeDpr, range[1]))];
}

function detectInitialHardwareTier(): Exclude<PerformanceTier, 'reduced-motion'> {
  if (typeof window === 'undefined') return 'high';

  const nav = window.navigator as NavigatorWithMemory;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const isCoarsePointer =
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(hover: none)').matches;

  let gpuRenderer = '';
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl') ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        gpuRenderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
      } else {
        gpuRenderer = String(gl.getParameter(gl.RENDERER) || '');
      }
    }
  } catch {
    // Ignore WebGL probe errors in restricted contexts
  }

  if (
    cores <= 2 ||
    memory <= 2 ||
    (gpuRenderer && LOW_POWER_GPU_REGEX.test(gpuRenderer))
  ) {
    return 'low';
  }

  if (
    cores <= 4 ||
    memory <= 4 ||
    isCoarsePointer ||
    (gpuRenderer && MEDIUM_POWER_GPU_REGEX.test(gpuRenderer))
  ) {
    return 'medium';
  }

  return 'high';
}

function stepDownTier(
  tier: Exclude<PerformanceTier, 'reduced-motion'>
): Exclude<PerformanceTier, 'reduced-motion'> {
  if (tier === 'high') return 'medium';
  return 'low';
}

function stepUpTier(
  current: Exclude<PerformanceTier, 'reduced-motion'>,
  ceiling: Exclude<PerformanceTier, 'reduced-motion'>
): Exclude<PerformanceTier, 'reduced-motion'> {
  if (current === ceiling) return current;
  if (current === 'low') return ceiling === 'low' ? 'low' : 'medium';
  if (current === 'medium' && ceiling === 'high') return 'high';
  return current;
}

export function usePerformanceGuard(): void {
  const setPerformanceState = useSceneStore((s) => s.setPerformanceState);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hardwareCeilingTier = detectInitialHardwareTier();
    let activeDynamicTier: Exclude<PerformanceTier, 'reduced-motion'> = hardwareCeilingTier;
    let isReducedMotion = mediaQuery.matches;
    let isTabVisible = !document.hidden;

    // Rolling 60-frame FPS telemetry state
    const WINDOW_FRAME_COUNT = 60;
    const DOWNGRADE_FPS_THRESHOLD = 48;
    const RECOVERY_FPS_THRESHOLD = 57;
    const CONSECUTIVE_LOW_WINDOWS_TO_STEP_DOWN = 2;
    const CONSECUTIVE_HIGH_WINDOWS_TO_RECOVER = 4;

    let frameCount = 0;
    let windowStartTime = performance.now();
    let lastFrameTime = windowStartTime;
    let consecutiveLowWindows = 0;
    let consecutiveHighWindows = 0;
    let rafId = 0;

    const syncStore = () => {
      const effectiveTier: PerformanceTier = isReducedMotion
        ? 'reduced-motion'
        : activeDynamicTier;
      const targetRange = TIER_DPR_MAP[effectiveTier];
      const clampedDpr = clampDprForDevice(targetRange);

      const currentState = useSceneStore.getState();
      if (
        currentState.performanceTier !== effectiveTier ||
        currentState.dpr[0] !== clampedDpr[0] ||
        currentState.dpr[1] !== clampedDpr[1] ||
        currentState.prefersReducedMotion !== isReducedMotion ||
        currentState.isTabVisible !== isTabVisible
      ) {
        setPerformanceState({
          prefersReducedMotion: isReducedMotion,
          performanceTier: effectiveTier,
          dpr: clampedDpr,
          isTabVisible,
        });
      }
    };

    const resetTelemetryWindow = () => {
      frameCount = 0;
      windowStartTime = performance.now();
      lastFrameTime = windowStartTime;
    };

    const tickTelemetry = (now: number) => {
      if (!isTabVisible || isReducedMotion) {
        rafId = 0;
        return;
      }

      const frameDelta = now - lastFrameTime;
      lastFrameTime = now;

      // Ignore anomalous suspension spikes (> 500ms) caused by tab switches or OS sleep
      if (frameDelta > 500) {
        resetTelemetryWindow();
        rafId = window.requestAnimationFrame(tickTelemetry);
        return;
      }

      frameCount += 1;

      if (frameCount >= WINDOW_FRAME_COUNT) {
        const elapsedMs = Math.max(1, now - windowStartTime);
        const avgFps = (frameCount * 1000) / elapsedMs;

        if (avgFps < DOWNGRADE_FPS_THRESHOLD) {
          consecutiveLowWindows += 1;
          consecutiveHighWindows = 0;

          if (consecutiveLowWindows >= CONSECUTIVE_LOW_WINDOWS_TO_STEP_DOWN) {
            const nextTier = stepDownTier(activeDynamicTier);
            consecutiveLowWindows = 0;
            if (nextTier !== activeDynamicTier) {
              activeDynamicTier = nextTier;
              syncStore();
            }
          }
        } else if (avgFps >= RECOVERY_FPS_THRESHOLD) {
          consecutiveLowWindows = 0;
          if (activeDynamicTier !== hardwareCeilingTier) {
            consecutiveHighWindows += 1;
            if (consecutiveHighWindows >= CONSECUTIVE_HIGH_WINDOWS_TO_RECOVER) {
              const recoveredTier = stepUpTier(activeDynamicTier, hardwareCeilingTier);
              consecutiveHighWindows = 0;
              if (recoveredTier !== activeDynamicTier) {
                activeDynamicTier = recoveredTier;
                syncStore();
              }
            }
          }
        } else {
          consecutiveLowWindows = 0;
          consecutiveHighWindows = 0;
        }

        frameCount = 0;
        windowStartTime = now;
      }

      rafId = window.requestAnimationFrame(tickTelemetry);
    };

    const startOrStopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (isTabVisible && !isReducedMotion) {
        resetTelemetryWindow();
        rafId = window.requestAnimationFrame(tickTelemetry);
      }
    };

    syncStore();
    startOrStopLoop();

    const onMediaChange = (e: MediaQueryListEvent) => {
      isReducedMotion = e.matches;
      consecutiveLowWindows = 0;
      consecutiveHighWindows = 0;
      syncStore();
      startOrStopLoop();
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      consecutiveLowWindows = 0;
      consecutiveHighWindows = 0;
      syncStore();
      startOrStopLoop();
    };

    mediaQuery.addEventListener('change', onMediaChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      mediaQuery.removeEventListener('change', onMediaChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [setPerformanceState]);
}
