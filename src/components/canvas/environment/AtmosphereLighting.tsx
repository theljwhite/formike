"use client";

import { LIGHTING_CONFIG } from "@/config/environment";

/**
 * Soft, sunlit sky lighting tuned for bright billowing clouds and future
 * floating memorial objects without harsh shadows.
 */
export function AtmosphereLighting() {
  return (
    <group name="atmosphere-lighting">
      <ambientLight
        color={LIGHTING_CONFIG.ambient.color}
        intensity={LIGHTING_CONFIG.ambient.intensity}
      />
      <hemisphereLight
        args={[
          LIGHTING_CONFIG.hemisphere.skyColor,
          LIGHTING_CONFIG.hemisphere.groundColor,
          LIGHTING_CONFIG.hemisphere.intensity,
        ]}
      />
      <directionalLight
        color={LIGHTING_CONFIG.key.color}
        intensity={LIGHTING_CONFIG.key.intensity}
        position={[...LIGHTING_CONFIG.key.position]}
      />
      <directionalLight
        color={LIGHTING_CONFIG.fill.color}
        intensity={LIGHTING_CONFIG.fill.intensity}
        position={[...LIGHTING_CONFIG.fill.position]}
      />
    </group>
  );
}
