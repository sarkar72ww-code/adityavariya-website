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
if (webgl) import("./scene.js?v=20261231b").then((m) => m.start($("#space"))).catch(plain); else plain();

;(()=>{if(matchMedia("(prefers-reduced-motion:reduce)").matches||document.getElementById("fx2050"))return;
const c=document.createElement("canvas");c.id="fx2050";c.setAttribute("aria-hidden","true");document.body.append(c);const g=c.getContext("2d");let W,H,last=0;
const stars=Array.from({length:70},()=>({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()}));
const size=()=>{W=c.width=innerWidth;H=c.height=innerHeight};size();addEventListener("resize",size);
const taps=[];addEventListener("pointerdown",e=>taps.push({x:e.clientX,y:e.clientY,t:performance.now()}),{passive:true});
const draw=ms=>{requestAnimationFrame(draw);if(document.hidden||ms-last<33)return;last=ms;const t=ms/1000;g.clearRect(0,0,W,H);
for(const s of stars){const o=s.z;s.z-=.006;if(s.z<=.05){s.z=1;s.x=Math.random()*2-1;s.y=Math.random()*2-1;continue}const P=z=>[W/2+s.x/z*W*.3,H/2+s.y/z*H*.3];const a=P(o),b=P(s.z);g.strokeStyle=`hsla(${190+s.x*60},100%,75%,${(1-s.z)*.55})`;g.lineWidth=(1-s.z)*1.8;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
const h=H*.8,f=H-h;g.lineWidth=1;for(let i=0;i<9;i++){const p=((i+t*.6)%9)/9,y=h+f*p*p;g.strokeStyle=`rgba(80,200,255,${p*.3})`;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
g.strokeStyle="rgba(150,110,255,.16)";for(let i=-8;i<=8;i++){g.beginPath();g.moveTo(W/2+i*W*.04,h);g.lineTo(W/2+i*W*.28,H);g.stroke()}
for(let i=taps.length-1;i>=0;i--){const q=taps[i],p=(ms-q.t)/600;if(p>1){taps.splice(i,1);continue}for(const r of[1,.6]){g.strokeStyle=`rgba(120,230,255,${1-p})`;g.lineWidth=2;g.beginPath();g.arc(q.x,q.y,Math.max(0,p*70*r),0,7);g.stroke()}}};
requestAnimationFrame(draw)})();

;(()=>{const box=document.querySelector(".planner"),chart=document.querySelector(".chart");if(!box||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
const [a,b]=box.querySelectorAll("input[type=range]");if(!a||!b)return;let hold=0,seen=new Set(),t=0,prev=0;
const stop=()=>{hold=performance.now()+6000};for(const el of[box,chart])if(el)for(const ev of["pointerdown","pointermove","pointerup","keydown","input"])el.addEventListener(ev,e=>{if(e.isTrusted)stop()},{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target)));io.observe(box);if(chart)io.observe(chart);
const set=(el,f)=>{const lo=+el.min,hi=+el.max,s=+el.step||1;el.value=lo+Math.round((hi-lo)*f/s)*s;el.dispatchEvent(new Event("input",{bubbles:true}))};
const run=ms=>{requestAnimationFrame(run);if(ms-prev<90)return;const d=Math.min(.2,(ms-prev)/1000);prev=ms;if(document.hidden||!seen.size||ms<hold)return;t+=d;
set(a,.5+.45*Math.sin(t*.7));set(b,.4+.35*Math.sin(t*.43+2))};requestAnimationFrame(run)})();

;(()=>{const olds=[...document.querySelectorAll("svg.spin,svg.avsky")];if(!olds.length)return;const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const T=Math.PI*2,C=Math.cos,S=Math.sin,L=(n,f)=>Array.from({length:n},(_,i)=>u=>f(u,i,n));
const D={
index:[190,L(3,(u,i)=>{const a=u*T,w=i*.09,r=.68+(.28+w)*C(3*a);return[r*C(2*a),(.3+w)*S(3*a)*1.4,r*S(2*a)]})],
about:[165,[...L(2,(u,i)=>{const a=u*T*2.5+i*Math.PI;return[.55*C(a),u*2.2-1.1,.55*S(a)]}),...L(16,(u,i)=>{const v=i/15,a=v*T*2.5,k=u*2-1;return[.55*C(a)*k,v*2.2-1.1,.55*S(a)*k]})]],
services:[35,L(6,(u,i)=>{const a=u*T,r=1.1-i*.16,x=r*C(a),y=r*S(a),k=i*.55;return i%2?[x,y*C(k),y*S(k)]:[x*C(k),y,x*S(k)]})],
results:[140,L(5,(u,i)=>{const a=u*T*2+i*T/5,r=.12+u*.95;return[r*C(a),1.1-u*2.2,r*S(a)]})],
"account-recovery":[215,[...L(9,(u,i)=>{const b=(i+1)/10*Math.PI,a=u*T;return[S(b)*C(a),C(b),S(b)*S(a)]}),...L(8,(u,i)=>{const a=i/8*Math.PI,b=u*T;return[S(b)*C(a),C(b),S(b)*S(a)]})]],
book:[42,L(18,(u,i)=>{const a=i/18*T,b=a+2.3;return[(1-u)*.85*C(a)+u*.85*C(b),u*2.2-1.1,(1-u)*.85*S(a)+u*.85*S(b)]})],
login:[280,L(9,(u,i)=>{const a=u*T,s=(i/8-.5)*.7,r=.9+s*C(a/2);return[r*C(a),s*S(a/2)*1.6,r*S(a)]})],
contact:[175,L(12,(u,i)=>{const z=i/11*2-1,x=u*2-1;return[x,.28*S(Math.hypot(x,z)*9-performance.now()/300),z]})],
privacy:[120,L(14,(u,i)=>{const a=u*T,k=i/14*T,r=.75+.35*C(a);return[r*C(k),.35*S(a),r*S(k)]})],
terms:[320,L(7,(u,i)=>{const a=u*T,s=1.15-i*.14,p=[C(a),S(a)],m=Math.max(Math.abs(p[0]),Math.abs(p[1])),q=i*.35;const x=p[0]/m*s*.8,y=p[1]/m*s*.8;return[x*C(q)-y*S(q),x*S(q)+y*C(q),(i-3)*.22]})],
"refund-policy":[12,L(7,(u,i)=>{const a=u*T,d=1+S(a)**2,s=1.2-i*.05;return[s*C(a)/d,s*S(a)*C(a)/d+(i-3)*.07*C(a),.5*S(a)+(i-3)*.06]})]};
const page=(document.body.className.match(/on-([a-z0-9-]+)/)||[])[1],[hue,lines]=D[page]||D.index;
const list=olds.map(s=>{const c=document.createElement("canvas");c.className="y2222";c.width=c.height=600;c.setAttribute("aria-hidden","true");s.after(c);return c});
const draw=(c,t)=>{const g=c.getContext("2d");g.clearRect(0,0,600,600);g.globalCompositeOperation="lighter";const ry=t*.5,rx=.45+.2*S(t*.3);
const P=p=>{const x=p[0]*C(ry)-p[2]*S(ry),z=p[0]*S(ry)+p[2]*C(ry),y=p[1]*C(rx)-z*S(rx),d=p[1]*S(rx)+z*C(rx),k=3.6/(3.6-d);return[300+x*k*205,300+y*k*205,k]};
lines.forEach((f,i)=>{const pts=[];for(let j=0;j<=90;j++)pts.push(P(f(j/90)));const h=hue+i*(70/lines.length);
for(const[w,a]of[[9,.1],[2,.85]]){g.strokeStyle=`hsla(${h},100%,65%,${a})`;g.lineWidth=w;g.beginPath();pts.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
const q=P(f((t*.18+i*.137)%1));g.fillStyle="#fff";g.shadowColor=`hsl(${h},100%,65%)`;g.shadowBlur=22;g.beginPath();g.arc(q[0],q[1],5*q[2],0,7);g.fill();g.shadowBlur=0})};
let last=0;const frame=ms=>{if(!still)requestAnimationFrame(frame);if(document.hidden||(!still&&ms-last<33))return;last=ms;for(const c of list){const r=c.getBoundingClientRect();if(still||r.bottom>0&&r.top<innerHeight)draw(c,ms/1000)}};requestAnimationFrame(frame)})();
