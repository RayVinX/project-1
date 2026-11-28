// src/canvas/BrandLogo3D.tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';
import { BRAND_ACCENT_HEX } from '../data/i18n';

export function BrandLogo3D() {
  const groupRef = useRef<THREE.Group>(null);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const markTexture = useTexture('/assets/img/sawn-mark.png');

  useFrame((state, delta) => {
    const { scrollProgress, prefersReducedMotion } = useSceneStore.getState();
    const dt = Math.min(delta, 0.1);
    if (groupRef.current) {
      const targetRotY = prefersReducedMotion ? 0 : state.clock.elapsedTime * 0.18 + scrollProgress * 1.4;
      groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotY, 4, dt);
    }
    if (ringOuterRef.current && !prefersReducedMotion) {
      ringOuterRef.current.rotation.z += dt * 0.22;
    }
    if (ringInnerRef.current && !prefersReducedMotion) {
      ringInnerRef.current.rotation.x -= dt * 0.16;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Extruded Brushed-Metal Medallion Base */}
      <mesh position={[0, 0, -0.12]}>
        <cylinderGeometry args={[1.45, 1.45, 0.16, 64]} />
        <meshPhysicalMaterial
          color={BRAND_ACCENT_HEX}
          metalness={0.88}
          roughness={0.24}
          clearcoat={0.65}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* Frosted-Glass Subsurface Plate */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.38, 1.38, 0.12, 64]} />
        <meshPhysicalMaterial
          color="#1A0409"
          transmission={0.82}
          thickness={0.65}
          roughness={0.16}
          ior={1.48}
        />
      </mesh>

      {/* SAWN Emblem Relief Plane (/assets/img/sawn-mark.png) */}
      <mesh position={[0, 0, 0.09]}>
        <planeGeometry args={[1.85, 1.8]} />
        <meshStandardMaterial
          map={markTexture}
          transparent
          alphaTest={0.05}
          metalness={0.6}
          roughness={0.28}
        />
      </mesh>

      {/* Counter-Rotating Architectural Hairline Rings */}
      <mesh ref={ringInnerRef}>
        <torusGeometry args={[1.85, 0.008, 16, 128]} />
        <meshBasicMaterial color={BRAND_ACCENT_HEX} />
      </mesh>
      <mesh ref={ringOuterRef} rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[2.25, 0.005, 16, 128]} />
        <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.65} />
      </mesh>
    </group>
  );
}
