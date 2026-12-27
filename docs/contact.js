// Fill these in to turn on the contact form.
const EMAIL = "";     // for example "hello@adityavariya.in"
const WHATSAPP = "";  // country code and number, digits only, for example "91XXXXXXXXXX"

const $ = (id) => document.getElementById(id), form = $("book");
if (EMAIL || WHATSAPP) {
  $("soon").hidden = true;
  if (form) { form.firstElementChild.disabled = false; $("off").hidden = true; $("wa").hidden = !WHATSAPP; $("mail").hidden = !EMAIL; }
  const link = (href, text) => { const a = document.createElement("a"); a.className = "btn"; a.href = href; a.textContent = text; $("direct").append(a); };
  if ($("direct")) { if (WHATSAPP) link("https://wa.me/" + WHATSAPP, "Chat on WhatsApp"); if (EMAIL) link("mailto:" + EMAIL, EMAIL); }
}
if (form) $("zone").value = Intl.DateTimeFormat().resolvedOptions().timeZone;
if (form) form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = ["Hello Aditya, I would like to book a consultation.", "", "Name: " + $("name").value, "Email: " + $("email").value, "Service: " + $("service").value,
    "Preferred time: " + ($("when").value || "Flexible") + " (my time zone: " + $("zone").value + ")", "", $("message").value].join("\n");
  const by = e.submitter ? e.submitter.value : WHATSAPP ? "wa" : "mail";
  location.href = by === "wa" ? "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text) : "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Consultation request") + "&body=" + encodeURIComponent(text);
});
