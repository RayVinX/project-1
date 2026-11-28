// src/pages/LabPage.tsx
import { Link } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import {
  BRAND_ACCENT_HEX,
  CLIENT_PATHWAYS,
  ENGAGEMENT_MODELS,
  getPracticeBySlug,
  PATHWAY_GLYPH_PATHS,
  PRACTICES,
  t,
} from '../data/i18n';
import type { ClientPathway } from '../types/architecture';

function PathwayGlyphSvg({
  glyph,
  size = 52,
}: {
  glyph: ClientPathway['glyph'];
  size?: number;
}) {
  const spec = PATHWAY_GLYPH_PATHS[glyph];
  return (
    <svg
      className="path__glyph"
      viewBox="0 0 80 80"
      width={size}
      height={size}
      aria-hidden="true"
    >
      {spec.paths.map((d, i) => (
        <path key={`p-${i}`} d={d} />
      ))}
      {spec.circles?.map((c, i) => (
        <circle
          key={`c-${i}`}
          cx={c.cx}
          cy={c.cy}
          r={c.r}
          className={c.fill ? 'fill' : undefined}
        />
      ))}
    </svg>
  );
}

export function LabPage() {
  const lang = useSceneStore((s) => s.lang);
  const activeLabArtifactId = useSceneStore((s) => s.activeLabArtifactId);
  const setActiveLabArtifactId = useSceneStore((s) => s.setActiveLabArtifactId);
  const setCursor = useSceneStore((s) => s.setCursor);

  const selectedPathway = CLIENT_PATHWAYS.find(
    (p) => p.id === activeLabArtifactId
  );
  const selectedModel = ENGAGEMENT_MODELS.find(
    (m) => m.slug === activeLabArtifactId
  );

  const activeArtifactTitle = selectedPathway
    ? `${selectedPathway.numberLabel} · ${selectedPathway.title[lang]}`
    : selectedModel
    ? `${selectedModel.code} · ${selectedModel.title[lang]}`
    : `${CLIENT_PATHWAYS[0].numberLabel} · ${CLIENT_PATHWAYS[0].title[lang]}`;

  const activeArtifactDescription = selectedPathway
    ? selectedPathway.description[lang]
    : selectedModel
    ? selectedModel.description[lang]
    : CLIENT_PATHWAYS[0].description[lang];

  const activeRecommendedSlugs = selectedPathway
    ? selectedPathway.recommendedPractices
    : PRACTICES.map((p) => p.slug);

  const cycleNextArtifact = () => {
    const allIds: string[] = [
      ...CLIENT_PATHWAYS.map((p) => p.id),
      ...ENGAGEMENT_MODELS.map((m) => m.slug),
    ];
    const currIdx = allIds.indexOf(activeLabArtifactId ?? 'P-01');
    const nextId = allIds[(currIdx + 1) % allIds.length];
    setActiveLabArtifactId(nextId);
  };

  return (
    <div className="lab-route page-section">
      {/* Interactive Physics Control Dock & Active Artifact Inspector HUD */}
      <section className="editorial-card" style={{ marginBottom: '48px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '20px',
            paddingBottom: '16px',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <div>
            <span className="label">
              {lang === 'ar'
                ? 'مختبر الفيزياء التفاعلي — 07 نماذج'
                : 'Tactile Physics Sandbox — 07 Artifacts'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="mono ltr" style={{ color: 'var(--accent)' }}>
              Active ID: {activeLabArtifactId ?? 'P-01'} · uAccent:{' '}
              {BRAND_ACCENT_HEX}
            </span>
            <button
              type="button"
              className="chip mono"
              style={{ padding: '6px 12px', fontSize: '10.5px' }}
              onClick={cycleNextArtifact}
              onPointerEnter={() => setCursor('drag', 'Play')}
              onPointerLeave={() => setCursor('default')}
            >
              <span>
                {lang === 'ar' ? 'نبضة المجسّم التالي ↻' : 'Impulse Next Artifact ↻'}
              </span>
            </button>
          </div>
        </div>

        {/* 7 Artifact Quick-Select Dock (3 Pathways + 4 Engagement Models) */}
        <div
          role="toolbar"
          aria-label="Physics Sandbox Artifacts"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '24px',
          }}
        >
          {CLIENT_PATHWAYS.map((pw) => {
            const isSelected = activeLabArtifactId === pw.id;
            return (
              <button
                key={pw.id}
                type="button"
                className={`chip mono${isSelected ? ' is-active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => setActiveLabArtifactId(pw.id)}
                onPointerEnter={() => setCursor('view', 'Inspect')}
                onPointerLeave={() => setCursor('default')}
              >
                <span className="ltr" style={{ color: 'var(--accent)' }}>
                  {pw.id}
                </span>
                <span>{pw.title[lang]}</span>
              </button>
            );
          })}

          {ENGAGEMENT_MODELS.map((em) => {
            const isSelected = activeLabArtifactId === em.slug;
            return (
              <button
                key={em.slug}
                type="button"
                className={`chip mono${isSelected ? ' is-active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => setActiveLabArtifactId(em.slug)}
                onPointerEnter={() => setCursor('view', 'Inspect')}
                onPointerLeave={() => setCursor('default')}
              >
                <span className="ltr" style={{ color: 'var(--accent)' }}>
                  {em.code}
                </span>
                <span>{em.title[lang]}</span>
              </button>
            );
          })}
        </div>

        {/* Live Telemetry Readout of Currently Selected Artifact */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '24px',
            alignItems: 'center',
            paddingTop: '16px',
            borderTop: '1px solid var(--line-soft)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {selectedPathway ? (
              <div
                style={{
                  padding: '12px',
                  border: '1px solid var(--accent-line)',
                  background: 'rgba(5, 5, 7, 0.6)',
                }}
              >
                <PathwayGlyphSvg glyph={selectedPathway.glyph} size={56} />
              </div>
            ) : (
              <div
                className="mono ltr"
                style={{
                  width: '80px',
                  height: '80px',
                  display: 'grid',
                  placeItems: 'center',
                  border: '1px solid var(--accent-line)',
                  background: 'rgba(5, 5, 7, 0.6)',
                  fontSize: '1.8rem',
                  color: 'var(--accent)',
                }}
              >
                {selectedModel?.code ?? 'A'}
              </div>
            )}

            <div>
              <span className="mono" style={{ color: 'var(--accent)' }}>
                {selectedPathway
                  ? t(lang, 'path.label')
                  : t(lang, 'eng.label')}
              </span>
              <h2
                style={{
                  fontFamily: 'var(--serif)',
                  fontSize: 'clamp(1.9rem, 3vw, 2.6rem)',
                  fontWeight: 400,
                  margin: '4px 0',
                }}
              >
                {activeArtifactTitle}
              </h2>
              <p style={{ color: 'var(--taupe)', fontSize: '14.5px' }}>
                {activeArtifactDescription}
              </p>
            </div>
          </div>

          <div>
            <span
              className="mono"
              style={{
                color: 'var(--taupe)',
                display: 'block',
                marginBottom: '10px',
              }}
            >
              {t(lang, 'path.recommended')}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {activeRecommendedSlugs.map((slug) => {
                const pr = getPracticeBySlug(slug);
                if (!pr) return null;
                return (
                  <Link
                    key={slug}
                    to={`/work/${slug}`}
                    className="chip mono"
                    onPointerEnter={() => setCursor('view', 'Explore')}
                    onPointerLeave={() => setCursor('default')}
                  >
                    <span className="ltr" style={{ color: 'var(--accent)' }}>
                      {pr.id}
                    </span>
                    <span>{pr.title[lang]}</span>
                    <i>↗</i>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 03.1 — Three Client Pathways */}
      <section style={{ marginBottom: '72px' }}>
        <span className="label">{t(lang, 'path.label')}</span>
        <h1
          className="display-lg"
          style={{ margin: '18px 0 14px' }}
          aria-label={t(lang, 'path.titleAria')}
        >
          <span>{t(lang, 'path.title.l1')} </span>
          <em>{t(lang, 'path.title.em')}</em>
        </h1>
        <p style={{ color: 'var(--taupe)', marginBottom: '36px' }}>
          {t(lang, 'lab.hint')}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
          }}
        >
          {CLIENT_PATHWAYS.map((pathway, idx) => {
            const isSelected = activeLabArtifactId === pathway.id;
            const localizedNum = t(lang, `path.n${idx + 1}`);
            return (
              <article
                key={pathway.id}
                className="editorial-card"
                style={{
                  borderColor: isSelected ? 'var(--accent)' : undefined,
                  cursor: 'pointer',
                }}
                onClick={() => setActiveLabArtifactId(pathway.id)}
                onPointerEnter={() => setCursor('view', 'Inspect')}
                onPointerLeave={() => setCursor('default')}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px',
                  }}
                >
                  <div>
                    <span
                      className="mono"
                      style={{ color: 'var(--accent)', display: 'block' }}
                    >
                      {localizedNum}
                    </span>
                    <span
                      className="mono ltr"
                      style={{ color: 'var(--taupe)', fontSize: '10px' }}
                    >
                      GLYPH: {pathway.glyph.toUpperCase()}
                    </span>
                  </div>
                  <PathwayGlyphSvg glyph={pathway.glyph} />
                </div>

                <h2
                  style={{
                    fontFamily: 'var(--serif)',
                    fontSize: 'clamp(2.4rem, 4vw, 3.6rem)',
                    fontWeight: 400,
                    marginBottom: '10px',
                  }}
                >
                  <em>{pathway.title[lang]}</em>
                </h2>
                <p
                  style={{
                    color: 'var(--taupe)',
                    fontSize: '15px',
                    marginBottom: '22px',
                  }}
                >
                  {pathway.description[lang]}
                </p>

                <div
                  style={{
                    borderTop: '1px solid var(--line-soft)',
                    paddingTop: '14px',
                  }}
                >
                  <span
                    className="mono"
                    style={{
                      color: 'var(--taupe)',
                      display: 'block',
                      marginBottom: '10px',
                    }}
                  >
                    {t(lang, 'path.recommended')}
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {pathway.recommendedPractices.map((slug) => {
                      const pr = getPracticeBySlug(slug);
                      if (!pr) return null;
                      return (
                        <Link
                          key={slug}
                          to={`/work/${slug}`}
                          className="chip mono"
                          onClick={(e) => e.stopPropagation()}
                          onPointerEnter={() => setCursor('view', 'Explore')}
                          onPointerLeave={() => setCursor('default')}
                        >
                          <span className="ltr">{pr.id}</span>
                          <span>{pr.shortName[lang]}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 03.2 — Four Engagement Models Matrix */}
      <section>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            alignItems: 'baseline',
            marginBottom: '32px',
          }}
        >
          <span className="label">{t(lang, 'eng.label')}</span>
          <p
            style={{
              fontFamily: 'var(--serif)',
              fontSize: 'clamp(1.6rem, 2.4vw, 2.2rem)',
            }}
          >
            {t(lang, 'eng.sub')}
          </p>
        </div>

        <ol style={{ display: 'grid', gap: '14px' }}>
          {ENGAGEMENT_MODELS.map((model) => {
            const isSelected = activeLabArtifactId === model.slug;
            return (
              <li
                key={model.slug}
                className="editorial-card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '20px',
                  alignItems: 'center',
                  borderColor: isSelected ? 'var(--accent)' : undefined,
                  cursor: 'pointer',
                }}
                onClick={() => setActiveLabArtifactId(model.slug)}
                onPointerEnter={() => setCursor('view', 'Inspect')}
                onPointerLeave={() => setCursor('default')}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '18px' }}>
                  <span
                    className="mono ltr"
                    style={{ color: 'var(--accent)', fontSize: '15px' }}
                  >
                    {model.code}
                  </span>
                  <h3
                    style={{
                      fontFamily: 'var(--serif)',
                      fontSize: 'clamp(1.65rem, 2.4vw, 2.25rem)',
                      fontWeight: 400,
                    }}
                  >
                    {model.title[lang]}
                  </h3>
                </div>

                <p style={{ color: 'var(--taupe)', fontSize: '15px' }}>
                  {model.description[lang]}
                </p>

                <div style={{ justifySelf: 'end' }}>
                  <Link
                    to="/contact"
                    className="chip mono"
                    onClick={(e) => e.stopPropagation()}
                    onPointerEnter={() => setCursor('hover', 'Go')}
                    onPointerLeave={() => setCursor('default')}
                  >
                    <span>{t(lang, 'nav.contact')} ↗</span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
