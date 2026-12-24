"use client";

import type { ReactNode } from "react";
import { SCENE_CONFIG } from "@/config/scene";
import { cn } from "@/lib/utils";

interface OverlayRootProps {
  children?: ReactNode;
  className?: string;
}

/**
 * Fullscreen blank-slate HTML layer positioned directly over the 3D canvas.
 * Pointer events pass through to the canvas by default so gestures and orbit
 * controls stay unobstructed; opt in per child with `OverlaySlot interactive`
 * or `pointer-events-auto`.
 */
export function OverlayRoot({ children, className }: OverlayRootProps) {
  return (
    <div
      data-layer="overlay"
      style={{ zIndex: SCENE_CONFIG.layers.overlay }}
      className={cn(
        "pointer-events-none fixed inset-0 h-dvh w-full overflow-hidden safe-area-inset",
        className,
      )}
    >
      <div className="relative h-full w-full">{children}</div>
    </div>
  );
}
