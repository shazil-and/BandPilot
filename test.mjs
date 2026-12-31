import assert from "node:assert/strict";
import test from "node:test";
import { listening, passages, band, lessons, tips } from "./content.js";
import { spawn } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
test("Question and media integrity", () => {
  for (const group of [listening, passages]) {
    const qs = group.flatMap((p) => p.qs);
    assert.equal(qs.length, 40);
    for (let x of qs) {
      assert.ok(x.q && x.a);
      if (x.options) assert.ok(x.options.includes(x.a));
    }
  }
  listening.forEach((x, k) =>
    assert.ok(readFileSync("public/" + k + ".mp3").length > 50000),
  );
  lessons.forEach((l, k) => assert.equal(l.length, tips[k].length));
});
test("Band conversions", () => {
  assert.equal(band(30), 7);
  for (let [k, x] of [23, 30, 35, 38].entries())
    assert.equal(band(x, true), 5 + k);
  for (let [k, x] of [16, 23, 30, 35].entries()) assert.equal(band(x), 5 + k);
  assert.equal(band(40), 9);
  assert.equal(band(0), 0);
});
test("Accounts and editorial workflow", async (t) => {
  const server = spawn(process.execPath, ["server.mjs"], {
    env: {
      ...process.env,
      PORT: "3941",
      DB_FILE: ":memory:",
      ADMIN_EMAIL: "admin@example.com",
      ADMIN_INVITE: "local-only",
      APP_URL: "",
    },
  });
  t.after(() => server.kill());
  await new Promise((resolve, reject) => {
    server.once("exit", reject);
    server.stdout.once("data", resolve);
  });
  let cookie = "";
  async function req(path, body, status = 200, revision) {
    let r = await fetch("http://localhost:3941/api/" + path, {
      headers: {
        cookie,
        "Content-Type": "application/json",
        ...(revision ? { "If-Match": JSON.stringify(revision) } : {}),
      },
      method: body ? "POST" : "GET",
      body: JSON.stringify(body),
    });
    assert.equal(r.status, status, path);
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    return r.json();
  }
  await t.test(
    "HTTP profiles, malformed JSON and request size limits",
    async () => {
      const base = "http://localhost:3941";
      const health = await fetch(base + "/healthz");
      const built = existsSync("dist/index.html");
      assert.equal(health.status, built ? 200 : 503);
      assert.deepEqual(await health.json(), {
        status: built ? "ok" : "building",
      });
      const me = await fetch(base + "/api/me");
      assert.equal(me.headers.get("cache-control"), "no-store");
      assert.equal(me.headers.get("x-powered-by"), null);
      for (const [body, status] of [
        ["{", 400],
        ["[]", 400],
        [JSON.stringify({ password: "x".repeat(9000) }), 413],
      ]) {
        const result = await fetch(base + "/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        });
        assert.equal(result.status, status);
        assert.deepEqual(Object.keys(await result.json()), ["error"]);
      }
    },
  );
  let acct = {
    email: "test@example.com",
    name: "Learner",
    password: "Pebble-Sunset-74-River",
    confirmPassword: "Pebble-Sunset-74-River",
    state: { name: "Learner" },
  };
  await req("admin", undefined, 401);
  await req(
    "register",
    { ...acct, email: "admin@example.com", invite: "wrong" },
    409,
  );
  const learner = await req("register", acct);
  assert.equal(learner.role, "learner");
  await req("admin", undefined, 403);
  await req("admin", { email: acct.email, action: "Restore" }, 403);
  const malicious = await fetch("http://localhost:3941/api/save", {
    headers: {
      cookie,
      Origin: "https://invalid.example",
      "Content-Type": "application/json",
    },
    method: "POST",
    body: "{}",
  });
  assert.equal(malicious.status, 403);
  await req("attempt", { id: "1-full-21" }, 400);
  await req("attempt", { id: "1-full-20" });
  await req("save", { name: "Stale" }, 428);
  const saved = await req("save", { name: "Jo" }, 200, learner.revision);
  assert.notEqual(saved.revision, learner.revision);
  assert.deepEqual(
    await req("save", { name: "Jo" }, 200, learner.revision),
    saved,
  );
  await req("save", { name: "Jo" }, 412, "b".repeat(48));
  await req("save", { name: "Stale" }, 412, learner.revision);
  await req("save", { placement: { points: [6, 2] } }, 400, saved.revision);
  await req("logout", {});
  await req("save", {}, 401);
  assert.equal((await req("login", acct)).state.name, "Jo");
  const attempt = { id: "1-exam-0" };
  let opened = await req("attempt", attempt);
  assert.equal(opened.deadline - opened.now, 3600000);
  assert.equal((await req("attempt", attempt)).deadline, opened.deadline);
  await req("attempt", { ...attempt, submit: true });
  const registeredAdmin = await req("register", {
    ...acct,
    email: "admin@example.com",
    invite: "local-only",
  });
  assert.equal(registeredAdmin.role, "admin");
  const adminCookie = cookie;
  await t.test("Staff account filters, privacy and validation", async () => {
    const report = await req("admin?search=test%40&filter=Active");
    assert.equal(report.count, 1);
    assert.equal(report.accounts[0].email, acct.email);
    assert.equal("hash" in report.accounts[0], false);
    assert.equal(report.summary.total, 2);
    await req("admin?page=0", undefined, 400);
    await req("admin?filter=Unknown", undefined, 400);
    await req("save", { dictionary: [5] }, 400);
    await req("save", { scores: [42] }, 400);
  });
  await req("admin", { email: "admin@example.com", action: "Suspend" }, 400);
  cookie = "";
  await req("login", acct);
  const studentCookie = cookie;
  cookie = adminCookie;
  assert.equal(
    (
      await req("admin", { email: acct.email, action: "Suspend" })
    ).accounts.find((a) => a.email === acct.email).blocked,
    1,
  );
  await req("admin", { email: acct.email, action: "Suspend" }, 409);
  assert.equal((await req("admin?filter=Suspended")).count, 1);
  cookie = studentCookie;
  await req("save", {}, 401);
  await req("login", acct, 403);
  cookie = adminCookie;
  assert.equal(
    (await req("admin", { email: acct.email, action: "Restore" })).events
      .length,
    2,
  );
  await t.test("Profile and publication validation", async () => {
    await req("save", { done: 5 }, 400);
    await req("editor", { title: "", body: "Body" }, 400);
    await req("editor", { status: "Invalid", id: 1 }, 400);
    await req("editor", { status: "Published", id: 9999 }, 404);
  });
  await req("editor", { title: "Title", body: "Body" });
  let x = (await req("library"))[0];
  const route = "editor/" + x.id + "/history";
  assert.equal(
    (await fetch("http://localhost:3941/readyz")).status,
    existsSync("dist/index.html") ? 200 : 503,
  );
  await req("editor", { title: "Broken", body: "@quiz {}" }, 400);
  await req("editor", { ...x, action: "edit", title: "Second" });
  await req("editor", { ...x, action: "edit", title: "Stale" }, 409);
  const versions = await req(route);
  assert.equal(versions[0].title, "Title");
  assert.equal(versions[0].body, undefined);
  await req(
    "editor",
    { id: x.id, revision: 1, action: "restore", version: 999 },
    404,
  );
  await req("editor", { id: x.id, revision: 1, action: "restore", version: 0 });
  await req("editor", { ...x, revision: 2, status: "Published" });
  await req("editor", { ...x, revision: 3, action: "edit" }, 409);
  assert.equal(
    (await req("admin")).metrics.ready,
    existsSync("dist/index.html"),
  );
  await req("logout", {});
  assert.equal((await fetch("http://localhost:3941/api/" + route)).status, 401);
  assert.equal((await req("library"))[0].title, "Title");
  console.log("Account, save, login, logout and editorial checks passed");
});
import papers from "./bank/papers.json" with { type: "json" };
import { correctAnswer, voiceBand, chart } from "./papers.js";
import express from "express";
import { aiRoutes, validateReview } from "./ai.mjs";
test("Full-length papers and accepted answers", () => {
  for (let [name, parts] of Object.entries(papers)) {
    const group = parts.flatMap((x) => x.qs);
    assert.equal(group.length, 40);
    assert.equal(new Set(group.map((x) => x.key)).size, 40);
    if (name !== "listening") {
      const count = parts
        .map((x) => x.text)
        .join(" ")
        .trim()
        .split(/\s+/).length;
      assert.ok(count >= 2150 && count <= 2750, count);
    } else
      parts.forEach((p) => {
        assert.equal(p.qs.length, 10);
        assert.ok(readFileSync("public" + p.src).length > 3000000);
      });
    for (let q of group) {
      assert.ok(correctAnswer(q, " " + q.a.toUpperCase() + " "));
      assert.ok(!correctAnswer(q, ""));
      assert.ok(q.why);
      if (q.options) assert.equal(q.options.filter((x) => x === q.a).length, 1);
      else if (name !== "listening")
        assert.ok(
          parts[q.part].text.toLowerCase().includes(q.a.toLowerCase()),
          q.a,
        );
    }
  }
  for (let k = 1; k < 4; k++)
    assert.equal(
      chart.slice(1).reduce((t, r) => t + parseInt(r[k]), 0),
      100,
    );
});
const feedback = {
  sufficient: true,
  scores: [6.5, 7, 6, 7.5],
  evidence: ["Task example", "Reason", "Phrase", "Correction"],
  correction: "Specific change",
  exercise: "Practice activity",
};
test("Assessment rejects incomplete or malformed results", () => {
  for (let scores of [
    [0, 0, 0, 0],
    [9, 9, 9],
    [8, 9, 7, 10],
    [6.1, 6, 7, 7],
  ])
    assert.throws(() =>
      validateReview(JSON.stringify({ ...feedback, scores }), false),
    );
  assert.deepEqual(
    validateReview(JSON.stringify({ ...feedback, sufficient: false }), true)
      .scores,
    [],
  );
  assert.equal(voiceBand({ 0: feedback }, 8), 0);
  assert.equal(
    voiceBand(
      { 0: feedback, 1: feedback, 8: feedback, 9: feedback, 10: feedback },
      8,
    ),
    7,
  );
});
test("Tutor, essay and audio provider contracts using an isolated mock", async (t) => {
  const app = express();
  app.use(express.json());
  const calls = [];
  aiRoutes(app, { OPENAI_API_KEY: "simulated" }, async (url, options) => {
    const req = JSON.parse(options.body);
    calls.push(req);
    return Response.json({
      choices: [
        {
          message: {
            content:
              req.response_format || req.modalities
                ? JSON.stringify(feedback)
                : "A simple example.",
          },
        },
      ],
    });
  });
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));
  async function post(path, body, status = 200) {
    let r = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    assert.equal(r.status, status);
    return r.json();
  }
  assert.equal(
    (await post("ai", { text: "Explain a heading" })).text,
    "A simple example.",
  );
  assert.match(
    (
      await post("grade", {
        essay: "My work",
        prompt: "Task",
        task: 1,
        track: "Academic",
      })
    ).feedback,
    /Coherence/,
  );
  assert.equal(calls[1].response_format.json_schema.strict, true);
  await post("voice", { audio: "not audio" }, 400);
  const wav = Buffer.alloc(2000);
  wav.write("RIFF");
  wav.write("WAVE", 8);
  assert.match(
    (
      await post("voice", {
        audio: wav.toString("base64"),
        prompt: "Describe a journey",
      })
    ).feedback,
    /Pronunciation/,
  );
  assert.equal(calls[2].messages[1].content[1].input_audio.format, "wav");
});
test("Student controls, review privacy and role enforcement", async (t) => {
  const server = spawn(process.execPath, ["server.mjs"], {
    env: {
      ...process.env,
      PORT: "3943",
      DB_FILE: ":memory:",
      ADMIN_EMAIL: "staff@example.org",
      ADMIN_INVITE: "test-invite",
      APP_URL: "",
      OPENAI_API_KEY: "",
    },
  });
  t.after(() => server.kill());
  await new Promise((resolve, reject) => {
    server.once("exit", reject);
    server.stdout.once("data", resolve);
  });
  let cookie = "";
  async function request(endpoint, body, status = 200) {
    let response = await fetch("http://localhost:3943/api/" + endpoint, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify(body),
    });
    assert.equal(response.status, status, endpoint);
    if (response.headers.get("set-cookie"))
      cookie = response.headers.get("set-cookie").split(";")[0];
    if (status === 200) return response.json();
  }
  const student = {
    email: "learning@example.com",
    name: "Learner",
    password: "Pebble-Sunset-74-River",
    confirmPassword: "Pebble-Sunset-74-River",
  };
  const allLessons = paths.flatMap((row, i) => row.map((j) => i + "-" + j));
  await request("register", {
    ...student,
    state: { done: [...allLessons, "0-0", "4-0", "1-24"] },
  });
  await request("metrics", undefined, 403);
  await request("ranking", { alias: "Learner_01" });
  const ranking = await request("ranking");
  assert.equal(ranking.alias, "Learner_01");
  assert.deepEqual(ranking.list, [{ alias: "Learner_01", points: 960 }]);
  await request("reviews", { question: "Sample essay" });
  await request("register", {
    email: "staff@example.org",
    name: "Learner",
    password: "Pebble-Sunset-74-River",
    confirmPassword: "Pebble-Sunset-74-River",
    invite: "test-invite",
  });
  assert.equal((await request("metrics")).pending, 1);
  const [{ id }] = await request("reviews");
  await request("reviews", { id, reply: "Add evidence." });
  await request("login", student);
  assert.equal((await request("reviews"))[0].reply, "Add evidence.");
  await request("remove", { password: "incorrect" }, 401);
  await request("remove", student);
  await request("login", student, 401);
});

