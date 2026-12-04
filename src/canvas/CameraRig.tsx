// src/canvas/CameraRig.tsx
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';
import type { CameraKeyframe, RoutePath } from '../types/architecture';

/**
 * Canonical Base Camera Keyframes per Route (`scrollProgress = 0.0`)
 * Locked to ARCHITECTURE.md §3.1.
 */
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

// Exact pointer parallax [dx, dy] amplitudes per route from ARCHITECTURE.md §3.1 table
const ROUTE_PARALLAX_AMPLITUDES: Record<RoutePath, [number, number]> = {
  '/': [0.35, 0.22],
  '/work': [0.55, 0.3],
  '/work/:slug': [0.25, 0.18],
  '/craft': [0.28, 0.2],
  '/lab': [0.45, 0.35],
  '/contact': [0.3, 0.2],
};

interface ScrollCameraOffset {
  posOffset: [number, number, number];
  lookAtOffset: [number, number, number];
  fovOffset: number;
}

/**
 * Computes route-specific scroll-scrubbed camera offsets (`0% -> 100%`)
 * matching ARCHITECTURE.md §4.1 – §4.6 milestones.
 */
function computeScrollCameraOffset(
  route: RoutePath,
  progress: number,
  rtlMirror: number
): ScrollCameraOffset {
  const s = THREE.MathUtils.clamp(progress, 0, 1);

  switch (route) {
    case '/': {
      // §4.1:
      // 0%–25%: Camera Z glides from 6.20 to 5.10 (deltaZ = -1.10)
      // 25%–60%: Camera orbits x: 0.0 -> 0.85 (LTR) / -0.85 (RTL); z: 5.10 -> 5.75
      // 60%–85%: Halo view settles x back toward center
      // 85%–100%: Portal zoom dives through center aperture (z: 5.75 -> 2.15, fov: 42 -> 54)
      const tHero = THREE.MathUtils.clamp(s / 0.25, 0, 1);
      const tPillar = THREE.MathUtils.smoothstep(s, 0.25, 0.6);
      const tHalo = THREE.MathUtils.smoothstep(s, 0.6, 0.85);
      const tPortal = THREE.MathUtils.smoothstep(s, 0.85, 1.0);

      let z = THREE.MathUtils.lerp(0.0, -1.1, tHero);
      z = THREE.MathUtils.lerp(z, -0.45, tPillar);
      z = THREE.MathUtils.lerp(z, -4.05, tPortal); // 6.20 - 4.05 = 2.15

      const xOrbit = Math.sin(tPillar * Math.PI) * 0.85 * (1 - tHalo * 0.65) * rtlMirror;
      const yOffset = tHalo * 0.22 * (1 - tPortal);
      const fovOffset = tPortal * 12; // 42 -> 54

      return {
        posOffset: [xOrbit, yOffset, z],
        lookAtOffset: [xOrbit * 0.25, 0, 0],
        fovOffset,
      };
    }

    case '/work': {
      // §4.2:
      // 0%–15%: Descends from y = 0.80, z = 9.40 to y = 0.40, z = 8.80
      // 15%–100%: Smoothly tracks along the helical depth gallery spine
      const tIntro = 1 - THREE.MathUtils.smoothstep(s, 0.0, 0.15);
      const yOffset = tIntro * 0.4 - s * 0.35;
      const zOffset = tIntro * 0.6 - s * 1.15;
      return {
        posOffset: [0, yOffset, zOffset],
        lookAtOffset: [0, -s * 0.25, 0],
        fovOffset: 0,
      };
    }

    case '/work/:slug': {
      // §4.3:
      // 80%–100%: Camera pulls back deltaZ = +1.2 for Next Practice Portal Preview
      const tPullback = THREE.MathUtils.smoothstep(s, 0.8, 1.0);
      return {
        posOffset: [0, 0, tPullback * 1.2],
        lookAtOffset: [0, -s * 0.08, 0],
        fovOffset: tPullback * 4,
      };
    }

    case '/craft': {
      // §4.4:
      // 25%–50%: Orbits 18 deg around Y while inspecting blueprint planes
      const orbitAngle = THREE.MathUtils.smoothstep(s, 0.2, 0.85) * 0.314 * rtlMirror;
      const dx = Math.sin(orbitAngle) * 0.95;
      const dz = (Math.cos(orbitAngle) - 1) * 0.95 - s * 0.45;
      const dy = (0.5 - s) * 0.28;
      return {
        posOffset: [dx, dy, dz],
        lookAtOffset: [0, (0.5 - s) * 0.18, 0],
        fovOffset: 0,
      };
    }

    case '/lab': {
      // §4.5:
      // 45%–100%: Camera tilts down deltaY = -0.55 for the 4 Engagement Models Matrix
      const tMatrix = THREE.MathUtils.smoothstep(s, 0.45, 1.0);
      return {
        posOffset: [0, -tMatrix * 0.55, -tMatrix * 0.65],
        lookAtOffset: [0, -tMatrix * 0.4, 0],
        fovOffset: 0,
      };
    }

    case '/contact': {
      // §4.6:
      // 50%–100%: Camera glides closer to the beacon (z: 6.00 -> 4.65 => deltaZ = -1.35)
      const tTerminal = THREE.MathUtils.smoothstep(s, 0.5, 1.0);
      return {
        posOffset: [0, -tTerminal * 0.25, -tTerminal * 1.35],
        lookAtOffset: [0, tTerminal * 0.12, 0],
        fovOffset: -tTerminal * 2,
      };
    }
  }
}

