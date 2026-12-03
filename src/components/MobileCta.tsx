// src/components/MobileCta.tsx
// Phone-only action bar: appears once the first screen is scrolled past.
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import { CONTACT, formatPhoneHref, t } from '../data/i18n';

export function MobileCta() {
  const lang = useSceneStore((s) => s.lang);
  const { pathname } = useLocation();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const nearEnd =
        window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 360;
      setShown(window.scrollY > window.innerHeight * 0.7 && !nearEnd);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  return (
    <div className={`mobile-cta${shown ? ' is-shown' : ''}`} aria-hidden={!shown}>
      {pathname === '/contact' ? (
        <a className="btn-primary" href={formatPhoneHref(CONTACT.phones[0])} tabIndex={shown ? 0 : -1}>
          {t(lang, 'con.call')}
        </a>
      ) : (
        <Link className="btn-primary" to="/contact" tabIndex={shown ? 0 : -1}>
          {t(lang, 'hero.cta.contact')}
        </Link>
      )}
    </div>
  );
}
