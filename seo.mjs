import { lessons, tips, skills, vocab, grammar } from "./content.js";
import { paths, size, stages, minutes } from "./curriculum.js";
import { guides } from "./walkthroughs.js";
import { resources } from "./resources.js";
import { readFileSync } from "node:fs";
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const slug = (s) =>
  s
    .toLowerCase()
    .replaceAll("’", "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const card = (path, title, sub) =>
  `<a href="${path}"><small>${esc(sub)}</small><strong>${esc(title)} →</strong></a>`;
const grid = (html) => '<div class="grid">' + html.join("") + "</div>";
const action = (route, label) =>
  `<div class="actions"><a class="cta" href="/app#${encodeURIComponent(route)}">${esc(label)} →</a></div>`;
const hub = "/ielts",
  links = skills.map((s) => hub + "/" + slug(s));
const intros = [
  "Practise following numbers, names and directions before moving on to lectures and group discussions. Listen once, write your answer and check the exact phrase that supports it.",
  "Learn how to locate evidence, follow a writer’s argument and distinguish contradictions from missing information. Check each decision against the passage.",
  "Build accurate sentences and paragraphs. Compare data for Academic Task 1, prepare letters for General Training and develop an argument for Task 2.",
  "Develop natural answers for the interview, the long turn and the discussion. Give a reason, add a specific detail and listen back to your own recording.",
];
export function catalog() {
  const pages = new Map();
  function add(path, title, description, body, parent = hub, type = "WebPage") {
    if (pages.has(path)) throw Error("Duplicate public page " + path);
    pages.set(path, { title, description, body, parent, type });
  }
  const topics = links.map((link, i) => {
    const list = paths[i].map((j, index) => {
      const name = lessons[i][j],
        path = link + "/" + slug(name),
        stage = stages[Math.floor(index / 4)][0];
      const [heading, example, why, exercise] = guides[i * size + j];
      const next = paths[i][index + 1];
      add(
        path,
        name + " for IELTS " + skills[i],
        tips[i][j],
        `<span class="tag">${esc(stage)} course · ${minutes(i, j)} minutes</span><article><h2>${esc(heading)}</h2>${i === 0 ? '<audio controls preload="none" aria-label="Example recording" src="/lessons/' + j + '.mp3"></audio>' : ""}<blockquote>${esc(example).replace(/\|([^|]*)\|/g, "<mark>$1</mark>")}</blockquote><p>${esc(why)}</p><h2>Try it yourself</h2><p>${esc(exercise)}</p></article>${action("Lesson/" + i + "/" + j, "Practise this lesson")}<h2>Continue studying</h2>${grid([next !== undefined ? card(link + "/" + slug(lessons[i][next]), lessons[i][next], "Next lesson") : card("/ielts/mock-tests", "Try a mock test", "Next step"), card(link, skills[i] + " course", "All lessons")])}`,
        link,
        "LearningResource",
      );
      return card(path, name, stage + " · Lesson " + (index + 1));
    });
    add(
      link,
      "IELTS " + skills[i] + " lessons",
      intros[i],
      action(i ? "Skill/" + i : "Course/0", "Open course") +
        stages
          .map(
            ([level, headline, detail], k) =>
              `<h2>${esc(level)} · ${esc(headline)}</h2><p>${esc(detail)}</p>${grid(list.slice(k * 4, k * 4 + 4))}`,
          )
          .join(""),
    );
    return card(
      link,
      skills[i] + " lessons",
      "24 lessons · Beginner to Band 8 practice",
    );
  });
  add(
    hub,
    "Free IELTS preparation courses",
    "Choose one of four skills to study. Each course has 24 lessons with a worked example, an explanation and an exercise. You can start a lesson without creating an account.",
    "<h2>Choose a skill</h2>" +
      grid(topics) +
      "<h2>Study tools</h2>" +
      grid(
        ["mock-tests", "study-plan", "vocabulary", "grammar", "library"].map(
          (x, i) =>
            card(
              hub + "/" + x,
              [
                "Academic and General Training mock tests",
                "Personal study plan",
                "Vocabulary with examples",
                "Grammar practice",
                "Books and official materials",
              ][i],
              "IELTS preparation",
            ),
        ),
      ),
  );
  add(
    hub + "/library",
    "Free IELTS resources and English textbooks",
    "Read official samples, learn the assessment criteria and practise with open textbooks. Links go to the publisher. Individual licences and download options vary.",
    action("Study library", "Search and bookmark resources") +
      "<ul>" +
      resources
        .map(
          ([title, source, format, , tip, url]) =>
            `<li><a href="${esc(url)}">${esc(title)}</a> · ${esc(source)} · ${format}<br>${esc(tip)}</li>`,
        )
        .join("") +
      "</ul>",
  );
  add(
    hub + "/mock-tests",
    "IELTS Academic and General Training mock tests",
    "Choose from ten Academic and ten General Training papers. These independent practice tests include timed sections, synthetic listening recordings, answer explanations and estimated scores.",
    action("Mock tests", "Check your device and choose a paper") +
      `<h2>Choose the right test</h2><p>Academic Reading uses longer texts and Academic Writing Task 1 asks you to summarise visual information. General Training includes everyday and workplace reading, and a letter for Task 1. Confirm the required track with your institution.</p><h2>Plan your sitting</h2><ol><li>Listening · 30 minutes for 40 answers. Check your headphones before starting.</li><li>Reading · 60 minutes for 40 answers. Keep time for unanswered questions.</li><li>Writing · 60 minutes. Allow 20 for Task 1 and 40 for Task 2.</li><li>Speaking · Allow 14 minutes. Record yourself in a quiet room.</li></ol><p>Compare your work with <a href="/ielts/library">official assessment guides</a>. Only an official test awards a valid IELTS score.</p>`,
  );
  add(
    hub + "/study-plan",
    "Build a personal IELTS study plan",
    "Set your exam date, target band and study time. Try the four-skill placement check, then review a weekly schedule that prioritises weaker skills.",
    action("Placement test", "Start placement") +
      `<h2>A 30-minute study session</h2><p>Spend five minutes recalling yesterday’s vocabulary, fifteen minutes on a new skill and ten minutes correcting mistakes. Record the clue you missed so you can try the question again later.</p><h2>When to adjust your plan</h2><p>Use timed results from the same test track. If one part stays below 70% across two attempts, inspect its question types and practise the underlying skill. Check your suggested changes in Study plan before applying them.</p>`,
  );
  add(
    hub + "/grammar",
    "IELTS grammar practice with explanations",
    "Test common grammar patterns and compare your answer with the explanation. Read the completed sentence aloud and create a second example.",
    action("Grammar", "Practise grammar") +
      grammar
        .slice(0, 12)
        .map(
          ([title, q, answer, wrong, why]) =>
            `<article><h2>${esc(title)}</h2><p>${esc(q)}</p><details><summary>Check your answer</summary>${esc(answer)} · ${esc(why)}</details></article>`,
        )
        .join(""),
  );
  add(
    hub + "/vocabulary",
    "IELTS vocabulary in context",
    "Learn a word through a sentence before trying to use it in an answer. Cover each definition and try to recall the meaning.",
    action("Vocabulary", "Open the word bank") +
      vocab
        .slice(0, 18)
        .map(
          ([word, meaning, example]) =>
            `<article><h2>${esc(word)}</h2><p>${esc(example)}</p><details><summary>Meaning</summary>${esc(meaning)}</details></article>`,
        )
        .join(""),
  );
  add(
    "/",
    "BandPilot · IELTS lessons and mock tests",
    "Prepare for IELTS Academic or General Training with 96 interactive lessons, 20 timed practice papers and a study plan built around your exam date.",
    "<h2>Practise all four skills</h2>" +
      grid(topics) +
      "<h2>Plan your next session</h2>" +
      grid([
        card(hub + "/study-plan", "Set your study goal", "Personal planning"),
        card(hub + "/mock-tests", "Choose a mock test", "Timed practice"),
        card(
          hub + "/library",
          "Explore free materials",
          "Books and official guides",
        ),
        card(hub, "Browse courses", "All lessons"),
      ]),
    null,
  );
  const email = process.env.CONTACT_EMAIL || "";
  const contact = /^[a-z\d._+-]+@[a-z\d.-]+\.[a-z]{2,}$/i.test(email)
    ? '<a href="mailto:' + esc(email) + '">' + esc(email) + "</a>"
    : '<a href="/app#Contact">Contact the team</a>';
  const ai =
    process.env.LOCAL_AI === "1"
      ? "the local model on this server"
      : process.env.GROQ_API_KEY
        ? "Groq"
        : process.env.OPENAI_API_KEY
          ? "OpenAI"
          : null;
  add(
    "/privacy",
    "Privacy and your study data",
    "Learn what BandPilot saves, which information is shared for feedback, and how to export or delete your study records.",
    `<article><h2>Where your work is saved</h2>
    <p>Guest progress and recent searches stay in this browser. Clearing site data removes them. On a shared device, clear site data after exporting your work. Creating an account can copy guest progress into your new account.</p>
    <p>When you sign in, BandPilot stores your email, profile, goals, drafts, notes, results, review schedule and saved tutor conversations on the server. The sign-in cookie lasts up to 14 days. Security logs and request limits help operate the service.</p>
    ${process.env.GOOGLE_CLIENT_ID ? "<p>Google sign-in uses a temporary cookie and your verified email, account identifier and name to find or create your account.</p>" : ""}
    ${process.env.RESEND_API_KEY ? "<p>Resend processes your email address and message content to deliver account verification and password recovery emails.</p>" : ""}</article>
    <article><h2>Speaking and AI feedback</h2>
    <p>Allow microphone access only when you want to record. In-browser audio clips are temporary. Leaving the activity discards them. Transcripts and written feedback may remain in saved results.</p>
    ${ai ? `<p>This installation uses ${ai}. Tutor requests include your question, recent messages, lesson context and study goals or results. If you enable assessment, task prompts and the work you submit, including selected audio, are sent for processing. Avoid including personal details. Provider retention policies can differ from BandPilot’s.</p>` : "<p>Automated assessment is currently disabled on this installation.</p>"}
    <p>Support requests and work submitted for human review are available to staff. If you join the leaderboard, other signed-in learners can see your chosen nickname and points.</p></article>
    <article><h2>Your controls</h2>
    <p>Open <a href="/app#Settings">Settings</a> to export progress, end other sessions or delete your account. Deletion removes active study records. Existing backups may retain copies until they expire. Third-party services and downloaded files are managed separately.</p>
    <p>For a data request or a question about retention, use the support channel. ${contact}.</p></article>`,
    null,
  );
  add(
    "/terms",
    "Study terms",
    "Read how to use the learning materials, interpret practice scores and manage your BandPilot account.",
    `<article><h2>Practice scores</h2><p>BandPilot provides independent IELTS preparation. A practice estimate cannot certify a result, guarantee a score or replace an official exam. Compare AI feedback with the worked examples and ask a qualified teacher when advice conflicts.</p></article>
    <article><h2>Accounts and materials</h2><p>Use your own account, protect your credentials and submit only work and recordings you have permission to share. Do not interfere with the service or access another person’s records.</p><p>External books, recordings and linked resources are governed by their original publishers’ terms. Check the source before reusing or distributing material.</p></article>
    <article><h2>Access and support</h2><p>Features depend on available services and provider quotas. Export important work regularly. See <a href="/privacy">Privacy and your study data</a> for account controls. ${contact}.</p></article>`,
    null,
  );
  return pages;
}
export function publicPages(app, origin, production, dev = false) {
  const pages = catalog(),
    base = origin || "http://localhost:" + (process.env.PORT || 3000);
  const indexable = production && process.env.SEARCH_INDEX === "1";
  const cache = (r) => {
    r.set("Cache-Control", "public, max-age=300, must-revalidate");
    if (!indexable) r.set("X-Robots-Tag", "noindex");
  };
  app.get("/robots.txt", (q, r) =>
    r
      .type("text")
      .send(
        indexable
          ? "User-agent: *\nDisallow: /api/\nSitemap: " +
              base +
              "/sitemap.xml\n"
          : "User-agent: *\nDisallow: /\n",
      ),
  );
  app.get("/sitemap.xml", (q, r) => {
    cache(r);
    r.type("application/xml").send(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        Array.from(
          pages.keys(),
          (p) => "<url><loc>" + esc(base + p) + "</loc></url>",
        ).join("") +
        "</urlset>",
    );
  });
  if (!dev)
    app.get(["/app", "/index.html"], (q, r) =>
      r
        .set({
          "X-Robots-Tag": "noindex, nofollow",
          "Cache-Control": "no-cache",
        })
        .type("html")
        .send(readFileSync("dist/index.html", "utf8")),
    );
  if (!production)
    app.get("/", (q, r, next) => {
      r.set("X-Robots-Tag", "noindex");
      next();
    });
  for (const [path, page] of pages) {
    if (path === "/" && !production) continue;
    const { title, body, parent, type } = page;
    const description = page.description.slice(0, 160);
    const url = esc(base + path),
      trail =
        path === hub
          ? [hub]
          : parent && parent !== hub
            ? [hub, parent, path]
            : path === "/"
              ? [path]
              : parent === null
                ? ["/", path]
                : [hub, path];
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": type,
          name: title,
          url: base + path,
          description: page.description,
          inLanguage: "en",
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: trail.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: pages.get(p).title,
            item: base + p,
          })),
        },
      ],
    };
    const featured = path === "/" || path === hub;
    const content =
      "<h1>" + esc(title) + "</h1><p>" + esc(page.description) + "</p>";
    const intro = featured
      ? '<section class="hero">' +
        content +
        action("Placement test", "Find your starting point") +
        "</section>"
      : content;
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}${path === "/" ? "" : " | BandPilot"}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}"><link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/type/fonts.css"><link rel="stylesheet" href="/guides.css"><meta property="og:site_name" content="BandPilot"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>${path === "/" ? '<script src="/legacy.js"></script>' : ""}</head><body><header><a href="/"><img src="/mark.svg" width="31" height="31" alt="">BandPilot</a><a href="/ielts">Courses</a><a href="/ielts/library">Library</a><a href="/app#About">About</a><a href="/app#Contact">Contact</a><a href="/app">Study dashboard</a></header><main><nav aria-label="Breadcrumb">${trail
      .slice(0, -1)
      .map((p) => '<a href="' + p + '">' + esc(pages.get(p).title) + "</a> / ")
      .join(
        "",
      )}${featured ? "IELTS preparation" : esc(title)}</nav>${intro}${body}</main><footer>BandPilot is an independent study platform. Practice results are estimates. <a href="/ielts">All courses</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Study terms</a></footer></body></html>`;
    app.get(path, (q, r) => {
      cache(r);
      if (path === "/") r.set("Cache-Control", "no-cache");
      r.type("html").send(html);
    });
  }
  app.use("/ielts", (q, r) =>
    r
      .status(404)
      .set("X-Robots-Tag", "noindex")
      .type("html")
      .send(
        '<h1>Lesson not found</h1><a href="/ielts">View all IELTS courses</a>',
      ),
  );
}
