// src/hooks/useScrollVelocity.ts
import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { useSceneStore } from '../store/useSceneStore';

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

const EPSILON_SCROLL = 0.0004;
const EPSILON_POINTER = 0.0015;

export function useScrollVelocity(): void {
  const setScrollTelemetry = useSceneStore((s) => s.setScrollTelemetry);
  const setPointerNDC = useSceneStore((s) => s.setPointerNDC);
  const prefersReducedMotion = useSceneStore((s) => s.prefersReducedMotion);
  const isTabVisible = useSceneStore((s) => s.isTabVisible);
  const activeRoute = useSceneStore((s) => s.activeRoute);

  const lenisRef = useRef<Lenis | null>(null);
  const targetProgressRef = useRef<number>(0);
  const dampedProgressRef = useRef<number>(0);
  const rawVelocityRef = useRef<number>(0);
  const springVelocityRef = useRef<number>(0);
  const springAccelRef = useRef<number>(0);

  // Cleanly reset scroll progress and velocity envelope to 0 on route change
  useEffect(() => {
    targetProgressRef.current = 0;
    dampedProgressRef.current = 0;
    rawVelocityRef.current = 0;
    springVelocityRef.current = 0;
    springAccelRef.current = 0;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }

    const current = useSceneStore.getState();
    if (current.scrollProgress !== 0 || current.scrollVelocity !== 0) {
      setScrollTelemetry(0, 0);
    }
  }, [activeRoute, setScrollTelemetry]);

  // Normalized pointer NDC tracker [-1, 1]^2 with redundant update suppression
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let lastX = useSceneStore.getState().pointerNDC[0];
    let lastY = useSceneStore.getState().pointerNDC[1];

    const onPointerMove = (e: PointerEvent) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const nx = clamp((e.clientX / vw) * 2 - 1, -1, 1);
      const ny = clamp(-((e.clientY / vh) * 2 - 1), -1, 1);

      if (
        Math.abs(nx - lastX) > EPSILON_POINTER ||
        Math.abs(ny - lastY) > EPSILON_POINTER
      ) {
        lastX = nx;
        lastY = ny;
        setPointerNDC(nx, ny);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [setPointerNDC]);

  // Lenis inertial scroll + spring-smoothed velocity envelope for 3D mesh distortion
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const computeScrollProgress = (): number => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      return clamp(window.scrollY / maxScroll, 0, 1);
    };

    if (prefersReducedMotion) {
      lenisRef.current = null;
      const onNativeScroll = () => {
        const progress = computeScrollProgress();
        const current = useSceneStore.getState();
        if (
          Math.abs(progress - current.scrollProgress) > EPSILON_SCROLL ||
          current.scrollVelocity !== 0
        ) {
          setScrollTelemetry(progress, 0);
        }
      };

      window.addEventListener('scroll', onNativeScroll, { passive: true });
      onNativeScroll();
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    let lastScrollY = window.scrollY;
    let lastTime = performance.now();

    const onLenisScroll = () => {
      targetProgressRef.current = computeScrollProgress();
      // Normalize Lenis velocity into [-1, 1] envelope
      const rawVel = clamp((lenis.velocity || 0) / 34, -1, 1);
      rawVelocityRef.current = rawVel;
    };

    const onNativeScrollFallback = () => {
      targetProgressRef.current = computeScrollProgress();
    };

    lenis.on('scroll', onLenisScroll);
    window.addEventListener('scroll', onNativeScrollFallback, { passive: true });

    let rafId = 0;

    const tick = (now: number) => {
      if (!isTabVisible) {
        lastTime = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      lenis.raf(now);

      const dt = clamp((now - lastTime) / 1000, 0.001, 0.064);
      lastTime = now;

      // Sync target progress from live DOM in case layout height changed
      targetProgressRef.current = computeScrollProgress();

      // Compute fallback native velocity when touch/scrollbar drag bypasses Lenis wheel
      const currentY = window.scrollY;
      const dy = currentY - lastScrollY;
      lastScrollY = currentY;
      const nativeVel = clamp(dy / Math.max(12, dt * 1650), -1, 1);

      const targetVelocity =
        Math.abs(rawVelocityRef.current) >= Math.abs(nativeVel)
          ? rawVelocityRef.current
          : nativeVel;

      // Decay raw velocity target toward 0 between scroll impulses
      rawVelocityRef.current *= Math.exp(-10 * dt);

      // Exponential damping for progress (lambda = 14)
      const progressAlpha = 1 - Math.exp(-14 * dt);
      dampedProgressRef.current +=
        (targetProgressRef.current - dampedProgressRef.current) * progressAlpha;

      if (Math.abs(targetProgressRef.current - dampedProgressRef.current) < EPSILON_SCROLL) {
        dampedProgressRef.current = targetProgressRef.current;
      }

      // Critically damped spring envelope for 3D mesh bending & chromatic aberration
      const stiffness = 135;
      const damping = 22;
      const displacement = targetVelocity - springVelocityRef.current;
      const springForce = displacement * stiffness - springAccelRef.current * damping;
      springAccelRef.current += springForce * dt;
      springVelocityRef.current = clamp(
        springVelocityRef.current + springAccelRef.current * dt,
        -1,
        1
      );

      if (
        Math.abs(targetVelocity) < 0.001 &&
        Math.abs(springVelocityRef.current) < EPSILON_SCROLL
      ) {
        springVelocityRef.current = 0;
        springAccelRef.current = 0;
      }

      // Sync to Zustand store only when delta exceeds epsilon threshold to prevent idle renders
      const storeState = useSceneStore.getState();
      const nextProgress = clamp(dampedProgressRef.current, 0, 1);
      const nextVelocity = clamp(springVelocityRef.current, -1, 1);

      if (
        Math.abs(nextProgress - storeState.scrollProgress) > EPSILON_SCROLL ||
        Math.abs(nextVelocity - storeState.scrollVelocity) > EPSILON_SCROLL
      ) {
        setScrollTelemetry(nextProgress, nextVelocity);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    targetProgressRef.current = computeScrollProgress();
    dampedProgressRef.current = targetProgressRef.current;
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onNativeScrollFallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion, isTabVisible, setScrollTelemetry]);
}
