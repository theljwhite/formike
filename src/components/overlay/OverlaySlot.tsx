"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { OverlayPosition } from "@/types";

interface OverlaySlotProps {
  position?: OverlayPosition;
  /** Enables clicks/touches on this slot while keeping the surrounding layer pass-through. */
  interactive?: boolean;
  className?: string;
  children?: ReactNode;
}

const POSITION_CLASSES: Record<OverlayPosition, string> = {
  "top-left": "top-0 left-0",
  "top-center": "top-0 left-1/2 -translate-x-1/2",
  "top-right": "top-0 right-0",
  center: "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
  "bottom-left": "bottom-0 left-0",
  "bottom-center": "bottom-0 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-0 right-0",
  fill: "inset-0",
};

/**
 * Composable region inside `OverlayRoot` for placing future HUD controls,
 * titles, modals, or memory-upload UI without blocking the 3D canvas.
 */
export function OverlaySlot({
  position = "fill",
  interactive = false,
  className,
  children,
}: OverlaySlotProps) {
  return (
    <div
      data-overlay-slot={position}
      className={cn(
        "absolute",
        POSITION_CLASSES[position],
        interactive ? "pointer-events-auto" : "pointer-events-none",
        className,
      )}
    >
      {children}
    </div>
  );
}
