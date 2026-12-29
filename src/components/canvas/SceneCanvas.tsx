"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, type RootState } from "@react-three/fiber";
import { PerformanceMonitor, type CameraControlsImpl } from "@react-three/drei";
import { SCENE_CONFIG } from "@/config/scene";
import { useWebGLSupport } from "@/hooks";
import type { CameraInteractionMode, SkyMood } from "@/types";
import { MemorialScene } from "./MemorialScene";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import { SceneFallback } from "./SceneFallback";

interface SceneCanvasProps {
  children?: ReactNode;
  ariaLabel?: string;
  cameraMode?: CameraInteractionMode;
  skyMood?: SkyMood;
  onCameraReady?: (controls: CameraControlsImpl | null) => void;
}

/**
 * Fullscreen, responsive WebGL canvas powered by React Three Fiber.
 * Handles dynamic DPR scaling, mobile viewport resizing, WebGL context loss,
 * and runtime error isolation.
 */
export function SceneCanvas({
  children,
  ariaLabel = "Interactive 3D memorial space for Michael Linkenhoker",
  cameraMode = "orbit",
  skyMood = "daylight",
  onCameraReady,
}: SceneCanvasProps) {
  const isWebGLSupported = useWebGLSupport();
  const [dpr, setDpr] = useState<number>(SCENE_CONFIG.dpr.max);
  const [isContextLost, setIsContextLost] = useState(false);
  const canvasElementRef = useRef<HTMLCanvasElement | null>(null);

  const handleContextLost = useCallback((event: Event) => {
    event.preventDefault();
    setIsContextLost(true);
  }, []);

  const handleContextRestored = useCallback(() => {
    setIsContextLost(false);
  }, []);

  const handleCreated = useCallback(
    ({ gl }: RootState) => {
      const previous = canvasElementRef.current;
      if (previous) {
        previous.removeEventListener("webglcontextlost", handleContextLost);
        previous.removeEventListener(
          "webglcontextrestored",
          handleContextRestored,
        );
      }

      const domElement = gl.domElement;
      canvasElementRef.current = domElement;
      domElement.addEventListener("webglcontextlost", handleContextLost, false);
      domElement.addEventListener(
        "webglcontextrestored",
        handleContextRestored,
        false,
      );
    },
    [handleContextLost, handleContextRestored],
  );

  useEffect(() => {
    return () => {
      const domElement = canvasElementRef.current;
      if (!domElement) return;
      domElement.removeEventListener("webglcontextlost", handleContextLost);
      domElement.removeEventListener(
        "webglcontextrestored",
        handleContextRestored,
      );
      canvasElementRef.current = null;
    };
  }, [handleContextLost, handleContextRestored]);

  if (!isWebGLSupported) {
    return <SceneFallback />;
  }

  return (
    <SceneErrorBoundary>
      <div
        style={{ zIndex: SCENE_CONFIG.layers.canvas }}
        className="fixed inset-0 h-dvh w-full touch-none select-none overflow-hidden bg-background"
      >
        <Canvas
          role="img"
          aria-label={ariaLabel}
          className="h-full w-full"
          dpr={[SCENE_CONFIG.dpr.min, dpr]}
          camera={{
            fov: SCENE_CONFIG.camera.baseFov,
            near: SCENE_CONFIG.camera.near,
            far: SCENE_CONFIG.camera.far,
            position: [...SCENE_CONFIG.camera.position],
          }}
          gl={{
            antialias: SCENE_CONFIG.gl.antialias,
            alpha: SCENE_CONFIG.gl.alpha,
            powerPreference: SCENE_CONFIG.gl.powerPreference,
            toneMapping: SCENE_CONFIG.gl.toneMapping,
            toneMappingExposure: SCENE_CONFIG.gl.toneMappingExposure,
          }}
          resize={{ scroll: false, debounce: { scroll: 50, resize: 0 } }}
          onCreated={handleCreated}
        >
          <PerformanceMonitor
            onIncline={() => setDpr(SCENE_CONFIG.dpr.max)}
            onDecline={() => setDpr(SCENE_CONFIG.dpr.min)}
          />
          <Suspense fallback={null}>
            <MemorialScene
              cameraMode={cameraMode}
              skyMood={skyMood}
              onCameraReady={onCameraReady}
            >
              {children}
            </MemorialScene>
          </Suspense>
        </Canvas>

        {isContextLost ? (
          <SceneFallback
            title="Graphics Context Interrupted"
            message="The 3D view was temporarily paused by your device. It will resume automatically when available, or you can reload the page."
          />
        ) : null}
      </div>
    </SceneErrorBoundary>
  );
}