test("Local mode keeps all requests on loopback even with a hosted key", async () => {
  let handler;
  const calls = [];
  aiRoutes(
    {
      post: (_, fn) => {
        handler = fn;
      },
    },
    { LOCAL_AI: "1", OPENAI_API_KEY: "unused" },
    async (url, opts) => {
      calls.push([url, opts.headers, JSON.parse(opts.body)]);
      return new Response("Unavailable", { status: 503 });
    },
  );
  const buf = Buffer.alloc(1024);
  buf.write("RIFF");
  buf.write("WAVE", 8);
  for (const [path, body] of [
    ["ai", { text: "Explain" }],
    ["grade", { essay: "My response" }],
    ["voice", { audio: buf.toString("base64") }],
  ]) {
    let code;
    await handler(
      { path: "/api/" + path, body },
      {
        status(n) {
          code = n;
          return this;
        },
        json() {},
      },
    );
    assert.equal(code, 502);
  }
  assert.equal(calls.length, 3);
  for (const [url, headers, body] of calls) {
    assert.equal(url, "http://127.0.0.1:3952/v1/chat/completions");
    assert.equal(headers.Authorization, undefined);
    assert.equal(body.model, "bandpilot");
  }
  assert.equal(calls[2][2].messages[1].content[1].type, "input_audio");
});

