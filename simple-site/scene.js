// 3D scenes for the simple website. Rebuild docs/scene.js with: npm run build:simple
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const BG = "#07141a", CORAL = "#ff5c39", ICE = "#a9d3e4", STEEL = "#1d4657", DEEP = "#0f2832";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - (1 - clamp(t)) ** 4;

function stage(canvas, clear) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: !clear, powerPreference: "high-performance" });
  if (clear) r.setClearColor(clear);
  r.toneMapping = T.NeutralToneMapping;
  const scene = new T.Scene(), pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
  return { r, scene, camera };
}
/** Draws only while the canvas is on screen and the tab is visible. */
function loop(canvas, s, layout, frame) {
  let on = false, id = 0, t = 0, last = 0;
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    s.r.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.5 : 1.75));
    s.r.setSize(w, h, false);
    s.camera.aspect = w / h;
    layout(w, h);
    s.camera.updateProjectionMatrix();
    if (!id) draw(0);
  };
  const draw = (dt) => { frame(t += dt, dt); s.r.render(s.scene, s.camera); };
  const tick = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; draw(dt); id = requestAnimationFrame(tick); };
  const sync = () => {
    const go = on && !document.hidden;
    if (go && !id) { last = performance.now(); id = requestAnimationFrame(tick); }
    if (!go && id) { cancelAnimationFrame(id); id = 0; }
  };
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener("visibilitychange", sync);
  size();
}
const extrude = (shape, depth) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 24 }); g.center(); return g; };
function icons() {
  const coral = new T.MeshPhysicalMaterial({ color: CORAL, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 });
  const white = new T.MeshPhysicalMaterial({ color: "#f4fbff", roughness: 0.3, clearcoat: 0.6 });
  const ice = new T.MeshPhysicalMaterial({ color: ICE, roughness: 0.22, metalness: 0.25, clearcoat: 1 });
  const play = new T.Group(), tri = new T.Shape();
  tri.moveTo(-0.3, -0.38); tri.lineTo(0.4, 0); tri.lineTo(-0.3, 0.38); tri.closePath();
  const pt = new T.Mesh(extrude(tri, 0.12), white); pt.position.set(0.05, 0, 0.36);
  play.add(new T.Mesh(new RoundedBoxGeometry(2.1, 1.5, 0.55, 6, 0.26), coral), pt);
  const h = new T.Shape();
  h.moveTo(0, -0.62); h.bezierCurveTo(-0.95, 0.02, -0.72, 0.72, -0.3, 0.68); h.bezierCurveTo(-0.1, 0.66, 0, 0.5, 0, 0.4); h.bezierCurveTo(0, 0.5, 0.1, 0.66, 0.3, 0.68); h.bezierCurveTo(0.72, 0.72, 0.95, 0.02, 0, -0.62);
  const heart = new T.Mesh(extrude(h, 0.26), coral);
  const b = new T.Shape(), w = 0.75, k = 0.46, q = 0.26;
  b.moveTo(-w + q, -k); b.lineTo(-0.36, -k); b.lineTo(-0.44, -k - 0.36); b.lineTo(0, -k); b.lineTo(w - q, -k); b.quadraticCurveTo(w, -k, w, -k + q); b.lineTo(w, k - q); b.quadraticCurveTo(w, k, w - q, k); b.lineTo(-w + q, k); b.quadraticCurveTo(-w, k, -w, k - q); b.lineTo(-w, -k + q); b.quadraticCurveTo(-w, -k, -w + q, -k);
  const chat = new T.Group(), dots = [-0.34, 0, 0.34].map((x) => { const d = new T.Mesh(new T.SphereGeometry(0.1, 20, 14), new T.MeshStandardMaterial({ color: DEEP, roughness: 0.5 })); d.position.set(x, 0.09, 0.2); return d; });
  chat.add(new T.Mesh(extrude(b, 0.24), ice), ...dots);
  return [play, heart, chat];
}

