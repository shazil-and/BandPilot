import React, { useEffect, useRef, useState } from "react";
import {
  Trophy,
  Calculator,
  Crown,
  Info,
  Mail,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  CalendarDays,
  Timer,
  Target,
  BookOpen,
  MessageSquare,
  Users,
  NotebookPen,
  ClipboardCheck,
  Send,
  Settings,
  LogIn,
} from "lucide-react";
import { ProfileLine, StudyIcon } from "./details.jsx";
import { skills, lessons } from "./content.js";
import { countLessons } from "./learning.js";
export function useHeaderMenu() {
  const [expanded, set] = useState(false),
    root = useRef(),
    trigger = useRef();
  useEffect(() => {
    if (!expanded) return;
    const outside = (e) => {
      if (
        !trigger.current?.contains(e.target) &&
        !root.current?.querySelector(".topOptions")?.contains(e.target)
      )
        set(false);
    };
    const escape = (e) => {
      if (e.key === "Escape") {
        set(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded]);
  function navigate(e) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    if (e.target.closest(".directLinks")) return;
    e.preventDefault();
    const origin = e.target;
    set(true);
    requestAnimationFrame(() => {
      const buttons = Array.from(
        root.current?.querySelectorAll(".topOptions button") || [],
      ).filter((el) => el.offsetWidth);
      const at = buttons.indexOf(origin);
      const next =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? buttons.length - 1
            : e.key === "ArrowUp"
              ? at <= 0
                ? buttons.length - 1
                : at - 1
              : (at + 1) % buttons.length;
      buttons[next]?.focus();
    });
  }
  return { expanded, set, root, trigger, navigate };
}
export function TopLinks({ go, page, user, open }) {
  const { expanded, set, root, trigger, navigate } = useHeaderMenu();
  const core = [
    ["Achievements", Trophy],
    ["Band calculator", Calculator],
    ["Plans", Crown],
  ];
  const links = (items) =>
    items.map(([name, Icon, path]) => (
      <button
        key={name}
        aria-current={page === (path || name) ? "page" : undefined}
        onClick={() => {
          set(false);
          go(path || name);
        }}
      >
        <Icon />
        {name}
        <ChevronRight className="menuArrow" aria-hidden="true" />
      </button>
    ));
  return (
    <div
      className="topLinks"
      role="navigation"
      aria-label="More destinations"
      ref={root}
      onKeyDown={navigate}
    >
      <div className="directLinks">{links(core)}</div>
      <button
        className="morePages"
        ref={trigger}
        aria-expanded={expanded}
        aria-controls="topOptions"
        onClick={() => set(!expanded)}
      >
        More <ChevronDown />
      </button>
      {expanded && (
        <div className="topOptions" id="topOptions">
          <div className="compactLinks">{links(core)}</div>
          {links([
            ["About", Info],
            ["Contact", Mail],
            ...(user.admin ? [["Admin panel", ShieldCheck, "Editor"]] : []),
          ])}
          {!user.email && (
            <button
              className="menuSignIn"
              onClick={() => {
                set(false);
                open("Sign in");
              }}
            >
              <LogIn />
              Sign in <ChevronRight className="menuArrow" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
export function About({ go }) {
  return (
    <div className="aboutPage">
      <h1>About BandPilot</h1>
      <article className="card pad">
        <div className="aboutLead">
          <img src="/mark.svg" alt="" width="52" height="52" />
          <h2>
            Independent preparation for IELTS Academic and General Training
          </h2>
        </div>
        <p>
          BandPilot helps you work out what to study, understand a skill and
          practise it before sitting a timed paper. You can start with a
          placement check or choose a topic yourself.
        </p>
        <dl>
          {[
            [
              "Study plan",
              "Your schedule. Set a goal, an exam date and the minutes you have each day. The plan prioritises weaker skills and brings previous lessons back for review.",
            ],
            [
              "Learn",
              "Your courses. Each skill has 24 lessons from foundations to Band 8 practice, with a worked example, an explanation and a task.",
            ],
            [
              "Practice",
              "Your exercise bank. Try one passage, recording, essay or speaking prompt whenever you want. For a timed exam, use Mock tests.",
            ],
            [
              "How scoring works",
              "Listening and Reading use answer keys. Writing and Speaking feedback depends on the assessment method. Short drills, self-ratings and AI feedback are for practice. Only an official test can award an IELTS band.",
            ],
            [
              "Your data",
              "Guests keep work in this browser. Account holders save progress on the server and can export or remove it in Settings. Optional AI reviews send submitted work to the configured provider.",
            ],
          ].map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          BandPilot is independent of the IELTS test owners. Practice papers
          include synthetic recordings.
        </p>
        <button className="secondary" onClick={() => go("Contact")}>
          Contact us <ChevronRight />
        </button>
      </article>
    </div>
  );
}
export function Inbox({ user, api, open, staff = false }) {
  const [items, set] = useState([]),
    [status, show] = useState(""),
    [busy, wait] = useState(false),
    [filter, choose] = useState("Open");
  async function load() {
    try {
      set(await api("support"));
    } catch (e) {
      show(e.message);
    }
  }
  useEffect(() => {
    if (user.email) load();
  }, [user.email]);
  async function submit(e, id) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    wait(true);
    show("");
    try {
      await api("support", { ...Object.fromEntries(new FormData(form)), id });
      form.reset();
      show(id ? "Reply saved." : "Message saved. Check here for a reply.");
      await load();
    } catch (err) {
      show(err.message);
    } finally {
      wait(false);
    }
  }
  const rows = staff
    ? items.filter((x) => (filter === "Open" ? !x.reply : !!x.reply))
    : items;
  return (
    <div className="supportPage">
      {!staff && (
        <>
          <h1>Contact</h1>
          <p>
            Ask a study question, report a problem or suggest an improvement.
          </p>
          {user.contactEmail && (
            <p>
              Email{" "}
              <a href={"mailto:" + user.contactEmail}>{user.contactEmail}</a>
            </p>
          )}
          <section className="card pad">
            {!user.email ? (
              <>
                <h2>Message the team</h2>
                <p>
                  Sign in to send a private message and read replies on this
                  page.
                </p>
                <div className="wrap">
                  <button className="primary" onClick={() => open("Sign in")}>
                    Sign in
                  </button>
                  <button
                    className="secondary"
                    onClick={() => open("Create account")}
                  >
                    Create account
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={(e) => submit(e)}>
                <h2>New message</h2>
                {!user.reviews && (
                  <p role="note">
                    No staff account is configured yet. Messages will be saved
                    for later review.
                  </p>
                )}
                <label>
                  Topic
                  <select name="category">
                    {[
                      "Study question",
                      "Account",
                      "Technical issue",
                      "Feedback",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Message
                  <textarea
                    name="message"
                    rows="5"
                    minLength="8"
                    maxLength="2000"
                    placeholder="What would you like help with?"
                    required
                  />
                </label>
                <p>Leave out passwords, payment details and API keys.</p>
                <button className="primary" disabled={busy}>
                  Send message <Send />
                </button>
              </form>
            )}
          </section>
        </>
      )}
      {user.email && (
        <section className="card pad bottom">
          <div className="row">
            <h2>{staff ? "Support inbox" : "Your messages"}</h2>
            <button className="link" onClick={load}>
              Refresh
            </button>
          </div>
          {staff && (
            <div className="wrap">
              {["Open", "Answered"].map((x) => (
                <button
                  className="secondary"
                  key={x}
                  aria-pressed={x === filter}
                  onClick={() => choose(x)}
                >
                  {x}
                </button>
              ))}
            </div>
          )}
          <p role="status">{status}</p>
          {!rows.length && (
            <p>
              {staff
                ? "No messages in this view."
                : "Your messages will appear here."}
            </p>
          )}
          {rows.map((x) => (
            <article key={x.id}>
              <b>
                {x.category} · #{x.id}
              </b>
              <small>
                {staff && (
                  <>
                    {x.email.slice(0, x.email.lastIndexOf("@"))}
                    <wbr />
                    {x.email.slice(x.email.lastIndexOf("@"))} ·{" "}
                  </>
                )}
                {new Date(x.created).toLocaleDateString()}
              </small>
              <p>{x.message}</p>
              {x.reply ? (
                <div className="note">
                  <strong>Staff reply</strong>
                  <p>{x.reply}</p>
                </div>
              ) : staff ? (
                <form onSubmit={(e) => submit(e, x.id)}>
                  <label>
                    Reply
                    <textarea name="reply" required maxLength="3000" />
                  </label>
                  <button className="primary" disabled={busy}>
                    Send reply
                  </button>
                </form>
              ) : (
                <small>Awaiting reply</small>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
export function StudentProfile({ d, user, go, open, streak }) {
  const completed = skills.map((_, i) => countLessons(d, i)),
    total = completed.reduce((a, b) => a + b, 0);
  return (
    <div className="studentPage">
      <div className="row">
        <h1>Profile</h1>
        <button className="secondary" onClick={() => go("Settings")}>
          <Settings /> Edit profile
        </button>
      </div>
      <section className="card identityCard">
        <div className="idStripe">
          <img src="/mark.svg" alt="" />
        </div>
        <div className="idBody">
          <ProfileLine
            d={d}
            open={() => open("Profile photo")}
            detail={
              user.email ? (
                <>
                  {user.email.slice(0, user.email.lastIndexOf("@"))}
                  <wbr />
                  {user.email.slice(user.email.lastIndexOf("@"))}
                </>
              ) : d.sample ? (
                "Sample learner"
              ) : (
                "Guest learner"
              )
            }
          />
          <div className="identityTrack">
            <b>{d.track}</b>
            <small>
              {user.email ? user.plan + " account" : "Saved on this browser"}
            </small>
          </div>
        </div>
        <div className="idNumbers">
          {[
            [Target, "Target band", Number(d.target).toFixed(1)],
            [
              CalendarDays,
              "Exam date",
              d.exam
                ? new Date(d.exam + "T12:00").toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "Not set",
            ],
            [Timer, "Daily goal", d.budget + " min"],
            [Trophy, "Streak", streak + (streak === 1 ? " day" : " days")],
          ].map(([Icon, t, v]) => (
            <div key={t}>
              <small>
                <Icon />
                {t}
              </small>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
      </section>
      <div className="profileGrid">
        <section className="card pad">
          <div className="row">
            <h2>Course progress</h2>
            <b>{total} / 96</b>
          </div>
          {skills.map((s, i) => (
            <button
              key={s}
              className="courseStat"
              onClick={() => go(i ? "Skill/" + i : "Course/0")}
            >
              <StudyIcon kind={i} />
              <div>
                <div className="row">
                  <b>{s}</b>
                  <small>
                    {completed[i]} of {lessons[i].length}
                  </small>
                </div>
                <progress
                  aria-label={s}
                  value={completed[i]}
                  max={lessons[i].length}
                />
              </div>
              <ChevronRight />
            </button>
          ))}
        </section>
        <section className="card pad">
          <h2>Account</h2>
          {user.email ? (
            <p>
              {user.googleUser ? "Connected with Google" : "Email sign-in"} ·{" "}
              {user.admin ? "Administrator" : "Learner"}
            </p>
          ) : (
            <>
              <p>Create an account to keep your progress across devices.</p>
              <div className="wrap">
                <button
                  className="primary"
                  onClick={() => open("Create account")}
                >
                  Create account
                </button>
                <button className="link" onClick={() => open("Sign in")}>
                  Sign in
                </button>
              </div>
            </>
          )}
          {[
            [Settings, "Settings"],
            [Mail, "Contact"],
            ...(user.admin ? [[ShieldCheck, "Admin panel", "Editor"]] : []),
          ].map(([Icon, label, path]) => (
            <button
              className="item"
              key={label}
              onClick={() => go(path || label)}
            >
              <Icon />
              <b>{label}</b>
              <ChevronRight />
            </button>
          ))}
        </section>
      </div>
    </div>
  );
}
export function Console({ sections }) {
  const [index, set] = useState(0);
  return (
    <>
      <h1>Admin panel</h1>
      <div className="adminNav" role="group" aria-label="Administration">
        {[
          [Users, "Accounts"],
          [NotebookPen, "Content"],
          [ClipboardCheck, "Reviews"],
          [MessageSquare, "Inbox"],
        ].map(([Icon, name], i) => (
          <button
            className="secondary"
            key={name}
            aria-pressed={i === index}
            onClick={() => set(i)}
          >
            <Icon />
            {name}
          </button>
        ))}
      </div>
      {sections.map((s, i) => (
        <div key={i} hidden={index !== i}>
          {i === 0
            ? React.cloneElement(s, { activate: set, visible: index === 0 })
            : s}
        </div>
      ))}
    </>
  );
}
export function GoogleButton({ api, d, fail }) {
  const [busy, set] = useState(false);
  return (
    <button
      type="button"
      className="googleEntry"
      disabled={busy}
      onClick={async () => {
        set(true);
        try {
          const { url } = await api("google/start", {
            state: d.sample ? {} : d,
          });
          location.assign(url);
        } catch (e) {
          fail(e.message);
          set(false);
        }
      }}
    >
      Continue with Google
    </button>
  );
}
