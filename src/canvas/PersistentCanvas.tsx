// src/canvas/PersistentCanvas.tsx
import { Canvas } from '@react-three/fiber';
import { useSceneStore } from '../store/useSceneStore';
import { BRAND_ACCENT_HEX } from '../data/i18n';
import { CameraRig } from './CameraRig';
import { RouteTransitionCurtain } from './RouteTransitionCurtain';
import { KineticStageScene } from './scenes/KineticStageScene';
import { CurvedGalleryScene } from './scenes/CurvedGalleryScene';
import { XRayBlueprintScene } from './scenes/XRayBlueprintScene';
import { PhysicsSandboxScene } from './scenes/PhysicsSandboxScene';
import { SignalBeaconScene } from './scenes/SignalBeaconScene';

export function PersistentCanvas() {
  const activeRoute = useSceneStore((s) => s.activeRoute);
  const dpr = useSceneStore((s) => s.dpr);
  const isTabVisible = useSceneStore((s) => s.isTabVisible);

  return (
    <div className="persistent-canvas-wrap" aria-hidden="true">
      <Canvas
        dpr={dpr}
        frameloop={isTabVisible ? 'always' : 'demand'}
        camera={{ position: [0, 0.15, 6.2], fov: 42, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.65} color="#F3ECE2" />
        <directionalLight position={[4, 6, 5]} intensity={1.85} color={BRAND_ACCENT_HEX} />
        <pointLight position={[-4, -2, 3]} intensity={1.1} color="#3E0B17" />

        <CameraRig />
        <RouteTransitionCurtain />

        {activeRoute === '/' && <KineticStageScene />}
        {(activeRoute === '/work' || activeRoute === '/work/:slug') && <CurvedGalleryScene />}
        {activeRoute === '/craft' && <XRayBlueprintScene />}
        {activeRoute === '/lab' && <PhysicsSandboxScene />}
        {activeRoute === '/contact' && <SignalBeaconScene />}
      </Canvas>
    </div>
  );
}
