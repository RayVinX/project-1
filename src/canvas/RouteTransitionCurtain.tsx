// src/canvas/RouteTransitionCurtain.tsx
import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';
import type { RoutePath } from '../types/architecture';
import {
  CURTAIN_FRAGMENT_SHADER,
  CURTAIN_VERTEX_SHADER,
  createBrandAccentUniforms,
} from './shaders/accentShaders';

/**
 * Full-viewport WebGL shader curtain wiping across route transitions.
 * Triggered either by explicit `isTransitioning` / `transitionProgress` store updates
 * or automatically whenever `activeRoute` changes, sweeping a brushed-gold (`#D6B27C`)
 * and silk heritage wine (`#22050B`) curtain across the camera frustum.
 */
export function RouteTransitionCurtain() {
  const { camera } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const prevRouteRef = useRef<RoutePath>(useSceneStore.getState().activeRoute);
  const autoProgressRef = useRef<number>(0);
  const isAutoWipingRef = useRef<boolean>(false);

  const uniforms = useMemo(() => createBrandAccentUniforms(), []);

  useFrame((state, delta) => {
    const {
      activeRoute,
      isTransitioning,
      transitionProgress,
      pointerNDC,
      prefersReducedMotion,
    } = useSceneStore.getState();

    const dt = Math.min(delta, 0.1);

    // Detect route transitions automatically so every navigation sweeps smoothly
    if (activeRoute !== prevRouteRef.current) {
      prevRouteRef.current = activeRoute;
      if (!prefersReducedMotion) {
        isAutoWipingRef.current = true;
        autoProgressRef.current = 0.02;
      }
    }

    if (isAutoWipingRef.current) {
      autoProgressRef.current += dt * 1.95;
      if (autoProgressRef.current >= 1.0) {
        autoProgressRef.current = 0;
        isAutoWipingRef.current = false;
      }
    }

    const effectiveProgress = isTransitioning
      ? transitionProgress
      : isAutoWipingRef.current
      ? autoProgressRef.current
      : 0;

    uniforms.uTime.value = prefersReducedMotion ? 0 : state.clock.elapsedTime;
    uniforms.uTransitionProgress.value = effectiveProgress;
    uniforms.uPointer.value = pointerNDC;

    if (!meshRef.current) return;

    const isVisible = effectiveProgress > 0.005 && effectiveProgress < 0.995;
    meshRef.current.visible = isVisible;

    if (isVisible) {
      // Keep the curtain locked directly in front of the active camera frustum
      const forward = new THREE.Vector3(0, 0, -1.6).applyQuaternion(camera.quaternion);
      meshRef.current.position.copy(camera.position).add(forward);
      meshRef.current.quaternion.copy(camera.quaternion);
    }
  });

  return (
    <mesh ref={meshRef} visible={false} renderOrder={999}>
      <planeGeometry args={[10, 7, 32, 24]} />
      <shaderMaterial
        vertexShader={CURTAIN_VERTEX_SHADER}
        fragmentShader={CURTAIN_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}
