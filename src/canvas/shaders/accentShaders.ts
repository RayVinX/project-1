// src/canvas/shaders/accentShaders.ts
import type { BrandAccentShaderUniforms } from '../../types/architecture';
import { BRAND_ACCENT_RGB_NORMALIZED } from '../../data/i18n';

export interface ExtendedBrandAccentUniforms extends BrandAccentShaderUniforms {
  [uniform: string]: { value: unknown };
  uRippleAge: { value: number };
  uActive: { value: number };
  uOpacity: { value: number };
}

export const createBrandAccentUniforms = (): ExtendedBrandAccentUniforms => ({
  uAccent: { value: [...BRAND_ACCENT_RGB_NORMALIZED] as [number, number, number] },
  uTime: { value: 0 },
  uScrollProgress: { value: 0 },
  uVelocity: { value: 0 },
  uPointer: { value: [0, 0] },
  uCutLine: { value: 0.42 },
  uTransitionProgress: { value: 0 },
  uRippleAge: { value: 10.0 },
  uActive: { value: 1.0 },
  uOpacity: { value: 1.0 },
});

/**
 * 1. Canonical Brushed-Gold Fresnel Rim + Anisotropic Sheen Shader
 * Locks uAccent = vec3(0.8392, 0.6980, 0.4863) (#D6B27C) alongside
 * obsidian (#050507) and heritage wine (#22050B).
 */
