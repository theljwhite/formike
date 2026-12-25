import type { DeviceTier, MemorialZoneAnchor } from "@/types";

export const SKY_CONFIG = {
  radius: 260,
  /** Direction pointing toward the soft warm glow in the misty sky dome. */
  sunDirection: [-0.52, 0.24, -0.82] as const,
  colors: {
    zenith: "#d8b4b4ff",
    midSky: "#c7d6df",
    horizon: "#eee9e6",
    nadir: "#d4dfe6",
    sunGlow: "#ffe7d6",
  },
} as const;

export const FOG_CONFIG = {
  color: "#d9e1e6",
  near: 46,
  far: 170,
} as const;

export const LIGHTING_CONFIG = {
  ambient: {
    color: "#ffffff",
    intensity: 1.5,
  },
  hemisphere: {
    skyColor: "#d5e4ee",
    groundColor: "#f7dfd1",
    intensity: 1.25,
  },
  key: {
    color: "#fff1e4",
    intensity: 1.35,
    position: [-50, 36, -65] as const,
  },
  fill: {
    color: "#e2ebf4",
    intensity: 0.75,
    position: [40, 14, 38] as const,
  },
} as const;

export const CAMERA_CONTROLS_CONFIG = {
  minDistance: 8,
  maxDistance: 72,
  minPolarAngle: 0.2,
  maxPolarAngle: Math.PI - 0.28,
  smoothTime: 0.45,
  draggingSmoothTime: 0.14,
  dollySpeed: 0.7,
  azimuthRotateSpeed: 0.65,
  polarRotateSpeed: 0.55,
} as const;

export interface CloudBankDefinition {
  id: string;
  seed: number;
  position: readonly [number, number, number];
  bounds: readonly [number, number, number];
  segments: number;
  volume: number;
  smallestVolume: number;
  growth: number;
  speed: number;
  opacity: number;
  fade: number;
  color: string;
  concentrate: "random" | "inside" | "outside";
}

