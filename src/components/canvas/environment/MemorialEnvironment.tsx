"use client";

import { FOG_CONFIG } from "@/config/environment";
import { SCENE_CONFIG } from "@/config/scene";
import { AtmosphereLighting } from "./AtmosphereLighting";
import { CloudField } from "./CloudField";
import { SkyDome } from "./SkyDome";

/**
 * Full 360° serene sky and drifting cloud environment designed to frame
 * future floating memorial spaces and interactive areas.
 */
export function MemorialEnvironment() {
  return (
    <group name="memorial-environment">
      <color attach="background" args={[SCENE_CONFIG.backgroundColor]} />
      <fog
        attach="fog"
        args={[FOG_CONFIG.color, FOG_CONFIG.near, FOG_CONFIG.far]}
      />
      <SkyDome />
      <AtmosphereLighting />
      <CloudField />
    </group>
  );
}
