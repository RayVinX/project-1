// src/canvas/scenes/XRayBlueprintScene.tsx
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';
import { BRAND_ACCENT_HEX, METHODOLOGY_STEPS } from '../../data/i18n';
import {
  ACCENT_FRAGMENT_SHADER,
  ACCENT_VERTEX_SHADER,
  XRAY_FRAGMENT_SHADER,
  XRAY_VERTEX_SHADER,
  createBrandAccentUniforms,
} from '../shaders/accentShaders';

interface DiagnosticNodeSpec {
  number: '01' | '02' | '03' | '04';
  yPos: number;
  normalizedCutThreshold: number;
  scrubRange: [number, number];
}

const DIAGNOSTIC_NODES: DiagnosticNodeSpec[] = [
  { number: '01', yPos: 0.92, normalizedCutThreshold: 0.17, scrubRange: [0.0, 0.25] },   // 01 Diagnose
  { number: '02', yPos: 0.31, normalizedCutThreshold: 0.39, scrubRange: [0.25, 0.5] },   // 02 Design
  { number: '03', yPos: -0.31, normalizedCutThreshold: 0.61, scrubRange: [0.5, 0.75] },  // 03 Execute
  { number: '04', yPos: -0.92, normalizedCutThreshold: 0.83, scrubRange: [0.75, 1.0] },  // 04 Measure
];

/**
 * Route `/craft` 3D Scene: Interactive X-Ray Blueprint Monolith
 * Multi-layered 3D architectural enterprise monolith peeled in real time by
 * `xrayCutLine` (0.0 -> 1.0) and pointer X/Y:
 * - Layer 1 (above cut line): Solid obsidian (#050507) & brushed-gold structural shell.
 * - Layer 2 (across cut line): High-intensity #D6B27C (uAccent) laser scan plane + glowing blueprint wireframe lattice.
 * - Layer 3 (below cut line): Volumetric 3D point-cloud core with 4 pulsing diagnostic nodes
 *   corresponding to 01 Diagnose, 02 Design, 03 Execute, 04 Measure.
 */
