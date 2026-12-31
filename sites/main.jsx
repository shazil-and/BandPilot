import {Playback,stopSpeech} from "./Playback.jsx"
import {Operations} from "./Operations.jsx"
import { useDraftFlush } from "./draft-flush.js";
import { overall, lessonFocus, speechCheck } from "./coach.js";
import { Revision, Focus, DraftCheck, SkillReview } from "./coach.jsx";
import {
  Insights,
  Equipment,
  HistoryPanel,
  RequestReview,
} from "./advanced.jsx";
import { versionPatch } from "./intelligence.js";
import { Placement, PlanProfile } from "./placement.jsx";

import {
  size,
  total,
  paths,
  position,
  minutes,
  stages,
  level,
  additions,
} from "./curriculum.js";
import { buildWeek } from "./learning.js";
import { AnswerReview } from "./tools.jsx";
import sets from "./bank/generated/catalog.json";
import {
  HeaderTools,
  AdminPanel,
  Resources,
  Credit,
  PaperSelect,
} from "./tools.jsx";

import { Tour, navStep } from "./tour.jsx";
import { StudyIcon, ProfileLine, PhotoEditor, Navigation } from "./details.jsx";
import { Compass, UserRound } from "lucide-react";
import {
  Drill,
  DrillBuilder,
  CalendarExport,
  download,
  Privacy,
  Reviews,
  Ranking,
  Trends,
  Recover,
} from "./extras.jsx";
import { interview, chart, tasks, correctAnswer, voiceBand } from "./papers.js";
import React, { useState as S, useEffect as E, useRef as R } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  ClipboardList,
  ChartNoAxesCombined,
  Bookmark,
  Settings,
  Headphones,
  PenLine,
  Mic,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Flame,
  Bell,
  Clock3,
  Target,
  Check,
  Menu,
  X,
  Play,
  ArrowUpRight,
  GraduationCap,
  BookA,
  BookMarked,
  Sparkles,
  CircleCheck,
  NotebookPen,
  Medal,
  LogOut,
  Timer,
  Send,
  Volume2,
  Flag,
  Pause,
  PanelLeft,
  CalendarCheck2,
  Layers,
  LibraryBig,
  MessageCircleQuestion,
  Printer,
  Crown,
  Plus,
  SlidersHorizontal,
  RotateCcw,
  LockKeyhole,
  Languages,
  Lightbulb,
  FileText,
  AudioLines,
  Square,
  Highlighter,
  ChevronLeft,
  Star,
  Ellipsis,
  TrendingUp,
} from "lucide-react";
import { readingCheck } from "./reading-check.js";
import Motion from "./motion";
import { DeskObject, Loading } from "./dashboard.jsx";
import {
  skills,
  lessons,
  tips,
  grammar,
  vocab,
  listening,
  passages,
  heads,
  writing as shortWriting,
  prompts as shortPrompts,
  band,
} from "./content";
import "./style.css";
import "./personal.css";
import "./advanced.css";
import "./academy.css";
import "./type.css";
const loadStudy = (name) =>
  React.lazy(() =>
    import("./study.jsx").then((module) => ({ default: module[name] })),
  );
const studio = (name) =>
  React.lazy(() => import("./studio.jsx").then((m) => ({ default: m[name] })));
const WordStudio = studio("WordStudio"),
  Calculator = studio("Calculator");
const Words = loadStudy("Words"),
  Quiz = loadStudy("Quiz"),
  Workshop = loadStudy("Workshop");
const StudyLibrary = React.lazy(() =>
  import("./study-library.jsx").then((module) => ({
    default: module.StudyLibrary,
  })),
);
const Academy = React.lazy(() =>
  import("./academy.jsx").then((module) => ({ default: module.Academy })),
);
const LearningSession = React.lazy(() =>
  import("./academy.jsx").then((module) => ({
    default: module.LearningSession,
  })),
);
import { reviewsDue, resume, countLessons, upcoming } from "./learning.js";
import { Listening, ExamAudio } from "./listening.jsx";
const loadPaper = import.meta.glob("./bank/generated/paper*.json", {
  import: "default",
});
function OpenExam(props) {
  const timed = ["full", "exam"].includes(props.mode);
  const id = timed ? props.part : 0;
  const [form, setForm] = S(null),
    [failed, fail] = S(false);
  E(() => {
    if (!timed) return;
    let live = true;
    (id
      ? loadPaper["./bank/generated/paper" + id + ".json"]()
      : import("./bank/papers.json").then((m) => m.default)
    )
      .then((p) => {
        if (live) setForm(p);
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
    };
  }, [id, timed]);
  if (failed)
    return (
      <section className="card pad" role="alert">
        <h2>Paper could not load</h2>
        <p>Check your connection and try again. Your timer has not started.</p>
        <button className="primary" onClick={() => location.reload()}>
          Reload paper
        </button>
      </section>
    );
  if (timed && !form)
    return (
      <Loading
        label={"Loading " + (sets[id]?.label || "practice paper") + "…"}
      />
    );
  return <Exam {...props} form={id ? form : null} papers={id ? null : form} />;
}

const icons = [Headphones, BookOpen, PenLine, Mic],
  colors = ["#6455e9", "#008f73", "#f55b28", "#2369d9"],
  nav = [
    ["Dashboard", LayoutDashboard],
    ["Study plan", CalendarDays],
    ["Practice", Layers],
    ["Mock tests", ClipboardList],
    ["Progress", ChartNoAxesCombined],
    ["AI Tutor", Sparkles],
    ["Vocabulary", BookA],
    ["Grammar", GraduationCap],
    ["Mistake book", BookMarked],
    ["Saved", Bookmark],
  ],
  others = [
    ["Achievements", Medal],
    ["Settings", Settings],
    ["Help center", MessageCircleQuestion],
    ["Plans", Crown],
    ["Band calculator", Target],
    ["Placement test", Timer],
    ["Profile", UserRound],
    ["Notifications", Bell],
  ];
const day = (n = 0) => {
    let d = new Date();
    d.setDate(d.getDate() + n);
    return d.toLocaleDateString("sv-SE");
  },
  date = (
    n = 0,
    options = { weekday: "long", month: "long", day: "numeric" },
  ) => new Date(day(n) + "T12:00").toLocaleDateString("en-US", options);
const fresh = {
  name: "",
  track: "Academic",
  target: 8,
  exam: "",
  budget: 60,
  done: [],
  days: {},
  saved: [],
  mistakes: [],
  log: [],
  words: {},
  drafts: {},
  paperByTrack: {},
  paperScores: {},
  paperSelf: {},
  next: paths.map((row) => row[0]),
  ratings: [],
  scores: [],
  books: [],
};
const sample = {
  ...fresh,
  name: "Alex Morgan",
  sample: true,
  done: ["0-0", "0-1", "1-0", "1-1", "1-2", "2-0", "3-0", "3-1"],
  exam: day(42),
  next: [2, 3, 1, 2],
  scores: [6.5, 7, 6, 6.5],
  days: Object.fromEntries(
    Array.from({ length: 12 }, (_, i) => [
      day(-i),
      [20, 38, 55, 27, 42, 60, 30][i % 7],
    ]),
  ),
};
const api = async (path, body, onPart, revision, signal) => {
  let r = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          signal,
          headers: {
            "Content-Type": "application/json",
            ...(path === "save" ? { "If-Match": '"' + revision + '"' } : {}),
            ...(["ai", "grade", "voice"].includes(path)
              ? { Accept: "application/x-ndjson" }
              : {}),
          },
          body: JSON.stringify(body),
        }
      : { signal: AbortSignal.timeout(15000) },
  );
  if (r.headers.get("content-type")?.includes("application/x-ndjson")) {
    let pending = "",
      result;
    const stream = r.body.pipeThrough(new TextDecoderStream()).getReader();
    while (true) {
      const { value, done } = await stream.read();
      if (done) break;
      pending += value;
      const lines = pending.split("\n");
      pending = lines.pop();
      for (const line of lines) {
        if (!line.trim()) continue;
        const frame = JSON.parse(line);
        if (frame.error) throw Error(frame.error);
        if (frame.part) onPart?.(frame.part);
        else result = frame;
      }
    }
    if (!result) throw Error("Connection lost. Please retry.");
    return result;
  }
  const fallback =
    r.status === 413
      ? "This request is too large. Try a smaller file or shorter response."
      : r.status === 401
        ? "Please sign in again."
        : "The service is temporarily unavailable. Please try again.";
  const a = await r.json().catch(() => {
    throw Object.assign(Error(fallback), { status: r.status });
  });
  if (!r.ok)
    throw Object.assign(Error(a?.error || fallback), { status: r.status });
  if (
    ["me", "register", "login"].includes(path) &&
    a.email &&
    Number.isFinite(a.serverTime)
  )
    a.clockOffset = a.serverTime - Date.now();
  return a;
};
const read = (key, def) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || def;
  } catch {
    return def;
  }
};
const time = (n) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(n % 60).padStart(2, "0");

