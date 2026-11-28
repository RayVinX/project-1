// src/canvas/scenes/KineticStageScene.tsx
import { Suspense } from 'react';
import { BrandLogo3D } from '../BrandLogo3D';
import { BRAND_ACCENT_HEX } from '../../data/i18n';

export function KineticStageScene() {
  return (
    <group>
      <Suspense fallback={null}>
        <BrandLogo3D />
      </Suspense>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.1, 0]}>
        <ringGeometry args={[2.1, 2.12, 96]} />
        <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.32} />
      </mesh>
    </group>
  );
}
