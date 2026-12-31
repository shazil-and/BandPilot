function validState(s) {
  return (
    s &&
    typeof s === "object" &&
    !Array.isArray(s) &&
    !["role","admin","password","confirmPassword","hash","salt"].some(k => Object.hasOwn(s,k)) &&
    [
      "history",
      "savedResources",
      "done",
      "saved",
      "mistakes",
      "log",
      "next",
      "ratings",
      "scores",
      "books",
    ].every((k) => !(k in s) || Array.isArray(s[k])) &&
    [
      "days",
      "words",
      "ruleReviews",
      "lessonWork",
      "drafts",
      "paperByTrack",
      "paperScores",
      "paperSelf",
    ].every(
      (k) =>
        !(k in s) || (s[k] && typeof s[k] === "object" && !Array.isArray(s[k])),
    ) &&
    (!s.history ||
      (s.history.length <= 150 &&
        s.history.every(
          (v) =>
            v &&
            typeof v.text === "string" &&
            typeof v.key === "string" &&
            Number.isFinite(v.at),
        ))) &&
    (s.scores === undefined ||
      (Array.isArray(s.scores) &&
        s.scores.length <= 4 &&
        s.scores.every(
          (x) => x === null || (Number.isFinite(x) && x >= 0 && x <= 9),
        ))) &&
    (s.dictionary === undefined ||
      (Array.isArray(s.dictionary) &&
        s.dictionary.length <= 2500 &&
        s.dictionary.every(
          (word) => typeof word === "string" && word.length <= 256,
        ))) &&
    (s.target === undefined ||
      (typeof s.target === "number" &&
        s.target >= 4 &&
        s.target <= 9 &&
        Number.isInteger(s.target * 2))) &&
    (s.track === undefined ||
      ["Academic", "General Training"].includes(s.track)) &&
    (s.budget === undefined ||
      [15, 30, 45, 60, 90, 120, 180].includes(s.budget)) &&
    (s.focus === undefined ||
      (Number.isInteger(s.focus) && s.focus >= 0 && s.focus <= 3)) &&
    (s.placement == null ||
      (Array.isArray(s.placement.points) &&
        s.placement.points.length === 4 &&
        s.placement.points.every(
          (x) => Number.isInteger(x) && x >= 0 && x <= 5,
        ) &&
        typeof s.placement.date === "string")) &&
    (s.placementDraft == null ||
      (Number.isInteger(s.placementDraft.step) &&
        s.placementDraft.step >= 0 &&
        s.placementDraft.step <= 4 &&
        Array.isArray(s.placementDraft.answers) &&
        s.placementDraft.answers.length === 4 &&
        s.placementDraft.answers.every(Array.isArray) &&
        typeof s.placementDraft.writing === "string" &&
        s.placementDraft.goals &&
        typeof s.placementDraft.goals === "object")) &&
    (!("name" in s) || typeof s.name === "string")
  );
}
const reply = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
const error = (message, status) => reply({ error: message }, status);
const revision = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(24)), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
async function api(req, env, path) {
  const db = env.DB;
  const uid = req.headers.get("oai-authenticated-user-id");
  const email = uid && req.headers.get("oai-authenticated-user-email");
  const matchesOwner = !!(
    email &&
    env.BP_ADMIN_EMAIL &&
    email.toLowerCase() === env.BP_ADMIN_EMAIL.toLowerCase()
  );
  // Sites supplies authenticated identity. Only the configured owner may
  // bind the single permanent slot. Deleting progress never frees that slot.
  let admin = false;
  if (matchesOwner) {
    if (path === "/api/me" && req.method === "GET")
      await db
        .prepare(
          "INSERT OR IGNORE INTO site_owner(singleton,subject) VALUES(1,?)",
        )
        .bind(uid)
        .run();
    admin =
      (
        await db
          .prepare("SELECT subject FROM site_owner WHERE singleton=1")
          .first()
      )?.subject === uid;
  }
  const secure = path === "/api/admin" || path.startsWith("/api/editor");
  if (secure && !admin) return error("Administrator access required.", 403);
  const query = (sql, ...args) => db.prepare(sql).bind(uid, ...args);
  const read = () =>
    query(
      "SELECT state,revision,previous_revision FROM profiles WHERE owner=?",
    ).first();
  if (req.method === "GET" && path === "/api/library")
    return reply(
      (
        await db
          .prepare(
            admin
              ? "SELECT * FROM content ORDER BY id DESC"
              : "SELECT * FROM content WHERE status='Published' ORDER BY id DESC",
          )
          .all()
      ).results,
    );
  if (req.method === "GET" && path === "/api/me") {
    let profile,
      ai = false;
    if (email) {
      const [, settings] = await db.batch([
        query(
          "INSERT INTO directory(owner,email,seen) VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET email=excluded.email,seen=excluded.seen WHERE directory.seen<excluded.seen-3600000 OR directory.email<>excluded.email",
          email,
          Date.now(),
        ),
        query(
          "SELECT enabled FROM operator_config WHERE id=1 AND NOT EXISTS(SELECT 1 FROM directory WHERE owner=? AND restricted=1)",
        ),
      ]);
      ai = !!settings.results[0]?.enabled;
      profile = await read();
      if (!profile) {
        await query(
          "INSERT OR IGNORE INTO profiles(owner,state,revision) VALUES(?,?,?)",
          "null",
          revision(),
        ).run();
        profile = await read();
      }
    }
    return reply({
      email: email || undefined,
      state: profile ? JSON.parse(profile.state) : null,
      revision: profile?.revision,
      production: true,
      plan: "Free",
      googleOnly: true,
      googleUser: !!email,
      ai,
      provider: ai ? "Groq" : "Offline",
      admin,
      role: !email ? "guest" : admin ? "admin" : "learner",
      support: true,
      reviews: false,
      pay: false,
      serverTime: Date.now(),
    });
  }
  if (!email) return error("Please sign in.", 401);
  if (req.method === "GET" && (secure || path === "/api/support"))
    return operations(req, env, path, uid, email, admin);
  if (
    req.method !== "POST" ||
    req.headers.get("origin") !== new URL(req.url).origin ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return error("Request rejected.", 403);
  const max =
    path === "/api/voice" ? 5400000 : path === "/api/save" ? 1400000 : 180000;
  if (Number(req.headers.get("content-length")) > max)
    return error("Request too large.", 413);
  let size = 0,
    data = "";
  if (!req.body) return error("Invalid data.", 400);
  const decoder = new TextDecoder();
  for await (const chunk of req.body) {
    size += chunk.byteLength;
    if (size > max) return error("Request too large.", 413);
    data += decoder.decode(chunk, { stream: true });
  }
  data += decoder.decode();
  if (size > max)
    return error(
      "Export your progress and reduce saved work before syncing.",
      413,
    );
  let body;
  try {
    body = JSON.parse(data);
  } catch {
    return error("Invalid data.", 400);
  }
  if (!body) return error("Missing data.", 400);
  if (path === "/api/admin" && body.action === "testGroq")
    return aiRequest(
      "/api/selftest",
      {
        text: "Explain the difference between fewer and less in one sentence.",
      },
      env,
      uid,
      admin,
      req,
    );
  if (secure || path === "/api/support")
    return operations(req, env, path, uid, email, admin, body);
  if (["/api/ai", "/api/grade", "/api/voice"].includes(path))
    return aiRequest(path, body, env, uid, admin, req);
  if (path === "/api/save") {
    if (!validState(body)) return error("Invalid study profile.", 400);
    const expected = req.headers
      .get("if-match")
      ?.match(/^"([a-f0-9]{48})"$/)?.[1];
    if (!expected) return error("Reload before saving.", 428);
    const rev = revision();
    const result = await db
      .prepare(
        "UPDATE profiles SET previous_revision=revision,revision=?,state=? WHERE owner=? AND revision=?",
      )
      .bind(rev, data, uid, expected)
      .run();
    if (result.meta.changes) return reply({ revision: rev });
    const current = await read();
    if (current?.previous_revision === expected && current.state === data)
      return reply({ revision: current.revision });
    return error("Your progress changed in another tab or device.", 412);
  }
  if (path === "/api/remove") {
    if (body.confirmEmail !== email)
      return error("Enter your current email to confirm.", 400);
    await db.batch([
      query("DELETE FROM attempts WHERE owner=?"),
      query("DELETE FROM support WHERE owner=?"),
      query("DELETE FROM directory WHERE owner=?"),
      query("DELETE FROM profiles WHERE owner=?"),
    ]);
    return reply({});
  }
  if (path === "/api/attempt") {
    const { id, submit } = body;
    if (
      typeof id !== "string" ||
      !/^[0-3]-(?:quick-0|(?:full|exam)-(?:[0-9]|1[0-9]|20))$/.test(id)
    )
      return error("Invalid paper.", 400);
    if (submit) {
      await query("DELETE FROM attempts WHERE owner=? AND id=?", id).run();
      return reply({});
    }
    const now = Date.now(),
      secs = (
        id.includes("quick") ? [300, 300, 600, 180] : [1800, 3600, 3600, 840]
      )[+id[0]];
    const results = await db.batch([
      query(
        "INSERT OR IGNORE INTO attempts VALUES(?,?,?)",
        id,
        now + secs * 1000,
      ),
      query("SELECT deadline FROM attempts WHERE owner=? AND id=?", id),
    ]);
    return reply({ now, deadline: results[1].results[0].deadline });
  }
  return error("Unavailable in this pilot.", 404);
}
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path.startsWith("/api/")) {
      try {
        return await api(req, env, path);
      } catch {
        return error("Sync is temporarily unavailable. Please retry.", 503);
      }
    }
    if (!["GET", "HEAD"].includes(req.method))
      return new Response(null, { status: 405 });
    if (path === "/admin")
      return new Response(null, {
        status: 302,
        headers: {
          Location: "/app#Editor",
          "Cache-Control": "private, no-store",
        },
      });
    if (path === "/healthz") return reply({ status: "ok" });
    if (path === "/readyz") {
      try {
        await env.DB.prepare("SELECT revision FROM profiles LIMIT 1").first();
        return reply({ status: "ok" });
      } catch {
        return error("Database unavailable", 503);
      }
    }
    if (media.has(path)) {
      const headers = new Headers();
      const range = req.headers.get("range");
      if (range && /^bytes=\d*-\d*$/.test(range)) headers.set("Range", range);
      const r = await fetch(
        "https://raw.githubusercontent.com/shazil-and/BandPilot/ee3b8bdad47c34f92c34837fdc82ed5a2b816e95/public" +
          path,
        { method: req.method, headers, redirect: "error" },
      );
      if (!r.ok) return new Response(null, { status: r.status });
      const h = new Headers({
        "Content-Type": path.endsWith(".mp3")
          ? "audio/mpeg"
          : path.endsWith(".json")
            ? "application/json"
            : "text/plain",
        "Cache-Control": "public, max-age=86400",
        "Accept-Ranges": "bytes",
      });
      for (const k of ["Content-Range", "Content-Length"])
        if (r.headers.has(k) && !r.headers.has("content-encoding"))
          h.set(k, r.headers.get(k));
      return new Response(r.body, { status: r.status, headers: h });
    }
    const file = files[path];
    if (!file) return new Response("Page unavailable", { status: 404 });
    const [mime, body] = file;
    return new Response(
      req.method === "HEAD"
        ? null
        : mime === "font/woff2"
          ? Uint8Array.from(atob(body), (c) => c.charCodeAt(0))
          : body,
      {
        headers: {
          "Content-Type": mime,
          "Cache-Control": path.startsWith("/assets/")
            ? "public,max-age=31536000,immutable"
            : "no-cache",
          "X-Robots-Tag": "noindex",
          "Content-Security-Policy":
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "strict-origin-when-cross-origin",
          "Permissions-Policy": "microphone=(self), camera=(), geolocation=()",
        },
      },
    );
  },
};
