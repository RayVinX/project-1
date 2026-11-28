// src/canvas/scenes/XRayBlueprintScene.tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';
import { BRAND_ACCENT_HEX } from '../../data/i18n';

export function XRayBlueprintScene() {
  const coreRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const { xrayCutLine, prefersReducedMotion } = useSceneStore.getState();
    if (!coreRef.current) return;
    const targetRotY = prefersReducedMotion ? 0 : state.clock.elapsedTime * 0.15 + xrayCutLine * 0.8;
    coreRef.current.rotation.y = THREE.MathUtils.damp(coreRef.current.rotation.y, targetRotY, 5, Math.min(delta, 0.1));
  });

  return (
    <group ref={coreRef}>
      {/* Exterior Shell */}
      <mesh>
        <boxGeometry args={[2.2, 2.8, 1.4]} />
        <meshPhysicalMaterial color="#1A0409" metalness={0.5} roughness={0.25} transparent opacity={0.42} />
      </mesh>
      {/* Structural Wireframe Lattice */}
      <mesh>
        <boxGeometry args={[2.0, 2.6, 1.2, 4, 6, 4]} />
        <meshBasicMaterial color={BRAND_ACCENT_HEX} wireframe />
      </mesh>
      {/* Diagnostic Core */}
      <mesh>
        <icosahedronGeometry args={[0.68, 1]} />
        <meshStandardMaterial color={BRAND_ACCENT_HEX} metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}
