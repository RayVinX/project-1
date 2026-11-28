// src/canvas/scenes/CurvedGalleryScene.tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';
import { BRAND_ACCENT_HEX, PRACTICES } from '../../data/i18n';

export function CurvedGalleryScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const { scrollProgress, prefersReducedMotion } = useSceneStore.getState();
    if (!groupRef.current) return;
    const targetRotY = prefersReducedMotion ? 0 : -scrollProgress * Math.PI * 1.15 + state.clock.elapsedTime * 0.08;
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotY, 4, Math.min(delta, 0.1));
  });

  return (
    <group ref={groupRef}>
      {PRACTICES.map((practice, idx) => {
        const angle = (idx / PRACTICES.length) * Math.PI * 2;
        const radius = 3.2;
        return (
          <group
            key={practice.id}
            position={[Math.sin(angle) * radius, (idx - 1.5) * 0.55, Math.cos(angle) * radius - 1.5]}
            rotation={[0, angle, 0]}
          >
            <mesh>
              <octahedronGeometry args={[0.72, 1]} />
              <meshStandardMaterial color={BRAND_ACCENT_HEX} wireframe />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
