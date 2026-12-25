"use client";

import { useEffect, useRef } from "react";
import { CameraControls, type CameraControlsImpl } from "@react-three/drei";
import { CAMERA_CONTROLS_CONFIG } from "@/config/environment";
import { SCENE_CONFIG } from "@/config/scene";

interface CameraRigProps {
  initialPosition?: readonly [number, number, number];
  initialTarget?: readonly [number, number, number];
  onReady?: (controls: CameraControlsImpl) => void;
}

/**
 * Smooth, touch-friendly orbit/look camera controller backed by `camera-controls`.
 * Supports programmatic transitions (`controls.setLookAt(..., true)`) so future
 * interactive areas and floating frames can smoothly guide the camera.
 */
export function CameraRig({
  initialPosition = SCENE_CONFIG.camera.position,
  initialTarget = SCENE_CONFIG.camera.target,
  onReady,
}: CameraRigProps) {
  const controlsRef = useRef<CameraControlsImpl | null>(null);
  const didInitRef = useRef(false);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || didInitRef.current) {
      return;
    }

    didInitRef.current = true;
    void controls.setLookAt(
      initialPosition[0],
      initialPosition[1],
      initialPosition[2],
      initialTarget[0],
      initialTarget[1],
      initialTarget[2],
      false,
    );
    onReady?.(controls);
  }, [initialPosition, initialTarget, onReady]);

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      minDistance={CAMERA_CONTROLS_CONFIG.minDistance}
      maxDistance={CAMERA_CONTROLS_CONFIG.maxDistance}
      minPolarAngle={CAMERA_CONTROLS_CONFIG.minPolarAngle}
      maxPolarAngle={CAMERA_CONTROLS_CONFIG.maxPolarAngle}
      smoothTime={CAMERA_CONTROLS_CONFIG.smoothTime}
      draggingSmoothTime={CAMERA_CONTROLS_CONFIG.draggingSmoothTime}
      dollySpeed={CAMERA_CONTROLS_CONFIG.dollySpeed}
      azimuthRotateSpeed={CAMERA_CONTROLS_CONFIG.azimuthRotateSpeed}
      polarRotateSpeed={CAMERA_CONTROLS_CONFIG.polarRotateSpeed}
    />
  );
}
