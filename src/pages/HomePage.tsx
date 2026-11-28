// src/pages/HomePage.tsx
import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSceneStore } from '../store/useSceneStore';
import {
  BRAND_ACCENT_HEX,
  CLIENT_PATHWAYS,
  MARQUEE,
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
  const scrollProgress = useSceneStore((s) => s.scrollProgress);
  const prefersReducedMotion = useSceneStore((s) => s.prefersReducedMotion);
  const setScrollTelemetry = useSceneStore((s) => s.setScrollTelemetry);
  const setTransitionState = useSceneStore((s) => s.setTransitionState);
  const setCursor = useSceneStore((s) => s.setCursor);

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
      tag: lang === 'ar' ? 'الأفق الاستراتيجي' : 'Strategic Horizon',
      title: t(lang, 'about.vH'),
      body: t(lang, 'about.vP'),
    },
    {
      roman: 'II.',
      tag: lang === 'ar' ? 'منهجية التسليم' : 'Delivery Mandate',
      title: t(lang, 'about.mH'),
      body: t(lang, 'about.mP'),
    },
    {
      roman: 'III.',
      tag: lang === 'ar' ? 'التكامل التنفيذي' : 'Integrated Partner',
      title: t(lang, 'about.wH'),
      body: t(lang, 'about.wP'),
    },
  ];

  const marqueeWords = MARQUEE[lang];

  const valueDefinitions = [
    {
      idx: '01',
      title: marqueeWords[0],
      caption:
        lang === 'ar'
          ? 'حفظ مصالح العميل وبناء شراكات طويلة الأمد.'
          : 'Safeguarding client equity with long-horizon stewardship.',
    },
    {
      idx: '02',
      title: marqueeWords[1],
      caption:
        lang === 'ar'
          ? 'تشخيص دقيق، خرائط طريق واضحة، وأولويات محددة.'
          : 'Unambiguous diagnostics, roadmaps, and decision rights.',
    },
    {
      idx: '03',
      title: marqueeWords[2],
      caption:
        lang === 'ar'
          ? 'التزام مباشر بالنتائج ومؤشرات الأداء المتفق عليها.'
          : 'Direct ownership of execution milestones and KPIs.',
    },
    {
      idx: '04',
      title: marqueeWords[3],
      caption:
        lang === 'ar'
          ? 'حلول أعمال وتقنية حديثة تواكب تحديات السوق.'
          : 'Modern operational and cloud architectures built to scale.',
    },
  ];

  const activeStageLabel =
    scrollProgress < 0.25
      ? lang === 'ar'
        ? '01 / انبثاق الشعار المعماري (0%–25%)'
        : '01 / Hero Emblem Emergence (0%–25%)'
      : scrollProgress < 0.6
      ? lang === 'ar'
        ? '02 / تفكيك الحلقات والركائز الثلاث (25%–60%)'
        : '02 / Z-Axis Rings & Three Pillars (25%–60%)'
      : scrollProgress < 0.85
      ? lang === 'ar'
        ? '03 / هالة القيم والمنظومة (60%–85%)'
        : '03 / Kinetic Values Halo (60%–85%)'
      : lang === 'ar'
      ? '04 / بوابة العبور إلى الممارسات (85%–100%)'
      : '04 / Portal Zoom to /work (85%–100%)';

  return (
    <div ref={rootRef} className="home-route">
      {/* CHAPTER 1 (0% - 25%): Pinned Kinetic Stage Hero */}
      <section
        className="page-section"
        style={{
          minHeight: '96vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Hero Meta Bar */}
        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            color: 'var(--taupe)',
            borderBottom: '1px solid var(--line)',
            paddingBottom: '16px',
          }}
        >
          <span>{t(lang, 'hero.m1')}</span>
          <span>
            <b
              className="ar-word"
              lang="ar"
              style={{ color: 'var(--accent)', fontWeight: 400 }}
            >
              {t(lang, 'hero.m2.ar')}
            </b>
            &nbsp; <i>{t(lang, 'hero.m2.translit')}</i> — {t(lang, 'hero.m2.meaning')}
          </span>
          <span>{t(lang, 'hero.m3')}</span>
        </div>

        {/* Monumental Masked Serif Headline + Stage Telemetry */}
        <div
          style={{
            margin: 'auto 0',
            paddingBlock: '48px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '32px',
            alignItems: 'end',
          }}
        >
          <h1 className="display-hero" aria-label={t(lang, 'hero.titleAria')}>
            <span className="hero-line-mask" style={{ display: 'block', overflow: 'hidden' }}>
              <span className="js-hero-line" style={{ display: 'block' }}>
                {t(lang, 'hero.title.l1')}
              </span>
            </span>
            {lang === 'en' ? (
              <>
                <span className="hero-line-mask" style={{ display: 'block', overflow: 'hidden' }}>
                  <span
                    className="js-hero-line"
                    style={{ display: 'block', paddingInlineStart: '0.55em' }}
                  >
                    <em>{t(lang, 'hero.title.l2')}</em> {t(lang, 'hero.title.l3')}
                  </span>
                </span>
                <span className="hero-line-mask" style={{ display: 'block', overflow: 'hidden' }}>
                  <span
                    className="js-hero-line"
                    style={{ display: 'block', paddingInlineStart: '0.2em' }}
                  >
                    {t(lang, 'hero.title.l4')}
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className="hero-line-mask" style={{ display: 'block', overflow: 'hidden' }}>
                  <span
                    className="js-hero-line"
                    style={{ display: 'block', paddingInlineStart: '0.55em' }}
                  >
                    {t(lang, 'hero.title.l2')}
                  </span>
                </span>
                <span className="hero-line-mask" style={{ display: 'block', overflow: 'hidden' }}>
                  <span
                    className="js-hero-line"
                    style={{ display: 'block', paddingInlineStart: '0.2em' }}
                  >
                    <em>{t(lang, 'hero.title.l3')}</em>
                  </span>
                </span>
              </>
            )}
          </h1>

          {/* 3D Kinetic Stage Telemetry Card */}
          <aside
            className="editorial-card"
            style={{
              maxWidth: '340px',
              justifySelf: 'end',
              padding: '20px 24px',
            }}
          >
            <div
              className="mono"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                color: 'var(--accent)',
                marginBottom: '10px',
              }}
            >
              <span>{t(lang, 'hero.fig')}</span>
              <span className="ltr">uAccent: {BRAND_ACCENT_HEX}</span>
            </div>
            <p
              className="mono"
              style={{
                color: 'var(--taupe)',
                fontSize: '10.5px',
                marginBottom: '12px',
              }}
            >
              {activeStageLabel}
            </p>
            <div
              className="mono ltr"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '10px',
                color: 'var(--bone)',
                borderTop: '1px solid var(--line-soft)',
                paddingTop: '10px',
              }}
            >
              <span>Z-Depth Orbit</span>
              <span>{(scrollProgress * 100).toFixed(1)}%</span>
            </div>
          </aside>
        </div>

        {/* Bottom Hero Lede + Dual Route CTAs */}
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
          <p style={{ maxWidth: '44ch', color: 'var(--taupe)', fontSize: '15.5px' }}>
            {t(lang, 'hero.lede')}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <Link
              to="/work"
              className="chip mono"
              onClick={(e) => handlePortalJump(e, '/work')}
              onPointerEnter={() => setCursor('view', 'Explore')}
              onPointerLeave={() => setCursor('default')}
            >
              <span>{t(lang, 'hero.cta.work')}</span>
              <i>↗</i>
            </Link>
            <Link
              to="/lab"
              className="chip mono"
              onClick={(e) => handlePortalJump(e, '/lab')}
              onPointerEnter={() => setCursor('hover', 'Go')}
              onPointerLeave={() => setCursor('default')}
            >
              <span>{t(lang, 'hero.cta.lab')}</span>
              <i>↗</i>
            </Link>
            <span
              className="mono"
              style={{
                color: 'var(--accent)',
                paddingInlineStart: '12px',
              }}
            >
              {t(lang, 'hero.scroll')} ↓
            </span>
          </div>
        </div>
      </section>

      {/* CHAPTER 2 (25% - 60%): 01.1 — Who we are & 3 Core Pillars */}
      <section className="page-section js-pillars-section">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '40px',
            alignItems: 'end',
            marginBottom: '56px',
          }}
        >
          <div>
            <span className="label">{t(lang, 'about.label')}</span>
            <p
              style={{
                color: 'var(--taupe)',
                marginTop: '14px',
                maxWidth: '32ch',
              }}
            >
              {t(lang, 'about.note')}
            </p>
          </div>
          <h2 className="statement-text">{t(lang, 'about.statement')}</h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
          }}
        >
          {pillars.map((pillar) => (
            <article
              key={pillar.roman}
              className="editorial-card js-pillar-card"
              style={{ overflow: 'hidden' }}
              onPointerEnter={() => setCursor('hover', 'Inspect')}
              onPointerLeave={() => setCursor('default')}
            >
              <span
                className="ltr"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '12px',
                  insetInlineEnd: '20px',
                  fontFamily: 'var(--serif)',
                  fontSize: '4.5rem',
                  lineHeight: 1,
                  color: 'rgba(214, 178, 124, 0.11)',
                  pointerEvents: 'none',
                }}
              >
                {pillar.roman}
              </span>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                  {pillar.roman}
                </span>
                <span className="mono" style={{ color: 'var(--taupe)', fontSize: '10px' }}>
                  {pillar.tag}
                </span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--serif)',
                  fontSize: 'clamp(2.1rem, 3.4vw, 3.2rem)',
                  fontWeight: 400,
                  margin: '18px 0 12px',
                }}
              >
                {pillar.title}
              </h3>
              <p style={{ color: 'var(--taupe)', fontSize: '15px' }}>{pillar.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* CHAPTER 3 (60% - 85%): Kinetic Values Marquee & 4 Core Values Grid */}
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

      <section className="page-section js-ecosystem-section">
        {/* 4 Core Values Ledger */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
            marginBottom: '72px',
            paddingBottom: '48px',
            borderBottom: '1px solid var(--line)',
          }}
        >
          {valueDefinitions.map((val) => (
            <div
              key={val.idx}
              style={{
                borderTop: '1px solid var(--accent-line)',
                paddingTop: '16px',
              }}
            >
              <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                {val.idx} / 04
              </span>
              <h3
                style={{
                  fontFamily: 'var(--serif)',
                  fontSize: '2rem',
                  fontWeight: 400,
                  margin: '8px 0 6px',
                }}
              >
                {val.title}
              </h3>
              <p style={{ color: 'var(--taupe)', fontSize: '14px' }}>{val.caption}</p>
            </div>
          ))}
        </div>

        {/* 4 Practices Ecosystem Matrix */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '32px',
          }}
        >
          <div>
            <span className="label">{t(lang, 'prac.label')}</span>
            <h2
              className="display-lg"
              style={{ marginTop: '16px' }}
              aria-label={t(lang, 'prac.titleAria')}
            >
              <span>{t(lang, 'prac.title.l1')} </span>
              <span>
                {t(lang, 'prac.title.l2')} <em>{t(lang, 'prac.title.em')}</em>
              </span>
            </h2>
          </div>
          <span className="mono" style={{ color: 'var(--accent)' }}>
            {t(lang, 'prac.count')}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '20px',
          }}
        >
          {PRACTICES.map((p) => (
            <Link
              key={p.id}
              to={`/work/${p.slug}`}
              className="editorial-card js-practice-preview"
              onClick={(e) => handlePortalJump(e, `/work/${p.slug}`)}
              onPointerEnter={() => setCursor('view', 'Explore')}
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
                  {p.id} — {p.figureCaption[lang]}
                </span>
                <span className="mono ltr" style={{ color: 'var(--taupe)' }}>
                  0{p.disciplines.length} {t(lang, 'prac.disciplines')}
                </span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--serif)',
                  fontSize: '2.25rem',
                  fontWeight: 400,
                  margin: '14px 0 8px',
                }}
              >
                {p.title[lang]}
              </h3>
              <p
                style={{
                  color: 'var(--taupe)',
                  fontSize: '14px',
                  marginBottom: '18px',
                }}
              >
                {p.description[lang]}
              </p>
              <div
                style={{
                  borderTop: '1px solid var(--line-soft)',
                  paddingTop: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span className="mono" style={{ color: 'var(--bone)', fontSize: '10.5px' }}>
                  {p.subtitle[lang]}
                </span>
                <span className="mono" style={{ color: 'var(--accent)' }}>
                  {t(lang, 'prac.inspect')} ↗
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CHAPTER 4 (85% - 100%): Portal Zoom Transition Stage toward /work & /lab */}
      <section className="page-section" style={{ paddingTop: '24px' }}>
        <div
          className="editorial-card"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '32px',
            alignItems: 'center',
            borderColor: 'var(--accent-line)',
          }}
        >
          <div>
            <span className="label">{t(lang, 'path.label')}</span>
            <h2
              className="display-lg"
              style={{ margin: '16px 0 12px' }}
              aria-label={t(lang, 'path.titleAria')}
            >
              <span>{t(lang, 'path.title.l1')} </span>
              <em>{t(lang, 'path.title.em')}</em>
            </h2>
            <p style={{ color: 'var(--taupe)', maxWidth: '46ch', fontSize: '15px' }}>
              {t(lang, 'menu.principleText')}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              alignItems: 'flex-start',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {CLIENT_PATHWAYS.map((pw) => (
                <Link
                  key={pw.id}
                  to="/lab"
                  className="chip mono"
                  onClick={(e) => handlePortalJump(e, '/lab')}
                  onPointerEnter={() => setCursor('view', 'Inspect')}
                  onPointerLeave={() => setCursor('default')}
                >
                  <span className="ltr" style={{ color: 'var(--accent)' }}>
                    {pw.numberLabel}
                  </span>
                  <span>{pw.title[lang]}</span>
                </Link>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
              <Link
                to="/work"
                className="chip is-active mono"
                onClick={(e) => handlePortalJump(e, '/work')}
                onPointerEnter={() => setCursor('view', 'Explore')}
                onPointerLeave={() => setCursor('default')}
              >
                <span>{t(lang, 'hero.cta.work')} →</span>
              </Link>
              <Link
                to="/craft"
                className="chip mono"
                onClick={(e) => handlePortalJump(e, '/craft')}
                onPointerEnter={() => setCursor('hover', 'Go')}
                onPointerLeave={() => setCursor('default')}
              >
                <span>{t(lang, 'meth.label')} ↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
