// src/pages/WorkPage.tsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import {
  ALL_DISCIPLINES,
  BESPOKE_SVG_STUDIES,
  CLIENT_PATHWAYS,
  PRACTICES,
  t,
} from '../data/i18n';
import type { BespokeStudyId, PracticeSlug } from '../types/architecture';

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

export function BespokeStudySvg({ studyId }: { studyId: BespokeStudyId }) {
  const spec = BESPOKE_SVG_STUDIES[studyId];
  return (
    <svg className="art" viewBox={spec.viewBox} aria-hidden="true">
      {spec.rects?.map((r, i) => (
        <rect
          key={`r-${i}`}
          x={r.x}
          y={r.y}
          width={r.width}
          height={r.height}
          className={r.faint ? 'faint' : undefined}
          transform={r.rotate ? `rotate(${r.rotate} 150 150)` : undefined}
          style={{ animationDelay: `${r.delay * 35}ms` }}
        />
      ))}
      {spec.circles?.map((c, i) => (
        <circle
          key={`c-${i}`}
          cx={c.cx}
          cy={c.cy}
          r={c.r}
          className={c.fill ? 'fill' : undefined}
          style={{ animationDelay: `${c.delay * 35}ms` }}
        />
      ))}
      {spec.paths?.map((p, i) => (
        <path
          key={`p-${i}`}
          d={p.d}
          style={{ animationDelay: `${p.delay * 35}ms` }}
        />
      ))}
      {spec.lines?.map((l, i) => (
        <line
          key={`l-${i}`}
          x1={l.x1}
          y1={l.y1}
          x2={l.x2}
          y2={l.y2}
          className={l.faint ? 'faint' : undefined}
          style={{ animationDelay: `${l.delay * 35}ms` }}
        />
      ))}
    </svg>
  );
}