export const ACCENT_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalPosition;

  uniform float uTime;
  uniform float uVelocity;
  uniform float uScrollProgress;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vLocalPosition = position;

    vec3 pos = position;
    pos.z += sin(pos.y * 2.5 + uTime * 0.8) * uVelocity * 0.08;

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPosition = worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const ACCENT_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalPosition;

  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uScrollProgress;
  uniform float uVelocity;
  uniform vec2 uPointer;
  uniform float uCutLine;
  uniform float uOpacity;

  void main() {
    vec3 obsidian = vec3(0.0196, 0.0196, 0.0275);     // #050507
    vec3 heritageWine = vec3(0.1333, 0.0196, 0.0431); // #22050B

    // View-dependent Fresnel rim in locked #D6B27C (uAccent)
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 N = normalize(vNormal);
    float fresnel = pow(1.0 - max(dot(N, viewDir), 0.0), 2.6);

    // Anisotropic brushed-gold tangent micro-grooves
    float brushPattern = sin((vUv.x * 180.0) + (vUv.y * 40.0) + uTime * 0.4) * 0.5 + 0.5;
    vec3 halfVec = normalize(viewDir + normalize(vec3(0.6, 0.8, 0.5)));
    float aniso = pow(max(0.0, 1.0 - abs(dot(N, halfVec))), 3.2) * (0.65 + 0.35 * brushPattern);

    // Subtle architectural blueprint grid & scanline shimmer
    float gridX = smoothstep(0.96, 1.0, cos(vUv.x * 64.0));
    float gridY = smoothstep(0.96, 1.0, cos(vUv.y * 64.0));
    float grid = max(gridX, gridY) * 0.35;

    // Pointer proximity glow
    float pointerDist = length(vUv * 2.0 - 1.0 - uPointer);
    float pointerGlow = exp(-pointerDist * 3.2) * 0.45;

    // X-Ray cut line energy edge
    float cutDelta = abs(vUv.x - uCutLine);
    float cutLaser = smoothstep(0.025, 0.0, cutDelta);

    // Combine obsidian base, heritage wine depth, and #D6B27C accent illumination
    vec3 baseColor = mix(obsidian, heritageWine, 0.35 + 0.25 * sin(uTime * 0.6 + vUv.y * 3.14159));
    vec3 accentLayer = uAccent * (fresnel * 1.15 + aniso * 0.55 + grid + pointerGlow + cutLaser * 1.8 + abs(uVelocity) * 0.35);

    vec3 finalColor = baseColor + accentLayer;
    float alpha = clamp((0.82 + fresnel * 0.18 + cutLaser) * uOpacity, 0.0, 1.0);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

/**
 * 2. Velocity-Bent Curved Ribbon Card Shader with Subtle Chromatic Aberration
 * Used across <CurvedGalleryScene /> for the 14 discipline monolith cards.
 */
export const RIBBON_CARD_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vBendFactor;

  uniform float uTime;
  uniform float uVelocity;
  uniform float uScrollProgress;
  uniform vec2 uPointer;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    vec3 pos = position;
    // Velocity-driven helical torsion and parabolic curvature bend
    float bend = uVelocity * 0.42;
    float arch = (uv.y - 0.5) * 2.0;
    pos.z += (arch * arch) * bend + sin(uv.x * 3.14159 + uTime * 1.2) * 0.035;
    pos.x += arch * uVelocity * 0.14;
    vBendFactor = abs(bend) + abs(arch) * 0.25;

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPosition = worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const RIBBON_CARD_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vBendFactor;

  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uScrollProgress;
  uniform float uVelocity;
  uniform vec2 uPointer;
  uniform float uActive;
  uniform float uOpacity;

  void main() {
    vec3 obsidian = vec3(0.0196, 0.0196, 0.0275);     // #050507
    vec3 heritageWine = vec3(0.1333, 0.0196, 0.0431); // #22050B

    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.2);

    // Subtle velocity-induced chromatic shift across card border frame
    float shift = clamp(abs(uVelocity) * 0.028 + 0.004, 0.004, 0.035);
    vec2 uvR = vUv + vec2(shift, 0.0);
    vec2 uvG = vUv;
    vec2 uvB = vUv - vec2(shift, 0.0);

    float borderR = max(
      smoothstep(0.46, 0.495, abs(uvR.x - 0.5)),
      smoothstep(0.46, 0.495, abs(uvR.y - 0.5))
    );
    float borderG = max(
      smoothstep(0.46, 0.495, abs(uvG.x - 0.5)),
      smoothstep(0.46, 0.495, abs(uvG.y - 0.5))
    );
    float borderB = max(
      smoothstep(0.46, 0.495, abs(uvB.x - 0.5)),
      smoothstep(0.46, 0.495, abs(uvB.y - 0.5))
    );

    // Architectural coordinate crosshairs inside the monolith plate
    float crossX = smoothstep(0.985, 1.0, cos(vUv.x * 31.4159));
    float crossY = smoothstep(0.985, 1.0, cos(vUv.y * 47.1238));
    float innerGrid = max(crossX, crossY) * 0.22;

    // Diagonal brushed-gold sheen sweep
    float sheen = smoothstep(0.35, 0.0, abs((vUv.x + vUv.y * 0.65) - fract(uTime * 0.18 + uScrollProgress * 1.5) * 1.65)) * 0.32;

    vec3 chromaBorder = vec3(
      borderR * uAccent.r * 1.12,
      borderG * uAccent.g,
      borderB * uAccent.b * 0.92
    );

    vec3 surfaceBase = mix(obsidian, heritageWine, 0.4 + 0.3 * vUv.y);
    float activeBoost = mix(0.28, 1.0, uActive);

    vec3 goldHighlight = uAccent * (fresnel * 1.05 + innerGrid + sheen + vBendFactor * 0.45);
    vec3 color = (surfaceBase + goldHighlight + chromaBorder * 0.85) * activeBoost;

    float alpha = clamp((0.76 + fresnel * 0.2 + borderG * 0.24) * activeBoost * uOpacity, 0.0, 0.96);
    gl_FragColor = vec4(color, alpha);
  }
