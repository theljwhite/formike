"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SKY_MOOD_PRESETS } from "@/config/environment";
import type { SkyMood } from "@/types";
import { getDeviceTier } from "./MemoryCloudAura";

const GOD_RAY_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const GOD_RAY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uShaftOpacity;
  uniform float uPulseSpeed;
  uniform float uPhase;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float edgeFade = pow(facing, 2.2);

    float topFade = pow(smoothstep(1.0, 0.32, vUv.y), 1.35);
    float bottomFade = smoothstep(0.0, 0.18, vUv.y);
    float verticalMask = topFade * bottomFade * (0.78 + 0.22 * smoothstep(0.05, 0.3, vUv.y));

    float tau = 6.2831853;
    float ribbonA = 0.5 + 0.5 * sin(vUv.x * tau * 3.0 + uTime * 0.22 + vUv.y * 5.5);
    float ribbonB = 0.5 + 0.5 * sin(vUv.x * tau * 5.0 - uTime * 0.16 - vUv.y * 4.0);
    float shimmer = 0.65 + 0.35 * mix(ribbonA, ribbonB, 0.45);

    float breath = 0.85 + 0.15 * sin(uTime * uPulseSpeed + uPhase);
    float alpha = edgeFade * verticalMask * shimmer * breath * uOpacity * uShaftOpacity;

    if (alpha < 0.002) {
      discard;
    }

    gl_FragColor = vec4(uColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface RayShaftDescriptor {
  id: string;
  position: readonly [number, number, number];
  topRadius: number;
  bottomRadius: number;
  height: number;
  rotZ: number;
  opacityScale: number;
  pulseSpeed: number;
  phase: number;
}

const RAY_SHAFTS: readonly RayShaftDescriptor[] = [
  {
    id: "hero-left",
    position: [-1.1, 46, -1.5],
    topRadius: 1.4,
    bottomRadius: 5.4,
    height: 136,
    rotZ: -0.018,
    opacityScale: 1.0,
    pulseSpeed: 0.42,
    phase: 0.2,
  },
  {
    id: "hero-right",
    position: [1.5, 46, -2.2],
    topRadius: 1.3,
    bottomRadius: 5.1,
    height: 136,
    rotZ: 0.022,
    opacityScale: 0.9,
    pulseSpeed: 0.36,
    phase: 1.7,
  },
  {
    id: "accent-left",
    position: [-3.9, 46, -0.8],
    topRadius: 0.75,
    bottomRadius: 3.0,
    height: 136,
    rotZ: -0.051,
    opacityScale: 0.85,
    pulseSpeed: 0.52,
    phase: 3.1,
  },
  {
    id: "accent-right",
    position: [4.25, 46, -1.0],
    topRadius: 0.85,
    bottomRadius: 3.3,
    height: 136,
    rotZ: 0.055,
    opacityScale: 0.8,
    pulseSpeed: 0.48,
    phase: 4.5,
  },
  {
    id: "veil-center",
    position: [0.1, 46, -4.2],
    topRadius: 2.6,
    bottomRadius: 8.6,
    height: 136,
    rotZ: 0.002,
    opacityScale: 0.65,
    pulseSpeed: 0.3,
    phase: 2.4,
  },
  {
    id: "wisp-outer-left",
    position: [-6.1, 46, -2.8],
    topRadius: 1.0,
    bottomRadius: 3.8,
    height: 136,
    rotZ: -0.082,
    opacityScale: 0.55,
    pulseSpeed: 0.45,
    phase: 5.3,
  },
] as const;

export interface GodRaysProps {
  /** World-space origin of the sunbeam fan. */
  position?: readonly [number, number, number];
  /** Uniform scale multiplier for the entire shaft fan. */
  scale?: number;
  /** Active sky mood adjusting beam color, angle, and opacity. */
  skyMood?: SkyMood;
}

/**
 * Volumetric-style sunlit/moonlit shafts angled gracefully behind the memory
 * cloud. Uses view-angle edge attenuation and seamless vertical/longitudinal
 * fades so beams blend naturally into the sky from every orbit angle.
 */
export function GodRays({
  position = [0, 0, 0],
  scale = 1,
  skyMood = "daylight",
}: GodRaysProps) {
  const width = useThree((state) => state.size.width);
  const tier = getDeviceTier(width);
  const groupRef = useRef<THREE.Group | null>(null);
  const shaftsGroupRef = useRef<THREE.Group | null>(null);

  const shafts = useMemo(
    () => (tier === "mobile" ? RAY_SHAFTS.slice(0, 4) : RAY_SHAFTS),
    [tier],
  );

  const materials = useMemo(() => {
    const initial = SKY_MOOD_PRESETS.daylight.godRays;
    return shafts.map(
      (shaft) =>
        new THREE.ShaderMaterial({
          vertexShader: GOD_RAY_VERTEX_SHADER,
          fragmentShader: GOD_RAY_FRAGMENT_SHADER,
          transparent: true,
          depthWrite: false,
          fog: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uTime: { value: 0 },
            uColor: { value: new THREE.Color(initial.color) },
            uOpacity: { value: initial.opacity },
            uShaftOpacity: { value: shaft.opacityScale },
            uPulseSpeed: { value: shaft.pulseSpeed },
            uPhase: { value: shaft.phase },
          },
        }),
    );
  }, [shafts]);

  useEffect(() => {
    return () => {
      for (const material of materials) {
        material.dispose();
      }
    };
  }, [materials]);

  const targets = useMemo(() => {
    const preset = SKY_MOOD_PRESETS[skyMood].godRays;
    return {
      color: new THREE.Color(preset.color),
      opacity: preset.opacity,
      tiltZ: preset.tiltZ,
      tiltX: preset.tiltX,
    };
  }, [skyMood]);

  useFrame(({ clock }, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const alpha = 1 - Math.exp(-safeDelta * 2.6);
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        targets.tiltZ + Math.sin(t * 0.14) * 0.025,
        alpha,
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targets.tiltX + Math.cos(t * 0.11) * 0.015,
        alpha,
      );
    }

    if (shaftsGroupRef.current) {
      const children = shaftsGroupRef.current.children;
      for (let i = 0; i < children.length; i += 1) {
        const child = children[i];
        if (
          child instanceof THREE.Mesh &&
          child.material instanceof THREE.ShaderMaterial
        ) {
          const uniforms = child.material.uniforms;
          uniforms.uTime.value = t;
          uniforms.uColor.value.lerp(targets.color, alpha);
          uniforms.uOpacity.value = THREE.MathUtils.lerp(
            uniforms.uOpacity.value,
            targets.opacity,
            alpha,
          );
        }
      }
    }
  });

  return (
    <group
      ref={groupRef}
      name="god-rays"
      position={[position[0], position[1], position[2]]}
      scale={scale}
      rotation={[
        SKY_MOOD_PRESETS.daylight.godRays.tiltX,
        0,
        SKY_MOOD_PRESETS.daylight.godRays.tiltZ,
      ]}
    >
      <group ref={shaftsGroupRef} name="god-rays-shafts">
        {shafts.map((shaft, index) => (
          <mesh
            key={shaft.id}
            name={`god-ray-${shaft.id}`}
            position={[shaft.position[0], shaft.position[1], shaft.position[2]]}
            rotation={[0, 0, shaft.rotZ]}
            material={materials[index]}
            renderOrder={0}
            frustumCulled={false}
          >
            <cylinderGeometry
              args={[
                shaft.topRadius,
                shaft.bottomRadius,
                shaft.height,
                24,
                1,
                true,
              ]}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
