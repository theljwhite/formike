"use client";

import { Suspense, type ReactNode } from "react";
import type { CameraControlsImpl } from "@react-three/drei";
import type { CameraInteractionMode } from "@/types";
import { CameraRig } from "./CameraRig";
import { MemorialEnvironment } from "./environment";
import { MemoryCloud } from "./memorial";
import { ResponsiveCamera } from "./ResponsiveCamera";

interface MemorialSceneProps {
  children?: ReactNode;
  cameraMode?: CameraInteractionMode;
  onCameraReady?: (controls: CameraControlsImpl | null) => void;
}

/**
 * Root 3D scene mounted inside the fullscreen canvas.
 * Renders the serene pastel sky and cloud environment with smooth 360° camera
 * controls and the default sanctuary memory cloud for Michael Linkenhoker.
 */
export function MemorialScene({
  children,
  cameraMode = "orbit",
  onCameraReady,
}: MemorialSceneProps) {
  return (
    <>
      <ResponsiveCamera />
      <CameraRig mode={cameraMode} onReady={onCameraReady} />
      <MemorialEnvironment />
      <Suspense fallback={null}>
        <MemoryCloud
          imageUrl="/images/mikefootball1.jpg"
          zoneId="sanctuary"
          focusOffset={[0.51, 0.56]}
          topText="R.I.P. 1994 - 2026"
          bottomText="Michael B. Linkenhoker"
        />
      </Suspense>
      {children}
    </>
  );
}
