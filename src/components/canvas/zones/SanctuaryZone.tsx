"use client";

import { Suspense, useMemo } from "react";
import { Sparkles } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { MEMORIAL_ZONES } from "@/config/environment";
import type { DeviceTier, SkyMood } from "@/types";
import {
  createParticleSizes,
  getDeviceTier,
  GodRays,
  MemoryCloud,
} from "../memorial";

const AMBIENT_SPARKLE_COUNTS: Record<DeviceTier, number> = {
  mobile: 30,
  tablet: 50,
  desktop: 75,
};

interface SanctuaryZoneProps {
  skyMood?: SkyMood;
}

/**
 * Primary memorial zone holding the central floating memory cloud for
 * Michael Linkenhoker surrounded by a gentle ambient sparkle field.
 */
export function SanctuaryZone({ skyMood = "daylight" }: SanctuaryZoneProps) {
  const width = useThree((state) => state.size.width);
  const tier = getDeviceTier(width);
  const ambientCount = AMBIENT_SPARKLE_COUNTS[tier];

  const ambientSizes = useMemo(
    () => createParticleSizes(ambientCount, 5, 12, 1201),
    [ambientCount],
  );

  const center = MEMORIAL_ZONES.sanctuary.center;

  return (
    <group name="zone-sanctuary">
      <GodRays
        position={[center[0], center[1] + 2, center[2] - 4]}
        skyMood={skyMood}
      />

      <Suspense fallback={null}>
        <MemoryCloud
          imageUrl="/images/mikefootball1.jpg"
          zoneId="sanctuary"
          focusOffset={[0.51, 0.56]}
          topText="R.I.P. 1994 - 2026"
          bottomText="Michael B. Linkenhoker"
          skyMood={skyMood}
        />
      </Suspense>

      <Sparkles
        position={[center[0], center[1], center[2]]}
        count={ambientCount}
        scale={[38, 22, 30]}
        size={ambientSizes}
        speed={0.18}
        opacity={0.55}
        noise={[0.6, 0.8, 0.6]}
        color="#fff4d6"
        renderOrder={1}
      />
    </group>
  );
}
