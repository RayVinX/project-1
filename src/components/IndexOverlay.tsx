// src/components/IndexOverlay.tsx
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import { PRACTICES, ROUTE_CHAPTERS, t } from '../data/i18n';

export function IndexOverlay() {
  const lang = useSceneStore((s) => s.lang);
  const isIndexOpen = useSceneStore((s) => s.isIndexOpen);
  const setIndexOpen = useSceneStore((s) => s.setIndexOpen);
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

  return (
    <nav
      id="menu"
      className="menu"
      aria-label={t(lang, 'menu.aria')}
      aria-hidden={!isIndexOpen}
    >
      <div className="menu__grid">
        <ol className="menu__list">
          {ROUTE_CHAPTERS.map((ch) => (
            <li key={ch.path}>
              <Link
                to={ch.path}
                onClick={() => setIndexOpen(false)}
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
          ))}
        </ol>

        <aside className="menu__aside">
          <div>
            <span className="label">{t(lang, 'prac.count')}</span>
            <div className="menu__practices-grid" style={{ marginTop: '14px' }}>
              {PRACTICES.map((p) => (
                <Link
                  key={p.id}
                  to={`/work/${p.slug}`}
                  className="menu__practice-card"
                  onClick={() => setIndexOpen(false)}
                  onPointerEnter={() => setCursor('view', 'Explore')}
                  onPointerLeave={() => setCursor('default')}
                >
                  <span className="mono ltr" style={{ color: 'var(--accent)' }}>
                    {p.id} — {p.disciplines.length} {t(lang, 'prac.disciplines')}
                  </span>
                  <h4>{p.title[lang]}</h4>
                  <p>{p.subtitle[lang]}</p>
                </Link>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <span className="label">{t(lang, 'menu.pathways')}</span>
              <p style={{ marginTop: '10px', fontFamily: 'var(--serif)', fontSize: '1.35rem' }}>
                {t(lang, 'menu.pathwaysList')}
              </p>
            </div>
            <div>
              <span className="label">{t(lang, 'menu.principle')}</span>
              <p
                style={{
                  marginTop: '10px',
                  fontFamily: 'var(--serif)',
                  fontSize: '1.25rem',
                  color: 'var(--taupe)',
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
