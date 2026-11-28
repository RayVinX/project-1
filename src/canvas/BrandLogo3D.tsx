// src/canvas/BrandLogo3D.tsx
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';
import { BRAND_ACCENT_HEX } from '../data/i18n';
import {
  ACCENT_FRAGMENT_SHADER,
  ACCENT_VERTEX_SHADER,
  createBrandAccentUniforms,
} from './shaders/accentShaders';

/**
 * Multi-layered extruded 3D SAWN centerpiece emblem (/assets/img/sawn-mark.png).
 * Choreographs across the 4 scroll milestones of Route `/`:
 * - 0%–25%: Hero emblem emergence & brushed-gold rim sweep
 * - 25%–60%: Architectural explosion along Z-depth (Vision, Mission, Why SAWN plates)
 * - 60%–85%: 28-deg X-axis tilt into the kinetic Values orbital halo
 * - 85%–100%: Portal aperture opening for camera dive into `/work`
 */
export function BrandLogo3D() {
  const { gl } = useThree();
  const rootGroupRef = useRef<THREE.Group>(null);
  const rearMedallionRef = useRef<THREE.Group>(null);
  const glassCoreRef = useRef<THREE.Group>(null);
  const emblemReliefRef = useRef<THREE.Group>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const ringMiddleRef = useRef<THREE.Mesh>(null);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const compassTicksRef = useRef<THREE.Group>(null);

  const markTexture = useTexture(`${import.meta.env.BASE_URL}assets/img/sawn-mark.png`);

  // Lock high-anisotropy filtering (16x) and sharp color space on sawn-mark.png
  useEffect(() => {
    const maxAniso = Math.min(16, gl.capabilities.getMaxAnisotropy());
    markTexture.anisotropy = maxAniso;
    markTexture.colorSpace = THREE.SRGBColorSpace;
    markTexture.needsUpdate = true;
  }, [gl, markTexture]);

  // Precision-beveled octagram / architectural seal frame geometry
  const octagramSealGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const outerRadius = 1.62;
    const innerRadius = 1.44;
    const points = 16; // 8-point architectural star / chamfered seal

    for (let i = 0; i < points; i++) {
      const angle = (i / points) * Math.PI * 2;
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    // Inner circular aperture cutout so the frosted glass core and portal shine through
    const holePath = new THREE.Path();
    holePath.absarc(0, 0, 1.18, 0, Math.PI * 2, true);
    shape.holes.push(holePath);

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.045,
      bevelThickness: 0.055,
    });
  }, []);

  // Custom GLSL shader uniforms locked to uAccent = vec3(0.8392, 0.6980, 0.4863)
  const shaderUniforms = useMemo(() => createBrandAccentUniforms(), []);

  // 24 architectural compass ticks around the perimeter
  const compassTicks = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => {
        const angle = (idx / 24) * Math.PI * 2;
        const isMajor = idx % 6 === 0;
        return {
          idx,
          angle,
          radius: 1.96,
          length: isMajor ? 0.16 : 0.075,
          thickness: isMajor ? 0.022 : 0.01,
        };
      }),
    []
  );

  useFrame((state, delta) => {
    const {
      scrollProgress,
      scrollVelocity,
      pointerNDC,
      prefersReducedMotion,
    } = useSceneStore.getState();

    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;

    // Update canonical GLSL shader uniforms
    shaderUniforms.uTime.value = prefersReducedMotion ? 0 : t;
    shaderUniforms.uScrollProgress.value = scrollProgress;
    shaderUniforms.uVelocity.value = prefersReducedMotion ? 0 : scrollVelocity;
    shaderUniforms.uPointer.value = pointerNDC;
    shaderUniforms.uCutLine.value = 0.5 + Math.sin(t * 0.45) * 0.45;

    // Milestone windows from ARCHITECTURE.md §4.1:
    // 0.00 -> 0.25: Hero emergence
    const emergenceT = THREE.MathUtils.clamp(scrollProgress / 0.25, 0, 1);
    // 0.25 -> 0.60: Architectural explosion along Z-axis (deltaZ up to 1.4)
    const explosionT = THREE.MathUtils.smoothstep(scrollProgress, 0.25, 0.6);
    // 0.60 -> 0.85: Kinetic Values Halo (28 deg = 0.4887 rad tilt on X-axis)
    const haloT = THREE.MathUtils.smoothstep(scrollProgress, 0.6, 0.85);
    // 0.85 -> 1.00: Portal aperture opening toward /work
    const portalT = THREE.MathUtils.smoothstep(scrollProgress, 0.85, 1.0);

    if (rootGroupRef.current) {
      // Gentle emergence rotation from [0.18, -0.35, 0.0] to [0.0, 0.0, 0.0], then orbital tilt
      const baseRotX = THREE.MathUtils.lerp(0.18, 0.0, emergenceT) + haloT * 0.4887 * (1 - portalT * 0.5);
      const baseRotY = prefersReducedMotion
        ? THREE.MathUtils.lerp(-0.35, 0.0, emergenceT)
        : THREE.MathUtils.lerp(-0.35, 0.0, emergenceT) +
          Math.sin(t * 0.28) * 0.14 +
          scrollProgress * 0.85 +
          pointerNDC[0] * 0.22;
      const baseRotZ = prefersReducedMotion ? 0 : pointerNDC[1] * -0.12;

      rootGroupRef.current.rotation.x = THREE.MathUtils.damp(rootGroupRef.current.rotation.x, baseRotX, 4.5, dt);
      rootGroupRef.current.rotation.y = THREE.MathUtils.damp(rootGroupRef.current.rotation.y, baseRotY, 4.5, dt);
      rootGroupRef.current.rotation.z = THREE.MathUtils.damp(rootGroupRef.current.rotation.z, baseRotZ, 4.5, dt);

      // Expand aperture scale during portal dive (85% - 100%)
      const portalScale = 1 + portalT * 0.68;
      const currentScale = THREE.MathUtils.damp(rootGroupRef.current.scale.x, portalScale, 5.0, dt);
      rootGroupRef.current.scale.setScalar(currentScale);
    }

    // Z-depth separation across the 3 structural layers during 25%-60% explosion
    const spreadZ = explosionT * (1 - portalT * 0.35) * 0.72;

    if (rearMedallionRef.current) {
      rearMedallionRef.current.position.z = THREE.MathUtils.damp(
        rearMedallionRef.current.position.z,
        -0.22 - spreadZ,
        5.0,
        dt
      );
      if (!prefersReducedMotion) {
        rearMedallionRef.current.rotation.z = THREE.MathUtils.damp(
          rearMedallionRef.current.rotation.z,
          explosionT * 0.3927, // 22.5 deg octagram offset lock
          4.0,
          dt
        );
      }
    }

    if (glassCoreRef.current) {
      glassCoreRef.current.position.z = THREE.MathUtils.damp(
        glassCoreRef.current.position.z,
        0.0,
        5.0,
        dt
      );
    }

    if (emblemReliefRef.current) {
      // Relief emblem steps forward in Z during explosion, then parts upward slightly during portal dive
      const targetReliefZ = 0.14 + spreadZ * 0.95;
      emblemReliefRef.current.position.z = THREE.MathUtils.damp(
        emblemReliefRef.current.position.z,
        targetReliefZ,
        5.0,
        dt
      );
    }

    // Concentric orbital rings separation and counter-rotation
    if (ringInnerRef.current) {
      if (!prefersReducedMotion) {
        ringInnerRef.current.rotation.x = THREE.MathUtils.damp(
          ringInnerRef.current.rotation.x,
          haloT * 0.55 + Math.sin(t * 0.4) * 0.18,
          4.0,
          dt
        );
        ringInnerRef.current.rotation.z -= dt * (0.18 + haloT * 0.25);
      }
      ringInnerRef.current.position.z = THREE.MathUtils.damp(
        ringInnerRef.current.position.z,
        spreadZ * 0.45,
        5.0,
        dt
      );
    }

    if (ringMiddleRef.current) {
      if (!prefersReducedMotion) {
        ringMiddleRef.current.rotation.y = THREE.MathUtils.damp(
          ringMiddleRef.current.rotation.y,
          explosionT * 0.45 + Math.cos(t * 0.35) * 0.22,
          4.0,
          dt
        );
        ringMiddleRef.current.rotation.z += dt * 0.14;
      }
      ringMiddleRef.current.position.z = THREE.MathUtils.damp(
        ringMiddleRef.current.position.z,
        -spreadZ * 0.35,
        5.0,
        dt
      );
    }

    if (ringOuterRef.current) {
      if (!prefersReducedMotion) {
        ringOuterRef.current.rotation.z += dt * (0.22 + haloT * 0.3);
        ringOuterRef.current.rotation.x = THREE.MathUtils.damp(
          ringOuterRef.current.rotation.x,
          0.45 + haloT * 0.35,
          4.0,
          dt
        );
      }
      ringOuterRef.current.position.z = THREE.MathUtils.damp(
        ringOuterRef.current.position.z,
        spreadZ * 0.85,
        5.0,
        dt
      );
    }

    if (compassTicksRef.current && !prefersReducedMotion) {
      compassTicksRef.current.rotation.z = -t * 0.08 + scrollProgress * 0.6;
    }
  });

  return (
    <group ref={rootGroupRef}>
      {/* Layer 1 (Rear Pillar / Vision): Beveled Brushed-Gold Octagram Architectural Seal */}
      <group ref={rearMedallionRef} position={[0, 0, -0.22]}>
        <mesh geometry={octagramSealGeometry} position={[0, 0, -0.11]}>
          <meshPhysicalMaterial
            color={BRAND_ACCENT_HEX}
            metalness={0.88}
            roughness={0.24}
            clearcoat={0.65}
            clearcoatRoughness={0.18}
            reflectivity={0.95}
          />
        </mesh>

        {/* Precision inner obsidian backplate with custom GLSL Fresnel shader */}
        <mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.22, 1.22, 0.06, 64]} />
          <shaderMaterial
            vertexShader={ACCENT_VERTEX_SHADER}
            fragmentShader={ACCENT_FRAGMENT_SHADER}
            uniforms={shaderUniforms}
            transparent
          />
        </mesh>
      </group>

      {/* Layer 2 (Center Pillar / Mission): Frosted-Glass Subsurface Core Plate */}
      <group ref={glassCoreRef} position={[0, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.38, 1.38, 0.12, 64]} />
          <meshPhysicalMaterial
            color="#1A0409"
            transmission={0.82}
            thickness={0.65}
            roughness={0.16}
            ior={1.48}
            attenuationColor="#22050B"
            attenuationDistance={1.2}
            transparent
            opacity={0.95}
          />
        </mesh>

        {/* Brushed-gold bezel collar around frosted-glass plate */}
        <mesh>
          <torusGeometry args={[1.39, 0.022, 20, 96]} />
          <meshPhysicalMaterial
            color={BRAND_ACCENT_HEX}
            metalness={0.9}
            roughness={0.2}
            clearcoat={0.7}
          />
        </mesh>
      </group>

      {/* Layer 3 (Front Pillar / Why SAWN): Precision Multi-Tier Relief Emblem (/assets/img/sawn-mark.png) */}
      <group ref={emblemReliefRef} position={[0, 0, 0.14]}>
        {/* Deep metallic gold shadow relief offset layer */}
        <mesh position={[0, 0, -0.035]}>
          <planeGeometry args={[1.88, 1.83, 32, 32]} />
          <meshPhysicalMaterial
            map={markTexture}
            alphaMap={markTexture}
            color="#3E0B17"
            transparent
            alphaTest={0.08}
            metalness={0.92}
            roughness={0.32}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Mid extruded brushed-gold core layer */}
        <mesh position={[0, 0, -0.015]}>
          <planeGeometry args={[1.86, 1.81, 32, 32]} />
          <meshPhysicalMaterial
            map={markTexture}
            alphaMap={markTexture}
            bumpMap={markTexture}
            bumpScale={0.04}
            color={BRAND_ACCENT_HEX}
            transparent
            alphaTest={0.08}
            metalness={0.88}
            roughness={0.24}
            clearcoat={0.65}
            clearcoatRoughness={0.18}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Primary crisp high-anisotropy SAWN emblem relief plane */}
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[1.85, 1.8, 32, 32]} />
          <meshPhysicalMaterial
            map={markTexture}
            bumpMap={markTexture}
            bumpScale={0.055}
            transparent
            alphaTest={0.06}
            metalness={0.78}
            roughness={0.22}
            clearcoat={0.8}
            clearcoatRoughness={0.14}
            reflectivity={0.95}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Framing circular hairline seal ring around emblem */}
        <mesh position={[0, 0, 0.02]}>
          <ringGeometry args={[1.12, 1.138, 96]} />
          <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.72} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Concentric Orbital Calligraphy & Compass Rings */}
      <mesh ref={ringInnerRef}>
        <torusGeometry args={[1.85, 0.009, 16, 128]} />
        <shaderMaterial
          vertexShader={ACCENT_VERTEX_SHADER}
          fragmentShader={ACCENT_FRAGMENT_SHADER}
          uniforms={shaderUniforms}
          transparent
        />
      </mesh>

      <mesh ref={ringMiddleRef} rotation={[0.22, -0.35, 0.15]}>
        <torusGeometry args={[2.06, 0.006, 16, 128]} />
        <meshBasicMaterial color={BRAND_ACCENT_HEX} transparent opacity={0.52} />
      </mesh>

      <mesh ref={ringOuterRef} rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[2.25, 0.005, 16, 128]} />
        <shaderMaterial
          vertexShader={ACCENT_VERTEX_SHADER}
          fragmentShader={ACCENT_FRAGMENT_SHADER}
          uniforms={shaderUniforms}
          transparent
        />
      </mesh>

      {/* Architectural Compass Degree Ticks */}
      <group ref={compassTicksRef}>
        {compassTicks.map((tick) => (
          <mesh
            key={tick.idx}
            position={[
              Math.cos(tick.angle) * tick.radius,
              Math.sin(tick.angle) * tick.radius,
              0,
            ]}
            rotation={[0, 0, tick.angle]}
          >
            <boxGeometry args={[tick.length, tick.thickness, 0.008]} />
            <meshBasicMaterial
              color={BRAND_ACCENT_HEX}
              transparent
              opacity={tick.idx % 6 === 0 ? 0.85 : 0.38}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
