"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import {
  OverlayRoot,
  SceneControlPanel,
  SkyMoodSelector,
} from "@/components/overlay";
import {
  CameraControlProvider,
  useCameraControls,
} from "./CameraControlContext";
import { SkyMoodProvider, useSkyMood } from "./SkyMoodContext";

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

function ExperienceShell({
  sceneChildren,
  overlayChildren,
}: MemorialExperienceProps) {
  const { mode, registerControls } = useCameraControls();
  const { mood } = useSkyMood();

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-background">
      <DynamicSceneCanvas
        cameraMode={mode}
        skyMood={mood}
        onCameraReady={registerControls}
      >
        {sceneChildren}
      </DynamicSceneCanvas>
      <OverlayRoot>
        <SkyMoodSelector />
        <SceneControlPanel />
        {overlayChildren}
      </OverlayRoot>
    </main>
  );
}

/**
 * Client boundary coordinating the dynamically loaded fullscreen 3D canvas,
 * camera interaction context, sky mood context, and layered HTML overlay shell.
 */
export function MemorialExperience(props: MemorialExperienceProps) {
  return (
    <CameraControlProvider>
      <SkyMoodProvider>
        <ExperienceShell {...props} />
      </SkyMoodProvider>
    </CameraControlProvider>
  );
}
