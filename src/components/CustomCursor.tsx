// src/components/CustomCursor.tsx
import { useEffect, useRef, useState } from 'react';
import { useSceneStore } from '../store/useSceneStore';
import { BRAND_ACCENT_HEX, CURSOR_AR } from '../data/i18n';
import type { CursorMode } from '../types/architecture';

const DATA_CURSOR_MODE_MAP: Record<string, CursorMode> = {
  Explore: 'view',
  Open: 'hover',
  Drag: 'drag',
  Peel: 'xray',
  Inspect: 'view',
  View: 'view',
  Copy: 'copy',
  Call: 'hover',
  Write: 'hover',
  Go: 'hover',
  Top: 'hover',
  Scroll: 'hover',
  Lang: 'hover',
  Close: 'hover',
  Play: 'drag',
};

function resolveModeFromVerb(verb: string): CursorMode {
  return DATA_CURSOR_MODE_MAP[verb] ?? 'hover';
}

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const lang = useSceneStore((s) => s.lang);
  const cursorMode = useSceneStore((s) => s.cursorMode);
  const cursorLabel = useSceneStore((s) => s.cursorLabel);
  const prefersReducedMotion = useSceneStore((s) => s.prefersReducedMotion);
  const isTabVisible = useSceneStore((s) => s.isTabVisible);
  const setCursor = useSceneStore((s) => s.setCursor);

  const [isTouchOrCoarse, setIsTouchOrCoarse] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    );
  });

  const [domCursorLabel, setDomCursorLabel] = useState<string>('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hoverNoneMq = window.matchMedia('(hover: none)');
    const coarseMq = window.matchMedia('(pointer: coarse)');

    const updatePointerCapabilities = () => {
      setIsTouchOrCoarse(hoverNoneMq.matches || coarseMq.matches);
    };

    updatePointerCapabilities();
    hoverNoneMq.addEventListener('change', updatePointerCapabilities);
    coarseMq.addEventListener('change', updatePointerCapabilities);

    return () => {
      hoverNoneMq.removeEventListener('change', updatePointerCapabilities);
      coarseMq.removeEventListener('change', updatePointerCapabilities);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (isTouchOrCoarse || prefersReducedMotion) {
      document.documentElement.classList.remove('has-cursor');
      return;
    }

    document.documentElement.classList.add('has-cursor');

    let px = window.innerWidth * 0.5;
    let py = window.innerHeight * 0.5;
    let rx = px;
    let ry = py;
    let vx = 0;
    let vy = 0;
    let magnetTarget: HTMLElement | null = null;
    let rafId = 0;

    const inspectInteractiveElement = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        magnetTarget = null;
        if (domCursorLabel) {
          setDomCursorLabel('');
          setCursor('default', '');
        }
        return;
      }

      const cursorEl = target.closest<HTMLElement>('[data-cursor]');
      if (cursorEl) {
        const verb = (cursorEl.getAttribute('data-cursor') || '').trim();
        magnetTarget = cursorEl;
        if (verb) {
          setDomCursorLabel(verb);
          setCursor(resolveModeFromVerb(verb), verb);
          return;
        }
      }

      const interactiveEl = target.closest<HTMLElement>(
        'a, button, [role="button"], input, select, textarea, [data-magnetic]'
      );
      if (interactiveEl) {
        magnetTarget = interactiveEl;
        const fallbackVerb =
          interactiveEl.getAttribute('data-cursor-label') ||
          (interactiveEl.tagName === 'A' ? 'Go' : '');
        if (fallbackVerb) {
          setDomCursorLabel(fallbackVerb);
        }
      } else {
        magnetTarget = null;
        if (domCursorLabel) {
          setDomCursorLabel('');
          if (useSceneStore.getState().cursorLabel === domCursorLabel) {
            setCursor('default', '');
          }
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      cursorRef.current?.classList.add('is-live');

      inspectInteractiveElement(e.target);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      }
    };

    const onPointerLeaveWindow = () => {
      cursorRef.current?.classList.remove('is-live');
      magnetTarget = null;
    };

    const tick = () => {
      if (!isTabVisible) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      let targetX = px;
      let targetY = py;

      // Apply subtle magnetic pull toward interactive element center when hovered
      if (magnetTarget && document.contains(magnetTarget)) {
        const rect = magnetTarget.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.width < 420 && rect.height < 220) {
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          targetX = px + (cx - px) * 0.24;
          targetY = py + (cy - py) * 0.24;
        }
      }

      // Spring-damped outer ring motion
      const ax = (targetX - rx) * 0.22;
      const ay = (targetY - ry) * 0.22;
      vx = (vx + ax) * 0.62;
      vy = (vy + ay) * 0.62;
      rx += vx;
      ry += vy;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeaveWindow);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeaveWindow);
      window.cancelAnimationFrame(rafId);
    };
  }, [isTouchOrCoarse, prefersReducedMotion, isTabVisible, domCursorLabel, setCursor]);

  if (isTouchOrCoarse || prefersReducedMotion) {
    return null;
  }

  const effectiveRawLabel = cursorLabel || domCursorLabel;
  const isActive =
    cursorMode !== 'default' || Boolean(effectiveRawLabel);
  const localizedLabel =
    lang === 'ar' && effectiveRawLabel
      ? CURSOR_AR[effectiveRawLabel] ?? effectiveRawLabel
      : effectiveRawLabel;

  return (
    <div
      ref={cursorRef}
      className={`cursor${isActive ? ' is-active' : ''}`}
      data-cursor-mode={cursorMode}
      aria-hidden="true"
    >
      <div ref={ringRef} className="cursor__ring">
        <i
          style={
            isActive
              ? { borderColor: BRAND_ACCENT_HEX }
              : undefined
          }
        />
        <span
          className="cursor__label mono"
          style={{ color: BRAND_ACCENT_HEX }}
        >
          {localizedLabel}
        </span>
      </div>
      <div
        ref={dotRef}
        className="cursor__dot"
        style={{ backgroundColor: BRAND_ACCENT_HEX }}
      />
    </div>
  );
}