import { lessonReference } from "./ai.mjs";
test("Tutor grounds the latest question in lesson notes", () => {
  const hint = lessonReference(
    JSON.stringify({
      question: "Explain False and Not Given",
      conversation: [["Essay structure", "OK"]],
    }),
  );
  assert.match(hint, /scheduled for Friday' is False/);
  assert.match(hint, /took place on Friday' is Not Given/);
  assert.equal(lessonReference("Essay structure"), tips[2][3]);
});
test("Local tutor streams partial words and final answer", async (t) => {
  const app = express();
  app.use(express.json());
  aiRoutes(app, { LOCAL_AI: "1" }, async (_, opt) => {
    assert.equal(JSON.parse(opt.body).stream, true);
    return new Response(
      ["Hi", " there"]
        .map(
          (content) =>
            "data: " +
            JSON.stringify({ choices: [{ delta: { content } }] }) +
            "\n\n",
        )
        .join("") + "data: [DONE]\n\n",
    );
  });
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));
  const response = await fetch(
    "http://127.0.0.1:" + server.address().port + "/api/ai",
    {
      method: "POST",
      headers: {
        Accept: "application/x-ndjson",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: "hello" }),
    },
  );
  assert.deepEqual((await response.text()).trim().split("\n").map(JSON.parse), [
    { part: "Hi" },
    { part: " there" },
    { text: "Hi there" },
  ]);
});

