// src/canvas/PersistentCanvas.tsx
import { type ReactNode, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';
import { BRAND_ACCENT_HEX } from '../data/i18n';
import type { RoutePath } from '../types/architecture';
import { CameraRig } from './CameraRig';
import { RouteTransitionCurtain } from './RouteTransitionCurtain';
import { KineticStageScene } from './scenes/KineticStageScene';
import { CurvedGalleryScene } from './scenes/CurvedGalleryScene';
import { XRayBlueprintScene } from './scenes/XRayBlueprintScene';
import { PhysicsSandboxScene } from './scenes/PhysicsSandboxScene';
import { SignalBeaconScene } from './scenes/SignalBeaconScene';

/**
 * Smoothly crossfades visibility, scale, and Z-depth across mounted 3D route scenes
 * so that all 5 scenes stay warm in the persistent WebGL context without unmounting
 * or flashing during navigation.
 */
function PersistentSceneCrossfader({
  matchRoutes,
  children,
}: {
  matchRoutes: RoutePath[];
  children: ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const weightRef = useRef<number>(
    matchRoutes.includes(useSceneStore.getState().activeRoute) ? 1 : 0
  );

  useFrame((_, delta) => {
    const { activeRoute, prefersReducedMotion } = useSceneStore.getState();
    const isTarget = matchRoutes.includes(activeRoute);
    const targetWeight = isTarget ? 1.0 : 0.0;
    const dt = Math.min(delta, 0.1);
    const lambda = prefersReducedMotion ? 18.0 : 7.5;

    weightRef.current = THREE.MathUtils.damp(
      weightRef.current,
      targetWeight,
      lambda,
      dt
    );

    if (!groupRef.current) return;

    const w = weightRef.current;
    // Hide completely when faded below threshold so inactive scenes cost 0 draw calls
    const isVisible = w > 0.015;
    groupRef.current.visible = isVisible;

    if (isVisible) {
      const easedScale = 0.88 + 0.12 * w;
      groupRef.current.scale.setScalar(easedScale);
      groupRef.current.position.z = (1 - w) * -1.4;
    }
  });

  return <group ref={groupRef}>{children}</group>;
}

export function PersistentCanvas() {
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
        <ambientLight intensity={0.68} color="#F3ECE2" />
        <directionalLight position={[4, 6, 5]} intensity={1.9} color={BRAND_ACCENT_HEX} />
        <directionalLight position={[-5, 3, -4]} intensity={0.65} color="#F3ECE2" />
        <pointLight position={[-4, -2, 3]} intensity={1.15} color="#3E0B17" />

        {/* Studio reflections built from light panels (no network HDRI) so the metal reads as polished */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={4} color="#FFF3DC" position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
          <Lightformer form="rect" intensity={2.2} color="#FFFFFF" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={1.6} color="#D6B27C" position={[6, 0, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer form="ring" intensity={2.5} color="#FFF3DC" position={[0, 0.5, 7]} scale={4} />
          <Lightformer form="rect" intensity={0.3} color="#7A1F33" position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
        </Environment>

        <CameraRig />
        <RouteTransitionCurtain />

        {/* All 5 route scenes remain mounted in the persistent WebGL context and crossfade smoothly */}
        <PersistentSceneCrossfader matchRoutes={['/']}>
          <KineticStageScene />
        </PersistentSceneCrossfader>

        <PersistentSceneCrossfader matchRoutes={['/work', '/work/:slug']}>
          <CurvedGalleryScene />
        </PersistentSceneCrossfader>

        <PersistentSceneCrossfader matchRoutes={['/craft']}>
          <XRayBlueprintScene />
        </PersistentSceneCrossfader>

        <PersistentSceneCrossfader matchRoutes={['/lab']}>
          <PhysicsSandboxScene />
        </PersistentSceneCrossfader>

        <PersistentSceneCrossfader matchRoutes={['/contact']}>
          <SignalBeaconScene />
        </PersistentSceneCrossfader>
      </Canvas>
    </div>
  );
}
