export function manage({ app, db, run, one, info }) {
  db.exec(
    "CREATE INDEX IF NOT EXISTS session_owner_expiry ON sessions(email,expires)",
  );
  const authorize = (req, res, next) =>
    info(req.user).admin
      ? next()
      : res.status(403).json({ error: "Administrator access required." });
  const prepare = (req, res, next) => {
    const { filter = "All", search = "", page = "1" } = req.query;
    if (
      !["All", "Active", "Suspended", "Signed in"].includes(filter) ||
      typeof search !== "string" ||
      search.length > 254 ||
      typeof page !== "string" ||
      !/^([1-9][0-9]{0,6})$/.test(page)
    )
      return res.status(400).json({ error: "Choose a valid filter and page." });
    res.locals.filters = {
      filter,
      search: search.toLowerCase().trim(),
      page: Number(page),
    };
    next();
  };
  const list = (req, res) => {
    const { filter, search, page } = res.locals.filters,
      now = Date.now(),
      size = 12;
    const summary = one(
      `SELECT (SELECT count(*) FROM users) AS total,
   (SELECT count(*) FROM blocked) AS blocked,
   (SELECT count(DISTINCT email) FROM sessions WHERE expires>?) AS online,
   (SELECT count(*) FROM support WHERE answered IS NULL) AS messages,
   (SELECT count(*) FROM reviews WHERE reply IS NULL) AS reviews,
   (SELECT count(*) FROM content WHERE status='Draft') AS drafts`,
      now,
    );
    const condition = {
      All: "1",
      Active: "b.email IS NULL",
      Suspended: "b.email IS NOT NULL",
      "Signed in":
        "EXISTS(SELECT 1 FROM sessions s WHERE s.email=u.email AND expires>?)",
    }[filter];
    const from =
      " FROM users u LEFT JOIN blocked b USING(email) WHERE instr(u.email,?)>0 AND " +
      condition;
    const args = filter === "Signed in" ? [search, now] : [search];
    const count = one("SELECT count(*) AS n" + from, ...args).n,
      pages = Math.max(1, Math.ceil(count / size)),
      current = Math.min(page, pages);
    const accounts = db
      .prepare(
        "SELECT u.email,plan,b.email IS NOT NULL AS blocked,(SELECT count(*) FROM sessions s WHERE s.email=u.email AND expires>?) sessions" +
          from +
          " ORDER BY u.email LIMIT ? OFFSET ?",
      )
      .all(now, ...args, size, (current - 1) * size);
    res.json({
      summary,
      metrics: app.locals.metrics(),
      accounts,
      count,
      pages,
      current,
      events: db
        .prepare(
          "SELECT id,actor,email,action,at FROM admin_events ORDER BY id DESC LIMIT 30",
        )
        .all(),
    });
  };
  app.get("/api/admin", authorize, prepare, list);
  app.post("/api/admin", authorize, prepare, (req, res) => {
    const { action, email } = req.body;
    if (
      !["Suspend", "Restore", "Sign out"].includes(action) ||
      typeof email !== "string" ||
      email === req.user.email ||
      !one("SELECT 1 FROM users WHERE email=?", email)
    )
      return res.status(400).json({ error: "Invalid account or action." });
    const blocked = !!one("SELECT 1 FROM blocked WHERE email=?", email);
    if ((action === "Suspend" && blocked) || (action === "Restore" && !blocked))
      return res
        .status(409)
        .json({ error: "Account status changed. Refresh the account list." });
    db.exec("BEGIN IMMEDIATE");
    try {
      if (action === "Suspend") run("INSERT INTO blocked VALUES(?)", email);
      if (action === "Restore") run("DELETE FROM blocked WHERE email=?", email);
      else run("DELETE FROM sessions WHERE email=?", email);
      run(
        "INSERT INTO admin_events(actor,email,action,at) VALUES(?,?,?,?)",
        req.user.email,
        email,
        action,
        Date.now(),
      );
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
    list(req, res);
  });
}
