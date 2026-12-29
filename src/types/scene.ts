export type DeviceTier = "mobile" | "tablet" | "desktop";

export type Orientation = "portrait" | "landscape";

export interface ViewportMetrics {
  width: number;
  height: number;
  aspect: number;
  devicePixelRatio: number;
  tier: DeviceTier;
  orientation: Orientation;
  isTouchDevice: boolean;
}

export type OverlayPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "center"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"
  | "fill";

export type ResponsiveScaleMap = Partial<Record<DeviceTier, number>>;
export type ResponsiveVector3Map = Partial<
  Record<DeviceTier, readonly [number, number, number]>
>;

export type MemorialZoneId =
  | "sanctuary"
  | "gallery-east"
  | "gallery-west"
  | "overlook-north"
  | "meadow-south";

export type CameraInteractionMode = "orbit" | "pan";

export type SkyMood = "daylight" | "golden-hour" | "twilight";

export interface MemorialZoneAnchor {
  id: MemorialZoneId;
  /** World-space center reserved for future interactive models or media. */
  center: readonly [number, number, number];
  /** Default camera position when navigating to this zone. */
  cameraPosition: readonly [number, number, number];
  /** Camera look-at target when navigating to this zone. */
  target: readonly [number, number, number];
  /** Clear sky radius kept open around this zone's center (world units). */
  clearanceRadius: number;
}
