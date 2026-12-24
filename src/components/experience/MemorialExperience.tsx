"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { OverlayRoot } from "@/components/overlay";

const DynamicSceneCanvas = dynamic(
  () => import("@/components/canvas").then((mod) => mod.SceneCanvas),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="fixed inset-0 h-dvh w-full bg-background"
      />
    ),
  },
);

interface MemorialExperienceProps {
  /** Optional 3D children mounted inside `MemorialScene`. */
  sceneChildren?: ReactNode;
  /** Optional HTML UI mounted inside the blank-slate `OverlayRoot`. */
  overlayChildren?: ReactNode;
}

/**
 * Client boundary coordinating the dynamically loaded fullscreen 3D canvas
 * and its layered, pass-through HTML overlay shell.
 */
export function MemorialExperience({
  sceneChildren,
  overlayChildren,
}: MemorialExperienceProps) {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-background">
      <DynamicSceneCanvas>{sceneChildren}</DynamicSceneCanvas>
      <OverlayRoot>{overlayChildren}</OverlayRoot>
    </main>
  );
}
