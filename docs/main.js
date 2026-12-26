const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = new Intl.NumberFormat("en");

// Sections rise into place once. Without JavaScript everything is simply visible.
const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); seen.unobserve(e.target); } }), { threshold: 0.15 });
$$(".in, .dial").forEach((el) => seen.observe(el));

// Cards and photo tilt towards the pointer.
if (!calm && matchMedia("(hover: hover)").matches) $$("[data-tilt]").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    for (const [k, v] of [["--rx", (0.5 - y) * 16 + "deg"], ["--ry", (x - 0.5) * 18 + "deg"], ["--mx", x * 100 + "%"], ["--my", y * 100 + "%"], ["--glow", 1]]) el.style.setProperty(k, v);
  });
  el.addEventListener("pointerleave", () => { for (const k of ["--rx", "--ry", "--glow"]) el.style.removeProperty(k); });
});

// The process line is drawn as you scroll.
const path = $(".path");
if (!calm) {
  let queued = false;
  const move = () => { queued = false; const b = path.getBoundingClientRect(); path.style.setProperty("--p", Math.min(1, Math.max(0.02, (innerHeight * 0.85 - b.top) / (b.height + innerHeight * 0.12))).toFixed(3)); };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(move); } }, { passive: true });
  move();
}

// Growth planner. Three months of compound growth, shown week by week.
const start = $("#start"), rate = $("#rate"), tags = $$(".tag"), chart = $(".chart");
let setBars = (v) => {
  let f = $(".flat"); if (!f) { f = document.createElement("div"); f.className = "flat"; f.append(...v.map(() => document.createElement("i"))); chart.prepend(f); tags.forEach((t) => (t.hidden = true)); }
  $$("i", f).forEach((el, i) => (el.style.height = (v[i] / v.at(-1)) * 92 + "%"));
};
function plan(draw = true) {
  const s = Number((10 ** Number(start.value)).toPrecision(2)), r = Number(rate.value) / 100;
  const v = Array.from({ length: 14 }, (_, w) => s * (1 + r) ** ((w / 13) * 3)), end = Math.round(v[13]);
  $("#start-out").textContent = fmt.format(s); $("#rate-out").textContent = rate.value + "% a month"; $("#sum").textContent = fmt.format(end);
  start.setAttribute("aria-valuetext", fmt.format(s) + " followers");
  tags[0].textContent = "Today: " + fmt.format(s); tags[1].textContent = "Day 90: " + fmt.format(end);
  for (const el of [start, rate]) el.style.setProperty("--v", ((el.value - el.min) / (el.max - el.min)) * 100 + "%");
  if (draw) setBars(v);
}
start.addEventListener("input", () => plan()); rate.addEventListener("input", () => plan());
plan(false);

// 3D loads after the words are on screen; older devices keep the drawings.
const webgl = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
if (!webgl) plan();
else import("./scene.js?v=2").then(({ hero, graph }) => {
  hero($("#hero3d")); document.documentElement.classList.add("live");
  const c = document.createElement("canvas"); c.setAttribute("role", "img"); c.setAttribute("aria-label", "3D bar graph of the planned growth over 90 days. Drag to turn it."); chart.prepend(c);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setBars = graph(c, tags); $(".flat")?.remove(); tags.forEach((t) => (t.hidden = false)); plan(); } }, { rootMargin: "500px" }).observe(chart);
}).catch(() => plan());
