// src/pages/CraftPage.tsx
import { useSceneStore } from '../store/useSceneStore';
import { MANIFESTO_SEGMENTS, METHODOLOGY_STEPS, t } from '../data/i18n';

export function CraftPage() {
  const lang = useSceneStore((s) => s.lang);
  const xrayCutLine = useSceneStore((s) => s.xrayCutLine);
  const setXrayCutLine = useSceneStore((s) => s.setXrayCutLine);
  const setCursor = useSceneStore((s) => s.setCursor);

  const activeStepIndex = Math.min(
    METHODOLOGY_STEPS.length - 1,
    Math.floor(xrayCutLine * METHODOLOGY_STEPS.length)
  );

  return (
    <div className="craft-route page-section">
      <div style={{ marginBottom: '40px' }}>
        <span className="label">{t(lang, 'meth.label')}</span>
      </div>

      {/* Interactive X-Ray Blueprint Inspector */}
      <section className="editorial-card" style={{ marginBottom: '48px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '18px' }}>
          <span className="mono" style={{ color: 'var(--accent)' }}>
            {t(lang, 'meth.xray.label')}
          </span>
          <span className="mono ltr" style={{ color: 'var(--taupe)' }}>
            uCutLine: {(xrayCutLine * 100).toFixed(0)}%
          </span>
        </div>
        <p style={{ color: 'var(--taupe)', fontSize: '14px', marginBottom: '20px' }}>
          {t(lang, 'meth.xray.hint')}
        </p>

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={xrayCutLine}
          aria-label={t(lang, 'meth.xray.label')}
          onChange={(e) => setXrayCutLine(parseFloat(e.target.value))}
          onPointerEnter={() => setCursor('xray', 'Peel')}
          onPointerLeave={() => setCursor('default')}
          style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'ew-resize' }}
        />

        <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px', color: 'var(--taupe)' }}>
          <span style={{ color: xrayCutLine < 0.34 ? 'var(--accent)' : undefined }}>
            {t(lang, 'meth.xray.shell')}
          </span>
          <span style={{ color: xrayCutLine >= 0.34 && xrayCutLine < 0.67 ? 'var(--accent)' : undefined }}>
            {t(lang, 'meth.xray.wireframe')}
          </span>
          <span style={{ color: xrayCutLine >= 0.67 ? 'var(--accent)' : undefined }}>
            {t(lang, 'meth.xray.core')}
          </span>
        </div>
      </section>

      {/* 4 Execution Phases + Kinetic Manifesto */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', alignItems: 'start' }}>
        <ol style={{ display: 'grid', gap: '16px' }}>
          {METHODOLOGY_STEPS.map((step, idx) => {
            const isActive = idx === activeStepIndex;
            return (
              <li
                key={step.number}
                className="editorial-card"
                style={{
                  borderColor: isActive ? 'var(--accent)' : undefined,
                  cursor: 'pointer',
                }}
                onClick={() => setXrayCutLine((idx + 0.5) / METHODOLOGY_STEPS.length)}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '18px' }}>
                  <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                    {step.number}
                  </span>
                  <h2 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(2rem, 3.4vw, 3.2rem)', fontWeight: 400 }}>
                    {step.word[lang]}
                  </h2>
                </div>
                <p style={{ color: 'var(--taupe)', marginTop: '8px', fontSize: '14.5px' }}>
                  {step.description[lang]}
                </p>
              </li>
            );
          })}
        </ol>

        <div className="editorial-card">
          <p
            style={{
              fontFamily: 'var(--serif)',
              fontSize: 'clamp(1.65rem, 2.7vw, 2.75rem)',
              lineHeight: lang === 'ar' ? 1.65 : 1.18,
            }}
          >
            {MANIFESTO_SEGMENTS[lang].map((seg, i) =>
              seg.highlight ? (
                <b key={i} style={{ color: 'var(--accent)', fontWeight: 400 }}>
                  {seg.text}
                </b>
              ) : (
                <span key={i}>{seg.text}</span>
              )
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
