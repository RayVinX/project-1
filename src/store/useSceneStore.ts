// src/store/useSceneStore.ts
import { create } from 'zustand';
import type {
  CursorMode,
  Direction,
  Language,
  PracticeSlug,
  RoutePath,
  SceneStoreState,
} from '../types/architecture';
import { STR } from '../data/i18n';

const getInitialLanguage = (): Language => {
  if (typeof window === 'undefined') return 'en';
  try {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    if (urlLang === 'en' || urlLang === 'ar') return urlLang;
    const saved = window.localStorage.getItem('sawn-lang');
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
};

const syncDomLanguage = (lang: Language, dir: Direction) => {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.documentElement.dir = dir;
  document.title = STR[lang]['doc.title'] || 'SAWN — Business Advisory & Development';
  try {
    window.localStorage.setItem('sawn-lang', lang);
  } catch {
    // Ignore storage errors
  }
};

const initialLang = getInitialLanguage();
const initialDir: Direction = initialLang === 'ar' ? 'rtl' : 'ltr';
syncDomLanguage(initialLang, initialDir);

export const useSceneStore = create<SceneStoreState>((set, get) => ({
  // Localization & Navigation
  lang: initialLang,
  dir: initialDir,
  activeRoute: '/',
  activePracticeSlug: null,
  activeFilterPractice: 'all',
  isIndexOpen: false,

  // Scroll & Motion Telemetry
  scrollProgress: 0,
  scrollVelocity: 0,
  pointerNDC: [0, 0],
  xrayCutLine: 0.42,
  activeLabArtifactId: 'P-01',
  beaconRippleTimestamp: 0,

  // Transition & Cursor State
  isTransitioning: false,
  transitionProgress: 0,
  cursorMode: 'default',
  cursorLabel: '',

  // Performance Guard Telemetry
  performanceTier: 'high',
  dpr: [1, 2],
  isTabVisible: true,
  prefersReducedMotion:
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,

  // Actions
  setLanguage: (lang: Language) => {
    const dir: Direction = lang === 'ar' ? 'rtl' : 'ltr';
    syncDomLanguage(lang, dir);
    set({ lang, dir });
  },

  toggleLanguage: () => {
    const nextLang: Language = get().lang === 'en' ? 'ar' : 'en';
    const nextDir: Direction = nextLang === 'ar' ? 'rtl' : 'ltr';
    syncDomLanguage(nextLang, nextDir);
    set({ lang: nextLang, dir: nextDir });
  },

  setActiveRoute: (route: RoutePath, practiceSlug: PracticeSlug | null = null) =>
    set({
      activeRoute: route,
      activePracticeSlug: practiceSlug,
      scrollProgress: 0,
      scrollVelocity: 0,
    }),

  setActiveFilterPractice: (filter: PracticeSlug | 'all') =>
    set({ activeFilterPractice: filter }),

  setIndexOpen: (open: boolean) => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('menu-open', open);
    }
    set({ isIndexOpen: open });
  },

  setScrollTelemetry: (progress: number, velocity: number) =>
    set({ scrollProgress: progress, scrollVelocity: velocity }),

  setPointerNDC: (x: number, y: number) =>
    set({ pointerNDC: [x, y] }),

  setXrayCutLine: (cut: number) =>
    set({ xrayCutLine: Math.max(0, Math.min(1, cut)) }),

  setActiveLabArtifactId: (id: string | null) =>
    set({ activeLabArtifactId: id }),

  triggerBeaconRipple: () =>
    set({ beaconRippleTimestamp: performance.now() }),

  setTransitionState: (isTransitioning: boolean, progress?: number) =>
    set((state) => ({
      isTransitioning,
      transitionProgress: progress ?? state.transitionProgress,
    })),

  setCursor: (mode: CursorMode, label = '') =>
    set({ cursorMode: mode, cursorLabel: label }),

  setPerformanceState: (partial) =>
    set((state) => ({
      ...state,
      ...partial,
    })),
}));
