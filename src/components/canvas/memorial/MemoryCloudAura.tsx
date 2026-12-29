"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SKY_MOOD_PRESETS } from "@/config/environment";
import { VIEWPORT_BREAKPOINTS } from "@/config/scene";
import type { DeviceTier, SkyMood } from "@/types";

const BACKGLOW_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BACKGLOW_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uInnerColor;
  uniform vec3 uOuterColor;

  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - 0.5;
    float d = length(centered) * 2.0;

    float glow = pow(max(0.0, 1.0 - smoothstep(0.0, 1.0, d)), 2.2);

    float angle = atan(centered.y, centered.x);
    float rayA = 0.5 + 0.5 * sin(angle * 7.0 + uTime * 0.12);
    float rayB = 0.5 + 0.5 * sin(angle * 11.0 - uTime * 0.08);
    float rayMask = smoothstep(0.12, 0.45, d) * (1.0 - smoothstep(0.45, 1.0, d));
    float rays = mix(rayA, rayB, 0.45) * rayMask * 0.28;

    float breath = 0.88 + 0.12 * sin(uTime * 0.65);
    float alpha = (glow * 0.28 + rays * 0.18) * breath * uIntensity;

    if (alpha < 0.003) {
      discard;
    }

    vec3 color = mix(uInnerColor, uOuterColor, smoothstep(0.05, 0.85, d));
    gl_FragColor = vec4(color, alpha);
  }
`;

const HALO_SPARKLES_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute float aSpeed;
  attribute float aOpacity;
  attribute vec3 aNoise;

  varying float vOpacity;

  void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    float phaseBase = position.x + position.y * 0.73 + position.z * 0.41;
    modelPosition.y += sin(uTime * aSpeed + phaseBase * aNoise.x * 8.0) * 0.24;
    modelPosition.z += cos(uTime * aSpeed + phaseBase * aNoise.y * 8.0) * 0.24;
    modelPosition.x += cos(uTime * aSpeed + phaseBase * aNoise.z * 8.0) * 0.24;

    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = aSize * 25.0 * uPixelRatio * (1.0 / -viewPosition.z);
    vOpacity = aOpacity;
  }
`;

