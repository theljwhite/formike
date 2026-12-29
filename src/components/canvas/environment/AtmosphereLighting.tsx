"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LIGHTING_CONFIG, SKY_MOOD_PRESETS } from "@/config/environment";
import type { SkyMood } from "@/types";

interface AtmosphereLightingProps {
  skyMood?: SkyMood;
}

/**
 * Soft, sunlit sky lighting tuned for bright billowing clouds and future
 * floating memorial objects without harsh shadows. Smoothly interpolates
 * across sky moods.
 */
export function AtmosphereLighting({
  skyMood = "daylight",
}: AtmosphereLightingProps) {
  const ambientRef = useRef<THREE.AmbientLight | null>(null);
  const hemisphereRef = useRef<THREE.HemisphereLight | null>(null);
  const keyRef = useRef<THREE.DirectionalLight | null>(null);
  const fillRef = useRef<THREE.DirectionalLight | null>(null);

  const targets = useMemo(() => {
    const preset = SKY_MOOD_PRESETS[skyMood].lighting;
    return {
      ambientColor: new THREE.Color(preset.ambientColor),
      ambientIntensity: preset.ambientIntensity,
      hemisphereSky: new THREE.Color(preset.hemisphereSky),
      hemisphereGround: new THREE.Color(preset.hemisphereGround),
      hemisphereIntensity: preset.hemisphereIntensity,
      keyColor: new THREE.Color(preset.keyColor),
      keyIntensity: preset.keyIntensity,
      fillColor: new THREE.Color(preset.fillColor),
      fillIntensity: preset.fillIntensity,
    };
  }, [skyMood]);

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const alpha = 1 - Math.exp(-safeDelta * 2.6);

    if (ambientRef.current) {
      ambientRef.current.color.lerp(targets.ambientColor, alpha);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        targets.ambientIntensity,
        alpha,
      );
    }

    if (hemisphereRef.current) {
      hemisphereRef.current.color.lerp(targets.hemisphereSky, alpha);
      hemisphereRef.current.groundColor.lerp(targets.hemisphereGround, alpha);
      hemisphereRef.current.intensity = THREE.MathUtils.lerp(
        hemisphereRef.current.intensity,
        targets.hemisphereIntensity,
        alpha,
      );
    }

    if (keyRef.current) {
      keyRef.current.color.lerp(targets.keyColor, alpha);
      keyRef.current.intensity = THREE.MathUtils.lerp(
        keyRef.current.intensity,
        targets.keyIntensity,
        alpha,
      );
    }

    if (fillRef.current) {
      fillRef.current.color.lerp(targets.fillColor, alpha);
      fillRef.current.intensity = THREE.MathUtils.lerp(
        fillRef.current.intensity,
        targets.fillIntensity,
        alpha,
      );
    }
  });

  return (
    <group name="atmosphere-lighting">
      <ambientLight
        ref={ambientRef}
        color={LIGHTING_CONFIG.ambient.color}
        intensity={LIGHTING_CONFIG.ambient.intensity}
      />
      <hemisphereLight
        ref={hemisphereRef}
        args={[
          LIGHTING_CONFIG.hemisphere.skyColor,
          LIGHTING_CONFIG.hemisphere.groundColor,
          LIGHTING_CONFIG.hemisphere.intensity,
        ]}
      />
      <directionalLight
        ref={keyRef}
        color={LIGHTING_CONFIG.key.color}
        intensity={LIGHTING_CONFIG.key.intensity}
        position={[...LIGHTING_CONFIG.key.position]}
      />
      <directionalLight
        ref={fillRef}
        color={LIGHTING_CONFIG.fill.color}
        intensity={LIGHTING_CONFIG.fill.intensity}
        position={[...LIGHTING_CONFIG.fill.position]}
      />
    </group>
  );
}
