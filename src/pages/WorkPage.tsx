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
      <div className="reading-col page-hero" style={{ marginBottom: '72px' }}>
        <span className="label">{t(lang, 'prac.label')}</span>
        <h1
          className="display-lg"
          style={{ margin: '16px 0 24px' }}
          aria-label={t(lang, 'prac.titleAria')}
        >
          <span style={{ display: 'block' }}>{t(lang, 'prac.title.l1')}</span>
          <span style={{ display: 'block' }}>
            {t(lang, 'prac.title.l2')} <em>{t(lang, 'prac.title.em')}</em>
          </span>
        </h1>
        <p style={{ color: 'var(--taupe)', fontSize: '20px', lineHeight: 1.55, maxWidth: '50ch' }}>
          {t(lang, 'prac.aside')}
        </p>
      </div>

      <div style={{ display: 'grid', gap: '88px' }}>
        {PRACTICES.map((practice) => (
          <section key={practice.id} aria-labelledby={`practice-${practice.slug}`}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                flexWrap: 'wrap',
                gap: '8px 32px',
                marginBottom: '8px',
              }}
            >
              <h2 id={`practice-${practice.slug}`} className="section-title" style={{ margin: 0 }}>
                <Link
                  to={`/work/${practice.slug}`}
                  onClick={(e) => handleMorphToDetail(e, practice.slug)}
                >
                  {practice.title[lang]}
                </Link>
              </h2>
              <Link
                to={`/work/${practice.slug}`}
                className="link-quiet"
                onClick={(e) => handleMorphToDetail(e, practice.slug)}
              >
                <span>{t(lang, 'prac.inspect')}</span>
                <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span>
              </Link>
            </div>
            <p className="block-body" style={{ maxWidth: '50ch', marginBottom: '32px' }}>
              {practice.description[lang]}
            </p>

            <div className="accordion">
              {practice.disciplines.map((disc) => (
                <details key={disc.id}>
                  <summary>
                    <span className="row-num ltr" style={{ color: 'var(--accent)' }}>
                      {disc.id}
                    </span>
                    <h3 className="acc-title">{disc.title[lang]}</h3>
                    <span className="acc-sum" style={{ color: 'var(--taupe)' }}>
                      {disc.summary[lang]}
                    </span>
                    <span className="acc-icon" aria-hidden="true" />
                  </summary>
                  <ul className="acc-body">
                    {disc.deliverables[lang].map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="hero-actions" style={{ marginTop: '88px' }}>
        <Link to="/contact" className="btn-primary">
          <span>{t(lang, 'hero.cta.contact')}</span>
          <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span>
        </Link>
      </div>
    </div>
  );
}