export function XRayBlueprintScene() {
  const monolithGroupRef = useRef<THREE.Group>(null);
  const laserPlaneRef = useRef<THREE.Group>(null);
  const nodeGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const pointCloudRef = useRef<THREE.Points>(null);

  const xrayUniforms = useMemo(() => createBrandAccentUniforms(), []);
  const laserUniforms = useMemo(() => createBrandAccentUniforms(), []);

  // Layer 3 Volumetric 3D Point-Cloud Core (420 architectural lattice points inside the 2.0 x 2.6 x 1.2 core)
  const pointCloudGeometry = useMemo(() => {
    const nx = 7;
    const ny = 10;
    const nz = 6;
    const total = nx * ny * nz;
    const positions = new Float32Array(total * 3);
    let ptr = 0;

    for (let ix = 0; ix < nx; ix++) {
      for (let iy = 0; iy < ny; iy++) {
        for (let iz = 0; iz < nz; iz++) {
          const x = ((ix / (nx - 1)) - 0.5) * 1.72;
          const y = ((iy / (ny - 1)) - 0.5) * 2.38;
          const z = ((iz / (nz - 1)) - 0.5) * 0.98;
          positions[ptr++] = x;
          positions[ptr++] = y;
          positions[ptr++] = z;
        }
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  // Axial conduit spine connecting the 4 diagnostic nodes (01 Diagnose -> 02 Design -> 03 Execute -> 04 Measure)
  const axialConduitGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.15, 0),
      new THREE.Vector3(0.14, 0.92, 0.08),
      new THREE.Vector3(-0.14, 0.31, -0.08),
      new THREE.Vector3(0.14, -0.31, 0.08),
      new THREE.Vector3(-0.14, -0.92, -0.08),
      new THREE.Vector3(0, -1.15, 0),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.014, 10, false);
  }, []);

  useFrame((state, delta) => {
    const {
      xrayCutLine,
      scrollProgress,
      scrollVelocity,
      pointerNDC,
      prefersReducedMotion,
    } = useSceneStore.getState();

    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;

    // Effective peel threshold combines interactive xrayCutLine slider/drag and scroll milestones
    const effectiveCut = THREE.MathUtils.clamp(xrayCutLine, 0.0, 1.0);

    // Sync canonical GLSL shader uniforms
    xrayUniforms.uTime.value = prefersReducedMotion ? 0 : t;
    xrayUniforms.uScrollProgress.value = scrollProgress;
    xrayUniforms.uVelocity.value = prefersReducedMotion ? 0 : scrollVelocity;
    xrayUniforms.uPointer.value = pointerNDC;
    xrayUniforms.uCutLine.value = THREE.MathUtils.damp(
      xrayUniforms.uCutLine.value,
      effectiveCut,
      8.0,
      dt
    );

    laserUniforms.uTime.value = prefersReducedMotion ? 0 : t * 1.5;
    laserUniforms.uScrollProgress.value = scrollProgress;
    laserUniforms.uVelocity.value = prefersReducedMotion ? 0 : scrollVelocity;
    laserUniforms.uPointer.value = pointerNDC;
    laserUniforms.uCutLine.value = 0.5;

    // Monolith orbital inspection rotation (ARCHITECTURE.md §4.4: orbits 18 deg around Y + pointer parallax)
    if (monolithGroupRef.current) {
      const targetRotY =
        (prefersReducedMotion ? 0.32 : Math.sin(t * 0.25) * 0.18 + 0.32) +
        effectiveCut * 0.45 +
        pointerNDC[0] * 0.32;
      const targetRotX =
        (prefersReducedMotion ? 0.08 : Math.cos(t * 0.2) * 0.06 + 0.08) -
        pointerNDC[1] * 0.22;

      monolithGroupRef.current.rotation.y = THREE.MathUtils.damp(
        monolithGroupRef.current.rotation.y,
        targetRotY,
        5.0,
        dt
      );
      monolithGroupRef.current.rotation.x = THREE.MathUtils.damp(
        monolithGroupRef.current.rotation.x,
        targetRotX,
        5.0,
        dt
      );
    }

    // Position the Layer 2 Laser Scan Plane along the active cut line Y coordinate ([+1.4 .. -1.4])
    if (laserPlaneRef.current) {
      const smoothedCut = xrayUniforms.uCutLine.value;
      const laserY = THREE.MathUtils.lerp(1.4, -1.4, smoothedCut);
      laserPlaneRef.current.position.y = laserY;
      // Subtle tilt matching pointer X/Y in XRAY_FRAGMENT_SHADER
      laserPlaneRef.current.rotation.z = -pointerNDC[0] * 0.08;
      laserPlaneRef.current.rotation.x = pointerNDC[1] * 0.05;
    }

    // Pulse the 4 Diagnostic Nodes (01 Diagnose, 02 Design, 03 Execute, 04 Measure)
    DIAGNOSTIC_NODES.forEach((nodeSpec, idx) => {
      const nodeGroup = nodeGroupRefs.current[idx];
      if (!nodeGroup) return;

      const isRevealedByPeel = xrayUniforms.uCutLine.value >= nodeSpec.normalizedCutThreshold - 0.08;
      const isInScrollPhase =
        scrollProgress >= nodeSpec.scrubRange[0] - 0.05 &&
        scrollProgress <= nodeSpec.scrubRange[1] + 0.05;

      const baseScale = isRevealedByPeel ? (isInScrollPhase ? 1.32 : 1.0) : 0.55;
      const pulse =
        !prefersReducedMotion && isRevealedByPeel
          ? Math.sin(t * 3.4 - idx * 1.1) * 0.12
          : 0;

      const targetScale = baseScale + pulse;
      nodeGroup.scale.setScalar(
        THREE.MathUtils.damp(nodeGroup.scale.x, targetScale, 6.0, dt)
      );

      if (!prefersReducedMotion) {
        nodeGroup.rotation.y += dt * (isRevealedByPeel ? 0.65 : 0.18);
        nodeGroup.rotation.z = Math.sin(t * 1.2 + idx) * 0.2;
      }
    });

    // Subtle harmonic breathing on the volumetric point-cloud core
    if (pointCloudRef.current && !prefersReducedMotion) {
      const cloudScale = 1 + Math.sin(t * 1.8) * 0.015;
      pointCloudRef.current.scale.setScalar(cloudScale);
    }
  });

  return (
    <group ref={monolithGroupRef}>
      {/* LAYER 1: Exterior Solid Obsidian & Brushed-Gold Structural Shell peeled by XRAY_FRAGMENT_SHADER (uCutLine) */}
      <mesh>
        <boxGeometry args={[2.24, 2.84, 1.44, 16, 24, 16]} />
        <shaderMaterial
          vertexShader={XRAY_VERTEX_SHADER}
          fragmentShader={XRAY_FRAGMENT_SHADER}
          uniforms={xrayUniforms}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Precision Brushed-Gold Architectural Corner Pillars & Capstones */}
      {[-1.12, 1.12].map((x) =>
        [-0.72, 0.72].map((z) => (
          <mesh key={`col-${x}-${z}`} position={[x, 0, z]}>
            <boxGeometry args={[0.045, 2.92, 0.045]} />
            <meshPhysicalMaterial
              color={BRAND_ACCENT_HEX}
              metalness={0.9}
              roughness={0.2}
              clearcoat={0.75}
            />
          </mesh>
        ))
      )}

      {/* Top & Bottom Architectural Pedestal Frame Plates */}
      <mesh position={[0, 1.45, 0]}>
        <boxGeometry args={[2.34, 0.04, 1.54]} />
        <meshPhysicalMaterial
          color={BRAND_ACCENT_HEX}
          metalness={0.88}
          roughness={0.22}
          clearcoat={0.7}
        />
      </mesh>
      <mesh position={[0, -1.45, 0]}>
        <boxGeometry args={[2.34, 0.04, 1.54]} />
        <meshPhysicalMaterial
          color={BRAND_ACCENT_HEX}
          metalness={0.88}
          roughness={0.22}
          clearcoat={0.7}
        />
      </mesh>

      {/* LAYER 2: High-Intensity #D6B27C Laser Scan Plane & Glowing Blueprint Wireframe Lattice */}
      <mesh>
        <boxGeometry args={[2.02, 2.66, 1.22, 6, 8, 4]} />
        <meshBasicMaterial
          color={BRAND_ACCENT_HEX}
          wireframe
          transparent
          opacity={0.34}
        />
      </mesh>

      {/* Active Horizontal Laser Cutting Plane sweeping along uCutLine */}
      <group ref={laserPlaneRef} position={[0, 0.2, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.75, 1.95, 16, 16]} />
          <shaderMaterial
            vertexShader={ACCENT_VERTEX_SHADER}
            fragmentShader={ACCENT_FRAGMENT_SHADER}
            uniforms={laserUniforms}
            transparent
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Crisp Brushed-Gold Perimeter Laser Frame */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.38, 1.41, 4]} />
          <meshBasicMaterial
            color={BRAND_ACCENT_HEX}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* LAYER 3: Volumetric 3D Point-Cloud Core & 4 Pulsing Diagnostic Methodology Nodes */}
      <points ref={pointCloudRef} geometry={pointCloudGeometry}>
        <pointsMaterial
          color={BRAND_ACCENT_HEX}
          size={0.036}
          sizeAttenuation
          transparent
          opacity={0.78}
        />
      </points>

      {/* Axial Conduit Spine linking 01 Diagnose -> 02 Design -> 03 Execute -> 04 Measure */}
      <mesh geometry={axialConduitGeometry}>
        <meshPhysicalMaterial
          color={BRAND_ACCENT_HEX}
          metalness={0.9}
          roughness={0.2}
          clearcoat={0.8}
        />
      </mesh>

      {/* 4 Pulsing Diagnostic Nodes (01 Diagnose, 02 Design, 03 Execute, 04 Measure) */}
      {DIAGNOSTIC_NODES.map((nodeSpec, idx) => {
        const xOffset = idx % 2 === 0 ? 0.14 : -0.14;
        const zOffset = idx % 2 === 0 ? 0.08 : -0.08;
        const stepData = METHODOLOGY_STEPS[idx];

        return (
          <group
            key={nodeSpec.number}
            ref={(el) => {
              nodeGroupRefs.current[idx] = el;
            }}
            position={[xOffset, nodeSpec.yPos, zOffset]}
            userData={{ stepNumber: stepData?.number ?? nodeSpec.number }}
          >
            {/* Solid Brushed-Gold Inner Diagnostic Core */}
            <mesh>
              <octahedronGeometry args={[0.17, 1]} />
              <meshPhysicalMaterial
                color={BRAND_ACCENT_HEX}
                metalness={0.92}
                roughness={0.16}
                clearcoat={0.85}
              />
            </mesh>

            {/* Outer Precision Wireframe Gyro Cage */}
            <mesh>
              <icosahedronGeometry args={[0.26, 0]} />
              <meshBasicMaterial
                color={BRAND_ACCENT_HEX}
                wireframe
                transparent
                opacity={0.68}
              />
            </mesh>

            {/* Horizontal Blueprint Section Datum Ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.38, 0.405, 48]} />
              <meshBasicMaterial
                color={BRAND_ACCENT_HEX}
                transparent
                opacity={0.55}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
