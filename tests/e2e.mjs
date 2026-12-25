// Full browser test. Run ONLY against a disposable test database: it creates and deletes records.
// Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run test:e2e   (site running at SITE_URL)
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { connect } from "../scripts/client.mjs";

const base = process.env.SITE_URL || "http://localhost:3000";
if (!/localhost|127\.0\.0\.1/.test(base)) throw new Error("Refusing to run against a public website.");
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env, run = Date.now(), shots = "test-output";
await mkdir(shots, { recursive: true });
const db = await connect();
await db.query("DELETE FROM attempts");
const browser = await chromium.launch(), errors = [];
const open = async (o = {}) => {
  const c = await browser.newContext({ viewport: { width: 1360, height: 850 }, timezoneId: "America/New_York", ...o }), p = await c.newPage(); p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => errors.push(`${p.url()} ${e.message}`));
  p.on("console", (m) => m.type() === "error" && !/status of 404/.test(m.text()) && errors.push(`${p.url()} ${m.text()}`));
  p.on("dialog", (d) => d.accept());
  return p;
};
let n = 0;
const step = async (name, fn) => { await fn(); console.log(`ok ${++n} ${name}`); };
const login = async (p, email, password) => { await p.goto(base + "/login"); await p.fill("#email", email); await p.fill("#password", password); await p.click("text=Sign in"); };
const save = (p) => p.click("button:text-is('Save')");
const PAGES = ["/", "/about", "/services", "/results", "/account-recovery", "/book", "/contact", "/login", "/privacy", "/terms", "/refund-policy", "/forgot-password"];
const slug = (p) => p === "/" ? "home" : p.slice(1);

