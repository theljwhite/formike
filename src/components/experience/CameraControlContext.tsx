"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { CameraControlsImpl } from "@react-three/drei";
import { MEMORIAL_ZONES } from "@/config/environment";
import type { CameraInteractionMode, MemorialZoneId } from "@/types";

interface CameraControlContextValue {
  mode: CameraInteractionMode;
  setMode: (mode: CameraInteractionMode) => void;
  registerControls: (controls: CameraControlsImpl | null) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  nudge: (horizontal: number, vertical: number) => void;
  resetView: () => void;
  focusZone: (zoneId: MemorialZoneId) => void;
}

const CameraControlContext = createContext<CameraControlContextValue | null>(
  null,
);

const ZOOM_STEP = 5;
const ROTATE_STEP_RAD = 0.28;
const PAN_STEP = 3.5;

export function CameraControlProvider({ children }: { children: ReactNode }) {
  const controlsRef = useRef<CameraControlsImpl | null>(null);
  const [mode, setMode] = useState<CameraInteractionMode>("orbit");

  const registerControls = useCallback((controls: CameraControlsImpl | null) => {
    controlsRef.current = controls;
  }, []);

  const zoomIn = useCallback(() => {
    void controlsRef.current?.dolly(ZOOM_STEP, true);
  }, []);

  const zoomOut = useCallback(() => {
    void controlsRef.current?.dolly(-ZOOM_STEP, true);
  }, []);

  const nudge = useCallback(
    (horizontal: number, vertical: number) => {
      const controls = controlsRef.current;
      if (!controls) return;

      if (mode === "pan") {
        void controls.truck(horizontal * PAN_STEP, -vertical * PAN_STEP, true);
      } else {
        void controls.rotate(
          -horizontal * ROTATE_STEP_RAD,
          vertical * ROTATE_STEP_RAD,
          true,
        );
      }
    },
    [mode],
  );

  const focusZone = useCallback((zoneId: MemorialZoneId) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const zone = MEMORIAL_ZONES[zoneId];
    void controls.setLookAt(
      zone.cameraPosition[0],
      zone.cameraPosition[1],
      zone.cameraPosition[2],
      zone.target[0],
      zone.target[1],
      zone.target[2],
      true,
    );
  }, []);

  const resetView = useCallback(() => {
    focusZone("sanctuary");
  }, [focusZone]);

  const value = useMemo<CameraControlContextValue>(
    () => ({
      mode,
      setMode,
      registerControls,
      zoomIn,
      zoomOut,
      nudge,
      resetView,
      focusZone,
    }),
    [focusZone, mode, nudge, registerControls, resetView, zoomIn, zoomOut],
  );

  return (
    <CameraControlContext.Provider value={value}>
      {children}
    </CameraControlContext.Provider>
  );
}

export function useCameraControls(): CameraControlContextValue {
  const context = useContext(CameraControlContext);
  if (!context) {
    throw new Error(
      "useCameraControls must be used within a CameraControlProvider",
    );
  }
  return context;
}
