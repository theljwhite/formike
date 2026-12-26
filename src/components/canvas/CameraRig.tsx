"use client";

import { useEffect, useRef } from "react";
import { CameraControls, type CameraControlsImpl } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { CAMERA_CONTROLS_CONFIG } from "@/config/environment";
import { SCENE_CONFIG } from "@/config/scene";
import type { CameraInteractionMode } from "@/types";

interface CameraRigProps {
  initialPosition?: readonly [number, number, number];
  initialTarget?: readonly [number, number, number];
  mode?: CameraInteractionMode;
  onReady?: (controls: CameraControlsImpl | null) => void;
}

/**
 * Smooth, touch-friendly orbit/pan camera controller backed by `camera-controls`.
 * Supports programmatic transitions (`controls.setLookAt(..., true)`) so both
 * the overlay control panel and future interactive areas can smoothly guide the camera.
 */
export function CameraRig({
  initialPosition = SCENE_CONFIG.camera.position,
  initialTarget = SCENE_CONFIG.camera.target,
  mode = "orbit",
  onReady,
}: CameraRigProps) {
  const controlsRef = useRef<CameraControlsImpl | null>(null);
  const initializedControlsRef = useRef<CameraControlsImpl | null>(null);
  const activeControls = useThree((state) => state.controls);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || controls !== activeControls) {
      return;
    }

    if (initializedControlsRef.current !== controls) {
      initializedControlsRef.current = controls;
      void controls.setLookAt(
        initialPosition[0],
        initialPosition[1],
        initialPosition[2],
        initialTarget[0],
        initialTarget[1],
        initialTarget[2],
        false,
      );
    }

    onReady?.(controls);

    return () => {
      onReady?.(null);
    };
  }, [activeControls, initialPosition, initialTarget, onReady]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || controls !== activeControls) {
      return;
    }

    // Read ACTION enum from the instance constructor so we stay aligned with Drei's bundled version.
    const { ACTION } = controls.constructor as typeof CameraControlsImpl;

    if (mode === "pan") {
      controls.mouseButtons.left = ACTION.TRUCK;
      controls.mouseButtons.right = ACTION.ROTATE;
      controls.touches.one = ACTION.TOUCH_TRUCK;
    } else {
      controls.mouseButtons.left = ACTION.ROTATE;
      controls.mouseButtons.right = ACTION.TRUCK;
      controls.touches.one = ACTION.TOUCH_ROTATE;
    }
  }, [activeControls, mode]);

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