const pct = (d, i) => Math.round((countLessons(d, i) * 100) / size);
function Gauge({ d, go, study = false }) {
  const completed = skills.reduce((n, _, k) => n + countLessons(d, k), 0);
  let v = study
    ? Math.round((completed / total) * 100) + "%"
    : overall(d.scores);
  return (
    <section className="card gauge">
      <div className="row">
        <h3>{study ? "Learning progress" : "Band score"}</h3>
        <button
          className="link"
          onClick={() => go(study ? "Learn" : "Progress")}
        >
          Details <ChevronRight size={15} />
        </button>
      </div>
      <div
        className="dial"
        role="img"
        aria-label={
          study
            ? completed + " of " + total + " lessons completed"
            : "Current band " + v + " out of 9"
        }
      >
        <svg viewBox="0 0 230 125">
          {Array.from({ length: 49 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 3.75 + " 115 115)"}
              stroke={
                i <
                (study
                  ? Math.round((completed * 49) / total)
                  : (Number(v) * 49) / 9)
                  ? "#ff5425"
                  : "var(--edge)"
              }
              strokeWidth="4.1"
              strokeLinecap="round"
              d="M10 115H28"
            />
          ))}
        </svg>
        <strong>{v}</strong>
        <span>
          {study
            ? completed + " of " + total + " lessons"
            : d.sample
              ? "Sample band"
              : v === "—"
                ? "Awaiting scores"
                : "Current band"}
        </span>
      </div>
      <button className="goal" onClick={() => go("Settings")}>
        <Target size={17} /> Target band <b>{Number(d.target).toFixed(1)}</b>
        <PenLine size={13} />
      </button>
    </section>
  );
}
function currentRoute() {
  try {
    return decodeURIComponent(location.hash.slice(1)) || "Dashboard";
  } catch {
    return "Dashboard";
  }
}
function restoreProfile(saved) {
  const profile = { ...fresh, ...saved };
  if (!profile.pathVersion) {
    profile.next = paths.map((row, i) => {
      const id = profile.next?.[i];
      if (
        id === 0 &&
        !countLessons(profile, i) &&
        !profile.lessonWork?.["Lesson/" + i + "/0"] &&
        !profile.sample
      )
        return row[0];
      return row.includes(id) ? id : row[0];
    });
    profile.pathVersion = 2;
  }
  if (!profile.name?.trim()) profile.name = "Learner";
  return profile;
}
function App({ me }) {
  const [staffEntry, setStaffEntry] = S(false);
  const [syncProblem, syncError] = S(false);
  const [user, U] = S(me),
    [d, D] = S(() =>
      restoreProfile(
        me.email ? (me.state || {name:"Learner"}) : read("pilot", { ...fresh, name: "Guest" }),
      ),
    ),
    [page, P] = S(
      location.hash === "#Login" ? "Dashboard" : location.hash.slice(1)
        ? currentRoute()
        : me.email && (d.placement || d.placementLater || d.log.length)
          ? "Dashboard"
          : d.placementDraft ||
              (!d.placement && !d.placementLater && !d.sample && !d.log.length)
            ? "Placement test"
            : "Dashboard",
    ),
    [tour, step] = S(-1),
    [menu, M] = S(false),
    [fold, F] = S(false),
    [modal, O] = S(location.hash === "#Login" && !me.email ? "Sign in" : ""),
    [toast, T] = S(""),
    [lib, L] = S([]),
    [offset, W] = S(0),
    [period, B] = S(0),
    [err, H] = S(""),
    [busy, Y] = S(false);
  const latest = R(d),
    ref = R(),
    timer = R(),
    revision = R(me.revision),
    owner = R(me.email),
    dirty = R(false),
    pending = R(Promise.resolve());
  E(() => {
    const protect = (e) => {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    const retry = () => {
      if (dirty.current && user.email) save({});
    };
    window.addEventListener("beforeunload", protect);
    window.addEventListener("online", retry);
    return () => {
      window.removeEventListener("beforeunload", protect);
      window.removeEventListener("online", retry);
    };
  }, [user.email]);
  const notify = (s) => {
    T(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => T(""), 2800);
  };
  const save = (obj) => {
    // Ignore delayed callbacks from a previous guest or signed-out account.
    if (owner.current !== user.email) return;
    let a = { ...latest.current, ...versionPatch(latest.current, obj) };
    latest.current = a;
    D(a);
    if (user.email) {
      dirty.current = true;
      pending.current = pending.current
        .then(async () => {
          if (latest.current !== a) return;
          const base = revision.current;
          const send = () =>
            api("save", a, null, base, AbortSignal.timeout(15000));
          let result;
          try {
            result = await send();
          } catch (error) {
            if ((error.status && error.status < 500) || !navigator.onLine)
              throw error;
            await new Promise((resolve) => setTimeout(resolve, 600));
            if (owner.current !== user.email) return;
            result = await send();
          }
          if (owner.current !== user.email) return;
          revision.current = result.revision;
          if (latest.current === a) {
            dirty.current = false;
            syncError(false);
          }
        })
        .catch((err) => syncError(err.status || true));
    } else
      try {
        localStorage.setItem("pilot", JSON.stringify(a));
      } catch {
        notify("Browser storage full. Export your progress in Settings.");
      }
  };
  const finish = (title, min, extra = {}) => {
    let a = latest.current;
    save({
      days: { ...a.days, [day()]: (a.days[day()] || 0) + min },
      log: [{ title, min, date: day() }, ...a.log],
      ...extra,
    });
  };
  E(() => {
    if (page === "Dashboard" && user.email && !user.admin && !d.tourSeen)
      step(0);
    else step(-1);
  }, [page, user.email, d.tourSeen]);
  function stopTour() {
    step(-1);
    save({ tourSeen: true });
    if (!d.placement && !d.placementLater && !d.log.length)
      go("Placement test");
  }
  const go = (p) => {
    if (p === "Study plan") W(0);
    P(p);
    location.hash = encodeURIComponent(p);
    O("");
    M(false);
    window.scrollTo(0, 0);
  };
  E(() => {
    const change = () => {
        P(currentRoute() || "Dashboard");
        M(false);
        O("");
      },
      key = (e) => {
        if (document.querySelector(".walkthrough")) return;
        if (e.key === "Escape") {
          M(false);
          O("");
        }
      };
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", key);
    api("library")
      .then(L)
      .catch(() => {});
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", key);
    };
  }, []);
  E(() => {
    const query = matchMedia("(max-width:1050px)");
    const reset = () => {
      if (!query.matches) M(false);
    };
    query.addEventListener("change", reset);
    return () => query.removeEventListener("change", reset);
  }, []);
  E(() => {
    if (!menu) return;
    const before = document.activeElement;
    document.querySelector("aside .brand")?.focus({ preventScroll: true });
    return () => {
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [menu]);
  E(() => {
    H("");
    setStaffEntry(false);
    if (modal) ref.current?.showModal();
  }, [modal]);
  E(() => {
    document.title = page.split("/")[0] + " · BandPilot";
    if (page === "Dashboard") W(0);
    if (!menu && !modal && tour < 0 && document.activeElement === document.body)
      document.getElementById("content")?.focus({ preventScroll: true });
  }, [page]);
  let [type, a, b, c] = page.split("/"),
    i = +a,
    j = +b,
    Icon = icons[i],
    streak = 0;
  for (let offset = d.days[day()] ? 0 : 1; d.days[day(-offset)]; offset++)
    streak++;
  const selected =
    d.paperByTrack?.[d.track] ?? (d.track === "Academic" ? 1 : 11);
  const lesson = (i, j) => go("Lesson/" + i + "/" + j),
    start = (
      i,
      mode = "practice",
      part = mode === "full" || mode === "exam" ? selected : 0,
    ) => go("Test/" + i + "/" + mode + "/" + part);
  async function signOut() {
    try {
      await pending.current;
      if (
        dirty.current &&
        !confirm("You have unsynced work. Sign out and discard it?")
      )
        return;

      owner.current = null;
      dirty.current = false;
      location.replace("/signout-with-chatgpt");
    } catch {
      notify("Could not sign out. Please try again.");
    }
  }
  const all = [
    ...nav,
    ["Learn", BookOpen],
    ["Study library", LibraryBig],
    ["Dictionary", BookA, "Vocabulary/dictionary"],
    ["About", GraduationCap],
    ["Contact", MessageCircleQuestion],
    ["Exam resources", GraduationCap],
    ...others,
    ...grammar.map(([name], i) => [name, GraduationCap, "Grammar/" + i]),
    ...vocab.map(([word], i) => [word, BookA, "Vocabulary/" + i]),
    ...skills.map((s, i) => [s, icons[i], "Skill/" + i]),
    ...lessons.flatMap((l, i) =>
      l.map((s, j) => [s, icons[i], "Lesson/" + i + "/" + j]),
    ),
  ];
  const saveItem = (key) =>
    save({
      saved: d.saved.includes(key)
        ? d.saved.filter((x) => x !== key)
        : [...d.saved, key],
    });
  const skillCards = (
    <div className="skills">
      {skills.map((s, k) => (
        <button
          className="card skill"
          key={s}
          style={{ "--tone": colors[k] }}
          onClick={() => go("Skill/" + k)}
        >
          <div className="skillTop">
            <StudyIcon kind={k} />
            <ArrowUpRight />
          </div>
          <div className="row skillLabel">
            <h3>{s}</h3>
            <span>{pct(d, k)}%</span>
          </div>
          <div className="bar">
            <div style={{ width: pct(d, k) + "%" }} />
          </div>
        </button>
      ))}
    </div>
  );
  let [ix, idx] = resume(d),
    viewing = page === "Study plan" ? offset : 0,
    today = day(viewing);

  const week = React.useMemo(() => buildWeek(d, day), [d, today]),
    plans = week[viewing];
  let completed = d.log.filter((x) => x.date === today),
    nDone = plans.filter(
      ([name], l) =>
        completed.some((x) => x.title === name) ||
        (!viewing && d.sample && name === "Vocabulary review"),
    ).length;
  const plan = (
    <section className="card pad dailyPlan">
      <div className="row">
        <h2>
          {offset && page !== "Dashboard" ? date(offset) : "Today’s plan"}{" "}
          {plans.length > 0 && (
            <small>
              {nDone}/{plans.length}
            </small>
          )}
        </h2>
        {page === "Dashboard" && (
          <button className="link" onClick={() => go("Study plan")}>
            View plan <ArrowRight size={16} />
          </button>
        )}
      </div>
      {!plans.length && (
        <p>
          {!d.exam || today < d.exam
            ? "All lessons complete. Keep practising with reviews."
            : today === d.exam
              ? "Exam day. Good luck!"
              : "Your exam date has passed. Update your goals to start another plan."}
        </p>
      )}
      <div className="planTicks" aria-hidden="true">
        {plans.map(([name], l) => (
          <i
            key={name + l}
            className={
              completed.some((x) => x.title === name) ||
              (!viewing && d.sample && name === "Vocabulary review")
                ? "filled"
                : ""
            }
          />
        ))}
      </div>
      {plans.map(([name, m, I, p, k], l) => {
        let done =
          completed.some((x) => x.title === name) ||
          (!viewing && d.sample && name === "Vocabulary review");
        return (
          <button
            className={"item " + (done ? "done" : "")}
            key={l}
            onClick={() => go(p)}
          >
            <StudyIcon
              kind={p === "Vocabulary" ? 4 : p === "Mock tests" ? 5 : k}
            />
            <div>
              <b>{name}</b>
              <small>
                {p.startsWith("Lesson/") ? skills[k] + " · " : ""}
                {m} min
              </small>
            </div>
            {done ? <Motion name="check" /> : <ChevronRight />}
          </button>
        );
      })}
    </section>
  );
  const days = Array.from({ length: 7 }, (_, l) => l - 6 - period * 7),
    mins = days.map((v) => d.days[day(v)] || 0),
    sum = mins.reduce((x, y) => x + y, 0);
  const activity = (
    <section className="card pad activity">
      <div className="row">
        <h2>Study activity</h2>
        <select
          aria-label="Week"
          value={period}
          onChange={(e) => B(+e.target.value)}
        >
          <option value="0">Last 7 days</option>
          <option value="1">Previous 7</option>
        </select>
      </div>
      <h2 className="activityTime">
        {Math.floor(sum / 60)}h {sum % 60}m <small>studied</small>
      </h2>
      <div className="chart">
        {days.map((x, l) => (
          <div key={x} title={mins[l] + " min"}>
            <div
              style={{
                height:
                  Math.max(2, (mins[l] / Math.max(...mins, 60)) * 100) + "%",
                background: x ? "var(--chart)" : "var(--signal)",
              }}
            />
            <small>{date(x, { weekday: "short" })}</small>
          </div>
        ))}
      </div>
    </section>
  );
  const title = (
    <div className="row heading">
      <h1>
        {page === "Dashboard"
          ? d.name && d.name !== "Guest" && d.name.split(" ")[0].length <= 16
            ? "Welcome back, " + d.name.split(" ")[0]
            : "Welcome to BandPilot"
          : type}
      </h1>
      {page === "Dashboard" && (
        <button className="date" onClick={() => go("Study plan")}>
          <CalendarDays />
          {date()}
        </button>
      )}
    </div>
  );
  const btn = (s, fn, cl = "primary") => (
    <button className={cl} onClick={fn}>
      {s}
      <ArrowRight />
    </button>
  );
  const list = (arr) =>
    arr.map(([name, I, p]) => (
      <button key={name} className="item" onClick={() => go(p || name)}>
        <I />
        <b>{name}</b>
        <ChevronRight />
      </button>
    ));
  function render() {
    if (
      (["Skill", "Lesson", "Test"].includes(type) &&
        (!Number.isInteger(i) || i < 0 || i > 3)) ||
      (type === "Lesson" && !lessons[i]?.[j]) ||
      (type === "Test" &&
        (!["quick", "full", "exam", "practice"].includes(b) ||
          !Number.isInteger(+c) ||
          +c < 0 ||
          +c >
            (b === "full" || b === "exam"
              ? 20
              : b === "quick"
                ? 0
                : i < 2
                  ? 3
                  : 0)))
    )
      return (
        <button className="primary" onClick={() => go("Dashboard")}>
          Return to dashboard
        </button>
      );
    if (type === "Recover" && user.googleOnly)
      return (
        <section className="card pad">
          <h1>Account help</h1>
          <p>Use the Google account you joined with.</p>
          <button className="primary" onClick={() => O("Sign in")}>
            Sign in
          </button>
        </section>
      );
    if (type === "Recover") return <Recover key={page} api={api} code={a} />;
    if (page === "Dashboard")
      return (
        <>
          {title}
          <div className="split">
            <section className="hero sunny">
              <Motion name="flight" />
              <div className="heroText">
                <div className="eyebrow">
                  <Play fill="currentColor" />{" "}
                  {idx < 0 ? "All courses complete" : "Continue learning"}
                </div>
                <h1>{idx < 0 ? "Review your courses" : lessons[ix][idx]}</h1>
                {idx >= 0 && (
                  <div className="meta">
                    {React.createElement(icons[ix], { size: 17 })}
                    {skills[ix]} <em /> {stages[level(ix, idx)][0]} <em />
                    <Clock3 size={16} />
                    {minutes(ix, idx)} min
                  </div>
                )}
                {idx < 0
                  ? btn("My courses", () => go("Learn"))
                  : btn(
                      d.sample ||
                        d.lessonWork?.["Lesson/" + ix + "/" + idx] ||
                        d.done.length
                        ? "Resume lesson"
                        : "Start lesson",
                      () => lesson(ix, idx),
                    )}
              </div>
            </section>
            <Gauge d={d} go={go} study />
          </div>
          <div className="homeLinks">
            {[
              ["Learn", "Follow a course"],
              ["Practice", "Try an exercise"],
              ["Study plan", "Schedule your week"],
            ].map(([s, label], kind) => (
              <button
                key={s}
                className="card"
                onClick={() => go(s)}
                onPointerEnter={() => {
                  if (!kind && !navigator.connection?.saveData)
                    import("./academy.jsx").catch(() => {});
                }}
              >
                <span>
                  <DeskObject kind={kind} />
                </span>
                <div>
                  <b>{s}</b>
                  <small>{label}</small>
                </div>
                <ChevronRight />
              </button>
            ))}
          </div>
          <div className="split bottom">
            <section className="card pad todaySummary">
              <div className="row">
                <h2>Today</h2>
                <button className="link" onClick={() => go("Study plan")}>
                  View plan <ArrowRight />
                </button>
              </div>
              <div className="timeTotal">
                <strong>{d.days[day()] || 0}</strong> / {d.budget} min
              </div>
              <progress
                max={d.budget}
                value={d.days[day()] || 0}
                aria-label="Daily study goal"
              />
              <div className="todayRows">
                {[
                  [
                    CircleCheck,
                    "Planned activities",
                    nDone + " / " + plans.length,
                    "Study plan",
                  ],
                  [
                    RotateCcw,
                    "Lesson reviews due",
                    reviewsDue(d, day()).length,
                    "Learn",
                  ],
                  [
                    BookMarked,
                    "Mistakes to revisit",
                    d.mistakes.length,
                    "Mistake book",
                  ],
                ].map(([Icon, name, num, path]) => (
                  <button className="item" key={name} onClick={() => go(path)}>
                    <Icon />
                    <b>{name}</b>
                    <strong>{num}</strong>
                    <ChevronRight />
                  </button>
                ))}
              </div>
              <Revision {...{ d, day, go }} />
            </section>
            {activity}
          </div>
          <button
            className="placementLink"
            onClick={() => go("Placement test")}
          >
            <Compass />
            {d.placementDraft
              ? "Resume placement"
              : d.placement
                ? "Retake placement"
                : "Take placement test"}
            <ChevronRight />
          </button>
        </>
      );
    if (page === "About") return <About go={go} />;
    if (page === "Contact") return <Inbox {...{user,api}} open={O} staff={user.admin}/>;
    if (page === "Profile")
      return <StudentProfile {...{ d, user, go, streak }} open={O} />;
    if (type === "Sign-in")
      return (
        <section className="card pad">
          <h1>{a === "reset" ? "Password updated" : "Google sign-in"}</h1>
          <p>
            {{
              reset:
                "Sign in with your new password. Your previous sessions have ended.",
              email:
                "This email already has an account or has changed. Use your original sign-in method.",
              staff: "Staff must sign in with their password.",
              invitation:
                "This pilot is limited to invited Google accounts. Use the email on your invitation.",
              blocked: "This account has been suspended.",
            }[a] || "Google sign-in was cancelled or expired. Try again."}
          </p>
          <button className="primary" onClick={() => O("Sign in")}>
            Sign in
          </button>
        </section>
      );
    if (type === "Test")
      return (
        <OpenExam
          {...{ d, go, save, finish, notify, user, i, mode: b, part: +c }}
        />
      );
    if (page === "Learn") return <Academy {...{ d, go, day, finish }} />;
    if (page === "Course/0")
      return <Academy {...{ d, go, day, finish }} i={0} />;
    if (type === "Skill" && i === 0)
      return <Listening {...{ go, d, save, finish, start }} />;
    if (type === "Skill") return <Academy {...{ d, go, i, day, finish }} />;
    if (type === "Lesson")
      return (
        <LearningSession
          {...{ d, go, save, finish, i, j, saveItem, Recorder }}
          day={day}
          check={checks[i][j]}
        />
      );
    if (page === "Practice")
      return (
        <>
          {title}
          <div className="skills">
            {skills.map((s, k) => (
              <button
                className="card skill"
                style={{ "--tone": colors[k] }}
                key={s}
                onClick={() => (k === 0 ? go("Skill/0") : start(k))}
              >
                <div className="skillTop">
                  <StudyIcon kind={k} />
                  <ArrowUpRight />
                </div>
                <h3>{s}</h3>
                <small>
                  {
                    [
                      "Audio practice",
                      "Passages",
                      "Writing tasks",
                      "Interview practice",
                    ][k]
                  }
                </small>
              </button>
            ))}
          </div>
          <section className="card pad checkLink">
            <div>
              <h2>Reading check</h2>
              <small>8 questions · Allow 10 minutes · Answers explained</small>
            </div>
            <button className="primary" onClick={() => start(1, "practice", 3)}>
              {d.drafts["1-practice-3"]
                ? "Resume reading check"
                : "Try reading check"}
              <ArrowRight />
            </button>
          </section>
          <div className="split bottom">
            <section className="card pad">
              <div className="row">
                <h2>Short drills</h2>
              </div>
              {list([others[5], nav[6], nav[7], nav[8]])}
              {lib
                .filter((x) => x.status === "Published")
                .map((x) => (
                  <details key={x.id}>
                    <summary>{x.title}</summary>
                    <Drill body={x.body} title={x.title} finish={finish} />
                  </details>
                ))}
            </section>
            <section className="card pad">
              <h2>Daily challenge</h2>
              <Quiz {...{ finish, d, go, day }} daily />
            </section>
          </div>
          <Workshop {...{ d, save, Recorder }} />
        </>
      );
    if (page === "Study plan")
      return (
        <>
          {title}
          <PlanProfile {...{ d, go, day }} />
          <Insights {...{ d, day, go, save }} plan />
          <div className="planBudget">
            <b>Daily study time</b>
            <div>
              {[15, 30, 45, 60, 90, 120, 180].map((m) => (
                <button
                  key={m}
                  aria-pressed={d.budget === m}
                  onClick={() => save({ budget: m })}
                >
                  {m} min
                </button>
              ))}
            </div>
          </div>
          <div className="week">
            {Array.from({ length: 7 }, (_, v) => (
              <button
                key={v}
                aria-pressed={offset === v}
                className={"card " + (offset === v ? "active" : "")}
                onClick={() => W(v)}
              >
                {date(v, { weekday: "short" })}
                <h3>{date(v, { day: "numeric" })}</h3>
                <small>
                  {day(v) === d.exam
                    ? "Exam"
                    : week[v].length
                      ? week[v].reduce((sum, x) => sum + x[1], 0) + "m"
                      : "—"}
                </small>
              </button>
            ))}
          </div>
          <div className="split bottom">
            {plan}
            <section className="card pad planned">
              <div className="row">
                <h2>{d.track}</h2>
                <StudyIcon kind={5} />
              </div>
              <p>
                {!d.exam
                  ? "Exam date open"
                  : d.exam < day()
                    ? "Exam date passed"
                    : d.exam === day()
                      ? "Exam today"
                      : d.exam === day(1)
                        ? "Exam tomorrow"
                        : Math.round(
                            (Date.parse(d.exam) - Date.parse(day())) / 86400000,
                          ) + " days until exam"}
              </p>
              <p>
                {d.budget} min a day · Target {Number(d.target).toFixed(1)}
              </p>
              {btn("Edit plan", () => go("Settings"))}
              <div>
                <CalendarExport d={d} day={day} week={week} />
              </div>
            </section>
          </div>
        </>
      );
    if (page === "Progress")
      return (
        <>
          {title}
          <Insights {...{ d, day, go, save }} />
          <div className="split">
            {activity}
            <Gauge d={d} go={go} />
          </div>
          <section className="card pad bottom">
            <div className="row">
              <h2>Estimated bands</h2>
              <button className="link" onClick={() => print()}>
                <Printer />
                Print report
              </button>
            </div>
            {skills.map((s, k) => (
              <button
                className="item scoreLine"
                key={s}
                style={{ "--tone": colors[k] }}
                onClick={() => go("Skill/" + k)}
              >
                <StudyIcon kind={k} />
                <b>{s}</b>
                <div className="bar" aria-hidden="true">
                  <div
                    style={{ width: (100 * (d.scores[k] || 0)) / 9 + "%" }}
                  />
                  <i
                    title={"Target band " + d.target}
                    style={{ left: (100 * d.target) / 9 + "%" }}
                  />
                </div>
                <span>
                  {d.scores[k]
                    ? Number(d.scores[k]).toFixed(1) + " / 9"
                    : "Pending"}
                </span>
                <ChevronRight />
              </button>
            ))}
            <p>
              {d.sample ? "Sample profile · " : ""}
              {d.self ? "Includes self-ratings. " : ""}Practice estimates only.
              Overall requires all four skills.
            </p>
            {btn("Band calculator", () => go("Band calculator"), "link")}
          </section>
          <Trends {...{ d, go }} />
          {user.email && user.reviews && !user.admin && (
            <Reviews {...{ user, api, notify }} />
          )}
          <section className="card pad bottom">
            <h2>History</h2>
            {d.log.length ? (
              d.log.map((x, k) => (
                <details key={k}>
                  <summary>
                    {x.date} · {x.title} · {x.min} min
                  </summary>
                  <p>{x.review || "Completed"}</p>
                </details>
              ))
            ) : (
              <p>No completed sessions yet.</p>
            )}
          </section>
        </>
      );
    if (page === "Exam resources") return <Resources go={go} />;
    if (page === "Study library" || page === "Study library/Saved")
      return <StudyLibrary savedOnly={a === "Saved"} {...{ d, save }} />;
    if (page === "Placement test")
      return (
        <Placement
          key={user.email || "guest"}
          {...{ d, day, go, save, Recorder }}
          login={!user.email ? () => O("Sign in") : null}
          demo={
            !me.production && !user.email && !d.sample && !read("pilot", null)
              ? () => {
                  save({ ...sample, placementLater: true });
                  go("Dashboard");
                }
              : null
          }
        />
      );
    if (page === "Mock tests")
      return (
        <>
          {title}
          {Object.keys(d.drafts).length > 0 && (
            <section className="card pad" style={{ marginBottom: 20 }}>
              <h2>In progress</h2>
              {Object.keys(d.drafts).map((k) => (
                <button
                  className="item"
                  key={k}
                  onClick={() => {
                    if (d.drafts[k].track) save({ track: d.drafts[k].track });
                    go("Test/" + k.replaceAll("-", "/"));
                  }}
                >
                  <b>
                    {skills[k[0]]} · {k.split("-")[1]}{" "}
                    {sets[k.split("-")[2]]?.track}{" "}
                    {sets[k.split("-")[2]]?.label}
                  </b>
                  {sets[k.split("-")[2]] && !d.drafts[k].edition && k[0] !== "2"
                    ? "Updated paper · Start fresh"
                    : "Resume"}{" "}
                  <ArrowRight />
                </button>
              ))}
            </section>
          )}
          <Equipment Recorder={Recorder} />
          <section className="mockPage">
            <div className="mockTabs" aria-label="Exam track">
              {["Academic", "General Training"].map((track) => (
                <button
                  key={track}
                  aria-pressed={track === d.track}
                  onClick={() => save({ track })}
                >
                  {track}
                </button>
              ))}
            </div>
            <div className="mockGrid">
              <div className="mockFull card">
                <div className="mockCover">
                  <Motion name="book" />
                  <div>
                    <b>IELTS {d.track}</b>
                    <h2>{sets[selected]?.label || "Starter paper"}</h2>
                    <span>
                      <Clock3 />
                      2h 44m <i /> 4 modules
                    </span>
                  </div>
                </div>
                <div className="mockPick">
                  <PaperSelect
                    {...{ selected, d, save, skills, overall, start }}
                  />
                  {btn("Start full mock", () => start(0, "full"))}
                </div>
              </div>
              <section className="card mockSingle">
                <h2>Individual tests</h2>
                <p>
                  {d.track} · {sets[selected]?.label || "Starter paper"}
                </p>
                {skills.map((s, k) => (
                  <button
                    className="item"
                    key={s}
                    onClick={() => start(k, "exam")}
                  >
                    <StudyIcon kind={k} />
                    <div>
                      <b>{s}</b>
                      <small>
                        {
                          [
                            "40 questions",
                            "40 questions",
                            "2 tasks",
                            "3 parts",
                          ][k]
                        }
                      </small>
                    </div>
                    <span>{[30, 60, 60, 14][k]} min</span>
                    <ChevronRight />
                  </button>
                ))}
              </section>
            </div>
            <button
              className="officialLink"
              onClick={() => go("Exam resources")}
            >
              <GraduationCap />
              <div>
                <b>Exam resources</b>
                <small>Official samples, books and scoring guides</small>
              </div>
              <ArrowRight />
            </button>
            <p className="disclosure">
              Independent IELTS-style practice. Band estimates and difficulty
              haven’t been independently validated. The 20 numbered papers
              feature six synthetic voices with British and American accents.{" "}
              <a href="/Audio-Credits.txt" target="_blank" rel="noreferrer">
                Audio credits
              </a>
            </p>
          </section>
        </>
      );
    if (type === "Grammar")
      return (
        <>
          {title}
          <Quiz key={page} {...{ finish, d, go, day }} initial={a} />
        </>
      );
    if (type === "Vocabulary")
      return (
        <WordStudio
          Deck={Words}
          term={b || ""}
          key={page}
          initial={a}
          {...{ d, save, finish, title, saveItem, day }}
        />
      );
    if (type === "AI Tutor")
      return (
        <Tutor
          requested={a != null && b != null ? [i, j] : null}
          {...{ d, user, title, go, save, open: O }}
        />
      );
    if (page === "Band calculator")
      return <Calculator {...{ title, save, d, go }} />;
    if (page === "Mistake book")
      return (
        <>
          {title}
          <section className="card pad">
            {d.mistakes.length ? (
              d.mistakes.map((x, k) => (
                <details key={k}>
                  <summary>{x.title}</summary>
                  <p>{x.review}</p>
                  <button className="link" onClick={() => go(x.page)}>
                    Try again
                  </button>{" "}
                  <button
                    className="secondary"
                    onClick={() =>
                      save({ mistakes: d.mistakes.filter((y) => x !== y) })
                    }
                  >
                    Mark resolved
                  </button>
                </details>
              ))
            ) : (
              <>
                <p>No unresolved mistakes.</p>
                {btn("Practice grammar", () => go("Grammar"))}
              </>
            )}
          </section>
        </>
      );
    if (page === "Saved")
      return (
        <>
          {title}
          {!!Object.values(d.lessonWork || {}).some(
            (x) => x.notes?.trim() || x.text?.trim(),
          ) && (
            <section className="card pad notebook">
              <h2>My lesson notebook</h2>
              {Object.entries(d.lessonWork).map(([path, work]) => {
                const [, skill, number] = path.split("/");
                const label = lessons[skill]?.[number];
                if (!label || (!work.notes?.trim() && !work.text?.trim()))
                  return null;
                return (
                  <details key={path}>
                    <summary>
                      {skills[skill]} · {label}
                    </summary>
                    {work.notes?.trim() && (
                      <>
                        <b>My notes</b>
                        <p>{work.notes}</p>
                      </>
                    )}
                    {work.text?.trim() && (
                      <>
                        <b>My response</b>
                        <p>{work.text}</p>
                      </>
                    )}
                    <button className="link" onClick={() => go(path)}>
                      Open lesson <ArrowRight />
                    </button>
                  </details>
                );
              })}
            </section>
          )}
          <section className="card pad">
            <h2>Bookmarks</h2>
            {d.savedResources?.length > 0 && (
              <button
                className="item"
                onClick={() => go("Study library/Saved")}
              >
                <LibraryBig />
                <b>Saved library resources ({d.savedResources.length})</b>
                <ChevronRight />
              </button>
            )}
            {d.saved.length
              ? list(
                  d.saved.map((x) =>
                    x.startsWith("Lesson")
                      ? [lessons[x.split("/")[1]][x.split("/")[2]], Bookmark, x]
                      : [
                          x,
                          BookA,
                          "Vocabulary/" + vocab.findIndex(([w]) => x === w),
                        ],
                  ),
                )
              : !d.savedResources?.length && (
                  <p>
                    Bookmark a lesson, resource or vocabulary word to find it
                    here.
                  </p>
                )}
          </section>
        </>
      );
    if (page === "Achievements")
      return (
        <>
          {title}
          <section className="card pad">
            {[
              ["On a roll", streak, 7],
              ["Lesson explorer", d.done.length, 8],
              ["Word collector", Object.keys(d.words).length, 10],
              ["Dedicated learner", d.log.length, 25],
            ].map(([s, n, max]) => (
              <div className="item" key={s}>
                <Medal color={n >= max ? "orange" : "gray"} />
                <b>{s}</b>
                {Math.min(n, max)} / {max}
              </div>
            ))}
          </section>

        </>
      );
    if (page === "Notifications")
      return (
        <>
          {title}
          <section className="card pad">
            {list([
              [
                "Today’s plan · " + nDone + " of " + plans.length + " done",
                CalendarDays,
                "Study plan",
              ],
              ["Daily challenge ready", Star, "Practice"],
              [
                "Review your " + d.mistakes.length + " mistakes",
                BookMarked,
                "Mistake book",
              ],
            ])}
            <button className="link" onClick={() => save({ seen: day() })}>
              Mark all as read
            </button>
          </section>
        </>
      );
    if (page === "Plans" && (user.localAI || !user.pay))
      return (
        <>
          {title}
          <section className="card pad">
            <h2>Free access</h2>
            <p>
              Lessons, mock tests and your study plan are free.{" "}
              {user.ai
                ? "AI coaching is available."
                : "Automated feedback is currently offline. You can use worked examples and self-checks."}
            </p>
            {list([
              ...(user.ai ? [nav[5]] : [["Learn", BookOpen]]),
              ["Writing review", PenLine, "Test/2/exam/0"],
              ["Speaking review", Mic, "Test/3/exam/0"],
            ])}
            {user.localAI && user.ai && (
              <p>
                Gemma runs on the BandPilot server. Reviews can take several
                minutes. Check important feedback with a teacher.
              </p>
            )}
          </section>
        </>
      );
    if (page === "Plans")
      return (
        <>
          {title}
          <p>
            {user.pay
              ? "Monthly AI allowances"
              : "Planned monthly allowances · checkout is offline"}
          </p>
          <div className="trio">
            {["Free", "Pro", "Premium"].map((s, k) => (
              <section className="card pad" key={s}>
                <Crown />
                <h2>{s}</h2>
                <h1>
                  ${[0, 12.99, 24.99][k]} <small>/ month</small>
                </h1>
                <p>
                  {
                    [
                      "Core lessons and practice · 10 chats, 2 essays, 15 audio reviews",
                      "300 chats, 40 essays and 180 audio reviews",
                      "900 chats, 100 essays and 450 audio reviews" +
                        (user.reviews ? " · 2 teacher reviews" : ""),
                    ][k]
                  }
                </p>
                {user.plan !== "Free" ? (
                  s === user.plan ? (
                    <button
                      className="secondary"
                      onClick={() => go("Settings")}
                    >
                      Manage subscription
                    </button>
                  ) : (
                    ""
                  )
                ) : s === user.plan ? (
                  "Current plan"
                ) : k === 0 ? (
                  "Included"
                ) : !user.pay ? (
                  "Coming soon"
                ) : (
                  btn("Subscribe", async () => {
                    if (!user.email) return O("Sign in");
                    try {
                      location.assign((await api("checkout", { plan: s })).url);
                    } catch (e) {
                      notify(e.message);
                    }
                  })
                )}
              </section>
            ))}
          </div>
        </>
      );
    if (page === "Help center")
      return (
        <>
          {title}
          <section className="card pad">
            {[
              [
                "What is BandPilot?",
                "An independent IELTS study platform. Practice results are estimates. Only official exams can award an IELTS score.",
              ],
              [
                "How do I begin?",
                "Set your target and test date in Settings, take a placement test and follow your study plan.",
              ],
              [
                "Which track should I choose?",
                "Academic is commonly used for higher education. General Training is often used for migration or work. Check with your receiving institution.",
              ],
              [
                "Where is my progress saved?",
                "Guests use this browser. Signed-in learners sync separately with ChatGPT sign-in. Demo records are excluded. Recordings stay on this device unless you opt in to AI review on the server.",
              ],
              [
                "What should I bring?",
                "Check your booking confirmation and bring the same identification used to book your exam.",
              ],
            ].map(([q, r]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{r}</p>
              </details>
            ))}
            {list([
              ["About BandPilot", GraduationCap, "About"],
              ["Contact", MessageCircleQuestion],
            ])}
          </section>
        </>
      );
    if (page === "Editor" && !user.admin)
      return (
        <section className="card pad">
          <h1>Administrator access required</h1>
          {!user.email ? <><p>Use the ChatGPT account that owns BandPilot.</p><a className="primary" href="/signin-with-chatgpt?return_to=/admin" target="_top">Continue with ChatGPT</a></> : <><p>This account does not have administrator access.</p><button className="secondary" onClick={signOut}>Sign out</button></>}
        </section>
      );
    if (page === "Editor" && user.admin)
      return (
        <Console
          sections={[
            <Operations key="accounts" api={api} />,
            <Editor
              key="lessons"
              {...{ lib, L, title: <h2>Lesson editor</h2>, notify }}
            />,
            <Operations key="settings" ai api={api} />,
            <Inbox key="support" {...{ api, user }} staff />,
          ]}
        />
      );
    if (!["Profile", "Settings"].includes(page))
      return (
        <section className="card pad">
          <h1>Page unavailable</h1>
          <p>
            This page may have moved. Search for a lesson or go back to your
            dashboard.
          </p>
          {btn("Return to dashboard", () => go("Dashboard"))}
        </section>
      );
    return (
      <>
        {page === "Profile" ? <h1>Profile</h1> : <h1>Settings</h1>}
        <section className="card pad bottom">
          <ProfileLine
            d={d}
            open={() => O("Profile photo")}
            detail={user.email || (d.sample ? "Sample profile" : "Guest")}
          />
        </section>
        <form
          className="card pad bottom"
          onSubmit={(e) => {
            e.preventDefault();
            let f = Object.fromEntries(new FormData(e.target));
            if (!f.name.trim())
              return notify("Enter your name to save settings.");
            save({
              ...f,
              name: f.name.trim(),
              budget: +f.budget,
              target: +f.target,
              dark: !!f.dark,
            });
            go("Dashboard");
            notify("Preferences saved");
          }}
        >
          <label>
            Name
            <input required name="name" defaultValue={d.name} maxLength="35" />
          </label>
          <div className="two">
            {[
              ["track", ["Academic", "General Training"], "Exam"],
              [
                "target",
                [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9],
                "Target band",
              ],
              ["budget", [15, 30, 45, 60, 90, 120, 180], "Daily minutes"],
            ].map(([k, l, t]) => (
              <label key={k}>
                {t}
                <select name={k} defaultValue={d[k]}>
                  {l.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
            <label>
              Exam date
              <input
                type="date"
                name="exam"
                min={day()}
                defaultValue={d.exam >= day() ? d.exam : ""}
              />
            </label>
          </div>
          <label>
            <input name="dark" type="checkbox" defaultChecked={d.dark} /> Dark
            mode
          </label>
          <button className="primary">Save changes</button>
        </form>
        <section className="card pad bottom">
          {user.email ? (
            <>
              <p>{user.email}</p>
              <button className="secondary" onClick={signOut}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <p>
                {d.sample
                  ? "Sample profile · Changes stay in this browser"
                  : "Guest profile"}
              </p>
              <button className="primary" onClick={() => O("Create account")}>
                Create account
              </button>{" "}
              <button className="secondary" onClick={() => O("Sign in")}>
                Sign in
              </button>
              {d.sample && (
                <button
                  className="link"
                  onClick={() => {
                    latest.current = restoreProfile({
                      ...fresh,
                      name: "Learner",
                    });
                    save({
                      ...fresh,
                      name: "Learner",
                      sample: false,
                      self: false,
                      focus: 0,
                      sequence: [],
                      diagnostic: {},
                    });

                    go("Placement test");
                  }}
                >
                  Start fresh as guest
                </button>
              )}
            </>
          )}
          {list([...(user.admin ? [["Admin panel", PenLine, "Editor"]] : [])])}
        </section>
        <Privacy {...{ user, d, api, pending, notify }} />
      </>
    );
  }
  const navButton = ([s, I]) => (
    <button
      title={s}
      aria-label={s}
      aria-current={page === s ? "page" : undefined}
      key={s}
      className={
        (type === s ||
        (s === "Learn" &&
          (type === "Lesson" ||
            type === "Course" ||
            (type === "Skill" && i > 0))) ||
        (s === "Practice" && type === "Skill" && i === 0)
          ? "active "
          : "") + (s === "AI Tutor" ? "tutor" : "")
      }
      onClick={() => go(s)}
    >
      <I />
      <span>{s}</span>
    </button>
  );
  return (
    <div
      className={
        "app " +
        (menu || navStep(tour) ? "open " : "") +
        (tour >= 0 ? "tourOn " : "") +
        (fold && tour < 0 ? "fold " : "") +
        (d.dark ? "dark " : "") +
        (type === "Test" ? "testing" : type === "AI Tutor" ? "tutorPage" : "")
      }
    >
      <button
        className="skipContent"
        onClick={() => document.getElementById("content")?.focus()}
      >
        Skip to content
      </button>
      {menu && (
        <button
          className="shade"
          aria-label="Close menu"
          onClick={() => M(false)}
        />
      )}
      <aside id="navigation">
        <button
          className="brand"
          aria-label="BandPilot home"
          onClick={() => go("Dashboard")}
        >
          <img src="/mark.svg" alt="" />
          <span>BandPilot</span>
        </button>
        <Navigation
          tour={tour}
          {...{ d, page, navButton }}
          nav={[
            nav[0],
            ["Learn", BookOpen],
            ...nav.slice(1),
            ["Study library", LibraryBig],
          ]}

          footer={
            <>
              {navButton(others[1])}
              {navButton(others[2])}
            </>
          }
        />
      </aside>
      <div className="workspace" inert={menu}>
        <header>
          <button
            className="mobile"
            aria-label="Menu"
            aria-controls="navigation"
            aria-expanded={menu}
            onClick={() => M(true)}
          >
            <Menu />
          </button>
          <button
            className="desktop"
            aria-controls="navigation"
            aria-expanded={!fold}
            aria-label={fold ? "Expand sidebar" : "Collapse sidebar"}
            data-tip={fold ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => F(!fold)}
          >
            <PanelLeft />
          </button>
          <QuickSearch
            key={JSON.stringify([page, user.email, d.sample])}
            items={all}
            {...{ go, user, d }}
          />
          <TopLinks key={"top" + page} {...{ go, page, user }} open={O} />
          <HeaderTools
            {...{ day, streak, d, nDone, plans, go, save }}
            key={page}
          />
          <AccountMenu
            key={page + "-account"}
            {...{ go, user, d, signOut }}
            open={O}
          />
        </header>
        {user.email && syncProblem && (
          <div className="syncAlert" role="alert">
            <span>
              {syncProblem === 412
                ? "Your progress changed elsewhere. Download your unsynced work before reloading."
                : syncProblem === 401
                  ? "Session expired. Download your work before signing in again."
                  : "Progress hasn’t synced. Keep this tab open."}
            </span>
            <button
              onClick={() =>
                download(
                  JSON.stringify(latest.current, null, 2),
                  "application/json",
                  "BandPilot-unsynced.json",
                )
              }
            >
              Download copy
            </button>
            {[401, 412].includes(syncProblem) ? (
              <button onClick={() => location.reload()}>Reload</button>
            ) : (
              <button onClick={() => save({})}>Retry</button>
            )}
          </div>
        )}
        <main id="content" tabIndex={-1} key={page}>
          <SectionBoundary>
            <React.Suspense
              fallback={
                <Loading label={"Loading " + page.split("/")[0] + "…"} />
              }
            >
              {render()}
            </React.Suspense>
          </SectionBoundary>
        </main>
      </div>
      {modal && (
        <dialog
          aria-label={modal}
          ref={ref}
          onCancel={() => O("")}
          onClick={(e) => {
            if (e.target === ref.current) O("");
          }}
        >
          <section className="pad">
            <div className="row">
              <h2>{modal}</h2>
              <button aria-label="Close" onClick={() => O("")}>
                <X />
              </button>
            </div>
            {modal === "Profile photo" ? (
              <PhotoEditor
                d={d}
                cancel={() => O("")}
                apply={(photo) => {
                  save({ photo });
                  O("");
                  notify(photo ? "Photo updated" : "Photo removed");
                }}
              />
            ) : user.googleOnly && !staffEntry ? (
              <>
                <><a className="primary" target="_top" href="/signin-with-chatgpt?return_to=/app">Continue with ChatGPT</a><p>Sign in to sync your study plan. Guest work stays in this browser. If you use Google with ChatGPT, choose Continue with Google on the next screen.</p></>
                {err && <p role="alert">{err}</p>}
                {user.staffMfa && (
                  <button
                    className="link"
                    onClick={() => {
                      H("");
                      setStaffEntry(true);
                    }}
                  >
                    Staff access
                  </button>
                )}
              </>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  Y(true);
                  let f = Object.fromEntries(new FormData(e.target));
                  try {
                    let a = await api(
                      modal === "Sign in" ? "login" : "register",
                      {
                        ...f,
                        state:
                          modal === "Sign in"
                            ? undefined
                            : d.sample
                              ? { ...fresh, name: f.name || "Learner" }
                              : { ...d, name: f.name, tourSeen: false },
                      },
                    );
                    owner.current = a.email;
                    revision.current = a.revision;
                    dirty.current = false;
                    syncError(false);
                    U(a);
                    api("library")
                      .then(L)
                      .catch(() => {});
                    latest.current = restoreProfile(a.state);
                    D(latest.current);
                    go(a.admin ? "Editor" : "Dashboard");
                  } catch (e) {
                    H(e.message);
                  } finally {
                    Y(false);
                  }
                }}
              >
                {user.google && !user.googleOnly && (
                  <><a className="primary" target="_top" href="/signin-with-chatgpt?return_to=/app">Continue with ChatGPT</a><p>Sign in to sync your study plan. Guest work stays in this browser. If you use Google with ChatGPT, choose Continue with Google on the next screen.</p></>
                )}
                {modal !== "Sign in" && (
                  <label>
                    Name
                    <input required name="name" maxLength="35" />
                  </label>
                )}
                <label>
                  Email
                  <input
                    required
                    name="email"
                    type="email"
                    autoComplete="email"
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    name="password"
                    minLength="8"
                    required
                  />
                </label>
                {modal !== "Sign in" && (
                  <details>
                    <summary>Staff invitation</summary>
                    <input
                      name="invite"
                      type="password"
                      autoComplete="off"
                      aria-label="Invitation code"
                    />
                  </details>
                )}
                {user.verifyEmail && (
                  <label>
                    Email code · leave blank to request
                    <input
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      maxLength={6}
                      name="emailCode"
                    />
                  </label>
                )}
                {user.staffMfa && (
                  <details>
                    <summary>Staff authenticator</summary>
                    <input
                      aria-label="Authenticator code"
                      maxLength={6}
                      name="otp"
                      inputMode="numeric"
                    />
                  </details>
                )}
                {modal === "Sign in" && user.mail && (
                  <button
                    type="button"
                    className="link"
                    onClick={() => go("Recover")}
                  >
                    Forgot password?
                  </button>
                )}
                <p role="status">{err}</p>
                <button className="primary" disabled={busy}>
                  {modal}
                </button>
                <button
                  type="button"
                  className="link bottom"
                  disabled={busy}
                  onClick={() => {
                    H("");
                    O(modal === "Sign in" ? "Create account" : "Sign in");
                    if (user.googleOnly) setStaffEntry(false);
                  }}
                >
                  {modal === "Sign in" ? "Create account" : "Sign in"}
                </button>
              </form>
            )}
            {modal !== "Profile photo" && (
              <small className="authLinks">
                <a href="/privacy" target="_blank" rel="noopener">
                  Privacy
                </a>{" "}
                ·{" "}
                <a href="/terms" target="_blank" rel="noopener">
                  Study terms
                </a>
              </small>
            )}
          </section>
        </dialog>
      )}
      {tour >= 0 && page === "Dashboard" && (
        <Tour index={tour} step={step} close={stopTour} />
      )}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </div>
  );
}
class SectionBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section className="card pad" role="alert">
        <h1>This section couldn’t load</h1>
        <p>
          Check your connection and try again. You can also open another section
          from the menu.
        </p>
        <button className="primary" onClick={() => location.reload()}>
          Reload page
        </button>
      </section>
    ) : (
      this.props.children
    );
  }
}
const appRoot = createRoot(document.getElementById("root"));
const showLoading = setTimeout(
  () =>
    appRoot.render(
      <div className="bootWait">
        <Loading label="Opening BandPilot…" />
      </div>,
    ),
  240,
);
api("me")
  .finally(() => clearTimeout(showLoading))
  .then((me) => appRoot.render(<App me={me} />))
  .catch(() =>
    appRoot.render(
      <div className="app connectionError">
        <section className="card pad" role="alert">
          <h2>BandPilot couldn’t connect</h2>
          <p>Check your connection to load your study profile.</p>
          <button className="primary" onClick={() => location.reload()}>
            Try again
          </button>
        </section>
      </div>,
    ),
  );
const baseChecks = [
  [
    [
      "What is the current room rate?",
      "£85",
      "£70",
      "Seventy pounds was last year’s price. The speaker gives the current price after ‘now’.",
    ],
    [
      "Which direction will you face as you walk towards the café?",
      "West",
      "East",
      "Facing north, a left turn takes you west.",
    ],
    [
      "Which day do they finally agree on?",
      "Saturday",
      "Friday",
      "A tutorial rules out the first suggestion. Listen for the final confirmation.",
    ],
    [
      "How did the speaker travel today?",
      "Taxi",
      "Bicycle",
      "Cycling is the usual routine. Running late changed the choice today.",
    ],
    [
      "Complete the note with the correct form. They visited several ___.",
      "museums",
      "museum",
      "Listen for the final sound. Several requires a plural noun.",
    ],
    [
      "Which phrase introduces the different research approach?",
      "In contrast",
      "For instance",
      "In contrast signals the shift from individual to group work.",
    ],
    [
      "What are the last four digits of the reference?",
      "7449",
      "7499",
      "Double four means the digit four occurs twice.",
    ],
    [
      "Who supports Jane’s plan for the presentation?",
      "Lucy",
      "Tom",
      "Lucy says she is with Jane. Tom wants to start with the method.",
    ],
  ],
  [
    [
      "A paper describes how reefs form, grow and recover. What is its focus?",
      "The life of reefs",
      "Ocean travel",
      "All three actions relate to reef development.",
    ],
    [
      "Which clue would help locate a date quickly?",
      "1998",
      "the",
      "Numbers stand out on the page.",
    ],
    [
      "Sarah moved to London in 2020. Statement: Sarah enjoys London.",
      "Not Given",
      "False",
      "We know when she moved. We have no evidence about her feelings.",
    ],
    [
      "When the city planted trees along its busiest streets, summer temperatures dropped. Pedestrians found cooler routes and nearby homes needed less air conditioning. Which heading fits best?",
      "How trees cool cities",
      "Changes in household appliances",
      "Both examples describe cooling. Air conditioning is just one detail.",
    ],
    [
      "“The trial lasted three weeks.” Complete “The study ran for three ___.”",
      "weeks",
      "months",
      "Study and trial refer to the same thing.",
    ],
    [
      "“Mira studied bees. Jo studied birds.” Who researched insects?",
      "Mira",
      "Jo",
      "Bees are insects.",
    ],
    [
      "“Some argue the plan failed. I disagree.” The author thinks the plan failed.",
      "No",
      "Yes",
      "The author rejects the quoted view.",
    ],
    [
      "“The ship left from Sydney.” Where did it depart? One word.",
      "Sydney",
      "From Sydney",
      "Only the place name fits the limit.",
    ],
  ],
  [
    [
      "Which is a useful overview?",
      "Both groups grew, especially cyclists.",
      "In 2001, 14 people cycled.",
      "An overview identifies a major pattern.",
    ],
    [
      "A share rises from 20% to 30%. How large is the difference?",
      "10 percentage points",
      "10 percent growth",
      "Relative growth is 50%. The absolute change is ten points.",
    ],
    [
      "How would you start a formal complaint?",
      "I am writing about a delayed order.",
      "Hey, where is it?",
      "Be polite and state the purpose.",
    ],
    [
      "Where should the main position first appear?",
      "Introduction",
      "Last line only",
      "Make your argument clear early.",
    ],
    [
      "What follows a claim?",
      "A reason with an example",
      "An unrelated opinion",
      "Reasons show why the claim holds.",
    ],
    [
      "What does “discuss both views” require?",
      "Explain each side",
      "Only state your preference",
      "Give each perspective space.",
    ],
    [
      "Which word introduces a result?",
      "Therefore",
      "However",
      "However marks a contrast.",
    ],
    [
      "Which is correct?",
      "People think",
      "People thinks",
      "People takes a plural verb.",
    ],
  ],
  [
    [
      "Which is more specific?",
      "I live near the harbour.",
      "It is nice.",
      "Harbour gives a concrete detail.",
    ],
    [
      "What can extend a short response?",
      "A relevant example",
      "A repeated phrase",
      "Examples develop meaning.",
    ],
    [
      "What should you jot down?",
      "A few keywords",
      "An entire speech",
      "Preparation is limited to one minute.",
    ],
    [
      "Which word signals the end of a sequence?",
      "Finally",
      "Initially",
      "Initially refers to the beginning.",
    ],
    [
      "Which phrase introduces a reason?",
      "This is because",
      "On the other hand",
      "Because introduces a cause.",
    ],
    [
      "Which compares two choices directly?",
      "Trains cost less than taxis.",
      "I like trains.",
      "Than connects the two options.",
    ],
    [
      "Where is a natural pause?",
      "Between ideas",
      "Inside a word",
      "Pause at a meaning boundary.",
    ],
    [
      "Stress WHO in “Who went there?” What matters most?",
      "The person",
      "The time",
      "Stress directs attention to the missing person.",
    ],
  ],
];
const checks = baseChecks.map((row, i) =>
  row.concat(additions[i].map((x) => x.check)),
);
function TutorText({ value }) {
  return (
    <div dir="auto">
      {value
        .replace(/^#{1,5} +/gm, "")
        .replace(/^\* +/gm, "• ")
        .split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g)
        .map((s, i) =>
          i % 2 === 0 ? (
            s
          ) : s.startsWith("**") ? (
            <strong key={i}>{s.slice(2, -2)}</strong>
          ) : (
            <em key={i}>{s.slice(1, -1)}</em>
          ),
        )}
    </div>
  );
}
function Tutor({ title, user, d, go, save, open, requested }) {
  const focus = lessonFocus(d, requested);
  const prompt =
    "Help me with " +
    focus.skill +
    " — " +
    focus.title +
    ". Show one worked example, then ask me a similar question and wait for my answer.";
  const input = R();
  const [q, Q] = S(requested ? prompt : ""),
    [log, L] = S(d.chat || []),
    [language, Lang] = S(d.language || "English"),
    [role, Role] = S("Friendly teacher"),
    [error, Err] = S(""),
    [busy, B] = S(false);
  const [draft, Pending] = S(""),
    [partial, Partial] = S(""),
    thread = R(), follow = R(true),
    request = R();
  E(() => () => request.current?.abort(), []);
  function stopReply() {
    request.current?.abort();
    Q(draft);
    B(false);
    Partial("");
    Err("Reply stopped. Your question is ready to edit or resend.");
  }
  E(() => {
    const el = thread.current;
    if (el && follow.current) el.scrollTop = el.scrollHeight;
  }, [log, busy, partial]);
  async function send(s) {
    if (!s.trim() || busy) return;
    follow.current=true;stopSpeech();
    Err("");
    const controller = new AbortController();
    request.current = controller;
    Pending(s);
    Partial("");
    Q("");
    B(true);
    let reply;
    try {
      if (user.ai && (user.guestAI || user.email))
        reply = (
          await api(
            "ai",
            {
              text: JSON.stringify({
                target: d.target,
                track: d.track,
                language,
                role,
                bands: d.scores,
                studyContext: {
                  topic: focus.title,
                  skill: focus.skill,
                  lessonTip: focus.tip,
                  priority: focus.reason,
                },
                mistakes: d.mistakes.slice(0, 4).map((x) => x.title),
                conversation: log
                  .slice(-4)
                  .map(([a, b]) => [a.slice(0, 500), b.slice(0, 1800)]),
                question: s,
              }),
            },
            (part) => {
              if (!controller.signal.aborted) Partial((prev) => prev + part);
            },
            undefined,
            controller.signal,
          )
        ).text;
      else if (s === prompt)
        reply = focus.tip + " Open the lesson to try its worked example.";
      else {
        let n = lessons
          .flat()
          .map((x, i) => [
            s
              .toLowerCase()
              .split(/\W+/)
              .filter((w) => w.length > 3 && x.toLowerCase().includes(w))
              .length,
            i,
          ])
          .sort((a, b) => b[0] - a[0])[0];
        reply = n[0]
          ? tips.flat()[n[1]]
          : /listen/i.test(s)
            ? tips[0][2]
            : /writ|essay/i.test(s)
              ? tips[2][3]
              : /speak/i.test(s)
                ? tips[3][1]
                : /read/i.test(s)
                  ? tips[1][0]
                  : "Try a lesson topic such as “Matching Headings” or “Essay structure”. Free-form coaching requires a connected AI provider.";
      }
    } catch (e) {
      if (controller.signal.aborted) return;
      Err(e.message);
      Q(s);
      B(false);
      return;
    }
    if (controller.signal.aborted) return;
    const messages = [...log, [s, reply]].slice(-25);
    L(messages);
    save({ chat: messages, language });
    B(false);
  }
  return (
    <>
      {title}
      <section className="card coach">
        <div className="coachOptions">
          <div className="coachLabel">
            <span className="coachMark">
              <GraduationCap />
            </span>
            <div>
              <h1>BandPilot AI</h1>
              {user.ai && (user.guestAI||user.email) ? <small className="aiOnline">Online</small> : <small>Lesson guide</small>}
            </div>
          </div>
          {user.ai && (user.guestAI || user.email) ? (
            <div className="coachInputs">
              <label>
                Coach
                <select value={role} onChange={(e) => Role(e.target.value)}>
                  {[
                    "Friendly teacher",
                    "Examiner",
                    "Grammar coach",
                    "Writing mentor",
                    "Conversation partner",
                    "Study planner",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label>
                Explain in
                <select value={language} onChange={(e) => Lang(e.target.value)}>
                  {[
                    "English",
                    "Hindi",
                    "Urdu",
                    "Punjabi",
                    "Bengali",
                    "Arabic",
                    "French",
                    "Spanish",
                    "Chinese",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
          ) : user.ai ? (
            <button className="link bottom" onClick={() => open("Sign in")}>
              Sign in for AI coaching
            </button>
          ) : (
            <button className="link" onClick={() => user.email ? go("Help center") : open("Sign in")}>{user.email ? "Coaching help" : "Sign in for AI coaching"}</button>
          )}
          {log.length > 0 && (
            <button
              className="clearChat"
              title="Clear conversation"
              aria-label="Clear conversation"
              disabled={busy}
              onClick={() => {
                stopSpeech();follow.current=true;save({ chat: [] });
                L([]);
              }}
            >
              <RotateCcw />
            </button>
          )}
        </div>
        <div className="thread" role="region" aria-label="Tutor conversation" tabIndex={0} aria-live="polite" ref={thread}
          onScroll={e=>{const el=e.currentTarget;follow.current=el.scrollHeight-el.scrollTop-el.clientHeight<48}}>
          {user.email && user.ai && !user.localAI && <p className="coachNotice">Your questions, recent chat and study progress are shared with our AI provider. Leave out personal details. <a href="/privacy" target="_blank" rel="noopener">Privacy</a></p>}
        {requested && log.length > 0 && (
          <button className="link" onClick={() => go(focus.path)}>
            Return to {focus.title}
          </button>
        )}

          {!log.length && !busy && (
            <div className="starters">
              <Focus
                focus={focus}
                go={go}
                onAsk={() => {
                  Q(prompt);
                  input.current?.focus();
                }}
              />
              <h2>What would you like to practise?</h2>
              {[
                "Matching Headings",
                "Essay structure",
                "Spotting distractors",
                "Speaking Part 2",
              ].map((s, i) => (
                <button className="starter" key={s} onClick={() => send(s)}>
                  <StudyIcon kind={[1, 2, 0, 3][i]} />
                  <span>{s}</span>
                  <ArrowUpRight />
                </button>
              ))}
            </div>
          )}
          {log.map(([s, r], k) => (
            <div key={k} className="chatTurn">
              <div className="ask">{s}</div>
              <div className="reply">
                <span className="coachMark">
                  <GraduationCap />
                </span>
                <div>
                  <TutorText value={r.replace(/\bgroq\b/gi,"BandPilot AI")} />
                  <Playback text={r.replace(/\bgroq\b/gi,"BandPilot AI").replace(/[*#]/g,"")} language={language}/>
                </div>
              </div>
            </div>
          ))}
          {busy && (
            <div role="status" aria-label="Preparing a reply">
              <div className="ask">{draft}</div>
              {partial && (
                <div className="reply">
                  <span className="coachMark">
                    <GraduationCap />
                  </span>
                  <TutorText value={partial.replace(/\bgroq\b/gi,"BandPilot AI")} />
                </div>
              )}
              {user.localAI && !partial && (
                <p>
                  Local coaching can take several minutes. Stay here for the
                  answer or stop to edit your question.
                </p>
              )}
              <Motion name="typing" />
            </div>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send(q);
          }}
        >
          <input
            style={{ flex: 1, margin: 0 }}
            maxLength={3000}
            aria-label="Message tutor"
            ref={input}
            placeholder="Ask about a lesson"
            disabled={busy}
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          {busy ? (
            <button
              type="button"
              key="stop"
              className="primary"
              aria-label="Stop reply"
              title="Stop reply"
              onClick={stopReply}
            >
              <Square />
            </button>
          ) : (
            <button
              key="send"
              className="primary"
              aria-label="Send"
              disabled={!q.trim()}
            >
              <Send />
            </button>
          )}
        </form>
      </section>
    </>
  );
}
function Versions({ x, update, notify, working }) {
  const [rows, setRows] = S(null);
  const draft = x.status === "Draft";
  function apply(change) {
    update({ id: x.id, revision: x.revision, ...change })
      .then(() => notify("Draft saved"))
      .catch((e) => notify(e.message));
  }
  return (
    <details
      className="versionList"
      onToggle={(e) => {
        if (e.currentTarget.open && !rows)
          api("editor/" + x.id + "/history")
            .then(setRows)
            .catch((e) => {
              setRows(false);
              notify(e.message);
            });
      }}
    >
      <summary>
        {draft && !x.body.startsWith("@quiz ")
          ? "Edit draft & history"
          : "Version history"}{" "}
        · v{x.revision + 1}
      </summary>
      {draft && !x.body.startsWith("@quiz ") && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            apply({
              action: "edit",
              ...Object.fromEntries(new FormData(e.currentTarget)),
            });
          }}
        >
          <label>
            Lesson title
            <input
              name="title"
              required
              maxLength={180}
              defaultValue={x.title}
            />
          </label>
          <label>
            Lesson content
            <textarea
              name="body"
              required
              rows={6}
              maxLength={40000}
              defaultValue={x.body}
            />
          </label>
          <button className="primary" disabled={working}>
            Save changes
          </button>
        </form>
      )}
      {!draft && <p>Unpublish to edit or restore a version.</p>}
      {rows === null ? (
        <p>Loading history…</p>
      ) : !rows ? (
        <p>Reopen to retry.</p>
      ) : !rows.length ? (
        <p>No earlier versions.</p>
      ) : (
        rows.map((v) => (
          <div key={v.revision}>
            <span>
              <b>
                v{v.revision + 1} · {v.title}
              </b>
              <small>
                {v.status} · Archived{" "}
                {new Date(v.archived * 1000).toLocaleString()}
              </small>
            </span>
            {draft && (
              <button
                className="secondary"
                disabled={working}
                onClick={() => {
                  if (
                    confirm(
                      "Restore version " +
                        (v.revision + 1) +
                        " as a draft? Unsaved edits will be lost.",
                    )
                  )
                    apply({ action: "restore", version: v.revision });
                }}
              >
                Restore
              </button>
            )}
          </div>
        ))
      )}
    </details>
  );
}
function Editor({ lib, L, title, notify }) {
  const [working, setWorking] = S(false);
  async function update(data) {
    setWorking(true);
    try {
      await api("editor", data);
      L(await api("library"));
    } finally {
      setWorking(false);
    }
  }
  return (
    <>
      {title}
      <form
        className="card pad"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          update(Object.fromEntries(new FormData(form)))
            .then(() => {
              form.reset();
              notify("Draft saved");
            })
            .catch((e) => notify(e.message));
        }}
      >
        <label>
          Lesson title
          <input
            name="title"
            required
            maxLength={180}
            placeholder="Lesson title"
          />
        </label>
        <label>
          Lesson content
          <textarea name="body" rows={5} maxLength={40000} required />
        </label>
        <button className="primary" disabled={working}>
          Save draft
        </button>
      </form>
      <DrillBuilder {...{ api, L, notify }} />
      {lib.map((x) => (
        <section className="card pad bottom" key={x.id + ":" + x.revision}>
          <h3>{x.title}</h3>
          <Drill body={x.body} title={x.title} />
          <button
            className="secondary"
            disabled={working}
            onClick={() =>
              update({
                id: x.id,
                revision: x.revision,
                status: x.status === "Published" ? "Draft" : "Published",
              }).catch((e) => notify(e.message))
            }
          >
            {x.status === "Published" ? "Unpublish" : "Publish"}
          </button>
          <Versions {...{ x, working, update, notify }} />
        </section>
      ))}
    </>
  );
}
const norm = (x) =>
  String(x || "")
    .trim()
    .toLowerCase()
    .replace(/^the |^a |^an /, "")
    .replace(/[.,!]$/, "")
    .replace(/^(\d+)(st|nd|rd|th)$/, "$1")
    .replace("09:", "9:")
    .replace("9.15", "9:15")
    .replace(/^ten$/, "10")
    .replace(/^three$/, "3")
    .replace(/^seven$/, "7")
    .replace(/^five$/, "5");
function Recorder({ autoRead=false, prompt, onRecord, url, onBusy, expired, maxSeconds }) {
  const [rec, A] = S(false),
    [error, H] = S(""),
    [waiting, W] = S(false),
    r = R(),
    [start, Start] = S(0),
    [duration, Duration] = S(0),
    alive = R(true);
  E(() => {
    if (!rec) return;
    const timer = setInterval(() => {
      const t = Math.floor((Date.now() - start) / 1000);
      Duration(t);
      if ((expired || t >= maxSeconds) && r.current?.state === "recording") {
        r.current.stop();
        A(false);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [rec, start, expired, maxSeconds]);
  E(
    () => () => {
      alive.current = false;
      if (r.current?.state === "recording") r.current.stop();
      stopSpeech();
    },
    [],
  );
  async function record() {
    if (rec) {
      r.current.stop();
      A(false);
      return;
    }
    W(true);
    try {
      stopSpeech();
      let stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      let chunks = [],
        m = new MediaRecorder(stream);
      r.current = m;
      m.ondataavailable = (e) => chunks.push(e.data);
      m.onstop = () => {
        onBusy(false);
        stream.getTracks().forEach((t) => t.stop());
        if (alive.current)
          onRecord(URL.createObjectURL(new Blob(chunks, { type: m.mimeType })));
      };
      m.start();
      Start(Date.now());
      Duration(0);
      onBusy(true);
      A(true);
      H("");
    } catch {
      H("Microphone unavailable. Allow access or use written notes.");
    } finally {
      W(false);
    }
  }
  return (
    <>
      <div className="wrap">
        <Playback text={prompt} label="Hear question" disabled={rec||waiting||expired} auto={autoRead}/>
        <button className="primary" disabled={waiting} onClick={record}>
          {rec ? (
            <>
              <Square />
              <span>Stop recording</span> {time(duration)}
            </>
          ) : (
            <>
              <Mic />
              Record answer
            </>
          )}
        </button>
      </div>
      <p>
        {error ||
          "Stop recording before moving on. Recordings are available for replay until you leave."}
      </p>
      {url && <audio src={url} controls />}
    </>
  );
}
function Exam({
  i,
  mode,
  part,
  d,
  finish,
  save,
  go,
  user,
  notify,
  form,
  papers,
}) {
  const timed = mode === "full" || mode === "exam",
    track =
      form?.track || d.drafts[i + "-" + mode + "-" + part]?.track || d.track,
    seqKey = mode + ":" + track + ":" + part,
    results = d.paperScores?.[seqKey] || [],
    general = track === "General Training",
    prompts = form?.prompts || (timed ? interview : shortPrompts),
    cue = timed ? 8 : 3,
    writing =
      form?.writing ||
      (timed ? [tasks[0], tasks[general ? 3 : 1], tasks[2]] : shortWriting),
    table =
      form?.table ||
      (timed
        ? chart
        : [
            ["Travel", "2000", "2020"],
            ["Bus", "25%", "35%"],
            ["Car", "60%", "40%"],
            ["Bike", "15%", "25%"],
          ]),
    id = i + "-" + mode + "-" + part,
    practice = mode === "practice",
    quick = mode === "quick",
    full = mode === "full" || quick,
    data = timed
      ? i === 0
        ? form?.listening || papers.listening
        : form?.reading || (general ? papers.general : papers.academic)
      : i === 0
        ? listening
        : [...passages, readingCheck];
  const all = data.flatMap((x) => x.qs),
    questions = quick ? all.slice(0, 5) : practice ? data[part].qs : all;
  const total =
      i < 2
        ? questions.length
        : i === 2
          ? quick
            ? 1
            : 2
          : quick
            ? 2
            : prompts.length,
    limit = quick ? [300, 300, 600, 180][i] : [1800, 3600, 3600, 840][i];
  const outdated = form && d.drafts[id] && !d.drafts[id].edition && i !== 2;
  const draft = outdated ? {} : d.drafts[id] || {},
    [at, N] = S(draft.at || 0),
    [ans, A] = S(draft.ans || {}),
    [flags, F] = S(draft.flags || {}),
    [notes, Z] = S(draft.notes || ""),
    [played, G] = S(draft.played || []),
    [deadline, J] = S(draft.deadline || 0),
    [clock, C] = S(() => Date.now() + (user.clockOffset || 0)),
    [confirm, Xx] = S(false),
    [report, V] = S(null),
    [busy, B] = S(false),
    [urls, U] = S({}),
    [size, D] = S(draft.largeText ? 21 : 17),
    [prep, Pr] = S(0),
    [mark, M] = S(draft.mark || ""),
    [running, Run] = S(false),
    [recording, Rec] = S(false);
  const playback = R(draft.playback || 0),
    [playingPart, PP] = S(draft.playingPart || 0),
    examVolume = R(1),
    voiceJobs = R({}),
    [writingConsent, WC] = S(false);
  const continuous = i === 0 && timed;
  const [guided, Guide] = S(!!draft.guided && i === 3 && timed),
    [autoRead, Auto] = S(!!draft.autoRead && i === 3),
    [consent, Consent] = S(false),
    [spoken, Spoken] = S({}),
    [savedGrade, SG] = S(false),
    [rubric, Rub] = S(Array(i === 2 ? 8 : 4).fill(""));
  const audio = R(),
    lock = R(false),
    rev = R([]);
  async function assess(k, x) {
    if (!consent) return;
    const token = Symbol();
    voiceJobs.current[k] = token;
    Spoken((prev) => ({ ...prev, [k]: "pending" }));
    try {
      let buffer = await (await fetch(x)).arrayBuffer(),
        ctx = new AudioContext();
      let clip;
      try {
        clip = await ctx.decodeAudioData(buffer);
      } finally {
        await ctx.close();
      }
      const render = new OfflineAudioContext(
          1,
          Math.ceil(Math.min(clip.duration, 125) * 16000),
          16000,
        ),
        src = render.createBufferSource();
      src.buffer = clip;
      src.connect(render.destination);
      src.start();
      let arr = (await render.startRendering()).getChannelData(0),
        bytes = new ArrayBuffer(44 + arr.length * 2),
        v = new DataView(bytes);
      for (const [at, s] of [
        [0, "RIFF"],
        [8, "WAVEfmt "],
        [36, "data"],
      ])
        for (let j = 0; j < s.length; j++) v.setUint8(at + j, s.charCodeAt(j));
      for (let [idx, t] of [
        [4, bytes.byteLength - 8],
        [16, 16],
        [24, 16000],
        [28, 32000],
        [40, bytes.byteLength - 44],
      ])
        v.setUint32(idx, t, true);
      for (let [idx, t] of [
        [20, 1],
        [22, 1],
        [32, 2],
        [34, 16],
      ])
        v.setUint16(idx, t, true);
      arr.forEach((a, j) =>
        v.setInt16(44 + j * 2, Math.min(1, Math.max(-1, a)) * 32767, true),
      );
      let str = "";
      for (let j = 0; j < bytes.byteLength; j += 16384)
        str += String.fromCharCode(
          ...new Uint8Array(bytes.slice(j, j + 16384)),
        );
      let result = await api("voice", { audio: btoa(str), prompt: prompts[k] });
      const metrics = speechCheck(result.transcript, arr.length / 16000);
      if (voiceJobs.current[k] === token)
        Spoken((prev) => ({ ...prev, [k]: { ...result, metrics } }));
    } catch {
      if (voiceJobs.current[k] === token)
        Spoken((prev) => ({ ...prev, [k]: null }));
      notify("Audio review unavailable. Recording retained for playback.");
    }
  }
  async function begin() {
    if (busy) return;
    B(true);
    try {
      let now = Date.now(),
        end = now + limit * 1000;
      if (user.email && !practice) {
        const session = await api("attempt", { id });
        now = session.now;
        end = session.deadline;
        skew.current = now - Date.now();
      }
      C(now);
      J(end);
    } catch {
      notify("Unable to start. Check your connection and sign in again.");
    } finally {
      B(false);
    }
  }
  // Practice can span multiple visits. Only count visible study time.
  const spent = R(Number.isFinite(draft.activeMs) ? draft.activeMs : 0);
  const activeSince = R(null);
  const activeMs = () =>
    spent.current +
    (activeSince.current === null
      ? 0
      : performance.now() - activeSince.current);
  E(() => {
    if (!practice || !deadline || report || busy) return;
    function pause() {
      spent.current = activeMs();
      activeSince.current = null;
    }
    function update() {
      pause();
      if (!document.hidden) activeSince.current = performance.now();
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      pause();
      document.removeEventListener("visibilitychange", update);
    };
  }, [practice, deadline, report, busy]);
  const skew = R(user.clockOffset || 0);
  const left = Math.max(0, Math.ceil((deadline - clock) / 1000)),
    q = questions[at],
    p = q?.part || 0,
    task =
      i === 2
        ? writing[at === 0 && track === "General Training" ? 2 : at]
        : prompts[at];

  const elapsed = limit - left;
  const phase =
    elapsed < 270
      ? 0
      : elapsed < 330
        ? 1
        : elapsed < 450
          ? 2
          : elapsed < 480
            ? 3
            : 4;
  const phaseEnd = [270, 330, 450, 480, 840],
    phaseLabel = [
      "Interview",
      "Prepare",
      "Long turn",
      "Follow-up",
      "Discussion",
    ];
  const segmentStart = [0, cue, cue, cue + 1, cue + 2][phase],
    segmentEnd = [cue - 1, cue, cue, cue + 1, total - 1][phase];
  const allowed = (k) => !guided || (k >= segmentStart && k <= segmentEnd);
  E(() => {
    if (!guided || !deadline || report || busy || recording) return;
    if (!allowed(at)) {
      N(segmentStart);
      Xx(false);
    }
    if (phase === 1) Pr(deadline - 510000);
  }, [phase, guided, recording, deadline, report, busy]);
  const count = (x) => (x?.trim() ? x.trim().split(/\s+/).length : 0);
  E(() => {
    let t = setInterval(() => C(Date.now() + skew.current), 1000);
    return () => {
      clearInterval(t);
      rev.current.forEach((x) => URL.revokeObjectURL(x));
    };
  }, []);
  E(() => {
    if (
      !practice &&
      deadline &&
      !left &&
      !report &&
      !busy &&
      !recording &&
      !Object.values(spoken).includes("pending")
    )
      submit();
  }, [clock, deadline]);
  function persistExam() {
    if (!deadline || report || lock.current) return;
    save({
      drafts: {
        ...d.drafts,
        [id]: {
          edition: 2,
          at,
          ans,
          flags,
          notes,
          played,
          deadline,
          activeMs: practice ? activeMs() : undefined,
          largeText: size === 21,
          mark,
          playingPart,
          playback: playback.current,
          track,
          guided,
          autoRead,
        },
      },
    });
  }
  const flushExam = useDraftFlush(
    deadline && !report && !busy ? persistExam : null,
    [
      deadline,
      at,
      ans,
      flags,
      notes,
      played,
      mark,
      size,
      report,
      busy,
      playingPart,
      guided,
      autoRead,
    ],
    200,
  );
  function leave() {
    flushExam();
    go(timed || quick ? "Mock tests" : "Practice");
  }
  E(() => {
    if (i === 0 && deadline && !report && !confirm) {
      const item = document.querySelectorAll(".listeningItem")[at % 10];
      if (item?.contains(document.activeElement)) return;
      const el =
        item?.querySelector("input:checked") || item?.querySelector("input");
      if (el && document.activeElement !== el) {
        el.scrollIntoView({ block: "nearest" });
        el.focus({ preventScroll: true });
      }
    }
  }, [at, deadline, report, confirm]);
  E(() => {
    if (continuous && deadline && !report && !busy && playingPart < 4) {
      const a = audio.current;
      if (!a) return;
      a.volume = examVolume.current;
      if (playback.current) a.currentTime = playback.current;
      play();
    }
  }, [playingPart, deadline]);
  E(() => {
    if (!continuous || !deadline || report || busy) return;
    const t = setInterval(() => {
      if (audio.current && !audio.current.paused) {
        playback.current = audio.current.currentTime;
        persistExam();
      }
    }, 5000);
    return () => clearInterval(t);
  }, [
    continuous,
    deadline,
    report,
    busy,
    playingPart,
    ans,
    at,
    flags,
    notes,
    played,
    mark,
    size,
  ]);
  E(() => {
    let reader = document.querySelector(".reader");
    if (reader) reader.scrollTop = 0;
  }, [p]);
  function play() {
    if (!audio.current) return;
    audio.current
      .play()
      .then(() => {
        Run(true);
        if (!continuous && !played.includes(p)) G([...played, p]);
      })
      .catch(() => notify("Audio could not play. Check device settings."));
  }
  async function submit() {
    if (lock.current) return;
    flushExam();
    lock.current = true;
    // Freeze the duration before assessment so provider latency is excluded.
    const duration = practice
      ? activeMs()
      : Math.min(
          limit * 1000,
          Date.now() + skew.current - (deadline - limit * 1000),
        );
    const studied = Math.max(1, Math.ceil(duration / 60000));
    B(true);
    audio.current?.pause();
    if (user.email && !practice)
      api("attempt", { id, submit: true }).catch(() =>
        notify("Unable to close server timer."),
      );
    const criteria = [],
      pace = [];
    let score = 0,
      summary = "",
      review = "",
      extra = {},
      mistakes = [],
      correct = 0;
    if (i < 2) {
      questions.forEach(({ a, q, part, why }, k) => {
        let ok = timed
          ? correctAnswer(questions[k], ans[k])
          : norm(ans[k]) === norm(a);
        if (ok) correct++;
        let text =
          k +
          1 +
          ". " +
          q +
          " — " +
          (ans[k] || "Blank") +
          " " +
          (ok ? "✓" : " · Answer: " + a);
        review += text + (why ? "\n" + why : "") + "\n";
        if (!ok)
          mistakes.push({
            title: q,
            review: text + "\n\n" + (why || data[part].text),
            page: timed ? "Mock tests" : "Test/" + i + "/practice/" + part,
          });
      });
      score =
        total === 40
          ? band(correct, i === 1 && track === "General Training")
          : 0;
      summary =
        correct +
        " / " +
        total +
        " correct" +
        (score ? " · Estimated band " + score.toFixed(1) : "");
    } else if (i === 2) {
      let results = [];
      for (let n = 0; n < total; n++) {
        let text = ans[n] || "",
          words = count(text),
          need = n ? 250 : 150,
          paragraphs = text.split(/\n+/).filter((x) => x.trim()).length;
        review +=
          "Task " +
          (n + 1) +
          " · " +
          words +
          (words === 1 ? " word · " : " words · ") +
          paragraphs +
          (paragraphs === 1 ? " paragraph\n" : " paragraphs\n") +
          (words < need
            ? "Aim for at least " + need + " words. "
            : "Length target reached. ") +
          (paragraphs < 3
            ? "Separate the main points into paragraphs. "
            : "Check that each paragraph develops one clear point. ") +
          "\n";
        if (
          writingConsent &&
          user.ai &&
          (user.guestAI || user.email) &&
          words >= 40
        )
          try {
            let a = await api("grade", {
              track: track,
              task: n + 1,
              essay: text,
              prompt:
                writing[n === 0 && general ? 2 : n] +
                (n === 0 && !general ? " " + JSON.stringify(table) : ""),
            });
            if (
              a.scores.length === 4 &&
              a.scores.every((x) => typeof x === "number" && x >= 0 && x <= 9)
            ) {
              results.push(a.scores.reduce((x, y) => x + y) / 4);
              criteria.push({
                name: "Task " + (n + 1),
                scores: a.scores,
                labels: [
                  n ? "Task response" : "Task achievement",
                  "Coherence and cohesion",
                  "Lexical resource",
                  "Grammar",
                ],
              });
              review +=
                "Task / coherence / vocabulary / grammar: " +
                a.scores.join(" / ") +
                "\n" +
                a.feedback +
                "\n";
            } else review += a.feedback + "\n";
          } catch (e) {
            review += "AI assessment unavailable. " + e.message + "\n";
          }
        review += "\n" + text + "\n\n";
      }
      if (results.length === 2)
        score = Math.round(((results[0] + 2 * results[1]) * 2) / 3) / 2;
      summary = score
        ? "Estimated band " + score.toFixed(1)
        : quick
          ? "Writing check complete"
          : "Response saved · Band pending assessment";
    } else {
      summary =
        Object.keys(urls).length +
        (Object.keys(urls).length === 1 ? " recording" : " recordings") +
        (quick ? " · Speaking check complete" : " · Band pending assessment");
      review =
        "Replay your answers before leaving. Check clarity, fluency, vocabulary and grammar.\n\n" +
        Object.entries(ans)
          .map(([n, s]) => prompts[n] + "\n" + s)
          .join("\n");
    }
    if (i === 3 && consent) {
      review +=
        "\n" +
        Object.entries(spoken)
          .map(
            ([k, v]) =>
              "Question " +
              (+k + 1) +
              " · " +
              prompts[k] +
              "\n" +
              (v?.feedback || "Assessment unavailable."),
          )
          .join("\n\n");
      for (const [index, result] of Object.entries(spoken)) {
        if (result?.metrics)
          pace.push({ name: "Question " + (+index + 1), ...result.metrics });
      }
      score = voiceBand(spoken, cue);
      if (score) summary = "Estimated band " + score.toFixed(1);
      else
        review +=
          user.provider === "Groq"
            ? "\nTranscript feedback excludes pronunciation and band scoring. Use the self-rating guide."
            : "\nAn estimate needs assessable responses across all three parts, including the long turn.";
    }
    let scores = [...d.scores];
    if (score || timed) scores[i] = score || null;
    if (quick && i < 2) {
      extra.diagnostic = { ...(i === 0 ? {} : d.diagnostic), [i]: correct };
      extra.focus = i === 0 || correct <= (d.diagnostic?.[0] ?? 5) ? i : 0;
    }
    if (full) {
      let seq = i === 0 ? [] : [...results];
      seq[i] = score;
      extra.sequence = seq;
      extra.paperScores = { ...d.paperScores, [seqKey]: seq };
      extra.paperSelf = {
        ...d.paperSelf,
        [seqKey]: i === 0 ? false : d.paperSelf?.[seqKey],
      };
    }
    if (timed && i < 2) {
      const groups = data.map(
        (x, n) =>
          x.title +
          " · " +
          questions.filter((q, k) => q.part === n && correctAnswer(q, ans[k]))
            .length +
          "/" +
          x.qs.length,
      );
      review = groups.join("\n") + "\n\n" + review;
    }
    let drafts = { ...d.drafts };
    delete drafts[id];
    let title =
      skills[i] +
      " · " +
      (form
        ? track + " " + form.label + " · "
        : practice && i < 2
          ? data[part].title + " · "
          : "") +
      summary;
    finish(title, studied, {
      ...extra,
      drafts,
      scores,
      log: [
        {
          title,
          min: studied,
          date: day(),
          stats: {
            timed,
            skill: i,
            score,
            track: track,
            parts:
              timed && i < 2
                ? data.map((x, n) => ({
                    title: x.title,
                    count: x.qs.length,
                    correct: questions.filter(
                      (q, k) => q.part === n && correctAnswer(q, ans[k]),
                    ).length,
                  }))
                : [],
          },
          review,
        },
        ...d.log,
      ].slice(0, 150),
      mistakes: [...mistakes, ...d.mistakes].slice(0, 100),
    });
    V({ summary, review, score, criteria, pace });
    B(false);
  }
  if (report)
    return (
      <section className="card pad bottom">
        <h3>{skills[i]} results</h3>
        <small>
          {track} {form?.label} · {date()}
        </small>
        <h1>
          {savedGrade
            ? "Self-assessed band " + d.scores[i].toFixed(1)
            : report.summary}
        </h1>
        {quick && i === 3 && (
          <div className="note">
            Listening {d.diagnostic?.[0] ?? "—"}/5 · Reading{" "}
            {d.diagnostic?.[1] ?? "—"}/5
            <br />
            Start with {skills[d.focus]} and complete the longer tests for a
            stronger baseline.
            <br />
            <button className="link" onClick={() => go("Skill/" + d.focus)}>
              Open lessons <ArrowRight />
            </button>
          </div>
        )}
        {full && !quick && i === 3 && (
          <section className="note">
            {skills.map((name, k) => (
              <div key={name} className="row">
                <b>{name}</b>
                {results[k] ? results[k].toFixed(1) : "Awaiting assessment"}
              </div>
            ))}
          </section>
        )}
        {full && !quick && i === 3 && (
          <p>
            {d.paperSelf?.[seqKey]
              ? "Mixed self-assessment"
              : "Overall estimate"}{" "}
            {overall(results)}
            {overall(results) === "—" && " · Four assessed modules required."}
          </p>
        )}
        <p>
          {timed
            ? "Independent practice estimate. Only an official test can award an IELTS result."
            : "Short practice sets do not predict an official result."}
        </p>
        <div className="wrap">
          {i === 2 && (
            <button
              className="secondary"
              onClick={() => {
                save({
                  drafts: {
                    ...d.drafts,
                    [id]: { edition: 2, ans, at: 0, track },
                  },
                });
                V(null);
                lock.current = false;
                J(0);
                N(0);
                Xx(false);
              }}
            >
              Revise draft
            </button>
          )}
          {form &&
            mode === "full" &&
            i === 2 &&
            !report.score &&
            !savedGrade && (
              <p>
                Save a writing rating below before continuing if you want an
                overall band.
              </p>
            )}
          {full && i < 3 && (
            <button
              className="primary"
              onClick={() => go("Test/" + (i + 1) + "/" + mode + "/" + part)}
            >
              Continue to {skills[i + 1]} <ArrowRight />
            </button>
          )}
          {practice && (
            <button className="primary" onClick={() => go("Practice")}>
              More practice <ArrowRight />
            </button>
          )}
          <button className="secondary" onClick={() => go("Progress")}>
            View progress
          </button>
          <button className="secondary" onClick={() => go("Dashboard")}>
            Dashboard
          </button>
          <button className="link" onClick={() => print()}>
            <Printer />
            Print or save PDF
          </button>
        </div>
        <SkillReview {...report} />
        {Object.entries(urls).map(([k, x]) => (
          <div key={k}>
            <p>{prompts[k]}</p>
            <audio controls src={x} />
          </div>
        ))}{" "}
        {i > 1 && !report.score && !quick && (
          <details className="rubric" open={!!form}>
            <summary>Enter a self-assessment</summary>
            <p>
              Use your own assessment or an instructor’s ratings. These scores
              are self-reported.
            </p>
            <a
              className="credit"
              target="_blank"
              rel="noreferrer"
              href={
                "https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-" +
                (i === 2 ? "writing" : "speaking") +
                "-band-descriptors.pdf"
              }
            >
              Check the official band descriptors (PDF) ↗
            </a>
            {(i === 2
              ? [1, 2].flatMap((n) =>
                  [
                    n === 1 ? "Task achievement" : "Task response",
                    "Coherence and cohesion",
                    "Lexical resource",
                    "Grammar",
                  ].map((x) => "Task " + n + " · " + x),
                )
              : [
                  "Fluency and coherence",
                  "Lexical resource",
                  "Grammar",
                  "Pronunciation",
                ]
            ).map((s, k) => (
              <label key={k}>
                {s}
                <select
                  value={rubric[k]}
                  onChange={(e) =>
                    Rub(rubric.map((v, l) => (l === k ? e.target.value : v)))
                  }
                >
                  <option value="">Choose band</option>
                  {Array.from({ length: 17 }, (_, n) => (
                    <option key={n}>{1 + n / 2}</option>
                  ))}
                </select>
              </label>
            ))}
            <button
              className="secondary"
              disabled={rubric.includes("")}
              onClick={() => {
                let scores = [...d.scores],
                  sequence = [...results];
                const average = (start) =>
                  rubric
                    .slice(start, start + 4)
                    .reduce((sum, x) => sum + Number(x), 0) / 4;
                scores[i] =
                  Math.round(
                    2 *
                      (i === 2
                        ? (average(0) + 2 * average(4)) / 3
                        : average(0)),
                  ) / 2;
                if (full) sequence[i] = scores[i];
                save({
                  scores,
                  sequence,
                  self: true,
                  ...(full
                    ? {
                        paperScores: { ...d.paperScores, [seqKey]: sequence },
                        paperSelf: { ...d.paperSelf, [seqKey]: true },
                      }
                    : {}),
                });
                SG(true);
              }}
            >
              Save rating
            </button>
            {savedGrade && <p>Rating saved · {d.scores[i]}</p>}
          </details>
        )}
        <h2 className="bottom">Review</h2>
        {form && i === 2 && (
          <div className="note">
            <b>Task 1</b>
            <p>{form.notes[0]}</p>
            <b>Task 2 · One possible approach</b>
            <p>{form.notes[1]}</p>
          </div>
        )}
        {form && i === 3 && (
          <div className="note">
            Replay your long turn. Did you give a specific example of{" "}
            {form.prompts[8].split(".")[0].slice(9)}? For the discussion, try
            answering “{prompts[10]}” with a reason, an example and a
            contrasting case.
          </div>
        )}
        {i >= 2 && (
          <RequestReview
            {...{
              api,
              notify,
              user,
              i,
              score: report.score,
              review: report.review,
              go,
            }}
          />
        )}
        {form && i < 2 ? (
          <AnswerReview {...{ questions, ans, correctAnswer, data }} />
        ) : (
          <p style={{ whiteSpace: "pre-wrap" }}>{report.review}</p>
        )}
        {i < 2 &&
          data
            .filter((x, n) => questions.some((q) => q.part === n))
            .map((x) => (
              <details key={x.title}>
                <summary>
                  {x.title} · {i === 0 ? "Transcript" : "Passage"}
                </summary>
                {i === 0 && (
                  <audio
                    controls
                    src={x.src || "/" + data.indexOf(x) + ".mp3"}
                  />
                )}
                <p style={{ whiteSpace: "pre-line" }}>{x.text}</p>
                <Credit section={x} />
              </details>
            ))}
      </section>
    );
  if (!deadline)
    return (
      <>
        <button className="link" onClick={leave}>
          <ChevronLeft />
          Back
        </button>
        <section className="card pad bottom">
          <h3>
            IELTS {track} {form?.label} ·{" "}
            {mode === "practice"
              ? "Practice"
              : quick
                ? "Diagnostic"
                : "Timed test"}
          </h3>
          <h1>{practice && i === 1 ? data[part].title : skills[i]}</h1>
          <p>
            {total}{" "}
            {i === 2
              ? total === 1
                ? "task"
                : "tasks"
              : total === 1
                ? "question"
                : "questions"}{" "}
            · {practice ? "Untimed" : limit / 60 + " minutes"}
          </p>
          <p>
            {
              [
                practice
                  ? "Play each recording as needed. Use one word or a number for each answer."
                  : timed
                    ? "The four parts play once, in order. Choose an option or enter one word or a number. Use the time remaining on the 30-minute clock to check your answers."
                    : "Play each section once. Each new part has its own recording. Use one word or a number for each answer. Finish the recording before changing parts.",
                "Choose the best option or enter one word or a number. Select passage text to highlight it.",
                quick
                  ? "Use the ten minutes to practise Task 1. Give a clear response to the prompt. This short check does not produce a writing band."
                  : "Allow 20 minutes for Task 1 and 40 minutes for Task 2. Task 2 carries double weight.",
                quick
                  ? "Record answers to two short questions. Give a reason or an example for each answer."
                  : "Record your answers with your microphone. For Part 2, prepare for a minute and speak for up to two minutes.",
              ][i]
            }
          </p>
          {timed && <Equipment Recorder={Recorder} />}
          {i === 2 &&
            [0, 1].slice(0, total).map((k) => (
              <HistoryPanel
                key={k}
                d={d}
                id={"exam/" + track + "/" + id + "/" + k}
                value={ans[k]}
                restore={(text) => {
                  const updated = { ...ans, [k]: text };
                  A(updated);
                  save({
                    drafts: {
                      ...d.drafts,
                      [id]: { ...draft, edition: 2, track, ans: updated },
                    },
                  });
                }}
              />
            ))}
          {i === 3 && (
            <p>
              Recording requires microphone permission. Audio is discarded
              locally when you leave.
            </p>
          )}
          {i === 3 && timed && (
            <label>
              <input
                type="checkbox"
                checked={guided}
                onChange={(e) => {
                  Guide(e.target.checked);
                  Auto(e.target.checked);
                }}
              />
              Guided interview · automatic part changes and one minute of
              preparation
            </label>
          )}
          {i === 3 && (
            <label>
              <input
                type="checkbox"
                checked={autoRead}
                onChange={(e) => Auto(e.target.checked)}
              />
              Read each question aloud automatically
            </label>
          )}
          {i >= 2 && !user.ai && (
            <p>
              {quick
                ? "AI feedback is offline. You can still complete this check."
                : "AI scoring is offline. You can still practise and enter a self-assessment."}
            </p>
          )}
          {i >= 2 && user.ai && !user.guestAI && !user.email && (
            <p>Sign in before starting for AI assessment.</p>
          )}
          {i === 2 && user.ai && (user.guestAI || user.email) && (
            <label>
              <input
                type="checkbox"
                checked={writingConsent}
                onChange={(e) => WC(e.target.checked)}
              />
              {user.localAI
                ? "Review my writing on the BandPilot server"
                : "Send my writing to " +
                  "our AI provider" +
                  " for scores and corrections"}
            </label>
          )}
          {i === 3 && user.ai && (user.guestAI || user.email) && (
            <label>
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => Consent(e.target.checked)}
              />
              {user.localAI
                ? "Review my recordings on the BandPilot server"
                : user.provider === "Groq"
                  ? "Send recordings to our AI provider for transcription and language feedback. No pronunciation or band score."
                  : "Send my recordings to OpenAI for practice feedback"}{" "}
              (first 125 seconds per answer)
            </label>
          )}
          <div className="wrap">
            <button className="primary" disabled={busy} onClick={begin}>
              Start {skills[i].toLowerCase()} <Play />
            </button>
          </div>
        </section>
      </>
    );
  const passage = data[p]?.text || "";
  const highlight =
    typeof mark === "string"
      ? { start: passage.indexOf(mark), text: mark, part: p }
      : mark;
  const selectedText =
    highlight?.part === p &&
    highlight.start >= 0 &&
    typeof highlight.text === "string" &&
    passage.startsWith(highlight.text, highlight.start)
      ? highlight.text
      : "";

  return (
    <>
      {continuous && playingPart < 4 && (
        <audio
          key={playingPart}
          ref={audio}
          src={data[playingPart].src}
          onVolumeChange={(e) => {
            examVolume.current = e.currentTarget.volume;
          }}
          onError={() => Run(false)}
          onTimeUpdate={(e) => {
            playback.current = e.target.currentTime;
          }}
          onPause={() => Run(false)}
          onEnded={() => {
            Run(false);
            playback.current = 0;
            PP(playingPart + 1);
            if (playingPart < 3) N((playingPart + 1) * 10);
          }}
        />
      )}
      <div className="row testbar">
        <button aria-label="Save and leave" onClick={leave}>
          <X />
        </button>
        <h3>{skills[i]}</h3>
        {i === 2 && (user.guestAI || user.email) && user.ai && (
          <label>
            <input
              type="checkbox"
              checked={writingConsent}
              onChange={(e) => WC(e.target.checked)}
            />
            BandPilot AI review
          </label>
        )}
        {i === 3 && (user.guestAI || user.email) && user.ai && !consent && (
          <button
            className="link"
            onClick={() => {
              if (
                window.confirm(
                  user.localAI
                    ? "Review new recordings on this server?"
                    : "Send new recordings to " +
                        "our AI provider" +
                        " for feedback?",
                )
              )
                Consent(true);
            }}
          >
            Enable audio review
          </button>
        )}
        {guided && (
          <button
            className="link"
            title="Switch to free navigation"
            onClick={() => Guide(false)}
          >
            {phaseLabel[phase]} · {time(phaseEnd[phase] - elapsed)} <X />
          </button>
        )}
        <b>{practice ? "Practice" : time(left)}</b>
        <button
          className="primary"
          disabled={busy || recording}
          onClick={() => Xx(true)}
        >
          Submit
        </button>
      </div>
      {confirm || busy ? (
        <section className="card pad">
          {busy && <Motion name="typing" />}
          <h2>
            {busy
              ? i === 2 && writingConsent && user.ai
                ? "Reviewing your writing…"
                : "Saving results…"
              : "Submit this section?"}
          </h2>
          <p>
            {
              Array.from(
                { length: total },
                (_, k) => ans[k]?.trim() || urls[k],
              ).filter(Boolean).length
            }{" "}
            of {total} answered · {Object.values(flags).filter(Boolean).length}{" "}
            flagged
          </p>
          {Object.values(spoken).includes("pending") && (
            <p role="status">Finishing your audio assessment…</p>
          )}
          {!busy && (
            <div className="wrap">
              <button
                className="primary"
                disabled={
                  Object.values(spoken).includes("pending") || recording
                }
                onClick={submit}
              >
                Submit now
              </button>
              <button className="secondary" onClick={() => Xx(false)}>
                Keep working
              </button>
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="two testarea">
            <section className="card pad reader">
              {i < 2 ? (
                <>
                  <h2>
                    {!practice && <>Part {p + 1} · </>}
                    {data[p].title}
                  </h2>
                  {i === 0 ? (
                    <>
                      {continuous ? (
                        <>
                          {playingPart < 4 ? (
                            <ExamAudio
                              key={playingPart}
                              audio={audio}
                              part={playingPart}
                              track={data[playingPart]}
                              running={running}
                              play={play}
                            />
                          ) : (
                            <p>Recording complete · Check your answers</p>
                          )}
                          <p>
                            Choose one option where shown. For each blank, use
                            one word or a number.
                          </p>
                        </>
                      ) : (
                        <>
                          <p>Listen and complete the notes.</p>
                          <audio
                            key={p}
                            ref={audio}
                            src={"/" + p + ".mp3"}
                            controls={practice}
                            onEnded={() => Run(false)}
                          />
                          {!practice && (
                            <button
                              className="primary"
                              disabled={played.includes(p)}
                              onClick={play}
                            >
                              <Play />
                              {running
                                ? "Playing…"
                                : played.includes(p)
                                  ? "Played"
                                  : "Play recording"}
                            </button>
                          )}
                          {practice && (
                            <details>
                              <summary>Read transcript</summary>
                              <p>{data[p].text}</p>
                            </details>
                          )}
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="wrap">
                        <button
                          className="secondary readingSize"
                          aria-label="Large passage text"
                          aria-pressed={size === 21}
                          onClick={() => D(size === 17 ? 21 : 17)}
                        >
                          Aa
                        </button>
                        <button
                          className="link"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            const selection = window.getSelection();
                            const value = selection?.toString().trim();
                            const source =
                              document.querySelector(".reader .reading");
                            if (
                              !value ||
                              !source?.contains(selection.anchorNode) ||
                              !source.contains(selection.focusNode)
                            )
                              return notify(
                                "Select words in the passage first.",
                              );
                            const range = selection.getRangeAt(0);
                            const before = document.createRange();
                            before.selectNodeContents(source);
                            before.setEnd(
                              range.startContainer,
                              range.startOffset,
                            );
                            const str = range.toString();
                            const start =
                              before.toString().length +
                              str.length -
                              str.trimStart().length;
                            M({ part: p, start, text: str.trim() });
                            selection.removeAllRanges();
                          }}
                        >
                          <Highlighter />
                          Highlight
                        </button>
                        {selectedText && (
                          <button onClick={() => M("")}>Clear</button>
                        )}
                      </div>
                      <div
                        className="reading bottom"
                        style={{ fontSize: size }}
                      >
                        {selectedText ? (
                          <>
                            {passage.slice(0, highlight.start)}
                            <mark>{selectedText}</mark>
                            {passage.slice(
                              highlight.start + selectedText.length,
                            )}
                          </>
                        ) : (
                          passage
                        )}
                      </div>
                      <Credit section={data[p]} />
                    </>
                  )}
                </>
              ) : (
                <>
                  <h2>
                    {i === 2
                      ? "Writing Task " + (at + 1)
                      : "Speaking Part " + (at < cue ? 1 : at === cue ? 2 : 3)}
                  </h2>
                  <p className="reading">{task}</p>
                  {i === 2 &&
                    at === 0 &&
                    track === "Academic" &&
                    (form?.visual ? (
                      <ExamChart table={table} type={form.visual} />
                    ) : (
                      <table>
                        <tbody>
                          {table.map((r) => (
                            <tr key={r[0]}>
                              {r.map((x) => (
                                <td key={x}>{x}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ))}
                  {i === 3 && at === cue && !guided && (
                    <button
                      className="secondary"
                      disabled={!!prep}
                      onClick={() => Pr(clock + 60000)}
                    >
                      Preparation ·{" "}
                      {time(Math.max(0, Math.ceil((prep - clock) / 1000)))}
                    </button>
                  )}
                </>
              )}
              <details>
                <summary>Notes</summary>
                <textarea value={notes} onChange={(e) => Z(e.target.value)} />
              </details>
            </section>
            <section className="card pad">
              <div className="row">
                <h3>
                  {i === 2 ? "Task" : "Question"} {at + 1} of {total}
                </h3>
                <button
                  className="link"
                  onClick={() => F({ ...flags, [at]: !flags[at] })}
                >
                  <Flag fill={flags[at] ? "orange" : "none"} />
                  Flag
                </button>
              </div>
              {i === 0 ? (
                <div className="audioList">
                  {questions.map(
                    (x, k) =>
                      x.part === p && (
                        <div className="listeningItem" key={x.key || k}>
                          {x.options ? (
                            <fieldset onFocus={() => N(k)}>
                              <legend>
                                {k + 1}. {x.q}
                              </legend>
                              {x.options.map((option, j) => (
                                <label className="audioChoice" key={option}>
                                  <input
                                    type="radio"
                                    name={"audio" + k}
                                    checked={ans[k] === option}
                                    value={option}
                                    onChange={() => A({ ...ans, [k]: option })}
                                  />
                                  <span>
                                    <b>{String.fromCharCode(65 + j)}.</b>{" "}
                                    {option}
                                  </span>
                                </label>
                              ))}
                            </fieldset>
                          ) : (
                            <label>
                              {k + 1}. {x.q}
                              <input
                                onFocus={() => N(k)}
                                value={ans[k] || ""}
                                onChange={(e) =>
                                  A({ ...ans, [k]: e.target.value })
                                }
                                placeholder="Your answer"
                                autoComplete="off"
                                spellCheck="false"
                              />
                            </label>
                          )}
                        </div>
                      ),
                  )}
                </div>
              ) : i === 1 && q.options ? (
                <>
                  <p>{q.q}</p>
                  {q.options.map((x) => (
                    <button
                      key={x}
                      aria-pressed={ans[at] === x}
                      className={"choice " + (ans[at] === x ? "selected" : "")}
                      onClick={() => A({ ...ans, [at]: x })}
                    >
                      {x}
                    </button>
                  ))}
                </>
              ) : i < 2 ? (
                <label>
                  {q.q}
                  <input
                    value={ans[at] || ""}
                    onChange={(e) => A({ ...ans, [at]: e.target.value })}
                    placeholder="Your answer"
                    autoComplete="off"
                    spellCheck="false"
                  />
                </label>
              ) : i === 2 ? (
                <>
                  <textarea
                    aria-label="Task response"
                    maxLength={18000}
                    className="essay"
                    spellCheck="false"
                    value={ans[at] || ""}
                    onChange={(e) => A({ ...ans, [at]: e.target.value })}
                    placeholder="Write your response…"
                  />
                  <small>
                    {count(ans[at])} {count(ans[at]) === 1 ? "word" : "words"} ·
                    minimum {at ? 250 : 150}
                  </small>
                  {practice && (
                    <DraftCheck
                      key={at}
                      value={ans[at]}
                      minimum={at ? 250 : 150}
                    />
                  )}
                </>
              ) : (
                <>
                  {guided && phase === 1 ? (
                    <div className="note">
                      Prepare your keywords. Recording opens after one minute.
                    </div>
                  ) : (
                    <Recorder
                      key={at}
                      autoRead={!!(deadline && autoRead && !report)}
                      url={urls[at]}
                      prompt={task}
                      onBusy={Rec}
                      expired={(!practice && !left) || (guided && !allowed(at))}
                      maxSeconds={at === cue ? 120 : at < cue ? 60 : 100}
                      onRecord={(x) => {
                        rev.current.push(x);
                        assess(at, x);
                        U({ ...urls, [at]: x });
                      }}
                    />
                  )}
                  {consent && urls[at] && spoken[at] == null && (
                    <button
                      className="link"
                      onClick={() => assess(at, urls[at])}
                    >
                      Retry audio assessment
                    </button>
                  )}
                  {practice && spoken[at]?.metrics && (
                    <small>
                      About {spoken[at].metrics.pace} words/min · transcript
                      estimate including pauses
                    </small>
                  )}
                  {practice && spoken[at]?.feedback && (
                    <div className="note">{spoken[at].feedback}</div>
                  )}
                  {spoken[at] === "pending" && (
                    <div role="status">
                      <Motion name="typing" />
                      Assessing audio…
                    </div>
                  )}
                  <textarea
                    aria-label="Personal notes"
                    placeholder="Personal notes"
                    value={ans[at] || ""}
                    onChange={(e) => A({ ...ans, [at]: e.target.value })}
                  />
                </>
              )}
              <div className="wrap">
                <button
                  className="secondary"
                  disabled={
                    recording ||
                    !allowed(at - 1) ||
                    !at ||
                    (!continuous && running && questions[at - 1]?.part !== p)
                  }
                  onClick={() => N(at - 1)}
                >
                  Previous
                </button>
                <button
                  className="primary"
                  disabled={
                    recording ||
                    (at + 1 < total && !allowed(at + 1)) ||
                    (!continuous &&
                      running &&
                      at < total - 1 &&
                      questions[at + 1]?.part !== p)
                  }
                  onClick={() => (at + 1 === total ? Xx(true) : N(at + 1))}
                >
                  {at + 1 === total ? "Review" : "Next"}
                  <ArrowRight />
                </button>
              </div>
            </section>
          </div>
          <div className="questions">
            {Array.from({ length: total }, (_, k) => (
              <button
                disabled={
                  recording ||
                  !allowed(k) ||
                  (!continuous && running && questions[k]?.part !== p)
                }
                key={k}
                className={
                  (at === k
                    ? "current "
                    : ans[k] || urls[k]
                      ? "answered "
                      : "") + (flags[k] ? "flag" : "")
                }
                onClick={() => N(k)}
              >
                {k + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

import { ExamChart } from "./examChart.jsx";

import {
  TopLinks,
  About,
  Inbox,
  StudentProfile,
  Console,
  GoogleButton,
} from "./community.jsx";
import "./community.css";

import { QuickSearch, AccountMenu } from "./quick.jsx";
import "./quick.css";

import "./studio.css";
import "./coach.css";
