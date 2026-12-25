"use client";

import { useMemo } from "react";
import { Text } from "@react-three/drei";

export interface CurvedArcTextProps {
  /** Text rendered along the circular arc. */
  text: string;
  /** Arc radius in world units from the center of the cloud. */
  radius: number;
  /** Places text along the upper arch or lower curve, both reading left-to-right upright. */
  placement: "top" | "bottom";
  /** Font size in world units. */
  fontSize?: number;
  /** Optional custom font URL (e.g. "/fonts/my-cloud-font.ttf"). */
  font?: string;
  /** Font weight used when supported by the active font. */
  fontWeight?: number | string;
  /** Main glyph color. */
  color?: string;
  /** Soft halo color keeping white lettering readable against bright clouds. */
  outlineColor?: string;
  outlineWidth?: number;
  outlineBlur?: number;
  outlineOpacity?: number;
  /** Additional spacing factor between characters (1 = default). */
  letterSpacing?: number;
  /** Z offset relative to the parent billboard plane. */
  zOffset?: number;
  renderOrder?: number;
}

interface GlyphPlacement {
  key: string;
  char: string;
  x: number;
  y: number;
  rotationZ: number;
}

/**
 * Lightweight proportional glyph advance estimate so letters like `i`, `l`,
 * `M`, and spaces sit harmoniously along a circular arc across fonts.
 */
function estimateGlyphAdvance(char: string): number {
  if (char === " ") return 0.36;
  if ("ijlI.,'!:;|".includes(char)) return 0.28;
  if ("ftr()[]".includes(char)) return 0.4;
  if ("mwMW".includes(char)) return 0.86;
  if ("ABCDEFGHKLNOPQRSTUVXYZ".includes(char)) return 0.68;
  if ("kscvxz".includes(char)) return 0.52;
  return 0.58;
}

/**
 * Renders text wrapped smoothly along a 2D circular arc using Drei's `<Text>`
 * (Troika SDF), keeping both top and bottom arcs upright and left-to-right.
 */
export function CurvedArcText({
  text,
  radius,
  placement,
  fontSize = 1.05,
  font,
  fontWeight = 500,
  color = "#ffffff",
  outlineColor = "#5b8ec4",
  outlineWidth = 0.03,
  outlineBlur = 0.16,
  outlineOpacity = 0.65,
  letterSpacing = 1.18,
  zOffset = 0.45,
  renderOrder = 3,
}: CurvedArcTextProps) {
  const glyphs = useMemo<GlyphPlacement[]>(() => {
    const chars = Array.from(text);
    if (chars.length === 0 || radius <= 0) {
      return [];
    }

    const advances = chars.map(
      (char) => estimateGlyphAdvance(char) * fontSize * letterSpacing,
    );
    const totalArcLength = advances.reduce((sum, value) => sum + value, 0);
    const totalAngle = totalArcLength / radius;
    const isTop = placement === "top";
    const centerAngle = isTop ? Math.PI / 2 : -Math.PI / 2;

    let cursor = 0;
    return chars.reduce<GlyphPlacement[]>((acc, char, index) => {
      const advance = advances[index];
      const glyphCenterDist = cursor + advance / 2;
      cursor += advance;

      if (char === " ") {
        return acc;
      }

      const angleOffset = glyphCenterDist / radius - totalAngle / 2;
      const angle = isTop
        ? centerAngle - angleOffset
        : centerAngle + angleOffset;

      acc.push({
        key: `${placement}-${index}-${char}`,
        char,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        rotationZ: isTop ? angle - Math.PI / 2 : angle + Math.PI / 2,
      });

      return acc;
    }, []);
  }, [fontSize, letterSpacing, placement, radius, text]);

  return (
    <group name={`curved-arc-text-${placement}`} position={[0, 0, zOffset]}>
      {glyphs.map((glyph) => (
        <Text
          key={glyph.key}
          position={[glyph.x, glyph.y, 0]}
          rotation={[0, 0, glyph.rotationZ]}
          font={font}
          fontSize={fontSize}
          fontWeight={fontWeight}
          color={color}
          anchorX="center"
          anchorY="middle"
          outlineWidth={outlineWidth}
          outlineColor={outlineColor}
          outlineBlur={outlineBlur}
          outlineOpacity={outlineOpacity}
          renderOrder={renderOrder}
          material-depthWrite={false}
        >
          {glyph.char}
        </Text>
      ))}
    </group>
  );
}
