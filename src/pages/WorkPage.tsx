// src/pages/WorkPage.tsx
import { Link } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import { BESPOKE_SVG_STUDIES, PRACTICES, t } from '../data/i18n';
import type { BespokeStudyId } from '../types/architecture';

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
        />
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
      {spec.paths?.map((p, i) => (
        <path key={`p-${i}`} d={p.d} />
      ))}
      {spec.lines?.map((l, i) => (
        <line
          key={`l-${i}`}
          x1={l.x1}
          y1={l.y1}
          x2={l.x2}
          y2={l.y2}
          className={l.faint ? 'faint' : undefined}
        />
      ))}
    </svg>
  );
}

export function WorkPage() {
  const lang = useSceneStore((s) => s.lang);
  const activeFilterPractice = useSceneStore((s) => s.activeFilterPractice);
  const setActiveFilterPractice = useSceneStore((s) => s.setActiveFilterPractice);
  const setCursor = useSceneStore((s) => s.setCursor);

  const visiblePractices =
    activeFilterPractice === 'all'
      ? PRACTICES
      : PRACTICES.filter((p) => p.slug === activeFilterPractice);

  return (
    <div className="work-route page-section">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px', alignItems: 'end', marginBottom: '48px' }}>
        <div>
          <span className="label">{t(lang, 'prac.label')}</span>
          <h1 className="display-lg" style={{ marginTop: '20px' }} aria-label={t(lang, 'prac.titleAria')}>
            <span style={{ display: 'block' }}>{t(lang, 'prac.title.l1')}</span>
            <span style={{ display: 'block' }}>
              {t(lang, 'prac.title.l2')} <em>{t(lang, 'prac.title.em')}</em>
            </span>
          </h1>
        </div>
        <div>
          <p style={{ color: 'var(--taupe)', fontSize: '15px', marginBottom: '16px' }}>{t(lang, 'prac.aside')}</p>
          <span className="mono" style={{ color: 'var(--accent)' }}>
            {t(lang, 'prac.count')}
          </span>
        </div>
      </div>

      {/* Practice Filter Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '40px', paddingBottom: '20px', borderBottom: '1px solid var(--line)' }}>
        <button
          type="button"
          className={`chip mono${activeFilterPractice === 'all' ? ' is-active' : ''}`}
          onClick={() => setActiveFilterPractice('all')}
        >
          {t(lang, 'prac.filter.all')}
        </button>
        {PRACTICES.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`chip mono${activeFilterPractice === p.slug ? ' is-active' : ''}`}
            onClick={() => setActiveFilterPractice(p.slug)}
          >
            <span className="ltr">{p.id}</span>
            <span>{p.shortName[lang]}</span>
          </button>
        ))}
      </div>

      {/* Practice Clusters & 14 Connected Disciplines */}
      <div style={{ display: 'grid', gap: '48px' }}>
        {visiblePractices.map((practice) => (
          <section key={practice.id} className="editorial-card">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '28px', alignItems: 'center', paddingBottom: '28px', borderBottom: '1px solid var(--line)' }}>
              <div>
                <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                  {practice.id} — {t(lang, 'prac.fig')} {practice.figureCaption[lang]}
                </span>
                <h2 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(2.4rem, 4.5vw, 4.2rem)', fontWeight: 400, margin: '10px 0' }}>
                  {practice.title[lang]}
                </h2>
                <p style={{ color: 'var(--taupe)', maxWidth: '46ch' }}>{practice.description[lang]}</p>
                <div style={{ marginTop: '20px' }}>
                  <Link
                    to={`/work/${practice.slug}`}
                    className="chip mono"
                    onPointerEnter={() => setCursor('view', 'Explore')}
                    onPointerLeave={() => setCursor('default')}
                  >
                    <span>{t(lang, 'prac.inspect')}</span>
                    <i>↗</i>
                  </Link>
                </div>
              </div>
              <div style={{ width: '180px', height: '180px', justifySelf: 'end', border: '1px solid var(--line)', padding: '12px' }}>
                <BespokeStudySvg studyId={practice.figureId} />
              </div>
            </div>

            <ol style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px', marginTop: '28px' }}>
              {practice.disciplines.map((disc) => (
                <li key={disc.id} style={{ borderTop: '1px solid var(--line-soft)', paddingTop: '16px' }}>
                  <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                    {disc.indexLabel}
                  </span>
                  <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1.65rem', fontWeight: 400, margin: '10px 0 6px' }}>
                    {disc.title[lang]}
                  </h3>
                  <p style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--taupe)', marginBottom: '12px' }}>
                    {disc.summary[lang]}
                  </p>
                  <ul style={{ display: 'grid', gap: '6px', fontSize: '13.5px', color: 'rgba(243, 236, 226, 0.84)' }}>
                    {disc.deliverables[lang].map((item, idx) => (
                      <li key={idx}>— {item}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
