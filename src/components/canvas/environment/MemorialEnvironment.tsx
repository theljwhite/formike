"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FOG_CONFIG, SKY_MOOD_PRESETS } from "@/config/environment";
import { SCENE_CONFIG } from "@/config/scene";
import type { SkyMood } from "@/types";
import { AtmosphereLighting } from "./AtmosphereLighting";
import { CloudField } from "./CloudField";
import { SkyDome } from "./SkyDome";
import { Starfield } from "./Starfield";

interface MemorialEnvironmentProps {
  skyMood?: SkyMood;
}

/**
 * Full 360° serene sky and drifting cloud environment designed to frame
 * future floating memorial spaces and interactive areas.
 */
export function MemorialEnvironment({
  skyMood = "daylight",
}: MemorialEnvironmentProps) {
  const bgColorRef = useRef<THREE.Color | null>(null);
  const fogRef = useRef<THREE.Fog | null>(null);

  const targets = useMemo(() => {
    const preset = SKY_MOOD_PRESETS[skyMood];
    return {
      background: new THREE.Color(preset.backgroundColor),
      fog: new THREE.Color(preset.fogColor),
    };
  }, [skyMood]);

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const alpha = 1 - Math.exp(-safeDelta * 2.6);

    if (bgColorRef.current) {
      bgColorRef.current.lerp(targets.background, alpha);
    }
    if (fogRef.current) {
      fogRef.current.color.lerp(targets.fog, alpha);
    }
  });

  return (
    <group name="memorial-environment">
      <color
        attach="background"
        ref={bgColorRef}
        args={[SCENE_CONFIG.backgroundColor]}
      />
      <fog
        attach="fog"
        ref={fogRef}
        args={[FOG_CONFIG.color, FOG_CONFIG.near, FOG_CONFIG.far]}
      />
      <SkyDome skyMood={skyMood} />
      <Starfield skyMood={skyMood} />
      <AtmosphereLighting skyMood={skyMood} />
      <CloudField skyMood={skyMood} />
    </group>
  );
}
