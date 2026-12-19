// The MADAR watch, built in code. Used by the ray-traced stills (studio/) and by the live 3D viewer.
// Units are millimetres. +Z faces the wearer, +Y is twelve o'clock.
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import glyphs from "./glyphs.js";

const TAU = Math.PI * 2;

/* ---------- textures ---------- */

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function texture(data, w, h, rx, ry, srgb) {
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function normalMap(height, size, strength, rx = 1, ry = 1) {
  const d = new Uint8Array(size * size * 4);
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const nx = (at(x - 1, y) - at(x + 1, y)) * strength;
      const ny = (at(x, y - 1) - at(x, y + 1)) * strength;
      const l = Math.hypot(nx, ny, 1);
      const i = (y * size + x) * 4;
      d[i] = (nx / l / 2 + 0.5) * 255;
      d[i + 1] = (ny / l / 2 + 0.5) * 255;
      d[i + 2] = (1 / l / 2 + 0.5) * 255;
      d[i + 3] = 255;
    }
  return texture(d, size, size, rx, ry);
}

// Brushing: fine streaks running along U.
function brushed(rx, ry, strength = 0.5) {
  const n = 256, r = rng(7), h = new Float32Array(n * n);
  for (let y = 0; y < n; y++) {
    let v = r();
    for (let x = 0; x < n; x++) {
      if (r() < 0.02) v = r();
      h[y * n + x] = v;
    }
  }
  return normalMap(h, n, strength, rx, ry);
}

// Alligator-like scales for leather: worley cells.
function leather(rx, ry) {
  const n = 512, r = rng(21), pts = [], gx = 5, gy = 9;
  for (let j = 0; j < gy; j++)
    for (let i = 0; i < gx; i++) pts.push([((i + 0.5 + (j % 2) * 0.5 + (r() - 0.5) * 0.45) / gx) % 1, (j + 0.5 + (r() - 0.5) * 0.4) / gy]);
  const h = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      let a = 9, b = 9;
      for (const [px, py] of pts) {
        let dx = Math.abs(x / n - px), dy = Math.abs(y / n - py);
        if (dx > 0.5) dx = 1 - dx;
        if (dy > 0.5) dy = 1 - dy;
        const q = Math.hypot(dx * gx, dy * gy);
        if (q < a) { b = a; a = q; } else if (q < b) b = q;
      }
      const e = Math.min(1, (b - a) / 0.28);
      h[y * n + x] = Math.pow(e, 0.45) * 7 + r() * 0.35;
    }
  return normalMap(h, n, 0.62, rx, ry);
}

// Fine woven texture for technical straps.
function weave(rx, ry) {
  const n = 128, h = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const c = ((x >> 4) + (y >> 4)) % 2;
      h[y * n + x] = Math.sin((((c ? x : y) % 16) / 16) * Math.PI) * 3;
    }
  return normalMap(h, n, 0.5, rx, ry);
}

// Perlage: overlapping polished circles on a main plate.
function perlage(rx, ry) {
  const n = 512, k = 8, c = n / k, h = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const row = Math.floor(y / c), ox = row % 2 ? c / 2 : 0;
      const dx = ((x + ox) % c) - c / 2, dy = (y % c) - c / 2;
      h[y * n + x] = Math.sin(Math.hypot(dx, dy) * 1.1) * 1.2;
    }
  return normalMap(h, n, 0.35, rx, ry);
}

// Aventurine: a night sky of copper flecks.
function aventurine(hex) {
  const n = 1024, r = rng(3), base = new THREE.Color(hex), d = new Uint8Array(n * n * 4);
  const c = base.clone().convertLinearToSRGB();
  for (let i = 0; i < n * n; i++) {
    const v = 0.85 + r() * 0.3;
    d[i * 4] = c.r * 255 * v; d[i * 4 + 1] = c.g * 255 * v; d[i * 4 + 2] = c.b * 255 * v; d[i * 4 + 3] = 255;
  }
  for (let k = 0; k < 5200; k++) {
    const x = (r() * n) | 0, y = (r() * n) | 0, b = 70 + Math.pow(r(), 3) * 185, s = r() < 0.05 ? 2 : 1;
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      const q = (((y + j) % n) * n + ((x + i) % n)) * 4;
      d[q] = b; d[q + 1] = b * 0.86; d[q + 2] = b * 0.72;
    }
  }
  return texture(d, n, n, 1, 1, true);
}

/* ---------- geometry helpers ---------- */

