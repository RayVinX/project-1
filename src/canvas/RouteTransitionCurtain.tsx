// src/canvas/RouteTransitionCurtain.tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';
import { BRAND_ACCENT_HEX } from '../data/i18n';

export function RouteTransitionCurtain() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const { isTransitioning, transitionProgress } = useSceneStore.getState();
    if (!meshRef.current) return;
    meshRef.current.visible = isTransitioning && transitionProgress > 0.01;
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 3.8]} visible={false}>
      <planeGeometry args={[16, 10]} />
      <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.12} />
    </mesh>
  );
}
