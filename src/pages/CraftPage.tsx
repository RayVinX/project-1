// src/pages/CraftPage.tsx
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import {
  BRAND_ACCENT_HEX,
  MANIFESTO_SEGMENTS,
  METHODOLOGY_STEPS,
  t,
} from '../data/i18n';

export function CraftPage() {
  const lang = useSceneStore((s) => s.lang);
  const dir = useSceneStore((s) => s.dir);
  const scrollProgress = useSceneStore((s) => s.scrollProgress);
  const xrayCutLine = useSceneStore((s) => s.xrayCutLine);
  const setXrayCutLine = useSceneStore((s) => s.setXrayCutLine);
  const setCursor = useSceneStore((s) => s.setCursor);

  const [manualOverride, setManualOverride] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  // Sync scrollProgress into xrayCutLine when the user is scrolling without active manual drag override
  useEffect(() => {
    if (!manualOverride && scrollProgress > 0.01) {
      setXrayCutLine(scrollProgress);
    }
  }, [scrollProgress, manualOverride, setXrayCutLine]);

  const updateCutFromPointer = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const rawRatio = Math.max(
      0,
      Math.min(1, (clientX - rect.left) / Math.max(1, rect.width))
    );
    const normalized = dir === 'rtl' ? 1 - rawRatio : rawRatio;
    setManualOverride(true);
    setXrayCutLine(normalized);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateCutFromPointer(e.clientX);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateCutFromPointer(e.clientX);
  };

  const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore capture release error
    }
  };

  const effectiveProgress = Math.max(xrayCutLine, scrollProgress * 0.85);

  const activeLayerName =
    xrayCutLine < 0.34
      ? t(lang, 'meth.xray.shell')
      : xrayCutLine < 0.67
      ? t(lang, 'meth.xray.wireframe')
      : t(lang, 'meth.xray.core');

  const segments = MANIFESTO_SEGMENTS[lang];

  return (
    <div className="craft-route page-section">
      {/* Header & Architectural Blueprint Meta */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '32px',
          alignItems: 'end',
          marginBottom: '44px',
        }}
      >
        <div>
          <span className="label">{t(lang, 'meth.label')}</span>
          <h1
            className="display-lg"
            style={{ marginTop: '18px' }}
          >
            {lang === 'ar' ? (
              <>
                <span>تشخيص. تصميم. </span>
                <em>تنفيذ وقياس.</em>
              </>
            ) : (
              <>
                <span>Diagnose. Design. </span>
                <em>Execute & Measure.</em>
              </>
            )}
          </h1>
        </div>

        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            borderTop: '1px solid var(--line)',
            paddingTop: '14px',
            color: 'var(--taupe)',
          }}
        >
          <span>{t(lang, 'meth.xray.label')}</span>
          <span className="ltr" style={{ color: 'var(--accent)' }}>
            uCutLine: {(xrayCutLine * 100).toFixed(0)}% · uAccent:{' '}
            {BRAND_ACCENT_HEX}
          </span>
        </div>
      </div>

      {/* Interactive X-Ray Blueprint Cut Line Controller */}
      <section className="editorial-card" style={{ marginBottom: '48px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="mono" style={{ color: 'var(--accent)' }}>
              {t(lang, 'meth.xray.label')}
            </span>
            <span
              className="mono"
              style={{
                padding: '3px 10px',
                border: '1px solid var(--accent-line)',
                color: 'var(--bone)',
                fontSize: '10px',
              }}
            >
              {activeLayerName}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="mono ltr" style={{ color: 'var(--accent)' }}>
              uCutLine = {xrayCutLine.toFixed(2)} ({(xrayCutLine * 100).toFixed(0)}%)
            </span>
            {manualOverride && (
              <button
                type="button"
                className="mono"
                style={{
                  color: 'var(--taupe)',
                  textDecoration: 'underline',
                  fontSize: '10px',
                }}
                onClick={() => setManualOverride(false)}
              >
                {lang === 'ar' ? 'مزامنة مع التمرير' : 'Sync to Scroll'}
              </button>
            )}
          </div>
        </div>

        <p style={{ color: 'var(--taupe)', fontSize: '14px', marginBottom: '20px' }}>
          {t(lang, 'meth.xray.hint')}
        </p>

        {/* Tactile Drag / Scrub X-Ray Chamber Bar */}
        <div
          ref={trackRef}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerUp}
          onPointerEnter={() => setCursor('xray', 'Peel')}
          onPointerLeave={() => setCursor('default')}
          style={{
            position: 'relative',
            height: '44px',
            border: '1px solid var(--line)',
            background:
              'linear-gradient(90deg, rgba(5,5,7,0.92) 0%, rgba(34,5,11,0.78) 50%, rgba(214,178,124,0.22) 100%)',
            cursor: 'ew-resize',
            userSelect: 'none',
            touchAction: 'none',
            marginBottom: '14px',
            overflow: 'hidden',
          }}
        >
          {/* Active X-Ray Peel Fill */}
          <div
            style={{
              position: 'absolute',
              insetBlock: 0,
              insetInlineStart: 0,
              width: `${(xrayCutLine * 100).toFixed(1)}%`,
              background:
                'repeating-linear-gradient(90deg, rgba(214,178,124,0.12) 0px, rgba(214,178,124,0.12) 1px, transparent 1px, transparent 14px), rgba(214, 178, 124, 0.16)',
              borderInlineEnd: '2px solid var(--accent)',
              pointerEvents: 'none',
            }}
          />

          {/* Laser Cut Line Handle */}
          <div
            className="mono ltr"
            style={{
              position: 'absolute',
              top: '50%',
              insetInlineStart: `clamp(26px, ${(xrayCutLine * 100).toFixed(1)}%, calc(100% - 26px))`,
              transform: 'translate(-50%, -50%)',
              padding: '4px 8px',
              background: 'var(--accent)',
              color: 'var(--obsidian)',
              fontSize: '10px',
              fontWeight: 600,
              pointerEvents: 'none',
            }}
          >
            {(xrayCutLine * 100).toFixed(0)}%
          </div>
        </div>

        {/* Native accessible range slider synchronized with drag bar */}
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={xrayCutLine}
          aria-label={t(lang, 'meth.xray.label')}
          onChange={(e) => {
            setManualOverride(true);
            setXrayCutLine(parseFloat(e.target.value));
          }}
          onPointerEnter={() => setCursor('xray', 'Peel')}
          onPointerLeave={() => setCursor('default')}
          style={{
            width: '100%',
            accentColor: 'var(--accent)',
            cursor: 'ew-resize',
          }}
        />

        {/* 3 X-Ray State Presets (0% Exterior Shell -> 50% #D6B27C Wireframe -> 100% Volumetric Core) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            marginTop: '16px',
          }}
        >
          {[
            {
              key: 'shell',
              label: t(lang, 'meth.xray.shell'),
              spec: '0% — #050507 Obsidian Hull',
              target: 0.15,
              active: xrayCutLine < 0.34,
            },
            {
              key: 'wireframe',
              label: t(lang, 'meth.xray.wireframe'),
              spec: '50% — #D6B27C Structural Lattice',
              target: 0.5,
              active: xrayCutLine >= 0.34 && xrayCutLine < 0.67,
            },
            {
              key: 'core',
              label: t(lang, 'meth.xray.core'),
              spec: '100% — Volumetric Point Cloud Core',
              target: 0.92,
              active: xrayCutLine >= 0.67,
            },
          ].map((layer) => (
            <button
              key={layer.key}
              type="button"
              className={`chip mono${layer.active ? ' is-active' : ''}`}
              style={{
                justifyContent: 'space-between',
                width: '100%',
                padding: '10px 14px',
              }}
              onClick={() => {
                setManualOverride(true);
                setXrayCutLine(layer.target);
              }}
              onPointerEnter={() => setCursor('xray', 'Peel')}
              onPointerLeave={() => setCursor('default')}
            >
              <span>{layer.label}</span>
              <span className="ltr" style={{ fontSize: '9.5px', color: 'var(--taupe)' }}>
                {layer.spec}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Split-Screen 4 Execution Phases + Word-by-Word Illuminated Kinetic Manifesto */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '48px',
          alignItems: 'start',
        }}
      >
        {/* 4-Stage Methodology Timeline */}
        <ol style={{ display: 'grid', gap: '16px' }}>
          {METHODOLOGY_STEPS.map((step) => {
            const [minRange, maxRange] = step.scrubRange;
            const isInWindow =
              (xrayCutLine >= minRange &&
                (xrayCutLine < maxRange ||
                  (maxRange === 1.0 && xrayCutLine <= 1.0))) ||
              (scrollProgress >= minRange && scrollProgress < maxRange);

            const stageMidpoint = (minRange + maxRange) / 2;

            return (
              <li
                key={step.number}
                className="editorial-card"
                style={{
                  borderColor: isInWindow ? 'var(--accent)' : undefined,
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setManualOverride(true);
                  setXrayCutLine(stageMidpoint);
                }}
                onPointerEnter={() => setCursor('xray', 'Inspect')}
                onPointerLeave={() => setCursor('default')}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: '16px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px' }}>
                    <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                      {step.number}
                    </span>
                    <h2
                      style={{
                        fontFamily: 'var(--serif)',
                        fontSize: 'clamp(2.1rem, 3.4vw, 3.2rem)',
                        fontWeight: 400,
                      }}
                    >
                      {step.word[lang]}
                    </h2>
                  </div>

                  <span className="mono ltr" style={{ color: 'var(--taupe)', fontSize: '10px' }}>
                    [{(minRange * 100).toFixed(0)}% – {(maxRange * 100).toFixed(0)}%]
                  </span>
                </div>

                <p
                  style={{
                    color: 'var(--taupe)',
                    marginTop: '10px',
                    fontSize: '15px',
                  }}
                >
                  {step.description[lang]}
                </p>
              </li>
            );
          })}
        </ol>

        {/* Word-by-Word Illuminated Kinetic Manifesto */}
        <div className="editorial-card">
          <div
            className="mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              color: 'var(--taupe)',
              marginBottom: '20px',
              paddingBottom: '12px',
              borderBottom: '1px solid var(--line-soft)',
            }}
          >
            <span>
              {lang === 'ar' ? 'بيان التنفيذ والحوكمة' : 'Execution Manifesto'}
            </span>
            <span className="ltr" style={{ color: 'var(--accent)' }}>
              Illumination: {Math.round(effectiveProgress * 100)}%
            </span>
          </div>

          <p
            style={{
              fontFamily: 'var(--serif)',
              fontSize: 'clamp(1.65rem, 2.6vw, 2.65rem)',
              lineHeight: lang === 'ar' ? 1.65 : 1.2,
            }}
          >
            {segments.map((seg, segIdx) => {
              const segThreshold = segIdx / Math.max(1, segments.length);
              const isLit = effectiveProgress >= segThreshold * 0.85;

              if (seg.highlight) {
                return (
                  <b
                    key={segIdx}
                    style={{
                      color: 'var(--accent)',
                      fontWeight: 400,
                      textShadow: isLit
                        ? '0 0 24px rgba(214, 178, 124, 0.38)'
                        : 'none',
                      transition: 'color 0.35s, text-shadow 0.35s',
                    }}
                  >
                    {seg.text}
                  </b>
                );
              }

              // Split non-highlighted segment into words for progressive illumination
              const words = seg.text.split(' ');
              return (
                <span key={segIdx}>
                  {words.map((word, wIdx) => {
                    const globalRatio =
                      (segIdx + wIdx / Math.max(1, words.length)) /
                      segments.length;
                    const wordActive = effectiveProgress + 0.18 >= globalRatio;
                    return (
                      <span
                        key={wIdx}
                        style={{
                          color: wordActive
                            ? 'var(--bone)'
                            : 'rgba(243, 236, 226, 0.48)',
                          transition: 'color 0.3s',
                        }}
                      >
                        {word}
                        {wIdx < words.length - 1 ? ' ' : ''}
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </p>

          <div
            style={{
              marginTop: '28px',
              paddingTop: '18px',
              borderTop: '1px solid var(--line-soft)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <span className="mono" style={{ color: 'var(--taupe)' }}>
              {t(lang, 'menu.principleText')}
            </span>
            <Link
              to="/lab"
              className="chip mono"
              onPointerEnter={() => setCursor('view', 'Inspect')}
              onPointerLeave={() => setCursor('default')}
            >
              <span>{t(lang, 'nav.lab')} →</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
