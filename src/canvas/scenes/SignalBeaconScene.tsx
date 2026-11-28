// src/canvas/scenes/SignalBeaconScene.tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';
import { BRAND_ACCENT_HEX } from '../../data/i18n';

export function SignalBeaconScene() {
  const sphereRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const { prefersReducedMotion } = useSceneStore.getState();
    if (!sphereRef.current || prefersReducedMotion) return;
    sphereRef.current.rotation.y += Math.min(delta, 0.1) * 0.22;
    const scale = 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.04;
    sphereRef.current.scale.setScalar(scale);
  });

  return (
    <group>
      <mesh ref={sphereRef} position={[0, 0.2, 0]}>
        <icosahedronGeometry args={[1.45, 2]} />
        <meshBasicMaterial color={BRAND_ACCENT_HEX} wireframe transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
        <planeGeometry args={[14, 14, 24, 24]} />
        <meshBasicMaterial color={BRAND_ACCENT_HEX} wireframe transparent opacity={0.16} />
      </mesh>
    </group>
  );
}
