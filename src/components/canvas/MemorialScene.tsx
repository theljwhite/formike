"use client";

import type { ReactNode } from "react";
import { SCENE_CONFIG } from "@/config/scene";
import { ResponsiveCamera } from "./ResponsiveCamera";

interface MemorialSceneProps {
  children?: ReactNode;
}

/**
 * Root 3D scene mounted inside the fullscreen canvas.
 * Intentionally a clean blank slate ready for lighting, environment,
 * interactive experiences, and uploaded memorial media.
 */
export function MemorialScene({ children }: MemorialSceneProps) {
  return (
    <>
      <color attach="background" args={[SCENE_CONFIG.backgroundColor]} />
      <ResponsiveCamera />
      {children}
    </>
  );
}
