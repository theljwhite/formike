import * as THREE from "three";

export const VIEWPORT_BREAKPOINTS = {
  /** Viewports narrower than this (px) are treated as mobile. */
  mobileMaxWidth: 767,
  /** Viewports narrower than or equal to this (px) and wider than mobile are tablet. */
  tabletMaxWidth: 1199,
} as const;

export const SCENE_CONFIG = {
  /** Base canvas clear color matching the serene misty sky to prevent flashes. */
  backgroundColor: "#9cc7e2ff",

  /** Responsive pixel ratio bounds passed to R3F and adjusted by PerformanceMonitor. */
  dpr: {
    min: 1,
    max: 2,
    fallback: 1,
  },

  /** Base camera parameters optimized for landscape and expanded automatically in portrait. */
  camera: {
    baseFov: 50,
    maxPortraitFov: 74,
    referenceAspect: 16 / 9,
    near: 0.25,
    far: 600,
    position: [0, 3.5, 28] as const,
    target: [0, 2, 0] as const,
  },

  /** WebGLRenderer options applied to the primary canvas. */
  gl: {
    antialias: true,
    alpha: false,
    powerPreference: "high-performance" as WebGLPowerPreference,
    toneMapping: THREE.ACESFilmicToneMapping,
    toneMappingExposure: 1.0,
  },

  /** Reference viewport width in world units for responsive 3D model scaling. */
  responsiveRig: {
    referenceWidth: 10,
    minScale: 0.55,
    maxScale: 1.25,
  },

  /** Layering order between the fullscreen WebGL canvas and HTML overlay shell. */
  layers: {
    canvas: 0,
    overlay: 10,
  },
} as const;
