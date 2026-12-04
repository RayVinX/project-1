// src/types/architecture.ts

export type Language = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

export type RoutePath =
  | '/'
  | '/work'
  | '/work/:slug'
  | '/craft'
  | '/lab'
  | '/contact';

export type PracticeSlug = 'create' | 'optimize' | 'brand' | 'structure';
export type BespokeStudyId = 'genesis' | 'convergence' | 'signature' | 'framework';
export type CursorMode = 'default' | 'hover' | 'view' | 'drag' | 'xray' | 'copy';
export type PerformanceTier = 'high' | 'medium' | 'low' | 'reduced-motion';

export interface Vec3Tuple {
  readonly 0: number;
  readonly 1: number;
  readonly 2: number;
}

export interface CameraKeyframe {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  damping: number;
  parallaxStrength: number;
}

export interface DisciplineItem {
  id: string;               // e.g. "01" .. "14"
  indexLabel: string;       // e.g. "01 / 14"
  slug: string;             // e.g. "business-creation-a-to-z"
  practiceSlug: PracticeSlug;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  deliverables: Record<Language, string[]>;
}

export interface PracticeCluster {
  id: string;               // "01" | "02" | "03" | "04"
  slug: PracticeSlug;       // "create" | "optimize" | "brand" | "structure"
  figureId: BespokeStudyId; // "genesis" | "convergence" | "signature" | "framework"
  figureCaption: Record<Language, string>;
  shortName: Record<Language, string>;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  description: Record<Language, string>;
  disciplines: DisciplineItem[];
}

export interface ClientPathway {
  id: 'P-01' | 'P-02' | 'P-03';
  slug: 'launch' | 'transform' | 'accelerate';
  glyph: 'pyramid' | 'rings' | 'chevron';
  numberLabel: string;      // "P—01" | "P—02" | "P—03"
  title: Record<Language, string>;
  description: Record<Language, string>;
  recommendedPractices: PracticeSlug[];
}

export interface EngagementModel {
  code: 'A' | 'B' | 'C' | '—';
  slug: 'advisory' | 'supervision' | 'execution' | 'commercial';
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export interface MethodologyStep {
  number: '01' | '02' | '03' | '04';
  word: Record<Language, string>;
  description: Record<Language, string>;
  scrubRange: [number, number]; // e.g. [0.0, 0.25]
}

export interface BrandAccentShaderUniforms {
  uAccent: { value: [number, number, number] }; // Fixed: [0.8392, 0.6980, 0.4863] (#D6B27C)
  uTime: { value: number };
  uScrollProgress: { value: number };           // Normalized [0..1]
  uVelocity: { value: number };                 // Signed scroll velocity [-1..1]
  uPointer: { value: [number, number] };        // Normalized NDC pointer [-1..1, -1..1]
  uCutLine: { value: number };                  // Normalized X-ray cut plane [0..1]
  uTransitionProgress: { value: number };       // Route transition curtain [0..1]
}

export interface SceneStoreState {
  // Localization & Navigation
  lang: Language;
  dir: Direction;
  activeRoute: RoutePath;
  activePracticeSlug: PracticeSlug | null;
  activeFilterPractice: PracticeSlug | 'all';
  isIndexOpen: boolean;

  // Scroll & Motion Telemetry
  scrollProgress: number;       // 0.0 -> 1.0 within active route
  scrollVelocity: number;       // Normalized velocity (-1.0 -> 1.0)
  pointerNDC: [number, number]; // [-1..1, -1..1]
  xrayCutLine: number;          // 0.0 -> 1.0 for /craft X-ray peel (scroll + drag override)
  activeLabArtifactId: string | null; // Selected pathway/model in /lab
  beaconRippleTimestamp: number;      // Triggers radial shockwave on /contact

  // Transition & Cursor State
  isTransitioning: boolean;
  transitionProgress: number;   // 0.0 -> 1.0
  cursorMode: CursorMode;
  cursorLabel: string;

  // Performance Guard Telemetry
  performanceTier: PerformanceTier;
  dpr: [number, number];
  isTabVisible: boolean;
  prefersReducedMotion: boolean;

  // Actions
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setActiveRoute: (route: RoutePath, practiceSlug?: PracticeSlug | null) => void;
  setActiveFilterPractice: (filter: PracticeSlug | 'all') => void;
  setIndexOpen: (open: boolean) => void;
  setScrollTelemetry: (progress: number, velocity: number) => void;
  setPointerNDC: (x: number, y: number) => void;
  setXrayCutLine: (cut: number) => void;
  setActiveLabArtifactId: (id: string | null) => void;
  triggerBeaconRipple: () => void;
  setTransitionState: (isTransitioning: boolean, progress?: number) => void;
  setCursor: (mode: CursorMode, label?: string) => void;
  setPerformanceState: (partial: Partial<Pick<SceneStoreState, 'performanceTier' | 'dpr' | 'isTabVisible' | 'prefersReducedMotion'>>) => void;
}
