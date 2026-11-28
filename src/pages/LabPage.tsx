// src/pages/LabPage.tsx
import { Link } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import {
  CLIENT_PATHWAYS,
  ENGAGEMENT_MODELS,
  getPracticeBySlug,
  PATHWAY_GLYPH_PATHS,
  t,
} from '../data/i18n';
import type { ClientPathway } from '../types/architecture';

function PathwayGlyphSvg({ glyph }: { glyph: ClientPathway['glyph'] }) {
  const spec = PATHWAY_GLYPH_PATHS[glyph];
  return (
    <svg className="path__glyph" viewBox="0 0 80 80" width={52} height={52} aria-hidden="true">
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

  return (
    <div className="lab-route page-section">
      {/* 03.1 — Three Client Pathways */}
      <section style={{ marginBottom: '72px' }}>
        <span className="label">{t(lang, 'path.label')}</span>
        <h1 className="display-lg" style={{ margin: '18px 0 14px' }} aria-label={t(lang, 'path.titleAria')}>
          <span>{t(lang, 'path.title.l1')} </span>
          <em>{t(lang, 'path.title.em')}</em>
        </h1>
        <p style={{ color: 'var(--taupe)', marginBottom: '36px' }}>{t(lang, 'lab.hint')}</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <span className="mono" style={{ color: 'var(--accent)' }}>
                    {localizedNum}
                  </span>
                  <PathwayGlyphSvg glyph={pathway.glyph} />
                </div>

                <h2 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(2.4rem, 4vw, 3.6rem)', fontWeight: 400, marginBottom: '10px' }}>
                  <em>{pathway.title[lang]}</em>
                </h2>
                <p style={{ color: 'var(--taupe)', fontSize: '15px', marginBottom: '22px' }}>
                  {pathway.description[lang]}
                </p>

                <div style={{ borderTop: '1px solid var(--line-soft)', paddingTop: '14px' }}>
                  <span className="mono" style={{ color: 'var(--taupe)', display: 'block', marginBottom: '10px' }}>
                    {t(lang, 'path.recommended')}
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {pathway.recommendedPractices.map((slug) => {
                      const pr = getPracticeBySlug(slug);
                      if (!pr) return null;
                      return (
                        <Link key={slug} to={`/work/${slug}`} className="chip mono">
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

      {/* 03.2 — Engagement Models */}
      <section>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', alignItems: 'baseline', marginBottom: '32px' }}>
          <span className="label">{t(lang, 'eng.label')}</span>
          <p style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(1.6rem, 2.4vw, 2.2rem)' }}>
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
                  gridTemplateColumns: '4rem 1fr 1.4fr',
                  gap: '20px',
                  alignItems: 'baseline',
                  borderColor: isSelected ? 'var(--accent)' : undefined,
                  cursor: 'pointer',
                }}
                onClick={() => setActiveLabArtifactId(model.slug)}
              >
                <span className="mono" style={{ color: 'var(--accent)', fontSize: '14px' }}>
                  {model.code}
                </span>
                <h3 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(1.65rem, 2.4vw, 2.25rem)', fontWeight: 400 }}>
                  {model.title[lang]}
                </h3>
                <p style={{ color: 'var(--taupe)', fontSize: '15px' }}>{model.description[lang]}</p>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