test("Local reviews preserve whole explanations, including longer rewrites", async () => {
  const { buildRequest } = await import("./ai.mjs");
  const request = buildRequest(
    "grade",
    { essay: "A sample response." },
    { LOCAL_AI: "1" },
  );
  const schema = request.response_format.json_schema.schema;
  assert.equal(request.reasoning_budget, 0);
  assert.ok(!JSON.stringify(schema).includes("maxLength"));
  const correction =
    "Here is a possible alternative. " +
    "This complete sentence is part of the feedback. ".repeat(4) +
    "End of suggestion.";
  const result = validateReview(
    JSON.stringify({ ...feedback, correction }),
    false,
  );
  assert.ok(result.feedback.includes(correction));
});

test("Feedback follows named scoring criteria even when the provider reorders them", () => {
  const evidence = {
    Grammar: "Verb forms",
    "Lexical resource": "Vocabulary choice",
    "Task fulfilment": "Covered all requirements",
    "Coherence and cohesion": "Linking words",
  };
  const raw = JSON.stringify({ ...feedback, evidence });
  const { feedback: result } = validateReview(raw, false);
  assert.match(result, /Lexical resource · [\d.]+\nVocabulary choice/);
  assert.match(result, /Coherence and cohesion · [\d.]+\nLinking words/);
  assert.throws(() => validateReview(raw, true));
});

import { readingLesson } from "./ai.mjs";
test("Plans and outcomes use a conditional reading lesson", () => {
  const question =
    "A train was expected at noon. It arrived at 1 pm. False or Not Given?";
  assert.match(readingLesson(question), /only the plan.*Not Given/);
  assert.equal(
    readingLesson(JSON.stringify({ language: "Spanish", question })),
    undefined,
  );
  assert.equal(readingLesson("Write a study plan"), undefined);
});

