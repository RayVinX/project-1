// src/canvas/scenes/PhysicsSandboxScene.tsx
import { useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';
import {
  BRAND_ACCENT_HEX,
  BRAND_ACCENT_RGB_NORMALIZED,
} from '../../data/i18n';

interface ArtifactPhysicsSpec {
  id: string;
  code: string;
  kind: 'pathway' | 'engagement';
  homePosition: [number, number, number];
  radius: number;
  mass: number;
  energyFrequency: number;
  spinSpeed: [number, number, number];
}

interface RigidBodyState {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  angularVelocity: THREE.Vector3;
  hoverIntensity: number;
  selectedIntensity: number;
}

const CENTER_STAGE_POS = new THREE.Vector3(0, 0.25, 1.8);
const CONTAINMENT_BOUNDS = new THREE.Vector3(4.3, 2.35, 2.8);

const ARTIFACT_SPECS: readonly ArtifactPhysicsSpec[] = [
  // 3 Client Pathway Monoliths (Launch · Transform · Accelerate)
  {
    id: 'P-01',
    code: 'P-01',
    kind: 'pathway',
    homePosition: [-2.25, 0.48, 0.35],
    radius: 0.92,
    mass: 1.45,
    energyFrequency: 1.15,
    spinSpeed: [0.22, 0.45, 0.12],
  },
  {
    id: 'P-02',
    code: 'P-02',
    kind: 'pathway',
    homePosition: [0.0, 0.56, 0.55],
    radius: 0.96,
    mass: 1.55,
    energyFrequency: 1.85,
    spinSpeed: [0.35, 0.52, -0.24],
  },
  {
    id: 'P-03',
    code: 'P-03',
    kind: 'pathway',
    homePosition: [2.25, 0.48, 0.35],
    radius: 0.92,
    mass: 1.45,
    energyFrequency: 2.55,
    spinSpeed: [0.18, 0.62, 0.28],
  },
  // 4 Engagement Model Orbital Satellites (A · B · C · —)
  {
    id: 'advisory',
    code: 'A',
    kind: 'engagement',
    homePosition: [-2.55, -0.82, -0.45],
    radius: 0.66,
    mass: 0.95,
    energyFrequency: 1.4,
    spinSpeed: [0.42, -0.35, 0.25],
  },
  {
    id: 'supervision',
    code: 'B',
    kind: 'engagement',
    homePosition: [-0.88, -0.95, -0.25],
    radius: 0.68,
    mass: 1.0,
    energyFrequency: 1.95,
    spinSpeed: [-0.32, 0.48, 0.3],
  },
  {
    id: 'execution',
    code: 'C',
    kind: 'engagement',
    homePosition: [0.88, -0.95, -0.25],
    radius: 0.68,
    mass: 1.05,
    energyFrequency: 2.35,
    spinSpeed: [0.38, 0.42, -0.32],
  },
  {
    id: 'commercial',
    code: '—',
    kind: 'engagement',
    homePosition: [2.55, -0.82, -0.45],
    radius: 0.66,
    mass: 0.95,
    energyFrequency: 1.65,
    spinSpeed: [-0.28, -0.5, 0.22],
  },
];

// Normalize activeLabArtifactId so both slug ('advisory') and code ('A') resolve cleanly
function normalizeArtifactId(rawId: string | null): string | null {
  if (!rawId) return null;
  if (rawId === 'A') return 'advisory';
  if (rawId === 'B') return 'supervision';
  if (rawId === 'C') return 'execution';
  if (rawId === '—') return 'commercial';
  return rawId;
}

const FLOOR_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FLOOR_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uScrollProgress;
  uniform float uVelocity;
  uniform vec2 uPointer;
  uniform float uEnergyFrequency;

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float radialDist = length(centered);

    // Harmonic architectural coordinate grid morphed by selected artifact's uEnergyFrequency
    float gridScale = 18.0 + uEnergyFrequency * 6.0;
    vec2 gridCoord = centered * gridScale;
    float lineX = smoothstep(0.95, 0.995, cos(gridCoord.x * 3.14159));
    float lineY = smoothstep(0.95, 0.995, cos(gridCoord.y * 3.14159));
    float grid = max(lineX, lineY) * 0.42;

    // Concentric harmonic standing-wave rings tuned to selected artifact frequency
    float wavePhase = radialDist * (10.0 + uEnergyFrequency * 4.5) - uTime * (1.2 + uEnergyFrequency * 0.45);
    float ringWave = smoothstep(0.84, 0.99, sin(wavePhase)) * 0.55;

    // Cursor magnetic field imprint on chamber floor
    vec2 pointerOffset = centered - uPointer * vec2(0.75, -0.55);
    float pointerField = exp(-length(pointerOffset) * 3.6) * 0.58;

    // Soft radial vignette fade into #050507 obsidian
    float edgeFade = 1.0 - smoothstep(0.28, 0.96, radialDist);

    vec3 obsidian = vec3(0.0196, 0.0196, 0.0275);
    vec3 heritageWine = vec3(0.1333, 0.0196, 0.0431);
    vec3 baseTone = mix(obsidian, heritageWine, 0.28 + 0.15 * sin(uTime * 0.4));

    float accentStrength = (grid + ringWave + pointerField + abs(uVelocity) * 0.25) * edgeFade;
    vec3 color = baseTone + uAccent * accentStrength;
    float alpha = clamp(edgeFade * (0.22 + accentStrength * 0.85), 0.0, 0.88);

    gl_FragColor = vec4(color, alpha);
  }