`;

/**
 * 3. X-Ray Blueprint Tri-State Clipping Plane Shader
 * Driven by uCutLine (0.0 -> 1.0) and uPointer:
 *   - Zone 1 (above cut line): Solid obsidian (#050507) & brushed-gold structural shell
 *   - Zone 2 (across cut line): High-intensity #D6B27C laser scan plane & blueprint wireframe grid
 *   - Zone 3 (below cut line): Translucent volumetric point-cloud & coordinate conduit lattice
 */
export const XRAY_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalPos;

  uniform float uTime;
  uniform float uCutLine;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vLocalPos = position;

    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const XRAY_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalPos;

  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uScrollProgress;
  uniform float uVelocity;
  uniform vec2 uPointer;
  uniform float uCutLine;
  uniform float uOpacity;

  void main() {
    vec3 obsidian = vec3(0.0196, 0.0196, 0.0275);     // #050507
    vec3 heritageWine = vec3(0.1333, 0.0196, 0.0431); // #22050B

    // Normalize Y coordinate from [-1.4, 1.4] -> [0.0, 1.0] (top to bottom peel)
    float normY = clamp(1.0 - ((vLocalPos.y + 1.4) / 2.8), 0.0, 1.0);
    // Pointer X/Y tilt on the cut plane
    float tiltedCoord = clamp(normY + (vLocalPos.x * uPointer.x * 0.08) + (vLocalPos.z * uPointer.y * 0.05), 0.0, 1.0);

    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 N = normalize(vNormal);
    float fresnel = pow(1.0 - max(dot(N, viewDir), 0.0), 2.4);

    // Distance from the active uCutLine peel threshold
    float signedDelta = tiltedCoord - uCutLine;
    float absDelta = abs(signedDelta);

    // High-intensity laser scan plane across uCutLine
    float laserCore = smoothstep(0.018, 0.0, absDelta);
    float laserHalo = smoothstep(0.085, 0.0, absDelta) * 0.65;

    // Architectural blueprint wireframe grid
    float gridFineX = smoothstep(0.93, 1.0, cos(vLocalPos.x * 28.0));
    float gridFineY = smoothstep(0.93, 1.0, cos(vLocalPos.y * 28.0));
    float gridFineZ = smoothstep(0.93, 1.0, cos(vLocalPos.z * 28.0));
    float blueprintGrid = max(max(gridFineX, gridFineY), gridFineZ);

    // Pulsing point-cloud nodes inside peeled region
    float dotX = smoothstep(0.84, 1.0, cos(vLocalPos.x * 46.0 + uTime * 1.4));
    float dotY = smoothstep(0.84, 1.0, cos(vLocalPos.y * 46.0 - uTime * 1.1));
    float dotZ = smoothstep(0.84, 1.0, cos(vLocalPos.z * 46.0 + uTime * 0.9));
    float pointCloud = (dotX * dotY * dotZ) * (0.7 + 0.3 * sin(uTime * 3.2 + vLocalPos.y * 6.0));

    // State 1: Solid obsidian + brushed-gold architectural shell (unpeeled section: signedDelta > 0.04)
    float brushedSheen = pow(max(0.0, dot(N, normalize(vec3(0.7, 0.9, 0.6)))), 6.0);
    vec3 solidShellColor = mix(obsidian, heritageWine, 0.38) + uAccent * (fresnel * 0.95 + brushedSheen * 0.42 + blueprintGrid * 0.14);
    float solidAlpha = 0.94;

    // State 2 & 3: Peeled X-ray blueprint & pulsing point-cloud interior (signedDelta <= 0.04)
    vec3 xrayInteriorColor = mix(obsidian, heritageWine, 0.22) + uAccent * (blueprintGrid * 0.85 + pointCloud * 1.45 + fresnel * 1.25);
    float xrayAlpha = clamp(0.22 + blueprintGrid * 0.55 + pointCloud * 0.75 + fresnel * 0.35, 0.18, 0.92);

    float peelBlend = smoothstep(-0.03, 0.03, signedDelta);
    vec3 combinedColor = mix(xrayInteriorColor, solidShellColor, peelBlend);
    float combinedAlpha = mix(xrayAlpha, solidAlpha, peelBlend);

    // Add laser cutting plane emission
    combinedColor += uAccent * (laserCore * 2.4 + laserHalo * 1.15);
    combinedAlpha = clamp((combinedAlpha + laserCore * 0.65) * uOpacity, 0.0, 1.0);

    gl_FragColor = vec4(combinedColor, combinedAlpha);
  }
`;

/**
 * 4. Signal Beacon Undulating Wireframe Terrain + Radial Shockwave Ripple Shader
 * Responds to uPointer and uRippleAge (triggered by form input, pathway selection, or phone copy).
 */
