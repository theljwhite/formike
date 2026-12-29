"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SKY_CONFIG, SKY_MOOD_PRESETS } from "@/config/environment";
import type { SkyMood } from "@/types";

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDirection;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uZenithColor;
  uniform vec3 uMidSkyColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uNadirColor;
  uniform vec3 uSunGlowColor;
  uniform vec3 uSunDirection;
  uniform float uSunHaloStrength;
  uniform float uSunCoreStrength;

  varying vec3 vWorldDirection;

  // Subtle screen-space hash dithering prevents visible 8-bit gradient banding.
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec3 dir = normalize(vWorldDirection);
    float y = dir.y;

    // Upper hemisphere: luminous horizon -> serene mid-sky -> rich azure zenith.
    float upperT = clamp(y, 0.0, 1.0);
    vec3 upperSky = mix(uHorizonColor, uMidSkyColor, smoothstep(0.0, 0.28, upperT));
    upperSky = mix(upperSky, uZenithColor, smoothstep(0.24, 0.88, upperT));

    // Lower hemisphere stays bright, soft, and airy for 360° cloud orbiting.
    float lowerT = clamp(-y, 0.0, 1.0);
    vec3 lowerSky = mix(uHorizonColor, uNadirColor, smoothstep(0.0, 0.55, lowerT));

    vec3 color = y >= 0.0 ? upperSky : lowerSky;

    // Soft atmospheric horizon haze band.
    float horizonGlow = exp(-abs(y) * 9.0) * 0.1;
    color = mix(color, uHorizonColor, horizonGlow);

    // Gentle sunlit scattering halo aligned with the key directional light.
    float sunDot = max(dot(dir, normalize(uSunDirection)), 0.0);
    float wideHalo = pow(sunDot, 6.0) * uSunHaloStrength;
    float tightCore = pow(sunDot, 96.0) * uSunCoreStrength;
    color += uSunGlowColor * (wideHalo + tightCore);

    color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface SkyDomeProps {
  skyMood?: SkyMood;
}

/**
 * Seamless 360° atmospheric sky dome with a serene gradient above and below
 * the horizon, soft solar scattering halo, smooth mood transitions, and
 * gradient dithering.
 */
export function SkyDome({ skyMood = "daylight" }: SkyDomeProps) {
  const meshRef = useRef<THREE.Mesh<
    THREE.SphereGeometry,
    THREE.ShaderMaterial
  > | null>(null);

  const material = useMemo(() => {
    const initial = SKY_MOOD_PRESETS.daylight.sky;
    const sunDir = new THREE.Vector3(...initial.sunDirection).normalize();

    return new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uZenithColor: { value: new THREE.Color(initial.zenith) },
        uMidSkyColor: { value: new THREE.Color(initial.midSky) },
        uHorizonColor: { value: new THREE.Color(initial.horizon) },
        uNadirColor: { value: new THREE.Color(initial.nadir) },
        uSunGlowColor: { value: new THREE.Color(initial.sunGlow) },
        uSunDirection: { value: sunDir },
        uSunHaloStrength: { value: initial.sunHaloStrength },
        uSunCoreStrength: { value: initial.sunCoreStrength },
      },
    });
  }, []);

  const targets = useMemo(() => {
    const preset = SKY_MOOD_PRESETS[skyMood].sky;
    return {
      zenith: new THREE.Color(preset.zenith),
      midSky: new THREE.Color(preset.midSky),
      horizon: new THREE.Color(preset.horizon),
      nadir: new THREE.Color(preset.nadir),
      sunGlow: new THREE.Color(preset.sunGlow),
      sunDirection: new THREE.Vector3(...preset.sunDirection).normalize(),
      sunHaloStrength: preset.sunHaloStrength,
      sunCoreStrength: preset.sunCoreStrength,
    };
  }, [skyMood]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const safeDelta = Math.min(delta, 0.1);
    const alpha = 1 - Math.exp(-safeDelta * 2.6);
    const uniforms = mesh.material.uniforms;

    uniforms.uZenithColor.value.lerp(targets.zenith, alpha);
    uniforms.uMidSkyColor.value.lerp(targets.midSky, alpha);
    uniforms.uHorizonColor.value.lerp(targets.horizon, alpha);
    uniforms.uNadirColor.value.lerp(targets.nadir, alpha);
    uniforms.uSunGlowColor.value.lerp(targets.sunGlow, alpha);
    uniforms.uSunDirection.value.lerp(targets.sunDirection, alpha).normalize();
    uniforms.uSunHaloStrength.value = THREE.MathUtils.lerp(
      uniforms.uSunHaloStrength.value,
      targets.sunHaloStrength,
      alpha,
    );
    uniforms.uSunCoreStrength.value = THREE.MathUtils.lerp(
      uniforms.uSunCoreStrength.value,
      targets.sunCoreStrength,
      alpha,
    );
  });

  return (
    <mesh
      ref={meshRef}
      name="sky-dome"
      material={material}
      renderOrder={-10}
      frustumCulled={false}
    >
      <sphereGeometry args={[SKY_CONFIG.radius, 48, 32]} />
    </mesh>
  );
}
