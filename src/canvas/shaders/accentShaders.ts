// src/canvas/shaders/accentShaders.ts
import type { BrandAccentShaderUniforms } from '../../types/architecture';
import { BRAND_ACCENT_RGB_NORMALIZED } from '../../data/i18n';

export const createBrandAccentUniforms = (): BrandAccentShaderUniforms => ({
  uAccent: { value: [...BRAND_ACCENT_RGB_NORMALIZED] as [number, number, number] },
  uTime: { value: 0 },
  uScrollProgress: { value: 0 },
  uVelocity: { value: 0 },
  uPointer: { value: [0, 0] },
  uCutLine: { value: 0.42 },
  uTransitionProgress: { value: 0 },
});

export const ACCENT_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  uniform float uTime;
  uniform float uVelocity;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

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

  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uScrollProgress;
  uniform float uVelocity;
  uniform vec2 uPointer;
  uniform float uCutLine;

  void main() {
    vec3 obsidian = vec3(0.0196, 0.0196, 0.0275);     // #050507
    vec3 heritageWine = vec3(0.1333, 0.0196, 0.0431); // #22050B

    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.6);

    float gridX = smoothstep(0.96, 1.0, cos(vUv.x * 64.0));
    float gridY = smoothstep(0.96, 1.0, cos(vUv.y * 64.0));
    float grid = max(gridX, gridY) * 0.35;

    float pointerDist = length(vUv * 2.0 - 1.0 - uPointer);
    float pointerGlow = exp(-pointerDist * 3.2) * 0.45;

    float cutDelta = abs(vUv.x - uCutLine);
    float cutLaser = smoothstep(0.025, 0.0, cutDelta);

    vec3 baseColor = mix(obsidian, heritageWine, 0.35 + 0.25 * sin(uTime * 0.6 + vUv.y * 3.14159));
    vec3 accentLayer = uAccent * (fresnel * 1.15 + grid + pointerGlow + cutLaser * 1.8 + abs(uVelocity) * 0.35);

    vec3 finalColor = baseColor + accentLayer;
    float alpha = clamp(0.82 + fresnel * 0.18 + cutLaser, 0.0, 1.0);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;
