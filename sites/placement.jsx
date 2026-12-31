import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Headphones,
  BookOpen,
  PenLine,
  Mic,
  Target,
  CalendarDays,
  Clock3,
} from "lucide-react";
import { skills, listening, passages, lessons } from "./content.js";
import { stages } from "./curriculum.js";
import { correctAnswer } from "./papers.js";
import { Player } from "./listening.jsx";
import { placementPatch, priority } from "./learning.js";
const icons = [Headphones, BookOpen, PenLine, Mic];
const tasks = [listening[0], passages[0]];
const alternatives = [
  ["14th", "fourteenth", "14 June", "June 14", "14th June"],
  [],
  ["ten"],
  ["the river"],
  ["the bridge"],
];
const prompts = [
  "Should cities spend more on parks or public transport? Give a reason and an example in one short paragraph.",
  "Describe a place you often visit. Say where it is, what you do there and why you return. Try to speak for a minute.",
];
const criteria = [
  [
    "I answered the question with a clear choice.",
    "I used complete sentences with matching subjects and verbs.",
    "I explained my reason with a specific example.",
    "I connected ideas without repeating the same words.",
    "I used a complex sentence accurately and addressed a competing view.",
  ],
  [
    "I named the place and said where it is.",
    "I described what I do there in complete sentences.",
    "I gave a specific reason or told a short story.",
    "I kept speaking without frequent long pauses.",
    "I varied my phrasing and spoke clearly enough to follow throughout.",
  ],
];
const samples = [
  "I would fund buses first. Although parks improve local life, a reliable bus route helps people reach work every day. For example, a later service would let hospital staff get home after an evening shift.",
  "There’s a tiny café opposite our station. I usually go there on Sundays to read. Last week I ended up chatting to a retired teacher about a novel we both loved. It’s those unexpected conversations that keep me going back.",
];
function Levels({ d, go }) {
  return (
    <div className="levels">
      {skills.map((s, i) => {
        const Icon = icons[i],
          n = d.placement.points[i];
        return (
          <button key={s} onClick={() => go(i ? "Skill/" + i : "Course/0")}>
            <Icon />
            <b>{s}</b>
            <small>
              {stages[n][0]} · {n}/5
            </small>
          </button>
        );
      })}
    </div>
  );
}
export function PlanProfile({ d, go, day }) {
  const i = priority(d, day);
  return (
    <section className="card pad planProfile">
      <div className="row">
        <h2>
          {d.placement
            ? skills[i] + " comes first"
            : "Find your starting level"}
        </h2>
        <button className="link" onClick={() => go("Placement test")}>
          {d.placementDraft
            ? "Resume placement"
            : d.placement
              ? "Retake placement"
              : "Take placement test"}{" "}
          <ArrowRight />
        </button>
      </div>
      {d.placement ? (
        <>
          <p>
            Your weekly plan gives more time to skills further from your target
            of {Number(d.target).toFixed(1)}. These are your starting stages on{" "}
            {d.placement.date}. Writing and Speaking use your self-checks.
          </p>
          <Levels {...{ d, go }} />
        </>
      ) : (
        <p>
          Check all four skills to personalise your lessons and weekly schedule.
        </p>
      )}
    </section>
  );
}
export function Placement({ d, go, day, save, Recorder, demo, login }) {
  const [draft, set] = useState(
    () =>
      d.placementDraft || {
        step: 0,
        goals: {
          target: d.target,
          track: d.track,
          budget: d.budget,
          exam: d.exam >= day() ? d.exam : "",
        },
        answers: [[], [], [], []],
        writing: "",
      },
  );
  const [url, record] = useState(""),
    [busy, lock] = useState(false),
    [played, listen] = useState(false);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  const { step, goals, answers, writing } = draft,
    i = step - 1;
  const goal = (key, value) =>
    set({ ...draft, goals: { ...goals, [key]: value } });
  function change(k, v) {
    const rows = answers.map((row) => [...row]);
    rows[i][k] = v;
    set({ ...draft, answers: rows });
  }
  function move(step) {
    const updated = { ...draft, step };
    set(updated);
    if (step === 5) {
      const missed = tasks.map((task, s) =>
        task.qs.slice(0, 5).flatMap((q, k) =>
          correctAnswer(
            {
              ...q,
              accept: s ? (k === 1 ? ["thirty"] : []) : alternatives[k],
            },
            answers[s][k] || "",
          )
            ? []
            : [k],
        ),
      );
      const points = answers.map((row, s) =>
        s < 2 ? 5 - missed[s].length : row.filter(Boolean).length,
      );
      const placement = { date: day(), points, missed };
      save({
        ...goals,
        ...placementPatch(d, placement),
        placement,
        placementDraft: null,
        placementLater: false,
        adaptive: null,
        dismissedPlan: null,
      });
    } else save({ placementDraft: updated });
    window.scrollTo(0, 0);
  }
  const leave = () => {
    save({ placementDraft: null, placementLater: true });
    go(d.placement ? "Study plan" : "Dashboard");
  };
  if (step === 0)
    return (
      <section className="setup card">
        <div className="intro">
          <div className="kicker">
            <Target /> Personal study plan
          </div>
          <h1>Where do you want to be?</h1>
          <p>
            Choose your goal, then try four short tasks. We’ll use your results
            to pick your first lessons and plan your week.
          </p>
          <div className="routeList">
            {skills.map((s, n) => {
              const Icon = icons[n];
              return (
                <div key={s}>
                  <Icon />
                  {s}
                </div>
              );
            })}
          </div>
          <small>
            <Clock3 /> About 10 minutes · Untimed
          </small>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            move(1);
          }}
        >
          <h2>Your IELTS goals</h2>
          <label>
            Test type
            <select
              value={goals.track}
              onChange={(e) => goal("track", e.target.value)}
            >
              <option>Academic</option>
              <option>General Training</option>
            </select>
          </label>
          <div className="goalPair">
            {[
              [
                "target",
                "Target band",
                Array.from({ length: 11 }, (_, n) => 4 + n / 2),
              ],
              ["budget", "Daily study time", [15, 30, 45, 60, 90, 120, 180]],
            ].map(([key, label, list]) => (
              <label key={key}>
                {label}
                <select
                  value={goals[key]}
                  onChange={(e) => goal(key, +e.target.value)}
                >
                  {list.map((n) => (
                    <option key={n} value={n}>
                      {key === "budget" ? n + " minutes" : n.toFixed(1)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <label>
            Exam date
            <input
              type="date"
              min={day()}
              value={goals.exam}
              onChange={(e) => goal("exam", e.target.value)}
            />
            <small>Leave blank if you haven’t booked yet.</small>
          </label>
          <button className="primary">
            Start placement test <ArrowRight />
          </button>
          <div className="row">
            <button type="button" className="link" onClick={leave}>
              {d.placement ? "Cancel" : "Maybe later"}
            </button>
            {login && (
              <button type="button" className="link" onClick={login}>
                Sign in
              </button>
            )}
            {demo && (
              <button type="button" className="link" onClick={demo}>
                Explore demo
              </button>
            )}
          </div>
        </form>
      </section>
    );
  if (step === 5) {
    const { points, missed } = d.placement;
    return (
      <section className="assessment card pad">
        <div className="kicker">
          <Check /> Placement complete
        </div>
        <h1>Your starting points</h1>
        <p>
          Start with {skills[d.focus]}. These short tasks suggest a course
          stage. They don’t predict your IELTS score. Writing and Speaking are
          self-assessed.
        </p>
        <Levels {...{ d, go }} />
        {skills.map((s, n) => (
          <details key={s}>
            <summary>
              {s} · {points[n]}/5
            </summary>
            {n < 2 ? (
              missed[n].length ? (
                missed[n].map((k) => (
                  <p key={k}>
                    {tasks[n].qs[k].q}
                    <br />
                    You answered {answers[n][k] || "—"} · Correct answer{" "}
                    <b>{tasks[n].qs[k].a}</b>
                  </p>
                ))
              ) : (
                <p>All five answers correct.</p>
              )
            ) : (
              criteria[n - 2].map((c, k) => (
                <p key={k}>
                  {answers[n][k] ? "✓" : "Practise"} · {c}
                </p>
              ))
            )}
            {d.next[n] >= 0 && (
              <button
                className="link"
                onClick={() => go("Lesson/" + n + "/" + d.next[n])}
              >
                {lessons[n][d.next[n]]} <ArrowRight />
              </button>
            )}
          </details>
        ))}
        <button className="primary bottom" onClick={() => go("Study plan")}>
          <CalendarDays /> View my plan
        </button>
      </section>
    );
  }
  const task = tasks[i],
    canContinue =
      i < 2
        ? task.qs.slice(0, 5).every((_, k) => answers[i][k]?.trim()) &&
          (i !== 0 || played || draft.heard)
        : i === 2
          ? writing.trim().length > 0
          : draft.spoken;
  return (
    <section className="assessment card pad" key={step}>
      <div className="row">
        <div className="kicker">Placement · {step} of 4</div>
        <button
          className="link"
          disabled={busy}
          onClick={() => {
            save({ placementDraft: draft });
            go("Dashboard");
          }}
        >
          Save & exit
        </button>
      </div>
      <progress max="4" value={step} />
      <h1>{skills[i]}</h1>
      {task ? (
        <>
          <p>
            {i === 0
              ? "Listen to the booking and complete the notes. Give one word or a number for each gap."
              : "Use the passage to answer. Choose Not Given when the passage gives too little evidence to decide."}
          </p>
          {i === 0 ? (
            <Player
              src="/0.mp3"
              title={task.title}
              caption="Booking notes"
              onListen={() => {
                if (!played) {
                  listen(true);
                  set((prev) => ({ ...prev, heard: true }));
                }
              }}
            />
          ) : (
            <article>
              <h3>{task.title}</h3>
              <p>{task.text.split("\n\n").slice(0, 2).join("\n\n")}</p>
            </article>
          )}
          {task.qs.slice(0, 5).map((q, k) => (
            <label key={k}>
              {k + 1}. {q.q}
              {q.options ? (
                <select
                  value={answers[i][k] || ""}
                  onChange={(e) => change(k, e.target.value)}
                >
                  <option value="">Choose an answer</option>
                  {q.options.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                  <option>Unsure</option>
                </select>
              ) : (
                <input
                  maxLength={60}
                  placeholder="Answer or type ?"
                  value={answers[i][k] || ""}
                  onChange={(e) => change(k, e.target.value)}
                />
              )}
            </label>
          ))}
        </>
      ) : (
        <>
          <p>{prompts[i - 2]}</p>
          {i === 2 ? (
            <textarea
              aria-label="Your paragraph"
              rows={6}
              maxLength={3500}
              value={writing}
              onChange={(e) => set({ ...draft, writing: e.target.value })}
            />
          ) : (
            <>
              <Recorder
                prompt={prompts[1]}
                url={url}
                maxSeconds={90}
                onRecord={record}
                onBusy={lock}
              />
              <label className="criterion">
                <input
                  type="checkbox"
                  checked={!!draft.spoken}
                  onChange={(e) => set({ ...draft, spoken: e.target.checked })}
                />
                I’ve tried speaking aloud, with or without a recording.
              </label>
            </>
          )}
          <details>
            <summary>Compare with an example after your attempt</summary>
            <p>{samples[i - 2]}</p>
          </details>
          <h3>Check what you managed</h3>
          <p>Each tick adds one point. Leave any you’re unsure about blank.</p>
          {criteria[i - 2].map((c, k) => (
            <label className="criterion" key={k}>
              <input
                type="checkbox"
                checked={!!answers[i][k]}
                onChange={(e) => change(k, e.target.checked)}
              />
              {c}
            </label>
          ))}
        </>
      )}
      <div className="row bottom">
        <button className="link" disabled={busy} onClick={() => move(step - 1)}>
          <ArrowLeft /> Back
        </button>
        <button
          className="primary"
          disabled={busy || !canContinue}
          onClick={() => move(step + 1)}
        >
          {step === 4 ? "Build my plan" : "Continue"}
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
