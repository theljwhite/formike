"use client";

import { useEffect, useMemo, useRef } from "react";
import { Billboard, Cloud, Clouds, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CLOUD_CONFIG,
  MEMORIAL_ZONES,
  SKY_MOOD_PRESETS,
} from "@/config/environment";
import type { MemorialZoneId, SkyMood } from "@/types";
import { ResponsiveRig } from "../ResponsiveRig";
import { CurvedArcText } from "./CurvedArcText";
import { CloudBackglow, MemoryCloudAura } from "./MemoryCloudAura";

const MEMORY_CLOUD_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MEMORY_CLOUD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uPhotoMap;
  uniform sampler2D uCloudMask;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPlaneAspect;
  uniform float uImageAspect;
  uniform vec2 uFocusOffset;
  uniform vec3 uVaporColor;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  // Cover-fit the photo into the cloud silhouette without stretching any aspect ratio.
  vec2 coverUv(vec2 uv, float planeAspect, float imageAspect, vec2 focus) {
    vec2 scaled = uv - 0.5;
    if (imageAspect > planeAspect) {
      scaled.x *= planeAspect / imageAspect;
    } else {
      scaled.y *= imageAspect / planeAspect;
    }
    return clamp(scaled + focus, 0.002, 0.998);
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered * vec2(1.0, 1.02));

    // Slowly drifting multi-octave noise warps the cloud silhouette organically.
    float driftA = fbm(vUv * 4.2 + vec2(uTime * 0.035, -uTime * 0.02));
    float driftB = fbm(vUv * 8.5 + vec2(-uTime * 0.025, uTime * 0.03));
    vec2 maskWarp = vec2(driftA - 0.5, driftB - 0.5) * 0.1;

    float maskAlpha = texture2D(uCloudMask, clamp(vUv + maskWarp, 0.0, 1.0)).a;

    // Gentle billowing edge erosion keeps the portrait centered and crisp while
    // turning the outer boundary into living wispy cotton puffs.
    float edgeNoise = mix(driftA, driftB, 0.45);
    float radialCore = 1.0 - smoothstep(0.18, 0.46, dist - (edgeNoise - 0.5) * 0.11);
    float radialFade = 1.0 - smoothstep(0.24, 0.49, dist + (0.5 - edgeNoise) * 0.1);

    float combinedAlpha = clamp(max(radialCore * 0.98, maskAlpha * 1.15) * radialFade, 0.0, 1.0);
    // Guarantee zero hard clipping on the quad border.
    float borderGuard = 1.0 - smoothstep(0.43, 0.5, max(abs(centered.x), abs(centered.y)));
    float finalAlpha = pow(combinedAlpha, 1.05) * borderGuard * uOpacity;

    if (finalAlpha < 0.005) {
      discard;
    }

    // Subtle organic softening of the photo UV at the very outer wisps only.
    vec2 photoUv = coverUv(vUv, uPlaneAspect, uImageAspect, uFocusOffset);
    vec3 photoColor = texture2D(uPhotoMap, photoUv).rgb;

    // Gently blend outer edges into luminous cloud vapor while leaving the center clear.
    float mistBlend = smoothstep(0.22, 0.46, dist + (0.5 - edgeNoise) * 0.08);
    // Slight feather lifts blown-out bright pixels cleanly into the surrounding white cloud.
    float luma = dot(photoColor, vec3(0.299, 0.587, 0.114));
    float highlightVapor = smoothstep(0.82, 0.99, luma) * smoothstep(0.14, 0.34, dist) * 0.45;
    vec3 color = mix(photoColor, uVaporColor, clamp(mistBlend * 0.82 + highlightVapor, 0.0, 0.92));

    gl_FragColor = vec4(color, finalAlpha);
  }
