import type * as THREE_NS from "three";
import type { Overlay, Stroke } from "./types";

/** A wire in 3D (world space); projected and drawn as a stroke. */
export interface Line3 extends Omit<Stroke, "pts"> {
  pts: [number, number, number][];
}

/** three.js scenes for the ASCII renderer. Anything in pure red is drawn in the accent colour. */

export type Three = typeof THREE_NS;

export interface Scene {
  scene: THREE_NS.Scene;
  camera: THREE_NS.PerspectiveCamera;
  /** t = seconds of hover animation so far (0 = idle pose) */
  update: (t: number) => void;
  /** Share of lit cells replaced by accent-coloured noise */
  noise?: (t: number) => number;
  overlays?: (t: number) => Overlay[];
  lines?: (t: number) => Line3[];
}

function baseScene(T: Three) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x000000);
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
  scene.add(new T.AmbientLight(0xffffff, 0.07));
  const key = new T.DirectionalLight(0xffffff, 1.05);
  key.position.set(5, 4, 1.5);
  scene.add(key);
  const rim = new T.DirectionalLight(0xffffff, 0.25);
  rim.position.set(-5, 2, -4);
  scene.add(rim);
  return { scene, camera };
}

const lambert = (T: Three, c = 0xffffff) => new T.MeshLambertMaterial({ color: c });

/* ── Wire shopping cart, products drop in, the recommendation last ───── */
type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

