"use client";

import { useEffect, useRef } from "react";
import { basePath } from "@/lib/utils";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const RAMP = " .:-=+*#%@";
const SCR = "!<>-_\\/[]{}=+*^?#@$%&";

/**
 * The profile photo redrawn as characters, in the same style as the project
 * art. The wall behind is masked out, contrast is equalised so the face reads,
 * and it scrambles in when scrolled into view. Hover sweeps an accent scan
 * line. With reduced motion it draws once, fully formed.
 */
export function AsciiPortrait({ cols = 84 }: { cols?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [wrapRef, seen] = useInView<HTMLDivElement>(0.2);
  const hover = useRef(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!seen) return;
    const img = new Image();
    img.src = basePath("/assets/profilepic.jpeg");
    let raf = 0;
    let alive = true;
    img.onload = () => {
      if (!alive) return;
      const rows = Math.round((cols * img.height) / img.width / 1.9);
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d")!;
      o.drawImage(img, 0, 0, cols, rows);
      const d = o.getImageData(0, 0, cols, rows).data;
      const lum = new Float32Array(cols * rows);
      const bg = new Uint8Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) {
        const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
        lum[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      }
      // grow the wall region from the top/side edges: bright pixels whose
      // colour changes only gradually from their neighbour (the wall is a soft
      // gradient; hair and skin edges break the chain)
      const diff = (i: number, j: number) =>
        Math.abs(d[i * 4] - d[j * 4]) + Math.abs(d[i * 4 + 1] - d[j * 4 + 1]) + Math.abs(d[i * 4 + 2] - d[j * 4 + 2]);
      const stack: [number, number][] = [];
      for (let c = 0; c < cols; c++) stack.push([c, c]);
      for (let r = 0; r < rows * 0.7; r++) stack.push([r * cols, r * cols], [r * cols + cols - 1, r * cols + cols - 1]);
      while (stack.length) {
        const [i, from] = stack.pop()!;
        if (bg[i] || lum[i] < 0.5 || diff(i, from) > 45) continue;
        bg[i] = 1;
        const x = i % cols, y = (i / cols) | 0;
        if (x > 0) stack.push([i - 1, i]);
        if (x < cols - 1) stack.push([i + 1, i]);
        if (y > 0) stack.push([i - cols, i]);
        if (y < rows - 1) stack.push([i + cols, i]);
      }
      // equalise the subject's histogram so eyes, brows and beard separate
      const subj: number[] = [];
      for (let i = 0; i < lum.length; i++) if (!bg[i]) subj.push(lum[i]);
      subj.sort((a, b) => a - b);
      const rank = (v: number) => {
        let lo = 0, hi = subj.length;
        while (lo < hi) { const m = (lo + hi) >> 1; if (subj[m] < v) lo = m + 1; else hi = m; }
        return lo / Math.max(1, subj.length - 1);
      };
      for (let i = 0; i < lum.length; i++) if (!bg[i]) lum[i] = rank(lum[i]);

      const cv = canvasRef.current!;
      const dpr = window.devicePixelRatio || 1;
      const CW = 4, CH = 7.6;
      cv.width = cols * CW * dpr;
      cv.height = rows * CH * dpr;
      cv.style.width = `${cols * CW}px`;
      cv.style.aspectRatio = `${cols * CW} / ${rows * CH}`;
      const ctx = cv.getContext("2d")!;
      ctx.scale(dpr, dpr);
      ctx.font = `6.8px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textBaseline = "top";
      const cs = getComputedStyle(cv);
      const fg = cs.getPropertyValue("--foreground").trim() || "#fafafa";
      const accent = cs.getPropertyValue("--accent").trim() || "#60a5fa";
      const order = Array.from({ length: cols * rows }, (_, i) => Math.random() * 0.7 + ((i / cols) | 0) / rows * 0.3);
      const t0 = performance.now();

      const draw = (now: number) => {
        const t = (now - t0) / 1000;
        const reveal = reduced ? 1.2 : Math.min(1.2, t / 1.4);
        ctx.clearRect(0, 0, cols * CW, rows * CH);
        const scan = ((t * 0.35) % 1.4) - 0.2; // hover scan line
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const i = y * cols + x;
            if (bg[i]) continue;
            const v = lum[i];
            let ch = RAMP[Math.min(RAMP.length - 1, Math.floor(v * (RAMP.length - 1) + 0.5))];
            if (ch === " ") ch = ".";
            let color = fg;
            let alpha = 0.25 + 0.75 * v;
            if (order[i] > reveal) continue;
            if (order[i] > reveal - 0.12) { ch = SCR[(Math.random() * SCR.length) | 0]; color = accent; }
            if (hover.current && Math.abs(y / rows - scan) < 0.025) { color = accent; alpha = 1; }
            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            ctx.fillText(ch, x * CW, y * CH);
          }
        }
        ctx.globalAlpha = 1;
        if (reveal < 1.2 || hover.current) raf = requestAnimationFrame(draw);
        else raf = 0;
      };
      raf = requestAnimationFrame(draw);
      const el = cv;
      el.onmouseenter = () => { if (reduced) return; hover.current = true; if (!raf) raf = requestAnimationFrame(draw); };
      el.onmouseleave = () => { hover.current = false; };
    };
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [seen, cols, reduced]);

  return (
    <div ref={wrapRef}>
      <canvas ref={canvasRef} className="block max-w-full h-auto" aria-label="Portrait of Gaurav Shetty in ASCII" role="img" />
    </div>
  );
}