const HALO_SPARKLES_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;

  varying float vOpacity;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d >= 0.5) {
      discard;
    }

    float edgeMask = 1.0 - smoothstep(0.32, 0.5, d);
    float core = exp(-d * d * 28.0);
    float halo = pow(max(0.0, 1.0 - d * 2.0), 2.4) * 0.65;
    float strength = clamp(core + halo, 0.0, 1.0) * edgeMask;

    gl_FragColor = vec4(uColor, strength * vOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const ORB_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const ORB_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uCoreColor;
  uniform vec3 uHaloColor;
  uniform float uOpacity;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float facing = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float core = pow(facing, 5.5);
    float halo = pow(facing, 2.2) * 0.55;
    float alpha = clamp(core + halo, 0.0, 1.0) * uOpacity;

    if (alpha < 0.004) {
      discard;
    }

    vec3 color = mix(uHaloColor, uCoreColor, smoothstep(0.2, 0.85, core));
    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const WARM_SPARKLE_COUNTS: Record<DeviceTier, number> = {
  mobile: 38,
  tablet: 60,
  desktop: 85,
};

const CRISP_SPARKLE_COUNTS: Record<DeviceTier, number> = {
  mobile: 24,
  tablet: 38,
  desktop: 55,
};

interface OrbMoteDescriptor {
  key: string;
  angle: number;
  radius: number;
  yOffset: number;
  zOffset: number;
  baseScale: number;
  orbitSpeed: number;
  bobSpeed: number;
  phase: number;
  variant: "gold" | "pearl";
}

export function getDeviceTier(pixelWidth: number): DeviceTier {
  if (pixelWidth <= VIEWPORT_BREAKPOINTS.mobileMaxWidth) {
    return "mobile";
  }
  if (pixelWidth <= VIEWPORT_BREAKPOINTS.tabletMaxWidth) {
    return "tablet";
  }
  return "desktop";
}

/** Deterministic mulberry32 PRNG to keep render/memo output pure. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createParticleSizes(
  count: number,
  min: number,
  max: number,
  seed: number,
): Float32Array {
  const rand = createSeededRandom(seed);
  const sizes = new Float32Array(count);
  const range = max - min;
  for (let i = 0; i < count; i += 1) {
    sizes[i] = min + rand() * range;
  }
  return sizes;
}

interface HaloSparklesProps {
  count: number;
  radius: number;
  radialSpread: number;
  depthSpread: number;
  minSize: number;
  maxSize: number;
  speed: number;
  opacity: number;
  color: string;
  seed: number;
  renderOrder?: number;
}

/**
 * Sparkle particles distributed strictly along a circular halo band so they
 * mirror the surrounding torus ring paths without drifting into the center.
 */
function HaloSparkles({
  count,
  radius,
  radialSpread,
  depthSpread,
  minSize,
  maxSize,
  speed,
  opacity,
  color,
  seed,
  renderOrder = 1,
}: HaloSparklesProps) {
  const dpr = useThree((state) => state.viewport.dpr);
  const pointsRef = useRef<THREE.Points<
    THREE.BufferGeometry,
    THREE.ShaderMaterial
  > | null>(null);

  const { positions, sizes, speeds, opacities, noises } = useMemo(() => {
    const rand = createSeededRandom(seed);
    const posArr = new Float32Array(count * 3);
    const sizeArr = new Float32Array(count);
    const speedArr = new Float32Array(count);
    const opacityArr = new Float32Array(count);
    const noiseArr = new Float32Array(count * 3);
    const step = (Math.PI * 2) / Math.max(count, 1);

    for (let i = 0; i < count; i += 1) {
      const angle = i * step + (rand() - 0.5) * step * 0.9;
      const r = radius + (rand() - 0.5) * 2 * radialSpread;
      const z = (rand() - 0.5) * 2 * depthSpread;

      posArr[i * 3] = Math.cos(angle) * r;
      posArr[i * 3 + 1] = Math.sin(angle) * r;
      posArr[i * 3 + 2] = z;

      sizeArr[i] = minSize + rand() * (maxSize - minSize);
      speedArr[i] = speed * (0.75 + rand() * 0.5);
      opacityArr[i] = opacity * (0.7 + rand() * 0.3);

      noiseArr[i * 3] = 0.6 + rand() * 0.8;
      noiseArr[i * 3 + 1] = 0.6 + rand() * 0.8;
      noiseArr[i * 3 + 2] = 0.6 + rand() * 0.8;
    }

    return {
      positions: posArr,
      sizes: sizeArr,
      speeds: speedArr,
      opacities: opacityArr,
      noises: noiseArr,
    };
  }, [
    count,
    depthSpread,
    maxSize,
    minSize,
    opacity,
    radialSpread,
    radius,
    seed,
    speed,
  ]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: HALO_SPARKLES_VERTEX_SHADER,
      fragmentShader: HALO_SPARKLES_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uColor: { value: new THREE.Color(color) },
      },
    });
  }, [color]);

  useEffect(() => {
    return () => {
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  useFrame(({ clock }) => {
    if (pointsRef.current) {
      const uniforms = pointsRef.current.material.uniforms;
      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uPixelRatio.value = dpr;
    }
  });

  return (
    <points
      key={`halo-sparkles-${count}-${radius}`}
      ref={pointsRef}
      material={shaderMaterial}
      renderOrder={renderOrder}
      frustumCulled={false}
    >
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
        <bufferAttribute attach="attributes-aOpacity" args={[opacities, 1]} />
        <bufferAttribute attach="attributes-aNoise" args={[noises, 3]} />
      </bufferGeometry>
    </points>
  );
}

export interface CloudBackglowProps {
  /** Base world size of the parent memory cloud. */
  size: number;
  /** Active sky mood driving the glow tint and intensity. */
  skyMood?: SkyMood;
}

/**
 * Soft sunlit radial aura with slowly rotating harmonic rays positioned
 * directly behind the billboarded memory cloud.
 */
export function CloudBackglow({
  size,
  skyMood = "daylight",
}: CloudBackglowProps) {
  const meshRef = useRef<THREE.Mesh<
    THREE.PlaneGeometry,
    THREE.ShaderMaterial
  > | null>(null);

  const shaderMaterial = useMemo(() => {
    const initial = SKY_MOOD_PRESETS.daylight.backglow;
    return new THREE.ShaderMaterial({
      vertexShader: BACKGLOW_VERTEX_SHADER,
      fragmentShader: BACKGLOW_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: initial.intensity },
        uInnerColor: { value: new THREE.Color(initial.innerColor) },
        uOuterColor: { value: new THREE.Color(initial.outerColor) },
      },
    });
  }, []);

  const targets = useMemo(() => {
    const preset = SKY_MOOD_PRESETS[skyMood].backglow;
    return {
      innerColor: new THREE.Color(preset.innerColor),
      outerColor: new THREE.Color(preset.outerColor),
      intensity: preset.intensity,
    };
  }, [skyMood]);

  useEffect(() => {
    return () => {
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  useFrame(({ clock }, delta) => {
    if (meshRef.current) {
      const safeDelta = Math.min(delta, 0.1);
      const alpha = 1 - Math.exp(-safeDelta * 2.6);
      const uniforms = meshRef.current.material.uniforms;

      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uInnerColor.value.lerp(targets.innerColor, alpha);
      uniforms.uOuterColor.value.lerp(targets.outerColor, alpha);
      uniforms.uIntensity.value = THREE.MathUtils.lerp(
        uniforms.uIntensity.value,
        targets.intensity,
        alpha,
      );
    }
  });

  const planeSize = size * 2.05;

  return (
    <mesh
      ref={meshRef}
      name="memory-cloud-backglow"
      position={[0, 0, -1.35]}
      material={shaderMaterial}
      renderOrder={0}
    >
      <planeGeometry args={[planeSize, planeSize]} />
    </mesh>
  );
}

export interface MemoryCloudAuraProps {
  /** Base world size of the parent memory cloud. */
  size: number;
}

/**
 * 3D parallax atmosphere surrounding a `MemoryCloud`: two delicate tilted
 * halo rings paired with golden and starlight perimeter sparkles that orbit
 * cleanly around the outside of the portrait, plus smooth orbiting light orbs.
 */
export function MemoryCloudAura({ size }: MemoryCloudAuraProps) {
  const width = useThree((state) => state.size.width);
  const tier = getDeviceTier(width);

  const innerHaloGroupRef = useRef<THREE.Group | null>(null);
  const outerHaloGroupRef = useRef<THREE.Group | null>(null);
  const motesGroupRef = useRef<THREE.Group | null>(null);

  const warmCount = WARM_SPARKLE_COUNTS[tier];
  const crispCount = CRISP_SPARKLE_COUNTS[tier];

  const { goldOrbMaterial, pearlOrbMaterial } = useMemo(() => {
    const gold = new THREE.ShaderMaterial({
      vertexShader: ORB_VERTEX_SHADER,
      fragmentShader: ORB_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uCoreColor: { value: new THREE.Color("#fffdf2") },
        uHaloColor: { value: new THREE.Color("#ffd680") },
        uOpacity: { value: 0.92 },
      },
    });
    const pearl = new THREE.ShaderMaterial({
      vertexShader: ORB_VERTEX_SHADER,
      fragmentShader: ORB_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uCoreColor: { value: new THREE.Color("#ffffff") },
        uHaloColor: { value: new THREE.Color("#d9ecff") },
        uOpacity: { value: 0.88 },
      },
    });
    return { goldOrbMaterial: gold, pearlOrbMaterial: pearl };
  }, []);

  useEffect(() => {
    return () => {
      goldOrbMaterial.dispose();
      pearlOrbMaterial.dispose();
    };
  }, [goldOrbMaterial, pearlOrbMaterial]);

  const motes = useMemo<OrbMoteDescriptor[]>(() => {
    const rand = createSeededRandom(409);
    const count = 8;
    const items: OrbMoteDescriptor[] = [];

    for (let i = 0; i < count; i += 1) {
      const baseAngle = (i / count) * Math.PI * 2;
      items.push({
        key: `light-orb-${i}`,
        angle: baseAngle + (rand() - 0.5) * 0.36,
        radius: size * (0.68 + rand() * 0.2),
        yOffset: (rand() - 0.5) * size * 0.72,
        zOffset: (rand() - 0.5) * size * 0.48,
        baseScale: 0.42 + rand() * 0.22,
        orbitSpeed: 0.06 + rand() * 0.05,
        bobSpeed: 0.6 + rand() * 0.5,
        phase: rand() * Math.PI * 2,
        variant: i % 2 === 0 ? "gold" : "pearl",
      });
    }

    return items;
  }, [size]);

  useFrame(({ clock }, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const t = clock.getElapsedTime();

    if (innerHaloGroupRef.current) {
      innerHaloGroupRef.current.rotation.z += safeDelta * 0.04;
      innerHaloGroupRef.current.rotation.x = 0.24 + Math.sin(t * 0.22) * 0.05;
      innerHaloGroupRef.current.rotation.y = 0.18 + Math.cos(t * 0.18) * 0.05;
    }

    if (outerHaloGroupRef.current) {
      outerHaloGroupRef.current.rotation.z -= safeDelta * 0.028;
      outerHaloGroupRef.current.rotation.x = -0.22 + Math.cos(t * 0.19) * 0.045;
      outerHaloGroupRef.current.rotation.y = -0.28 + Math.sin(t * 0.15) * 0.055;
    }

    if (motesGroupRef.current) {
      const children = motesGroupRef.current.children;
      for (let i = 0; i < motes.length; i += 1) {
        const moteObj = children[i];
        const desc = motes[i];
        if (!moteObj) continue;

        const currentAngle = desc.angle + t * desc.orbitSpeed;
        moteObj.position.set(
          Math.cos(currentAngle) * desc.radius,
          desc.yOffset + Math.sin(t * desc.bobSpeed + desc.phase) * 0.35,
          Math.sin(currentAngle) * desc.zOffset * 1.4,
        );

        const twinkle =
          desc.baseScale *
          (0.82 + 0.22 * Math.sin(t * (desc.bobSpeed * 1.8) + desc.phase));
        moteObj.scale.setScalar(twinkle);
      }
    }
  });

  return (
    <group name="memory-cloud-aura">
      {/* Inner halo ring paired with warm golden perimeter sparkles */}
      <group
        ref={innerHaloGroupRef}
        name="memory-cloud-halo-inner-group"
        rotation={[0.24, 0.18, 0.1]}
      >
        <mesh name="memory-cloud-halo-inner" renderOrder={1}>
          <torusGeometry args={[size * 0.72, size * 0.0028, 12, 96]} />
          <meshBasicMaterial
            color="#ffe2a8"
            transparent
            opacity={0.34}
            depthWrite={false}
          />
        </mesh>
        <HaloSparkles
          count={warmCount}
          radius={size * 0.71}
          radialSpread={size * 0.09}
          depthSpread={size * 0.08}
          minSize={6}
          maxSize={15}
          speed={0.32}
          opacity={0.9}
          color="#ffd984"
          seed={701}
          renderOrder={1}
        />
      </group>

      {/* Outer halo ring paired with crisp starlight perimeter sparkles */}
      <group
        ref={outerHaloGroupRef}
        name="memory-cloud-halo-outer-group"
        rotation={[-0.22, -0.28, -0.14]}
      >
        <mesh name="memory-cloud-halo-outer" renderOrder={1}>
          <torusGeometry args={[size * 0.81, size * 0.0022, 12, 96]} />
          <meshBasicMaterial
            color="#f4f8ff"
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
        <HaloSparkles
          count={crispCount}
          radius={size * 0.81}
          radialSpread={size * 0.11}
          depthSpread={size * 0.1}
          minSize={4.5}
          maxSize={11}
          speed={0.44}
          opacity={0.95}
          color="#fffdf5"
          seed={907}
          renderOrder={1}
        />
      </group>

      {/* Orbiting smooth volumetric 3D light orbs */}
      <group ref={motesGroupRef} name="memory-cloud-light-orbs">
        {motes.map((mote) => (
          <mesh
            key={mote.key}
            position={[
              Math.cos(mote.angle) * mote.radius,
              mote.yOffset,
              Math.sin(mote.angle) * mote.zOffset * 1.4,
            ]}
            scale={mote.baseScale}
            renderOrder={1}
            material={
              mote.variant === "gold" ? goldOrbMaterial : pearlOrbMaterial
            }
          >
            <sphereGeometry args={[1, 24, 24]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
