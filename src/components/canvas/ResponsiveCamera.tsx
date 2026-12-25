"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { SCENE_CONFIG } from "@/config/scene";

interface ResponsiveCameraProps {
  baseFov?: number;
  maxPortraitFov?: number;
  near?: number;
  far?: number;
}

/**
 * Keeps horizontal scene framing balanced across landscape desktops,
 * tablets, and narrow portrait phones by gently widening vertical FOV
 * when the viewport aspect drops below 1:1.
 * Position and target are owned by `CameraRig` so resizes never snap
 * the user's current orbit view.
 */
export function ResponsiveCamera({
  baseFov = SCENE_CONFIG.camera.baseFov,
  maxPortraitFov = SCENE_CONFIG.camera.maxPortraitFov,
  near = SCENE_CONFIG.camera.near,
  far = SCENE_CONFIG.camera.far,
}: ResponsiveCameraProps) {
  const size = useThree((state) => state.size);
  const aspect = size.width / Math.max(size.height, 1);

  // Preserve perceived horizontal FOV on portrait displays without over-warping wide screens.
  const fov =
    aspect < 1
      ? Math.min(maxPortraitFov, baseFov / Math.pow(aspect, 0.5))
      : baseFov;

  return <PerspectiveCamera makeDefault fov={fov} near={near} far={far} />;
}