import { vocab, grammar } from "./content.js";
import { applications } from "./exercises.js";
test("Word cards, grammar explanations and lesson examples are complete and distinct", () => {
  assert.equal(vocab.length, 300);
  assert.equal(grammar.length, 181);
  assert.equal(new Set(vocab.map(([w]) => w.toLowerCase())).size, vocab.length);
  assert.equal(new Set(grammar.map(([, q]) => q)).size, grammar.length);
  for (const [w, m, e, t] of vocab) {
    assert.ok(m && e && t && e.toLowerCase().includes(w.toLowerCase()), w);
    assert.ok(vocab.filter((row) => row[3] === t).length >= 4);
  }
  for (const [name, q, a, b, e, t] of grammar) {
    assert.ok(name && q.includes("___") && a && b && a !== b && e && t, name);
  }
  assert.equal(applications.length, lessons.flat().length);
  for (const [
    i,
    [question, answer, explanation, topic],
  ] of applications.entries()) {
    assert.ok(question && answer && explanation);
    assert.equal(
      topic,
      ["Listening", "Reading", "Writing", "Speaking"][Math.floor(i / 24)],
    );
  }
});
import { workshops } from "./exercises.js";
test("All extended practice topics include writing, planning, speaking and discussion material", () => {
  assert.equal(workshops.length, 24);
  for (const row of workshops)
    assert.ok(row.length === 5 && row.every((s) => s.trim()));
  for (const col of [0, 1, 3, 4])
    assert.equal(new Set(workshops.map((row) => row[col])).size, 24);
});
import { sets } from "./series.js";
import { createHash } from "node:crypto";
test("Twenty mock forms have distinct questions, recordings, tasks and explanations", () => {
  const audio = new Set(),
    qs = new Set(),
    prompts = new Set(),
    texts = new Set();
  for (const name of ["Academic", "General Training"])
    assert.equal(sets.filter((x) => x?.track === name).length, 10);
  for (const p of sets.slice(1)) {
    assert.equal(p.prompts.length, 15);
    for (const task of [...p.prompts, ...p.writing.slice(0, 2)]) {
      assert.ok(
        task && !task.includes("undefined") && !prompts.has(task),
        task,
      );
      prompts.add(task);
    }
    assert.equal(p.listening.length, 4);
    assert.equal(p.reading.length, 3);
    const words = p.reading.reduce((n, v) => n + v.text.split(/\s+/).length, 0);
    assert.ok(words >= 2150 && words <= 2750);
    for (const blocks of [p.listening, p.reading]) {
      assert.equal(blocks.flatMap((b) => b.qs).length, 40);
      for (const [part, b] of blocks.entries()) {
        assert.ok(!texts.has(b.text));
        texts.add(b.text);
        if (b.src) {
          const buf = readFileSync("public" + b.src);
          assert.ok(b.duration > 200 && b.duration <= 506);
          assert.ok(Math.abs(buf.length - b.duration * 6000) < 5000, b.src);
          assert.equal(b.qs.length, 10);
          for (const q of b.qs)
            assert.ok(
              q.start > 0 && q.end > q.start && q.end < b.duration,
              q.q,
            );
          audio.add(createHash("sha256").update(buf).digest("hex"));
        } else if (b.source)
          assert.ok(b.url.startsWith("https://github.com/openstax/"));
        for (const q of b.qs) {
          assert.equal(q.part, part);
          assert.ok(!qs.has(q.q), q.q);
          qs.add(q.q);
          assert.ok(
            q.a && q.why?.length >= 18 && correctAnswer(q, q.a),
            JSON.stringify(q),
          );
          if (q.options) {
            assert.ok(q.options.includes(q.a));
            assert.equal(new Set(q.options).size, q.options.length);
          } else if (!b.src && !q.q.includes("fee in pounds"))
            assert.ok(b.text.toLowerCase().includes(q.a.toLowerCase()), q.q);
        }
      }
    }
  }
  assert.equal(audio.size, 80);
  assert.equal(qs.size, 1600);
});

test("Numbered Listening papers have independent scripts, voices and ordered review clips", () => {
  const seen = new Map(),
    voices = new Set();
  for (const form of sets.slice(1)) {
    let seconds = 0;
    for (const b of form.listening) {
      const words = b.text
        .replace(/^[AB]: /gm, "")
        .toLowerCase()
        .match(/[a-z]+/g);
      for (let i = 0; i + 10 <= words.length; i++) {
        const key = words.slice(i, i + 10).join(" ");
        assert.ok(
          !seen.has(key) || seen.get(key) === b.src,
          b.src + " overlaps " + seen.get(key) + " " + key,
        );
        seen.set(key, b.src);
      }
      b.voices.forEach((v) => voices.add(v));
      seconds += b.duration;
      b.qs.forEach((q, i) => {
        if (i) assert.ok(q.start >= b.qs[i - 1].start, q.q);
      });
    }
    assert.ok(seconds < 1800 && seconds >= 1200);
  }
  assert.equal(voices.size, 6);
});

