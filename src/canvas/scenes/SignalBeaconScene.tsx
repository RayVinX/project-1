// src/canvas/scenes/SignalBeaconScene.tsx
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';
import { BRAND_ACCENT_HEX } from '../../data/i18n';
import {
  ACCENT_FRAGMENT_SHADER,
  ACCENT_VERTEX_SHADER,
  BEACON_TERRAIN_FRAGMENT_SHADER,
  BEACON_TERRAIN_VERTEX_SHADER,
  createBrandAccentUniforms,
} from '../shaders/accentShaders';

/**
 * Route `/contact` 3D Scene: Signal Beacon Terminal
 * - Live 3D GLSL wireframe geodesic signal sphere hovering above an undulating
 *   coordinate terrain grid glowing in #D6B27C (uAccent).
 * - Ripples radially in real time whenever `pointerNDC` moves or `beaconRippleTimestamp`
 *   updates (triggered by form input, pathway selection, or copying phone numbers).
 */
export function SignalBeaconScene() {
  const beaconGroupRef = useRef<THREE.Group>(null);
  const outerGeodesicRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const orbitalRingsRef = useRef<THREE.Group>(null);
  const shockwaveRingRef = useRef<THREE.Mesh>(null);

  const lastPointerRef = useRef<[number, number]>([0, 0]);
  const syntheticRippleTimestampRef = useRef<number>(0);

  const terrainUniforms = useMemo(() => createBrandAccentUniforms(), []);
  const sphereUniforms = useMemo(() => createBrandAccentUniforms(), []);

  // 3 Onboarding Step Satellites (01 Initial Conversation, 02 Diagnostic & Scope, 03 Execution & Follow-Through)
  const onboardingOrbitNodes = useMemo(
    () => [
      { id: '01', angle: 0, radius: 2.35, yOffset: 0.18 },
      { id: '02', angle: (Math.PI * 2) / 3, radius: 2.35, yOffset: -0.12 },
      { id: '03', angle: (Math.PI * 4) / 3, radius: 2.35, yOffset: 0.08 },
    ],
    []
  );

  useFrame((state, delta) => {
    const {
      scrollProgress,
      scrollVelocity,
      pointerNDC,
      beaconRippleTimestamp,
      prefersReducedMotion,
    } = useSceneStore.getState();

    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    const nowMs = performance.now();

    // Detect pointer velocity spikes to trigger gentle ambient radial ripples alongside explicit beaconRippleTimestamp
    const dx = pointerNDC[0] - lastPointerRef.current[0];
    const dy = pointerNDC[1] - lastPointerRef.current[1];
    const pointerSpeed = Math.hypot(dx, dy);
    lastPointerRef.current = [pointerNDC[0], pointerNDC[1]];

    if (pointerSpeed > 0.16 && nowMs - syntheticRippleTimestampRef.current > 900) {
      syntheticRippleTimestampRef.current = nowMs;
    }

    const activeTimestamp = Math.max(
      beaconRippleTimestamp,
      syntheticRippleTimestampRef.current
    );
    const rippleAgeSeconds =
      activeTimestamp > 0 ? Math.max(0, (nowMs - activeTimestamp) / 1000) : 12.0;

    // Update GLSL terrain & geodesic sphere uniforms
    terrainUniforms.uTime.value = prefersReducedMotion ? 0 : t;
    terrainUniforms.uScrollProgress.value = scrollProgress;
    terrainUniforms.uVelocity.value = prefersReducedMotion ? 0 : scrollVelocity;
    terrainUniforms.uPointer.value = pointerNDC;
    terrainUniforms.uRippleAge.value = prefersReducedMotion ? 12.0 : rippleAgeSeconds;

    sphereUniforms.uTime.value = prefersReducedMotion ? 0 : t * 1.15;
    sphereUniforms.uScrollProgress.value = scrollProgress;
    sphereUniforms.uVelocity.value = prefersReducedMotion ? 0 : scrollVelocity;
    sphereUniforms.uPointer.value = pointerNDC;
    sphereUniforms.uRippleAge.value = rippleAgeSeconds;

    // 0.6 Hz harmonic pulse on the geodesic signal beacon sphere (ARCHITECTURE.md §4.6)
    const harmonicHz = Math.sin(t * Math.PI * 2 * 0.6);
    const rippleBoost = Math.exp(-rippleAgeSeconds * 1.8) * 0.18;

    if (beaconGroupRef.current) {
      const targetRotX = prefersReducedMotion ? 0 : pointerNDC[1] * -0.18;
      const targetRotZ = prefersReducedMotion ? 0 : pointerNDC[0] * -0.18;
      beaconGroupRef.current.rotation.x = THREE.MathUtils.damp(
        beaconGroupRef.current.rotation.x,
        targetRotX,
        4.5,
        dt
      );
      beaconGroupRef.current.rotation.z = THREE.MathUtils.damp(
        beaconGroupRef.current.rotation.z,
        targetRotZ,
        4.5,
        dt
      );
      const floatY = prefersReducedMotion ? 0.35 : 0.35 + harmonicHz * 0.08;
      beaconGroupRef.current.position.y = THREE.MathUtils.damp(
        beaconGroupRef.current.position.y,
        floatY,
        4.5,
        dt
      );
    }

    if (outerGeodesicRef.current && !prefersReducedMotion) {
      outerGeodesicRef.current.rotation.y += dt * (0.22 + rippleBoost * 1.5);
      outerGeodesicRef.current.rotation.x += dt * 0.08;
      const sphereScale = 1 + harmonicHz * 0.035 + rippleBoost;
      outerGeodesicRef.current.scale.setScalar(sphereScale);
    }

    if (innerCoreRef.current && !prefersReducedMotion) {
      innerCoreRef.current.rotation.y -= dt * 0.34;
      const coreScale = 1 - harmonicHz * 0.04 + rippleBoost * 1.25;
      innerCoreRef.current.scale.setScalar(coreScale);
    }

    if (orbitalRingsRef.current && !prefersReducedMotion) {
      orbitalRingsRef.current.rotation.y += dt * 0.28;
      orbitalRingsRef.current.rotation.z = Math.sin(t * 0.45) * 0.22;
    }

    // Expanding physical shockwave halo ring above the terrain when a ripple fires
    if (shockwaveRingRef.current) {
      const isRippling = rippleAgeSeconds < 3.2;
      shockwaveRingRef.current.visible = isRippling;
      if (isRippling) {
        const ringScale = 0.65 + rippleAgeSeconds * 2.45;
        shockwaveRingRef.current.scale.setScalar(ringScale);
        const mat = shockwaveRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, (1 - rippleAgeSeconds / 3.2) * 0.78);
      }
    }
  });

  return (
    <group>
      {/* Hovering Geodesic Signal Beacon Sphere */}
      <group ref={beaconGroupRef} position={[0, 0.35, 0]}>
        {/* Outer Geodesic Wireframe Shell */}
        <mesh ref={outerGeodesicRef}>
          <icosahedronGeometry args={[1.42, 2]} />
          <meshBasicMaterial
            color={BRAND_ACCENT_HEX}
            wireframe
            transparent
            opacity={0.62}
          />
        </mesh>

        {/* Inner Custom GLSL Fresnel Signal Core */}
        <mesh ref={innerCoreRef}>
          <icosahedronGeometry args={[0.92, 3]} />
          <shaderMaterial
            vertexShader={ACCENT_VERTEX_SHADER}
            fragmentShader={ACCENT_FRAGMENT_SHADER}
            uniforms={sphereUniforms}
            transparent
          />
        </mesh>

        {/* Solid Brushed-Gold Signal Emitter Nucleus */}
        <mesh>
          <octahedronGeometry args={[0.32, 0]} />
          <meshPhysicalMaterial
            color={BRAND_ACCENT_HEX}
            metalness={0.92}
            roughness={0.16}
            clearcoat={0.85}
          />
        </mesh>

        {/* Vertical Signal Transmission Axis Beam */}
        <mesh position={[0, -1.0, 0]}>
          <cylinderGeometry args={[0.012, 0.004, 2.1, 16]} />
          <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.58} />
        </mesh>

        {/* Gyroscopic Orbital Rings & 3 Onboarding Step Satellites (01, 02, 03) */}
        <group ref={orbitalRingsRef}>
          <mesh rotation={[Math.PI * 0.38, 0.2, 0]}>
            <torusGeometry args={[1.88, 0.008, 16, 128]} />
            <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.7} />
          </mesh>
          <mesh rotation={[-Math.PI * 0.32, -0.25, 0]}>
            <torusGeometry args={[2.35, 0.006, 16, 128]} />
            <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.45} />
          </mesh>

          {onboardingOrbitNodes.map((node) => (
            <group
              key={node.id}
              position={[
                Math.cos(node.angle) * node.radius,
                node.yOffset,
                Math.sin(node.angle) * node.radius,
              ]}
            >
              <mesh>
                <octahedronGeometry args={[0.09, 0]} />
                <meshPhysicalMaterial
                  color={BRAND_ACCENT_HEX}
                  metalness={0.9}
                  roughness={0.18}
                  clearcoat={0.8}
                />
              </mesh>
              <mesh>
                <ringGeometry args={[0.14, 0.16, 32]} />
                <meshBasicMaterial
                  color={BRAND_ACCENT_HEX}
                  transparent
                  opacity={0.65}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* Expanding Radial Shockwave Ring triggered by beaconRippleTimestamp */}
      <mesh
        ref={shockwaveRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.58, 0]}
        visible={false}
      >
        <ringGeometry args={[0.94, 1.0, 96]} />
        <meshBasicMaterial
          color={BRAND_ACCENT_HEX}
          transparent
          opacity={0.75}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Undulating GLSL Coordinate Terrain Grid with Live Radial Shockwave Ripples */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
        <planeGeometry args={[16, 16, 72, 72]} />
        <shaderMaterial
          vertexShader={BEACON_TERRAIN_VERTEX_SHADER}
          fragmentShader={BEACON_TERRAIN_FRAGMENT_SHADER}
          uniforms={terrainUniforms}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Subtle Secondary Wireframe Sub-Grid for Architectural Depth Reference */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.72, 0]}>
        <planeGeometry args={[16, 16, 24, 24]} />
        <meshBasicMaterial
          color={BRAND_ACCENT_HEX}
          wireframe
          transparent
          opacity={0.12}
        />
      </mesh>
    </group>
  );
}
