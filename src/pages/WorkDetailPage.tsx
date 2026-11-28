// src/pages/WorkDetailPage.tsx
import { Link, Navigate, useParams } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import { getPracticeBySlug, PRACTICES, t } from '../data/i18n';
import { BespokeStudySvg } from './WorkPage';

export function WorkDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const lang = useSceneStore((s) => s.lang);
  const setCursor = useSceneStore((s) => s.setCursor);

  const practice = getPracticeBySlug(slug);
  if (!practice) {
    return <Navigate to="/work" replace />;
  }

  const currentIndex = PRACTICES.findIndex((p) => p.slug === practice.slug);
  const nextPractice = PRACTICES[(currentIndex + 1) % PRACTICES.length];
  const prevPractice = PRACTICES[(currentIndex - 1 + PRACTICES.length) % PRACTICES.length];

  return (
    <div className="work-detail-route page-section">
      <div style={{ marginBottom: '32px' }}>
        <Link
          to="/work"
          className="chip mono"
          onPointerEnter={() => setCursor('hover', 'Go')}
          onPointerLeave={() => setCursor('default')}
        >
          {t(lang, 'prac.backToWork')}
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', alignItems: 'center', marginBottom: '56px' }}>
        <div>
          <span className="label">
            {practice.id} — {practice.subtitle[lang]}
          </span>
          <h1 className="display-lg" style={{ margin: '18px 0' }}>
            {practice.title[lang]}
          </h1>
          <p style={{ color: 'var(--taupe)', fontSize: '16px', maxWidth: '48ch' }}>
            {practice.description[lang]}
          </p>
        </div>

        <div className="editorial-card" style={{ maxWidth: '320px', justifySelf: 'end' }}>
          <div style={{ aspectRatio: '1 / 1', marginBottom: '12px' }}>
            <BespokeStudySvg studyId={practice.figureId} />
          </div>
          <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent)' }}>
            <span>
              {t(lang, 'prac.fig')} {practice.id}
            </span>
            <span>{practice.figureCaption[lang]}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {practice.disciplines.map((disc) => (
          <article key={disc.id} className="editorial-card">
            <span className="mono ltr" style={{ color: 'var(--accent)' }}>
              {disc.indexLabel}
            </span>
            <h2 style={{ fontFamily: 'var(--serif)', fontSize: '2.1rem', fontWeight: 400, margin: '12px 0 6px' }}>
              {disc.title[lang]}
            </h2>
            <p style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--taupe)', marginBottom: '18px' }}>
              {disc.summary[lang]}
            </p>
            <span className="mono" style={{ color: 'var(--accent)', display: 'block', marginBottom: '10px' }}>
              {t(lang, 'prac.deliverables')}
            </span>
            <ul style={{ display: 'grid', gap: '8px', fontSize: '14px' }}>
              {disc.deliverables[lang].map((d, i) => (
                <li key={i}>— {d}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginTop: '56px', paddingTop: '24px', borderTop: '1px solid var(--line)' }}>
        <Link to={`/work/${prevPractice.slug}`} className="chip mono">
          ← {t(lang, 'prac.prevPractice')}: {prevPractice.title[lang]}
        </Link>
        <Link to={`/work/${nextPractice.slug}`} className="chip mono">
          {t(lang, 'prac.nextPractice')}: {nextPractice.title[lang]} →
        </Link>
      </div>
    </div>
  );
}