export function WorkPage() {
  const navigate = useNavigate();

  const lang = useSceneStore((s) => s.lang);
  const activeFilterPractice = useSceneStore((s) => s.activeFilterPractice);
  const scrollProgress = useSceneStore((s) => s.scrollProgress);
  const setActiveFilterPractice = useSceneStore((s) => s.setActiveFilterPractice);
  const setActiveLabArtifactId = useSceneStore((s) => s.setActiveLabArtifactId);
  const setTransitionState = useSceneStore((s) => s.setTransitionState);
  const setCursor = useSceneStore((s) => s.setCursor);

  const [expandedDisciplineId, setExpandedDisciplineId] = useState<string | null>(
    '01'
  );

  const visiblePractices =
    activeFilterPractice === 'all'
      ? PRACTICES
      : PRACTICES.filter((p) => p.slug === activeFilterPractice);

  const handleFilterChange = (filter: PracticeSlug | 'all') => {
    if (activeFilterPractice === filter) return;
    const doc = document as ViewTransitionDocument;
    if (typeof doc.startViewTransition === 'function') {
      try {
        doc.startViewTransition(() => {
          setActiveFilterPractice(filter);
        });
      } catch {
        setActiveFilterPractice(filter);
      }
    } else {
      setActiveFilterPractice(filter);
    }
  };

  const handleMorphToDetail = (
    e: React.MouseEvent<HTMLElement>,
    slug: PracticeSlug
  ) => {
    if (
      e.defaultPrevented ||
      ('button' in e && e.button !== 0) ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey
    ) {
      return;
    }
    e.preventDefault();
    setTransitionState(true, 0.45);
    const doc = document as ViewTransitionDocument;
    const targetUrl = `/work/${slug}`;
    if (typeof doc.startViewTransition === 'function') {
      try {
        const vt = doc.startViewTransition(() => {
          navigate(targetUrl);
        });
        vt.finished.finally(() => setTransitionState(false, 0));
      } catch {
        navigate(targetUrl);
        window.setTimeout(() => setTransitionState(false, 0), 420);
      }
    } else {
      navigate(targetUrl);
      window.setTimeout(() => setTransitionState(false, 0), 420);
    }
  };

  const visibleDisciplineCount = visiblePractices.reduce(
    (acc, p) => acc + p.disciplines.length,
    0
  );

  return (
    <div className="work-route page-section">
      {/* Ecosystem Header */}
      <div
        className="reading-col"
        style={{
          display: 'grid',
          gap: '24px',
          marginBottom: '40px',
        }}
      >
        <div>
          <span className="label">{t(lang, 'prac.label')}</span>
          <h1
            className="display-lg"
            style={{ marginTop: '20px' }}
            aria-label={t(lang, 'prac.titleAria')}
          >
            <span style={{ display: 'block' }}>{t(lang, 'prac.title.l1')}</span>
            <span style={{ display: 'block' }}>
              {t(lang, 'prac.title.l2')} <em>{t(lang, 'prac.title.em')}</em>
            </span>
          </h1>
        </div>

        <div>
          <p
            style={{
              color: 'var(--taupe)',
              fontSize: '17px',
              lineHeight: 1.55,
              maxWidth: '52ch',
              marginBottom: '16px',
            }}
          >
            {t(lang, 'prac.aside')}
          </p>
          <div
            className="mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              borderTop: '1px solid var(--line)',
              paddingTop: '14px',
            }}
          >
            <span style={{ color: 'var(--accent)' }}>{t(lang, 'prac.count')}</span>
          </div>
        </div>
      </div>

      {/* Practice Cluster Filter Bar synced with useSceneStore.activeFilterPractice */}
      <div
        role="toolbar"
        aria-label={t(lang, 'prac.label')}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '44px',
          paddingBottom: '20px',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button
            type="button"
            className={`chip mono${
              activeFilterPractice === 'all' ? ' is-active' : ''
            }`}
            aria-pressed={activeFilterPractice === 'all'}
            onClick={() => handleFilterChange('all')}
            onPointerEnter={() => setCursor('hover', 'View')}
            onPointerLeave={() => setCursor('default')}
          >
            <span>{t(lang, 'prac.filter.all')}</span>
          </button>

          {PRACTICES.map((p) => {
            const isSelected = activeFilterPractice === p.slug;
            return (
              <button
                key={p.id}
                type="button"
                className={`chip mono${isSelected ? ' is-active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => handleFilterChange(p.slug)}
                onPointerEnter={() => setCursor('hover', 'View')}
                onPointerLeave={() => setCursor('default')}
              >
                <span>{p.shortName[lang]}</span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Practice Clusters & 14 Connected Disciplines */}
      <div style={{ display: 'grid', gap: '48px' }}>
        {visiblePractices.map((practice) => {
          const matchingPathways = CLIENT_PATHWAYS.filter((pw) =>
            pw.recommendedPractices.includes(practice.slug)
          );

          return (
            <section
              key={practice.id}
              className="editorial-card"
              style={{
                borderColor:
                  activeFilterPractice === practice.slug
                    ? 'var(--accent)'
                    : undefined,
              }}
            >
              {/* Practice Header & Bespoke SVG Geometric Study */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '28px',
                  alignItems: 'center',
                  paddingBottom: '28px',
                  borderBottom: '1px solid var(--line)',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '14px',
                    }}
                  >
                    <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                      {practice.id}
                    </span>
                    <span className="mono" style={{ color: 'var(--taupe)' }}>
                      {practice.subtitle[lang]} · {practice.disciplines.length}{' '}
                      {t(lang, 'prac.disciplines')}
                    </span>
                  </div>

                  <h2
                    style={{
                      fontFamily: 'var(--serif)',
                      fontSize: 'clamp(2.4rem, 4.5vw, 4.2rem)',
                      fontWeight: 400,
                      margin: '12px 0',
                    }}
                  >
                    <Link
                      to={`/work/${practice.slug}`}
                      onClick={(e) => handleMorphToDetail(e, practice.slug)}
                      onPointerEnter={() => setCursor('view', 'Explore')}
                      onPointerLeave={() => setCursor('default')}
                    >
                      {practice.title[lang]}
                    </Link>
                  </h2>

                  <p
                    style={{
                      color: 'var(--taupe)',
                      maxWidth: '50ch',
                      fontSize: '15px',
                    }}
                  >
                    {practice.description[lang]}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '12px',
                      marginTop: '22px',
                    }}
                  >
                    <Link
                      to={`/work/${practice.slug}`}
                      className="link-quiet"
                      onClick={(e) => handleMorphToDetail(e, practice.slug)}
                      onPointerEnter={() => setCursor('view', 'Explore')}
                      onPointerLeave={() => setCursor('default')}
                    >
                      <span>{t(lang, 'prac.inspect')}</span>
                      <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span>
                    </Link>
                  </div>
                </div>

                {/* Clickable Bespoke Geometric Figure Plate */}
                <Link
                  to={`/work/${practice.slug}`}
                  onClick={(e) => handleMorphToDetail(e, practice.slug)}
                  onPointerEnter={() => setCursor('view', 'Explore')}
                  onPointerLeave={() => setCursor('default')}
                  style={{
                    width: '200px',
                    justifySelf: 'end',
                    border: '1px solid var(--line)',
                    padding: '14px',
                    background: 'rgba(5, 5, 7, 0.55)',
                    display: 'block',
                  }}
                >
                  <div style={{ width: '170px', height: '170px' }}>
                    <BespokeStudySvg studyId={practice.figureId} />
                  </div>
                  <div
                    className="mono"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: '8px',
                      fontSize: '12.5px',
                      color: 'var(--accent)',
                    }}
                  >
                    <span className="ltr">FIG.{practice.id}</span>
                    <span>{practice.figureCaption[lang]}</span>
                  </div>
                </Link>
              </div>

              {/* Connected Disciplines Grid */}
              <ol
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(275px, 1fr))',
                  gap: '24px',
                  marginTop: '28px',
                }}
              >
                {practice.disciplines.map((disc) => {
                  const isExpanded = expandedDisciplineId === disc.id;
                  return (
                    <li
                      key={disc.id}
                      style={{
                        borderTop: `1px solid ${
                          isExpanded ? 'var(--accent)' : 'var(--line-soft)'
                        }`,
                        paddingTop: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <span
                            className="mono ltr"
                            style={{ color: 'var(--accent)' }}
                          >
                            {disc.indexLabel}
                          </span>
                        </div>

                        <h3
                          style={{
                            fontFamily: 'var(--serif)',
                            fontSize: '1.75rem',
                            fontWeight: 400,
                            margin: '10px 0 6px',
                          }}
                        >
                          <Link
                            to={`/work/${practice.slug}`}
                            onClick={(e) => handleMorphToDetail(e, practice.slug)}
                            onPointerEnter={() => setCursor('view', 'Explore')}
                            onPointerLeave={() => setCursor('default')}
                          >
                            {disc.title[lang]}
                          </Link>
                        </h3>

                        <p
                          style={{
                            fontFamily: 'var(--serif)',
                            fontStyle: 'italic',
                            color: 'var(--taupe)',
                            marginBottom: '12px',
                          }}
                        >
                          {disc.summary[lang]}
                        </p>

                        <ul
                          style={{
                            display: 'grid',
                            gap: '6px',
                            fontSize: '15px',
                            lineHeight: 1.5,
                            color: 'rgba(243, 236, 226, 0.86)',
                          }}
                        >
                          {disc.deliverables[lang].map((item, idx) => (
                            <li key={idx}>— {item}</li>
                          ))}
                        </ul>
                      </div>

                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
