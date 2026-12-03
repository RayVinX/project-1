// src/pages/WorkDetailPage.tsx
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import {
  BRAND_ACCENT_HEX,
  CLIENT_PATHWAYS,
  getPracticeBySlug,
  PRACTICES,
  t,
} from '../data/i18n';
import { BespokeStudySvg } from './WorkPage';

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

export function WorkDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const lang = useSceneStore((s) => s.lang);
  const scrollProgress = useSceneStore((s) => s.scrollProgress);
  const setActiveLabArtifactId = useSceneStore((s) => s.setActiveLabArtifactId);
  const setTransitionState = useSceneStore((s) => s.setTransitionState);
  const setCursor = useSceneStore((s) => s.setCursor);

  const [focusedDisciplineId, setFocusedDisciplineId] = useState<string | null>(
    null
  );

  const practice = getPracticeBySlug(slug);
  if (!practice) {
    return <Navigate to="/work" replace />;
  }

  const currentIndex = PRACTICES.findIndex((p) => p.slug === practice.slug);
  const nextPractice = PRACTICES[(currentIndex + 1) % PRACTICES.length];
  const prevPractice =
    PRACTICES[(currentIndex - 1 + PRACTICES.length) % PRACTICES.length];

  const recommendedPathways = CLIENT_PATHWAYS.filter((pw) =>
    pw.recommendedPractices.includes(practice.slug)
  );

  const handleTransitionLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetPath: string,
    afterAction?: () => void
  ) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey
    ) {
      return;
    }
    e.preventDefault();
    afterAction?.();
    setTransitionState(true, 0.45);
    const doc = document as ViewTransitionDocument;
    if (typeof doc.startViewTransition === 'function') {
      try {
        const vt = doc.startViewTransition(() => {
          navigate(targetPath);
        });
        vt.finished.finally(() => setTransitionState(false, 0));
      } catch {
        navigate(targetPath);
        window.setTimeout(() => setTransitionState(false, 0), 420);
      }
    } else {
      navigate(targetPath);
      window.setTimeout(() => setTransitionState(false, 0), 420);
    }
  };

  const activeDisciplineByScroll =
    practice.disciplines[
      Math.min(
        practice.disciplines.length - 1,
        Math.floor(scrollProgress * practice.disciplines.length)
      )
    ];

  const activeDisciplineId =
    focusedDisciplineId ?? activeDisciplineByScroll?.id ?? practice.disciplines[0].id;

  return (
    <div className="work-detail-route page-section">
      {/* Top Breadcrumb & Practice Switcher Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '36px',
          paddingBottom: '18px',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <Link
          to="/work"
          className="link-quiet"
          onClick={(e) => handleTransitionLink(e, '/work')}
          onPointerEnter={() => setCursor('hover', 'Go')}
          onPointerLeave={() => setCursor('default')}
        >
          <span>{t(lang, 'prac.backToWork')}</span>
        </Link>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {PRACTICES.map((p) => {
            const isCurrent = p.slug === practice.slug;
            return (
              <Link
                key={p.id}
                to={`/work/${p.slug}`}
                className={`chip mono${isCurrent ? ' is-active' : ''}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={(e) => handleTransitionLink(e, `/work/${p.slug}`)}
                onPointerEnter={() => setCursor('hover', 'Go')}
                onPointerLeave={() => setCursor('default')}
              >
                <span>{p.shortName[lang]}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Asymmetric Split-Screen Hero & Deep-Dive Column */}
      <div
        className="work-detail-split m-hero"
        style={{
          display: 'grid',
          minHeight: '52vh',
          alignContent: 'center',
          marginBottom: '56px',
        }}
      >
        {/* Editorial Column (Start side: Left in LTR, Right in RTL) */}
        <div>
          <span className="label">
            {practice.subtitle[lang]}
          </span>
          <h1 className="display-lg" style={{ margin: '18px 0' }}>
            {practice.title[lang]}
          </h1>
          <p
            style={{
              color: 'var(--taupe)',
              fontSize: '20px',
              maxWidth: '46ch',
              marginBottom: '32px',
            }}
          >
            {practice.description[lang]}
          </p>

          {/* Recommended Client Pathways Cross-Links to /lab */}
          <div
            style={{ borderTop: '1px solid var(--line)', paddingTop: '20px', maxWidth: '46ch' }}
          >
            <span
              className="mono"
              style={{
                color: 'var(--taupe)',
                display: 'block',
                marginBottom: '12px',
              }}
            >
              {t(lang, 'path.label')}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {recommendedPathways.map((pw) => (
                <Link
                  key={pw.id}
                  to="/lab"
                  className="chip mono"
                  onClick={(e) =>
                    handleTransitionLink(e, '/lab', () =>
                      setActiveLabArtifactId(pw.id)
                    )
                  }
                  onPointerEnter={() => setCursor('view', 'Inspect')}
                  onPointerLeave={() => setCursor('default')}
                >
                  <span>{pw.title[lang]}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Detailed Disciplines Breakdown Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: '24px',
        }}
      >
        {practice.disciplines.map((disc, idx) => {
          const isFocused = activeDisciplineId === disc.id;
          return (
            <article
              key={disc.id}
              className="editorial-card"
              style={{
                borderColor: isFocused ? 'var(--accent)' : undefined,
                cursor: 'pointer',
              }}
              onClick={() => setFocusedDisciplineId(disc.id)}
              onPointerEnter={() => setCursor('view', 'Inspect')}
              onPointerLeave={() => setCursor('default')}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                  {disc.indexLabel}
                </span>
              </div>

              <h2
                style={{
                  fontFamily: 'var(--serif)',
                  fontSize: '2.15rem',
                  fontWeight: 400,
                  margin: '12px 0 6px',
                }}
              >
                {disc.title[lang]}
              </h2>

              <p
                style={{
                  fontFamily: 'var(--serif)',
                  fontStyle: 'italic',
                  color: 'var(--taupe)',
                  marginBottom: '18px',
                }}
              >
                {disc.summary[lang]}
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
                    color: 'var(--accent)',
                    display: 'block',
                    marginBottom: '10px',
                  }}
                >
                  {t(lang, 'prac.deliverables')}
                </span>
                <ul style={{ display: 'grid', gap: '8px', fontSize: '18px', lineHeight: 1.5 }}>
                  {disc.deliverables[lang].map((d, i) => (
                    <li
                      key={i}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1.8rem 1fr',
                        alignItems: 'baseline',
                      }}
                    >
                      <span className="mono ltr" style={{ color: 'var(--accent)', fontSize: '15px' }}>
                        0{i + 1}
                      </span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>

      {/* Previous / Next Practice Portal Navigation */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginTop: '56px',
          paddingTop: '24px',
          borderTop: '1px solid var(--line)',
        }}
      >
        <Link
          to={`/work/${prevPractice.slug}`}
          className="link-quiet"
          onClick={(e) => handleTransitionLink(e, `/work/${prevPractice.slug}`)}
          onPointerEnter={() => setCursor('hover', 'Go')}
          onPointerLeave={() => setCursor('default')}
        >
          <span aria-hidden="true">{lang === 'ar' ? '→' : '←'}</span>
          <span>{prevPractice.title[lang]}</span>
        </Link>

        <Link
          to="/contact"
          className="btn-primary"
          onClick={(e) => handleTransitionLink(e, '/contact')}
          onPointerEnter={() => setCursor('hover', 'Go')}
          onPointerLeave={() => setCursor('default')}
        >
          <span>{t(lang, 'hero.cta.contact')}</span>
        </Link>

        <Link
          to={`/work/${nextPractice.slug}`}
          className="link-quiet"
          onClick={(e) => handleTransitionLink(e, `/work/${nextPractice.slug}`)}
          onPointerEnter={() => setCursor('view', 'Explore')}
          onPointerLeave={() => setCursor('default')}
        >
          <span>{nextPractice.title[lang]}</span>
          <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span>
        </Link>
      </div>
    </div>
  );
}
