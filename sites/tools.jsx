import React, { useState, useRef, useEffect } from "react";
import {
  CircleCheck,
  BellRing,
  X,
  Users,
  MonitorCheck,
  NotebookPen,
  ClipboardCheck,
  Mail,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  BookMarked,
  ArrowRight,
  ArrowUpRight,
  Check,
  Star,
  Flame,
  Bell,
  ShieldCheck,
  Headphones,
  Pause,
} from "lucide-react";
export function HeaderTools({ day, d, nDone, plans, save, go, streak }) {
  const [open, set] = useState(""),
    el = useRef(),
    last = useRef();
  useEffect(() => {
    const close = (e) => {
      if (!el.current?.contains(e.target)) set("");
    };
    const key = (e) => {
      if (e.key === "Escape" && open) {
        set("");
        last.current?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const toggle = (name) => (e) => {
    last.current = e.currentTarget;
    set(open === name ? "" : name);
  };
  const news = open === "Notifications";
  function focusPanel(e) {
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    last.current = e.currentTarget;
    set(
      e.currentTarget.classList.contains("streak")
        ? "Study streak"
        : "Notifications",
    );
    requestAnimationFrame(() => {
      const controls = el.current?.querySelectorAll(".drop button");
      controls?.[e.key === "ArrowDown" ? 0 : controls.length - 1]?.focus();
    });
  }
  return (
    <div ref={el} className="toolsMenu">
      <button
        className="streak"
        data-tip="Study streak"
        aria-label={streak + " day streak"}
        aria-expanded={open === "Study streak"}
        aria-controls={open === "Study streak" ? "activityPopup" : undefined}
        onKeyDown={focusPanel}
        onClick={toggle("Study streak")}
      >
        <Flame fill="#ff652f" stroke="#ff5623" />
        {streak} <span>day streak</span>
      </button>
      <button
        className={"bell " + (d.seen === day() ? "read" : "")}
        data-tip="Notifications"
        aria-label="Notifications"
        aria-expanded={news}
        aria-controls={news ? "activityPopup" : undefined}
        onKeyDown={focusPanel}
        onClick={toggle("Notifications")}
      >
        <Bell />
      </button>
      {open && (
        <section
          className={"drop " + (news ? "noticeDrop" : "flameDrop")}
          id="activityPopup"
          aria-label={open}
          onKeyDown={(e) => {
            if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
            e.preventDefault();
            const buttons = [...e.currentTarget.querySelectorAll("button")];
            buttons[
              (buttons.indexOf(e.target) +
                (e.key === "ArrowDown" ? 1 : -1) +
                buttons.length) %
                buttons.length
            ].focus();
          }}
        >
          <div className="row">
            <h2>
              {news ? <BellRing /> : <Flame />}
              {open}
            </h2>
            <button
              aria-label={"Close " + open}
              onClick={() => {
                set("");
                last.current?.focus();
              }}
            >
              <X />
            </button>
          </div>
          <div className="noticeStatus">
            {news && <small>{d.seen === day() ? "All read" : "Today"}</small>}
            {news && d.seen !== day() && (
              <button
                className="link"
                onClick={() => {
                  save({ seen: day() });
                  el.current.querySelector(".alertRow")?.focus();
                }}
              >
                <CircleCheck /> Mark all as read
              </button>
            )}
          </div>
          {news ? (
            [
              [
                CalendarDays,
                "Today’s plan",
                nDone + " of " + plans.length + " complete",
                "Study plan",
              ],
              [Star, "Daily challenge", "Practise a skill", "Practice"],
              [
                BookMarked,
                "Mistake book",
                d.mistakes.length
                  ? d.mistakes.length + " to review"
                  : "You’re all caught up",
                "Mistake book",
              ],
            ].map(([I, label, detail, page]) => (
              <button
                key={page}
                className="alertRow"
                onClick={() => {
                  set("");
                  go(page);
                }}
              >
                <I />
                <div>
                  <b>{label}</b>
                  <small>{detail}</small>
                </div>
                <ChevronRight />
              </button>
            ))
          ) : (
            <>
              <div className="burn">
                <Flame fill="#ff6428" />
                <div>
                  <strong>
                    {streak} {streak === 1 ? "day" : "days"}
                  </strong>
                  <small>
                    {Array.from(
                      { length: 7 },
                      (_, i) => d.days[day(-i)] || 0,
                    ).reduce((a, b) => a + b, 0)}{" "}
                    min in the last 7 days
                  </small>
                </div>
              </div>
              <div className="streakDays">
                {Array.from({ length: 7 }, (_, i) => {
                  let date = day(i - 6),
                    min = d.days[date];
                  return (
                    <div key={date} title={date + " · " + (min || 0) + " min"}>
                      {new Date(date + "T12:00").toLocaleDateString("en", {
                        weekday: "short",
                      })}
                      <b
                        className={
                          (min ? "doneDay" : "") + (i === 6 ? " todayMark" : "")
                        }
                      >
                        {min ? <Check /> : +date.slice(-2)}
                      </b>
                    </div>
                  );
                })}
              </div>
              <div className="goalMeter">
                <div className="row">
                  <b>Today’s goal</b>
                  <small>
                    {d.days[day()] || 0} / {d.budget} min
                  </small>
                </div>
                <progress
                  aria-label="Today’s study minutes"
                  max={d.budget}
                  value={Math.min(d.days[day()] || 0, d.budget)}
                />
              </div>
              <p>
                {d.days[day()]
                  ? d.days[day()] >= d.budget
                    ? "Daily goal reached. See you tomorrow!"
                    : "Streak secured. " +
                      (d.budget - d.days[day()]) +
                      " min to your goal."
                  : streak
                    ? "Finish a task today to keep your streak."
                    : "Complete a study activity to start your streak."}
              </p>
            </>
          )}
          <button
            className="link"
            onClick={() => {
              set("");
              go(news ? "Notifications" : "Achievements");
            }}
          >
            View all <ArrowRight />
          </button>
        </section>
      )}
    </div>
  );
}
export function PaperSelect({ selected, d, save, skills, overall, start }) {
  const paper = sets[selected],
    scores = d.paperScores?.["full:" + d.track + ":" + selected] || [];
  const trackSets = sets.filter((x) => x?.track === d.track);
  const choose = (id) =>
    save({ paperByTrack: { ...d.paperByTrack, [d.track]: id } });
  const position = trackSets.indexOf(paper);
  return (
    <div className="paperSelect">
      <div className="paperBrowse">
        {" "}
        <div className="row">
          <h3>Choose a paper</h3>
          <small>
            {sets[selected]
              ? ((selected - 1) % 10) + 1 + " of 10"
              : "Extra practice"}
          </small>
        </div>
        <select
          aria-label="Mock paper"
          value={selected}
          onChange={(e) => choose(+e.target.value)}
        >
          {trackSets.map((x) => (
            <option value={x.id} key={x.id}>
              {x.label}
            </option>
          ))}
          <option value={0}>Starter paper</option>
        </select>
        <button
          aria-label="Previous paper"
          data-tip="Previous paper"
          disabled={position <= 0}
          onClick={() => choose(trackSets[position - 1].id)}
        >
          <ChevronLeft />
        </button>
        <button
          aria-label="Next paper"
          data-tip="Next paper"
          disabled={position === 9}
          onClick={() => choose(trackSets[position + 1].id)}
        >
          <ChevronRight />
        </button>
      </div>
      <p aria-live="polite">
        {paper ? (
          <>
            <b>First recording</b> · {paper.listening[0].title}
            <br />
            <b>Passages</b> · {paper.reading.map((x) => x.title).join(" · ")}
          </>
        ) : (
          "Original practice set"
        )}
      </p>
      {!!scores.length && (
        <div className="note">
          <b>
            Latest attempt · Overall {overall(scores)}
            {d.paperSelf?.["full:" + d.track + ":" + selected]
              ? " · Includes self-ratings"
              : ""}
          </b>
          <p>
            {skills
              .map((s, i) => s + " " + (scores[i]?.toFixed(1) || "—"))
              .join(" · ")}
          </p>
          {scores.length < 4 && (
            <button
              className="link"
              onClick={() => start(scores.length, "full")}
            >
              Continue to {skills[scores.length]} <ArrowRight />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
import sets from "./bank/generated/catalog.json";
const pdf =
  "https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-";
const sample =
  "https://ielts.org/take-a-test/preparation-resources/sample-test-questions/";
export function Credit({ section }) {
  return section?.source ? (
    <small className="credit">
      <a href={section.url} target="_blank" rel="noreferrer">
        {section.source}
      </a>{" "}
      {section.url.includes("github.com/openstax/") && (
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noreferrer"
        >
          CC BY 4.0
        </a>
      )}
    </small>
  ) : null;
}
export function Resources({ go }) {
  return (
    <>
      <button className="link" onClick={() => go("Mock tests")}>
        ← Mock tests
      </button>
      <h1>Exam resources</h1>
      <button className="link bottom" onClick={() => go("Study library")}>
        Browse free books and PDFs →
      </button>
      {[
        [
          "1. Check the format",
          "Try an official sample before your first timed paper. Check the word limit for each question and leave time to check spelling.",
          [
            ["Academic sample questions", sample + "academic-test"],
            [
              "General Training sample questions",
              sample + "general-training-test",
            ],
          ],
        ],
        [
          "2. Review your band",
          "For Writing, underline your position, then check that each paragraph supports it with a specific example. For Speaking, record a two-minute answer and listen for pauses that interrupt meaning. Compare your work with the Band 7 and 8 rows in each guide.",
          [
            ["Writing criteria · PDF", pdf + "writing-band-descriptors.pdf"],
            ["Speaking criteria · PDF", pdf + "speaking-band-descriptors.pdf"],
            [
              "How scores are calculated",
              "https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail",
            ],
          ],
        ],
        [
          "3. Practise with published material",
          "Use a fresh practice paper to check your progress. For each mistake, note the clue you missed and try the question again two days later.",
          [
            [
              "Cambridge preparation resources",
              "https://www.cambridgeenglish.org/exams-and-tests/ielts/preparation/",
            ],
            [
              "British Council · Free practice tests",
              "https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests",
            ],
            [
              "British Council · Free English practice",
              "https://learnenglish.britishcouncil.org/free-resources",
            ],
          ],
        ],
      ].map(([title, tip, links]) => (
        <section key={title} className="card pad bottom">
          <h2>{title}</h2>
          <p>{tip}</p>
          {links.map(([label, url]) => (
            <a
              className="item credit"
              key={url}
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              {label}
              <ArrowUpRight />
            </a>
          ))}
        </section>
      ))}
    </>
  );
}
export function AdminPanel({ user, api, notify, activate, visible }) {
  const [data, set] = useState(),
    [query, search] = useState(""),
    [filter, choose] = useState("All"),
    [page, move] = useState(1),
    [busy, loading] = useState(false),
    [error, fail] = useState("");
  const request = useRef(0);
  async function update(email, action) {
    if (
      email &&
      !confirm(
        action +
          " for " +
          email +
          "?" +
          (action === "Suspend" ? " This ends all their sessions." : ""),
      )
    )
      return;
    const id = ++request.current;
    loading(true);
    fail("");
    try {
      const next = await api(
        "admin?" + new URLSearchParams({ filter, search: query, page }),
        email ? { email, action } : undefined,
      );
      if (id === request.current) {
        set(next);
        if (email) notify("Updated " + email);
      }
    } catch (e) {
      if (id === request.current) fail(e.message);
    } finally {
      if (id === request.current) loading(false);
    }
  }
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => update(), query ? 220 : 0);
    return () => {
      clearTimeout(timer);
      request.current++;
    };
  }, [visible, query, filter, page]);
  const totals = data?.summary;
  return (
    <div className="staffHub">
      <div className="adminStats">
        {[
          [Users, "Learners & staff", "total", 0],
          [MonitorCheck, "Signed in", "online", 0],
          [NotebookPen, "Drafts", "drafts", 1],
          [ClipboardCheck, "To review", "reviews", 2],
          [Mail, "Open messages", "messages", 3],
        ].map(([I, text, key, tab]) => (
          <button
            className="card"
            key={text}
            onClick={() => {
              if (tab) activate(tab);
              else {
                search("");
                move(1);
                choose(key === "online" ? "Signed in" : "All");
              }
            }}
          >
            <I />
            <strong>{totals?.[key] ?? "…"}</strong>
            <span>{text}</span>
          </button>
        ))}
      </div>
      <div className="staffGrid">
        <section className="card pad" aria-busy={busy}>
          <div className="row">
            <h2>Accounts · {data?.count ?? "…"}</h2>
            <button className="link" disabled={busy} onClick={() => update()}>
              <RefreshCw /> Refresh
            </button>
          </div>
          <div className="staffFilters">
            <input
              type="search"
              value={query}
              maxLength={254}
              onChange={(e) => {
                move(1);
                search(e.target.value);
              }}
              aria-label="Search accounts"
              placeholder="Search by email"
            />
            <select
              value={filter}
              aria-label="Account status"
              onChange={(e) => {
                move(1);
                choose(e.target.value);
              }}
            >
              {["All", "Active", "Suspended", "Signed in"].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>
          {error && <p role="alert">{error}</p>}
          {data?.accounts.map(({ email, blocked, sessions, plan }) => (
            <div className="accountRow" key={email}>
              <div>
                <b>
                  {email.split("@")[0]}
                  <wbr />@{email.split("@")[1]}
                </b>
                <p>
                  {plan} ·{" "}
                  {blocked
                    ? "Suspended"
                    : sessions +
                      " active session" +
                      (sessions === 1 ? "" : "s")}
                  {email === user.email ? " · You" : ""}
                </p>
              </div>
              {email !== user.email && (
                <div className="wrap">
                  {!!sessions && (
                    <button
                      className="secondary"
                      disabled={busy}
                      onClick={() => update(email, "Sign out")}
                    >
                      Sign out
                    </button>
                  )}
                  <button
                    className="secondary"
                    disabled={busy}
                    onClick={() =>
                      update(email, blocked ? "Restore" : "Suspend")
                    }
                  >
                    {blocked ? "Restore" : "Suspend"}
                  </button>
                </div>
              )}
            </div>
          ))}
          {!busy && data?.count === 0 && <p>No matching accounts.</p>}
          {data?.pages > 1 && (
            <div className="row">
              <button
                className="secondary"
                disabled={busy || data.current <= 1}
                onClick={() => move(data.current - 1)}
              >
                Back
              </button>
              <small>
                {data.current} / {data.pages}
              </small>
              <button
                className="secondary"
                disabled={busy || data.current === data.pages}
                onClick={() => move(data.current + 1)}
              >
                Next
              </button>
            </div>
          )}
        </section>
        <div>
          <section className="card pad ops">
            <h2>
              <ShieldCheck /> Platform status
            </h2>
            {[
              ["Staff MFA", user.staffMfa],
              ["Email verification", user.verifyEmail],
              ["Recovery mail", user.mail],
              ["Google sign-in", user.google],
              ["Billing", user.pay],
              ["AI", user.ai, user.provider],
            ].map(([name, on, text]) => (
              <div className="row" key={name}>
                <span>{name}</span>
                <b className={on ? "enabled" : ""}>
                  {text || (on ? "On" : "Off")}
                </b>
              </div>
            ))}
            {data?.metrics && (
              <>
                <div className="row">
                  <span>Server</span>
                  <b className={data.metrics.ready ? "enabled" : ""}>
                    {data.metrics.ready ? "Ready" : "Check server"}
                  </b>
                </div>
                <p>
                  Since restart · {data.metrics.requests} API requests ·{" "}
                  {data.metrics.failures} server errors · {data.metrics.average}{" "}
                  ms average
                </p>
              </>
            )}
          </section>
          <details className="card pad staffAudit">
            <summary>Recent admin actions</summary>
            {!data?.events.length && <p>No recorded changes.</p>}
            {data?.events.map((e) => (
              <article key={e.id}>
                <strong>
                  {e.action} · {e.email}
                </strong>
                <small>
                  {new Date(e.at).toLocaleString()} · {e.actor}
                </small>
              </article>
            ))}
          </details>
        </div>
      </div>
    </div>
  );
}
export function AnswerReview({ questions, ans, correctAnswer, data }) {
  const player = useRef(null),
    [active, setActive] = useState(null),
    [error, setError] = useState("");
  function stop() {
    const a = player.current;
    player.current = null;
    a?.pause();
    setActive(null);
  }
  useEffect(
    () => () => {
      player.current?.pause();
      player.current = null;
    },
    [],
  );
  function listen(q) {
    stop();
    setError("");
    if (active === q.key) return;
    const a = new Audio(data[q.part].src);
    player.current = a;
    setActive(q.key);
    const fail = () => {
      if (player.current === a) {
        stop();
        setError("Clip unavailable. Try the full recording below.");
      }
    };
    a.onloadedmetadata = () => {
      if (player.current !== a) return;
      a.currentTime = q.start;
      a.play().catch(fail);
    };
    a.ontimeupdate = () => {
      if (player.current === a && a.currentTime >= q.end) stop();
    };
    a.onended = () => {
      if (player.current === a) stop();
    };
    a.onerror = fail;
  }
  const [missed, filter] = useState(false);
  const mistakes = questions.filter((q, i) => !correctAnswer(q, ans[i])).length;
  return (
    <section className="answerReview">
      <div className="wrap">
        {["All answers · " + questions.length, "Missed · " + mistakes].map(
          (label, k) => (
            <button
              key={label}
              aria-pressed={missed === !!k}
              className={"secondary " + (missed === !!k ? "selected" : "")}
              onClick={() => {
                stop();
                filter(!!k);
              }}
            >
              {label}
            </button>
          ),
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {missed && !mistakes && <p>All answers correct.</p>}
      {questions.map((q, i) => {
        const ok = correctAnswer(q, ans[i]);
        if (ok && missed) return null;
        return (
          <article key={q.key}>
            <b>
              {i + 1}. {q.q}
            </b>
            <p>
              {ok
                ? "✓ Correct · " + q.a
                : "Your answer · " + (ans[i] || "Blank")}
            </p>
            {!ok && <b className="credit">Correct answer · {q.a}</b>}
            <p>{q.why}</p>
            {q.start != null && (
              <button
                className="link evidence"
                aria-pressed={active === q.key}
                onClick={() => listen(q)}
              >
                {active === q.key ? <Pause /> : <Headphones />}
                {active === q.key ? "Stop clip" : "Replay answer"} ·{" "}
                {Math.floor(q.start / 60)}:
                {String(Math.floor(q.start % 60)).padStart(2, "0")}
              </button>
            )}
          </article>
        );
      })}
    </section>
  );
}
