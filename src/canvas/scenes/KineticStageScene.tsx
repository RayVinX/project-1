// src/canvas/scenes/KineticStageScene.tsx
import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BrandLogo3D } from '../BrandLogo3D';
import { useSceneStore } from '../../store/useSceneStore';
import { BRAND_ACCENT_HEX } from '../../data/i18n';
import {
  ACCENT_FRAGMENT_SHADER,
  ACCENT_VERTEX_SHADER,
  createBrandAccentUniforms,
} from '../shaders/accentShaders';

interface PillarSpec {
  id: 'vision' | 'mission' | 'why';
  roman: 'I' | 'II' | 'III';
  baseAngle: number;
  baseRadius: number;
  baseY: number;
  height: number;
}

const PILLAR_SPECS: PillarSpec[] = [
  { id: 'vision', roman: 'I', baseAngle: -Math.PI * 0.62, baseRadius: 3.15, baseY: 0.25, height: 2.35 },
  { id: 'mission', roman: 'II', baseAngle: 0.0, baseRadius: 3.45, baseY: -0.1, height: 2.65 },
  { id: 'why', roman: 'III', baseAngle: Math.PI * 0.62, baseRadius: 3.15, baseY: 0.2, height: 2.35 },
];

/**
 * Route `/` 3D Scene: The Kinetic Stage
 * Choreographs:
 * 1. <BrandLogo3D /> centerpiece
 * 2. 3 floating architectural pillar monoliths (I. Vision, II. Mission, III. Why SAWN) during 25%–60% scroll
 * 3. Orbital Values Halo (Trust · Clarity · Accountability · Innovation) during 60%–85% scroll
 * 4. Subtle --accent (#D6B27C) particle dust field synced to scrollProgress (0.0 -> 1.0) and pointerNDC
 */
