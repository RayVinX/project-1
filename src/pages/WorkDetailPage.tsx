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
          className="chip mono"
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
                style={{ padding: '7px 13px', fontSize: '10.5px' }}
                onClick={(e) => handleTransitionLink(e, `/work/${p.slug}`)}
                onPointerEnter={() => setCursor('hover', 'Go')}
                onPointerLeave={() => setCursor('default')}
              >
                <span className="ltr">{p.id}</span>
                <span>{p.shortName[lang]}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Asymmetric Split-Screen Hero & Deep-Dive Column */}
      <div
        className="work-detail-split"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '48px',
          alignItems: 'start',
          marginBottom: '56px',
        }}
      >
        {/* Editorial Column (Start side: Left in LTR, Right in RTL) */}
        <div>
          <span className="label">
            {practice.id} — {practice.subtitle[lang]}
          </span>
          <h1 className="display-lg" style={{ margin: '18px 0' }}>
            {practice.title[lang]}
          </h1>
          <p
            style={{
              color: 'var(--taupe)',
              fontSize: '16px',
              maxWidth: '52ch',
              marginBottom: '28px',
            }}
          >
            {practice.description[lang]}
          </p>

          {/* Discipline Node Selector Pills */}
          <div style={{ marginBottom: '28px' }}>
            <span
              className="mono"
              style={{
                color: 'var(--taupe)',
                display: 'block',
                marginBottom: '12px',
              }}
            >
              0{practice.disciplines.length} {t(lang, 'prac.disciplines')} ·{' '}
              {lang === 'ar'
                ? 'اضغط لفحص المخرجات'
                : 'Select node to inspect deliverables'}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {practice.disciplines.map((d) => {
                const isNodeActive = activeDisciplineId === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    className={`chip mono${isNodeActive ? ' is-active' : ''}`}
                    onClick={() => setFocusedDisciplineId(d.id)}
                    onPointerEnter={() => setCursor('view', 'Inspect')}
                    onPointerLeave={() => setCursor('default')}
                  >
                    <span className="ltr" style={{ color: 'var(--accent)' }}>
                      {d.indexLabel}
                    </span>
                    <span>{d.title[lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recommended Client Pathways Cross-Links to /lab */}
          <div
            className="editorial-card"
            style={{ padding: '20px 24px', borderColor: 'var(--line)' }}
          >
            <span
              className="mono"
              style={{
                color: 'var(--accent)',
                display: 'block',
                marginBottom: '12px',
              }}
            >
              {t(lang, 'path.recommended')} → /lab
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
                  <span className="ltr" style={{ color: 'var(--accent)' }}>
                    {pw.numberLabel}
                  </span>
                  <span>{pw.title[lang]}</span>
                  <i>↗</i>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* 3D Sculpture Viewport Frame & Bespoke Geometric Study Plate (End side) */}
        <aside
          className="editorial-card"
          style={{
            maxWidth: '380px',
            width: '100%',
            justifySelf: 'end',
          }}
        >
          <div
            className="mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              color: 'var(--taupe)',
              marginBottom: '12px',
              fontSize: '10.5px',
            }}
          >
            <span>
              {t(lang, 'prac.fig')} {practice.id} — {practice.figureCaption[lang]}
            </span>
            <span className="ltr">uAccent: {BRAND_ACCENT_HEX}</span>
          </div>

          <div
            style={{
              aspectRatio: '1 / 1',
              marginBottom: '14px',
              border: '1px solid var(--line-soft)',
              padding: '16px',
              background: 'rgba(5, 5, 7, 0.52)',
            }}
          >
            <BespokeStudySvg studyId={practice.figureId} />
          </div>

          <div
            className="mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: 'var(--accent)',
              borderTop: '1px solid var(--line-soft)',
              paddingTop: '12px',
            }}
          >
            <span>
              {lang === 'ar' ? 'نموذج ثلاثي الأبعاد حي' : '3D Sculpture Study'}
            </span>
            <span className="ltr">
              Node {activeDisciplineId} / 14 · {(scrollProgress * 100).toFixed(0)}%
            </span>
          </div>
        </aside>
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
                <span className="mono ltr" style={{ color: 'var(--taupe)', fontSize: '10px' }}>
                  NODE 0{idx + 1} / 0{practice.disciplines.length}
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
                  {t(lang, 'prac.deliverables')} (0{disc.deliverables[lang].length})
                </span>
                <ul style={{ display: 'grid', gap: '8px', fontSize: '14px' }}>
                  {disc.deliverables[lang].map((d, i) => (
                    <li
                      key={i}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1.8rem 1fr',
                        alignItems: 'baseline',
                      }}
                    >
                      <span className="mono ltr" style={{ color: 'var(--accent)', fontSize: '10.5px' }}>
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
          className="chip mono"
          onClick={(e) => handleTransitionLink(e, `/work/${prevPractice.slug}`)}
          onPointerEnter={() => setCursor('hover', 'Go')}
          onPointerLeave={() => setCursor('default')}
        >
          <span>
            ← {t(lang, 'prac.prevPractice')}: ({prevPractice.id}){' '}
            {prevPractice.title[lang]}
          </span>
        </Link>

        <Link
          to="/contact"
          className="chip mono"
          onClick={(e) => handleTransitionLink(e, '/contact')}
          onPointerEnter={() => setCursor('hover', 'Go')}
          onPointerLeave={() => setCursor('default')}
        >
          <span>{t(lang, 'con.label')} ↗</span>
        </Link>

        <Link
          to={`/work/${nextPractice.slug}`}
          className="chip is-active mono"
          onClick={(e) => handleTransitionLink(e, `/work/${nextPractice.slug}`)}
          onPointerEnter={() => setCursor('view', 'Explore')}
          onPointerLeave={() => setCursor('default')}
        >
          <span>
            {t(lang, 'prac.nextPractice')}: ({nextPractice.id}){' '}
            {nextPractice.title[lang]} →
          </span>
        </Link>
      </div>
    </div>
  );
}
