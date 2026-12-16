/** Literal text placed on the ASCII grid (positions are 0..1 of the art area). */
export interface Overlay {
  x: number;
  y: number;
  text: string;
  align?: "left" | "center" | "right";
  accent?: boolean;
  /** 0..1, default 0.95 */
  alpha?: number;
}

/** A vector line drawn straight onto the grid with direction-matched glyphs. Points in CSS px. */
export interface Stroke {
  pts: [number, number][];
  closed?: boolean;
  dashed?: boolean;
  /** Arrowhead at the last point */
  head?: boolean;
  accent?: boolean;
  /** 0..1, default 0.9 */
  alpha?: number;
  /** Hidden wherever something solid is rendered (e.g. wires behind an object) */
  under?: boolean;
}
