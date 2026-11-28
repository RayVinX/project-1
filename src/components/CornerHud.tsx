// src/components/CornerHud.tsx
import { Link, NavLink } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import { ROUTE_CHAPTERS, t } from '../data/i18n';

export function CornerHud() {
  const lang = useSceneStore((s) => s.lang);
  const activeRoute = useSceneStore((s) => s.activeRoute);
  const scrollProgress = useSceneStore((s) => s.scrollProgress);
  const isIndexOpen = useSceneStore((s) => s.isIndexOpen);
  const setLanguage = useSceneStore((s) => s.setLanguage);
  const setIndexOpen = useSceneStore((s) => s.setIndexOpen);
  const setCursor = useSceneStore((s) => s.setCursor);

  const normalizedPath = activeRoute === '/work/:slug' ? '/work' : activeRoute;
  const activeChapter =
    ROUTE_CHAPTERS.find((c) => c.path === normalizedPath) ?? ROUTE_CHAPTERS[0];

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
          onClick={() => {
            if (isIndexOpen) setIndexOpen(false);
          }}
        >
          <img
            src="/assets/img/sawn-logo.png"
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
                `hud__nav-link${isActive ? ' is-active' : ''}`
              }
              onPointerEnter={() => setCursor('hover', 'Go')}
              onPointerLeave={() => setCursor('default')}
              onClick={() => {
                if (isIndexOpen) setIndexOpen(false);
              }}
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
              onClick={() => setLanguage('en')}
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
              onClick={() => setLanguage('ar')}
              onPointerEnter={() => setCursor('hover', 'Lang')}
              onPointerLeave={() => setCursor('default')}
            >
              عربي
            </button>
          </div>

          <button
            className="hud__index mono"
            type="button"
            aria-expanded={isIndexOpen}
            aria-controls="menu"
            aria-label={t(lang, isIndexOpen ? 'idx.close' : 'idx.open')}
            onClick={() => setIndexOpen(!isIndexOpen)}
            onPointerEnter={() =>
              setCursor('hover', isIndexOpen ? 'Close' : 'Open')
            }
            onPointerLeave={() => setCursor('default')}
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
        </div>

        <div className="hud__progress mono" aria-hidden="true">
          <span className="hud__bar">
            <i style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }} />
          </span>
        </div>
      </header>
    </>
  );
}
