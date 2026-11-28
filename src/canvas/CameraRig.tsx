// src/canvas/CameraRig.tsx
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';
import type { CameraKeyframe, RoutePath } from '../types/architecture';

export const ROUTE_CAMERA_KEYFRAMES: Record<RoutePath, CameraKeyframe> = {
  '/': {
    position: [0.0, 0.15, 6.2],
    lookAt: [0.0, 0.0, 0.0],
    fov: 42,
    damping: 4.5,
    parallaxStrength: 0.35,
  },
  '/work': {
    position: [0.0, 0.4, 8.8],
    lookAt: [0.0, -0.1, -2.5],
    fov: 48,
    damping: 5.0,
    parallaxStrength: 0.55,
  },
  '/work/:slug': {
    position: [1.65, 0.25, 4.4],
    lookAt: [0.0, 0.05, 0.0],
    fov: 38,
    damping: 5.5,
    parallaxStrength: 0.25,
  },
  '/craft': {
    position: [0.0, 0.2, 5.6],
    lookAt: [0.0, 0.0, 0.0],
    fov: 40,
    damping: 6.0,
    parallaxStrength: 0.28,
  },
  '/lab': {
    position: [0.0, 1.1, 7.4],
    lookAt: [0.0, -0.15, 0.0],
    fov: 45,
    damping: 4.8,
    parallaxStrength: 0.45,
  },
  '/contact': {
    position: [0.0, 1.35, 6.0],
    lookAt: [0.0, -0.35, 0.0],
    fov: 44,
    damping: 4.2,
    parallaxStrength: 0.3,
  },
};

export function CameraRig() {
  const { camera } = useThree();
  const lookAtTarget = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const state = useSceneStore.getState();
    const kf = ROUTE_CAMERA_KEYFRAMES[state.activeRoute] ?? ROUTE_CAMERA_KEYFRAMES['/'];
    const rtlMirror = state.dir === 'rtl' ? -1 : 1;

    const px = state.prefersReducedMotion ? 0 : state.pointerNDC[0] * kf.parallaxStrength;
    const py = state.prefersReducedMotion ? 0 : state.pointerNDC[1] * (kf.parallaxStrength * 0.65);

    const targetX = kf.position[0] * rtlMirror + px;
    const targetY = kf.position[1] + py;
    const targetZ = kf.position[2] - state.scrollProgress * 0.85;

    const dt = Math.min(delta, 0.1);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, kf.damping, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, kf.damping, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, kf.damping, dt);

    lookAtTarget.current.x = THREE.MathUtils.damp(lookAtTarget.current.x, kf.lookAt[0] * rtlMirror, kf.damping, dt);
    lookAtTarget.current.y = THREE.MathUtils.damp(lookAtTarget.current.y, kf.lookAt[1], kf.damping, dt);
    lookAtTarget.current.z = THREE.MathUtils.damp(lookAtTarget.current.z, kf.lookAt[2], kf.damping, dt);

    camera.lookAt(lookAtTarget.current);
  });

  return null;
}
