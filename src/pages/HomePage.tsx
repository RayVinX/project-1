// src/pages/HomePage.tsx
import { Link } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import { MARQUEE, PRACTICES, t } from '../data/i18n';

export function HomePage() {
  const lang = useSceneStore((s) => s.lang);
  const setCursor = useSceneStore((s) => s.setCursor);

  const pillars = [
    { roman: 'I.', title: t(lang, 'about.vH'), body: t(lang, 'about.vP') },
    { roman: 'II.', title: t(lang, 'about.mH'), body: t(lang, 'about.mP') },
    { roman: 'III.', title: t(lang, 'about.wH'), body: t(lang, 'about.wP') },
  ];

  const marqueeWords = MARQUEE[lang];

  return (
    <div className="home-route">
      {/* Pinned Kinetic Stage Hero */}
      <section className="page-section" style={{ minHeight: '96vh', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            color: 'var(--taupe)',
            borderBottom: '1px solid var(--line)',
            paddingBottom: '16px',
          }}
        >
          <span>{t(lang, 'hero.m1')}</span>
          <span>
            <b className="ar-word" lang="ar" style={{ color: 'var(--accent)', fontWeight: 400 }}>
              {t(lang, 'hero.m2.ar')}
            </b>
            &nbsp; <i>{t(lang, 'hero.m2.translit')}</i> — {t(lang, 'hero.m2.meaning')}
          </span>
          <span>{t(lang, 'hero.m3')}</span>
        </div>

        <div style={{ margin: 'auto 0', paddingBlock: '48px' }}>
          <h1 className="display-hero" aria-label={t(lang, 'hero.titleAria')}>
            <span style={{ display: 'block' }}>{t(lang, 'hero.title.l1')}</span>
            {lang === 'en' ? (
              <>
                <span style={{ display: 'block', paddingInlineStart: '0.55em' }}>
                  <em>{t(lang, 'hero.title.l2')}</em> {t(lang, 'hero.title.l3')}
                </span>
                <span style={{ display: 'block', paddingInlineStart: '0.2em' }}>{t(lang, 'hero.title.l4')}</span>
              </>
            ) : (
              <>
                <span style={{ display: 'block', paddingInlineStart: '0.55em' }}>{t(lang, 'hero.title.l2')}</span>
                <span style={{ display: 'block', paddingInlineStart: '0.2em' }}>
                  <em>{t(lang, 'hero.title.l3')}</em>
                </span>
              </>
            )}
          </h1>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '24px',
            borderTop: '1px solid var(--line)',
            paddingTop: '20px',
          }}
        >
          <p style={{ maxWidth: '40ch', color: 'var(--taupe)', fontSize: '15px' }}>{t(lang, 'hero.lede')}</p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link
              to="/work"
              className="chip mono"
              onPointerEnter={() => setCursor('view', 'Explore')}
              onPointerLeave={() => setCursor('default')}
            >
              <span>{t(lang, 'hero.cta.work')}</span>
              <i>↗</i>
            </Link>
            <Link
              to="/lab"
              className="chip mono"
              onPointerEnter={() => setCursor('hover', 'Go')}
              onPointerLeave={() => setCursor('default')}
            >
              <span>{t(lang, 'hero.cta.lab')}</span>
              <i>↗</i>
            </Link>
          </div>
        </div>
      </section>

      {/* 01.1 — Who we are & 3 Core Pillars */}
      <section className="page-section">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', alignItems: 'end', marginBottom: '56px' }}>
          <div>
            <span className="label">{t(lang, 'about.label')}</span>
            <p style={{ color: 'var(--taupe)', marginTop: '14px', maxWidth: '30ch' }}>{t(lang, 'about.note')}</p>
          </div>
          <h2 className="statement-text">{t(lang, 'about.statement')}</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          {pillars.map((pillar) => (
            <article key={pillar.roman} className="editorial-card">
              <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                {pillar.roman}
              </span>
              <h3 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(2.1rem, 3.4vw, 3.2rem)', fontWeight: 400, margin: '18px 0 12px' }}>
                {pillar.title}
              </h3>
              <p style={{ color: 'var(--taupe)', fontSize: '15px' }}>{pillar.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Values Marquee */}
      <div className="marquee" aria-label={t(lang, 'about.values')}>
        <div className="marquee__track" aria-hidden="true">
          {[0, 1].map((rep) => (
            <div key={rep} className="marquee__set">
              {marqueeWords.map((word, idx) => (
                <span key={`${rep}-${word}`} className={idx % 2 === 1 ? 'o' : ''}>
                  {word}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Ecosystem Preview Portal */}
      <section className="page-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
          <span className="label">{t(lang, 'prac.label')}</span>
          <span className="mono" style={{ color: 'var(--accent)' }}>
            {t(lang, 'prac.count')}
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          {PRACTICES.map((p) => (
            <Link
              key={p.id}
              to={`/work/${p.slug}`}
              className="editorial-card"
              onPointerEnter={() => setCursor('view', 'Explore')}
              onPointerLeave={() => setCursor('default')}
            >
              <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                {p.id} — {p.figureCaption[lang]}
              </span>
              <h3 style={{ fontFamily: 'var(--serif)', fontSize: '2.2rem', fontWeight: 400, margin: '12px 0 8px' }}>
                {p.title[lang]}
              </h3>
              <p style={{ color: 'var(--taupe)', fontSize: '14px' }}>{p.description[lang]}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
