// src/hooks/useScrollVelocity.ts
import { useEffect } from 'react';
import Lenis from 'lenis';
import { useSceneStore } from '../store/useSceneStore';

export function useScrollVelocity(): void {
  const setScrollTelemetry = useSceneStore((s) => s.setScrollTelemetry);
  const setPointerNDC = useSceneStore((s) => s.setPointerNDC);
  const prefersReducedMotion = useSceneStore((s) => s.prefersReducedMotion);
  const activeRoute = useSceneStore((s) => s.activeRoute);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      setPointerNDC(nx, ny);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [setPointerNDC]);

  useEffect(() => {
    if (prefersReducedMotion) {
      const onNativeScroll = () => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        setScrollTelemetry(progress, 0);
      };
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      onNativeScroll();
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    let rafId = 0;
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const normVel = Math.max(-1, Math.min(1, (lenis.velocity || 0) / 35));
      setScrollTelemetry(progress, normVel);
    };

    lenis.on('scroll', onScroll);

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReducedMotion, activeRoute, setScrollTelemetry]);
}
