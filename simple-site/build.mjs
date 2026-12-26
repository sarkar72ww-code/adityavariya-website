// Builds the simple website. Usage: node simple-site/build.mjs [output folder]   (default docs/preview)
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { buildSync } from "esbuild";
const out = process.argv[2] || "docs/preview", preview = out.includes("preview"), here = (f) => new URL(f, import.meta.url), site = "https://adityavariya.in/";
const v = Date.now().toString(36);

const NAV = [["index", "Home"], ["about", "About us"], ["services", "Services"], ["results", "Results"], ["account-recovery", "Account recovery"], ["book", "Book"], ["contact", "Contact"]];
const G = '<defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#4aa0ff"/><stop offset="1" stop-color="#a45cff"/></linearGradient><linearGradient id="h" x2="1" y2="1"><stop stop-color="#ff5aa5"/><stop offset="1" stop-color="#ffa043"/></linearGradient></defs>';
const ICON = {
  bars: '<rect fill="url(#g)" x="8" y="56" width="22" height="34" rx="6"/><rect fill="url(#g)" x="38" y="34" width="22" height="56" rx="6"/><rect class="pulse" fill="url(#h)" x="68" y="8" width="22" height="82" rx="6"/>',
  horn: '<path fill="url(#g)" d="M10 38h24l36-26v72L34 58H10z"/><path class="pulse" fill="url(#h)" d="M78 32q18 16 0 32z"/><path fill="#5b7bff" d="M22 62h14l6 24H28z"/>',
  page: '<rect fill="#5b7bff" x="24" y="6" width="60" height="70" rx="10"/><rect fill="url(#g)" x="10" y="18" width="60" height="72" rx="10"/><path d="M23 40h34M23 54h34M23 68h20" stroke="#0a1230" stroke-width="5" stroke-linecap="round"/><circle class="pulse" fill="url(#h)" cx="72" cy="80" r="14"/>',
  play: '<rect fill="url(#h)" x="4" y="16" width="88" height="64" rx="18"/><path class="pulse" fill="#fff" d="M38 32v32l29-16z"/>',
  heart: '<rect fill="url(#g)" x="8" y="8" width="80" height="80" rx="24"/><path class="pulse" fill="#fff" d="M48 72C16 50 26 28 40 31q6 1 8 8 2-7 8-8c14-3 24 19-8 41z"/>',
  group: '<circle fill="url(#g)" cx="34" cy="34" r="17"/><path fill="url(#g)" d="M4 88q0-32 30-32t30 32z"/><circle class="pulse" fill="url(#h)" cx="72" cy="38" r="13"/><path fill="url(#h)" d="M70 88q0-18-10-28 34-8 34 28z"/>',
  chat: '<path fill="url(#g)" d="M10 10h56q10 0 10 10v28q0 10-10 10H36L18 74V58h-8Q0 58 0 48V20Q0 10 10 10z"/><path class="pulse" fill="url(#h)" d="M54 66h28V38h4q10 0 10 10v22q0 10-10 10v12L70 80H54q-7 0-7-7t7-7z"/>',
  shield: '<path fill="url(#g)" d="M48 3l40 15v29q0 33-40 47Q8 80 8 47V18z"/><path class="pulse" d="M29 47l14 14 25-28" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>',
};
const svg = (k) => `<svg viewBox="0 0 96 96" aria-hidden="true">${ICON[k]}</svg>`;
const SERVICES = [
  ["bars", "Social Media Growth", "A joined-up growth plan for every platform your audience actually uses.", ["Audience and account review", "Platform priorities and targets", "Regular performance reports"]],
  ["horn", "Digital Marketing", "Campaigns that connect your content to enquiries, sign-ups and sales.", ["Campaign planning", "Paid social strategy", "Advertising budget billed separately"]],
  ["page", "Content Growth", "Sharper ideas, stronger openings and formats people come back for.", ["Topic and format research", "Hooks, titles and captions", "Content calendar"]],
  ["play", "YouTube Channel Growth", "Topic, title, thumbnail and retention: the things viewers respond to.", ["Channel and video audit", "Title and thumbnail direction", "Shorts and long-form planning"]],
  ["heart", "Instagram Growth", "A clear profile, consistent Reels and content worth sharing.", ["Profile and bio review", "Reels and carousel planning", "Monthly insight review"]],
  ["group", "Facebook Growth", "Bring a quiet Page back to life and build an audience that takes part.", ["Page review", "Video and post planning", "Community engagement plan"]],
  ["chat", "Social Media Consultation", "A one-to-one session with the founder about your accounts and next steps.", ["Your questions answered directly", "Honest view of what is realistic", "Prioritised action list"]],
  ["shield", "Disabled Account Recovery Assistance", "Guidance through Meta's official appeal process for Facebook and Instagram.", ["Review of the notice you received", "Help preparing a clear appeal", "No recovery guarantee"]],
];
const POSTS = [
  ["“3 morning habits”", "Instagram Reel", '<path d="M16 38h50v24q0 20-20 20H36q-20 0-20-20z" fill="#fff"/><path d="M66 44h6q12 0 12 11t-12 11h-7" fill="none" stroke="#fff" stroke-width="7"/><path d="M30 28q-7-8 0-16M47 28q-7-8 0-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'],
  ["“Edit a video in 60 seconds”", "YouTube Short", '<rect x="10" y="38" width="76" height="46" rx="8" fill="#fff"/><path d="M8 28l74-17 4 16-74 17z" fill="#fff"/><path d="M24 25l10 13M44 20l10 13M64 15l10 13" stroke="#e8264f" stroke-width="6"/><path d="M41 50v23l20-11.500z" fill="#e8264f"/>'],
  ["“New arrivals this week”", "Facebook post", '<path d="M16 34h64l7 50H9z" fill="#fff"/><path d="M33 42V28q0-15 15-15t15 15v14" fill="none" stroke="#fff" stroke-width="7"/><circle cx="33" cy="46" r="4" fill="#0a62ff"/><circle cx="63" cy="46" r="4" fill="#0a62ff"/>'],
];
const art = (a) => `<svg viewBox="0 0 96 96" aria-hidden="true">${a}</svg>`;
const STEPS = [["Consult", "Tell us about your accounts and goals."], ["Agree in writing", "Scope, fee and growth target, before you pay anything."], ["Grow", "We do the work and report progress."], ["Review at 90 days", "Results are checked against the target."]];
const cards = (list, full) => list.map(([k, t, d, p], i) => `<li class="card in${full ? " full" : ""}" data-tilt style="--i:${i % 4}">${svg(k)}<h3>${t}</h3><p>${d}</p>${full ? `<ul>${p.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}</li>`).join("\n");
const steps = `<ol class="steps">${STEPS.map(([t, d], i) => `<li class="in" data-tilt style="--i:${i}"><i>${i + 1}</i><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol>`;
const pattern = (sides, colors) => `<div class="pattern" data-3d="pattern" data-sides="${sides}" data-colors="${colors}" aria-hidden="true"></div>`;
const head = (t, d) => `<section class="band page"><div class="wrap"><h1 class="flow">${t}</h1>${d ? `<p class="lead">${d}</p>` : ""}</div></section>`;
const refund = `<section class="band"><div class="wrap refund in"><p class="n" aria-hidden="true">50%</p><div><h2>A target in writing, and 50% back if we miss it</h2><p>If the agreed growth target is not achieved within 90 days, you are eligible for a 50% refund of the service fee, subject to your agreed service terms. Advertising expenses are excluded, and account recovery has separate terms.</p><p><a href="refund-policy.html">Read the Refund Policy</a></p></div></div></section>`;
const planner = `<section class="band planner" id="planner"><div class="wrap split">
<div class="in"><h2 class="flow">See steady growth</h2><p class="lead">Move the sliders, then drag the graph to turn it.</p>
<label for="start">Followers today <b id="start-out">10,000</b><input id="start" type="range" min="2" max="6" step="0.05" value="4"></label>
<label for="rate">Growth <b id="rate-out">15% a month</b><input id="rate" type="range" min="1" max="40" step="1" value="15"></label>
<p style="margin:0">After 90 days</p><p class="sum" id="sum" aria-live="polite">15,209</p>
<p class="fine">This is arithmetic on the rate you choose, not a forecast, a promise or a client result.</p></div>
<div class="chart" data-3d="graph" role="img" aria-label="3D bar graph of the planned growth over 90 days"><span class="tag">Today</span><span class="tag end">Day 90</span></div></div></section>`;
const soon = '<p id="soon" class="note info">Contact details will be added here shortly.</p>';

const PAGES = {
  index: { title: "Aditya Variya | Social Media Growth & Digital Marketing Agency", desc: "Founder-led social media growth and digital marketing for creators and businesses worldwide. YouTube, Instagram and Facebook growth with written targets.", body: `
<section class="band hero mid"><div class="wrap">
<p class="now"><i></i>India time <b data-zone="Asia/Kolkata" data-long="1"></b></p>
<h1 class="flow">Grow your audience with a founder who answers you</h1>
<p class="lead">Social media growth and digital marketing for creators and businesses worldwide, managed personally and by hand.</p>
<p class="actions"><a class="btn" href="book.html">Book a private consultation</a><a class="btn ghost" href="services.html">See our services</a></p>
<div class="stage" data-3d="icons"><div class="frame" data-tilt><div><img src="founder.jpg" alt="Aditya Variya" width="720" height="720"><b>Aditya Variya</b><span>Founder</span></div></div></div>
<ul class="chips" style="text-align:left"><li class="in"><b>Founder-led</b><span>Personally managed support</span></li><li class="in" style="--i:1"><b>Private</b><span>Your identity stays confidential</span></li><li class="in" style="--i:2"><b>In writing</b><span>Scope and targets agreed first</span></li><li class="in" style="--i:3"><b>Worldwide</b><span>English-language service</span></li></ul>
</div></section>
<section class="band mid"><div class="wrap"><h2 class="flow in">Worldwide support, one personal founder</h2><p class="lead in">Wherever you are, consultations are arranged around your time zone.</p><div class="world" data-3d="globe" role="img" aria-label="Turning globe with routes from India to cities around the world"></div></div></section>
<section class="band mid"><div class="wrap"><h2 class="flow in">Plan. Create. Publish.</h2><p class="lead in">See how content moves from idea to post. These are sample ideas.</p>
<div class="studio"><div><div class="ideas">${POSTS.map(([t, k, a], i) => `<div class="post p${i + 1}">${art(a)}<div>${t}<br><small>${k}</small></div></div>`).join("")}</div>
<ol class="stages"><li class="on">Plan</li><li>Create</li><li>Publish</li></ol><button class="btn" id="publish">Publish</button><p id="said" role="status" class="hint" style="margin-top:12px;min-height:1.6em"></p></div>
<div class="phone"><div class="screen">${POSTS.map(([t, , a]) => `<div class="slot">${art(a)}<span>${t}</span></div>`).join("")}</div></div></div></div></section>
<section class="band mid"><div class="wrap"><h2 class="flow in">How we work</h2>${steps}</div></section>
${planner}
<section class="band"><div class="wrap split"><div class="frame in" data-tilt><img src="founder-2.jpg" alt="Aditya Variya in a car" width="800" height="896" loading="lazy"></div><div class="in"><h2 class="flow">Meet your founder</h2><p class="lead">Aditya Variya personally manages every client, from the first consultation to your progress reports.</p><p class="actions"><a class="btn" href="about.html">About Aditya</a></p></div></div></section>
<section class="band mid"><div class="wrap"><h2 class="flow in">What we can do for you</h2><ul class="grid">${cards(SERVICES)}</ul></div></section>
${refund}${pattern(3, "#ff9838,#ff4d9a")}` },
  about: { title: "About us", desc: "Meet Aditya Variya, founder of a social media growth agency serving clients worldwide.", body: `${head("A founder you can actually talk to", "One accountable person who understands your channel, agrees a target and reports honestly on the result.")}
<section class="band"><div class="wrap split"><div class="frame in" data-tilt><img src="founder.jpg" alt="Aditya Variya" width="720" height="720"></div><div class="prose in"><h2>How we work</h2><ul><li>Every project starts with a conversation, not a package.</li><li>Scope, target and fee are agreed in writing before payment.</li><li>Reports are written by hand and explain what changed and why.</li></ul><h2>What we will not do</h2><ul><li>Promise a viral video or a guaranteed account recovery.</li><li>Sell fake followers, views or engagement.</li><li>Publish results we cannot verify, or reveal who our clients are.</li></ul></div></div></section>
<section class="band mid"><div class="wrap"><h2 class="flow in">From first call to 90 days</h2>${steps}</div></section>${pattern(5, "#46e0ff,#4df0b4")}` },
  services: { title: "Services", desc: "YouTube, Instagram and Facebook growth, content strategy, digital marketing, consultation and account recovery assistance.", body: `${head("Services", "Choose one or combine several. Fees depend on scope and are shared privately after your consultation.")}<section class="band"><div class="wrap"><ul class="grid" style="margin:0">${cards(SERVICES, true)}</ul></div></section>${planner}${refund}${pattern(3, "#ff4d9a,#f2c14e")}` },
  results: { title: "Growth results", desc: "Verified social media growth results, published with client confidentiality protected.", body: `${head("Results you can check", "We publish a figure only after checking it against platform analytics. Client names stay private unless they agree to be named.")}<section class="band"><div class="wrap"><div class="note info in"><h2 style="font-size:26px">Results are being verified</h2><p>Verified results will appear here. In the meantime, ask about relevant experience in your consultation.</p><p class="actions"><a class="btn" href="book.html">Book a private consultation</a></p></div></div></section>${pattern(6, "#2f8bff,#ff9838")}` },
  "account-recovery": { title: "Account recovery assistance", desc: "Guidance with official Meta appeals for disabled, suspended or restricted Facebook and Instagram accounts. No recovery guarantee.", body: `${head("Account recovery assistance", "Help with disabled, suspended or restricted Facebook and Instagram accounts, using official appeal and recovery steps.")}
<section class="band"><div class="wrap split"><div class="prose in"><h2>What we help with</h2><ul><li>Understanding the notice you received</li><li>Finding the official appeal route that applies to you</li><li>Writing a clear, truthful appeal</li></ul><h2>What to expect</h2><p>We review your situation first and tell you whether we think an appeal is worthwhile. You submit the appeal yourself through Meta. Fees and refund terms for recovery work are shared privately before any payment.</p><p class="actions"><a class="btn" href="book.html">Ask for an assessment</a></p></div>
<div class="note in"><h3>Please read first</h3><p>Recovery is not guaranteed. Meta makes the final decision.</p><p>Never send us government identity documents, passwords or login codes. If Meta asks for ID, submit it only through Meta's official platform.</p><p style="margin:0">We are an independent agency and are not affiliated with Meta, Facebook or Instagram.</p></div></div></section>${pattern(4, "#f2c14e,#c9d6ff")}` },
  book: { title: "Book a consultation", desc: "Request a private social media consultation in your own time zone, confirmed personally by the founder.", bar: false, script: "contact.js", body: `${head("Book a private consultation", "Tell us what you want to grow. The founder replies personally to agree a time. Nothing is charged on this website.")}<section class="band"><div class="wrap"><div class="sheet" style="max-width:800px">${soon}
<form id="book" class="form" hidden><div class="row"><label>Your name<input id="name" autocomplete="name" required maxlength="100"></label><label>Country<input id="country" autocomplete="country-name" required maxlength="80"></label></div>
<label>Service<select id="service" required><option value="">Choose one</option>${SERVICES.map((s) => `<option>${s[1]}</option>`).join("")}<option>Not sure yet</option></select></label>
<label>Preferred day and time<input id="when" placeholder="For example: Tuesday evening" maxlength="120"></label><label>What would you like to achieve?<textarea id="message" rows="5" required maxlength="1500"></textarea></label>
<p class="hint">This opens your own app with the message ready to send. Nothing is stored on this website. See the <a href="privacy.html">Privacy Policy</a>.</p><div class="actions"><button class="btn blue" id="wa" value="wa" hidden>Send on WhatsApp</button><button class="btn" id="mail" value="mail" hidden>Send by email</button></div></form></div></div></section>${pattern(5, "#a45cff,#46e0ff")}` },
  contact: { title: "Contact us", desc: "Contact Aditya Variya directly. Enquiries welcome from any country.", bar: false, script: "contact.js", body: `${head("Contact", "Your message goes straight to the founder. Enquiries are welcome from any country, in English.")}<section class="band"><div class="wrap split"><div class="sheet in">${soon}<p class="actions" id="direct"></p></div><div class="prose in"><h2>Time zone</h2><p>Based in India, UTC+5:30. It is now <b data-zone="Asia/Kolkata" data-long="1"></b> there.</p><h2>Ready to talk?</h2><p><a href="book.html">Book a private consultation</a> at a time that suits you.</p></div></div></section>${pattern(4, "#4df0b4,#2f8bff")}` },
};
for (const [k, t, d, c] of [["privacy", "Privacy Policy", "How adityavariya.in handles your information.", "5|#4df0b4,#2f8bff"], ["terms", "Terms and Conditions", "Terms for using adityavariya.in and our services.", "4|#ff4d9a,#a45cff"], ["refund-policy", "Refund Policy", "50% service fee refund if the agreed growth target is not achieved within 90 days, subject to agreed terms.", "6|#f2c14e,#ff9838"]])
  PAGES[k] = { title: t, desc: d, body: `${head(t, "Last updated 26 December 2026")}<section class="band"><div class="wrap"><div class="sheet"><div class="prose">${readFileSync(here(`policies/${k}.html`), "utf8")}</div></div></div></section>${pattern(...c.split("|"))}` };

for (const [k, p] of Object.entries(PAGES)) {
  const title = k === "index" ? p.title : `${p.title} | Aditya Variya`, url = site + (k === "index" ? "" : k + ".html"), e = (s) => s.replaceAll("&", "&amp;");
  writeFileSync(`${out}/${k}.html`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(p.desc)}">
${preview ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(p.desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#030818">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="preload" href="poppins-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css?v=${v}">
<script>document.documentElement.classList.add("js")</script>
</head>
<body${k === "index" ? ' class="home"' : ""}>
<a class="skip" href="#main">Skip to content</a>
<div class="sky" aria-hidden="true"><i></i><i></i><i></i></div><canvas id="space" aria-hidden="true"></canvas>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${G}</svg>
<header class="top"><div><a class="logo" href="index.html"><b>AV</b>Aditya Variya</a><button class="menu" aria-expanded="false">Menu</button>
<nav class="nav" aria-label="Main">${NAV.map(([f, t]) => `<a href="${f}.html"${f === k ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav></div></header>
${k === "index" ? `<div class="clocks" role="group" aria-label="Time around the world">${[["New York", "America/New_York"], ["London", "Europe/London"], ["Dubai", "Asia/Dubai"], ["India", "Asia/Kolkata"]].map(([c, z]) => `<div>${c}<b data-zone="${z}"></b></div>`).join("")}</div>` : ""}
<main id="main">${p.body}
</main>
<footer class="foot"><div class="wrap"><div><a class="logo" href="index.html"><b>AV</b>Aditya Variya</a><p>Social media growth and digital marketing for clients worldwide. Based in India, UTC+5:30.</p></div>
<nav aria-label="Pages"><h2>Agency</h2>${NAV.slice(1).map(([f, t]) => `<a href="${f}.html">${t}</a>`).join("")}</nav><nav aria-label="Policies"><h2>Policies</h2><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms and Conditions</a><a href="refund-policy.html">Refund Policy</a></nav>
<p class="legal">© 2026 Aditya Variya. An independent agency, not affiliated with Meta, YouTube or Google.</p></div></footer>
${p.bar === false ? "" : '<a class="btn blue bar" href="book.html">Get started</a>'}
${p.script ? `<script src="${p.script}?v=${v}"></script>\n` : ""}<script type="module" src="ui.js?v=${v}"></script>
</body>
</html>
`);
}
for (const f of ["site.css", "contact.js"]) copyFileSync(here(f), `${out}/${f}`);
writeFileSync(`${out}/ui.js`, readFileSync(here("ui.js"), "utf8").replace("./scene.js", `./scene.js?v=${v}`));
writeFileSync(`${out}/icon.svg`, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#1f6fff"/><stop offset=".6" stop-color="#a14dff"/><stop offset="1" stop-color="#ff4d9a"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><rect x="13" y="36" width="10" height="15" rx="3" fill="#fff"/><rect x="27" y="26" width="10" height="25" rx="3" fill="#fff"/><rect x="41" y="13" width="10" height="38" rx="3" fill="#fff"/></svg>\n');
buildSync({ entryPoints: [here("scene.js").pathname], bundle: true, minify: true, format: "esm", target: "es2022", outfile: `${out}/scene.js` });
console.log(`Built ${Object.keys(PAGES).length} pages in ${out}`);