export const BEACON_TERRAIN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vElevation;
  varying float vRippleWave;

  uniform float uTime;
  uniform float uScrollProgress;
  uniform vec2 uPointer;
  uniform float uRippleAge;

  void main() {
    vUv = uv;

    vec3 pos = position;
    // Normalized plane coordinates [-1..1]
    vec2 centered = (uv - 0.5) * 2.0;
    float distCenter = length(centered);
    float distPointer = length(centered - uPointer * 0.65);

    // Base 0.6 Hz harmonic terrain undulation
    float baseWave = sin(distCenter * 6.5 - uTime * 2.2) * 0.16 * exp(-distCenter * 0.65);
    float crossWave = cos(pos.x * 1.3 + uTime * 0.9) * sin(pos.y * 1.3 + uTime * 0.7) * 0.09;

    // Pointer magnetic gravity depression / crest
    float pointerWave = cos(distPointer * 9.0 - uTime * 3.4) * exp(-distPointer * 2.4) * 0.22;

    // Radial shockwave triggered by beaconRippleTimestamp (uRippleAge in seconds)
    float rippleRadius = uRippleAge * 2.15;
    float rippleBand = exp(-pow((distCenter - rippleRadius) * 4.2, 2.0));
    float rippleDecay = exp(-uRippleAge * 0.75);
    float shockwave = sin((distCenter - rippleRadius) * 18.0) * rippleBand * rippleDecay * 0.55;

    float totalZ = baseWave + crossWave + pointerWave + shockwave;
    pos.z += totalZ;

    vElevation = totalZ;
    vRippleWave = rippleBand * rippleDecay + exp(-distPointer * 2.5) * 0.45;
    vNormal = normalize(normalMatrix * normalize(vec3(-pos.x * 0.15, -pos.y * 0.15, 1.0)));

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPosition = worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const BEACON_TERRAIN_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vElevation;
  varying float vRippleWave;

  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uScrollProgress;
  uniform vec2 uPointer;
  uniform float uRippleAge;
  uniform float uOpacity;

  void main() {
    vec3 obsidian = vec3(0.0196, 0.0196, 0.0275);     // #050507
    vec3 heritageWine = vec3(0.1333, 0.0196, 0.0431); // #22050B

    vec2 centered = (vUv - 0.5) * 2.0;
    float distCenter = length(centered);

    // Topographic coordinate grid & concentric radar rings
    float gridX = smoothstep(0.955, 1.0, cos(vUv.x * 96.0));
    float gridY = smoothstep(0.955, 1.0, cos(vUv.y * 96.0));
    float rings = smoothstep(0.965, 1.0, cos(distCenter * 38.0 - uTime * 1.4));
    float wireframe = max(max(gridX, gridY), rings * 0.85);

    // Radial edge vignette so terrain dissolves seamlessly into obsidian space
    float edgeMask = 1.0 - smoothstep(0.45, 0.98, distCenter);

    float elevationGlow = clamp((vElevation + 0.25) * 1.6, 0.15, 1.4);
    vec3 baseTone = mix(obsidian, heritageWine, 0.35);
    vec3 goldSignal = uAccent * (wireframe * 0.85 * elevationGlow + vRippleWave * 1.75);

    vec3 finalColor = baseTone + goldSignal;
    float alpha = clamp((wireframe * 0.62 + vRippleWave * 0.72) * edgeMask * uOpacity, 0.0, 0.92);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

/**
 * 5. WebGL Route-Transition Curtain Wipe Shader
 * Silk & brushed-gold curtain sweep driven by uTransitionProgress [0.0 .. 1.0].
 */
export const CURTAIN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  uniform float uTransitionProgress;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Subtle silk drape billow at midpoint of transition
    float envelope = sin(uTransitionProgress * 3.14159);
    pos.z += sin(uv.x * 3.14159 + uTime * 2.0) * envelope * 0.18;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const CURTAIN_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;

  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uTransitionProgress;
  uniform vec2 uPointer;

  void main() {
    vec3 obsidian = vec3(0.0196, 0.0196, 0.0275);     // #050507
    vec3 heritageWine = vec3(0.1333, 0.0196, 0.0431); // #22050B

    // Bell curve envelope peaking at uTransitionProgress = 0.5
    float sweep = sin(clamp(uTransitionProgress, 0.0, 1.0) * 3.14159);

    // Diagonal silk fold wave & brushed-gold leading edge
    float diagonal = vUv.x * 0.75 + vUv.y * 0.25;
    float waveFront = abs(diagonal - uTransitionProgress);
    float goldCrest = smoothstep(0.24, 0.0, waveFront) * sweep;

    // Fine architectural grid lines within the silk veil
    float silkLines = smoothstep(0.97, 1.0, cos((vUv.x * 48.0 + vUv.y * 12.0) + uTime * 1.5)) * 0.28;

    vec3 veilBase = mix(obsidian, heritageWine, 0.45 + 0.25 * sin(vUv.y * 3.14159 + uTime));
    vec3 finalColor = veilBase + uAccent * (goldCrest * 1.35 + silkLines * sweep);

    float alpha = clamp(sweep * (0.48 + goldCrest * 0.45), 0.0, 0.94);
    gl_FragColor = vec4(finalColor, alpha);
  }
`;
