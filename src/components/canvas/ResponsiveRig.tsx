"use client";

import type { ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import { SCENE_CONFIG, VIEWPORT_BREAKPOINTS } from "@/config/scene";
import type {
  DeviceTier,
  ResponsiveScaleMap,
  ResponsiveVector3Map,
} from "@/types";

interface ResponsiveRigProps {
  children: ReactNode;
  /** World-unit width at which models display at scale 1 (before tier multiplier). */
  referenceWidth?: number;
  minScale?: number;
  maxScale?: number;
  baseScale?: number;
  /** Optional per-device-tier scale multiplier overrides. */
  scaleByTier?: ResponsiveScaleMap;
  /** Optional per-device-tier position overrides. */
  positionByTier?: ResponsiveVector3Map;
  defaultPosition?: readonly [number, number, number];
}

function getDeviceTier(pixelWidth: number): DeviceTier {
  if (pixelWidth <= VIEWPORT_BREAKPOINTS.mobileMaxWidth) {
    return "mobile";
  }
  if (pixelWidth <= VIEWPORT_BREAKPOINTS.tabletMaxWidth) {
    return "tablet";
  }
  return "desktop";
}

/**
 * Reusable wrapper for 3D models and scene groups so they automatically
 * scale and reposition cleanly across phones, tablets, laptops, and desktops.
 */
export function ResponsiveRig({
  children,
  referenceWidth = SCENE_CONFIG.responsiveRig.referenceWidth,
  minScale = SCENE_CONFIG.responsiveRig.minScale,
  maxScale = SCENE_CONFIG.responsiveRig.maxScale,
  baseScale = 1,
  scaleByTier,
  positionByTier,
  defaultPosition = [0, 0, 0],
}: ResponsiveRigProps) {
  const { viewport, size } = useThree();
  const tier = getDeviceTier(size.width);

  const normalizedScale = Math.min(
    maxScale,
    Math.max(minScale, viewport.width / referenceWidth),
  );
  const tierMultiplier = scaleByTier?.[tier] ?? 1;
  const computedScale = baseScale * normalizedScale * tierMultiplier;
  const computedPosition = positionByTier?.[tier] ?? defaultPosition;

  return (
    <group
      name="responsive-rig"
      position={[computedPosition[0], computedPosition[1], computedPosition[2]]}
      scale={computedScale}
    >
      {children}
    </group>
  );
}
