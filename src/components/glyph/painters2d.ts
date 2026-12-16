import type { Overlay, Stroke } from "./types";

/**
 * Flat diagrams for the ASCII renderer. Each painter draws white-on-black shapes
 * in screen space (w × h CSS px); the renderer turns brightness into characters
 * and traces outlines. Pure red (#f00) is drawn in the site's accent colour.
 * Labels go in `overlays` so they stay crisp, literal text on the grid.
 */
export interface Painter {
  /** Filled shapes (raster). Lines belong in `strokes`. */
  paint: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void;
  strokes?: (t: number, w: number, h: number) => Stroke[];
  overlays?: (t: number, cols: number, rows: number) => Overlay[];
  noise?: (t: number) => number;
}

const RED = "#ff0000";

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* ── Loss Function Generator ─────────────────────────────────────────── */

/** Training curve: shaded area under a smooth loss curve, dotted grid, best-epoch marker. */
const LC = { L: 0.14, R: 0.9, T: 0.14, B: 0.8 };
const trainLoss = (s: number) => 0.05 + 0.84 * Math.exp(-3.6 * s);
const valLoss = (s: number) => trainLoss(s) + 0.05 + 0.2 * Math.max(0, s - 0.45) ** 2 * 3;
const curvePt = (s: number, f: (s: number) => number, w: number, h: number): [number, number] => [
  (LC.L + (LC.R - LC.L) * s) * w,
  (LC.B - (LC.B - LC.T) * f(s)) * h,
];
const curve = (f: (s: number) => number, w: number, h: number, upTo = 1) =>
  Array.from({ length: Math.max(2, Math.round(120 * upTo) + 1) }, (_, i) => curvePt((i / 120), f, w, h));
/** idle: full curve; hover: draws itself left to right, holds, repeats */
const lcProgress = (t: number) => (t === 0 ? 1 : Math.min(1, ((t % 5) / 3.2)));
const BEST = (() => {
  let b = 0;
  for (let i = 1; i <= 200; i++) if (valLoss(i / 200) < valLoss(b / 200)) b = i;
  return b / 200;
})();

