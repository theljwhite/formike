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
