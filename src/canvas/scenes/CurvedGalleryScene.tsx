// src/canvas/scenes/CurvedGalleryScene.tsx
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';
import {
  ALL_DISCIPLINES,
  BRAND_ACCENT_HEX,
  PRACTICES,
  getPracticeBySlug,
} from '../../data/i18n';
import type { BespokeStudyId, PracticeSlug } from '../../types/architecture';
import {
  ACCENT_FRAGMENT_SHADER,
  ACCENT_VERTEX_SHADER,
  RIBBON_CARD_FRAGMENT_SHADER,
  RIBBON_CARD_VERTEX_SHADER,
  createBrandAccentUniforms,
} from '../shaders/accentShaders';

const HELIX_RADIUS = 5.2;

/**
 * Bespoke 3D Volumetric Geometric Sculpture per Practice Figure ID:
 * - `genesis` (01 Create): Concentric rising orbital rings & central ignition axis
 * - `convergence` (02 Optimize): Hyperbolic flow splines converging to a precision focal node
 * - `signature` (03 Brand): Intertwined calligraphic Mobius / S-curve brushed-gold ribbons
 * - `framework` (04 Structure): Nested rotating tesseract architectural frames
 */
function PracticeVolumetricSculpture({
  figureId,
  detailMode = false,
}: {
  figureId: BespokeStudyId;
  detailMode?: boolean;
}) {
  const sculptureRef = useRef<THREE.Group>(null);
  const shaderUniforms = useMemo(() => createBrandAccentUniforms(), []);

  // Precompute hyperbolic flow tubes for `convergence`
  const convergenceGeometries = useMemo(() => {
    if (figureId !== 'convergence') return [];
    return Array.from({ length: 11 }, (_, i) => {
      const norm = (i - 5) / 5; // -1 .. 1
      const yStart = norm * 0.95;
      const zStart = Math.sin(norm * Math.PI) * 0.45;
      const curve = new THREE.CubicBezierCurve3(
        new THREE.Vector3(-1.15, yStart, zStart),
        new THREE.Vector3(-0.25, yStart * 0.85, zStart * 0.5),
        new THREE.Vector3(0.15, 0.0, 0.0),
        new THREE.Vector3(1.1, 0.0, 0.0)
      );
      return new THREE.TubeGeometry(curve, 36, i === 5 ? 0.018 : 0.0085, 8, false);
    });
  }, [figureId]);

  // Precompute intertwined calligraphic S-curve ribbons for `signature`
  const signatureGeometries = useMemo(() => {
    if (figureId !== 'signature') return [];
    return Array.from({ length: 9 }, (_, i) => {
      const offset = (i - 4) * 0.095;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.78 - offset * 0.6, 0.95 - offset * 0.2, -offset * 1.1),
        new THREE.Vector3(-0.82 - offset * 0.5, 0.42 + offset * 0.35, offset * 0.9),
        new THREE.Vector3(0.0, 0.0, offset * 0.5),
        new THREE.Vector3(0.84 + offset * 0.5, -0.45 - offset * 0.3, -offset * 0.9),
        new THREE.Vector3(-0.76 + offset * 0.6, -0.95 + offset * 0.2, offset * 1.1),
      ]);
      return new THREE.TubeGeometry(curve, 56, i === 4 ? 0.022 : 0.01, 10, false);
    });
  }, [figureId]);

  // Precompute nested rotating tesseract frames for `framework`
  const frameworkTiers = useMemo(() => {
    if (figureId !== 'framework') return [];
    return Array.from({ length: 8 }, (_, i) => ({
      idx: i,
      size: 1.55 * Math.pow(0.84, i),
      rotZ: i * 0.1134, // 6.5 deg per nested frame matching SVG study
      rotY: i * 0.085,
    }));
  }, [figureId]);

  useFrame((state, delta) => {
    const {
      scrollProgress,
      scrollVelocity,
      pointerNDC,
      prefersReducedMotion,
    } = useSceneStore.getState();

    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;

    shaderUniforms.uTime.value = prefersReducedMotion ? 0 : t;
    shaderUniforms.uScrollProgress.value = scrollProgress;
    shaderUniforms.uVelocity.value = prefersReducedMotion ? 0 : scrollVelocity;
    shaderUniforms.uPointer.value = pointerNDC;

    if (!sculptureRef.current) return;

    if (detailMode) {
      // ARCHITECTURE.md §4.3:
      // 0%–30%: Scale to 1.45x
      // 30%–80%: Rotate 72 deg (1.2566 rad) per discipline as user scrolls
      const inspectT = THREE.MathUtils.clamp((scrollProgress - 0.3) / 0.5, 0, 1);
      const targetRotY =
        (prefersReducedMotion ? 0 : t * 0.16) +
        inspectT * (Math.PI * 0.4 * 3.5) +
        pointerNDC[0] * 0.28;
      const targetRotX =
        (prefersReducedMotion ? 0 : Math.sin(t * 0.35) * 0.12) -
        pointerNDC[1] * 0.2;

      sculptureRef.current.rotation.y = THREE.MathUtils.damp(
        sculptureRef.current.rotation.y,
        targetRotY,
        4.5,
        dt
      );
      sculptureRef.current.rotation.x = THREE.MathUtils.damp(
        sculptureRef.current.rotation.x,
        targetRotX,
        4.5,
        dt
      );
    } else if (!prefersReducedMotion) {
      sculptureRef.current.rotation.y += dt * 0.24;
      sculptureRef.current.rotation.x = Math.sin(t * 0.4) * 0.15;
    }
  });

  return (
    <group ref={sculptureRef}>
      {/* Study 01: GENESIS (01 Create) — Concentric Orbital Rings & Rising Apex Core */}
      {figureId === 'genesis' && (
        <group>
          {Array.from({ length: 10 }, (_, i) => {
            const r = 0.18 + i * 0.12;
            const yOffset = -0.55 + i * 0.11;
            return (
              <mesh
                key={i}
                position={[0, yOffset, 0]}
                rotation={[Math.PI * 0.36 - i * 0.025, 0, i * 0.12]}
              >
                <torusGeometry args={[r, i % 3 === 0 ? 0.011 : 0.006, 16, 96]} />
                {i % 2 === 0 ? (
                  <shaderMaterial
                    vertexShader={ACCENT_VERTEX_SHADER}
                    fragmentShader={ACCENT_FRAGMENT_SHADER}
                    uniforms={shaderUniforms}
                    transparent
                  />
                ) : (
                  <meshBasicMaterial
                    color={BRAND_ACCENT_HEX}
                    transparent
                    opacity={0.45 + (i / 10) * 0.45}
                  />
                )}
              </mesh>
            );
          })}
          {/* Vertical Prime Meridian Spine & Ignition Core */}
          <mesh>
            <cylinderGeometry args={[0.008, 0.008, 2.1, 16]} />
            <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.7} />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <octahedronGeometry args={[0.18, 1]} />
            <meshPhysicalMaterial
              color={BRAND_ACCENT_HEX}
              metalness={0.9}
              roughness={0.18}
              clearcoat={0.8}
            />
          </mesh>
        </group>
      )}

      {/* Study 02: CONVERGENCE (02 Optimize) — Hyperbolic Flow Splines & Focal Nexus */}
      {figureId === 'convergence' && (
        <group>
          {convergenceGeometries.map((geom, i) => (
            <mesh key={i} geometry={geom}>
              {i % 2 === 0 ? (
                <shaderMaterial
                  vertexShader={ACCENT_VERTEX_SHADER}
                  fragmentShader={ACCENT_FRAGMENT_SHADER}
                  uniforms={shaderUniforms}
                  transparent
                />
              ) : (
                <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.62} />
              )}
            </mesh>
          ))}
          {/* Focal Convergence Ring & Solid Gold Core Node */}
          <mesh position={[0.42, 0, 0]} rotation={[0, Math.PI / 4, 0]}>
            <torusGeometry args={[0.32, 0.012, 16, 64]} />
            <meshPhysicalMaterial
              color={BRAND_ACCENT_HEX}
              metalness={0.9}
              roughness={0.2}
              clearcoat={0.7}
            />
          </mesh>
          <mesh position={[0.42, 0, 0]}>
            <icosahedronGeometry args={[0.15, 1]} />
            <meshPhysicalMaterial
              color={BRAND_ACCENT_HEX}
              metalness={0.92}
              roughness={0.15}
              clearcoat={0.85}
            />
          </mesh>
          {/* Outer Framing Calibration Cube */}
          <mesh>
            <boxGeometry args={[2.1, 1.85, 0.95]} />
            <meshBasicMaterial color={BRAND_ACCENT_HEX} wireframe transparent opacity={0.18} />
          </mesh>
        </group>
      )}

      {/* Study 03: SIGNATURE (03 Brand) — Intertwined Calligraphic Ribbons */}
      {figureId === 'signature' && (
        <group>
          {signatureGeometries.map((geom, i) => (
            <mesh key={i} geometry={geom}>
              {i % 2 === 0 ? (
                <shaderMaterial
                  vertexShader={ACCENT_VERTEX_SHADER}
                  fragmentShader={ACCENT_FRAGMENT_SHADER}
                  uniforms={shaderUniforms}
                  transparent
                />
              ) : (
                <meshPhysicalMaterial
                  color={BRAND_ACCENT_HEX}
                  metalness={0.88}
                  roughness={0.22}
                  clearcoat={0.7}
                />
              )}
            </mesh>
          ))}
          {/* Central Calligraphic Seal Sphere & Axis Line */}
          <mesh>
            <cylinderGeometry args={[0.006, 0.006, 2.2, 12]} />
            <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.42} />
          </mesh>
          <mesh>
            <torusKnotGeometry args={[0.34, 0.014, 96, 16, 2, 3]} />
            <meshPhysicalMaterial
              color={BRAND_ACCENT_HEX}
              metalness={0.9}
              roughness={0.2}
              clearcoat={0.75}
            />
          </mesh>
        </group>
      )}

      {/* Study 04: FRAMEWORK (04 Structure) — Nested Rotating Tesseract Frames */}
      {figureId === 'framework' && (
        <group>
          {frameworkTiers.map((tier) => (
            <group
              key={tier.idx}
              rotation={[tier.rotY * 0.5, tier.rotY, tier.rotZ]}
            >
              <mesh>
                <boxGeometry args={[tier.size, tier.size, tier.size * 0.42]} />
                <meshBasicMaterial
                  color={BRAND_ACCENT_HEX}
                  wireframe
                  transparent
                  opacity={0.35 + (1 - tier.idx / 8) * 0.5}
                />
              </mesh>
              {tier.idx === 0 || tier.idx === 3 ? (
                <mesh>
                  <boxGeometry args={[tier.size * 0.98, tier.size * 0.98, 0.02]} />
                  <shaderMaterial
                    vertexShader={ACCENT_VERTEX_SHADER}
                    fragmentShader={ACCENT_FRAGMENT_SHADER}
                    uniforms={shaderUniforms}
                    transparent
                  />
                </mesh>
              ) : null}
            </group>
          ))}
          {/* Inner Governance Core Octahedron */}
          <mesh>
            <octahedronGeometry args={[0.24, 0]} />
            <meshPhysicalMaterial
              color={BRAND_ACCENT_HEX}
              metalness={0.92}
              roughness={0.18}
              clearcoat={0.8}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Route `/work` & `/work/:slug` 3D Scene: Curved 3D Depth Gallery & Practice Sculptures
 * - In `/work` mode:
 *   - Renders 14 floating 3D architectural glass-and-gold monolith cards arranged along a
 *     3D helical depth ribbon (R = 5.2), plus 4 central Practice cluster nodes
 *     (01 Create, 02 Optimize, 03 Brand, 04 Structure).
 *   - Responds dynamically to scrollProgress, scrollVelocity (bending the ribbon and
 *     intensifying uAccent edge glow), and activeFilterPractice (bringing matching
 *     discipline cards forward in Z-depth and dimming unselected ones).
 * - In `/work/:slug` detail mode:
 *   - Smoothly focuses on the active Practice's bespoke 3D volumetric geometric sculpture
 *     (genesis, convergence, signature, framework) positioned with RTL horizontal symmetry
 *     (dir === 'rtl' ? -1.65 : 1.65).
 */
export function CurvedGalleryScene() {
  const ribbonGroupRef = useRef<THREE.Group>(null);
  const cardGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const practiceClusterRefs = useRef<Array<THREE.Group | null>>([]);
  const detailGroupRef = useRef<THREE.Group>(null);
  const nextGhostGroupRef = useRef<THREE.Group>(null);

  // Create per-discipline shader uniform instances so each card can independently modulate uActive & uOpacity
  const cardUniformList = useMemo(
    () => ALL_DISCIPLINES.map(() => createBrandAccentUniforms()),
    []
  );

  // Helical spine curve connecting all 14 discipline cards at R = 5.2
  const helicalSpineGeometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 84;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * Math.PI * 2.15 - Math.PI * 0.35;
      const y = (0.5 - t) * 5.6;
      pts.push(
        new THREE.Vector3(
          Math.sin(angle) * HELIX_RADIUS,
          y,
          Math.cos(angle) * HELIX_RADIUS - 2.5
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 120, 0.01, 8, false);
  }, []);

  const activeRoute = useSceneStore((s) => s.activeRoute);
  const activePracticeSlug = useSceneStore((s) => s.activePracticeSlug);

  // Resolve current and adjacent practice for `/work/:slug` detail view
  const detailPractice = useMemo(
    () => getPracticeBySlug(activePracticeSlug) ?? PRACTICES[0],
    [activePracticeSlug]
  );
  const nextPractice = useMemo(() => {
    const currentIdx = PRACTICES.findIndex((p) => p.slug === detailPractice.slug);
    return PRACTICES[(currentIdx + 1) % PRACTICES.length];
  }, [detailPractice]);

  useFrame((state, delta) => {
    const {
      activeRoute: route,
      activeFilterPractice,
      scrollProgress,
      scrollVelocity,
      pointerNDC,
      dir,
      prefersReducedMotion,
    } = useSceneStore.getState();

    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    const isDetail = route === '/work/:slug';
    const rtlFactor = dir === 'rtl' ? -1 : 1;

    // 1. `/work` Helical Depth Ribbon & 14 Discipline Monoliths
    if (ribbonGroupRef.current) {
      // ARCHITECTURE.md §4.2:
      // 15%–40%: Ribbon rotates -90 deg
      // 40%–75%: Ribbon rotates from -90 deg to -225 deg (-1.25 * PI)
      const targetRibbonRotY = isDetail
        ? -Math.PI * 0.5
        : -scrollProgress * Math.PI * 1.35 * rtlFactor +
          (prefersReducedMotion ? 0 : pointerNDC[0] * 0.18);

      const targetRibbonY = isDetail ? -1.5 : (scrollProgress - 0.35) * 2.4;
      const targetRibbonScale = isDetail ? 0.001 : 1.0;

      ribbonGroupRef.current.rotation.y = THREE.MathUtils.damp(
        ribbonGroupRef.current.rotation.y,
        targetRibbonRotY,
        4.5,
        dt
      );
      ribbonGroupRef.current.position.y = THREE.MathUtils.damp(
        ribbonGroupRef.current.position.y,
        targetRibbonY,
        4.5,
        dt
      );
      ribbonGroupRef.current.scale.setScalar(
        THREE.MathUtils.damp(ribbonGroupRef.current.scale.x, targetRibbonScale, 5.0, dt)
      );
      ribbonGroupRef.current.visible = ribbonGroupRef.current.scale.x > 0.02;
    }

    // Update each of the 14 discipline cards along the R = 5.2 helix
    ALL_DISCIPLINES.forEach((disc, idx) => {
      const cardNode = cardGroupRefs.current[idx];
      const uniforms = cardUniformList[idx];
      if (!cardNode || !uniforms) return;

      const isMatched =
        activeFilterPractice === 'all' ||
        activeFilterPractice === disc.practiceSlug;

      uniforms.uTime.value = prefersReducedMotion ? 0 : t;
      uniforms.uScrollProgress.value = scrollProgress;
      uniforms.uVelocity.value = prefersReducedMotion ? 0 : scrollVelocity;
      uniforms.uPointer.value = pointerNDC;
      uniforms.uActive.value = THREE.MathUtils.damp(
        uniforms.uActive.value,
        isMatched ? 1.0 : 0.25,
        6.0,
        dt
      );

      // Helical parameterization across 14 cards (R = 5.2)
      const frac = idx / Math.max(1, ALL_DISCIPLINES.length - 1);
      const angle = frac * Math.PI * 2.05 - Math.PI * 0.3;

      // Active filter brings matching discipline cards forward in radius/Z-depth and dims unselected ones
      const filterRadiusOffset =
        activeFilterPractice === 'all'
          ? 0
          : isMatched
          ? 0.95
          : -0.9;
      const effectiveRadius = HELIX_RADIUS + filterRadiusOffset;

      const targetX = Math.sin(angle) * effectiveRadius;
      const targetZ = Math.cos(angle) * effectiveRadius - 2.5;
      const floatY = prefersReducedMotion ? 0 : Math.sin(t * 1.1 + idx * 0.7) * 0.06;
      const targetY = (0.5 - frac) * 5.2 + floatY;

      cardNode.position.x = THREE.MathUtils.damp(cardNode.position.x, targetX, 5.0, dt);
      cardNode.position.y = THREE.MathUtils.damp(cardNode.position.y, targetY, 5.0, dt);
      cardNode.position.z = THREE.MathUtils.damp(cardNode.position.z, targetZ, 5.0, dt);

      const targetCardScale = isMatched ? 1.06 : 0.82;
      cardNode.scale.setScalar(
        THREE.MathUtils.damp(cardNode.scale.x, targetCardScale, 5.0, dt)
      );

      // Face outward along the helical cylinder tangent + subtle velocity banking
      const bankZ = prefersReducedMotion ? 0 : scrollVelocity * -0.18;
      cardNode.rotation.y = THREE.MathUtils.damp(cardNode.rotation.y, angle, 5.0, dt);
      cardNode.rotation.z = THREE.MathUtils.damp(cardNode.rotation.z, bankZ, 5.0, dt);
    });

    // Update the 4 Central Practice Cluster Nodes (01 Create, 02 Optimize, 03 Brand, 04 Structure)
    // ARCHITECTURE.md §4.2 (75%–100%): All 4 geometric practice sculptures align in a unified horizontal constellation
    const convergenceT = THREE.MathUtils.smoothstep(scrollProgress, 0.75, 0.98);
    PRACTICES.forEach((practice, idx) => {
      const node = practiceClusterRefs.current[idx];
      if (!node) return;

      const isMatched =
        activeFilterPractice === 'all' ||
        activeFilterPractice === practice.slug;

      const clusterAngle = (idx / PRACTICES.length) * Math.PI * 2 + Math.PI * 0.25;
      const clusterRadius = isMatched ? 2.45 : 1.85;

      // Interpolate between helical inner core constellation and unified horizontal row (75%–100%)
      const helixX = Math.sin(clusterAngle) * clusterRadius;
      const helixY = (1.5 - idx) * 0.95;
      const helixZ = Math.cos(clusterAngle) * clusterRadius - 2.3;

      const rowX = (idx - 1.5) * 1.95 * rtlFactor;
      const rowY = -1.65;
      const rowZ = 0.65;

      const targetX = THREE.MathUtils.lerp(helixX, rowX, convergenceT);
      const targetY = THREE.MathUtils.lerp(helixY, rowY, convergenceT);
      const targetZ = THREE.MathUtils.lerp(helixZ, rowZ, convergenceT);

      node.position.x = THREE.MathUtils.damp(node.position.x, targetX, 4.8, dt);
      node.position.y = THREE.MathUtils.damp(node.position.y, targetY, 4.8, dt);
      node.position.z = THREE.MathUtils.damp(node.position.z, targetZ, 4.8, dt);

      const targetScale = isMatched
        ? activeFilterPractice === practice.slug
          ? 0.95
          : 0.68
        : 0.38;
      node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, targetScale, 5.0, dt));
    });

    // 2. `/work/:slug` Detail Mode Sculpture Positioning & RTL Horizontal Symmetry
    if (detailGroupRef.current) {
      // Positioned with RTL horizontal symmetry: dir === 'rtl' ? -1.65 : 1.65
      const symmetryX = dir === 'rtl' ? -1.65 : 1.65;
      // ARCHITECTURE.md §4.3:
      // 0%–30%: Selected Practice's 3D geometric study scales to 1.45x
      // 80%–100%: Next Practice Portal Preview pulls back deltaZ = -1.2
      const pullbackT = THREE.MathUtils.smoothstep(scrollProgress, 0.8, 1.0);
      const targetDetailScale = isDetail ? 1.45 - pullbackT * 0.22 : 0.001;
      const targetDetailZ = isDetail ? -pullbackT * 1.2 : -3.0;

      detailGroupRef.current.position.x = THREE.MathUtils.damp(
        detailGroupRef.current.position.x,
        symmetryX,
        5.5,
        dt
      );
      detailGroupRef.current.position.y = THREE.MathUtils.damp(
        detailGroupRef.current.position.y,
        0.08,
        5.5,
        dt
      );
      detailGroupRef.current.position.z = THREE.MathUtils.damp(
        detailGroupRef.current.position.z,
        targetDetailZ,
        5.5,
        dt
      );
      detailGroupRef.current.scale.setScalar(
        THREE.MathUtils.damp(detailGroupRef.current.scale.x, targetDetailScale, 5.5, dt)
      );
      detailGroupRef.current.visible = detailGroupRef.current.scale.x > 0.02;

      // Adjacent Practice Ghost Preview (80%–100% of /work/:slug)
      if (nextGhostGroupRef.current) {
        const ghostScale = isDetail ? pullbackT * 0.72 : 0.001;
        nextGhostGroupRef.current.scale.setScalar(
          THREE.MathUtils.damp(nextGhostGroupRef.current.scale.x, ghostScale, 5.0, dt)
        );
        nextGhostGroupRef.current.position.x = THREE.MathUtils.damp(
          nextGhostGroupRef.current.position.x,
          -symmetryX * 0.85,
          5.0,
          dt
        );
        nextGhostGroupRef.current.visible = nextGhostGroupRef.current.scale.x > 0.02;
      }
    }
  });

  // Helper to render 1 to 4 gold practice indicator bars on each discipline card
  const getPracticeOrder = (slug: PracticeSlug): number => {
    if (slug === 'create') return 1;
    if (slug === 'optimize') return 2;
    if (slug === 'brand') return 3;
    return 4;
  };

  return (
    <group>
      {/* MODE 1: `/work` Helical Depth Ribbon (R = 5.2), 14 Discipline Monoliths & 4 Practice Clusters */}
      <group ref={ribbonGroupRef} visible={activeRoute !== '/work/:slug'}>
        {/* Helical Architectural Spine Tube */}
        <mesh geometry={helicalSpineGeometry}>
          <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.28} />
        </mesh>

        {/* 14 Floating Glass-and-Gold Discipline Monolith Cards along R = 5.2 Helix */}
        {ALL_DISCIPLINES.map((disc, idx) => {
          const frac = idx / Math.max(1, ALL_DISCIPLINES.length - 1);
          const angle = frac * Math.PI * 2.05 - Math.PI * 0.3;
          const practiceOrder = getPracticeOrder(disc.practiceSlug);

          return (
            <group
              key={disc.id}
              ref={(el) => {
                cardGroupRefs.current[idx] = el;
              }}
              position={[
                Math.sin(angle) * HELIX_RADIUS,
                (0.5 - frac) * 5.2,
                Math.cos(angle) * HELIX_RADIUS - 2.5,
              ]}
              rotation={[0, angle, 0]}
            >
              {/* Velocity-Bent Ribbon Shader Monolith Plate */}
              <mesh>
                <planeGeometry args={[1.48, 1.96, 20, 28]} />
                <shaderMaterial
                  vertexShader={RIBBON_CARD_VERTEX_SHADER}
                  fragmentShader={RIBBON_CARD_FRAGMENT_SHADER}
                  uniforms={cardUniformList[idx]}
                  transparent
                  side={THREE.DoubleSide}
                />
              </mesh>

              {/* Frosted Glass Depth Core Plate */}
              <mesh position={[0, 0, -0.045]}>
                <boxGeometry args={[1.52, 2.0, 0.05]} />
                <meshPhysicalMaterial
                  color="#1A0409"
                  transmission={0.75}
                  thickness={0.45}
                  roughness={0.2}
                  ior={1.45}
                  transparent
                  opacity={0.82}
                />
              </mesh>

              {/* Brushed-Gold Perimeter Wireframe Bezel */}
              <mesh position={[0, 0, -0.02]}>
                <boxGeometry args={[1.56, 2.04, 0.08]} />
                <meshBasicMaterial
                  color={BRAND_ACCENT_HEX}
                  wireframe
                  transparent
                  opacity={0.38}
                />
              </mesh>

              {/* Practice Cluster Identifier Pip Bars at Card Header */}
              {Array.from({ length: practiceOrder }, (_, pipIdx) => (
                <mesh
                  key={pipIdx}
                  position={[-0.56 + pipIdx * 0.14, 0.82, 0.04]}
                >
                  <boxGeometry args={[0.09, 0.025, 0.015]} />
                  <meshBasicMaterial color={BRAND_ACCENT_HEX} />
                </mesh>
              ))}
            </group>
          );
        })}

        {/* 4 Central Practice Cluster Sculptures (01 Create, 02 Optimize, 03 Brand, 04 Structure) */}
        {PRACTICES.map((practice, idx) => (
          <group
            key={practice.id}
            ref={(el) => {
              practiceClusterRefs.current[idx] = el;
            }}
          >
            <PracticeVolumetricSculpture
              figureId={practice.figureId}
              detailMode={false}
            />
            {/* Practice Base Pedestal Ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.15, 0]}>
              <ringGeometry args={[0.92, 0.95, 64]} />
              <meshBasicMaterial
                color={BRAND_ACCENT_HEX}
                transparent
                opacity={0.42}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* MODE 2: `/work/:slug` Practice Deep-Dive Bespoke Volumetric Sculpture with RTL Symmetry */}
      <group
        ref={detailGroupRef}
        position={[1.65, 0.08, 0]}
        visible={activeRoute === '/work/:slug'}
      >
        <PracticeVolumetricSculpture
          figureId={detailPractice.figureId}
          detailMode={true}
        />

        {/* Discipline Node Orbiting Satellite Markers around the Deep-Dive Sculpture */}
        {detailPractice.disciplines.map((disc, dIdx) => {
          const total = detailPractice.disciplines.length;
          const orbitAngle = (dIdx / total) * Math.PI * 2;
          return (
            <group
              key={disc.id}
              position={[
                Math.cos(orbitAngle) * 1.48,
                Math.sin(orbitAngle * 2) * 0.35,
                Math.sin(orbitAngle) * 1.48,
              ]}
            >
              <mesh>
                <octahedronGeometry args={[0.075, 0]} />
                <meshPhysicalMaterial
                  color={BRAND_ACCENT_HEX}
                  metalness={0.92}
                  roughness={0.18}
                  clearcoat={0.85}
                />
              </mesh>
              <mesh>
                <ringGeometry args={[0.12, 0.135, 32]} />
                <meshBasicMaterial
                  color={BRAND_ACCENT_HEX}
                  transparent
                  opacity={0.65}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        })}

        {/* Architectural Calibration Horizon Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.25, 0]}>
          <ringGeometry args={[1.35, 1.38, 96]} />
          <meshBasicMaterial
            color={BRAND_ACCENT_HEX}
            transparent
            opacity={0.38}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Next Practice Portal Preview Ghost (80%–100% scroll on `/work/:slug`) */}
      <group
        ref={nextGhostGroupRef}
        position={[-1.4, 0.15, -2.4]}
        visible={false}
      >
        <PracticeVolumetricSculpture
          figureId={nextPractice.figureId}
          detailMode={false}
        />
      </group>
    </group>
  );
}
