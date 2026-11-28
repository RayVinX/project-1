// src/components/IndexOverlay.tsx
import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import {
  CLIENT_PATHWAYS,
  CONTACT,
  formatPhoneDisplay,
  PRACTICES,
  ROUTE_CHAPTERS,
  t,
} from '../data/i18n';

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

export function IndexOverlay() {
  const navigate = useNavigate();
  const location = useLocation();

  const lang = useSceneStore((s) => s.lang);
  const activeRoute = useSceneStore((s) => s.activeRoute);
  const activePracticeSlug = useSceneStore((s) => s.activePracticeSlug);
  const isIndexOpen = useSceneStore((s) => s.isIndexOpen);
  const setIndexOpen = useSceneStore((s) => s.setIndexOpen);
  const setActiveLabArtifactId = useSceneStore((s) => s.setActiveLabArtifactId);
  const setTransitionState = useSceneStore((s) => s.setTransitionState);
  const setCursor = useSceneStore((s) => s.setCursor);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isIndexOpen) {
        setIndexOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isIndexOpen, setIndexOpen]);

  const handleIndexNavigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetPath: string,
    afterSelect?: () => void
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
    setIndexOpen(false);
    afterSelect?.();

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

  return (
    <nav
      id="menu"
      className="menu"
      aria-label={t(lang, 'menu.aria')}
      aria-hidden={!isIndexOpen}
    >
      <div className="menu__grid">
        <div>
          <span className="label" style={{ marginBottom: '20px' }}>
            {t(lang, 'menu.aria')} — 05 {lang === 'ar' ? 'فصول' : 'Routes'}
          </span>
          <ol className="menu__list">
            {ROUTE_CHAPTERS.map((ch) => {
              const isCurrent =
                activeRoute === ch.path ||
                (ch.path === '/work' && activeRoute === '/work/:slug');
              return (
                <li key={ch.path}>
                  <Link
                    to={ch.path}
                    className={isCurrent ? 'is-active' : undefined}
                    onClick={(e) => handleIndexNavigate(e, ch.path)}
                    onPointerEnter={() => setCursor('hover', 'Go')}
                    onPointerLeave={() => setCursor('default')}
                  >
                    <span className="menu__n mono ltr">{ch.num}</span>
                    <span className="menu__mask">
                      <span className="menu__t">{t(lang, ch.labelKey)}</span>
                    </span>
                    <span className="menu__d mono">{t(lang, ch.descKey)}</span>
                  </Link>
                </li>
              );
            })}
          </ol>

          <div
            className="mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
              marginTop: '24px',
              color: 'var(--taupe)',
            }}
          >
            <span>{t(lang, 'hero.m1')}</span>
            <span className="ltr">
              {CONTACT.phones.map((p) => formatPhoneDisplay(p)).join('  ·  ')}
            </span>
          </div>
        </div>

        <aside className="menu__aside">
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: '12px',
              }}
            >
              <span className="label">{t(lang, 'prac.count')}</span>
              <Link
                to="/work"
                className="mono"
                style={{ color: 'var(--accent)' }}
                onClick={(e) => handleIndexNavigate(e, '/work')}
              >
                {t(lang, 'prac.filter.all')} ↗
              </Link>
            </div>

            <div className="menu__practices-grid" style={{ marginTop: '14px' }}>
              {PRACTICES.map((p) => {
                const isActivePractice = activePracticeSlug === p.slug;
                return (
                  <Link
                    key={p.id}
                    to={`/work/${p.slug}`}
                    className="menu__practice-card"
                    style={{
                      borderColor: isActivePractice ? 'var(--accent)' : undefined,
                    }}
                    onClick={(e) => handleIndexNavigate(e, `/work/${p.slug}`)}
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
                        {p.id} · {p.shortName[lang]}
                      </span>
                      <span className="mono ltr" style={{ color: 'var(--taupe)', fontSize: '10px' }}>
                        0{p.disciplines.length} {t(lang, 'prac.disciplines')}
                      </span>
                    </div>
                    <h4>{p.title[lang]}</h4>
                    <p>{p.subtitle[lang]}</p>
                  </Link>
                );
              })}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '20px',
              borderTop: '1px solid var(--line)',
              paddingTop: '20px',
            }}
          >
            <div>
              <span className="label">{t(lang, 'menu.pathways')}</span>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginTop: '12px',
                }}
              >
                {CLIENT_PATHWAYS.map((pathway) => (
                  <Link
                    key={pathway.id}
                    to="/lab"
                    className="chip mono"
                    style={{ padding: '6px 12px', fontSize: '10.5px' }}
                    onClick={(e) =>
                      handleIndexNavigate(e, '/lab', () =>
                        setActiveLabArtifactId(pathway.id)
                      )
                    }
                    onPointerEnter={() => setCursor('view', 'Inspect')}
                    onPointerLeave={() => setCursor('default')}
                  >
                    <span className="ltr" style={{ color: 'var(--accent)' }}>
                      {pathway.numberLabel}
                    </span>
                    <span>{pathway.title[lang]}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <span className="label">{t(lang, 'menu.principle')}</span>
              <p
                style={{
                  marginTop: '10px',
                  fontFamily: 'var(--serif)',
                  fontSize: '1.25rem',
                  color: 'var(--taupe)',
                  lineHeight: lang === 'ar' ? 1.55 : 1.25,
                }}
              >
                <em>{t(lang, 'menu.principleText')}</em>
              </p>
            </div>
          </div>

          <span className="menu__ar ar-word" aria-hidden="true">
            صَوْن
          </span>
        </aside>
      </div>
    </nav>
  );
}