import { guides } from "./walkthroughs.js";
import { countLessons, resume, upcoming, progressAfter } from "./learning.js";
test("All 96 lessons teach a distinct example and include a reflection", () => {
  assert.equal(guides.length, 96);
  assert.equal(new Set(guides.map((g) => g[1])).size, 96);
  for (const [title, example, reason, reflection] of guides) {
    assert.ok(
      title && example.split("|").length === 3 && example.split("|")[1].trim(),
    );
    assert.ok(reason.length > 70 && reflection.endsWith("?"));
  }
});
import { paths, position, minutes, additions } from "./curriculum.js";
import { buildWeek } from "./learning.js";
test("All skills have six complete stages and preserve existing IDs", () => {
  const d = { done: [], next: [8, 8, 8, 8], log: [] };
  for (let i = 0; i < 4; i++) {
    assert.deepEqual(
      [...paths[i]].sort((a, b) => a - b),
      Array.from({ length: 24 }, (_, j) => j),
    );
    assert.equal(lessons[i].length, 24);
    assert.equal(new Set(lessons[i]).size, 24);
    assert.equal(additions[i].length, 16);
    for (const item of additions[i]) assert.ok(item.check[1] !== item.check[2]);
    for (let j = 0; j < 24; j++) {
      assert.equal(upcoming(d, i), paths[i][j]);
      assert.equal(position(i, paths[i][j]), j);
      Object.assign(d, progressAfter(d, i, paths[i][j]));
      assert.equal(countLessons(d, i), j + 1);
    }
    assert.equal(upcoming(d, i), -1);
    if (i !== 3) assert.deepEqual(resume(d), [i + 1, 8]);
  }
  assert.equal(resume(d)[1], -1);
  assert.equal(progressAfter(d, 2, 3).done.length, 96);
  assert.equal(upcoming({ done: ["1-0", "1-1"], next: [0, 0, 0, 0] }, 1), 12);
  assert.equal(upcoming({ done: ["1-23"], next: [0, -1, 0, 0] }, 1), 8);
});
test("Lesson audio and weekly plan integrity", () => {
  const waves = JSON.parse(readFileSync("waves.json"));
  const scripts = JSON.parse(readFileSync("scripts.json"));
  assert.equal(new Set(scripts).size, 24);
  for (const j of paths[0]) {
    const src = "/lessons/" + j + ".mp3";
    assert.ok(readFileSync("public" + src).length > 15000);
    assert.equal(waves[src][1].length, 124);
    assert.ok(waves[src][0] > 3);
  }
  for (const budget of [15, 30, 45, 60, 90, 120, 180]) {
    const week = buildWeek(
      { done: [], log: [], next: [8, 8, 8, 8], budget },
      (n = 0) => String(n),
    );
    assert.equal(week.length, 7);
    const ids = week
      .flat()
      .filter((x) => x[3].startsWith("Lesson/"))
      .map((x) => x[3]);
    assert.equal(ids.length, new Set(ids).size);
    assert.ok(week.every((row) => row.reduce((n, x) => n + x[1], 0) <= budget));
  }
});
import { reviewsDue, scheduleReview } from "./learning.js";
test("Reviews keep notes and follow recall intervals without repeating completion", () => {
  const day = (n) => "2026-01-" + String(n + 1).padStart(2, "0");
  let work = scheduleReview({ notes: "Anchor words" }, false, day);
  const d = { done: ["0-0"], lessonWork: { "Lesson/0/0": work } };
  assert.equal(reviewsDue(d, day(0)).length, 0);
  assert.equal(reviewsDue(d, day(1))[0].title, lessons[0][0]);
  for (const interval of [3, 7, 14, 30, 30]) {
    work = scheduleReview(work, true, day);
    assert.equal(work.reviewOn, day(interval));
    assert.equal(work.notes, "Anchor words");
  }
  assert.equal(scheduleReview(work, false, day).reviewOn, day(1));
});

import { placementPatch, priority } from "./learning.js";
test("Placement targets a missed topic, then returns to the suggested stage", () => {
  const placement = {
    points: [4, 5, 1, 2],
    missed: [[1], []],
    date: "2026-04-01",
  };
  const profile = { done: [], log: [], target: 7.5, budget: 45, placement };
  const d = { ...profile, ...placementPatch(profile, placement) };
  assert.equal(d.focus, 2);
  assert.deepEqual(d.next, [8, 20, 12, 2]);
  assert.equal(progressAfter(d, 0, 8).next[0], paths[0][16]);
  const retake = placementPatch({ ...d, done: ["0-8", "2-12"] }, placement);
  assert.equal(retake.next[0], paths[0][16]);
  assert.equal(retake.next[2], 13);
});
test("Personal plans balance weak skills, time, target and the exam boundary", () => {
  const day = (n = 0) =>
    new Date(Date.UTC(2026, 3, 1 + n)).toISOString().slice(0, 10);
  const placement = {
    points: [5, 1, 3, 4],
    missed: [[], [0, 1, 2, 3]],
    date: day(),
  };
  const profile = { done: [], log: [], target: 7.5, budget: 45, placement };
  const d = { ...profile, ...placementPatch(profile, placement) };
  assert.equal(priority(d, day), 1);
  const plan = buildWeek(d, day);
  const tasks = plan.flat().filter((x) => x[3].startsWith("Lesson/"));
  assert.equal(tasks[0][4], 1);
  assert.ok(
    tasks.filter((x) => x[4] === 1).length >
      tasks.filter((x) => x[4] === 0).length,
  );
  assert.equal(new Set(tasks.map((x) => x[3])).size, tasks.length);
  assert.notDeepEqual(buildWeek({ ...d, target: 4 }, day), plan);
  for (const budget of [15, 30, 45, 60, 90, 120, 180]) {
    const week = buildWeek({ ...d, budget, exam: day(4) }, day);
    assert.ok(
      week.every((row) => row.reduce((sum, t) => sum + t[1], 0) <= budget),
    );
    assert.equal(week[3][0][3], "Vocabulary");
    assert.equal(week.slice(4).flat().length, 0);
  }
});

