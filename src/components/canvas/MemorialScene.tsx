"use client";

import type { ReactNode } from "react";
import type { CameraControlsImpl } from "@react-three/drei";
import type { CameraInteractionMode, SkyMood } from "@/types";
import { CameraRig } from "./CameraRig";
import { MemorialEnvironment } from "./environment";
import { ResponsiveCamera } from "./ResponsiveCamera";
import { SanctuaryZone } from "./zones";

interface MemorialSceneProps {
  children?: ReactNode;
  cameraMode?: CameraInteractionMode;
  skyMood?: SkyMood;
  onCameraReady?: (controls: CameraControlsImpl | null) => void;
}

/**
 * Root 3D scene mounted inside the fullscreen canvas.
 * Renders the serene pastel sky and cloud environment with smooth 360° camera
 * controls and the primary sanctuary memorial zone for Michael Linkenhoker.
 */
export function MemorialScene({
  children,
  cameraMode = "orbit",
  skyMood = "daylight",
  onCameraReady,
}: MemorialSceneProps) {
  return (
    <>
      <ResponsiveCamera />
      <CameraRig mode={cameraMode} onReady={onCameraReady} />
      <MemorialEnvironment skyMood={skyMood} />
      <SanctuaryZone skyMood={skyMood} />
      {children}
    </>
  );
}