export const CLOUD_CONFIG = {
  textureUrl: "/textures/cloud.png",
  /** Per-tier puff density multiplier so every 360° bank stays balanced on phones. */
  segmentScaleByTier: {
    mobile: 0.5,
    tablet: 0.75,
    desktop: 1.0,
  } satisfies Record<DeviceTier, number>,
  /** Safe upper bound for the shared instanced mesh buffer. */
  instanceLimit: 640,
  /** Gentle rotational drift (radians/second) for living atmosphere. */
  outerDriftSpeed: 0.004,
  highDriftSpeed: -0.0028,
  /**
   * Pastel cumulus banks inspired by the pmndrs clouds example:
   * crisp pure white puffs, soft enveloping peach-cream clouds, and delicate
   * blush-rose accents arranged around open clearings for future content.
   */
  banks: [
    // Luminous white hero puffs framing the misty open sky.
    {
      id: "hero-white-center",
      seed: 1,
      position: [1, 1.5, -24],
      bounds: [7, 4.5, 4],
      segments: 26,
      volume: 11,
      smallestVolume: 0.35,
      growth: 4,
      speed: 0.1,
      opacity: 0.88,
      fade: 10,
      color: "#ffffff",
      concentrate: "inside",
    },
    {
      id: "hero-white-east",
      seed: 7,
      position: [24, 6.5, -20],
      bounds: [9, 5, 5],
      segments: 26,
      volume: 12,
      smallestVolume: 0.35,
      growth: 4,
      speed: 0.1,
      opacity: 0.86,
      fade: 12,
      color: "#fcfdff",
      concentrate: "inside",
    },

    // Warm apricot / peach enveloping cloud veil (left & behind central clearing).
    {
      id: "peach-veil-west",
      seed: 19,
      position: [-24, 2, -26],
      bounds: [20, 12, 12],
      segments: 38,
      volume: 20,
      smallestVolume: 0.5,
      growth: 5,
      speed: 0.08,
      opacity: 0.56,
      fade: 18,
      color: "#ffe1cb",
      concentrate: "outside",
    },
    {
      id: "peach-glow-lower-center",
      seed: 29,
      position: [-2, -4.5, -29],
      bounds: [11, 5, 6],
      segments: 24,
      volume: 13,
      smallestVolume: 0.4,
      growth: 4.5,
      speed: 0.09,
      opacity: 0.55,
      fade: 14,
      color: "#ffdfc2",
      concentrate: "random",
    },

    // Delicate blush / rose-pink sculpted accent clouds.
    {
      id: "rose-puff-upper-west",
      seed: 41,
      position: [-16, 12, -24],
      bounds: [11, 3.5, 5],
      segments: 24,
      volume: 10,
      smallestVolume: 0.35,
      growth: 4,
      speed: 0.1,
      opacity: 0.56,
      fade: 12,
      color: "#ff9fa8",
      concentrate: "outside",
    },
    {
      id: "rose-puff-lower-west",
      seed: 53,
      position: [-11, -3.5, -18],
      bounds: [4.5, 6.5, 4],
      segments: 24,
      volume: 9.5,
      smallestVolume: 0.32,
      growth: 4,
      speed: 0.11,
      opacity: 0.66,
      fade: 12,
      color: "#f699aa",
      concentrate: "inside",
    },
    {
      id: "blush-accent-east",
      seed: 67,
      position: [38, -2, 8],
      bounds: [14, 5, 10],
      segments: 24,
      volume: 12,
      smallestVolume: 0.35,
      growth: 4.5,
      speed: 0.09,
      opacity: 0.48,
      fade: 16,
      color: "#f9c4ce",
      concentrate: "outside",
    },
    {
      id: "white-wing-west",
      seed: 79,
      position: [-40, -3, 14],
      bounds: [15, 5, 12],
      segments: 26,
      volume: 12.5,
      smallestVolume: 0.35,
      growth: 4.5,
      speed: 0.09,
      opacity: 0.68,
      fade: 16,
      color: "#ffffff",
      concentrate: "inside",
    },
    {
      id: "horizon-south-soft",
      seed: 91,
      position: [4, -4, 46],
      bounds: [22, 6, 12],
      segments: 28,
      volume: 14,
      smallestVolume: 0.4,
      growth: 4.5,
      speed: 0.08,
      opacity: 0.64,
      fade: 18,
      color: "#fdf6f2",
      concentrate: "outside",
    },

    // Airy lower cloud cushion so orbiting downward feels serene & endless.
    {
      id: "lower-sea-center",
      seed: 103,
      position: [0, -18, 0],
      bounds: [36, 3.5, 36],
      segments: 42,
      volume: 17,
      smallestVolume: 0.45,
      growth: 4,
      speed: 0.06,
      opacity: 0.62,
      fade: 16,
      color: "#faf8f7",
      concentrate: "random",
    },
    {
      id: "lower-sea-peach-north",
      seed: 117,
      position: [-10, -16, -34],
      bounds: [30, 4, 16],
      segments: 28,
      volume: 16,
      smallestVolume: 0.4,
      growth: 4,
      speed: 0.06,
      opacity: 0.52,
      fade: 18,
      color: "#fce6d8",
      concentrate: "random",
    },
    {
      id: "lower-sea-mist-south",
      seed: 131,
      position: [8, -19, 32],
      bounds: [30, 3.5, 16],
      segments: 28,
      volume: 15,
      smallestVolume: 0.4,
      growth: 4,
      speed: 0.06,
      opacity: 0.54,
      fade: 18,
      color: "#eef2f6",
      concentrate: "random",
    },
  ] satisfies CloudBankDefinition[],

  highWisps: [
    {
      id: "upper-wisp-east",
      seed: 151,
      position: [26, 22, -26],
      bounds: [18, 2.5, 10],
      segments: 20,
      volume: 12,
      smallestVolume: 0.35,
      growth: 3.5,
      speed: 0.07,
      opacity: 0.36,
      fade: 18,
      color: "#ffffff",
      concentrate: "outside",
    },
    {
      id: "upper-wisp-west",
      seed: 167,
      position: [-28, 23, -18],
      bounds: [20, 2.8, 11],
      segments: 22,
      volume: 13,
      smallestVolume: 0.35,
      growth: 3.5,
      speed: 0.07,
      opacity: 0.34,
      fade: 18,
      color: "#ffe7d8",
      concentrate: "outside",
    },
    {
      id: "upper-wisp-south",
      seed: 181,
      position: [6, 25, 28],
      bounds: [20, 2.4, 10],
      segments: 18,
      volume: 11,
      smallestVolume: 0.3,
      growth: 3,
      speed: 0.06,
      opacity: 0.32,
      fade: 18,
      color: "#f9edf0",
      concentrate: "outside",
    },
  ] satisfies CloudBankDefinition[],

  /** Distant atmospheric perimeter banks softening the horizon in all directions. */
  midPerimeter: [
    {
      id: "perimeter-far-east",
      seed: 197,
      position: [64, -8, -28],
      bounds: [24, 6, 16],
      segments: 24,
      volume: 17,
      smallestVolume: 0.4,
      growth: 4.5,
      speed: 0.06,
      opacity: 0.44,
      fade: 24,
      color: "#f6f8fb",
      concentrate: "outside",
    },
    {
      id: "perimeter-far-west",
      seed: 211,
      position: [-62, -9, -24],
      bounds: [24, 6, 16],
      segments: 24,
      volume: 17,
      smallestVolume: 0.4,
      growth: 4.5,
      speed: 0.06,
      opacity: 0.44,
      fade: 24,
      color: "#ffe7d7",
      concentrate: "outside",
    },
    {
      id: "perimeter-far-south-east",
      seed: 229,
      position: [46, -12, 44],
      bounds: [22, 5, 14],
      segments: 22,
      volume: 15,
      smallestVolume: 0.35,
      growth: 4,
      speed: 0.06,
      opacity: 0.42,
      fade: 24,
      color: "#f6e5ea",
      concentrate: "outside",
    },
    {
      id: "perimeter-far-south-west",
      seed: 241,
      position: [-48, -12, 42],
      bounds: [22, 5, 14],
      segments: 22,
      volume: 15,
      smallestVolume: 0.35,
      growth: 4,
      speed: 0.06,
      opacity: 0.42,
      fade: 24,
      color: "#f8f4f2",
      concentrate: "outside",
    },
  ] satisfies CloudBankDefinition[],
} as const;

