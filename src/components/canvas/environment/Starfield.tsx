"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SKY_MOOD_PRESETS } from "@/config/environment";
import type { DeviceTier, SkyMood } from "@/types";
import { createSeededRandom, getDeviceTier } from "../memorial";

const STARFIELD_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (220.0 / max(-mvPosition.z, 1.0));
    vColor = aColor;
    vTwinkle = 0.68 + 0.32 * sin(uTime * aSpeed + aPhase);
  }
`;

const STARFIELD_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d >= 0.5) {
      discard;
    }

    float edgeMask = 1.0 - smoothstep(0.3, 0.5, d);
    float core = exp(-d * d * 26.0);
    float halo = pow(max(0.0, 1.0 - d * 2.0), 2.6) * 0.45;
    float alpha = clamp(core + halo, 0.0, 1.0) * edgeMask * vTwinkle * uOpacity;

    if (alpha < 0.004) {
      discard;
    }

    gl_FragColor = vec4(vColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const STAR_COUNTS: Record<DeviceTier, number> = {
  mobile: 450,
  tablet: 850,
  desktop: 1400,
};

const STAR_PALETTE = ["#ffffff", "#fff4d9", "#d9e9ff", "#ffe6cc"] as const;

interface StarfieldProps {
  skyMood?: SkyMood;
}

/**
 * Celestial shell of softly twinkling, circularly attenuated stars that
 * fades seamlessly in during Golden Hour and Starry Twilight.
 */
export function Starfield({ skyMood = "daylight" }: StarfieldProps) {
  const width = useThree((state) => state.size.width);
  const dpr = useThree((state) => state.viewport.dpr);
  const tier = getDeviceTier(width);
  const count = STAR_COUNTS[tier];

  const pointsRef = useRef<THREE.Points<
    THREE.BufferGeometry,
    THREE.ShaderMaterial
  > | null>(null);

  const { positions, sizes, speeds, phases, colors } = useMemo(() => {
    const rand = createSeededRandom(2026);
    const posArr = new Float32Array(count * 3);
    const sizeArr = new Float32Array(count);
    const speedArr = new Float32Array(count);
    const phaseArr = new Float32Array(count);
    const colorArr = new Float32Array(count * 3);
    const tempColor = new THREE.Color();

    for (let i = 0; i < count; i += 1) {
      // Favor upper hemisphere while keeping a light dusting below the horizon.
      const theta = rand() * Math.PI * 2;
      const inUpper = rand() < 0.78;
      const y = inUpper
        ? -0.15 + Math.pow(rand(), 0.72) * 1.15
        : -0.98 + rand() * 0.83;
      const clampedY = Math.max(-1, Math.min(1, y));
      const ringRadius = Math.sqrt(Math.max(0, 1 - clampedY * clampedY));
      const radius = 185 + rand() * 50;

      posArr[i * 3] = Math.cos(theta) * ringRadius * radius;
      posArr[i * 3 + 1] = clampedY * radius;
      posArr[i * 3 + 2] = Math.sin(theta) * ringRadius * radius;

      sizeArr[i] = 1.6 + Math.pow(rand(), 1.8) * 3.0;
      speedArr[i] = 0.65 + rand() * 1.35;
      phaseArr[i] = rand() * Math.PI * 2;

      const paletteColor = STAR_PALETTE[i % STAR_PALETTE.length];
      tempColor.set(paletteColor);
      colorArr[i * 3] = tempColor.r;
      colorArr[i * 3 + 1] = tempColor.g;
      colorArr[i * 3 + 2] = tempColor.b;
    }

    return {
      positions: posArr,
      sizes: sizeArr,
      speeds: speedArr,
      phases: phaseArr,
      colors: colorArr,
    };
  }, [count]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: STARFIELD_VERTEX_SHADER,
      fragmentShader: STARFIELD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uOpacity: { value: SKY_MOOD_PRESETS.daylight.starOpacity },
      },
    });
  }, []);

  useEffect(() => {
    return () => {
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  const targetOpacity = SKY_MOOD_PRESETS[skyMood].starOpacity;

  useFrame(({ clock }, delta) => {
    const points = pointsRef.current;
    if (!points) return;

    const safeDelta = Math.min(delta, 0.1);
    const alpha = 1 - Math.exp(-safeDelta * 2.6);
    const uniforms = points.material.uniforms;

    uniforms.uOpacity.value = THREE.MathUtils.lerp(
      uniforms.uOpacity.value,
      targetOpacity,
      alpha,
    );
    uniforms.uTime.value = clock.getElapsedTime();
    uniforms.uPixelRatio.value = dpr;

    points.rotation.y += safeDelta * 0.004;
    points.visible = uniforms.uOpacity.value > 0.005;
  });

  return (
    <points
      key={`starfield-${count}`}
      ref={pointsRef}
      name="starfield"
      material={shaderMaterial}
      renderOrder={-9}
      frustumCulled={false}
      visible={false}
    >
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
      </bufferGeometry>
    </points>
  );
}
