// A restored Contact page can belong to an earlier signed-in session.
window.addEventListener("pageshow", event => {
  if (event.persisted) window.location.reload();
});
window.addEventListener("pagehide", event => {
  if (event.persisted && document.querySelector("#supportForm")) {
    document.querySelector("#supportList").replaceChildren();
    document.querySelector("#supportForm").reset();
    document.querySelector(".contactBox").hidden = true;
  }
});

(async () => {
  const signin = document.querySelector("[data-login]"),
    form = document.querySelector("#supportForm"),
    link = document.querySelector("[data-contact-login]");
  if (link)
    link.href = signin.href.replace("return_to=/app", "return_to=/contact");
  const res = await fetch("/api/me", { cache: "no-store" });
  if (!res.ok) return;
  const me = await res.json();
  if (!me.email) return;
  signin.textContent = "Dashboard";
  signin.href = "/app#Dashboard";
  document.querySelector("[data-start]").hidden = true;
  if (!form) return;
  const status = document.querySelector("#supportStatus"),
    list = document.querySelector("#supportList"),
    intro = document.querySelector("[data-contact-intro]");
  if (me.admin === true) {
    intro.textContent =
      "Owner only · Read and reply to learner messages in your private inbox.";
    link.textContent = "Open support inbox";
    link.href = "/app#Contact";
    return;
  }
  link.hidden = true;
  form.hidden = false;
  intro.textContent =
    "Replies appear here. Never include passwords or API keys.";
  async function messages() {
    try {
      const r = await fetch("/api/support", { cache: "no-store" });
      if (!r.ok) throw Error();
      const rows = await r.json();
      list.replaceChildren();
      for (const row of rows) {
        const item = document.createElement("details"),
          head = document.createElement("summary");
        head.textContent =
          row.category +
          " · " +
          (row.reply ? "Answered" : "Awaiting reply") +
          " #" +
          row.id;
        item.append(head);
        for (const text of [row.message, row.reply])
          if (text) {
            const p = document.createElement("p");
            p.textContent = text;
            item.append(p);
          }
        list.append(item);
      }
    } catch {
      status.textContent =
        "Could not load your messages. Refresh to try again.";
    }
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    const button = form.querySelector("button");
    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const r = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!r.ok) {
        status.textContent =
          (await r.json()).error || "Message not sent. Please retry.";
        return;
      }
      form.reset();
      status.textContent = "Message sent. Check back here for a reply.";
      await messages();
    } catch {
      status.textContent =
        "Check your connection and messages before retrying.";
    } finally {
      button.disabled = false;
    }
  };
  await messages();
})().catch(() => {});