import { readiness, versionPatch } from "./intelligence.js";
import { identity } from "./identity.mjs";
import { DatabaseSync } from "node:sqlite";
import { Secret, TOTP } from "otpauth";
test("Adaptive plan excludes other tracks and untimed sessions, caps draft history", () => {
  const d = { track: "Academic", target: 7, log: [], mistakes: [], done: [] };
  assert.equal(readiness(d).hasEvidence, false);
  d.log = [
    ["General", true, 2],
    ["Academic", false, 4],
    ["Academic", true, 6],
  ].map(([track, timed, score]) => ({
    stats: { track, timed, score, skill: 3 },
  }));
  const report = readiness(d);
  assert.deepEqual(report.rows[3].values, [6]);
  assert.equal(report.focus.i, 3);
  const history = Array.from({ length: 150 }, (_, i) => ({
    key: "doc" + i,
    text: "a",
    at: Date.now(),
  }));
  history[0].at = 0;
  const v = versionPatch(
    { history, workshopDrafts: { a: "first" } },
    { workshopDrafts: { a: "second" } },
  );
  assert.equal(v.history.length, 120);
  assert.equal(v.history[0].text, "first");
  assert.ok(v.history.every((x) => x.at > 0));
});
test("Staff email code, TOTP and replay protection", async (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const email = "staff@example.org",
    secret = new Secret({ size: 20 }).base32;
  let code;
  t.mock.method(globalThis, "fetch", async (url, opt) => {
    assert.equal(url, "https://api.resend.com/emails");
    code = JSON.parse(opt.body).text.match(/\d{6}/)[0];
    return Response.json({});
  });
  const auth = identity(
    db,
    {
      VERIFY_EMAIL: "1",
      RESEND_API_KEY: "mock",
      APP_URL: "https://example.org",
      MAIL_FROM: email,
      ADMIN_EMAIL: email,
      ADMIN_TOTP_SECRET: secret,
    },
    (sql, ...args) => db.prepare(sql).run(...args),
    (sql, ...args) => db.prepare(sql).get(...args),
  );
  const check = (body) =>
    auth(
      { body },
      { status: (n) => ({ json: () => assert.equal(n, 403) }) },
      email,
    );
  assert.equal(await check({}), false);
  assert.ok(code);
  assert.equal(await check({ emailCode: "000000" }), false);
  assert.equal(await check({ emailCode: code }), false);
  const otp = new TOTP({ secret }).generate();
  assert.equal(await check({ emailCode: code, otp }), true);
  assert.equal(await check({ emailCode: code, otp }), false);
});
test("Groq streams tutor text, validates assessment and separates transcript from score", async (t) => {
  const app = express();
  app.use(express.json());
  aiRoutes(app, { GROQ_API_KEY: "mock" }, async (url, opt) => {
    assert.equal(opt.headers.Authorization, "Bearer mock");
    if (url.endsWith("transcriptions")) {
      assert.equal(opt.body.get("file").type, "audio/wav");
      return Response.json({ text: "It was a lovely day." });
    }
    const req = JSON.parse(opt.body);
    assert.equal(req.model, "openai/gpt-oss-20b");
    if (req.stream)
      return new Response(
        'data: {"choices":[{"delta":{"content":"Hello"}}]}\n\ndata: [DONE]\n\n',
      );
    return Response.json({
      choices: [
        {
          message: {
            content: req.response_format
              ? JSON.stringify(feedback)
              : "Add an example.",
          },
        },
      ],
    });
  });
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));
  const post = async (path, body) => {
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/x-ndjson",
        },
        body: JSON.stringify(body),
      },
    );
    assert.equal(res.status, 200);
    return path === "ai"
      ? (await res.text())
          .trim()
          .split("\n")
          .map((x) => JSON.parse(x))
      : res.json();
  };
  assert.deepEqual(await post("ai", { text: "Explain an essay" }), [
    { part: "Hello" },
    { text: "Hello" },
  ]);
  assert.deepEqual(
    (
      await post("grade", {
        essay: "My work",
        prompt: "Task",
        task: 1,
        track: "Academic",
      })
    ).scores,
    feedback.scores,
  );
  const wav = Buffer.alloc(2000);
  wav.write("RIFF");
  wav.write("WAVE", 8);
  const result = await post("voice", {
    audio: wav.toString("base64"),
    prompt: "Describe a journey",
  });
  assert.deepEqual(result.scores, []);
  assert.match(result.feedback, /lovely day/);
});

