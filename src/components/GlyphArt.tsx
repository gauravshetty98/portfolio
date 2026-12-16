"use client";

import { useEffect, useRef } from "react";
import type * as THREE_NS from "three";
import type { Overlay, Stroke } from "./glyph/types";
import type { Painter } from "./glyph/painters2d";
import type { Scene, Three } from "./glyph/scenes3d";

/**
 * ASCII thumbnails for featured projects.
 *
 * A motif is either a three.js scene or a flat 2D painter. Each frame it is
 * rendered at low resolution and every pixel becomes one character: outlines
 * (Sobel edges) get direction-matched glyphs  / \ | _ , surfaces get a
 * brightness ramp, pure red becomes the site's accent colour, and overlays add
 * literal text labels. Scrambles in like the hero text when scrolled into view;
 * animates while hovered. three.js is loaded lazily and only for 3D motifs.
 * Respects prefers-reduced-motion.
 */

export type GlyphMotif = "loss-curve" | "cart" | "hacker";

export const GLYPH_CAPTIONS: Record<GlyphMotif, string> = {
  "loss-curve": "L(θ) ↓",
  cart: "p(item | cart)",
  hacker: "x + ε·sign(∇x L)",
};

type Loader =
  | { kind: "3d"; load: () => Promise<(T: Three) => Scene> }
  | { kind: "2d"; load: () => Promise<Painter> };

const MOTIFS: Record<GlyphMotif, Loader> = {
  "loss-curve": { kind: "2d", load: async () => (await import("./glyph/painters2d")).lossCurve },
  cart: { kind: "3d", load: async () => (await import("./glyph/scenes3d")).cart },
  hacker: { kind: "2d", load: async () => (await import("./glyph/painters2d")).hacker },
};

const RAMP = " .:-=+*#%@";
const SCRAMBLE = "!<>-_\\/[]{}—=+*^?#@$%&";
const CELL_W = 5;
const CELL_H = 9;
const FONT_SIZE = 8.5;
const EDGE_THRESHOLD = 0.32;
const SUPERSAMPLE = 3;

/** One renderable frame source, 2D or 3D. */
interface Source {
  resize: (w: number, h: number, cols: number, rows: number) => void;
  render: (t: number) => CanvasImageSource;
  overlays?: (t: number, cols: number, rows: number) => Overlay[];
  noise?: (t: number) => number;
  strokes?: (t: number, w: number, h: number) => Stroke[];
  /** Flat diagrams: skip outline detection, strokes carry the lines */
  flat?: boolean;
  dispose: () => void;
}