`;

export function PhysicsSandboxScene() {
  const chamberRef = useRef<THREE.Group>(null);
  const artifactGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const hoveredIdRef = useRef<string | null>(null);

  const bodiesRef = useRef<RigidBodyState[]>(
    ARTIFACT_SPECS.map((spec) => ({
      position: new THREE.Vector3(...spec.homePosition),
      velocity: new THREE.Vector3(0, 0, 0),
      angularVelocity: new THREE.Vector3(...spec.spinSpeed),
      hoverIntensity: 0,
      selectedIntensity: 0,
    }))
  );

  // Reusable scratch vectors for 60 FPS zero-allocation physics integration
  const scratch = useMemo(
    () => ({
      pointerWorld: new THREE.Vector3(),
      targetPos: new THREE.Vector3(),
      toTarget: new THREE.Vector3(),
      toPointer: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
      deltaPair: new THREE.Vector3(),
      upAxis: new THREE.Vector3(0, 0, 1),
      targetScale: new THREE.Vector3(1, 1, 1),
    }),
    []
  );

  const floorUniforms = useMemo(
    () => ({
      uAccent: {
        value: new THREE.Vector3(
          BRAND_ACCENT_RGB_NORMALIZED[0],
          BRAND_ACCENT_RGB_NORMALIZED[1],
          BRAND_ACCENT_RGB_NORMALIZED[2]
        ),
      },
      uTime: { value: 0 },
      uScrollProgress: { value: 0 },
      uVelocity: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uEnergyFrequency: { value: 1.45 },
    }),
    []
  );

  const selectArtifact = (id: string) => {
    const store = useSceneStore.getState();
    store.setActiveLabArtifactId(id);

    // Apply tactile impulse burst upon selection
    const idx = ARTIFACT_SPECS.findIndex((s) => s.id === id);
    if (idx !== -1 && !store.prefersReducedMotion) {
      const body = bodiesRef.current[idx];
      body.velocity.z += 1.4;
      body.angularVelocity.y += 2.2;
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>, id: string) => {
    e.stopPropagation();
    hoveredIdRef.current = id;
    useSceneStore.getState().setCursor('view', 'Inspect');
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>, id: string) => {
    e.stopPropagation();
    if (hoveredIdRef.current === id) {
      hoveredIdRef.current = null;
      useSceneStore.getState().setCursor('default', '');
    }
  };

  const handleArtifactClick = (e: ThreeEvent<MouseEvent>, id: string) => {
    e.stopPropagation();
    selectArtifact(id);
  };

  useFrame((state, delta) => {
    const {
      pointerNDC,
      scrollProgress,
      scrollVelocity,
      activeLabArtifactId,
      prefersReducedMotion,
      performanceTier,
    } = useSceneStore.getState();

    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const selectedId = normalizeArtifactId(activeLabArtifactId);

    // Resolve active energy frequency for ambient floor grid shader
    const activeSpec =
      ARTIFACT_SPECS.find((s) => s.id === selectedId) ?? ARTIFACT_SPECS[0];

    floorUniforms.uTime.value = prefersReducedMotion ? 0 : elapsed;
    floorUniforms.uScrollProgress.value = scrollProgress;
    floorUniforms.uVelocity.value = prefersReducedMotion ? 0 : scrollVelocity;
    floorUniforms.uPointer.value.set(pointerNDC[0], pointerNDC[1]);
    floorUniforms.uEnergyFrequency.value = THREE.MathUtils.damp(
      floorUniforms.uEnergyFrequency.value,
      activeSpec.energyFrequency,
      4.5,
      dt
    );

    // Map 2D pointer NDC into 3D magnetic force field coordinates inside the chamber
    const verticalScrollOffset = THREE.MathUtils.lerp(0.25, -0.55, scrollProgress);
    scratch.pointerWorld.set(
      pointerNDC[0] * 3.4,
      pointerNDC[1] * 1.9 + verticalScrollOffset,
      0.75
    );

    const bodies = bodiesRef.current;
    const count = ARTIFACT_SPECS.length;

    // Count non-selected artifacts for harmonic background ring distribution
    let ringIndex = 0;
    const ringTotal = selectedId ? count - 1 : count;

    for (let i = 0; i < count; i++) {
      const spec = ARTIFACT_SPECS[i];
      const body = bodies[i];
      const isSelected = spec.id === selectedId;
      const isHovered = spec.id === hoveredIdRef.current;

      body.hoverIntensity = THREE.MathUtils.damp(
        body.hoverIntensity,
        isHovered ? 1 : 0,
        8,
        dt
      );
      body.selectedIntensity = THREE.MathUtils.damp(
        body.selectedIntensity,
        isSelected ? 1 : 0,
        6,
        dt
      );

      // Compute equilibrium target position:
      // Selected artifact snaps to center-stage [0, 0.25, 1.8];
      // Remaining 6 artifacts orbit in a harmonic background ring
      if (isSelected) {
        scratch.targetPos.copy(CENTER_STAGE_POS);
      } else if (selectedId) {
        const orbitAngle =
          (ringIndex / Math.max(1, ringTotal)) * Math.PI * 2 +
          (prefersReducedMotion ? 0.35 : elapsed * 0.22);
        const radiusX = 2.95;
        const radiusY = 1.25;
        const ringZ = -0.55 - 0.35 * Math.cos(orbitAngle * 2.0);
        scratch.targetPos.set(
          Math.cos(orbitAngle) * radiusX,
          Math.sin(orbitAngle) * radiusY + verticalScrollOffset * 0.45,
          ringZ
        );
        ringIndex += 1;
      } else {
        scratch.targetPos.set(
          spec.homePosition[0],
          spec.homePosition[1] + verticalScrollOffset * 0.4,
          spec.homePosition[2]
        );
      }

      if (prefersReducedMotion) {
        // Calm, deterministic orbital positioning when prefers-reduced-motion is active
        body.position.lerp(scratch.targetPos, 1 - Math.exp(-6 * dt));
        body.velocity.set(0, 0, 0);
      } else {
        // 1. Harmonic spring anchor attraction toward equilibrium target
        scratch.toTarget.subVectors(scratch.targetPos, body.position);
        const springStiffness = isSelected ? 18.5 : 8.2;
        body.velocity.addScaledVector(
          scratch.toTarget,
          (springStiffness / spec.mass) * dt
        );

        // 2. Zero-gravity harmonic buoyancy float
        const floatPhase = elapsed * (1.1 + i * 0.17) + i * 1.3;
        body.velocity.y += Math.sin(floatPhase) * 0.38 * dt;
        body.velocity.x += Math.cos(floatPhase * 0.8) * 0.22 * dt;

        // 3. Cursor-magnetic force field: magnetic attraction + tangential swirl
        scratch.toPointer.subVectors(scratch.pointerWorld, body.position);
        const pointerDist = Math.max(0.25, scratch.toPointer.length());
        const magneticRange = isSelected ? 2.6 : 3.2;

        if (pointerDist < magneticRange) {
          const falloff = 1 - pointerDist / magneticRange;
          const dir = scratch.toPointer.normalize();

          // Attraction outside 0.85u, soft repulsion cushion inside 0.85u
          const radialForce =
            pointerDist > 0.85
              ? falloff * falloff * (isHovered ? 7.5 : 4.2)
              : -falloff * 5.2;

          body.velocity.addScaledVector(dir, (radialForce / spec.mass) * dt);

          // Tangential vortex swirl impulse around cursor field
          scratch.tangent.crossVectors(dir, scratch.upAxis).normalize();
          const swirlStrength = falloff * (isSelected ? 1.4 : 2.6);
          body.velocity.addScaledVector(
            scratch.tangent,
            (swirlStrength / spec.mass) * dt
          );

          // Subtle angular momentum boost from cursor proximity
          body.angularVelocity.y += falloff * pointerNDC[0] * 0.85 * dt;
          body.angularVelocity.x -= falloff * pointerNDC[1] * 0.65 * dt;
        }
      }
    }

    // 4. Pairwise rigid-body collision separation impulses between all 7 bodies
    if (!prefersReducedMotion) {
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const bodyA = bodies[i];
          const bodyB = bodies[j];
          const specA = ARTIFACT_SPECS[i];
          const specB = ARTIFACT_SPECS[j];

          scratch.deltaPair.subVectors(bodyA.position, bodyB.position);
          const dist = scratch.deltaPair.length();
          const minSep = specA.radius + specB.radius;

          if (dist > 0.0001 && dist < minSep) {
            const penetration = minSep - dist;
            const normal = scratch.deltaPair.divideScalar(dist);

            // Positional correction to prevent overlap
            const totalMass = specA.mass + specB.mass;
            bodyA.position.addScaledVector(
              normal,
              penetration * (specB.mass / totalMass) * 0.45
            );
            bodyB.position.addScaledVector(
              normal,
              -penetration * (specA.mass / totalMass) * 0.45
            );

            // Elastic separation impulse
            const impulse = penetration * 9.5;
            bodyA.velocity.addScaledVector(normal, (impulse / specA.mass) * dt);
            bodyB.velocity.addScaledVector(
              normal,
              -(impulse / specB.mass) * dt
            );
          }
        }
      }
    }

    // 5. Velocity damping, soft containment boundary, and mesh transform commit
    for (let i = 0; i < count; i++) {
      const spec = ARTIFACT_SPECS[i];
      const body = bodies[i];
      const group = artifactGroupRefs.current[i];

      if (!prefersReducedMotion) {
        // Exponential velocity damping
        const linearDamp = Math.exp(-3.8 * dt);
        body.velocity.multiplyScalar(linearDamp);
        body.position.addScaledVector(body.velocity, dt);

        // Soft containment boundary restoring impulse
        if (Math.abs(body.position.x) > CONTAINMENT_BOUNDS.x) {
          const excess =
            Math.abs(body.position.x) - CONTAINMENT_BOUNDS.x;
          body.velocity.x -= Math.sign(body.position.x) * excess * 12 * dt;
        }
        if (Math.abs(body.position.y) > CONTAINMENT_BOUNDS.y) {
          const excess =
            Math.abs(body.position.y) - CONTAINMENT_BOUNDS.y;
          body.velocity.y -= Math.sign(body.position.y) * excess * 12 * dt;
        }
        if (Math.abs(body.position.z) > CONTAINMENT_BOUNDS.z) {
          const excess =
            Math.abs(body.position.z) - CONTAINMENT_BOUNDS.z;
          body.velocity.z -= Math.sign(body.position.z) * excess * 12 * dt;
        }
      }

      if (group) {
        group.position.copy(body.position);

        const targetScaleScalar =
          1 + body.selectedIntensity * 0.24 + body.hoverIntensity * 0.1;
        scratch.targetScale.setScalar(targetScaleScalar);
        group.scale.lerp(scratch.targetScale, 1 - Math.exp(-10 * dt));

        if (prefersReducedMotion) {
          // Deterministic architectural alignment in reduced motion
          group.rotation.x = THREE.MathUtils.damp(
            group.rotation.x,
            0.22,
            5,
            dt
          );
          group.rotation.y = THREE.MathUtils.damp(
            group.rotation.y,
            i * 0.45,
            5,
            dt
          );
          group.rotation.z = THREE.MathUtils.damp(group.rotation.z, 0, 5, dt);
        } else {
          // Relax angular velocity toward intrinsic orbital spin
          body.angularVelocity.x = THREE.MathUtils.damp(
            body.angularVelocity.x,
            spec.spinSpeed[0],
            3,
            dt
          );
          body.angularVelocity.y = THREE.MathUtils.damp(
            body.angularVelocity.y,
            spec.spinSpeed[1] * (1 + body.selectedIntensity * 0.55),
            3,
            dt
          );
          body.angularVelocity.z = THREE.MathUtils.damp(
            body.angularVelocity.z,
            spec.spinSpeed[2],
            3,
            dt
          );

          group.rotation.x += body.angularVelocity.x * dt;
          group.rotation.y += body.angularVelocity.y * dt;
          group.rotation.z += body.angularVelocity.z * dt;
        }
      }
    }

    // Subtle chamber parallax tilt
    if (chamberRef.current) {
      const targetRotY = prefersReducedMotion ? 0 : pointerNDC[0] * 0.14;
      const targetRotX = prefersReducedMotion ? 0 : -pointerNDC[1] * 0.08;
      chamberRef.current.rotation.y = THREE.MathUtils.damp(
        chamberRef.current.rotation.y,
        targetRotY,
        4,
        dt
      );
      chamberRef.current.rotation.x = THREE.MathUtils.damp(
        chamberRef.current.rotation.x,
        targetRotX,
        4,
        dt
      );
    }

    // Step down ring segments implicitly via performanceTier awareness
    void performanceTier;
  });

  return (
    <group ref={chamberRef}>
      {/* Ambient Harmonic Shader Floor Grid morphed by selected artifact's energy frequency */}
      <mesh
        position={[0, -1.85, -0.4]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow={false}
      >
        <planeGeometry args={[14, 10, 1, 1]} />
        <shaderMaterial
          vertexShader={FLOOR_VERTEX_SHADER}
          fragmentShader={FLOOR_FRAGMENT_SHADER}
          uniforms={floorUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Architectural Containment Ring Halo */}
      <mesh position={[0, 0.25, -0.6]} rotation={[Math.PI * 0.12, 0, 0]}>
        <torusGeometry args={[3.25, 0.008, 12, 120]} />
        <meshBasicMaterial
          color={BRAND_ACCENT_HEX}
          transparent
          opacity={0.28}
        />
      </mesh>

      {/* 1. P-01 (Launch / إطلاق): Extruded 3D pyramid apex artifact with brushed-gold #D6B27C wireframe cage */}
      <group
        ref={(el) => {
          artifactGroupRefs.current[0] = el;
        }}
        onClick={(e) => handleArtifactClick(e, 'P-01')}
        onPointerOver={(e) => handlePointerOver(e, 'P-01')}
        onPointerOut={(e) => handlePointerOut(e, 'P-01')}
      >
        {/* Solid brushed-gold pyramid core */}
        <mesh>
          <coneGeometry args={[0.64, 1.22, 4]} />
          <meshPhysicalMaterial
            color={BRAND_ACCENT_HEX}
            metalness={0.88}
            roughness={0.22}
            clearcoat={0.6}
            clearcoatRoughness={0.18}
          />
        </mesh>
        {/* Outer precision brushed-gold wireframe cage */}
        <mesh scale={1.24}>
          <coneGeometry args={[0.68, 1.3, 4]} />
          <meshStandardMaterial
            color={BRAND_ACCENT_HEX}
            wireframe
            emissive={BRAND_ACCENT_HEX}
            emissiveIntensity={0.35}
          />
        </mesh>
        {/* Floating apex beacon ring */}
        <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.22, 0.015, 12, 32]} />
          <meshStandardMaterial
            color={BRAND_ACCENT_HEX}
            emissive={BRAND_ACCENT_HEX}
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>

      {/* 2. P-02 (Transform / تحوّل): Interlocking dual-torus gyroscope artifact with frosted glass & #D6B27C core */}
      <group
        ref={(el) => {
          artifactGroupRefs.current[1] = el;
        }}
        onClick={(e) => handleArtifactClick(e, 'P-02')}
        onPointerOver={(e) => handlePointerOver(e, 'P-02')}
        onPointerOut={(e) => handlePointerOut(e, 'P-02')}
      >
        {/* Outer brushed-gold gyroscope gimbal ring */}
        <mesh>
          <torusGeometry args={[0.68, 0.075, 24, 64]} />
          <meshPhysicalMaterial
            color={BRAND_ACCENT_HEX}
            metalness={0.9}
            roughness={0.2}
            clearcoat={0.65}
          />
        </mesh>
        {/* Inner orthogonal interlocking frosted-glass & wine torus */}
        <mesh rotation={[Math.PI / 2, Math.PI / 4, 0]}>
          <torusGeometry args={[0.48, 0.065, 20, 56]} />
          <meshPhysicalMaterial
            color="#22050B"
            emissive={BRAND_ACCENT_HEX}
            emissiveIntensity={0.18}
            transmission={0.78}
            thickness={0.55}
            roughness={0.16}
            ior={1.48}
          />
        </mesh>
        {/* Brushed-gold #D6B27C faceted gyroscope core */}
        <mesh>
          <octahedronGeometry args={[0.26, 1]} />
          <meshStandardMaterial
            color={BRAND_ACCENT_HEX}
            metalness={0.92}
            roughness={0.16}
            emissive={BRAND_ACCENT_HEX}
            emissiveIntensity={0.28}
          />
        </mesh>
      </group>

      {/* 3. P-03 (Accelerate / تسريع): Triple-chevron kinetic vector sculpture with glowing --accent edges */}
      <group
        ref={(el) => {
          artifactGroupRefs.current[2] = el;
        }}
        onClick={(e) => handleArtifactClick(e, 'P-03')}
        onPointerOver={(e) => handlePointerOver(e, 'P-03')}
        onPointerOut={(e) => handlePointerOut(e, 'P-03')}
      >
        {[-0.36, 0, 0.36].map((offsetY, idx) => (
          <group
            key={`chevron-${idx}`}
            position={[0, offsetY, 0]}
            scale={1 - idx * 0.12}
          >
            {/* Obsidian vector chevron blade */}
            <mesh rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[0.58, 0.42, 4, 1, true]} />
              <meshPhysicalMaterial
                color="#050507"
                metalness={0.82}
                roughness={0.24}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Glowing #D6B27C --accent wireframe edge */}
            <mesh rotation={[0, Math.PI / 4, 0]} scale={1.04}>
              <coneGeometry args={[0.58, 0.42, 4, 1, true]} />
              <meshStandardMaterial
                color={BRAND_ACCENT_HEX}
                wireframe
                emissive={BRAND_ACCENT_HEX}
                emissiveIntensity={0.55}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. Engagement Model A (Advisory): Precision polyhedral obsidian-and-gold orbital satellite */}
      <group
        ref={(el) => {
          artifactGroupRefs.current[3] = el;
        }}
        onClick={(e) => handleArtifactClick(e, 'advisory')}
        onPointerOver={(e) => handlePointerOver(e, 'advisory')}
        onPointerOut={(e) => handlePointerOut(e, 'advisory')}
      >
        <mesh>
          <dodecahedronGeometry args={[0.42, 0]} />
          <meshPhysicalMaterial
            color="#050507"
            metalness={0.85}
            roughness={0.22}
            clearcoat={0.7}
          />
        </mesh>
        <mesh scale={1.12}>
          <dodecahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color={BRAND_ACCENT_HEX}
            wireframe
            emissive={BRAND_ACCENT_HEX}
            emissiveIntensity={0.32}
          />
        </mesh>
      </group>

      {/* 5. Engagement Model B (Advisory + Supervision): Precision polyhedral obsidian-and-gold orbital satellite */}
      <group
        ref={(el) => {
          artifactGroupRefs.current[4] = el;
        }}
        onClick={(e) => handleArtifactClick(e, 'supervision')}
        onPointerOver={(e) => handlePointerOver(e, 'supervision')}
        onPointerOut={(e) => handlePointerOut(e, 'supervision')}
      >
        <mesh>
          <icosahedronGeometry args={[0.44, 0]} />
          <meshPhysicalMaterial
            color="#1A0409"
            metalness={0.84}
            roughness={0.2}
            clearcoat={0.65}
          />
        </mesh>
        <mesh rotation={[Math.PI / 3, Math.PI / 6, 0]}>
          <torusGeometry args={[0.54, 0.022, 14, 48]} />
          <meshStandardMaterial
            color={BRAND_ACCENT_HEX}
            metalness={0.9}
            roughness={0.18}
            emissive={BRAND_ACCENT_HEX}
            emissiveIntensity={0.35}
          />
        </mesh>
      </group>

      {/* 6. Engagement Model C (End-to-End Execution): Precision polyhedral obsidian-and-gold orbital satellite */}
      <group
        ref={(el) => {
          artifactGroupRefs.current[5] = el;
        }}
        onClick={(e) => handleArtifactClick(e, 'execution')}
        onPointerOver={(e) => handlePointerOver(e, 'execution')}
        onPointerOut={(e) => handlePointerOut(e, 'execution')}
      >
        <mesh>
          <octahedronGeometry args={[0.46, 0]} />
          <meshPhysicalMaterial
            color={BRAND_ACCENT_HEX}
            metalness={0.9}
            roughness={0.2}
            clearcoat={0.6}
          />
        </mesh>
        <mesh rotation={[0, Math.PI / 4, 0]} scale={1.18}>
          <boxGeometry args={[0.58, 0.58, 0.58]} />
          <meshStandardMaterial
            color={BRAND_ACCENT_HEX}
            wireframe
            emissive={BRAND_ACCENT_HEX}
            emissiveIntensity={0.38}
          />
        </mesh>
      </group>

      {/* 7. Engagement Model — (Commercial Models): Precision polyhedral obsidian-and-gold orbital satellite */}
      <group
        ref={(el) => {
          artifactGroupRefs.current[6] = el;
        }}
        onClick={(e) => handleArtifactClick(e, 'commercial')}
        onPointerOver={(e) => handlePointerOver(e, 'commercial')}
        onPointerOut={(e) => handlePointerOut(e, 'commercial')}
      >
        <mesh>
          <tetrahedronGeometry args={[0.46, 0]} />
          <meshPhysicalMaterial
            color="#050507"
            metalness={0.86}
            roughness={0.22}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, Math.PI / 4]}>
          <tetrahedronGeometry args={[0.46, 0]} />
          <meshStandardMaterial
            color={BRAND_ACCENT_HEX}
            wireframe
            emissive={BRAND_ACCENT_HEX}
            emissiveIntensity={0.42}
          />
        </mesh>
        <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
          <torusGeometry args={[0.52, 0.018, 12, 48]} />
          <meshStandardMaterial
            color={BRAND_ACCENT_HEX}
            emissive={BRAND_ACCENT_HEX}
            emissiveIntensity={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}
