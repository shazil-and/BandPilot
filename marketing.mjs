const paths = {
  headphones:
    '<path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
  book: '<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
  write:
    '<path d="M3 21l5-1L21 7q2-2-1-5-2-1-4 1L4 15Zm11-16 5 5M4 15l4 5m4 1h9"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-4 0h8"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M7 3v4m10-4v4M8 15l3 3 5-5"/>',
  tutor:
    '<path d="M5 18a8 8 0 0 1-2-6c0-5 4-9 10-9s9 4 9 9-5 9-10 9q-3 0-5-1l-5 2ZM8 10h8m-8 4h5"/>',
  exam: '<circle cx="12" cy="14" r="8"/><path d="M9 2h6m-3 0v4m8-2-2 3m-6 3v4l3 2"/>',
};
const icon = (k) =>
  '<svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  paths[k] +
  "</svg>";
export const publicNav = (path, login) =>
  `<header class="siteTop"><a class="siteBrand" href="/"><img src="/mark.svg" alt="" width="34" height="34">BandPilot</a><nav aria-label="Main">${[
    ["/", "Home"],
    ["/#features", "Features"],
    ["/ielts", "Courses"],
    ["/about", "About"],
    ["/contact", "Contact"],
  ]
    .map(
      ([url, name]) =>
        '<a href="' +
        url +
        '"' +
        (path === url ? ' aria-current="page"' : "") +
        ">" +
        name +
        "</a>",
    )
    .join(
      "",
    )}</nav><div><a data-login href="${login}">Sign in</a><a class="siteBtn" data-start href="/app#Register">Create account</a></div></header>`;
export const landing = `<section class="launchHero"><div><span class="overline">Academic &amp; General Training</span>
<h1>Your path to<br>IELTS <span>Band 8</span></h1>
<p>Build a study plan around your exam date. Learn one skill at a time, then put it to the test.</p>
<div class="launchActions"><a class="siteBtn" href="/app#Placement%20test">Find your level</a><a href="/ielts">Explore courses</a></div></div><img width="800" height="600" src="/summit.svg" fetchpriority="high" alt=""></section>
<section class="landingBlock"><div class="sectionHead"><h2>Choose a skill</h2><a href="/ielts">View all 96 lessons</a></div>
<div class="fourSkills">${["Listening", "Reading", "Writing", "Speaking"].map((x, i) => `<a href="/ielts/${x.toLowerCase()}"><span>${icon(["headphones", "book", "write", "mic"][i])}</span><div><strong>${x}</strong><small>24 lessons</small></div><svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M7 4l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`).join("")}</div></section>
<section id="features" class="landingBlock benefits"><h2>From your first lesson to exam day</h2><div class="reasons">${[
  [
    "calendar",
    "Your daily plan",
    "Set a target band and choose how much time you have. Your plan prioritizes the skills that need more work.",
    "/ielts/study-plan",
    "See how planning works",
  ],
  [
    "tutor",
    "BandPilot AI",
    "Ask why an answer works, get a simpler explanation or try another example. Sign in to use online coaching when available.",
    "/app#AI%20Tutor",
    "Open the tutor",
  ],
  [
    "exam",
    "20 full mock tests",
    "Choose Academic or General Training. Work against the clock and review your answers with practice band estimates.",
    "/ielts/mock-tests",
    "Explore mock tests",
  ],
]
  .map(
    ([i, h, p, url, a]) =>
      `<div>${icon(i)}<h3>${h}</h3><p>${p}</p><a href="${url}">${a}</a></div>`,
  )
  .join("")}</div></section>`;
export const about = `<section class="launchHero story"><div><span class="overline">About BandPilot</span><h1>Practice with a purpose.</h1><p>We built BandPilot for learners who know their target score but need help deciding what to do next.</p></div><img src="/summit.svg" alt="" width="800" height="600"></section>
<section class="landingBlock"><h2>How a lesson works</h2><div class="reasons">${[
  [
    "book",
    "Learn the technique",
    "Start with a worked example. In Reading, for instance, you’ll learn to identify the main idea before choosing a heading.",
  ],
  [
    "write",
    "Try it yourself",
    "Answer a short question and read the reasoning. Keep useful examples and tricky questions in your study materials.",
  ],
  [
    "exam",
    "Check your progress",
    "Return to missed questions and try timed papers. Use your results to choose which skill to focus on next.",
  ],
]
  .map(([i, t, p]) => `<div>${icon(i)}<h3>${t}</h3><p>${p}</p></div>`)
  .join("")}</div></section>
<section class="landingBlock"><h2>What a band estimate means</h2><p>BandPilot is an independent learning platform. Scores are practice estimates. Only an official IELTS exam can certify your result.</p><div class="launchActions"><a class="siteBtn" href="/ielts">Explore lessons</a><a href="/contact">Contact us</a></div></section>`;
export const contactPage = `<section class="publicContact"><div><span class="overline">Contact BandPilot</span><h1>How can we help?</h1>
<p>Ask a study question, report a problem or suggest a change.</p>
<h2>Quick answers</h2>
<details><summary>Can I study without an account?</summary>Yes. Explore lessons and practise as a guest. Your guest progress stays in this browser.</details>
<details><summary>Where are my scores?</summary>Look in Progress after completing a test. Sign in before starting if you want your results to sync across devices.</details>
<details><summary>Why can’t I hear a recording?</summary>Check your volume and the selected output device. For read-aloud, check that your device has a speech voice installed.</details>
<p><a href="https://github.com/shazil-and/BandPilot/issues" rel="noopener noreferrer">Public issue tracker</a> · Leave out private details.</p></div>
<div class="contactBox"><h2>Message the team</h2><p data-contact-intro>Sign in to send a private message and see replies here.</p><a data-contact-login class="siteBtn" href="/app#Login">Sign in to message</a>
<form hidden id="supportForm"><label>Topic<select name="category"><option>Study question</option><option>Account</option><option>Technical issue</option><option>Feedback</option></select></label><label>Message<textarea name="message" rows="6" minlength="8" maxlength="2000" required placeholder="What happened, and what did you expect?"></textarea></label><button type="submit" class="siteBtn">Send message</button></form><p role="status" id="supportStatus"></p><section id="supportList"></section></div></section>`;
