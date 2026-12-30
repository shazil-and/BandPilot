import React, { useEffect, useState } from "react";
import { ArrowRight, Download, Star } from "lucide-react";
import { skills } from "./content";
export function Recover({ api, code }) {
  const [message, set] = useState(""),
    [sent, done] = useState(false),
    [sending, setSending] = useState(false);
  return (
    <section className="card pad">
      <h2>{code ? "Reset password" : "Get a recovery link"}</h2>
      {!sent && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (sending) return;
            setSending(true);
            let f = Object.fromEntries(new FormData(e.target));
            try {
              await api(code ? "reset" : "recover", { ...f, code });
              if (code) {
                history.replaceState(null, "", "/app#Sign-in/reset");
                location.reload();
                return;
              }
              done(true);
              set(
                "If you use a BandPilot password, check your inbox for a link valid for 15 minutes. If you joined with Google, use Sign in with Google.",
              );
            } catch (e) {
              set(e.message);
            } finally {
              setSending(false);
            }
          }}
        >
          {code ? (
            <label>
              New password
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                minLength="8"
                maxLength="512"
                required
              />
            </label>
          ) : (
            <label>
              Email
              <input name="email" type="email" required />
            </label>
          )}
          <button className="primary" disabled={sending}>
            {sending ? "Please wait…" : code ? "Reset password" : "Send link"}
          </button>
        </form>
      )}
      <p role="status">{message}</p>
    </section>
  );
}
function SessionControls({ api }) {
  const [others, count] = useState(null),
    [pending, busy] = useState(false),
    [message, set] = useState("");
  async function check(revoke = false) {
    if (pending) return;
    busy(true);
    set("");
    try {
      const result = await api(
        "sessions",
        revoke ? { action: "revokeOthers" } : undefined,
      );
      count(result.others);
      if (revoke) set("Other sessions ended. You’re still signed in here.");
    } catch (error) {
      count(null);
      set(error.message);
    } finally {
      busy(false);
    }
  }
  return (
    <details
      onToggle={(e) => {
        if (e.currentTarget.open) check();
      }}
    >
      <summary>Signed-in sessions</summary>
      <p role="status">
        {pending
          ? "Checking sessions…"
          : message ||
            (others === null
              ? ""
              : others === 0
                ? "Only this session is active."
                : others === 1
                  ? "One other session is active."
                  : others + " other sessions are active.")}
      </p>
      {others > 0 && (
        <button
          disabled={pending}
          className="secondary"
          onClick={() => {
            if (
              confirm(
                "Sign out every other session? Unsynced work on those devices may be lost.",
              )
            )
              check(true);
          }}
        >
          Sign out other sessions
        </button>
      )}
      {!pending && others === null && (
        <button className="link" onClick={() => check()}>
          Retry
        </button>
      )}
    </details>
  );
}
export function Privacy({ api, d, user, pending, notify }) {
  return (
    <section className="card pad bottom">
      <h2>Data and privacy</h2>
      <p>
        <a href="/privacy">Privacy</a> · <a href="/terms">Study terms</a>
      </p>
      {user.email && <SessionControls api={api} />}
      <div className="wrap">
        <button
          className="secondary"
          onClick={() => {
            let a = document.createElement("a");
            a.href = URL.createObjectURL(
              new Blob([JSON.stringify(d, null, 2)], {
                type: "application/json",
              }),
            );
            a.download = "bandpilot-progress.json";
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 3000);
          }}
        >
          <Download />
          Export my progress
        </button>
        {user.plan !== "Free" && (
          <button
            className="secondary"
            onClick={async () => {
              try {
                location.assign((await api("portal", {})).url);
              } catch (e) {
                notify(e.message);
              }
            }}
          >
            Manage subscription
          </button>
        )}
      </div>
      {user.email && (
        <details>
          <summary>Delete my account</summary>
          <p>
            This permanently removes your account and study records from
            BandPilot. Export your progress first.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const password =
                e.target.elements.namedItem("confirmation").value;
              if (!confirm("Permanently delete your BandPilot account?"))
                return;
              try {
                await pending.current;
                await api(
                  "remove",
                  user.googleUser ? { confirmEmail: password } : { password },
                );
                try {
                  localStorage.removeItem("bandpilot.recent.v1." + user.email);
                } catch {}
                location.replace("/");
              } catch (e) {
                notify(e.message);
              }
            }}
          >
            <label>
              {user.googleUser
                ? "Sign out and sign back in with Google, then enter your email here within five minutes."
                : "Confirm password"}
              <input
                name="confirmation"
                required
                type={user.googleUser ? "email" : "password"}
                autoComplete="off"
              />
            </label>
            <button className="secondary">Delete permanently</button>
          </form>
        </details>
      )}
    </section>
  );
}
export function Ranking({ api, notify }) {
  const [data, set] = useState({ list: [] });
  const refresh = () =>
    api("ranking")
      .then(set)
      .catch((e) => notify(e.message));
  useEffect(() => {
    refresh();
  }, []);
  return (
    <section className="card pad bottom">
      <h2>Lesson leaderboard</h2>
      <p>
        10 points per completed lesson. Only your nickname and points are
        shared.
      </p>
      <form
        className="wrap"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await api("ranking", {
              alias: data.alias ? "" : e.target.elements.nickname.value,
            });
            refresh();
          } catch (e) {
            notify(e.message);
          }
        }}
      >
        {!data.alias && (
          <input
            name="nickname"
            maxLength={20}
            placeholder="Choose a nickname"
            required
          />
        )}
        <button className="secondary">
          {data.alias ? "Leave as " + data.alias : "Join leaderboard"}
        </button>
      </form>
      {data.list.map((v, i) => (
        <div className="item" key={v.alias}>
          <Star />
          <b>
            {i + 1}. {v.alias}
          </b>
          {v.points} pts
        </div>
      ))}
    </section>
  );
}
export function Reviews({ api, user, notify }) {
  const [filter, filterBy] = useState("All"),
    [list, set] = useState([]),
    [stats, load] = useState(null);
  const refresh = () => {
    api("reviews")
      .then(set)
      .catch((e) => notify(e.message));
    if (user.admin)
      api("metrics")
        .then(load)
        .catch((e) => notify(e.message));
  };
  useEffect(() => {
    refresh();
  }, []);
  async function send(e, id) {
    e.preventDefault();
    let form = e.target;
    try {
      await api("reviews", { id, ...Object.fromEntries(new FormData(form)) });
      form.reset();
      refresh();
      notify("Saved");
    } catch (e) {
      notify(e.message);
    }
  }
  return (
    <section className="card pad bottom">
      {stats && (
        <>
          <h2>Platform activity</h2>
          <p>
            {stats.students} accounts · {stats.paid} paid · {stats.pending} open
            reviews
          </p>
          {stats.aiHealth?.requests > 0 && (
            <p>
              Last {stats.aiHealth.requests} AI requests since restart ·{" "}
              {stats.aiHealth.failed} failed · 95% completed within{" "}
              {(stats.aiHealth.p95 / 1000).toFixed(2)} s
            </p>
          )}
          <p>{stats.usage.map((x) => x.feature + " " + x.n).join(" · ")}</p>
        </>
      )}
      <div className="row">
        <h2>Teacher reviews</h2>
        <button className="link" onClick={refresh}>
          Refresh queue
        </button>
      </div>
      {user.admin && (
        <div className="reviewFilters">
          {["All", "Waiting", "Unscored", "Reviewed"].map((f) => (
            <button
              key={f}
              className={filter === f ? "primary" : "secondary"}
              onClick={() => filterBy(f)}
            >
              {f}
            </button>
          ))}
        </div>
      )}
      {!list.length && <p>No review requests yet.</p>}
      {!user.admin && (!user.pay || user.plan === "Premium") && (
        <form onSubmit={(e) => send(e)}>
          <p>
            Share a prompt and your work with the site’s reviewer. Up to two
            requests per month.
          </p>
          <textarea
            name="question"
            required
            maxLength={10000}
            placeholder="Question and response"
          />
          <button className="primary">Request review</button>
        </form>
      )}
      {list
        .filter(
          (x) =>
            filter === "All" ||
            (filter === "Waiting" && !x.reply) ||
            (filter === "Unscored" && !x.reply && !x.estimate) ||
            (filter === "Reviewed" && x.reply),
        )
        .map((x) => (
          <details key={x.id}>
            <summary>
              {x.created} · {skills[x.skill] || "General"} ·{" "}
              {x.reply ? "Reviewed" : "Waiting"} · {x.question.slice(0, 36)}
            </summary>
            <p>{x.question}</p>
            {x.estimate && <p>Submitted estimate · {x.estimate}</p>}
            {x.reply && (
              <div className="note">
                {x.rating && (
                  <b>
                    Reviewer estimate · {x.rating}
                    {x.estimate
                      ? " · Difference " + (x.rating - x.estimate).toFixed(1)
                      : ""}
                    <br />
                  </b>
                )}
                {x.reply}
              </div>
            )}
            {user.admin && !x.reply && (
              <form onSubmit={(e) => send(e, x.id)}>
                <label>
                  Reviewer band
                  <select name="rating">
                    <option value="">Feedback only</option>
                    {Array.from({ length: 17 }, (_, i) => (
                      <option key={i}>{1 + i / 2}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Evidence and next steps
                  <textarea name="reply" required maxLength={6000} />
                </label>
                <button className="secondary">Send feedback</button>
              </form>
            )}
          </details>
        ))}
    </section>
  );
}
export function Trends({ d, go }) {
  const entries = d.log.filter((x) => x.stats);
  if (!entries.length) return null;
  const recent = skills.map((name, i) =>
    entries
      .filter((x) => x.stats.skill === i && x.stats.score > 0)
      .slice(0, 6)
      .reverse(),
  );
  const last = entries.find((x) => x.stats.parts?.length);
  const weak = last?.stats.parts
    ?.slice()
    .sort((a, b) => a.correct / a.count - b.correct / b.count)[0];
  return (
    <section className="card pad bottom">
      <h2>Practice trends</h2>
      {recent.map((xs, i) =>
        xs.length ? (
          <div className="item" key={i}>
            <b>{skills[i]}</b>
            {xs.map((x, j) => (
              <span key={j} title={x.date}>
                {x.stats.score.toFixed(1)}
              </span>
            ))}
          </div>
        ) : null,
      )}
      {last && (
        <>
          <p>
            {last.date} · {last.stats.track} · {skills[last.stats.skill]}
          </p>
          {last.stats.parts.map((x) => (
            <div className="item" key={x.title}>
              <b>{x.title}</b>
              <span>
                {x.correct} / {x.count}
              </span>
            </div>
          ))}
          <p>Next focus · {weak.title}</p>
          <button
            className="link"
            onClick={() => go("Skill/" + last.stats.skill)}
          >
            Review {skills[last.stats.skill]} <ArrowRight />
          </button>
        </>
      )}
      <p>
        Readiness ·{" "}
        {recent.every((xs) => xs.length >= 3)
          ? "Compare your last three attempts with your target. Repeat papers can inflate scores."
          : "Collect three assessed attempts in each skill to compare consistency."}
      </p>
    </section>
  );
}

export function download(body, type, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function CalendarExport({ d, day, week }) {
  const count = week.filter((row) => row.length).length;
  if (!count) return null;
  function exportPlan() {
    const list = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//BandPilot//Study//EN",
    ];
    for (let n = 0; n < 7; n++) {
      const date = day(n).replaceAll("-", ""),
        schedule = week[n];
      if (!schedule.length) continue;
      list.push(
        "BEGIN:VEVENT",
        "UID:" + date + "-study@bandpilot.local",
        "DTSTAMP:" +
          new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
          "Z",
        "DTSTART:" + date + "T180000",
        "DURATION:PT" + schedule.reduce((sum, x) => sum + x[1], 0) + "M",
        "SUMMARY:BandPilot - " +
          schedule.map((x) => x[0].replaceAll(",", "\\,")).join(" / "),
        "END:VEVENT",
      );
    }
    download(
      [...list, "END:VCALENDAR", ""].join("\r\n"),
      "text/calendar",
      "BandPilot-week.ics",
    );
  }
  return (
    <button className="link bottom" onClick={exportPlan}>
      <Download />
      {count} daily study reminder{count === 1 ? "" : "s"} · 6 pm
    </button>
  );
}
export function DrillBuilder({ api, notify, L }) {
  const [rows, set] = useState([{ q: "", a: "", why: "" }]);
  const change = (k, f, v) =>
    set(rows.map((x, j) => (j === k ? { ...x, [f]: v } : x)));
  return (
    <details className="card pad bottom">
      <summary>Build a practice test</summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.target;
          try {
            await api("editor", {
              title: form.elements.title.value,
              body:
                "@quiz " +
                JSON.stringify({
                  intro: form.elements.intro.value,
                  minutes: +form.elements.minutes.value,
                  rows,
                }),
            });
            L(await api("library"));
            set([{ q: "", a: "", why: "" }]);
            form.reset();
            notify("Practice test saved as draft");
          } catch (e) {
            notify(e.message);
          }
        }}
      >
        <label>
          Test name
          <input required name="title" />
        </label>
        <label>
          Reading text or instructions
          <textarea name="intro" required />
        </label>
        <label>
          Minutes
          <input
            type="number"
            min="1"
            max="180"
            defaultValue="15"
            required
            name="minutes"
          />
        </label>
        {rows.map((x, k) => (
          <fieldset key={k}>
            <legend>Question {k + 1}</legend>
            {["q", "a", "why"].map((f, j) => (
              <input
                key={f}
                placeholder={
                  ["Question", "Correct answer", "Why it is correct"][j]
                }
                value={x[f]}
                required
                onChange={(e) => change(k, f, e.target.value)}
              />
            ))}
          </fieldset>
        ))}
        <div className="wrap">
          <button
            type="button"
            className="secondary"
            onClick={() => set([...rows, { q: "", a: "", why: "" }])}
          >
            Add question
          </button>
          <button className="primary">Save test draft</button>
        </div>
      </form>
    </details>
  );
}
export function Drill({ body, finish, title }) {
  const [end, E] = useState(0),
    [now, N] = useState(Date.now()),
    [answers, A] = useState({}),
    [result, R] = useState(null);
  const quiz = React.useMemo(() => {
    try {
      return JSON.parse(body.slice(6));
    } catch {
      return null;
    }
  }, [body]);
  useEffect(() => {
    if (!end || result !== null) return;
    const timer = setInterval(() => N(Date.now()), 500);
    return () => clearInterval(timer);
  }, [end, result]);
  useEffect(() => {
    if (end && now >= end && result === null) submit();
  }, [end, now, result]);
  if (!body.startsWith("@quiz ") || !Array.isArray(quiz?.rows))
    return <p>{body}</p>;
  function submit() {
    const n = quiz.rows.filter(
      (x, k) =>
        String(answers[k] || "")
          .trim()
          .toLowerCase() === x.a.trim().toLowerCase(),
    ).length;
    R(n);
    if (finish)
      finish(
        title + " · " + n + "/" + quiz.rows.length,
        Math.max(1, quiz.minutes - Math.floor((end - now) / 60000)),
      );
  }
  if (!end)
    return (
      <button
        className="secondary"
        onClick={() => {
          N(Date.now());
          E(Date.now() + quiz.minutes * 60000);
        }}
      >
        Start · {quiz.rows.length} questions · {quiz.minutes} min
      </button>
    );
  return (
    <>
      <p>{quiz.intro}</p>
      <h3>
        {result === null
          ? Math.max(0, Math.ceil((end - now) / 1000)) + " seconds left"
          : result + " / " + quiz.rows.length + " correct"}
      </h3>
      {quiz.rows.map((x, k) => (
        <label key={k}>
          {x.q}
          <input
            disabled={result !== null}
            value={answers[k] || ""}
            onChange={(e) => A({ ...answers, [k]: e.target.value })}
          />
          {result !== null && (
            <p>
              {x.a} · {x.why}
            </p>
          )}
        </label>
      ))}
      {result === null ? (
        <button className="primary" onClick={submit}>
          Submit test
        </button>
      ) : (
        <button
          className="secondary"
          onClick={() => {
            E(0);
            R(null);
            A({});
          }}
        >
          Try again
        </button>
      )}
    </>
  );
}