export function KineticStageScene() {
  const stageGroupRef = useRef<THREE.Group>(null);
  const pillarsGroupRef = useRef<THREE.Group>(null);
  const pillarMeshRefs = useRef<Array<THREE.Group | null>>([]);
  const valuesHaloRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const pillarUniforms = useMemo(() => createBrandAccentUniforms(), []);
  const haloUniforms = useMemo(() => createBrandAccentUniforms(), []);

  // Deterministic --accent (#D6B27C) architectural dust field (180 particles)
  const particleGeometry = useMemo(() => {
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Golden ratio spherical spiral distribution so there is zero random jitter across hot reloads
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.6 + ((i * 19) % 37) * 0.14;

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.72;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 0.8;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  // 4 Values Nodes around the orbital halo (Trust, Clarity, Accountability, Innovation)
  const valueOrbitalAngles = useMemo(() => [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5], []);

  useFrame((state, delta) => {
    const {
      scrollProgress,
      scrollVelocity,
      pointerNDC,
      dir,
      prefersReducedMotion,
    } = useSceneStore.getState();

    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    const rtlFactor = dir === 'rtl' ? -1 : 1;

    // Sync custom GLSL shader uniforms
    pillarUniforms.uTime.value = prefersReducedMotion ? 0 : t;
    pillarUniforms.uScrollProgress.value = scrollProgress;
    pillarUniforms.uVelocity.value = prefersReducedMotion ? 0 : scrollVelocity;
    pillarUniforms.uPointer.value = pointerNDC;

    haloUniforms.uTime.value = prefersReducedMotion ? 0 : t * 1.25;
    haloUniforms.uScrollProgress.value = scrollProgress;
    haloUniforms.uVelocity.value = prefersReducedMotion ? 0 : scrollVelocity;
    haloUniforms.uPointer.value = pointerNDC;

    // Milestone envelopes from ARCHITECTURE.md §4.1:
    // 25%–60%: Three Pillars (Vision, Mission, Why SAWN)
    const pillarsEnter = THREE.MathUtils.smoothstep(scrollProgress, 0.2, 0.36);
    const pillarsExit = 1 - THREE.MathUtils.smoothstep(scrollProgress, 0.65, 0.85);
    const pillarsEnvelope = pillarsEnter * pillarsExit;

    // 60%–85%: Kinetic Values Halo (tilts 28 deg = 0.4887 rad on X-axis)
    const haloEnter = THREE.MathUtils.smoothstep(scrollProgress, 0.52, 0.68);
    const haloExit = 1 - THREE.MathUtils.smoothstep(scrollProgress, 0.86, 0.98);
    const haloEnvelope = haloEnter * haloExit;

    // 85%–100%: Portal zoom toward /work
    const portalT = THREE.MathUtils.smoothstep(scrollProgress, 0.85, 1.0);

    // Choreograph the 3 architectural pillar monoliths
    if (pillarsGroupRef.current) {
      const targetRotY =
        (scrollProgress - 0.35) * 0.75 * rtlFactor +
        (prefersReducedMotion ? 0 : pointerNDC[0] * 0.18);
      pillarsGroupRef.current.rotation.y = THREE.MathUtils.damp(
        pillarsGroupRef.current.rotation.y,
        targetRotY,
        4.2,
        dt
      );
    }

    PILLAR_SPECS.forEach((spec, idx) => {
      const pillarNode = pillarMeshRefs.current[idx];
      if (!pillarNode) return;

      const angle = spec.baseAngle * rtlFactor + (scrollProgress - 0.35) * 0.45;
      const radialSpread = THREE.MathUtils.lerp(4.4, spec.baseRadius, pillarsEnvelope) + portalT * 1.8;
      const targetX = Math.sin(angle) * radialSpread;
      const targetZ = Math.cos(angle) * radialSpread - 1.15;
      const floatY = prefersReducedMotion ? 0 : Math.sin(t * 0.9 + idx * 2.1) * 0.08;
      const targetY = spec.baseY + (1 - pillarsEnvelope) * -0.85 + floatY;

      pillarNode.position.x = THREE.MathUtils.damp(pillarNode.position.x, targetX, 4.5, dt);
      pillarNode.position.y = THREE.MathUtils.damp(pillarNode.position.y, targetY, 4.5, dt);
      pillarNode.position.z = THREE.MathUtils.damp(pillarNode.position.z, targetZ, 4.5, dt);

      const targetScale = Math.max(0.001, 0.35 + pillarsEnvelope * 0.65);
      pillarNode.scale.setScalar(
        THREE.MathUtils.damp(pillarNode.scale.x, targetScale, 5.0, dt)
      );
      pillarNode.rotation.y = THREE.MathUtils.damp(
        pillarNode.rotation.y,
        -angle * 0.65,
        4.5,
        dt
      );
    });

    // Choreograph the Kinetic Values Halo (60%–85%)
    if (valuesHaloRef.current) {
      const targetTiltX = THREE.MathUtils.lerp(Math.PI * 0.42, 0.4887, haloEnter); // 28 deg orbital tilt
      valuesHaloRef.current.rotation.x = THREE.MathUtils.damp(
        valuesHaloRef.current.rotation.x,
        targetTiltX,
        4.5,
        dt
      );
      if (!prefersReducedMotion) {
        valuesHaloRef.current.rotation.z += dt * (0.16 + haloEnvelope * 0.28 + Math.abs(scrollVelocity) * 0.4);
      }
      const targetHaloScale = Math.max(0.001, 0.72 + haloEnvelope * 0.38 + portalT * 0.55);
      valuesHaloRef.current.scale.setScalar(
        THREE.MathUtils.damp(valuesHaloRef.current.scale.x, targetHaloScale, 4.8, dt)
      );
    }

    // Choreograph the --accent particle dust field
    if (particlesRef.current) {
      if (!prefersReducedMotion) {
        particlesRef.current.rotation.y =
          t * 0.045 + scrollProgress * 0.65 + pointerNDC[0] * 0.14;
        particlesRef.current.rotation.x =
          Math.sin(t * 0.2) * 0.06 - pointerNDC[1] * 0.1;
      }
      const targetDustZ = portalT * 1.45;
      particlesRef.current.position.z = THREE.MathUtils.damp(
        particlesRef.current.position.z,
        targetDustZ,
        4.0,
        dt
      );
    }
  });

  return (
    <group ref={stageGroupRef}>
      {/* Central Extruded SAWN Emblem & Concentric Seal Rings */}
      <Suspense fallback={null}>
        <BrandLogo3D />
      </Suspense>

      {/* Three Architectural Pillar Monoliths (I. Vision, II. Mission, III. Why SAWN) */}
      <group ref={pillarsGroupRef}>
        {PILLAR_SPECS.map((spec, idx) => (
          <group
            key={spec.id}
            ref={(el) => {
              pillarMeshRefs.current[idx] = el;
            }}
            position={[
              Math.sin(spec.baseAngle) * spec.baseRadius,
              spec.baseY,
              Math.cos(spec.baseAngle) * spec.baseRadius - 1.15,
            ]}
          >
            {/* Obsidian & Frosted-Glass Structural Column */}
            <mesh>
              <boxGeometry args={[0.62, spec.height, 0.24]} />
              <shaderMaterial
                vertexShader={ACCENT_VERTEX_SHADER}
                fragmentShader={ACCENT_FRAGMENT_SHADER}
                uniforms={pillarUniforms}
                transparent
              />
            </mesh>

            {/* Precision Brushed-Gold Architectural Wireframe Cage */}
            <mesh>
              <boxGeometry args={[0.66, spec.height + 0.06, 0.28]} />
              <meshBasicMaterial
                color={BRAND_ACCENT_HEX}
                wireframe
                transparent
                opacity={0.42}
              />
            </mesh>

            {/* Top & Bottom Gold Capstone Plates */}
            <mesh position={[0, spec.height * 0.5 + 0.04, 0]}>
              <boxGeometry args={[0.72, 0.025, 0.32]} />
              <meshPhysicalMaterial
                color={BRAND_ACCENT_HEX}
                metalness={0.9}
                roughness={0.2}
                clearcoat={0.7}
              />
            </mesh>
            <mesh position={[0, -spec.height * 0.5 - 0.04, 0]}>
              <boxGeometry args={[0.72, 0.025, 0.32]} />
              <meshPhysicalMaterial
                color={BRAND_ACCENT_HEX}
                metalness={0.9}
                roughness={0.2}
                clearcoat={0.7}
              />
            </mesh>

            {/* Vertical Pillar Index Bars (I, II, III) */}
            {Array.from({ length: idx + 1 }, (_, barIdx) => {
              const offset = (barIdx - idx * 0.5) * 0.11;
              return (
                <mesh key={barIdx} position={[offset, 0, 0.145]}>
                  <boxGeometry args={[0.032, spec.height * 0.55, 0.018]} />
                  <meshBasicMaterial color={BRAND_ACCENT_HEX} />
                </mesh>
              );
            })}
          </group>
        ))}
      </group>

      {/* Kinetic Values Orbital Halo (60%–85%: Trust · Clarity · Accountability · Innovation) */}
      <group ref={valuesHaloRef} rotation={[0.4887, 0, 0]}>
        {/* Primary Shader-Driven Orbital Band */}
        <mesh>
          <torusGeometry args={[2.95, 0.016, 20, 160]} />
          <shaderMaterial
            vertexShader={ACCENT_VERTEX_SHADER}
            fragmentShader={ACCENT_FRAGMENT_SHADER}
            uniforms={haloUniforms}
            transparent
          />
        </mesh>

        {/* Outer Fine Hairline Meridian Ring */}
        <mesh>
          <torusGeometry args={[3.28, 0.006, 16, 160]} />
          <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.45} />
        </mesh>

        {/* 4 Octahedral Value Beacons around the Halo Perimeter */}
        {valueOrbitalAngles.map((angle, idx) => (
          <group
            key={idx}
            position={[Math.cos(angle) * 2.95, Math.sin(angle) * 2.95, 0]}
            rotation={[0, 0, angle]}
          >
            <mesh>
              <octahedronGeometry args={[0.11, 0]} />
              <meshPhysicalMaterial
                color={BRAND_ACCENT_HEX}
                metalness={0.9}
                roughness={0.18}
                clearcoat={0.8}
              />
            </mesh>
            <mesh>
              <octahedronGeometry args={[0.16, 0]} />
              <meshBasicMaterial color={BRAND_ACCENT_HEX} wireframe transparent opacity={0.55} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Architectural Ground Horizon Reference Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.15, 0]}>
        <ringGeometry args={[2.1, 2.125, 128]} />
        <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.34} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.15, 0]}>
        <ringGeometry args={[3.45, 3.465, 128]} />
        <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.18} side={THREE.DoubleSide} />
      </mesh>

      {/* Subtle --accent (#D6B27C) Particle Dust Field */}
      <points ref={particlesRef} geometry={particleGeometry}>
        <pointsMaterial
          color={BRAND_ACCENT_HEX}
          size={0.032}
          sizeAttenuation
          transparent
          opacity={0.58}
        />
      </points>
    </group>
  );
}
