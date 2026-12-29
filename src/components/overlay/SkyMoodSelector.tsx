"use client";

import { useSkyMood } from "@/components/experience/SkyMoodContext";
import { SKY_MOOD_OPTIONS } from "@/config/environment";
import { cn } from "@/lib/utils";
import type { SkyMood } from "@/types";
import { OverlaySlot } from "./OverlaySlot";

function MoodIcon({ mood }: { mood: SkyMood }) {
  if (mood === "daylight") {
    return (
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
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
    );
  }

  if (mood === "golden-hour") {
    return (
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
        <path d="M12 10V2" />
        <path d="m4.93 10.93 1.41 1.41" />
        <path d="M2 18h2" />
        <path d="M20 18h2" />
        <path d="m19.07 10.93-1.41 1.41" />
        <path d="M22 22H2" />
        <path d="M16 18a4 4 0 0 0-8 0" />
      </svg>
    );
  }

  return (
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
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      <path d="M19 3v4" />
      <path d="M21 5h-4" />
    </svg>
  );
}

/**
 * Compact frosted-glass sky mood switcher anchored in the top-right overlay
 * slot. Lets visitors transition gently between Daylight, Golden Hour, and
 * Starry Twilight.
 */
export function SkyMoodSelector() {
  const { mood, setMood } = useSkyMood();
  const isTwilight = mood === "twilight";

  return (
    <OverlaySlot position="top-right" interactive className="p-3 sm:p-5">
      <div
        role="radiogroup"
        aria-label="Sky mood"
        className={cn(
          "flex items-center gap-0.5 rounded-2xl border p-1 shadow-lg backdrop-blur-md transition-colors duration-500",
          isTwilight
            ? "border-white/20 bg-slate-950/45 text-slate-200 shadow-slate-950/35"
            : "border-white/65 bg-white/45 text-slate-700 shadow-sky-900/10",
        )}
      >
        {SKY_MOOD_OPTIONS.map((option) => {
          const isActive = mood === option.id;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-label={option.label}
              title={option.label}
              onClick={() => setMood(option.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-500/70 sm:px-3",
                isActive
                  ? isTwilight
                    ? "bg-white/20 text-white shadow-sm"
                    : "bg-white/90 text-slate-900 shadow-sm"
                  : isTwilight
                    ? "text-slate-300/85 hover:bg-white/10 hover:text-white"
                    : "text-slate-600 hover:bg-white/45 hover:text-slate-900",
              )}
            >
              <MoodIcon mood={option.id} />
              <span className="sm:hidden">{option.shortLabel}</span>
              <span className="hidden sm:inline">{option.label}</span>
            </button>
          );
        })}
      </div>
    </OverlaySlot>
  );
}
