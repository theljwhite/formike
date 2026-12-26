"use client";

import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useCameraControls } from "@/components/experience/CameraControlContext";
import { cn } from "@/lib/utils";
import { OverlaySlot } from "./OverlaySlot";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
}

function ControlButton({
  label,
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-xl border border-white/60 bg-white/55 text-slate-700 transition-all hover:bg-white/85 hover:text-slate-900 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600/70",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * Compact, serene frosted-glass control panel anchored in the bottom-right
 * overlay slot. Lets visitors orbit or scroll/pan, nudge directionally,
 * zoom in/out, reset back to Mike's sanctuary view, or collapse the panel.
 */
export function SceneControlPanel() {
  const { mode, setMode, zoomIn, zoomOut, nudge, resetView } =
    useCameraControls();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const directionVerb = mode === "pan" ? "Pan" : "Rotate";

  return (
    <OverlaySlot
      position="bottom-right"
      interactive
      className="p-3 sm:p-5"
    >
      <aside
        aria-label="View controls"
        className={cn(
          "rounded-2xl border border-white/65 bg-white/45 text-slate-700 shadow-lg shadow-sky-900/10 backdrop-blur-md transition-all",
          isCollapsed ? "p-1.5" : "w-[152px] p-2.5",
        )}
      >
        <div
          className={cn(
            "flex items-center",
            isCollapsed ? "justify-center" : "mb-2 justify-between pl-1",
          )}
        >
          {isCollapsed ? null : (
            <span className="text-[11px] font-medium tracking-wide text-slate-600 uppercase">
              Controls
            </span>
          )}
          <button
            type="button"
            aria-label={isCollapsed ? "Expand view controls" : "Collapse view controls"}
            title={isCollapsed ? "Expand view controls" : "Collapse view controls"}
            aria-expanded={!isCollapsed}
            onClick={() => setIsCollapsed((prev) => !prev)}
            className={cn(
              "flex items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-white/65 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600/70",
              isCollapsed ? "h-9 w-9 gap-1.5" : "h-7 w-7",
            )}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {isCollapsed ? (
                <>
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
                </>
              ) : (
                <path d="M5 12h14" />
              )}
            </svg>
          </button>
        </div>

        {isCollapsed ? null : (
          <div className="space-y-2.5">
            {/* Drag / button mode: Orbit vs Pan (Scroll) */}
            <div
              role="group"
              aria-label="Movement mode"
              className="grid grid-cols-2 gap-1 rounded-xl border border-white/50 bg-white/35 p-0.5"
            >
              <button
                type="button"
                aria-pressed={mode === "orbit"}
                onClick={() => setMode("orbit")}
                className={cn(
                  "rounded-lg px-2 py-1 text-[11px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600/70",
                  mode === "orbit"
                    ? "bg-white/90 text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900",
                )}
              >
                Orbit
              </button>
              <button
                type="button"
                aria-pressed={mode === "pan"}
                onClick={() => setMode("pan")}
                className={cn(
                  "rounded-lg px-2 py-1 text-[11px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600/70",
                  mode === "pan"
                    ? "bg-white/90 text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900",
                )}
              >
                Pan
              </button>
            </div>

            {/* 4-way directional pad + center reset */}
            <div
              role="group"
              aria-label={`${directionVerb} direction`}
              className="grid grid-cols-3 place-items-center gap-1"
            >
              <span />
              <ControlButton
                label={`${directionVerb} up`}
                onClick={() => nudge(0, 1)}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m18 15-6-6-6 6" />
                </svg>
              </ControlButton>
              <span />

              <ControlButton
                label={`${directionVerb} left`}
                onClick={() => nudge(-1, 0)}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </ControlButton>

              <ControlButton label="Reset view" onClick={resetView}>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </ControlButton>

              <ControlButton
                label={`${directionVerb} right`}
                onClick={() => nudge(1, 0)}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </ControlButton>

              <span />
              <ControlButton
                label={`${directionVerb} down`}
                onClick={() => nudge(0, -1)}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </ControlButton>
              <span />
            </div>

            {/* Zoom controls */}
            <div
              role="group"
              aria-label="Zoom controls"
              className="grid grid-cols-2 gap-1.5"
            >
              <ControlButton
                label="Zoom out"
                onClick={zoomOut}
                className="w-full gap-1 text-xs font-medium"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                </svg>
              </ControlButton>
              <ControlButton
                label="Zoom in"
                onClick={zoomIn}
                className="w-full gap-1 text-xs font-medium"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </ControlButton>
            </div>
          </div>
        )}
      </aside>
    </OverlaySlot>
  );
}
