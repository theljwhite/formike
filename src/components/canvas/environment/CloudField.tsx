"use client";

import { useMemo, useRef } from "react";
import { Cloud, Clouds } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  CLOUD_CONFIG,
  SKY_MOOD_PRESETS,
  type CloudBankDefinition,
} from "@/config/environment";
import { VIEWPORT_BREAKPOINTS } from "@/config/scene";
import type { DeviceTier, SkyMood } from "@/types";

function getDeviceTier(pixelWidth: number): DeviceTier {
  if (pixelWidth <= VIEWPORT_BREAKPOINTS.mobileMaxWidth) {
    return "mobile";
  }
  if (pixelWidth <= VIEWPORT_BREAKPOINTS.tabletMaxWidth) {
    return "tablet";
  }
  return "desktop";
}

function scaleSegments(baseSegments: number, scale: number): number {
  return Math.max(8, Math.round(baseSegments * scale));
}

function renderCloudBank(bank: CloudBankDefinition, segmentScale: number) {
  return (
    <Cloud
      key={bank.id}
      seed={bank.seed}
      position={[bank.position[0], bank.position[1], bank.position[2]]}
      bounds={[bank.bounds[0], bank.bounds[1], bank.bounds[2]]}
      segments={scaleSegments(bank.segments, segmentScale)}
      volume={bank.volume}
      smallestVolume={bank.smallestVolume}
      growth={bank.growth}
      speed={bank.speed}
      opacity={bank.opacity}
      fade={bank.fade}
      color={bank.color}
      concentrate={bank.concentrate}
    />
  );
}

interface CloudFieldProps {
  skyMood?: SkyMood;
}

/**
 * Multi-layered, gently drifting volumetric-style cloud amphitheater built on
 * Drei's instanced `<Clouds>` system with a local organic puff texture.
 * Leaves the central sanctuary and radial memorial zones open for future content.
 */
export function CloudField({ skyMood = "daylight" }: CloudFieldProps) {
  const cloudsGroupRef = useRef<THREE.Group | null>(null);
  const cloudMaterialRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const outerLayerRef = useRef<THREE.Group | null>(null);
  const highLayerRef = useRef<THREE.Group | null>(null);
  const width = useThree((state) => state.size.width);
  const tier = getDeviceTier(width);
  const segmentScale = CLOUD_CONFIG.segmentScaleByTier[tier];

  const targetTint = useMemo(
    () => new THREE.Color(SKY_MOOD_PRESETS[skyMood].cloudFieldTint),
    [skyMood],
  );

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const alpha = 1 - Math.exp(-safeDelta * 2.6);

    if (outerLayerRef.current) {
      outerLayerRef.current.rotation.y +=
        safeDelta * CLOUD_CONFIG.outerDriftSpeed;
    }
    if (highLayerRef.current) {
      highLayerRef.current.rotation.y +=
        safeDelta * CLOUD_CONFIG.highDriftSpeed;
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
      cloudMaterialRef.current.color.lerp(targetTint, alpha);
    }
  });

  return (
    <group name="cloud-field">
      <Clouds
        ref={cloudsGroupRef}
        material={THREE.MeshBasicMaterial}
        texture={CLOUD_CONFIG.textureUrl}
        limit={CLOUD_CONFIG.instanceLimit}
        frustumCulled={false}
      >
        <group name="cloud-layer-hero">
          {CLOUD_CONFIG.banks.map((bank) =>
            renderCloudBank(bank, segmentScale),
          )}
        </group>

        <group ref={outerLayerRef} name="cloud-layer-perimeter">
          {CLOUD_CONFIG.midPerimeter.map((bank) =>
            renderCloudBank(bank, segmentScale),
          )}
        </group>

        <group ref={highLayerRef} name="cloud-layer-high">
          {CLOUD_CONFIG.highWisps.map((bank) =>
            renderCloudBank(bank, segmentScale),
          )}
        </group>
      </Clouds>
    </group>
  );
}
