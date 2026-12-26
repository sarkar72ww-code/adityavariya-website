// One full-screen 3D layer behind the page. Elements marked data-3d are places where an object is drawn.
// Rebuild with: npm run build:simple
import * as T from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import land from "./land.json";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const BLUE = "#2f8bff", CYAN = "#46e0ff", PINK = "#ff4d9a", ORANGE = "#ff9838", PURPLE = "#a45cff", GOLD = "#f2c14e", MINT = "#4df0b4";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => 1 - (1 - clamp(t)) ** 4;
const res = new T.Vector2(1, 1), mats = [];

/** Neon tube: a thin bright line with wider faint ones around it. */
function neon(points, color, width = 2, glow = 0.16) {
  const g = new LineSegmentsGeometry().setPositions(points), o = new T.Group();
  for (const [w, a] of [[width * 6, glow * 0.45], [width * 3, glow], [width, 0.95]]) {
    const m = new LineMaterial({ color, linewidth: w, transparent: true, opacity: a, blending: T.AdditiveBlending, depthWrite: false });
    m.resolution = res; mats.push(m); o.add(new LineSegments2(g, m));
  }
  return o;
}
/** Neon curve without the beads that joined line segments show. */
function tube(curve, color, w, glow = 0.13, closed = false, n = 96) {
  const o = new T.Group();
  for (const [k, a] of [[5, glow * 0.6], [2.4, glow * 1.4], [1, 0.95]]) o.add(new T.Mesh(new T.TubeGeometry(curve, n, w * k, 6, closed), new T.MeshBasicMaterial({ color, transparent: true, opacity: a, blending: T.AdditiveBlending, depthWrite: false })));
  return o;
}
class Circle extends T.Curve { constructor(r) { super(); this.r = r; } getPoint(u, v = new T.Vector3()) { return v.set(Math.cos(u * 6.28319) * this.r, Math.sin(u * 6.28319) * this.r, 0); } }
const segs = (pts) => { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; out.push(a.x, a.y, a.z, b.x, b.y, b.z); } return out; };
const dotTexture = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "#ffffffdd"); g.addColorStop(0.5, "#ffffff44"); g.addColorStop(1, "#fff0"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
const spark = (color, size) => { const s = new T.Sprite(new T.SpriteMaterial({ map: dotTexture, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s; };

function glass(geometry, edge, face) {
  const o = new T.Group();
  o.add(new T.Mesh(geometry, new T.MeshBasicMaterial({ color: face, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })), neon([...new T.EdgesGeometry(geometry, 12).attributes.position.array], edge, 1.8, 0.2));
  return o;
}
/** Neon shapes drifting down both edges of the page. */
function edges(scene) {
  const kinds = [() => new T.BoxGeometry(1.25, 1.25, 1.25), () => new T.OctahedronGeometry(0.95), () => new T.BoxGeometry(1.3, 1.5, 0.22), () => new T.TetrahedronGeometry(1.05), () => new T.IcosahedronGeometry(0.85)];
  const list = Array.from({ length: 12 }, (_, i) => {
    const o = i % 5 === 3 ? new T.Group() : glass(kinds[i % 5](), [BLUE, CYAN, PURPLE, BLUE][i % 4], ["#ff2e63", "#7a2cff", "#ff2e63", "#1557ff"][i % 4]);
    if (i % 5 === 3) for (const a of [0, 1.1, 2.2]) { const r = tube(new Circle(0.85), CYAN, 0.02, 0.2, true, 64); r.rotation.y = a; o.add(r); }
    scene.add(o);
    return { o, side: i % 2 ? 1 : -1, y: ((i >> 1) + (i % 2) * 0.5) / 6, k: 0.55 + ((i * 37) % 10) / 14, sp: 0.2 + ((i * 53) % 10) / 24 };
  });
  return (t, W, H, mx, my) => list.forEach((q, i) => {
    const small = W < 760, u = Math.min(W, 1300) * (small ? 0.042 : 0.024) * (0.8 + q.k), span = H * 1.35;
    const y = ((q.y * span + scrollY * (q.side > 0 ? 0.22 : 0.3) + t * 6) % span + span) % span;
    q.o.position.set(q.side * (W / 2 - u * (small ? -0.1 : 1 + q.k * 0.35)) - mx * 16 * q.k, y - span / 2 - my * 14 * q.k, -60);
    q.o.scale.setScalar(u); q.o.rotation.set(t * q.sp + i, t * q.sp * 0.8 + i * 2 + scrollY * 0.0012, 0);
    q.o.visible = !small || i % 4 < 2;
  });
}

const place = (lat, lon, r = 1) => { const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180; return new T.Vector3(Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r); };
const CITIES = [["India", 21.2, 72.8], ["New York", 40.7, -74], ["London", 51.5, -0.1], ["Dubai", 25.2, 55.3], ["Sydney", -33.9, 151.2], ["São Paulo", -23.5, -46.6], ["Tokyo", 35.7, 139.7]];
function globe(el) {
  const root = new T.Group(), earth = new T.Group(); root.add(earth);
  const n = land.length / 2, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new T.Color(), a = new T.Color(MINT), b = new T.Color(BLUE), d = new T.Color(PURPLE);
  for (let i = 0; i < n; i++) { const lat = land[i * 2] / 10; place(lat, land[i * 2 + 1] / 10, 1.004).toArray(pos, i * 3); const k = (lat + 60) / 140; (k > 0.5 ? c.copy(b).lerp(a, (k - 0.5) * 2) : c.copy(d).lerp(b, k * 2)).toArray(col, i * 3); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("color", new T.BufferAttribute(col, 3));
  const pm = new T.PointsMaterial({ map: dotTexture, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, size: 5 });
  const core = new T.Mesh(new T.SphereGeometry(0.99, 64, 40), new T.ShaderMaterial({
    vertexShader: "varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
    fragmentShader: "varying vec3 n;varying vec3 v;void main(){float f=pow(1.-max(dot(n,v),0.),2.6);gl_FragColor=vec4(mix(vec3(.008,.02,.075),vec3(.16,.42,1.),f*.85),1.);}" }));
  const halo = new T.Mesh(new T.SphereGeometry(1.2, 48, 32), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 n;void main(){float f=pow(clamp(-n.z*1.55,0.,1.),3.4);gl_FragColor=vec4(.25,.35,1.,f*.55);}" }));
  root.add(halo); earth.add(core, new T.Points(g, pm));
  const home = place(CITIES[0][1], CITIES[0][2]);
  const arcs = CITIES.slice(1).map(([, lat, lon], i) => {
    const to = place(lat, lon), far = home.distanceTo(to), up = 1 + far * 0.36, m1 = home.clone().lerp(to, 0.3).normalize().multiplyScalar(up), m2 = home.clone().lerp(to, 0.7).normalize().multiplyScalar(up);
    const curve = new T.CubicBezierCurve3(home, m1, m2, to); earth.add(tube(curve, [PINK, ORANGE, PINK, PURPLE, ORANGE, CYAN][i], 0.0034));
    const s = spark("#fff", 0.09); earth.add(s); return { curve, s, i };
  });
  const tags = CITIES.map(([name, lat, lon], i) => {
    const p = place(lat, lon, 1.01), s = spark(i ? "#fff" : GOLD, i ? 0.075 : 0.13); s.position.copy(p); earth.add(s);
    const e = document.createElement("span"); e.className = "city" + (i ? "" : " home"); e.textContent = name; el.append(e); return { p, e };
  });
  const orbits = [[1.32, PINK, 1.25, 0.35], [1.5, BLUE, 1.0, -0.5], [1.42, MINT, 1.5, 0.15]].map(([r, color, x, y], i) => { const o = new T.Group(); o.rotation.set(x, y, 0); const s = spark(color, 0.14); o.add(tube(new Circle(r), color, 0.003, 0.1, true, 160), s); root.add(o); return { r, s, i }; });
  const S = 260, sp = new Float32Array(S * 3), sc = new Float32Array(S * 3).fill(1), sg = new T.BufferGeometry(), sm = new T.PointsMaterial({ map: dotTexture, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, size: 3 });
  for (let i = 0; i < S; i++) { const a = Math.random() * 6.28, d = 1.25 + Math.random() * 2.6; sp.set([Math.cos(a) * d, Math.sin(a) * d * 0.8, Math.random() * 7 - 5], i * 3); }
  sg.setAttribute("position", new T.BufferAttribute(sp, 3)); sg.setAttribute("color", new T.BufferAttribute(sc, 3)); const stars = new T.Points(sg, sm); stars.frustumCulled = false; root.add(stars);
  let spin = -1.25, vel = 0, tilt = 0.35, grab = null; const v = new T.Vector3(), w = new T.Vector3();
  el.addEventListener("pointerdown", (e) => { grab = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (!grab) return; vel = (e.clientX - grab.x) * 0.006; spin += vel; tilt = clamp(tilt + (e.clientY - grab.y) * 0.004, -0.7, 0.9); grab = { x: e.clientX, y: e.clientY }; });
  for (const k of ["pointerup", "pointercancel"]) el.addEventListener(k, () => { grab = null; });
  return { root, fit: (r) => Math.min(r.width / 3.1, r.height / 3.05), frame(t, dt, k, camera, r, ctx) {
    if (!grab) { vel *= 0.95; spin += vel + (still ? 0 : dt * 0.13); }
    earth.rotation.set(tilt, spin, 0); pm.size = Math.max(3.2, k * 0.026) * ctx.unit;
    arcs.forEach((q) => { const u = (t * 0.28 + q.i * 0.23) % 1; q.curve.getPoint(u, q.s.position); q.s.material.opacity = Math.sin(u * Math.PI); });
    orbits.forEach((q) => { const u = t * (0.5 - q.i * 0.12) + q.i * 2; q.s.position.set(Math.cos(u) * q.r, Math.sin(u) * q.r, 0); });
    for (let i = 0; i < S; i++) { let z = sp[i * 3 + 2] + (still ? 0 : dt * 0.8); if (z > 2) z = -5; sp[i * 3 + 2] = z; const l = clamp((z + 5) / 4) * clamp((2 - z) / 0.7); sc[i * 3] = l * 0.8; sc[i * 3 + 1] = l * 0.9; sc[i * 3 + 2] = l; }
    sg.attributes.position.needsUpdate = sg.attributes.color.needsUpdate = true; sm.size = Math.max(2.6, k * 0.016) * ctx.unit;
    earth.updateWorldMatrix(true, false);
    tags.forEach(({ p, e }) => {
      v.copy(p).applyMatrix4(earth.matrixWorld); w.copy(p).transformDirection(earth.matrixWorld); const front = w.z > 0.28; v.project(camera);
      e.style.opacity = front ? 1 : 0; e.style.transform = `translate(${((v.x + 1) / 2) * ctx.W - r.left + (e.textContent === "Dubai" ? -9 - e.offsetWidth : 9)}px, ${((1 - v.y) / 2) * ctx.H - r.top - 13}px)`;
    });
  } };
}

/** Growth planner bars: today plus 13 weeks, always drawn from zero. */
function graph(el) {
  const root = new T.Group(), N = 14, inner = new T.Group(); root.add(inner);
  const slab = new T.Mesh(new RoundedBoxGeometry(12.8, 0.3, 3, 4, 0.14), new T.MeshPhysicalMaterial({ color: "#13204d", roughness: 0.3, clearcoat: 1 })); slab.position.y = -0.15;
  inner.add(slab, (() => { const o = neon([...new T.EdgesGeometry(new T.BoxGeometry(12.8, 0.02, 3)).attributes.position.array], BLUE, 1.6, 0.2); o.position.y = 0.02; return o; })());
  const geo = new RoundedBoxGeometry(0.6, 1, 1.2, 3, 0.07); geo.translate(0, 0.5, 0);
  const stops = [BLUE, PURPLE, PINK, ORANGE].map((c) => new T.Color(c));
  const bars = Array.from({ length: N }, (_, i) => {
    const u = (i / (N - 1)) * 3, j = Math.min(2, Math.floor(u)), c = stops[j].clone().lerp(stops[j + 1], u - j);
    const mesh = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: 0.32, roughness: 0.25, clearcoat: 1 })); mesh.position.x = (i - (N - 1) / 2) * 0.88; inner.add(mesh); return { mesh, now: 0.02, to: 0.02 };
  });
  const tags = [...el.querySelectorAll(".tag")], v = new T.Vector3();
  const set = (vals) => { const top = Math.max(...vals); vals.forEach((x, i) => { bars[i].to = (x / top) * 5; }); };
  if (window.plan) set(window.plan); addEventListener("plan", (e) => set(e.detail));
  let spin = -0.42, want = -0.42, grab = null;
  el.addEventListener("pointerdown", (e) => { grab = { x: e.clientX, w: want }; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (grab) want = clamp(grab.w + (e.clientX - grab.x) * 0.008, -1.1, 1.1); });
  for (const k of ["pointerup", "pointercancel"]) el.addEventListener(k, () => { grab = null; });
  return { root, fit: (r) => Math.min(r.width / 13.4, r.height / 7.6), frame(t, dt, k, camera, r, ctx) {
    spin += (want + (grab || still ? 0 : Math.sin(t * 0.4) * 0.09) - spin) * (still ? 1 : 0.08); inner.rotation.set(0.3, spin, 0); inner.position.y = -2.4;
    const seen = r.top < ctx.H * 0.8;
    bars.forEach((q, i) => { if (seen || still) q.now += (q.to - q.now) * (still ? 1 : 0.1 - i * 0.004); q.mesh.scale.y = Math.max(0.02, q.now); });
    inner.updateWorldMatrix(true, false);
    [[tags[0], bars[0]], [tags[1], bars[N - 1]]].forEach(([e, q]) => { v.set(q.mesh.position.x, q.mesh.scale.y + 0.4, 0).applyMatrix4(inner.matrixWorld).project(camera); const w = e.offsetWidth; e.style.transform = `translate(${clamp(((v.x + 1) / 2) * ctx.W - r.left - w / 2, 0, r.width - w)}px, ${((1 - v.y) / 2) * ctx.H - r.top - e.offsetHeight}px)`; });
  } };
}

/** Shapes for the turning flowers: how many copies go round, then the lines of one copy. Units: 95 is the outer edge. */
const curve = (f, n = 22) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const oval = (y, rx, ry) => curve((u) => [Math.sin(u * 6.28319) * rx, y + Math.cos(u * 6.28319) * ry], 36);
const bend = (a, b, c) => curve((u) => [0, 1].map((k) => (1 - u) ** 2 * a[k] + 2 * u * (1 - u) * b[k] + u * u * c[k]));
const bend3 = (a, b, c, d) => curve((u) => [0, 1].map((k) => (1 - u) ** 3 * a[k] + 3 * u * (1 - u) ** 2 * b[k] + 3 * u * u * (1 - u) * c[k] + u ** 3 * d[k]));
const SHAPES = {
  star: [9, [[0, 95], [24, 34], [-24, 34], [0, 95]]], petal: [12, oval(55, 14, 38)], diamond: [6, [[0, 95], [26, 50], [0, 30], [-26, 50], [0, 95]]],
  arrow: [24, [[0, 40], [0, 95]], [[-5, 87], [0, 95], [5, 87]]], circle: [9, oval(48, 44, 44)], square: [8, [[0, 101], [31, 70], [0, 39], [-31, 70], [0, 101]]],
  key: [16, [[-18, 92], [18, 92], [8, 55], [-8, 55], [-18, 92]]], leaf: [10, bend([0, 0], [60, 30], [0, 95]), bend([0, 95], [-20, 55], [0, 0])],
  gem: [5, [[0, 95], [34, 70], [22, 30], [0, 18], [-22, 30], [-34, 70], [0, 95]]], spoke: [36, [[0, 30], [20, 92]]],
  heart: [7, bend3([0, 20], [50, 40], [50, 100], [0, 90]), bend3([0, 90], [-50, 100], [-50, 40], [0, 20])],
};
/** A 3D line flower that opens when it scrolls into view. Every page has its own shape and colours. */
function pattern(el) {
  const [count, ...lines] = SHAPES[el.dataset.shape], two = el.dataset.colors.split(","), root = new T.Group();
  const rings = [[1, 0.5, two[0], 1.7], [0.56, -0.42, two[1], 1.7], [0.27, 0.3, "#ffffff", 1.1]].map(([size, cup, color, w], j) => {
    const pts = [];
    for (let i = 0; i < count; i++) { const c = Math.cos((i / count) * 6.28319), n = Math.sin((i / count) * 6.28319); for (const l of lines) { const q = l.map(([x, y]) => { const d = (x * x + y * y) / 9025; return [((x * c - y * n) / 95) * size, ((x * n + y * c) / 95) * size, (d * cup - cup * 0.5) * size]; }); for (let k = 0; k + 1 < q.length; k++) pts.push(...q[k], ...q[k + 1]); } }
    const g = neon(pts, color, w, 0.14); root.add(g); return { g, j };
  });
  let open = still ? 1 : 0;
  return { root, fit: (r) => Math.min(r.width, r.height) / 2.25, frame(t, dt, k, camera, r, ctx) {
    if (r.top < ctx.H * 0.82) open = Math.min(1, open + dt / 1.6); const o = Math.max(0.001, ease(open));
    root.rotation.set(-0.5 + Math.sin(t * 0.4) * 0.35 + ctx.my * 0.3, Math.cos(t * 0.33) * 0.5 + ctx.mx * 0.4, 0);
    rings.forEach(({ g, j }) => { g.scale.set(o, o, 3 - 2 * o); g.rotation.z = (j % 2 ? -1.7 : 1) * (t * 0.3 + scrollY * 0.001) + (1 - o) * 3; });
  } };
}

/** Glossy social icons floating around the hero photo. */
function icons(el) {
  const root = new T.Group(), ex = (s, d) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 24 }); g.center(); return g; };
  const gloss = (color) => new T.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.18, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 }), white = gloss("#f5f8ff"); white.emissiveIntensity = 0.05;
  const play = new T.Group(), tri = new T.Shape(); tri.moveTo(-0.3, -0.38); tri.lineTo(0.4, 0); tri.lineTo(-0.3, 0.38); tri.closePath();
  const pt = new T.Mesh(ex(tri, 0.12), white); pt.position.set(0.05, 0, 0.36); play.add(new T.Mesh(new RoundedBoxGeometry(2.1, 1.5, 0.55, 6, 0.26), gloss("#ff2f55")), pt);
  const h = new T.Shape(); h.moveTo(0, -0.62); h.bezierCurveTo(-0.95, 0.02, -0.72, 0.72, -0.3, 0.68); h.bezierCurveTo(-0.1, 0.66, 0, 0.5, 0, 0.4); h.bezierCurveTo(0, 0.5, 0.1, 0.66, 0.3, 0.68); h.bezierCurveTo(0.72, 0.72, 0.95, 0.02, 0, -0.62);
  const heart = new T.Mesh(ex(h, 0.28), gloss(PINK));
  const b = new T.Shape(), w = 0.75, k = 0.46, q = 0.26; b.moveTo(-w + q, -k); b.lineTo(-0.36, -k); b.lineTo(-0.44, -k - 0.36); b.lineTo(0, -k); b.lineTo(w - q, -k); b.quadraticCurveTo(w, -k, w, -k + q); b.lineTo(w, k - q); b.quadraticCurveTo(w, k, w - q, k); b.lineTo(-w + q, k); b.quadraticCurveTo(-w, k, -w, k - q); b.lineTo(-w, -k + q); b.quadraticCurveTo(-w, -k, -w + q, -k);
  const chat = new T.Group(); chat.add(new T.Mesh(ex(b, 0.26), gloss("#2f7dff")), ...[-0.34, 0, 0.34].map((x) => { const d = new T.Mesh(new T.SphereGeometry(0.1, 20, 14), white); d.position.set(x, 0.09, 0.22); return d; }));
  const cam = new T.Group(), rim = new T.Mesh(new T.TorusGeometry(0.33, 0.085, 18, 48), white), eye = new T.Mesh(new T.SphereGeometry(0.09, 18, 12), white); rim.position.z = 0.3; eye.position.set(0.42, 0.42, 0.28); cam.add(new T.Mesh(new RoundedBoxGeometry(1.5, 1.5, 0.55, 6, 0.36), gloss("#b44dff")), rim, eye);
  const up = new T.Group(); [0.5, 0.85, 1.3].forEach((y, i) => { const m = new T.Mesh(new RoundedBoxGeometry(0.34, y, 0.4, 4, 0.1), gloss([CYAN, PURPLE, ORANGE][i])); m.position.set((i - 1) * 0.46, y / 2 - 0.6, 0); up.add(m); });
  const list = [play, heart, chat, cam, up]; list.forEach((o) => root.add(o));
  return { root, fit: () => 1, frame(t, dt, _, camera, r, ctx) {
    const small = ctx.W < 760, u = small ? 23 : clamp(ctx.W / 26, 34, 58), x = small ? ctx.W * 0.39 : Math.min(ctx.W * 0.37, 500), half = r.height / 2;
    const at = [[-x, half * 0.42, 1], [x, half * 0.5, 1.05], [x * 0.84, -half * 0.62, 1], [-x * 0.86, -half * 0.55, 0.95], [-x * 1.02, half * -0.05, small ? 0 : 0.85]];
    list.forEach((o, i) => { const g = still ? 1 : ease((t - 0.5 - i * 0.14) / 1.2), [px, py, s] = at[i]; o.scale.setScalar(Math.max(0.001, u * s * g)); o.position.set(px * (0.4 + 0.6 * g) + ctx.mx * (14 + i * 6), py + Math.sin(t * 0.9 + i * 1.7) * 9 + ctx.my * 10, 0); o.rotation.set(Math.sin(t * 0.7 + i) * 0.18 - ctx.my * 0.25, (px < 0 ? 0.35 : -0.35) + Math.sin(t * 0.55 + i * 2) * 0.4 + ctx.mx * 0.4, Math.sin(t * 0.5 + i) * 0.1); });
  } };
}