export function cart(T: Three): Scene {
  const { scene, camera } = baseScene(T);
  const group = new T.Group();
  scene.add(group);

  // Basket (x: rear/handle → front, y: up, z: sides). Tapered like a real nesting
  // cart: the floor is shorter and narrower than the rim, the front wall slants.
  const top = { x0: -1.0, x1: 1.2, y: 1.0, z: 0.5 };
  const bot = { x0: -0.9, x1: 0.42, y: 0.25, z: 0.4 };
  const corners = (sz: number) => ({
    tr: [top.x0, top.y, sz * top.z] as V3, tf: [top.x1, top.y, sz * top.z] as V3,
    bf: [bot.x1, bot.y, sz * bot.z] as V3, br: [bot.x0, bot.y, sz * bot.z] as V3,
  });
  const near = corners(1);
  const far = corners(-1);

  type L = { pts: V3[]; alpha: number; mesh?: boolean; closed?: boolean };
  const lines: L[] = [];
  // near side: bold outline + wire mesh
  lines.push({ pts: [near.tr, near.tf, near.bf, near.br], closed: true, alpha: 1 });
  for (let i = 1; i < 10; i++) {
    const u = i / 10;
    lines.push({ pts: [lerp3(near.tr, near.tf, u), lerp3(near.br, near.bf, u)], alpha: 0.3, mesh: true });
  }
  for (const v of [0.34, 0.67]) lines.push({ pts: [lerp3(near.tr, near.br, v), lerp3(near.tf, near.bf, v)], alpha: 0.3, mesh: true });
  // far side: just its outline, faint, so the basket has depth
  lines.push({ pts: [far.tr, far.tf], alpha: 0.5, mesh: true });
  // rim across the top, front and rear edges
  lines.push({ pts: [near.tf, far.tf], alpha: 0.9 }, { pts: [near.tr, far.tr], alpha: 0.9 });

  // handle: posts sweep up and back from the rear corners, a grip across
  const hx = -1.32, hy = 1.32;
  for (const sz of [1, -1]) lines.push({ pts: [[top.x0, top.y, sz * top.z], [hx, hy, sz * (top.z + 0.02)]], alpha: sz > 0 ? 1 : 0.5 });
  lines.push({ pts: [[hx, hy, top.z + 0.06], [hx, hy, -top.z - 0.06]], alpha: 1 });

  // chassis: rear post, base rail narrowing to the front, front strut, lower tray
  const by = -0.08;
  for (const sz of [1, -1]) {
    const a = sz > 0 ? 1 : 0.45;
    const rear: V3 = [-0.92, by, sz * 0.4];
    const front: V3 = [0.92, by, sz * 0.3];
    lines.push({ pts: [[bot.x0, bot.y, sz * bot.z], rear], alpha: a });
    lines.push({ pts: [rear, front], alpha: a });
    lines.push({ pts: [[bot.x1, bot.y, sz * 0.32], front], alpha: a * 0.85 });
    lines.push({ pts: [[-0.86, 0.1, sz * 0.39], [0.5, 0.1, sz * 0.31]], alpha: a * 0.4 }); // tray edge
    // casters: fork + wheel ring
    for (const [x, z] of [[rear[0], rear[2]], [front[0], front[2]]] as [number, number][]) {
      const r = 0.11;
      const cy = by - 0.16;
      lines.push({ pts: [[x, by, z], [x + 0.04, cy, z]], alpha: a * 0.8 });
      lines.push({ pts: Array.from({ length: 17 }, (_, i) => [x + 0.04 + Math.cos((i / 16) * Math.PI * 2) * r, cy + Math.sin((i / 16) * Math.PI * 2) * r, z] as V3), alpha: a });
    }
  }

  // see-through basket body: a faint fill that gives the cart a solid silhouette
  const shell = new T.MeshBasicMaterial({ color: 0x1e1e1e, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false });
  const quad = (a: V3, b: V3, c: V3, d: V3) => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
    const m = new T.Mesh(g, shell);
    m.renderOrder = 2; // drawn over the products, which stay visible through it
    group.add(m);
  };
  quad(near.tr, near.tf, near.bf, near.br);

  // Products: each falls in turn; tall enough to poke above the rim
  const prod = (geo: THREE_NS.BufferGeometry, mat: THREE_NS.Material, x: number, rest: number, z: number, at: number, ry: number) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, rest, z);
    m.rotation.y = ry;
    group.add(m);
    return { m, rest, at, ry };
  };
  const items = [
    prod(new T.BoxGeometry(0.46, 0.95, 0.18), lambert(T, 0xf2f2f2), -0.55, bot.y + 0.475, -0.05, 0.2, 0.1), // cereal box
    prod(new T.CylinderGeometry(0.1, 0.1, 1.0, 16), lambert(T, 0xe0e0e0), -0.1, bot.y + 0.5, 0.1, 0.75, 0), // bottle
    prod(new T.BoxGeometry(0.36, 0.8, 0.3), lambert(T, 0xbdbdbd), 0.22, bot.y + 0.4, -0.1, 1.25, 0.3), // carton
  ];
  const rec = prod(new T.BoxGeometry(0.32, 0.32, 0.32), lambert(T, 0xff0000), 0.62, 0.98, 0.05, 2.1, -0.35);
  const all = [...items, rec];
  const PERIOD = 5.2;
  const fall = (it: (typeof all)[number], t: number) => {
    const lt = (t % PERIOD) - it.at;
    if (lt < 0) return { y: 99, spin: 0 }; // not dropped yet (off screen)
    const y = Math.max(it.rest, it.rest + 1.8 - 5.5 * lt * lt);
    const bounce = y === it.rest && lt < 0.75 ? 0.06 * Math.abs(Math.sin((lt - 0.57) * 16)) * Math.max(0, 1 - (lt - 0.57) * 5) : 0;
    return { y: y + bounce, spin: Math.max(0, 1 - lt * 1.8) };
  };

  // near-side profile, slightly from the front and above: the classic cart outline
  camera.position.set(1.3, 1.25, 5.3);
  camera.lookAt(0.0, 0.6, 0);
  const fill = new T.DirectionalLight(0xffffff, 0.75);
  fill.position.set(0, 3, 6);
  scene.add(fill);
  const tmp = new T.Vector3();

  return {
    scene,
    camera,
    update: (t) => {
      group.rotation.y = 0.12 + (t === 0 ? 0 : Math.sin(t * 0.5) * 0.08);
      for (const it of all) {
        if (t === 0) {
          // idle: products in the basket, the recommendation hovering above
          it.m.position.y = it === rec ? 1.6 : it.rest;
          it.m.rotation.set(it === rec ? 0.25 : 0, it.ry + (it === rec ? 0.4 : 0), 0);
          continue;
        }
        const f = fall(it, t);
        it.m.position.y = f.y;
        it.m.rotation.set(f.spin * 0.9, it.ry + f.spin * 2.2, f.spin * 0.4);
      }
      group.updateMatrixWorld(true);
    },
    lines: () => {
      const M = group.matrixWorld;
      return lines.map((l) => ({
        pts: l.pts.map((p) => tmp.set(...p).applyMatrix4(M).toArray() as V3),
        closed: l.closed,
        alpha: l.alpha,
        under: !!l.mesh, // mesh wires give way to products; outline, handle, frame stay on top
      }));
    },
    overlays: (t) => {
      const lt = (t % PERIOD) - rec.at;
      const landed = t !== 0 && lt > 0.7;
      if (t !== 0 && (lt < 0 || rec.m.position.y > 3)) return [];
      tmp.set(rec.m.position.x + 0.24, rec.m.position.y + (landed ? 0.32 : 0.05), rec.m.position.z).applyMatrix4(group.matrixWorld).project(camera);
      return [{ x: (tmp.x + 1) / 2, y: (1 - tmp.y) / 2, text: landed ? "added" : "← for you", align: "left", accent: true, alpha: 0.9 }];
    },
  };
}
