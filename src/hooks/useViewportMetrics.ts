"use client";

import { useSyncExternalStore } from "react";
import { VIEWPORT_BREAKPOINTS } from "@/config/scene";
import type { DeviceTier, Orientation, ViewportMetrics } from "@/types";

const DEFAULT_METRICS: ViewportMetrics = {
  width: 1280,
  height: 720,
  aspect: 1280 / 720,
  devicePixelRatio: 1,
  tier: "desktop",
  orientation: "landscape",
  isTouchDevice: false,
};

function classifyDeviceTier(width: number): DeviceTier {
  if (width <= VIEWPORT_BREAKPOINTS.mobileMaxWidth) {
    return "mobile";
  }
  if (width <= VIEWPORT_BREAKPOINTS.tabletMaxWidth) {
    return "tablet";
  }
  return "desktop";
}

function classifyOrientation(width: number, height: number): Orientation {
  return width >= height ? "landscape" : "portrait";
}

function readViewportMetrics(): ViewportMetrics {
  if (typeof window === "undefined") {
    return DEFAULT_METRICS;
  }

  const width = window.visualViewport?.width ?? window.innerWidth;
  const height = window.visualViewport?.height ?? window.innerHeight;
  const safeHeight = height > 0 ? height : 1;

  return {
    width,
    height: safeHeight,
    aspect: width / safeHeight,
    devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    tier: classifyDeviceTier(width),
    orientation: classifyOrientation(width, safeHeight),
    isTouchDevice: window.matchMedia("(pointer: coarse)").matches,
  };
}

let cachedSnapshot: ViewportMetrics = DEFAULT_METRICS;

function getSnapshot(): ViewportMetrics {
  const next = readViewportMetrics();
  if (
    cachedSnapshot.width === next.width &&
    cachedSnapshot.height === next.height &&
    cachedSnapshot.devicePixelRatio === next.devicePixelRatio &&
    cachedSnapshot.isTouchDevice === next.isTouchDevice
  ) {
    return cachedSnapshot;
  }
  cachedSnapshot = next;
  return cachedSnapshot;
}

function getServerSnapshot(): ViewportMetrics {
  return DEFAULT_METRICS;
}

function subscribe(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  let frameId: number | null = null;
  const scheduleNotify = () => {
    if (frameId !== null) return;
    frameId = window.requestAnimationFrame(() => {
      frameId = null;
      onStoreChange();
    });
  };

  window.addEventListener("resize", scheduleNotify, { passive: true });
  window.addEventListener("orientationchange", scheduleNotify, { passive: true });
  window.visualViewport?.addEventListener("resize", scheduleNotify, {
    passive: true,
  });

  const coarsePointerMedia = window.matchMedia("(pointer: coarse)");
  coarsePointerMedia.addEventListener("change", scheduleNotify);

  return () => {
    if (frameId !== null) {
      window.cancelAnimationFrame(frameId);
    }
    window.removeEventListener("resize", scheduleNotify);
    window.removeEventListener("orientationchange", scheduleNotify);
    window.visualViewport?.removeEventListener("resize", scheduleNotify);
    coarsePointerMedia.removeEventListener("change", scheduleNotify);
  };
}

/**
 * Tracks viewport dimensions, orientation, device tier, and pointer type
 * using `useSyncExternalStore` so React 19 renders stay tear-free and SSR-safe.
 */
export function useViewportMetrics(): ViewportMetrics {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
