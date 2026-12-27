const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, hover = matchMedia("(hover: hover)").matches, fmt = new Intl.NumberFormat("en");

$(".menu").addEventListener("click", (e) => { const open = $(".top").classList.toggle("open"); e.target.textContent = open ? "Close" : "Menu"; e.target.setAttribute("aria-expanded", open); });

const clock = (zone, extra) => new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "2-digit", minute: "2-digit", ...extra });
const faces = $$("[data-zone]").map((el) => [el, clock(el.dataset.zone, el.dataset.long ? { weekday: "short", month: "short", day: "numeric", second: "2-digit", timeZoneName: "short" } : el.dataset.sec ? { second: "2-digit" } : {})]);
const tell = () => { const now = new Date(); faces.forEach(([el, f]) => { const s = f.format(now); if (el.textContent !== s) el.textContent = s; }); };
tell(); setInterval(tell, 1000);
const dials = $$("[data-dial]").map((el) => [el, new Intl.DateTimeFormat("en-US", { timeZone: el.dataset.dial, hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" })]);
const hands = () => { const now = new Date(); dials.forEach(([el, f]) => { const p = {}; f.formatToParts(now).forEach((x) => { p[x.type] = +x.value; }); el.classList.toggle("night", p.hour < 6 || p.hour >= 18); [["h", (p.hour % 12) * 30 + p.minute / 2], ["m", p.minute * 6 + p.second / 10], ["s", p.second * 6]].forEach(([c, a]) => $("." + c, el).setAttribute("transform", `rotate(${a} 50 ${el.dataset.y})`)); }); };
hands(); setInterval(hands, 1000);

const seen = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); seen.unobserve(e.target); } }), { threshold: 0.12 });
$$(".in").forEach((el) => seen.observe(el));