// A ring made of separate facets, so every edge stays crisp. facet = [r0, z0, r1, z1, lobe0, lobe1]
function ring(facets, seg = 720, lobe = () => 0, uRepeat = 12) {
  const pos = [], uv = [], idx = [];
  for (const [r0, z0, r1, z1, l0 = 0, l1 = 0] of facets) {
    const o = pos.length / 3;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * TAU, m = lobe(a), c = Math.cos(a), s = Math.sin(a);
      pos.push((r0 + m * l0) * c, (r0 + m * l0) * s, z0, (r1 + m * l1) * c, (r1 + m * l1) * s, z1);
      uv.push((i / seg) * uRepeat, 0, (i / seg) * uRepeat, 1);
      if (i < seg) { const k = o + i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const profile = (pts) => pts.slice(1).map((p, i) => [pts[i][0], pts[i][1], p[0], p[1], pts[i][2] ?? 0, p[2] ?? 0]);

function extrude(shape, depth, bevel = 0.12, curve = 24, bevelSegments = 1) {
  return new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.01, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments, curveSegments: curve }).translate(0, 0, bevel);
}

function circleShape(r, hole) {
  const s = new THREE.Shape().absarc(0, 0, r, 0, TAU);
  if (hole) s.holes.push(new THREE.Path().absarc(0, 0, hole, 0, TAU, true));
  return s;
}

function polygon(points) {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

const star = (n, R, r, rot = Math.PI / 2) => polygon(Array.from({ length: n * 2 }, (_, i) => { const a = rot + (i * Math.PI) / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; }));

function gear(r, teeth, spokes, rim = 0.16, depth = 0.55) {
  const s = new THREE.Shape(), h = Math.min(0.7, (TAU * r) / teeth * 0.55);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU, w = TAU / teeth;
    [[0, r - h], [0.2, r - h * 0.1], [0.34, r], [0.5, r], [0.64, r - h * 0.1], [0.84, r - h]].forEach(([t, q], k) => {
      const x = Math.cos(a + t * w) * q, y = Math.sin(a + t * w) * q;
      i || k ? s.lineTo(x, y) : s.moveTo(x, y);
    });
  }
  s.closePath();
  const R = r * (1 - rim) - h, q = r * 0.26, g = Math.min(0.28, 0.9 / r);
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU, b = a + TAU / spokes, p = new THREE.Path();
    const go = (g * q * 1.4) / q * 0.5;
    p.absarc(0, 0, R, a + g * 0.45, b - g * 0.45, false);
    p.absarc(0, 0, q, b - go * 1.5, a + go * 1.5, true);
    p.closePath();
    s.holes.push(p);
  }
  return extrude(s, depth, 0.07, 20);
}

// A bar with polished bevels between two points: the unit of every star lattice.
function bar(a, b, w, depth, grow = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
  const g = extrude(polygon([[-grow, -w / 2], [l + grow, -w / 2], [l + grow, w / 2], [-grow, w / 2]]), depth, Math.min(w, depth) * 0.24);
  return g.rotateZ(Math.atan2(dy, dx)).translate(a[0], a[1], 0);
}

function starBars(n, step, R, w, depth, rot = 0) {
  const p = (i) => [Math.cos(rot + (i / n) * TAU) * R, Math.sin(rot + (i / n) * TAU) * R];
  return Array.from({ length: n }, (_, i) => bar(p(i), p(i + step), w, depth, w * 0.35).translate(0, 0, (i % 2) * 0.03));
}