export function start(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }), scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 10, 9000);
  const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); scene.environmentIntensity = 0.45;
  const key = new T.DirectionalLight("#fff", 2.2), fill = new T.DirectionalLight("#7a5cff", 1.6); key.position.set(-0.6, 1, 1); fill.position.set(1, -0.6, 0.6); scene.add(key, fill);
  const drift = edges(scene), makers = { globe, graph, pattern, icons };
  const items = [...document.querySelectorAll("[data-3d]")].map((el) => { const o = makers[el.dataset["3d"]](el); scene.add(o.root); return { el, ...o }; });
  const ctx = { W: 1, H: 1, mx: 0, my: 0, unit: 1 }, aim = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { aim.x = (e.clientX / ctx.W) * 2 - 1; aim.y = 1 - (e.clientY / ctx.H) * 2; } }, { passive: true });
  const size = () => {
    ctx.W = canvas.clientWidth; ctx.H = canvas.clientHeight; const ratio = Math.min(devicePixelRatio, 1.5); r.setPixelRatio(ratio); r.setSize(ctx.W, ctx.H, false); res.set(ctx.W, ctx.H);
    camera.aspect = ctx.W / ctx.H; const d = ctx.H / 2 / Math.tan((camera.fov * Math.PI) / 360); camera.position.set(0, 0, d); camera.near = d / 20; camera.far = d * 3; camera.updateProjectionMatrix();
    ctx.unit = 1 / Math.tan((camera.fov * Math.PI) / 360); // PointsMaterial size that equals one CSS pixel at z = 0
  };
  new ResizeObserver(size).observe(canvas); size();
  let t = still ? 5 : 0, last = performance.now(), id = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!still) t += dt;
    ctx.mx += (aim.x - ctx.mx) * 0.06; ctx.my += (aim.y - ctx.my) * 0.06; drift(t, ctx.W, ctx.H, ctx.mx, ctx.my);
    for (const q of items) { const b = q.el.getBoundingClientRect(); if (!(q.root.visible = b.bottom > -160 && b.top < ctx.H + 160)) continue; const k = q.fit(b); q.root.position.set(b.left + b.width / 2 - ctx.W / 2, ctx.H / 2 - b.top - b.height / 2, 0); q.root.scale.setScalar(k); q.frame(t, dt, k, camera, b, ctx); }
    r.render(scene, camera); id = requestAnimationFrame(frame);
  };
  document.addEventListener("visibilitychange", () => { cancelAnimationFrame(id); if (!document.hidden) { last = performance.now(); id = requestAnimationFrame(frame); } });
  id = requestAnimationFrame(frame);
}