if (!calm && hover) {
  $$("[data-tilt]").forEach((el) => {
    el.addEventListener("pointermove", (e) => { const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; for (const [k, v] of [["--rx", (0.5 - y) * 18 + "deg"], ["--ry", (x - 0.5) * 20 + "deg"], ["--mx", x * 100 + "%"], ["--my", y * 100 + "%"], ["--glow", 1]]) el.style.setProperty(k, v); });
    el.addEventListener("pointerleave", () => { for (const k of ["--rx", "--ry", "--glow"]) el.style.removeProperty(k); });
  });
  $$(".btn:not(.bar)").forEach((el) => { // buttons lean towards the pointer
    el.addEventListener("pointermove", (e) => { const b = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * 0.16}px, ${(e.clientY - b.top - b.height / 2) * 0.28}px)`; });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}

// Growth planner: three months of compound growth, shown week by week.
const start = $("#start"), rate = $("#rate");
if (start) {
  const flat = () => { const c = $(".chart"); $$("i", c).forEach((x) => x.remove()); c.append(...window.plan.map((v) => { const i = document.createElement("i"); i.style.height = (v / window.plan[13]) * 96 + "%"; return i; })); };
  const plan = () => {
    const s = Number((10 ** Number(start.value)).toPrecision(2)), r = Number(rate.value) / 100; window.plan = Array.from({ length: 14 }, (_, w) => s * (1 + r) ** ((w / 13) * 3));
    const end = fmt.format(Math.round(window.plan[13])), [a, b] = $$(".tag"); $("#start-out").textContent = fmt.format(s); $("#rate-out").textContent = rate.value + "% a month"; $("#sum").textContent = end; a.textContent = "Today: " + fmt.format(s); b.textContent = "Day 90: " + end;
    start.setAttribute("aria-valuetext", fmt.format(s) + " followers"); for (const el of [start, rate]) el.style.setProperty("--v", ((el.value - el.min) / (el.max - el.min)) * 100 + "%");
    dispatchEvent(new CustomEvent("plan", { detail: window.plan })); if (document.documentElement.classList.contains("no3d")) flat();
  };
  start.addEventListener("input", plan); rate.addEventListener("input", plan); addEventListener("no3d", flat); plan();
}

// Plan, create, publish: sample posts fly into the phone.
const go = $("#publish");
if (go) {
  const cards = $$(".post"), slots = $$(".slot"), marks = $$(".stages li"), wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms)), mark = (n) => marks.forEach((m, i) => m.classList.toggle("on", i === n));
  const love = (b) => { if (!calm) for (let i = 0; i < 9; i++) { const h = document.createElement("div"); h.className = "love"; h.innerHTML = `<svg viewBox="0 0 24 24"><path fill="${["#ff4d9a", "#ffa043", "#a867ff"][i % 3]}" d="M12 21C-4 10 5 0 12 7c7-7 16 3 0 14z"/></svg>`; h.style.left = b.left + b.width * Math.random() + "px"; h.style.top = b.top + b.height / 2 + "px"; document.body.append(h); h.animate([{ transform: "scale(0)", opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 160}px, ${-110 - Math.random() * 150}px) scale(${0.7 + Math.random()}) rotate(${(Math.random() - 0.5) * 70}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => h.remove(); } };
  let done = false, touched = false;
  const run = async () => {
    if (done) { done = false; slots.forEach((s) => { s.className = "slot"; }); cards.forEach((c) => { c.style.opacity = ""; }); mark(0); go.textContent = "Publish"; $("#said").textContent = ""; return; }
    go.disabled = true; mark(1); await wait(450); mark(2);
    const low = $(".phone").getBoundingClientRect().bottom > innerHeight + 120;
    if (low) $(".phone").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    await wait(low ? 650 : 0);
    for (const [i, c] of cards.entries()) {
      const a = c.getBoundingClientRect(), b = slots[i].getBoundingClientRect();
      if (!calm) { const f = c.cloneNode(true); f.classList.add("fly"); Object.assign(f.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" }); document.body.append(f); c.style.opacity = 0.18; await f.animate([{ transform: "perspective(900px)" }, { transform: `perspective(900px) translate(${(b.left - a.left) * 0.5}px, ${(b.top - a.top) * 0.5 - 90}px) rotateY(180deg) scale(.8)`, offset: 0.5 }, { transform: `perspective(900px) translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) rotateY(360deg) scale(.32)`, opacity: 0.6 }], { duration: 720, easing: "cubic-bezier(.4,0,.3,1)" }).finished; f.remove(); }
      slots[i].className = `slot done p${i + 1}`; love(slots[i].getBoundingClientRect());
    }
    done = true; go.disabled = false; go.textContent = "Start again"; $("#said").textContent = "Three sample posts published.";
  };
  go.addEventListener("click", () => { touched = true; run(); });
  // The first time it is on screen, a pointer shows how it works.
  if (!calm) { const eye = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return; eye.disconnect(); await wait(500); if (touched) return;
    const c = document.createElement("div"); c.className = "cur"; c.innerHTML = '<svg viewBox="0 0 26 32"><path d="M1 1v25l6-6 5 11 5-2-5-11h9z" fill="#fff" stroke="#07102b" stroke-width="1.5"/></svg>'; go.after(c);
    await c.animate([{ transform: "translate(230px, 120px)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "none", opacity: 1 }], { duration: 1300, easing: "cubic-bezier(.4,0,.2,1)" }).finished;
    if (!touched) { go.animate([{ scale: 1 }, { scale: 0.86 }, { scale: 1 }], 320); await wait(200); if (!touched) run(); }
    c.animate([{ opacity: 1 }, { opacity: 0 }], 500).onfinish = () => c.remove();
  }, { threshold: 0.6 }); eye.observe($(".ideas")); }
}

// 3D loads after the words are on screen. Older devices keep a simpler page.
const webgl = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
const plain = () => { document.documentElement.classList.add("no3d"); dispatchEvent(new Event("no3d")); };
if (webgl) import("./scene.js?v=my5nf7it").then((m) => m.start($("#space"))).catch(plain); else plain();
