"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { SKY_CONFIG } from "@/config/environment";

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
    float wideHalo = pow(sunDot, 6.0) * 0.12;
    float tightCore = pow(sunDot, 96.0) * 0.28;
    color += uSunGlowColor * (wideHalo + tightCore);

    color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Seamless 360° atmospheric sky dome with a serene gradient above and below
 * the horizon, soft solar scattering halo, and gradient dithering.
 */
export function SkyDome() {
  const material = useMemo(() => {
    const sunDir = new THREE.Vector3(...SKY_CONFIG.sunDirection).normalize();

    return new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uZenithColor: { value: new THREE.Color(SKY_CONFIG.colors.zenith) },
        uMidSkyColor: { value: new THREE.Color(SKY_CONFIG.colors.midSky) },
        uHorizonColor: { value: new THREE.Color(SKY_CONFIG.colors.horizon) },
        uNadirColor: { value: new THREE.Color(SKY_CONFIG.colors.nadir) },
        uSunGlowColor: { value: new THREE.Color(SKY_CONFIG.colors.sunGlow) },
        uSunDirection: { value: sunDir },
      },
    });
  }, []);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <mesh
      name="sky-dome"
      material={material}
      renderOrder={-10}
      frustumCulled={false}
    >
      <sphereGeometry args={[SKY_CONFIG.radius, 48, 32]} />
    </mesh>
  );
}
