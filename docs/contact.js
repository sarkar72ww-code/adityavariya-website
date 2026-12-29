// Booking form: requests are delivered by email through FormSubmit.
const TO = ""; // Put the business email or FormSubmit string here to open booking.

const $ = (id) => document.getElementById(id), form = $("book"), soon = $("soon");
if (soon && TO) {
  if (form) soon.hidden = true;
  else soon.innerHTML = 'Send us a message with the <a href="book.html">booking form</a>.';
}
if (form && TO) {
  form.firstElementChild.disabled = false;
  const zone = $("zone"), date = $("date"), time = $("time");
  const fmt = (t, z, o) => new Intl.DateTimeFormat("en-US", { timeZone: z, ...o }).format(t);
  const clock = (t, z) => fmt(t, z, { hour: "numeric", minute: "2-digit" });
  const wall = (t, z) => Date.parse(new Intl.DateTimeFormat("sv-SE", { timeZone: z, dateStyle: "short", timeStyle: "medium" }).format(t).replace(" ", "T") + "Z");
  const instant = (w, z) => { let t = w - (wall(w, z) - w); t = w - (wall(t, z) - t); return wall(t, z) === w ? t : null; };
  const slots = () => {
    date.min = new Intl.DateTimeFormat("en-CA", { timeZone: zone.value }).format(new Date());
    time.length = 1;
    time.options[0].text = date.value ? "Choose a time" : "Choose a date first";
    if (!date.value) return;
    for (let m = 0; m < 1440; m += 30) {
      const t = instant(Date.parse(date.value + "T00:00Z") + m * 6e4, zone.value);
      if (t === null || t < Date.now()) continue;
      time.add(new Option(clock(t, zone.value) + " \u2013 " + clock(t + 18e5, zone.value), t));
    }
  };
  zone.addEventListener("change", slots);
  date.addEventListener("change", slots);
  slots();
  const note = document.createElement("p");
  note.setAttribute("role", "status");
  form.append(note);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if ($("trap") && $("trap").value) return;
    const bad = [["name", "Please enter your name."], ["email", "Please enter a valid email address."], ["service", "Please choose a service."], ["date", "Please choose a date from today onward."], ["time", "Please choose a time."], ["message", "Please write a short message."]]
      .find(([id]) => $(id) && (!$(id).checkValidity() || ($(id).required && !$(id).value.trim())));
    if (bad) { note.textContent = bad[1]; $(bad[0]).focus(); return; }
    if (Number(time.value) < Date.now()) { note.textContent = "That time has passed. Please choose another."; slots(); return; }
    const button = $("off"), t = Number(time.value);
    const day = fmt(t, zone.value, { dateStyle: "full" }), slot = time.selectedOptions[0].text, place = zone.selectedOptions[0].text;
    const california = fmt(t, "America/Los_Angeles", { dateStyle: "medium", timeStyle: "short" });
    button.disabled = true;
    note.textContent = "Sending\u2026";
    try {
      const reply = await fetch("https://formsubmit.co/ajax/" + TO, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _subject: "New consultation booking", Name: $("name").value, email: $("email").value,
          Service: $("service").value, Date: day, Time: slot, "Time zone": place, "California time": california, Message: $("message").value })
      });
      const data = await reply.json();
      if (String(data.success) !== "true") throw new Error(data.message);
      form.reset();
      slots();
      note.textContent = `Request sent: ${day}, ${slot}, ${place} time. We will confirm by email.`;
    } catch {
      note.textContent = "We could not send your request. Please try again later.";
    }
    button.disabled = false;
  });
}
