// src/canvas/scenes/PhysicsSandboxScene.tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';
import { BRAND_ACCENT_HEX } from '../../data/i18n';

export function PhysicsSandboxScene() {
  const chamberRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const { pointerNDC, prefersReducedMotion } = useSceneStore.getState();
    if (!chamberRef.current || prefersReducedMotion) return;
    const dt = Math.min(delta, 0.1);
    chamberRef.current.rotation.y = THREE.MathUtils.damp(
      chamberRef.current.rotation.y,
      pointerNDC[0] * 0.45 + state.clock.elapsedTime * 0.1,
      4,
      dt
    );
  });

  return (
    <group ref={chamberRef}>
      {/* P-01 Launch Pyramid Artifact */}
      <mesh position={[-2.1, 0.2, 0]}>
        <coneGeometry args={[0.75, 1.35, 4]} />
        <meshStandardMaterial color={BRAND_ACCENT_HEX} metalness={0.85} roughness={0.22} />
      </mesh>
      {/* P-02 Transform Intersecting Rings Artifact */}
      <mesh position={[0, 0.25, 0.3]}>
        <torusKnotGeometry args={[0.62, 0.16, 96, 16]} />
        <meshStandardMaterial color={BRAND_ACCENT_HEX} wireframe />
      </mesh>
      {/* P-03 Accelerate Chevron Artifact */}
      <mesh position={[2.1, 0.2, 0]}>
        <octahedronGeometry args={[0.82, 0]} />
        <meshStandardMaterial color={BRAND_ACCENT_HEX} metalness={0.85} roughness={0.22} />
      </mesh>
    </group>
  );
}
