// Fill these in to turn on the contact form.
const EMAIL = "";     // for example "hello@adityavariya.in"
const WHATSAPP = "";  // country code and number, digits only, for example "91XXXXXXXXXX"

const $ = (id) => document.getElementById(id);
if (EMAIL || WHATSAPP) {
  $("soon").hidden = true;
  $("book").hidden = false;
  $("wa").hidden = !WHATSAPP;
  $("mail").hidden = !EMAIL;
  if (EMAIL) {
    const a = document.createElement("a");
    a.href = "mailto:" + EMAIL;
    a.textContent = EMAIL;
    $("direct").append("Or write directly to ", a);
  }
}
$("book").addEventListener("submit", (e) => {
  e.preventDefault();
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const text = [
    "Hello Aditya, I would like to book a consultation.", "",
    "Name: " + $("name").value, "Country: " + $("country").value, "Service: " + $("service").value,
    "Preferred time: " + ($("when").value || "Flexible") + " (my time zone: " + zone + ")", "", $("message").value,
  ].join("\n");
  const by = e.submitter ? e.submitter.value : WHATSAPP ? "wa" : "mail";
  location.href = by === "wa" ? "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text)
    : "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Consultation request") + "&body=" + encodeURIComponent(text);
});
