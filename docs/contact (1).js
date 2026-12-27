// Booking form: requests are delivered by email through Web3Forms.
const KEY = "4e2aa780-e9cc-4b96-be4b-866b4d2fe45b"; // public Web3Forms access key

const $ = (id) => document.getElementById(id), form = $("book"), soon = $("soon");
if (soon) {
  if (form) soon.hidden = true;
  else soon.innerHTML = 'Send us a message with the <a href="book.html">booking form</a>.';
}
if (form) {
  form.firstElementChild.disabled = false;
  $("zone").value = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const note = document.createElement("p");
  note.setAttribute("role", "status");
  form.append(note);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const button = $("off");
    button.disabled = true;
    note.textContent = "Sending\u2026";
    try {
      const reply = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: KEY, subject: "New consultation booking", Name: $("name").value, email: $("email").value,
          Service: $("service").value, "Preferred time": $("when").value || "Flexible", "Time zone": $("zone").value, Message: $("message").value })
      });
      const data = await reply.json();
      if (String(data.success) !== "true") throw new Error(data.message);
      form.reset();
      note.textContent = "Thank you. Your request has been sent.";
    } catch {
      note.textContent = "We could not send your request. Please try again later.";
    }
    button.disabled = false;
  });
}