import { accounts } from "./accounts.mjs";
import { DatabaseSync as AuthDB } from "node:sqlite";
test("Google flow binds the browser, accepts verified users once and keeps staff separate", async () => {
  const db = new AuthDB(":memory:");
  db.exec(
    "CREATE TABLE users(email TEXT PRIMARY KEY,salt TEXT,hash BLOB,state TEXT,revision TEXT);CREATE TABLE admins(email TEXT);CREATE TABLE blocked(email TEXT);CREATE TABLE verified_emails(email TEXT PRIMARY KEY);CREATE TABLE verify_codes(email TEXT)",
  );
  const routes = {},
    app = {
      post: (k, f) => (routes.start = f),
      get: (k, f) => (routes.finish = f),
    };
  const one = (sql, ...a) => db.prepare(sql).get(...a),
    run = (sql, ...a) => db.prepare(sql).run(...a);
  let params,
    binding,
    result,
    nonce,
    issued = [],
    claims = { email: "test@example.org", sub: "1", email_verified: true };
  const client = {
    generateCodeVerifierAsync: () => ({
      codeVerifier: "test",
      codeChallenge: "code",
    }),
    generateAuthUrl: (p) => {
      params = p;
      nonce = p.nonce;
      return "fake";
    },
    getToken: () => ({ tokens: { id_token: "fake" } }),
    verifyIdToken: () => ({ getPayload: () => ({ ...claims, nonce }) }),
  };
  accounts(
    {
      app,
      db,
      one,
      run,
      env: {
        APP_URL: "https://example.org",
        GOOGLE_CLIENT_ID: "id",
        GOOGLE_CLIENT_SECRET: "secret",
        ADMIN_EMAIL: "staff@example.org",
      },
      validState: () => true,
      pilotEmails: new Set(["test@example.org"]),
      issueSession: (q, r, email) => issued.push(email),
    },
    client,
  );
  const r = {
    cookie(k, v) {
      binding = v;
      return this;
    },
    json() {},
    clearCookie() {},
    redirect(n, url) {
      result = url;
    },
  };
  const start = () => routes.start({ body: { state: { target: 8 } } }, r);
  const end = async (expected, cookie = binding) => {
    result = null;
    await routes.finish(
      {
        cookies: { bp_google: cookie },
        query: { state: params.state, code: "fake" },
      },
      r,
    );
    assert.equal(result, "/app#" + expected);
  };
  await start();
  await end("Sign-in/retry", "wrong");
  await end("Dashboard");
  await end("Sign-in/retry");
  await start();
  nonce = "wrong";
  await end("Sign-in/retry");
  await start();
  await end("Dashboard");
  claims.sub = "2";
  await start();
  await end("Sign-in/email");
  claims.email = "staff@example.org";
  await start();
  await end("Sign-in/staff");
  claims.email = "other@example.org";
  await start();
  await end("Sign-in/invitation");
  claims.email_verified = false;
  await start();
  await end("Sign-in/retry");
  assert.equal(issued.length, 2);
  assert.equal(one("SELECT count(*) n FROM users").n, 1);
  db.close();
});
import { guides as syntaxGuides } from "./syntax.js";
import { prefixes, wordCount } from "./lexicon.js";
test("Every topic has a guide and every dictionary entry has a definition", () => {
  assert.equal(Object.keys(syntaxGuides).length, 39);
  assert.deepEqual(
    new Set(grammar.map((g) => g[5])),
    new Set(Object.keys(syntaxGuides)),
  );
  for (const fields of Object.values(syntaxGuides))
    assert.ok(fields.length === 4 && fields.every(Boolean));
  let count = 0;
  for (const prefix of prefixes) {
    const data = JSON.parse(readFileSync("public/lexicon/" + prefix + ".json"));
    assert.equal(data.length, new Set(data.map((e) => e[0])).size);
    for (const [key, name, senses] of data)
      assert.ok(
        key.startsWith(prefix) &&
          name &&
          senses.length &&
          senses.every((s) => s[1]),
      );
    count += data.length;
  }
  assert.equal(count, wordCount);
  assert.ok(existsSync("public/lexicon/LICENSE.txt"));
});

import {
  overall as completeBand,
  studyQueue,
  scheduleRule,
  lessonFocus,
  writingCheck,
  speechCheck,
} from "./coach.js";
test("Only complete mock scores produce a rounded band", () => {
  for (const score of [0, null, undefined, -1, 10, NaN, "7"])
    assert.equal(completeBand([8, 7, 7, score]), "—");
  assert.equal(completeBand([8, 7, 7, 7]), "7.5");
  assert.equal(completeBand([7.5, 8, 8, 7.5]), "8.0");
  assert.equal(completeBand([7, 7, 7]), "—");
});
test("Scheduled review respects dates and collapses duplicate links", () => {
  const d = {
    mistakes: [{ page: "Grammar/0" }, { page: "Grammar/9999" }],
    ruleReviews: { 0: { due: "2026-01-01" }, 1: { due: "2026-02-02" } },
    words: {},
    next: [0, 0, 0, 0],
    log: [],
    done: [],
    target: 7,
    track: "Academic",
  };
  assert.equal(studyQueue(d, "2026-01-02").count, 1);
  assert.equal(studyQueue(d, "2026-02-02").count, 2);
  assert.equal(lessonFocus(d, [2, 10]).path, "Lesson/2/10");
  let rule;
  for (const expected of [1, 3, 7, 14, 30, 30]) {
    rule = scheduleRule(rule, true, (n) => n);
    assert.equal(rule.due, expected);
  }
  assert.equal(scheduleRule(rule, false, (n) => n).due, 0);
});
test("Draft checks and speech pace handle empty and partial responses", () => {
  assert.equal(writingCheck("", 150).remaining, 150);
  const draft = writingCheck(
    "Learning ".repeat(36) + ".\n\nNew paragraph.",
    250,
  );
  assert.equal(draft.long, 1);
  assert.equal(draft.paragraphs, 2);
  assert.equal(draft.repeat[0][1], 36);
  assert.equal(speechCheck("short answer", 2), null);
  assert.equal(speechCheck("three spoken words", 6).pace, 30);
});