try {
  const v = await open(), a = await open();
  await step("public pages load with no sideways scroll, one h1, title and description", async () => {
    const sizes = { desktop: { width: 1360, height: 850 }, tablet: { width: 820, height: 1100 }, mobile: { width: 375, height: 800 } };
    await Promise.all(Object.entries(sizes).map(async ([size, viewport]) => {
      const p = await open({ viewport });
      for (const path of PAGES) {
        const r = await p.goto(base + path, { waitUntil: "load" });
        assert.equal(r.status(), 200, path);
        const m = await p.evaluate(async () => { await document.fonts.ready; return { over: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll("h1").length, t: document.title, d: document.querySelector("meta[name=description]")?.content }; });
        assert.ok(m.over <= 0, `${path} overflows at ${size} by ${m.over}`); assert.equal(m.h1, 1, path); assert.ok(m.t && m.d, path);
        await p.screenshot({ path: `${shots}/${size}-${slug(path)}.png`, fullPage: true });
      }
      await p.context().close();
    }));
  });
  await step("mobile menu opens and closes on navigation", async () => {
    await v.setViewportSize({ width: 375, height: 800 }); await v.goto(base); await v.click("text=Menu"); await v.click(".site-nav >> text=Services"); await v.waitForURL("**/services");
    await v.waitForSelector(".site-nav ul", { state: "hidden" }); await v.setViewportSize({ width: 1360, height: 850 });
  });
  await step("security headers are set", async () => {
    const h = (await v.request.get(base)).headers();
    assert.match(h["content-security-policy"], /nonce-/); assert.equal(h["x-frame-options"], "DENY"); assert.ok(h["strict-transport-security"]); assert.equal(h["x-powered-by"], undefined);
  });
  await step("unverified claims stay off the public site", async () => {
    for (const p of ["/", "/results"]) { await v.goto(base + p); assert.doesNotMatch(await v.innerText("body"), /30 million|100K/i); }
    await assert.rejects(db.query("UPDATE portfolio SET published=true WHERE evidence_note=''"), /only_verified_public/);
  });
  await step("visitor sends a booking, recovery request and message", async () => {
    await v.goto(base + "/book"); await v.waitForFunction(() => document.querySelector("#timezone").value === "America/New_York");
    await v.fill("#name", `Visitor ${run}`); await v.fill("#email", "visitor@example.com"); await v.fill("#country", "USA"); await v.selectOption("#service", "Instagram Growth");
    const date = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10);
    await v.fill("#preferred_date", date); await v.fill("#preferred_time", "10:30"); await v.fill("#message", "<b>Grow my page</b>"); await v.check("#agree"); await v.click("text=Request consultation"); await v.waitForSelector("text=Your request has been received");
    await v.goto(base + "/account-recovery"); await v.fill("#name", `Recovery ${run}`); await v.fill("#email", "r@example.com"); await v.fill("#country", "UK"); await v.selectOption("#service", "Account suspended"); await v.fill("#message", "Suspended"); await v.check("#agree"); await v.click("text=Send for assessment"); await v.waitForSelector("text=has been received");
    await v.goto(base + "/contact"); await v.fill("#name", `Writer ${run}`); await v.fill("#email", "w@example.com"); await v.fill("#subject", "Hello"); await v.fill("#message", "Question"); await v.check("#agree"); await v.click("text=Send message"); await v.waitForSelector("text=has been received");
  });
  await step("private pages turn away visitors", async () => {
    for (const p of ["/admin", "/admin/clients", "/admin/projects/1", "/admin/settings", "/portal", "/portal/projects/1"]) { await v.goto(base + p); assert.match(v.url(), /\/login$/, p); }
  });
  await step("wrong password is refused, admin signs in", async () => {
    await login(a, ADMIN_EMAIL, "wrong-password-here"); await a.waitForSelector("text=email or password is incorrect"); assert.equal(await a.inputValue("#email"), ADMIN_EMAIL);
    await login(a, ADMIN_EMAIL, ADMIN_PASSWORD); await a.waitForURL("**/admin");
    const c = (await a.context().cookies()).find((x) => /session/.test(x.name)); assert.ok(c.httpOnly && c.secure && c.sameSite === "Lax");
    await a.screenshot({ path: `${shots}/admin-home.png`, fullPage: true });
  });
  await step("admin confirms a booking with correct time zones", async () => {
    await a.goto(base + "/admin/bookings"); await a.click(`text=Visitor ${run}`); await a.waitForSelector("text=Your time");
    assert.match(await a.innerText(".facts"), /10:30 \(America\/New_York\)/); assert.match(await a.innerText(".facts"), /(20:00|21:00)/); // EDT or EST to IST
    await a.selectOption("#status", "confirmed"); await a.fill("#confirmed_ist", "2027-01-20T20:00"); await save(a); await a.waitForSelector("text=Saved."); await a.reload();
    assert.match(await a.innerText(".facts"), /09:30/); assert.match(await a.getAttribute("text=Reply by email", "href"), /09%3A30/);
    await a.screenshot({ path: `${shots}/admin-booking.png`, fullPage: true });
  });
  const clients = [];
  await step("admin creates two clients who set their own passwords", async () => {
    for (const x of ["one", "two"]) {
      const email = `${x}-${run}@example.com`, pass = `client-${x}-pass-${run}`;
      await a.goto(base + "/admin/clients/new"); await a.fill("#name", `Client ${x}`); await a.fill("#email", email); await save(a); await a.waitForURL(/clients\/\d+$/);
      const id = a.url().split("/").pop(); await a.click("text=Create invitation link"); const link = await a.inputValue("#access-link");
      const p = await open(); await p.goto(link); await p.fill("#password", "short"); await p.fill("#password", pass); await p.fill("#repeat", pass); await p.click("text=Save password"); await p.waitForURL(/login\?set=1/);
      await p.goto(link); await p.waitForSelector("text=This link has expired");
      await login(p, email, pass); await p.waitForURL("**/portal"); clients.push({ id, email, pass, p });
    }
  });
  let pid;
  await step("admin adds a project with a draft and a published report", async () => {
    await a.goto(`${base}/admin/projects/new?client=${clients[0].id}`); assert.equal(await a.inputValue("#client_id"), clients[0].id);
    await a.fill("#title", `Channel plan ${run}`); await a.selectOption("#service", "YouTube Channel Growth"); await a.selectOption("#status", "active"); await a.fill("#progress", "35"); await a.fill("#target", "Agreed in contract"); await a.fill("#start_date", "2027-01-01"); await save(a); await a.waitForURL(/projects\/\d+$/);
    pid = a.url().split("/").pop(); assert.equal(await a.inputValue("#review_date"), "2027-04-01");
    for (const [t, pub] of [["Published report", true], ["Secret draft", false]]) { await a.click("text=Add report or update"); await a.waitForURL(/updates\/new$/); await a.fill("#title", t); await a.fill("#metrics", "Views: 12,000\nWatch time: 410 hours"); await a.fill("#body", "## Summary\n- Better titles"); if (pub) await a.check("#published"); await save(a); await a.waitForURL(/projects\/\d+$/); }
  });
  await step("client sees only their own published information", async () => {
    const [one, two] = clients.map((c) => c.p); await one.goto(`${base}/portal/projects/${pid}`); const t = await one.innerText("body");
    assert.match(t, /Published report/); assert.match(t, /12,000/); assert.doesNotMatch(t, /Secret draft/); await one.screenshot({ path: `${shots}/portal-project.png`, fullPage: true });
    const r = await two.goto(`${base}/portal/projects/${pid}`); assert.equal(r.status(), 404); assert.doesNotMatch(await two.innerText("body"), /Channel plan/);
    await two.goto(base + "/portal"); await two.waitForSelector("text=being set up");
    await two.goto(`${base}/admin/clients/${clients[0].id}`); assert.match(two.url(), /\/portal$/);
  });
  await step("admin actions cannot be replayed by a client", async () => {
    // Capture a real admin save request, then send it again with the client's cookies.
    await a.goto(`${base}/admin/projects/${pid}`); await a.fill("#progress", "36");
    const [rq] = await Promise.all([a.waitForRequest((r) => r.method() === "POST"), save(a)]); await a.waitForSelector("text=Saved.");
    const h = await rq.allHeaders(), body = rq.postDataBuffer().toString("latin1").replace(/(name="[^"]*progress"\r\n\r\n)36/, "$199");
    assert.match(body, /\r\n\r\n99\r\n/); delete h.cookie; delete h["content-length"]; for (const k of Object.keys(h)) if (k.startsWith(":")) delete h[k];
    const send = (p) => p.request.post(rq.url(), { headers: h, data: Buffer.from(body, "latin1"), maxRedirects: 0 });
    const progress = async () => (await db.query("SELECT progress FROM projects WHERE id=$1", [pid])).rows[0].progress;
    await send(clients[1].p); assert.equal(await progress(), 36);
    await send(a); assert.equal(await progress(), 99, "control: the same request must work for the admin");
  });
  await step("password reset request reaches the founder", async () => {
    await v.goto(base + "/forgot-password"); await v.fill("#email", clients[1].email); await v.click("text=Request a reset"); const known = await v.innerText("[role=status]");
    await v.goto(base + "/forgot-password"); await v.fill("#email", "nobody@example.com"); await v.click("text=Request a reset"); assert.equal(await v.innerText("[role=status]"), known);
    await a.goto(base + "/admin"); await a.waitForSelector("text=Password resets to send");
  });
  await step("portfolio needs evidence, then appears publicly", async () => {
    await a.goto(base + "/admin/portfolio/new"); await a.fill("#title", `Test result ${run}`); await a.fill("#metric", "42 views"); await a.check("#published"); await save(a); await a.waitForSelector("text=Record the evidence"); assert.equal(await a.inputValue("#metric"), "42 views");
    await a.check("#verified"); await a.fill("#evidence_note", "private-evidence"); await save(a); await a.waitForURL(/portfolio\/\d+$/);
    await v.goto(base + "/results"); const t = await v.content(); assert.match(t, /42 views/); assert.doesNotMatch(t, /private-evidence/);
    await a.click("text=Delete result"); await a.waitForURL(/admin\/portfolio$/);
  });
  await step("content edits go live and HTML is shown as text", async () => {
    await a.goto(base + "/admin/content/about"); const old = await a.inputValue("#about_title"); await a.fill("#about_title", "<i>Edited</i>"); await a.click("text=Save changes"); await a.waitForSelector("text=Saved.");
    await v.goto(base + "/about"); assert.equal(await v.innerText("h1"), "<i>Edited</i>"); await a.fill("#about_title", old); await a.click("text=Save changes"); await a.waitForTimeout(500); await v.reload(); assert.equal(await v.innerText("h1"), old);
  });
  await step("photo upload works and rejects other files", async () => {
    await a.goto(base + "/admin/settings"); await a.setInputFiles("#photo", { name: "x.jpg", mimeType: "image/jpeg", buffer: Buffer.from("<script>") }); await a.click("text=Upload photo"); await a.waitForSelector("text=Use a JPG, PNG or WebP");
    await a.setInputFiles("#photo", "public/founder.jpg"); await a.click("text=Upload photo"); await a.waitForSelector("text=Photo saved"); assert.equal((await v.request.get(base + "/media/founder")).headers()["content-type"], "image/jpeg"); await db.query("DELETE FROM media");
  });
  await step("admin panel fits a phone", async () => {
    await a.setViewportSize({ width: 375, height: 800 }); for (const p of ["/admin", "/admin/bookings", `/admin/projects/${pid}`, "/admin/content/privacy", "/admin/settings"]) { await a.goto(base + p); assert.ok(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p); }
    await a.goto(base + "/admin/bookings"); await a.screenshot({ path: `${shots}/admin-mobile.png` });
  });
  await step("blocking a client signs them out at once", async () => {
    await a.goto(`${base}/admin/clients/${clients[0].id}`); await a.uncheck("#active"); await save(a); await a.waitForSelector("text=Saved."); await clients[0].p.goto(base + "/portal"); assert.match(clients[0].p.url(), /\/login$/);
  });
  await step("repeated wrong passwords are blocked", async () => {
    for (let i = 0; i < 7; i++) { await login(v, clients[1].email, "wrong-password-here"); await v.waitForSelector("[role=alert]"); } assert.match(await v.innerText("[role=alert]"), /Too many attempts/);
  });
  await step("no browser errors", async () => assert.deepEqual(errors, []));
  console.log("All browser tests passed.");
} finally {
  await db.query("DELETE FROM users WHERE email LIKE $1", [`%-${run}@example.com`]); await db.query("DELETE FROM bookings WHERE name LIKE $1", [`% ${run}`]); await db.query("DELETE FROM messages WHERE name LIKE $1", [`% ${run}`]); await db.query("DELETE FROM portfolio WHERE title LIKE $1", [`% ${run}`]); await db.query("DELETE FROM attempts");
  await db.end(); await browser.close();
}
