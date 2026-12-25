"use client";

import type { ReactNode } from "react";
import { CameraRig } from "./CameraRig";
import { MemorialEnvironment } from "./environment";
import { ResponsiveCamera } from "./ResponsiveCamera";

interface MemorialSceneProps {
  children?: ReactNode;
}

/**
 * Root 3D scene mounted inside the fullscreen canvas.
 * Renders the serene pastel sky and cloud environment with smooth 360° camera
 * controls and open clearings reserved for future memorial spaces.
 */
export function MemorialScene({ children }: MemorialSceneProps) {
  return (
    <>
      <ResponsiveCamera />
      <CameraRig />
      <MemorialEnvironment />
      {children}
    </>
  );
}
