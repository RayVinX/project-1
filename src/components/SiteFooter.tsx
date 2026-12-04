// src/components/SiteFooter.tsx
import { Link } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import { CONTACT, formatPhoneDisplay, formatPhoneHref, ROUTE_CHAPTERS, t } from '../data/i18n';

export function SiteFooter() {
  const lang = useSceneStore((s) => s.lang);

  return (
    <footer className="site-foot">
      <div>
        <img
          src={`${import.meta.env.BASE_URL}assets/img/sawn-logo.png`}
          alt="SAWN — صَوْن"
          width={640}
          height={248}
          loading="lazy"
        />
        <p style={{ color: 'var(--taupe)', maxWidth: '32ch' }}>{t(lang, 'hero.lede')}</p>
      </div>

      <nav aria-label={t(lang, 'menu.aria')}>
        <h2>{t(lang, 'foot.pages')}</h2>
        <ul>
          {ROUTE_CHAPTERS.map((ch) => (
            <li key={ch.path}>
              <Link to={ch.path}>{t(lang, ch.labelKey)}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <div>
        <h2>{t(lang, 'con.reach')}</h2>
        <ul>
          {CONTACT.phones.map((phone) => (
            <li key={phone}>
              <a href={formatPhoneHref(phone)} dir="ltr" className="ltr">
                {formatPhoneDisplay(phone)}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="foot-meta">
        <span>{t(lang, 'foot.1')}</span>
        <span>{t(lang, 'foot.2')}</span>
      </div>
    </footer>
  );
}