/**
 * Reserved open-air spatial zones for future interactive 3D areas,
 * floating photo/video frames, and camera fly-to navigation.
 * No geometry is rendered for these anchors yet.
 */
export const MEMORIAL_ZONES: Record<
  MemorialZoneAnchor["id"],
  MemorialZoneAnchor
> = {
  sanctuary: {
    id: "sanctuary",
    center: [0, 2, 0],
    cameraPosition: [0, 3.5, 28],
    target: [0, 2, 0],
    clearanceRadius: 16,
  },
  "gallery-east": {
    id: "gallery-east",
    center: [22, 3, -6],
    cameraPosition: [14, 4, 10],
    target: [22, 3, -6],
    clearanceRadius: 10,
  },
  "gallery-west": {
    id: "gallery-west",
    center: [-22, 3, -6],
    cameraPosition: [-14, 4, 10],
    target: [-22, 3, -6],
    clearanceRadius: 10,
  },
  "overlook-north": {
    id: "overlook-north",
    center: [0, 6, -24],
    cameraPosition: [0, 7, -6],
    target: [0, 6, -24],
    clearanceRadius: 10,
  },
  "meadow-south": {
    id: "meadow-south",
    center: [0, 1, 22],
    cameraPosition: [0, 3, 38],
    target: [0, 1, 22],
    clearanceRadius: 10,
  },
};