`;

export interface MemoryCloudProps {
  /** Public path or URL for the photograph rendered inside the cloud. */
  imageUrl: string;
  /** Optional custom cloud-alpha mask texture URL. */
  cloudMaskUrl?: string;
  /** Spatial memorial zone anchor where the cloud sits by default. */
  zoneId?: MemorialZoneId;
  /** Optional explicit world position overriding the zone anchor. */
  position?: readonly [number, number, number];
  /** Base world size of the cloud portrait plane. */
  size?: number;
  /** Normalized image UV focus point (0..1, bottom-left origin) kept centered. */
  focusOffset?: readonly [number, number];
  /** Overall opacity of the memory cloud. */
  opacity?: number;
  /** Gentle float animation speed multiplier. */
  floatSpeed?: number;
  /** Optional text arched above the cloud memory. */
  topText?: string;
  /** Optional text curved underneath the cloud memory. */
  bottomText?: string;
  /** Optional custom font URL (e.g. a `.ttf`/`.woff` placed in `public/fonts/`). */
  textFont?: string;
  /** Color of the arched cloud text. */
  textColor?: string;
  /** Soft halo color behind the arched cloud text. */
  textOutlineColor?: string;
  /** Toggle layered sparkles, sunlit backglow, halo rings, and crystal motes. */
  showAura?: boolean;
  /** Active sky mood adjusting the cloud vapor and backglow tint. */
  skyMood?: SkyMood;
}

const PLANE_ASPECT = 1.08;

/**
 * Renders a photograph as a soft, living cloud memory framed by billowing
 * Drei `<Clouds>` puffs and optional circular arc lettering. Built to be
 * reusable across future user-uploaded photos in any memorial zone.
 */
export function MemoryCloud({
  imageUrl,
  cloudMaskUrl = CLOUD_CONFIG.textureUrl,
  zoneId = "sanctuary",
  position,
  size = 13.5,
  focusOffset = [0.51, 0.56],
  opacity = 0.96,
  floatSpeed = 0.38,
  topText,
  bottomText,
  textFont = "/fonts/Cloudlike.ttf",
  // textColor = "#ffffff",
  // textOutlineColor = "#5b8ec4",
  textColor = "#ffffff",
  textOutlineColor = "#002C5B",
  showAura = true,
  skyMood = "daylight",
}: MemoryCloudProps) {
  const floatGroupRef = useRef<THREE.Group | null>(null);
  const cloudsGroupRef = useRef<THREE.Group | null>(null);
  const cloudMaterialRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const [photoTexture, cloudMaskTexture] = useTexture([imageUrl, cloudMaskUrl]);

  const zone = MEMORIAL_ZONES[zoneId];
  const worldPosition = position ?? zone.center;

  const imageAspect = useMemo(() => {
    const img = photoTexture.image as
      | {
          naturalWidth?: number;
          naturalHeight?: number;
          width?: number;
          height?: number;
        }
      | undefined;
    const width = img?.naturalWidth ?? img?.width ?? 1;
    const height = img?.naturalHeight ?? img?.height ?? 1;
    return width / Math.max(height, 1);
  }, [photoTexture]);

  const focusX = focusOffset[0];
  const focusY = focusOffset[1];
  const meshRef = useRef<THREE.Mesh<
    THREE.PlaneGeometry,
    THREE.ShaderMaterial
  > | null>(null);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: MEMORY_CLOUD_VERTEX_SHADER,
      fragmentShader: MEMORY_CLOUD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPhotoMap: { value: photoTexture },
        uCloudMask: { value: cloudMaskTexture },
        uTime: { value: 0 },
        uOpacity: { value: opacity },
        uPlaneAspect: { value: PLANE_ASPECT },
        uImageAspect: { value: imageAspect },
        uFocusOffset: { value: new THREE.Vector2(focusX, focusY) },
        uVaporColor: { value: new THREE.Vector3(0.99, 0.98, 0.97) },
      },
    });
  }, [cloudMaskTexture, focusX, focusY, imageAspect, opacity, photoTexture]);

  const targets = useMemo(() => {
    const preset = SKY_MOOD_PRESETS[skyMood];
    return {
      cloudTint: new THREE.Color(preset.memoryCloudTint),
      vaporSrgb: new THREE.Vector3(...preset.memoryCloudVaporSrgb),
    };
  }, [skyMood]);

  useEffect(() => {
    return () => {
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const safeDelta = Math.min(delta, 0.1);
    const alpha = 1 - Math.exp(-safeDelta * 2.6);

    if (meshRef.current) {
      meshRef.current.material.uniforms.uTime.value = t;
      meshRef.current.material.uniforms.uVaporColor.value.lerp(
        targets.vaporSrgb,
        alpha,
      );
    }

    if (!cloudMaterialRef.current && cloudsGroupRef.current) {
      cloudsGroupRef.current.traverse((obj) => {
        if (
          !cloudMaterialRef.current &&
          obj instanceof THREE.InstancedMesh &&
          obj.material instanceof THREE.MeshBasicMaterial
        ) {
          cloudMaterialRef.current = obj.material;
        }
      });
    }

    if (cloudMaterialRef.current) {
      cloudMaterialRef.current.color.lerp(targets.cloudTint, alpha);
    }

    if (floatGroupRef.current) {
      floatGroupRef.current.position.y = Math.sin(t * floatSpeed) * 0.32;
      floatGroupRef.current.position.x = Math.cos(t * floatSpeed * 0.55) * 0.14;
    }
  });

  const planeWidth = size * PLANE_ASPECT;
  const planeHeight = size;
  const haloRadius = size * 0.44;

  return (
    <ResponsiveRig
      defaultPosition={worldPosition}
      referenceWidth={26}
      minScale={0.58}
      maxScale={1.12}
      scaleByTier={{ mobile: 0.92, tablet: 0.98, desktop: 1 }}
    >
      <group ref={floatGroupRef} name={`memory-cloud-${zoneId}`}>
        <Billboard follow lockX={false} lockY={false} lockZ={false}>
          {showAura ? <CloudBackglow size={size} skyMood={skyMood} /> : null}
          {/* Real 3D cloud puff wreath nestled softly behind & around the photo */}
          <Clouds
            ref={cloudsGroupRef}
            material={THREE.MeshBasicMaterial}
            texture={cloudMaskUrl}
            limit={48}
            frustumCulled={false}
          >
            <Cloud
              seed={301}
              position={[0, -0.3, -0.8]}
              bounds={[size * 0.6, size * 0.52, 1.2]}
              segments={18}
              volume={size * 0.68}
              smallestVolume={0.45}
              growth={2.2}
              speed={0.08}
              opacity={0.78}
              fade={8}
              color="#ffffff"
              concentrate="outside"
            />
            <Cloud
              seed={317}
              position={[0, -size * 0.14, -0.5]}
              bounds={[size * 0.56, size * 0.42, 0.8]}
              segments={12}
              volume={size * 0.5}
              smallestVolume={0.42}
              growth={2.0}
              speed={0.07}
              opacity={0.48}
              fade={8}
              color="#fff5ec"
              concentrate="outside"
            />
            {/* Delicate outer vapor puffs framing the feathered photo edge */}
            <Cloud
              seed={331}
              position={[0, 0, -0.35]}
              segments={10}
              volume={size * 0.32}
              smallestVolume={0.4}
              growth={1.8}
              speed={0.09}
              opacity={0.42}
              fade={8}
              color="#ffffff"
              bounds={[1, 1, 1]}
              distribute={(_, index) => {
                const angle = (index / 10) * Math.PI * 2 + 0.25;
                const jitter = index % 2 === 0 ? 1.05 : 0.92;
                return {
                  point: new THREE.Vector3(
                    Math.cos(angle) * haloRadius * jitter,
                    Math.sin(angle) * (haloRadius * 0.92) * jitter,
                    0,
                  ),
                  volume: size * 0.28,
                };
              }}
            />
          </Clouds>

          {/* Soft cloud-masked portrait plane */}
          <mesh
            ref={meshRef}
            name={`memory-cloud-portrait-${zoneId}`}
            material={shaderMaterial}
            renderOrder={2}
          >
            <planeGeometry args={[planeWidth, planeHeight]} />
          </mesh>

          {topText && (
            <CurvedArcText
              text={topText}
              radius={size * 0.54}
              placement="top"
              // fontSize={size * 0.08}
              fontSize={size * 0.12}
              font={textFont}
              color={textColor}
              outlineColor={textOutlineColor}
              letterSpacing={1.08}
            />
          )}

          {bottomText && (
            <CurvedArcText
              text={bottomText}
              radius={size * 0.56}
              placement="bottom"
              // fontSize={size * 0.076}
              fontSize={size * 0.115}
              font={textFont}
              color={textColor}
              outlineColor={textOutlineColor}
              letterSpacing={1.08}
            />
          )}
        </Billboard>

        {showAura ? <MemoryCloudAura size={size} /> : null}
      </group>
    </ResponsiveRig>
  );
}
