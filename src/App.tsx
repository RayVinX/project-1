// src/App.tsx
import { useEffect } from 'react';
import { Outlet, useLocation, useParams } from 'react-router-dom';
import { useSceneStore } from './store/useSceneStore';
import { usePerformanceGuard } from './hooks/usePerformanceGuard';
import { useScrollVelocity } from './hooks/useScrollVelocity';
import { PersistentCanvas } from './canvas/PersistentCanvas';
import { CornerHud } from './components/CornerHud';
import { IndexOverlay } from './components/IndexOverlay';
import { SiteFooter } from './components/SiteFooter';
import { MobileCta } from './components/MobileCta';
import { t } from './data/i18n';
import type { PracticeSlug, RoutePath } from './types/architecture';

const resolveRoutePath = (pathname: string): RoutePath => {
  if (pathname === '/') return '/';
  if (pathname === '/work') return '/work';
  if (pathname.startsWith('/work/')) return '/work/:slug';
  if (pathname === '/craft') return '/craft';
  if (pathname === '/lab') return '/lab';
  if (pathname === '/contact') return '/contact';
  return '/';
};

export function App() {
  const location = useLocation();
  const params = useParams<{ slug?: string }>();
  const lang = useSceneStore((s) => s.lang);
  const setActiveRoute = useSceneStore((s) => s.setActiveRoute);
  const setTransitionState = useSceneStore((s) => s.setTransitionState);

  usePerformanceGuard();
  useScrollVelocity();

  useEffect(() => {
    const route = resolveRoutePath(location.pathname);
    const practiceSlug = (params.slug as PracticeSlug | undefined) ?? null;

    setTransitionState(true, 0.5);
    setActiveRoute(route, practiceSlug);
    window.scrollTo({ top: 0, behavior: 'auto' });

    const timer = window.setTimeout(() => {
      setTransitionState(false, 0);
    }, 420);

    return () => window.clearTimeout(timer);
  }, [location.pathname, params.slug, setActiveRoute, setTransitionState]);

  // The 3D piece leads at the top of each page, then recedes so copy stays readable.
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const k = Math.min(1, window.scrollY / (window.innerHeight * 0.6));
      root.style.setProperty('--scene', (1 - k * 0.84).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [location.pathname]);

  return (
    <div className="sawn-shell" data-route={location.pathname === '/' ? 'home' : 'inner'}>
      <a className="skip mono" href="#main">
        {t(lang, 'skip')}
      </a>
      <div className="bg-atmosphere" aria-hidden="true" />
      <PersistentCanvas />
      <CornerHud />
      <IndexOverlay />
      <main id="main" className="route-stage">
        <Outlet />
      </main>
      <SiteFooter />
      <MobileCta />
    </div>
  );
}