export function CameraRig() {
  const { camera } = useThree();
  const lookAtTarget = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const state = useSceneStore.getState();
    const kf = ROUTE_CAMERA_KEYFRAMES[state.activeRoute] ?? ROUTE_CAMERA_KEYFRAMES['/'];
    const [ampX, ampY] = ROUTE_PARALLAX_AMPLITUDES[state.activeRoute] ?? [
      kf.parallaxStrength,
      kf.parallaxStrength * 0.65,
    ];
    const rtlMirror = state.dir === 'rtl' ? -1 : 1;

    const px = state.prefersReducedMotion ? 0 : state.pointerNDC[0] * ampX;
    const py = state.prefersReducedMotion ? 0 : state.pointerNDC[1] * ampY;

    const scrollOffsets = computeScrollCameraOffset(
      state.activeRoute,
      state.scrollProgress,
      rtlMirror
    );

    const targetX = kf.position[0] * rtlMirror + scrollOffsets.posOffset[0] + px;
    const targetY = kf.position[1] + scrollOffsets.posOffset[1] + py;
    const targetZ = kf.position[2] + scrollOffsets.posOffset[2];

    const targetLookX = kf.lookAt[0] * rtlMirror + scrollOffsets.lookAtOffset[0] + px * 0.25;
    const targetLookY = kf.lookAt[1] + scrollOffsets.lookAtOffset[1] + py * 0.25;
    const targetLookZ = kf.lookAt[2] + scrollOffsets.lookAtOffset[2];

    const dt = Math.min(delta, 0.1);
    const lambda = state.prefersReducedMotion ? kf.damping * 2.2 : kf.damping;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, lambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, lambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, lambda, dt);

    lookAtTarget.current.x = THREE.MathUtils.damp(lookAtTarget.current.x, targetLookX, lambda, dt);
    lookAtTarget.current.y = THREE.MathUtils.damp(lookAtTarget.current.y, targetLookY, lambda, dt);
    lookAtTarget.current.z = THREE.MathUtils.damp(lookAtTarget.current.z, targetLookZ, lambda, dt);

    // Smoothly damp PerspectiveCamera FOV across routes and portal dives
    if ('fov' in camera) {
      const perspCam = camera as THREE.PerspectiveCamera;
      const targetFov = kf.fov + scrollOffsets.fovOffset;
      if (Math.abs(perspCam.fov - targetFov) > 0.01) {
        perspCam.fov = THREE.MathUtils.damp(perspCam.fov, targetFov, lambda, dt);
        perspCam.updateProjectionMatrix();
      }
    }

    camera.lookAt(lookAtTarget.current);
  });

  return null;
}