async function createSource(motif: GlyphMotif): Promise<Source> {
  const m = MOTIFS[motif];
  if (m.kind === "2d") {
    const painter = await m.load();
    const c = document.createElement("canvas");
    const pctx = c.getContext("2d")!;
    let W = 1;
    let H = 1;
    return {
      resize: (w, h) => {
        W = w;
        H = h;
        c.width = Math.max(1, Math.round(w * 2));
        c.height = Math.max(1, Math.round(h * 2));
      },
      render: (t) => {
        pctx.setTransform(2, 0, 0, 2, 0, 0);
        pctx.fillStyle = "#000";
        pctx.fillRect(0, 0, W, H);
        painter.paint(pctx, W, H, t);
        return c;
      },
      overlays: painter.overlays,
      noise: painter.noise,
      strokes: painter.strokes,
      flat: true,
      dispose: () => {},
    };
  }

  const [T, build] = await Promise.all([import("three"), m.load()]);
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  const s = build(T);
  return {
    resize: (w, h, cols, rows) => {
      renderer.setSize(cols * SUPERSAMPLE, rows * SUPERSAMPLE, false);
      s.camera.aspect = w / Math.max(1, h);
      s.camera.updateProjectionMatrix();
    },
    render: (t) => {
      s.update(t);
      renderer.render(s.scene, s.camera);
      return renderer.domElement;
    },
    overlays: s.overlays,
    noise: s.noise,
    // 3D wire lines, projected through the scene camera into CSS px
    strokes: s.lines
      ? (t, w, h) => {
          const v = new T.Vector3();
          return s.lines!(t).map((l) => ({
            ...l,
            pts: l.pts.map(([x, y, z]) => {
              v.set(x, y, z).project(s.camera);
              return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h] as [number, number];
            }),
          }));
        }
      : undefined,
    dispose: () => {
      s.scene.traverse((o) => {
        const mesh = o as THREE_NS.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE_NS.Material | THREE_NS.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export function GlyphArt({ motif, active = false }: { motif: GlyphMotif; active?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
    canvasRef.current?.dispatchEvent(new Event("glyph:active"));
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let source: Source | null = null;
    const sample = document.createElement("canvas");
    const sctx = sample.getContext("2d", { willReadFrequently: true })!;

    let cols = 0;
    let rows = 0;
    let w = 0;
    let h = 0;
    let revealAt = new Float32Array(0);
    let revealStart = reduced ? 0 : -1;
    let t = 0;
    let last = performance.now();
    let raf = 0;
    let visible = false;
    let ready = false;
    let lumGrid = new Float32Array(0);
    let redGrid = new Uint8Array(0);
    let edgeGrid: string[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(1, Math.floor(w / CELL_W));
      rows = Math.max(1, Math.floor(h / CELL_H));
      sample.width = cols;
      sample.height = rows;
      revealAt = new Float32Array(cols * rows);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453;
          revealAt[r * cols + c] = (c / cols) * 700 + (n - Math.floor(n)) * 500;
        }
      source?.resize(w, h, cols, rows);
    };

    const renderFrame = () => {
      if (!source) return;
      const img = source.render(t);
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = "high";
      sctx.fillStyle = "#000";
      sctx.fillRect(0, 0, cols, rows);
      sctx.drawImage(img, 0, 0, cols, rows);
      const px = sctx.getImageData(0, 0, cols, rows).data;
      lumGrid = new Float32Array(cols * rows);
      redGrid = new Uint8Array(cols * rows);
      for (let k = 0; k < cols * rows; k++) {
        const R = px[k * 4] / 255;
        const G = px[k * 4 + 1] / 255;
        const B = px[k * 4 + 2] / 255;
        const isRed = R > 0.3 && R > G * 2.2 && R > B * 2.2;
        redGrid[k] = isRed ? 1 : 0;
        lumGrid[k] = isRed ? 0.35 + 0.65 * R : 0.2126 * R + 0.7152 * G + 0.0722 * B; // shaded red keeps its form
      }
      edgeGrid = new Array(cols * rows).fill("");
      const L = (c: number, r: number) =>
        lumGrid[Math.min(rows - 1, Math.max(0, r)) * cols + Math.min(cols - 1, Math.max(0, c))];
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          if (source.flat) continue; // diagrams draw their own lines; no outline detection
          // Sobel edges -> direction-matched characters (outlines carry the shape)
          const gx = L(c + 1, r - 1) + 2 * L(c + 1, r) + L(c + 1, r + 1) - L(c - 1, r - 1) - 2 * L(c - 1, r) - L(c - 1, r + 1);
          const gy = L(c - 1, r + 1) + 2 * L(c, r + 1) + L(c + 1, r + 1) - L(c - 1, r - 1) - 2 * L(c, r - 1) - L(c + 1, r - 1);
          if (Math.hypot(gx, gy * (CELL_W / CELL_H)) < EDGE_THRESHOLD) continue;
          const a = ((Math.atan2(gy / CELL_H, gx / CELL_W) * 180) / Math.PI + 180) % 180;
          edgeGrid[r * cols + c] = a < 22.5 || a >= 157.5 ? "|" : a < 67.5 ? "/" : a < 112.5 ? "_" : "\\";
        }
      ready = true;
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      if (!ready) return;
      const elapsed = revealStart < 0 ? -1 : now - revealStart;
      if (elapsed < 0) return;
      const styles = getComputedStyle(canvas);
      const fg = styles.getPropertyValue("--foreground").trim() || "#fafafa";
      const accent = styles.getPropertyValue("--accent").trim() || "#60a5fa";
      ctx.font = `${FONT_SIZE}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textBaseline = "top";
      const noise = source?.noise?.(t) ?? 0;
      const ox = (w - cols * CELL_W) / 2;
      const oy = (h - rows * CELL_H) / 2;

      // Literal text overlays take over their cells.
      const over = new Map<number, { ch: string; accent: boolean; alpha: number }>();
      for (const o of source?.overlays?.(t, cols, rows) ?? []) {
        const chars = Array.from(o.text);
        const r = Math.round(o.y * (rows - 1));
        const base = Math.round(o.x * cols);
        const c0 = o.align === "center" ? Math.round(base - chars.length / 2) : o.align === "right" ? base - chars.length : base;
        chars.forEach((ch, j) => {
          const c = c0 + j;
          if (r >= 0 && r < rows && c >= 0 && c < cols)
            over.set(r * cols + c, { ch, accent: !!o.accent, alpha: o.alpha ?? 0.95 });
        });
      }

      // Vector strokes: walk each segment cell by cell, glyph from its direction.
      const strokeCells = new Map<number, { ch: string; accent: boolean; alpha: number; under: boolean }>();
      for (const st of source?.strokes?.(t, w, h) ?? []) {
        const pts = st.closed ? [...st.pts, st.pts[0]] : st.pts;
        let count = 0;
        const put = (x: number, y: number, ch: string) => {
          const c = Math.floor((x - ox) / CELL_W);
          const r = Math.floor((y - oy) / CELL_H);
          if (r < 0 || r >= rows || c < 0 || c >= cols) return;
          strokeCells.set(r * cols + c, { ch, accent: !!st.accent, alpha: st.alpha ?? 0.9, under: !!st.under });
        };
        let prevDir = "";
        for (let i = 0; i < pts.length - 1; i++) {
          const [x1, y1] = pts[i];
          const [x2, y2] = pts[i + 1];
          const dx = x2 - x1;
          const dy = y2 - y1;
          const deg = (((Math.atan2(dy, dx) * 180) / Math.PI) % 180 + 180) % 180;
          const dir = deg < 22.5 || deg >= 157.5 ? "-" : deg < 67.5 ? "\\" : deg < 112.5 ? "|" : "/";
          const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx) / CELL_W, Math.abs(dy) / CELL_H) * 2));
          let lastCell = -1;
          for (let j = 0; j <= steps; j++) {
            const x = x1 + (dx * j) / steps;
            const y = y1 + (dy * j) / steps;
            const cell = Math.floor((y - oy) / CELL_H) * cols + Math.floor((x - ox) / CELL_W);
            if (cell === lastCell) continue;
            lastCell = cell;
            count++;
            if (st.dashed && count % 4 >= 2) continue;
            let ch = dir;
            if (dir === "-") {
              const fy = ((y - oy) / CELL_H) % 1;
              ch = fy > 0.62 ? "_" : "-";
            }
            if (j === 0 && i > 0 && prevDir && prevDir !== dir && (prevDir === "|" || dir === "|") && (prevDir === "-" || dir === "-"))
              ch = "+";
            put(x, y, ch);
          }
          prevDir = dir;
        }
        if (st.head && pts.length > 1) {
          const [x1, y1] = pts[pts.length - 2];
          const [x2, y2] = pts[pts.length - 1];
          const a = Math.atan2(y2 - y1, x2 - x1);
          const ch = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) * 0.8 ? (Math.cos(a) > 0 ? ">" : "<") : Math.sin(a) > 0 ? "v" : "^";
          put(x2, y2, ch);
        }
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const k = r * cols + c;
          const sc = strokeCells.get(k);
          // "under" strokes (wires behind solid objects) only show where nothing is drawn
          const ov = over.get(k) ?? (redGrid[k] || (sc?.under && lumGrid[k] > 0.22) ? undefined : sc);
          const isRed = redGrid[k] === 1;
          const lum = lumGrid[k];
          const edge = edgeGrid[k];
          const reveal = revealAt[k];
          let ch: string;
          let color = fg;
          let alpha: number;

          if (elapsed < reveal) {
            if (elapsed < reveal - 350 || (lum < 0.04 && !ov)) continue;
            ch = SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
            alpha = 0.3;
          } else if (ov) {
            if (ov.ch === " ") continue;
            ch = ov.ch;
            color = ov.accent ? accent : fg;
            alpha = ov.alpha;
          } else {
            const level = Math.pow(lum, 0.8);
            ch = edge && !isRed ? edge : RAMP[Math.min(RAMP.length - 1, Math.floor(level * RAMP.length))];
            if (ch === " ") continue;
            alpha = edge && !isRed ? 0.9 : 0.15 + level * 0.6;
            if (isRed) {
              color = accent;
              alpha = 1;
            } else if (noise > 0 && lum > 0.12 && Math.random() < noise) {
              ch = SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
              color = accent;
              alpha = 0.75;
            }
          }
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.fillText(ch, ox + c * CELL_W, oy + r * CELL_H);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const animating = activeRef.current && !reduced;
      if (animating) {
        t += dt / 1000;
        renderFrame();
      } else if (t !== 0) {
        t = 0; // hover ended: back to the idle pose
        renderFrame();
      }
      draw(now);
      const revealing = revealStart >= 0 && now - revealStart < 1300;
      raf = visible && (revealing || animating) ? requestAnimationFrame(loop) : 0;
    };

    const kick = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    const onActive = () => kick();
    canvas.addEventListener("glyph:active", onActive);

    const load = async () => {
      const s = await createSource(motif);
      if (disposed) {
        s.dispose();
        return;
      }
      source = s;
      resize();
      renderFrame();
      if (visible) kick();
      else draw(performance.now());
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      renderFrame();
      draw(performance.now());
    });
    ro.observe(canvas);

    let loading = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading) {
          loading = true;
          void load();
        }
        visible = entry.intersectionRatio >= 0.2;
        if (visible && revealStart < 0) revealStart = performance.now();
        if (visible) kick();
      },
      { threshold: [0, 0.2], rootMargin: "200px 0px" }
    );
    io.observe(canvas);

    const mo = new MutationObserver(() => draw(performance.now()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      canvas.removeEventListener("glyph:active", onActive);
      source?.dispose();
    };
  }, [motif]);

  return <canvas ref={canvasRef} aria-hidden="true" className="block w-full h-full" />;
}