export const lossCurve: Painter = {
  paint(ctx, w, h, t) {
    const p = lcProgress(t);
    const pts = curve(trainLoss, w, h, p);
    // area under the train curve, bright at the curve fading to the axis
    const g = ctx.createLinearGradient(0, LC.T * h, 0, LC.B * h);
    g.addColorStop(0, "rgba(255,255,255,0.42)");
    g.addColorStop(0.55, "rgba(255,255,255,0.16)");
    g.addColorStop(1, "rgba(255,255,255,0.03)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], LC.B * h);
    pts.forEach(([x, y]) => ctx.lineTo(x, y + 6));
    ctx.lineTo(pts[pts.length - 1][0], LC.B * h);
    ctx.closePath();
    ctx.fill();
    const [x, y] = pts[pts.length - 1];
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  },
  strokes: (t, w, h) => {
    const p = lcProgress(t);
    const [bx2] = curvePt(BEST, valLoss, w, h);
    const out: Stroke[] = [
      { pts: [[LC.L * w, LC.T * h - 6], [LC.L * w, LC.B * h], [LC.R * w + 6, LC.B * h]], alpha: 0.5 },
      { pts: curve(valLoss, w, h, p), dashed: true, alpha: 0.5 },
      { pts: curve(trainLoss, w, h, p), alpha: 1 },
    ];
    if (p >= BEST) out.push({ pts: [[bx2, curvePt(BEST, valLoss, w, h)[1] + 10], [bx2, LC.B * h - 4]], dashed: true, alpha: 0.35 });
    return out;
  },
  overlays: (t, cols, rows) => {
    const p = lcProgress(t);
    const out: Overlay[] = [];
    // dotted grid
    for (let gy = 1; gy <= 3; gy++)
      for (let c = Math.ceil(LC.L * cols) + 3; c < LC.R * cols; c += 4)
        out.push({ x: c / cols, y: LC.B - ((LC.B - LC.T) * gy) / 4, text: "·", alpha: 0.22 });
    out.push(
      { x: LC.L - 0.02, y: LC.T, text: "1.0", align: "right", alpha: 0.45 },
      { x: LC.L - 0.02, y: (LC.T + LC.B) / 2, text: "0.5", align: "right", alpha: 0.45 },
      { x: LC.L - 0.02, y: LC.B, text: "0", align: "right", alpha: 0.45 },
      { x: LC.L, y: 0.04, text: "loss", align: "left", alpha: 0.6 },
      { x: (LC.L + LC.R) / 2, y: 0.92, text: "epochs →", align: "center", alpha: 0.6 },
    );
    if (p >= BEST) out.push({ x: LC.L + (LC.R - LC.L) * BEST, y: LC.B - (LC.B - LC.T) * valLoss(BEST) - 2.2 / rows, text: "best", align: "center", alpha: 0.75 });
    const epoch = Math.round(p * 100);
    const read = `epoch ${String(epoch).padStart(3, " ")}  loss ${trainLoss(p).toFixed(3)}`;
    out.push({ x: LC.R, y: 0.04, text: read, align: "right", accent: t !== 0, alpha: t !== 0 ? 0.95 : 0.55 });
    out.push({ x: LC.R + 0.01, y: LC.B - (LC.B - LC.T) * valLoss(1) - 1.1 / rows, text: "val", align: "right", alpha: 0.5 });
    return out;
  },
};

/** Maps a design box (bw × bh units) into the card, centered, aspect preserved. */
function fit(w: number, h: number, bw: number, bh: number) {
  const s = Math.min(w / bw, h / bh);
  const ox = (w - bw * s) / 2, oy = (h - bh * s) / 2;
  const P = (x: number, y: number): [number, number] => [ox + x * s, oy + y * s];
  return { s, P, U: (x: number, y: number) => [(ox + x * s) / w, (oy + y * s) / h] as [number, number] };
}
/* ── Adversarial: hooded hacker behind a laptop, code rain behind ────── */
const HK = { bw: 1.6, bh: 1 };
function inPoly(pts: [number, number][], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const quad = (p0: [number, number], c: [number, number], p1: [number, number], n = 8) =>
  Array.from({ length: n }, (_, i) => {
    const u = (i + 1) / n;
    return [
      (1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * c[0] + u * u * p1[0],
      (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * c[1] + u * u * p1[1],
    ] as [number, number];
  });
/** Hood + shoulders outline in design units. */
const HOOD: [number, number][] = (() => {
  const segs: [[number, number], [number, number]][] = [
    [[0.36, 0.74], [0.54, 0.68]],
    [[0.5, 0.5], [0.57, 0.3]],
    [[0.63, 0.09], [0.8, 0.08]],
    [[0.97, 0.09], [1.03, 0.3]],
    [[1.1, 0.5], [1.06, 0.68]],
    [[1.24, 0.74], [1.3, 1.0]],
  ];
  const pts: [number, number][] = [[0.3, 1.0]];
  for (const [c, p] of segs) pts.push(...quad(pts[pts.length - 1], c, p));
  return pts;
})();
function hoodPath(P: (x: number, y: number) => [number, number]) {
  const path = new Path2D();
  HOOD.forEach(([x, y], i) => (i ? path.lineTo(...P(x, y)) : path.moveTo(...P(x, y))));
  path.closePath();
  return path;
}
const LID = { x0: 0.56, x1: 1.04, top: 0.62, bot: 0.95 };

export const hacker: Painter = {
  paint(ctx, w, h, t) {
    const { P, s } = fit(w, h, HK.bw, HK.bh);
    const path = hoodPath(P);
    // hood: lit from the top-right, falling off into shadow
    const g = ctx.createLinearGradient(...P(1.1, 0.1), ...P(0.4, 1));
    g.addColorStop(0, "rgba(255,255,255,0.3)");
    g.addColorStop(0.5, "rgba(255,255,255,0.15)");
    g.addColorStop(1, "rgba(255,255,255,0.06)");
    ctx.fillStyle = g;
    ctx.fill(path);
    // face: a dark void, faint screen glow on the chin
    const [fx, fy] = P(0.8, 0.4);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(fx, fy, 0.13 * s, 0.17 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#000";
    ctx.fill();
    ctx.clip();
    const glow = ctx.createLinearGradient(0, fy + 0.17 * s, 0, fy - 0.02 * s);
    const pulse = t === 0 ? 0.16 : 0.16 + 0.08 * Math.abs(Math.sin(t * 2.4));
    glow.addColorStop(0, `rgba(255,255,255,${pulse})`);
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(fx - 0.13 * s, fy - 0.17 * s, 0.26 * s, 0.34 * s);
    ctx.restore();
    // laptop lid (seen from behind)
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.moveTo(...P(LID.x0 + 0.03, LID.top));
    ctx.lineTo(...P(LID.x1 - 0.03, LID.top));
    ctx.lineTo(...P(LID.x1, LID.bot));
    ctx.lineTo(...P(LID.x0, LID.bot));
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fill();
  },
  strokes: (_t, w, h) => {
    const { P } = fit(w, h, HK.bw, HK.bh);
    const L = (pts: [number, number][], extra: Partial<Stroke> = {}): Stroke => ({ pts: pts.map(([x, y]) => P(x, y)), alpha: 0.9, ...extra });
    const face: [number, number][] = Array.from({ length: 25 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return [0.8 + Math.cos(a) * 0.14, 0.4 + Math.sin(a) * 0.18];
    });
    return [
      L(HOOD.filter(([, y]) => y < 0.99), { alpha: 0.9 }),
      // inner fold of the hood around the face
      L(quad([0.62, 0.5], [0.6, 0.2], [0.8, 0.17], 8).concat(quad([0.8, 0.17], [1.0, 0.2], [0.98, 0.5], 8)), { alpha: 0.4 }),
      L(face, { alpha: 0.55 }),
      L([[LID.x0 + 0.03, LID.top], [LID.x1 - 0.03, LID.top], [LID.x1, LID.bot], [LID.x0, LID.bot]], { closed: true, alpha: 1 }),
      L([[0.08, 0.95], [1.52, 0.95]], { alpha: 0.5 }),
    ];
  },
  overlays: (t, cols, rows) => {
    const out: Overlay[] = [];
    const { s: sc, P: toPx } = fit(cols * 5, rows * 9, HK.bw, HK.bh);
    const [ox0, oy0] = toPx(0, 0);
    const inside = (x: number, y: number) => {
      const dx = (x * cols * 5 - ox0) / sc, dy = (y * rows * 9 - oy0) / sc;
      return inPoly(HOOD, dx, dy) || (dx > LID.x0 - 0.03 && dx < LID.x1 + 0.03 && dy > LID.top - 0.03);
    };
    // code rain in the background: falls while hovered
    const rnd = seeded(9);
    const glyphs = "0101011ε";
    const { U } = fit(cols * 5, rows * 9, HK.bw, HK.bh);
    const deskY = U(0, 0.95)[1];
    for (let c = 1; c < cols; c += 2) {
      const speed = 6 + rnd() * 10;
      const len = 5 + Math.floor(rnd() * 10);
      const offset = rnd() * (rows + len);
      const head = Math.floor((offset + t * speed) % (rows + len));
      for (let k = 0; k < len; k++) {
        const r = head - k;
        if (r < 0 || r >= rows) continue;
        const x = c / cols, y = r / (rows - 1);
        if (y >= deskY - 0.02 || inside(x, y)) continue;
        if (c * 5 < 48 && r * 9 < 34) continue; // keep the card's number label clear
        const gi = Math.floor(Math.abs(Math.sin(c * 12.9 + r * 78.2 + Math.floor(t * 8) * 3.1)) * glyphs.length);
        out.push({ x, y, text: glyphs[gi], accent: k === 0 && t !== 0, alpha: k === 0 ? 0.75 : 0.35 * (1 - k / len) });
      }
    }
    // eyes catch the screen light while hovered
    if (t !== 0 && Math.sin(t * 1.7) > -0.85) {
      const [ex, ey] = U(0.8, 0.41);
      out.push({ x: ex, y: ey, text: "▪   ▪", align: "center", accent: true });
    }
    const [lx, ly] = U(0.8, 0.8);
    out.push({ x: lx, y: ly, text: "ε", align: "center", accent: true });
    return out;
  },
};