export function hero(canvas) {
  const s = stage(canvas, BG), { scene, camera, r } = s, small = innerWidth < 760;
  scene.fog = new T.Fog(BG, 19, 38);
  scene.environmentIntensity = 0.3;
  const sun = new T.DirectionalLight("#dff3ff", 2.5); sun.position.set(-7, 13, 7);
  const rim = new T.DirectionalLight(CORAL, 1.6); rim.position.set(12, 5, -9);
  scene.add(sun, rim);
  if (!small) {
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 40 });
  }
  const nx = small ? 26 : 38, nz = small ? 15 : 21, gap = small ? 0.78 : 0.7, n = nx * nz, mid = nz >> 1;
  const geo = new RoundedBoxGeometry(gap * 0.84, 1, gap * 0.84, 2, 0.07); geo.translate(0, 0.5, 0);
  const field = new T.InstancedMesh(geo, new T.MeshPhysicalMaterial({ roughness: 0.34, metalness: 0.12, clearcoat: 0.5, clearcoatRoughness: 0.3 }), n);
  field.castShadow = field.receiveShadow = !small; field.frustumCulled = false; field.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const world = new T.Group(); world.add(field); scene.add(world);
  const cells = [], m = new T.Matrix4(), c = new T.Color(), lo = new T.Color(DEEP), md = new T.Color(STEEL), hi = new T.Color(ICE), hot = new T.Color(CORAL);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const u = i / (nx - 1), x = (i - (nx - 1) / 2) * gap, z = (j - mid) * gap, line = j === mid;
    const ridge = Math.exp(-(z * z) / 7.5), up = 0.25 + 5.4 * u ** 2.3;
    const noise = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453, rnd = noise - Math.floor(noise);
    const base = line ? up + 0.35 : 0.18 + up * ridge * (0.55 + 0.35 * rnd) + 0.35 * rnd;
    if (line) c.copy(hot); else { const k = clamp(base / 4.2); c.copy(lo).lerp(md, clamp(k * 2.2)).lerp(hi, clamp(k * 1.5 - 0.35)); }
    field.setColorAt(cells.length, c);
    cells.push({ x, z, u, base, line, bump: 0, wave: x * 0.5 + z * 0.62 });
  }
  const floats = icons().map((o, i) => {
    o.traverse((q) => { q.castShadow = !small; }); world.add(o);
    return { o, wide: [[4.1, 7.2, 0.9], [7.5, 8.3, 1.4], [1.3, 4.3, 1.2]][i], tall: [[6.3, 5.9, 0.9], [9, 7.4, 1.4], [1.4, 4.5, 1.2]][i], s: [0.92, 1.05, 0.95][i], d: i * 2.1 };
  });
  const mouse = new T.Vector2(9, 9), look = new T.Vector2(), ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), -1), hit = new T.Vector3(99, 0, 99);
  const area = canvas.parentElement;
  if (!still && matchMedia("(hover: hover)").matches) {
    area.addEventListener("pointermove", (e) => { const b = canvas.getBoundingClientRect(); mouse.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); });
    area.addEventListener("pointerleave", () => mouse.set(9, 9));
  }
  let narrow = false, phone = false;
  loop(canvas, s, (w, h) => { narrow = w / h < 1; phone = w < 560; camera.fov = narrow ? 40 : 32; }, (t) => {
    const time = still ? 4 : t, down = still ? 0 : clamp(scrollY / innerHeight);
    const has = mouse.x < 2; look.lerp(has ? mouse : new T.Vector2(), 0.05);
    if (narrow) { camera.position.set(1.5 + look.x, 12.5 - down * 3, 22 - down * 4); camera.lookAt(3.4, 5.6 - down * 2, 0); }
    else { camera.position.set(-2.5 + look.x * 1.3 + down * 4, 7.6 + look.y * 0.8 - down * 3.4, 20.5 - down * 6); camera.lookAt(-0.6 + down * 3, 4.5 - down, 0); }
    world.rotation.y = narrow ? -0.35 : -0.2 + look.x * 0.04;
    camera.updateMatrixWorld();
    if (has) { ray.setFromCamera(mouse, camera); if (ray.ray.intersectPlane(plane, hit)) world.worldToLocal(hit); } else hit.set(99, 0, 99);
    cells.forEach((q, i) => {
      const grow = still ? 1 : ease((time - q.u * 1.1) / 1.5), dx = q.x - hit.x, dz = q.z - hit.z;
      q.bump += ((has ? 1.5 * Math.exp(-(dx * dx + dz * dz) / 2.4) : 0) - q.bump) * 0.09;
      const y = Math.max(0.03, grow * (q.base + (q.line ? 0.1 : 0.2) * Math.sin(time * 1.1 - q.wave) + q.bump));
      m.makeScale(1, y, 1); m.setPosition(q.x, 0, q.z); field.setMatrixAt(i, m);
    });
    field.instanceMatrix.needsUpdate = true;
    floats.forEach(({ o, wide, tall, s: k, d }, i) => {
      const p = narrow ? tall : wide; o.visible = !phone || i === 0;
      const g = still ? 1 : ease((time - 1.3 - i * 0.18) / 1.1);
      o.scale.setScalar(Math.max(0.001, k * g)); o.position.set(p[0], p[1] + Math.sin(time * 0.9 + d) * 0.22 - (1 - g) * 2, p[2]);
      o.rotation.set(Math.sin(time * 0.7 + d) * 0.12, 0.1 + Math.sin(time * 0.55 + d) * 0.42, Math.sin(time * 0.5 + d) * 0.08);
    });
  });
}

