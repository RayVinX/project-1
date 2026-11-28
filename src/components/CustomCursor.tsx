// src/components/CustomCursor.tsx
import { useEffect, useRef } from 'react';
import { useSceneStore } from '../store/useSceneStore';
import { CURSOR_AR } from '../data/i18n';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const lang = useSceneStore((s) => s.lang);
  const cursorMode = useSceneStore((s) => s.cursorMode);
  const cursorLabel = useSceneStore((s) => s.cursorLabel);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;

    document.documentElement.classList.add('has-cursor');
    let px = window.innerWidth * 0.5;
    let py = window.innerHeight * 0.5;
    let rx = px;
    let ry = py;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      cursorRef.current?.classList.add('is-live');
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      }
    };

    const tick = () => {
      rx += (px - rx) * 0.18;
      ry += (py - ry) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const isActive = cursorMode !== 'default' || Boolean(cursorLabel);
  const localizedLabel =
    lang === 'ar' && cursorLabel
      ? CURSOR_AR[cursorLabel] ?? cursorLabel
      : cursorLabel;

  return (
    <div
      ref={cursorRef}
      className={`cursor${isActive ? ' is-active' : ''}`}
      aria-hidden="true"
    >
      <div ref={ringRef} className="cursor__ring">
        <i />
        <span className="cursor__label mono">{localizedLabel}</span>
      </div>
      <div ref={dotRef} className="cursor__dot" />
    </div>
  );
}
