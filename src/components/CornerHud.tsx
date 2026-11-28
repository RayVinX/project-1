// src/components/CornerHud.tsx
import { useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import { getPracticeBySlug, ROUTE_CHAPTERS, t } from '../data/i18n';

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

export function CornerHud() {
  const navigate = useNavigate();
  const location = useLocation();

  const lang = useSceneStore((s) => s.lang);
  const activeRoute = useSceneStore((s) => s.activeRoute);
  const activePracticeSlug = useSceneStore((s) => s.activePracticeSlug);
  const scrollProgress = useSceneStore((s) => s.scrollProgress);
  const isIndexOpen = useSceneStore((s) => s.isIndexOpen);
  const setLanguage = useSceneStore((s) => s.setLanguage);
  const setIndexOpen = useSceneStore((s) => s.setIndexOpen);
  const setTransitionState = useSceneStore((s) => s.setTransitionState);
  const setCursor = useSceneStore((s) => s.setCursor);

  const indexBtnRef = useRef<HTMLButtonElement | null>(null);

  const normalizedPath = activeRoute === '/work/:slug' ? '/work' : activeRoute;
  const activeChapter =
    ROUTE_CHAPTERS.find((c) => c.path === normalizedPath) ?? ROUTE_CHAPTERS[0];
  const activePractice = getPracticeBySlug(activePracticeSlug);

  const handleTransitionNav = (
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
    if (isIndexOpen) {
      setIndexOpen(false);
    }

    if (location.pathname === targetPath) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setTransitionState(true, 0.35);
    const doc = document as ViewTransitionDocument;

    if (typeof doc.startViewTransition === 'function') {
      try {
        const vt = doc.startViewTransition(() => {
          navigate(targetPath);
        });
        vt.finished.finally(() => {
          setTransitionState(false, 0);
        });
      } catch {
        navigate(targetPath);
        window.setTimeout(() => setTransitionState(false, 0), 420);
      }
    } else {
      navigate(targetPath);
      window.setTimeout(() => setTransitionState(false, 0), 420);
    }
  };

  const handleLanguageSwitch = (nextLang: 'en' | 'ar') => {
    if (lang === nextLang) return;
    const doc = document as ViewTransitionDocument;
    if (typeof doc.startViewTransition === 'function') {
      try {
        doc.startViewTransition(() => {
          setLanguage(nextLang);
        });
      } catch {
        setLanguage(nextLang);
      }
    } else {
      setLanguage(nextLang);
    }
  };

  const handleMagneticMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = indexBtnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleMagneticLeave = () => {
    const el = indexBtnRef.current;
    if (el) {
      el.style.transform = 'translate3d(0, 0, 0)';
    }
    setCursor('default');
  };

  const pctDisplay = `${Math.round(scrollProgress * 100)
    .toString()
    .padStart(3, '0')}%`;

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <div className="frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>

      <header className="hud">
        <Link
          to="/"
          className="hud__mark"
          aria-label={t(lang, 'hud.home')}
          onPointerEnter={() => setCursor('hover', 'Top')}
          onPointerLeave={() => setCursor('default')}
          onClick={(e) => handleTransitionNav(e, '/')}
        >
          <img
            src={`${import.meta.env.BASE_URL}assets/img/sawn-logo.png`}
            alt="SAWN — صَوْن"
            width={640}
            height={248}
          />
        </Link>

        <nav className="hud__nav mono" aria-label="Primary routes">
          {ROUTE_CHAPTERS.map((ch) => (
            <NavLink
              key={ch.path}
              to={ch.path}
              end={ch.path === '/'}
              className={({ isActive }) =>
                `hud__nav-link${
                  isActive || (ch.path === '/work' && activeRoute === '/work/:slug')
                    ? ' is-active'
                    : ''
                }`
              }
              onPointerEnter={() => setCursor('hover', 'Go')}
              onPointerLeave={() => setCursor('default')}
              onClick={(e) => handleTransitionNav(e, ch.path)}
            >
              <span className="nav-num ltr">{ch.num}</span>
              <span>{t(lang, ch.labelKey)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="hud__tr">
          <div
            className="lang mono"
            role="group"
            aria-label={t(lang, 'lang.label')}
          >
            <button
              type="button"
              lang="en"
              aria-pressed={lang === 'en'}
              onClick={() => handleLanguageSwitch('en')}
              onPointerEnter={() => setCursor('hover', 'Lang')}
              onPointerLeave={() => setCursor('default')}
            >
              EN
            </button>
            <span className="lang__sep" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              lang="ar"
              aria-pressed={lang === 'ar'}
              onClick={() => handleLanguageSwitch('ar')}
              onPointerEnter={() => setCursor('hover', 'Lang')}
              onPointerLeave={() => setCursor('default')}
            >
              عربي
            </button>
          </div>

          <button
            ref={indexBtnRef}
            className="hud__index mono"
            type="button"
            aria-expanded={isIndexOpen}
            aria-controls="menu"
            aria-label={t(lang, isIndexOpen ? 'idx.close' : 'idx.open')}
            onClick={() => setIndexOpen(!isIndexOpen)}
            onPointerMove={handleMagneticMove}
            onPointerEnter={() =>
              setCursor('hover', isIndexOpen ? 'Close' : 'Open')
            }
            onPointerLeave={handleMagneticLeave}
          >
            <span className="hud__index-label">
              {t(lang, isIndexOpen ? 'idx.close' : 'idx.open')}
            </span>
            <span className="hud__brk" aria-hidden="true">
              [
            </span>
            <span className="hud__plus" aria-hidden="true" />
            <span className="hud__brk" aria-hidden="true">
              ]
            </span>
          </button>
        </div>

        <div className="hud__chapter mono" aria-live="polite">
          <span className="roll ltr">
            <span className="js-chapter-num">{activeChapter.num}</span>
          </span>
          <span className="hud__dim">&nbsp;/ 05 —&nbsp;</span>
          <span className="roll">
            <span>{t(lang, activeChapter.labelKey)}</span>
          </span>
          {activeRoute === '/work/:slug' && activePractice && (
            <span className="hud__subchapter">
              &nbsp;·&nbsp;
              <b className="ltr" style={{ color: 'var(--accent)', fontWeight: 400 }}>
                {activePractice.id}
              </b>{' '}
              {activePractice.shortName[lang]}
            </span>
          )}
        </div>

        <div className="hud__progress mono" aria-hidden="true">
          <span className="ltr" style={{ fontSize: '10px', color: 'var(--accent)' }}>
            {pctDisplay}
          </span>
          <span className="hud__bar">
            <i
              style={{
                transform: `scaleX(${Math.max(0.02, scrollProgress).toFixed(4)})`,
              }}
            />
          </span>
        </div>
      </header>
    </>
  );
}