/** The growth planner: today plus 13 weeks, always drawn from zero. */
export function graph(canvas, tags) {
  const s = stage(canvas), { scene, camera, r } = s, N = 14;
  scene.environmentIntensity = 0.4;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const sun = new T.DirectionalLight("#fff", 2.1); sun.position.set(-5, 11, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  const world = new T.Group(); scene.add(sun, world);
  const slab = new T.Mesh(new RoundedBoxGeometry(12.6, 0.36, 3.6, 4, 0.16), new T.MeshPhysicalMaterial({ color: "#12313d", roughness: 0.4, clearcoat: 0.6 }));
  slab.position.y = -0.18; slab.receiveShadow = true; world.add(slab);
  const geo = new RoundedBoxGeometry(0.62, 1, 1.5, 3, 0.08); geo.translate(0, 0.5, 0);
  const a = new T.Color("#1f566b"), b = new T.Color("#5fa3bd");
  const bars = Array.from({ length: N }, (_, i) => {
    const mesh = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: i === N - 1 ? CORAL : a.clone().lerp(b, i / (N - 1)), roughness: 0.3, clearcoat: 0.8 }));
    mesh.position.x = (i - (N - 1) / 2) * 0.86; mesh.castShadow = mesh.receiveShadow = true; world.add(mesh);
    return { mesh, now: 0.02, to: 0.02 };
  });
  let spin = -0.42, want = -0.42, grab = null, seen = still;
  canvas.addEventListener("pointerdown", (e) => { grab = { x: e.clientX, w: want }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (grab) want = clamp(grab.w + (e.clientX - grab.x) * 0.008, -1.15, 1.15); });
  for (const n of ["pointerup", "pointercancel"]) canvas.addEventListener(n, () => { grab = null; });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { seen = true; o.disconnect(); } }, { threshold: 0.35 }).observe(canvas);
  const v = new T.Vector3();
  loop(canvas, s, (w, h) => { const k = Math.max(1, 1.45 / (w / h)); camera.fov = 30; camera.position.set(0, 6.4 * k, 18.5 * k); camera.lookAt(0, 2.5, 0); }, (t) => {
    spin += (want + (grab || still ? 0 : Math.sin(t * 0.4) * 0.07) - spin) * (still ? 1 : 0.08); world.rotation.y = spin;
    bars.forEach((q, i) => { if (seen) q.now += (q.to - q.now) * (still ? 1 : 0.1 - i * 0.004); q.mesh.scale.y = Math.max(0.02, q.now); });
    world.updateMatrixWorld();
    [[tags[0], bars[0]], [tags[1], bars[N - 1]]].forEach(([el, q]) => {
      v.set(q.mesh.position.x, q.mesh.scale.y + 0.35, 0).applyMatrix4(world.matrixWorld).project(camera);
      const half = el.offsetWidth / 2, x = clamp(((v.x + 1) / 2) * canvas.clientWidth, half, canvas.clientWidth - half);
      el.style.transform = `translate(${x - half}px, ${((1 - v.y) / 2) * canvas.clientHeight - el.offsetHeight}px)`;
    });
  });
  return (values) => { const top = Math.max(...values); values.forEach((x, i) => { bars[i].to = (x / top) * 5.3; }); };
}