// Faceted hand: a ridge down the middle and two polished flanks.
function handGeometry(outline, ridge, z = 0.5) {
  // outline: [[halfWidth, y], ...] from tail to tip
  const pos = [];
  const tri = (...v) => v.forEach((p) => pos.push(...p));
  for (let i = 0; i < outline.length - 1; i++) {
    const [w0, y0] = outline[i], [w1, y1] = outline[i + 1];
    for (const s of [1, -1]) {
      const a = [s * w0, y0, 0], b = [s * w1, y1, 0], c = [0, y1, w1 ? z : 0.05], d = [0, y0, w0 ? z : 0.05];
      s > 0 ? tri(a, b, c, a, c, d) : tri(a, c, b, a, d, c);
      const e = [s * w0, y0, -0.15], f = [s * w1, y1, -0.15];
      s > 0 ? tri(e, f, b, e, b, a) : tri(e, b, f, e, a, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.computeVertexNormals();
  return g;
}

const loader = new SVGLoader();
function glyph(text, height, depth) {
  const { d, box } = glyphs[text];
  const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const shapes = paths.flatMap((p) => p.toShapes());
  const k = height / 600, bevel = Math.min(0.09, depth * 0.3) / k;
  const g = new THREE.ExtrudeGeometry(shapes, { depth: depth / k - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelOffset: -bevel * 0.4, bevelSegments: 2, curveSegments: 10 });
  g.translate(-(box[0] + box[2]) / 2, -(box[1] + box[3]) / 2, 0);
  g.scale(k, -k, k);
  // The Y flip turns faces inside out: reverse winding.
  for (const name of ["position", "normal", "uv"]) {
    const a = g.attributes[name], n = a.itemSize;
    for (let i = 0; i < a.count; i += 3) for (let c = 0; c < n; c++) {
      const x = a.array[(i + 1) * n + c]; a.array[(i + 1) * n + c] = a.array[(i + 2) * n + c]; a.array[(i + 2) * n + c] = x;
    }
  }
  g.computeVertexNormals();
  return g;
}

// Sweeps a padded strap section along a curve in the YZ plane.
function strapGeometry(curve, w0, w1, thick, ribs) {
  const N = 160, M = 40, pos = [], uv = [], idx = [];
  const up = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = curve.getPointAt(t), tan = curve.getTangentAt(t), n = new THREE.Vector3().crossVectors(tan, up).normalize();
    const w = (w0 + (w1 - w0) * t) / 2, taper = 1 - t * 0.25;
    const rib = ribs ? (Math.abs(((t * 34) % 1) - 0.5) < 0.2 ? -0.55 : 0) * (t > 0.03 ? 1 : 0) : 0;
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * TAU, c = Math.cos(a), s = Math.sin(a);
      const x = Math.sign(c) * Math.pow(Math.abs(c), 0.22) * w;
      const pad = 1 + 0.35 * (1 - Math.pow(Math.abs(x / w), 2.4));
      let y = Math.sign(s) * Math.pow(Math.abs(s), 0.5) * (thick / 2) * taper * (s > 0 ? pad : 1);
      if (s > 0.3 && Math.abs(x / w) < 0.82) y += rib;
      pos.push(x, p.y + n.y * y, p.z + n.z * y);
      uv.push(x / (w0) + 0.5, t * 4.4);
      if (i < N && j < M) { const k = i * (M + 1) + j, q = k + M + 1; idx.push(k, k + 1, q, q, k + 1, q + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ---------- the four references ---------- */

const GOLD = { rose: "#d08a66", yellow: "#dcae62", white: "#dfe0e2", dark: "#2b2c30" };

export const VARIANTS = {
  suhail: { metal: GOLD.rose, accent: GOLD.rose, bridge: "#8f9299", plate: "#16261f", flange: "#0b3b2b", strap: "#0c2b20", stitch: "#d08a66", strapType: "leather", dial: "skeleton", hands: GOLD.rose },
  thurayya: { metal: GOLD.white, accent: GOLD.white, bridge: "#9ea2aa", plate: "#0d1638", flange: "#0e1a4a", strap: "#101a42", stitch: "#aab4d6", strapType: "leather", dial: "night", hands: "#f1f2f4", gems: true },
  dabaran: { metal: GOLD.dark, accent: "#c5442e", bridge: "#5a5b62", plate: "#150807", flange: "#15100f", strap: "#101012", stitch: "#c5442e", strapType: "rubber", dial: "girih", hands: "#e9dccb", metalRough: 0.34 },
  ayyuq: { metal: GOLD.yellow, accent: GOLD.yellow, bridge: GOLD.yellow, plate: "#efe4cd", flange: "#efe4cd", strap: "#5a2c18", stitch: "#e4c998", strapType: "leather", dial: "classic", hands: "#b8843c" },
};

export function buildWatch(name) {
  const v = VARIANTS[name];
  const watch = new THREE.Group();
  const moving = {};
  const metalness = 1;
  const M = {
    polish: new THREE.MeshPhysicalMaterial({ color: v.metal, metalness, roughness: v.metalRough ?? 0.09 }),
    brush: new THREE.MeshPhysicalMaterial({ color: v.metal, metalness, roughness: 0.32, normalMap: brushed(1, 3), normalScale: new THREE.Vector2(0.35, 0.35) }),
    accent: new THREE.MeshPhysicalMaterial({ color: v.accent, metalness: name === "dabaran" ? 0.25 : 1, roughness: name === "dabaran" ? 0.3 : 0.12, clearcoat: name === "dabaran" ? 1 : 0, clearcoatRoughness: 0.08 }),
    bridge: new THREE.MeshPhysicalMaterial({ color: v.bridge, metalness, roughness: 0.2 }),
    steel: new THREE.MeshPhysicalMaterial({ color: "#c8ccd2", metalness, roughness: 0.16 }),
    brass: new THREE.MeshPhysicalMaterial({ color: "#cf9d5c", metalness, roughness: 0.22 }),
    dark: new THREE.MeshPhysicalMaterial({ color: "#1b1c20", metalness: 0.9, roughness: 0.36 }),
    plate: new THREE.MeshPhysicalMaterial({ color: v.plate, metalness: 0.85, roughness: 0.34, normalMap: perlage(9, 9), normalScale: new THREE.Vector2(0.5, 0.5) }),
    flange: new THREE.MeshPhysicalMaterial({ color: v.flange, metalness: 0, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }),
    hand: new THREE.MeshPhysicalMaterial({ color: v.hands, metalness, roughness: 0.14 }),
    ruby: new THREE.MeshPhysicalMaterial({ color: "#b3122f", metalness: 0.1, roughness: 0.08, clearcoat: 1 }),
    gem: new THREE.MeshPhysicalMaterial({ color: "#f4f7ff", metalness: 0.95, roughness: 0.02, flatShading: true }),
    stitch: new THREE.MeshPhysicalMaterial({ color: v.stitch, roughness: 0.75, metalness: 0 }),
    strap: new THREE.MeshPhysicalMaterial({ color: v.strap, roughness: v.strapType === "rubber" ? 0.6 : 0.46, metalness: 0, normalMap: v.strapType === "rubber" ? weave(16, 14) : leather(1, 1.5), normalScale: new THREE.Vector2(0.9, 0.9) }),
    lume: new THREE.MeshPhysicalMaterial({ color: "#f3eddc", roughness: 0.55, metalness: 0 }),
  };
  const add = (geo, mat, parent = watch, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  /* case */
  add(ring(profile([[17.6, -5.4], [19.2, -5.4], [20.3, -4.5], [20.3, -3.2]]), 360), M.polish);
  add(ring(profile([[20.3, -3.2], [19.5, -3.0], [19.5, 1.8], [20.3, 2.0]]), 360, undefined, 60), M.dark);
  add(ring(profile([[20.3, 2.0], [20.3, 2.7], [19.4, 2.9]]), 360), M.polish);
  add(ring(profile([[0.01, -5.5], [17.6, -5.4]]), 120), M.brush);

  // Arcade of pointed arches around the caseband.
  const arch = new THREE.Shape();
  arch.moveTo(-0.95, 0); arch.lineTo(0.95, 0); arch.lineTo(0.95, 2.6);
  arch.quadraticCurveTo(0.9, 3.9, 0, 4.75); arch.quadraticCurveTo(-0.9, 3.9, -0.95, 2.6); arch.closePath();
  const opening = new THREE.Path();
  opening.moveTo(-0.58, 0.35); opening.lineTo(-0.58, 2.6); opening.quadraticCurveTo(-0.55, 3.5, 0, 4.1);
  opening.quadraticCurveTo(0.55, 3.5, 0.58, 2.6); opening.lineTo(0.58, 0.35); opening.closePath();
  arch.holes.push(opening);
  const archGeo = extrude(arch, 0.75, 0.1, 8).rotateX(Math.PI / 2).rotateZ(Math.PI / 2);
  const arches = new THREE.Group();
  for (let i = 0; i < 60; i++) {
    const a = ((i + 0.5) / 60) * TAU, dx = Math.abs(Math.cos(a)) * 20, dy = Math.abs(Math.sin(a)) * 20;
    if ((dx > 7.2 && dx < 12.8 && dy > 13) || (Math.cos(a) > 0 && dy < 3.2)) continue;
    const m = new THREE.Mesh(archGeo, M.polish);
    m.position.set(Math.cos(a) * 19.45, Math.sin(a) * 19.45, -2.95);
    m.rotation.z = a;
    arches.add(m);
  }
  watch.add(arches);

  /* twelve-lobed bezel, one lobe per hour */
  const lobe = (a) => Math.pow(Math.abs(Math.cos(a * 6)), 0.75);
  add(ring(profile([[19.6, 2.8, 0.2], [20.2, 3.1, 1.05], [20.2, 4.3, 1.05], [19.7, 4.95, 1.0]]), 1440, lobe, 24), M.polish);
  if (!v.gems) {
    add(ring(profile([[19.7, 4.95, 1.0], [17.75, 5.55, 0.25]]), 1440, lobe, 24), M.brush);
    add(ring(profile([[17.75, 5.55, 0.25], [17.1, 5.2], [17.0, 4.2]]), 1440, lobe, 24), M.polish);
    // A star-headed screw in every other cusp
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * TAU, g = new THREE.Group();
      g.position.set(Math.cos(a) * 18.75, Math.sin(a) * 18.75, 5.12);
      g.rotation.z = a + i;
      add(extrude(circleShape(0.62), 0.3, 0.08, 20), name === "dabaran" ? M.accent : M.steel, g);
      add(extrude(star(8, 0.38, 0.26), 0.06, 0), M.dark, g, 0, 0, 0.3);
      watch.add(g);
    }
  } else {
    add(ring(profile([[19.7, 4.95, 1.0], [17.75, 5.2, 0.25], [17.1, 5.2], [17.0, 4.2]]), 1440, lobe, 24), M.polish);
    const gem = new THREE.CylinderGeometry(0.44, 0.8, 0.5, 8, 1).toNonIndexed().rotateX(Math.PI / 2);
    const bead = new THREE.SphereGeometry(0.16, 8, 6);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU, R = 18.3 + lobe(a) * 0.55;
      const m = add(gem, M.gem, watch, Math.cos(a) * R, Math.sin(a) * R, 5.3);
      m.rotation.z = a + (i % 3);
      const b = a + TAU / 144;
      add(bead, M.polish, watch, Math.cos(b) * (R + 0.75), Math.sin(b) * (R + 0.75), 5.18);
      add(bead, M.polish, watch, Math.cos(b) * (R - 0.72), Math.sin(b) * (R - 0.72), 5.25);
    }
  }

  /* lugs */
  const lug = new THREE.Shape();
  lug.moveTo(13, 2.6); lug.quadraticCurveTo(20.5, 3.0, 24.4, -2.2); lug.quadraticCurveTo(25.6, -4.0, 25.3, -6.2);
  lug.lineTo(23.2, -6.4); lug.quadraticCurveTo(21.5, -4.8, 13, -4.6); lug.closePath();
  const lugGeo = extrude(lug, 3.4, 0.42, 16, 2).rotateY(Math.PI / 2).rotateX(Math.PI / 2);
  // lug is drawn with x = distance from centre (Y) and y = height (Z)
  {
    const p = extrude(lug, 3.4, 0.42, 16, 2), a = p.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); a.setXYZ(i, z - 1.7, x, y); }
    p.computeVertexNormals();
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const m = add(p, M.polish, watch, sx * 11.1, 0, 0);
      if (sy < 0) m.rotation.z = Math.PI;
    }
    lugGeo.dispose();
  }

  /* crown */
  const crown = new THREE.Group();
  crown.position.set(20.2, 0, -0.5);
  crown.rotation.y = Math.PI / 2;
  add(extrude(circleShape(1.6), 1.2, 0.1), M.dark, crown);
  const knurl = new THREE.Shape();
  for (let i = 0; i < 96; i++) { const a = (i / 96) * TAU, r = 2.75 + (i % 4 < 2 ? 0.2 : 0); i ? knurl.lineTo(Math.cos(a) * r, Math.sin(a) * r) : knurl.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  knurl.closePath();
  add(extrude(knurl, 3, 0.3, 4, 2), M.polish, crown, 0, 0, 1);
  add(extrude(circleShape(2.2), 0.3, 0.1), name === "dabaran" ? M.accent : M.brush, crown, 0, 0, 3.9);
  add(extrude(star(8, 1.5, 1.08), 0.3, 0.08), M.polish, crown, 0, 0, 4.15);
  watch.add(crown);

  /* strap */
  const P = (y, z) => new THREE.Vector3(0, y, z);
  const strapTop = new THREE.CatmullRomCurve3([P(20.4, -3.6), P(25.5, -5.8), P(30.5, -14), P(30.5, -26), P(24, -38), P(11, -46), P(0, -48)]);
  const strapBottom = new THREE.CatmullRomCurve3([P(-20.4, -3.6), P(-25.5, -5.8), P(-30.5, -14), P(-30.5, -26), P(-24, -38), P(-11, -46), P(0, -48)]);
  const top = strapGeometry(strapTop, 18.4, 15.5, 2.5, v.strapType === "rubber");
  const bottom = strapGeometry(strapBottom, 18.4, 15.5, 2.5, v.strapType === "rubber");
  // The two halves wind in opposite directions, so one needs its faces turned.
  const ix = bottom.index.array;
  for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; }
  bottom.computeVertexNormals();
  M.strap.side = THREE.DoubleSide;
  add(top, M.strap); add(bottom, M.strap);
  if (v.strapType === "leather") {
    const st = new THREE.CapsuleGeometry(0.16, 0.95, 3, 6);
    for (const [curve, dir] of [[strapTop, 1], [strapBottom, -1]])
      for (let i = 2; i < 46; i++) {
        const t = i / 60, p = curve.getPointAt(t), tan = curve.getTangentAt(t), n = new THREE.Vector3(1, 0, 0).cross(tan).multiplyScalar(-1);
        if (dir < 0) n.multiplyScalar(-1);
        const w = (18.4 - 2.9 * t) / 2 - 1.15;
        for (const s of [-1, 1]) {
          const m = add(st, M.stitch, watch, s * w, p.y + n.y * 1.48 * (1 - t * 0.2), p.z + n.z * 1.48 * (1 - t * 0.2));
          m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
        }
      }
  }

  /* dial */
  const dial = new THREE.Group();
  watch.add(dial);
  const flat = v.dial === "classic" || v.dial === "night";
  add(ring(profile([[17.05, 4.6], [15.7, 3.0]]), 240), M.flange, dial);
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU, big = i % 5 === 0;
    const m = add(new THREE.BoxGeometry(big ? 1.3 : 0.75, big ? 0.34 : 0.13, 0.16), M.accent, dial, Math.cos(a) * 16.42, Math.sin(a) * 16.42, 3.95);
    m.rotation.set(0, 0, a);
    m.rotateY(-0.87);
  }

  const jewel = (x, y, z, r = 0.62) => {
    add(ring(profile([[r * 0.95, 0.28], [r * 1.2, 0.34], [r * 1.5, 0.24], [r * 1.55, 0]]), 40), M.brass, dial, x, y, z);
    add(new THREE.SphereGeometry(r, 20, 10, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.45), M.ruby, dial, x, y, z);
  };
  const screw = (x, y, z, r = 0.62) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = x * 3 + y;
    add(extrude(circleShape(r), 0.36, 0.1, 18), M.steel, g);
    add(new THREE.BoxGeometry(r * 1.7, r * 0.26, 0.04), M.dark, g, 0, 0, 0.36);
    dial.add(g);
  };

  const tourbillon = (cx, cy, z, r) => {
    const rim = add(ring(profile([[r + 0.15, 0.4], [r + 0.35, 0.75], [r + 0.8, 0.75], [r + 1.0, 0.45], [r + 1.0, -2.4]]), 160), M.polish, dial, cx, cy, z + 1.1);
    rim.name = "rim";
    const cage = new THREE.Group(); cage.position.set(cx, cy, z); dial.add(cage); moving.cage = cage;
    const balance = new THREE.Group(); balance.position.z = 0.55; cage.add(balance); moving.balance = balance;
    add(gear(r * 0.98, 72, 8, 0.1, 0.35), M.brass, cage, 0, 0, -0.6);
    const br = r * 0.7;
    add(extrude(circleShape(br, br - 0.5), 0.5, 0.1, 48), M.brass, balance);
    add(bar([-br + 0.2, 0], [br - 0.2, 0], 0.5, 0.35), M.brass, balance);
    add(bar([0, -br + 0.2], [0, br - 0.2], 0.5, 0.35), M.brass, balance);
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU; add(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 10).rotateZ(Math.PI / 2 ), M.accent, balance, Math.cos(a) * (br + 0.14), Math.sin(a) * (br + 0.14), 0.25).rotation.z = a; }
    const coil = new THREE.CatmullRomCurve3(Array.from({ length: 150 }, (_, i) => { const a = i * 0.28, q = 0.5 + i * (br * 0.62 - 0.5) / 150; return new THREE.Vector3(Math.cos(a) * q, Math.sin(a) * q, 0.62); }));
    add(new THREE.TubeGeometry(coil, 420, 0.045, 5), new THREE.MeshPhysicalMaterial({ color: "#3d62c9", metalness: 1, roughness: 0.2 }), balance);
    // The cage is a khatam, the eight-pointed star.
    for (const g of starBars(8, 2, r * 0.92, 0.36, 0.42, Math.PI / 8)) add(g, M.accent, cage, 0, 0, 1.35);
    for (let i = 0; i < 8; i += 2) { const a = (i / 8) * TAU + Math.PI / 8; add(bar([0, 0], [Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9], 0.34, 0.4), M.accent, cage, 0, 0, 1.33); }
    add(extrude(circleShape(0.85), 0.6, 0.14, 24), M.accent, cage, 0, 0, 1.35);
    add(new THREE.SphereGeometry(0.46, 20, 10), M.ruby, cage, 0, 0, 1.85).scale.z = 0.5;
  };

  const hour = (i, text, R, size, mat, z, depth = 0.7) => {
    const a = Math.PI / 2 - (i / 12) * TAU;
    return add(glyph(text, size, depth), mat, dial, Math.cos(a) * R, Math.sin(a) * R, z);
  };
  const DIGITS = ["١٢", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩", "١٠", "١١"];
  const index = (i, R, len, w, z, mat) => {
    const a = Math.PI / 2 - (i / 12) * TAU, g = new THREE.Group();
    g.position.set(Math.cos(a) * R, Math.sin(a) * R, z); g.rotation.z = a - Math.PI / 2;
    add(handGeometry([[0, -len / 2], [w, -len / 2 + w], [w, len / 2 - w], [0, len / 2]], 0, 0.5), mat, g, 0, 0, 0.15);
    dial.add(g);
  };

  let handZ = 3.4;
  if (v.dial === "skeleton" || v.dial === "girih") {
    add(ring(profile([[15.7, 3.0], [15.7, -2.6]]), 240), M.dark, dial);
    const plate = add(new THREE.CircleGeometry(15.8, 96), M.plate, dial, 0, 0, -2.5);
    plate.name = "plate";
    const train = [
      [-6.6, 6.4, -2.2, 6.1, 66, 6, M.brass, 1 / 6], [6.6, 6.4, -2.2, 6.1, 66, 6, M.brass, -1 / 6],
      [0, 0, -1.5, 5.6, 70, 5, M.steel, 1 / 5], [-9.2, -4.2, -2.0, 4.4, 55, 5, M.brass, -2 / 5], [9.2, -4.2, -2.0, 4.4, 55, 5, M.brass, 2 / 5],
      [-5.0, -1.2, -1.3, 2.2, 28, 4, M.steel, 3 / 4], [5.0, -1.2, -1.3, 2.2, 28, 4, M.steel, -3 / 4], [0, 11.2, -1.6, 2.5, 32, 4, M.steel, 1 / 2],
    ];
    moving.gears = train.map(([x, y, z, r, t, s, m, speed]) => { const g = add(gear(r, t, s), m, dial, x, y, z); g.userData.speed = speed; return g; });
    // mainspring barrels
    for (const s of [-1, 1]) {
      add(extrude(circleShape(3.3), 0.9, 0.2, 40), M.bridge, dial, s * 6.6, 6.4, -1.9);
      add(extrude(star(8, 2.5, 1.9), 0.2, 0.06), M.accent, dial, s * 6.6, 6.4, -1.02);
      screw(s * 6.6, 6.4, -0.85, 0.7);
    }
    if (v.dial === "skeleton") {
      // Star bridge, then an astrolabe "spider" of flame-shaped star pointers
      for (const g of starBars(8, 3, 15.2, 0.95, 0.9, Math.PI / 8)) add(g, M.bridge, dial, 0, 0, 0.1);
      for (const g of starBars(8, 2, 6.9, 0.5, 0.6, 0)) add(g, M.accent, dial, 0, 0, 0.75);
      add(extrude(circleShape(15.65, 14.5), 0.9, 0.2, 96), M.bridge, dial, 0, 0, 0.2);
      const flame = new THREE.Shape();
      flame.moveTo(-0.5, 0); flame.quadraticCurveTo(-0.95, 1.5, 0.1, 3.4); flame.quadraticCurveTo(0.15, 1.9, 0.75, 1.1); flame.quadraticCurveTo(0.75, 0.4, 0.5, 0); flame.closePath();
      const fg = extrude(flame, 0.45, 0.1, 10);
      for (const [deg, R, rot] of [[20, 14.4, 100], [52, 14.4, 130], [128, 14.4, 230], [160, 14.4, 262], [205, 14.4, 305], [335, 14.4, 55]]) {
        const a = (deg / 360) * TAU, m = add(fg, M.accent, dial, Math.cos(a) * R, Math.sin(a) * R, 1.1);
        m.rotation.z = ((deg + 90) / 360) * TAU; void rot;
      }
    } else {
      // Ten-fold girih lattice over glowing red
      for (const g of starBars(10, 3, 15.4, 0.95, 0.9, Math.PI / 2)) add(g, M.bridge, dial, 0, 0, 0.1);
      for (const g of starBars(10, 3, 7.6, 0.42, 0.5, Math.PI / 2)) add(g, M.accent, dial, 0, 0, 1.0);
      add(extrude(circleShape(15.65, 14.7), 0.9, 0.2, 96), M.bridge, dial, 0, 0, 0.4);
      add(extrude(circleShape(14.55, 14.3), 0.5, 0.08, 96), M.accent, dial, 0, 0, 0.8);
    }
    add(new THREE.CircleGeometry(5.2, 64), M.dark, dial, 0, -9.0, 1.12);
    tourbillon(0, -9.0, 1.75, 4.2);
    const at = v.dial === "skeleton" ? [M.accent, M.accent] : [M.lume, M.accent];
    hour(0, "١٢", 11.9, 4.6, at[0], 1.3, 1.1);
    hour(3, "٣", 12.2, 4.4, at[0], 1.3, 1.1);
    hour(9, "٩", 12.2, 4.4, at[0], 1.3, 1.1);
    for (const i of [1, 2, 4, 8, 10, 11]) index(i, 13.4, 3.1, 0.42, 1.5, at[0]);
    for (const [x, y] of [[-12.1, 6.6], [12.1, 6.6], [-12.4, -7], [12.4, -7]]) screw(x, y, 1.05, 0.7);
    for (const [x, y] of [[-9.2, -4.2], [9.2, -4.2], [-5, -1.2], [5, -1.2]]) jewel(x, y, -0.65, 0.55);
    handZ = 4.1;
  } else if (v.dial === "night") {
    const sky = new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: aventurine("#0a1a5c"), roughness: 0.42, metalness: 0.1 });
    add(new THREE.CircleGeometry(15.8, 96), sky, dial, 0, 0, 2.7);
    // The Pleiades, set in their real arrangement
    const sisters = [[-6.4, 6.2, 1.0], [-3.3, 7.3, 0.8], [-3.0, 4.3, 0.85], [0.8, 5.6, 1.35], [4.1, 7.5, 0.72], [4.6, 4.4, 0.95], [7.6, 5.9, 1.05]];
    for (let i = 0; i < 6; i++) add(bar(sisters[i], sisters[i + 1], 0.09, 0.08), M.polish, dial, 0, 0, 2.72);
    for (const [x, y, s] of sisters) {
      add(extrude(star(8, s, s * 0.45), 0.3, 0.1), M.polish, dial, x, y, 2.75);
      add(new THREE.CylinderGeometry(s * 0.2, s * 0.36, 0.3, 8).toNonIndexed().rotateX(Math.PI / 2), M.gem, dial, x, y, 3.1);
    }
    // Moon phase at six
    const my = -7.4, mr = 4.6;
    add(ring(profile([[mr, 0], [mr + 0.15, 0.4], [mr + 0.55, 0.4], [mr + 0.75, 0]]), 160), M.polish, dial, 0, my, 2.72);
    add(new THREE.CircleGeometry(mr, 64), new THREE.MeshPhysicalMaterial({ color: "#050a24", roughness: 0.4, metalness: 0.1 }), dial, 0, my, 2.74);
    const moonMat = new THREE.MeshPhysicalMaterial({ color: "#f2ead6", metalness: 0.55, roughness: 0.4 });
    const cres = new THREE.Shape(); cres.absarc(0, 0, 3.1, Math.PI * 0.32, Math.PI * 1.68, false); cres.absarc(1.35, 0, 2.75, Math.PI * 1.62, Math.PI * 0.38, true); cres.closePath();
    add(extrude(cres, 0.55, 0.16, 40, 3), moonMat, dial, -0.3, my, 2.75).rotation.z = -0.5;
    for (const [x, y, s] of [[1.6, 1.4, 0.6], [2.7, -0.7, 0.4], [1.1, -1.4, 0.45]]) add(extrude(star(8, s, s * 0.42), 0.2, 0.05), M.polish, dial, x, my + y, 2.76);
    for (let i = 0; i < 12; i++) if (i !== 6) index(i, 13.8, i % 3 ? 2.3 : 3.2, i % 3 ? 0.3 : 0.5, 2.7, M.polish);
    handZ = 3.3;
  } else {
    const enamel = new THREE.MeshPhysicalMaterial({ color: v.plate, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04 });
    add(new THREE.RingGeometry(8.4, 15.8, 120, 1), enamel, dial, 0, 0, 2.7);
    // Guilloche centre: woven rosette cut as real relief
    const N = 480, K = 60, pos = [], uv = [], idx = [];
    for (let k = 0; k <= K; k++) for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU, r = 0.6 + (k / K) * 7.8;
      const z = Math.sin(r * 5.6 + Math.cos(a * 12) * 1.5) * 0.045;
      pos.push(Math.cos(a) * r, Math.sin(a) * r, z); uv.push(i / N, k / K);
      if (k < K && i < N) { const q = k * (N + 1) + i; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); }
    }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals();
    add(gg, new THREE.MeshPhysicalMaterial({ color: "#e5c88e", metalness: 0.9, roughness: 0.3 }), dial, 0, 0, 2.62);
    add(ring(profile([[8.2, 0], [8.35, 0.25], [8.65, 0.25], [8.8, 0]]), 160), M.polish, dial, 0, 0, 2.68);
    DIGITS.forEach((d, i) => hour(i, d, 12.2, 3.5, M.accent, 2.7, 0.55));
    const dot = new THREE.SphereGeometry(0.17, 12, 8);
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; add(dot, M.accent, dial, Math.cos(a) * 15.1, Math.sin(a) * 15.1, 2.72); }
    handZ = 3.4;
  }
  void flat;

  /* hands */
  const pivot = (z) => { const g = new THREE.Group(); g.position.z = z; watch.add(g); return g; };
  const hourHand = pivot(handZ), minuteHand = pivot(handZ + 0.55), secondHand = pivot(handZ + 1.1);
  add(handGeometry([[0, -2.6], [0.5, -2], [0.42, 0], [1.02, 5.9], [0, 9.2]], 0, 0.42), M.hand, hourHand);
  add(handGeometry([[0, -3.2], [0.42, -2.5], [0.36, 0], [0.82, 10.2], [0, 14.2]], 0, 0.4), M.hand, minuteHand);
  add(extrude(circleShape(1.05), 0.5, 0.1, 32), M.hand, hourHand, 0, 0, -0.1);
  add(extrude(circleShape(0.95), 0.5, 0.1, 32), M.hand, minuteHand, 0, 0, -0.1);
  add(bar([0, -4.2], [0, 14.6], 0.13, 0.12), name === "dabaran" ? M.accent : M.hand, secondHand);
  add(extrude(star(8, 0.95, 0.68), 0.14, 0.04), name === "dabaran" ? M.accent : M.hand, secondHand, 0, -4.2, 0);
  add(extrude(circleShape(0.6), 0.4, 0.12, 28), M.polish, secondHand);

  watch.userData.setTime = (h, m, s) => {
    hourHand.rotation.z = -((h % 12) + m / 60) / 12 * TAU;
    minuteHand.rotation.z = -(m + s / 60) / 60 * TAU;
    secondHand.rotation.z = -(s / 60) * TAU;
  };
  // t in seconds. Everything repeats every eight seconds, so films loop without a seam.
  watch.userData.run = (t) => {
    moving.gears?.forEach((g) => (g.rotation.z = (t / 8) * TAU * g.userData.speed));
    if (moving.cage) moving.cage.rotation.z = -(t / 8) * (TAU / 4);
    if (moving.balance) moving.balance.rotation.z = Math.sin(t * TAU * 1.5) * 2.1;
  };
  watch.userData.secondHand = secondHand;
  watch.userData.setTime(10, 8, 36);
  return watch;
}

/* ---------- studio light: an HDR room of softboxes ---------- */

// boxes: [azimuth°, elevation°, width°, height°, intensity, [r,g,b]]
export function studioLight(boxes, ambient = [0.05, 0.05, 0.055], w = 1024, h = 512) {
  const d = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const az = (x / w) * 360 - 180, el = (y / h) * 180 - 90, i = (y * w + x) * 4;
      let r = ambient[0], g = ambient[1], b = ambient[2];
      for (const [ca, ce, bw, bh, p, c = [1, 1, 1]] of boxes) {
        let da = Math.abs(az - ca); if (da > 180) da = 360 - da;
        da *= Math.max(0.2, Math.cos((ce * Math.PI) / 180));
        const ex = (bw / 2 - da) / 3, ey = (bh / 2 - Math.abs(el - ce)) / 3;
        const f = Math.min(1, Math.max(0, ex + 0.5)) * Math.min(1, Math.max(0, ey + 0.5));
        if (f > 0) { const q = f * p * (0.65 + 0.35 * Math.max(0, 1 - Math.hypot(da / bw, (el - ce) / bh))); r += q * c[0]; g += q * c[1]; b += q * c[2]; }
      }
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 1;
    }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
