// src/pages/HomePage.tsx
import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSceneStore } from '../store/useSceneStore';
import {
  CLIENT_PATHWAYS,
  CONTACT,
  formatPhoneDisplay,
  formatPhoneHref,
  MARQUEE,
  METHODOLOGY_STEPS,
  PRACTICES,
  t,
} from '../data/i18n';

gsap.registerPlugin(ScrollTrigger);

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

export function HomePage() {
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const lang = useSceneStore((s) => s.lang);
  const prefersReducedMotion = useSceneStore((s) => s.prefersReducedMotion);
  const setScrollTelemetry = useSceneStore((s) => s.setScrollTelemetry);
  const setTransitionState = useSceneStore((s) => s.setTransitionState);

  useEffect(() => {
    const container = rootRef.current;
    if (!container || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Master 0% -> 100% route scrub trigger syncing with Zustand store
      ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.35,
        onUpdate: (self) => {
          const normVel = Math.max(-1, Math.min(1, self.getVelocity() / 2200));
          setScrollTelemetry(self.progress, normVel);
        },
      });

      // 0% - 25%: Hero masked line emergence
      gsap.fromTo(
        '.js-hero-line',
        { yPercent: 28, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.11,
          ease: 'power3.out',
        }
      );

      // 25% - 60%: 01.1 Who we are + 3 Pillars spatial reveal
      gsap.fromTo(
        '.js-pillar-card',
        { y: 42, opacity: 0.15 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.14,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.js-pillars-section',
            start: 'top 82%',
            end: 'top 30%',
            scrub: 0.5,
          },
        }
      );

      // 60% - 85%: Core values & practice ecosystem cards
      gsap.fromTo(
        '.js-practice-preview',
        { y: 36, opacity: 0.2 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.js-ecosystem-section',
            start: 'top 85%',
            end: 'top 32%',
            scrub: 0.5,
          },
        }
      );
    }, container);

    return () => ctx.revert();
  }, [prefersReducedMotion, lang, setScrollTelemetry]);

  const handlePortalJump = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetPath: string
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

  const pillars = [
    {
      roman: 'I.',
      title: t(lang, 'about.vH'),
      body: t(lang, 'about.vP'),
    },
    {
      roman: 'II.',
      title: t(lang, 'about.mH'),
      body: t(lang, 'about.mP'),
    },
    {
      roman: 'III.',
      title: t(lang, 'about.wH'),
      body: t(lang, 'about.wP'),
    },
  ];

  return (
    <div ref={rootRef} className="home-route">
      {/* Hero: headline, one line of support, one action */}
      <section className="page-section hero-stage">
        <div className="hero-headline">
          <h1 className="display-hero" aria-label={t(lang, 'hero.titleAria')}>
            <span className="hero-line-mask" style={{ display: 'block', overflow: 'hidden' }}>
              <span className="js-hero-line" style={{ display: 'block' }}>
                {t(lang, 'hero.title.l1')}
              </span>
            </span>
            {lang === 'en' ? (
              <>
                <span className="hero-line-mask" style={{ display: 'block', overflow: 'hidden' }}>
                  <span className="js-hero-line" style={{ display: 'block' }}>
                    <em>{t(lang, 'hero.title.l2')}</em> {t(lang, 'hero.title.l3')}
                  </span>
                </span>
                <span className="hero-line-mask" style={{ display: 'block', overflow: 'hidden' }}>
                  <span className="js-hero-line" style={{ display: 'block' }}>
                    {t(lang, 'hero.title.l4')}
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className="hero-line-mask" style={{ display: 'block', overflow: 'hidden' }}>
                  <span className="js-hero-line" style={{ display: 'block' }}>
                    {t(lang, 'hero.title.l2')}
                  </span>
                </span>
                <span className="hero-line-mask" style={{ display: 'block', overflow: 'hidden' }}>
                  <span className="js-hero-line" style={{ display: 'block' }}>
                    <em>{t(lang, 'hero.title.l3')}</em>
                  </span>
                </span>
              </>
            )}
          </h1>

          <p className="hero-lede">{t(lang, 'hero.lede')}</p>

          <div className="hero-actions">
            <Link
              to="/contact"
              className="btn-primary"
              onClick={(e) => handlePortalJump(e, '/contact')}
            >
              <span>{t(lang, 'hero.cta.contact')}</span>
              <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span>
            </Link>
            <Link
              to="/work"
              className="link-quiet"
              onClick={(e) => handlePortalJump(e, '/work')}
            >
              {t(lang, 'hero.cta.work')}
            </Link>
          </div>
        </div>
      </section>

      {/* Who we are */}
      <section className="page-section js-pillars-section">
        <span className="label">{t(lang, 'about.label')}</span>
        <h2 className="statement-text" style={{ marginTop: '16px', maxWidth: '24ch' }}>
          {t(lang, 'about.statement')}
        </h2>

        <div className="cols-3" style={{ marginTop: '72px' }}>
          {pillars.map((pillar) => (
            <article key={pillar.roman} className="editorial-card js-pillar-card">
              <h3 className="block-title">{pillar.title}</h3>
              <p className="block-body">{pillar.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="page-section js-ecosystem-section">
        <span className="label">{t(lang, 'prac.label')}</span>
        <h2 className="section-title" aria-label={t(lang, 'prac.titleAria')}>
          {t(lang, 'prac.title.l1')} {t(lang, 'prac.title.l2')}{' '}
          <em>{t(lang, 'prac.title.em')}</em>
        </h2>

        <div className="row-list">
          {PRACTICES.map((p) => (
            <Link
              key={p.id}
              to={`/work/${p.slug}`}
              className="js-practice-preview"
              onClick={(e) => handlePortalJump(e, `/work/${p.slug}`)}
            >
              <span className="row-num ltr">{p.id}</span>
              <h3 className="row-title">{p.title[lang]}</h3>
              <div className="row-body">
                <p>{p.description[lang]}</p>
                <p className="tag-line">
                  {p.disciplines.map((d) => d.title[lang]).join(lang === 'ar' ? ' · ' : ' · ')}
                </p>
              </div>
              <span className="row-arrow" aria-hidden="true">
                {lang === 'ar' ? '←' : '→'}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How we work */}
      <section className="page-section">
        <span className="label">{t(lang, 'meth.label')}</span>
        <h2 className="section-title">
          {t(lang, 'home.method.title.l1')} <em>{t(lang, 'home.method.title.em')}</em>
        </h2>
        <ol className="cols-4">
          {METHODOLOGY_STEPS.map((step) => (
            <li key={step.number}>
              <span className="step-num ltr" aria-hidden="true">
                {step.number}
              </span>
              <h3 className="block-title">{step.word[lang]}</h3>
              <p className="block-body">{step.description[lang]}</p>
            </li>
          ))}
        </ol>
        <div className="hero-actions">
          <Link to="/craft" className="link-quiet" onClick={(e) => handlePortalJump(e, '/craft')}>
            <span>{t(lang, 'home.cta.method')}</span>
            <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span>
          </Link>
        </div>
      </section>

      {/* Pathways */}
      <section className="page-section">
        <span className="label">{t(lang, 'path.label')}</span>
        <h2 className="section-title" aria-label={t(lang, 'path.titleAria')}>
          {t(lang, 'path.title.l1')} <em>{t(lang, 'path.title.em')}</em>
        </h2>
        <div className="cols-3">
          {CLIENT_PATHWAYS.map((pw) => (
            <article key={pw.id} className="editorial-card">
              <h3 className="block-title">{pw.title[lang]}</h3>
              <p className="block-body">{pw.description[lang]}</p>
              <p className="tag-line">
                {pw.recommendedPractices
                  .map((slug) => PRACTICES.find((p) => p.slug === slug)?.shortName[lang])
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </article>
          ))}
        </div>
        <div className="hero-actions">
          <Link to="/lab" className="link-quiet" onClick={(e) => handlePortalJump(e, '/lab')}>
            <span>{t(lang, 'home.cta.paths')}</span>
            <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span>
          </Link>
        </div>
      </section>

      {/* Values */}
      <section className="page-section">
        <span className="label" style={{ marginBottom: '24px' }}>
          {t(lang, 'home.values.label')}
        </span>
        <p className="values-line" aria-label={t(lang, 'about.values')}>
          {MARQUEE[lang].map((word) => (
            <span key={word} aria-hidden="true">
              {word}
            </span>
          ))}
        </p>
      </section>

      {/* Closing action */}
      <section className="page-section" style={{ paddingBottom: '120px' }}>
        <h2 className="display-lg">
          <span style={{ display: 'block' }}>{t(lang, 'home.close.l1')}</span>
          <em style={{ display: 'block' }}>{t(lang, 'home.close.em')}</em>
        </h2>
        <div className="hero-actions">
          <Link
            to="/contact"
            className="btn-primary"
            onClick={(e) => handlePortalJump(e, '/contact')}
          >
            <span>{t(lang, 'hero.cta.contact')}</span>
            <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span>
          </Link>
          <a className="link-quiet ltr" dir="ltr" href={formatPhoneHref(CONTACT.phones[0])}>
            {formatPhoneDisplay(CONTACT.phones[0])}
          </a>
        </div>
      </section>
    </div>
  );
}
