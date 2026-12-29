import { download } from "./extras.jsx";
import { applications, workshops } from "./exercises.js";
import { vocab, grammar } from "./content.js";
import { HistoryPanel } from "./advanced.jsx";
import { paths, stages, level, size, position, minutes } from "./curriculum.js";
import { followingLesson } from "./learning.js";
import scripts from "./scripts.json";
import { Download } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Bookmark,
  Volume2,
  NotebookPen,
  Play,
  RotateCcw,
  Lightbulb,
} from "lucide-react";
import { skills, lessons, tips } from "./content.js";
import { StudyIcon } from "./details.jsx";
import { guides } from "./walkthroughs.js";
import {
  reviewsDue,
  scheduleReview,
  countLessons,
  upcoming,
  resume,
  progressAfter,
} from "./learning.js";
import { Worked } from "./study.jsx";
import { Player } from "./listening.jsx";
const tones = ["#eae6ff", "#d8f6e9", "#ffe8d8", "#e0edff"];
const course = (i) => (i === 0 ? "Course/0" : "Skill/" + i);
const lesson = (i, j) => "Lesson/" + i + "/" + j;
const summary = [
  "Pick out details and follow changes of mind in spoken English.",
  "Find the evidence behind a claim and the main idea of a passage.",
  "Turn ideas into organised paragraphs and edit them for clarity.",
  "Speak in your own words and practise pacing, detail and emphasis.",
];
function Outline({ d, i, current, go, full = false }) {
  const [open, expand] = useState(Math.max(0, level(i, current)));
  return (
    <section className={"card syllabus " + (full ? "longPath" : "")}>
      <div className="row">
        <h3>{full ? "Course outline" : skills[i] + " course"}</h3>
        <small>
          {countLessons(d, i)} / {size}
        </small>
      </div>
      <div className="lessonTicks">
        {paths[i].map((j) => (
          <i
            key={j}
            className={
              d.done.includes(i + "-" + j)
                ? "learned"
                : current === j
                  ? "here"
                  : ""
            }
          />
        ))}
      </div>
      {stages.map(([label, heading, goal], n) => {
        const ids = paths[i].slice(n * 4, n * 4 + 4);
        const done = ids.filter((j) => d.done.includes(i + "-" + j)).length;
        return (
          <div className="pathSection" key={label}>
            <button
              className="stageToggle"
              aria-expanded={open === n}
              onClick={() => expand(open === n ? -1 : n)}
            >
              <span>{done === 4 ? <Check /> : n + 1}</span>
              <b>
                {label}
                {full && <small>{heading}</small>}
              </b>
              <small>{done}/4</small>
              <ChevronRight />
            </button>
            {open === n && (
              <div className="stageBody">
                <p>{goal}</p>
                {ids.map((j) => (
                  <button
                    className="pathLesson"
                    key={j}
                    aria-current={j === current ? "step" : undefined}
                    onClick={() => go(lesson(i, j))}
                  >
                    {d.done.includes(i + "-" + j) ? (
                      <CircleCheck aria-label="Completed" />
                    ) : (
                      <span>{position(i, j) + 1}</span>
                    )}
                    <b>{lessons[i][j]}</b>
                    {full && <small>{minutes(i, j)} min</small>}
                    {current === j ? <Play /> : <ChevronRight />}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
export function Academy({ d, go, i, day, finish }) {
  const [focus] = resume(d);
  const skill = i ?? focus;
  const j = upcoming(d, skill),
    k = j < 0 ? paths[skill][0] : j;
  return (
    <div className="academy">
      <div className="row heading">
        <h1>Learn</h1>
        <div className="wrap">
          <button className="link" onClick={() => go("Study library")}>
            Study library ↗
          </button>{" "}
          <button className="link" onClick={downloadLessons}>
            <Download />
            Download offline
          </button>
        </div>
      </div>
      <div className="courseSwitch" aria-label="Choose a course">
        {skills.map((s, n) => (
          <button
            key={s}
            className="courseTile"
            style={{ "--tint": tones[n] }}
            aria-pressed={skill === n}
            onClick={() => go(course(n))}
          >
            <StudyIcon kind={n} />
            <div>
              <b>{s}</b>
              <small>
                {countLessons(d, n)} / {size} lessons
              </small>
            </div>
          </button>
        ))}
      </div>
      <ReviewQueue {...{ d, day, go, finish }} />
      <div className="pathLayout">
        <div>
          <section
            className="card courseSpot"
            style={{ background: tones[skill] }}
          >
            <StudyIcon kind={skill} />
            <strong>
              {j < 0
                ? "Course complete"
                : stages[level(skill, k)][0] +
                  " · Lesson " +
                  (position(skill, k) + 1) +
                  " of " +
                  size}
            </strong>
            <h2>{j < 0 ? "All 24 lessons complete" : lessons[skill][k]}</h2>
            <p>{j < 0 ? summary[skill] : tips[skill][k]}</p>
            <button className="primary" onClick={() => go(lesson(skill, k))}>
              {j < 0
                ? "Review course"
                : d.lessonWork?.[lesson(skill, k)]
                  ? "Resume lesson"
                  : "Start lesson"}
              <ArrowRight />
            </button>
          </section>
          <section className="card pad pathGoal">
            <h3>
              <BookOpen />
              Your path to Band 8
            </h3>
            <p>{summary[skill]}</p>
            <small>
              Band labels describe study goals. Check your performance in Mock
              tests.
            </small>
          </section>
        </div>
        <Outline key={skill} {...{ d, go }} i={skill} current={j} full />
      </div>
    </div>
  );
}
function BuildExample({ example }) {
  const words = example.replaceAll("|", "").split(/\s+/);
  const width = Math.max(1, Math.ceil(words.length / 5));
  const chunks = [];
  for (let k = 0; k < words.length; k += width)
    chunks.push(words.slice(k, k + width).join(" "));
  const [selected, pick] = useState([]),
    [help, hint] = useState(false);
  const done = selected.length === chunks.length;
  const order = chunks.map((_, i) => i).reverse();
  if (order.length >= 4) [order[1], order[3]] = [order[3], order[1]];
  return (
    <details className="arrange">
      <summary>Rebuild the example</summary>
      <p>Select the phrases in their original order.</p>
      <div className="built" role="status">
        {selected.join(" ") || "Your sentence will appear here."}
      </div>
      <div className="wordPieces">
        {order.map((i) => (
          <button
            key={i}
            disabled={i < selected.length}
            onClick={() => {
              if (chunks[i] === chunks[selected.length]) {
                pick([...selected, chunks[i]]);
                hint(false);
              } else hint(true);
            }}
          >
            {chunks[i]}
          </button>
        ))}
      </div>
      <div className="row">
        <small aria-live="polite">
          {done
            ? "Complete · Read it aloud."
            : help
              ? "Try the phrase starting with “" +
                chunks[selected.length].split(" ")[0] +
                "”."
              : selected.length + " / " + chunks.length + " phrases"}
        </small>
        <button
          className="link"
          onClick={() => {
            pick([]);
            hint(false);
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </div>
    </details>
  );
}
export function LearningSession({
  d,
  i,
  j,
  go,
  save,
  finish,
  saveItem,
  Recorder,
  speak,
  check,
  day,
}) {
  const key = lesson(i, j),
    title = lessons[i][j],
    completed = d.done.includes(i + "-" + j);
  const [headline, example, reason, reflect] = guides[i * size + j],
    [before, highlight, after] = example.split("|");
  const [prompt, right, wrong, why] = check;
  const [work, update] = useState(() => d.lessonWork?.[key] || {}),
    [heard, hear] = useState(false),
    [answer, choose] = useState(""),
    [finished, end] = useState(false),
    [busy, recording] = useState(false),
    [clip, listen] = useState(""),
    [hint, show] = useState(false);
  const active = useRef(0),
    pending = useRef(false),
    current = useRef(work);
  const store = (patch) => {
    const next = { ...current.current, ...patch };
    current.current = next;
    update(next);
    pending.current = true;
  };
  function persist() {
    if (!pending.current) return;
    pending.current = false;
    save({ lessonWork: { ...d.lessonWork, [key]: current.current } });
  }
  useEffect(() => {
    if (!completed && (d.focus !== i || d.next[i] !== j)) {
      const next = [...d.next];
      next[i] = j;
      save({ focus: i, next });
    }
    let last = Date.now();
    const touch = () => {
      last = Date.now();
    };
    const events = ["keydown", "pointerdown", "scroll"];
    events.forEach((ev) =>
      window.addEventListener(ev, touch, { passive: true }),
    );
    const tick = setInterval(() => {
      if (!document.hidden && Date.now() - last < 120000) active.current++;
    }, 1000);
    window.addEventListener("pagehide", persist);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, touch));
      clearInterval(tick);
      window.removeEventListener("pagehide", persist);
      window.speechSynthesis?.cancel();
      persist();
    };
  }, []);
  useEffect(() => {
    const t = setTimeout(persist, 450);
    return () => clearTimeout(t);
  }, [work]);
  useEffect(
    () => () => {
      if (clip) URL.revokeObjectURL(clip);
    },
    [clip],
  );
  const stage = level(i, j);
  const stageComplete = paths[i]
    .slice(stage * 4, stage * 4 + 4)
    .every((id) => d.done.includes(i + "-" + id));
  const gotIt = answer === right;
  function pick(x) {
    choose(x);
    const others = d.mistakes.filter((m) => m.page !== key);
    save({
      mistakes:
        x === right
          ? others
          : [{ title, review: prompt + "\n" + why, page: key }, ...others],
    });
  }
  function complete() {
    if (busy) return;
    pending.current = false;
    if (!completed || !current.current.reviewOn) {
      current.current = scheduleReview(current.current, false, day);
      update(current.current);
    }
    const patch = { lessonWork: { ...d.lessonWork, [key]: current.current } };
    if (!completed)
      finish(title, Math.max(1, Math.round(active.current / 60)), {
        ...patch,
        ...progressAfter(d, i, j),
      });
    else save(patch);
    end(true);
    window.scrollTo(0, 0);
  }
  const following = upcoming(d, i, followingLesson(d, i, j)),
    [nextSkill, nextIndex] = resume(d);
  const ready = gotIt || (i !== 0 && work.reflected);
  const goNext = () =>
    following >= 0
      ? go(lesson(i, following))
      : nextIndex >= 0
        ? go(lesson(nextSkill, nextIndex))
        : go("Learn");
  const promptNext =
    following >= 0
      ? lessons[i][following]
      : nextIndex >= 0
        ? skills[nextSkill] + " · " + lessons[nextSkill][nextIndex]
        : "Revisit any of your four courses";
  const exercise = (
    <Worked
      {...{
        i,
        j,
        work,
        store,
        persist,
        reflect,
        Recorder,
        recording,
        clip,
        listen,
        busy,
      }}
    />
  );
  const back = (
    <div className="row learnTop">
      <button className="link" onClick={() => go(course(i))}>
        <ChevronLeft />
        {skills[i]} · Lesson {position(i, j) + 1} of {size}
      </button>
      <button className="link" onClick={() => saveItem(key)}>
        <Bookmark fill={d.saved.includes(key) ? "currentColor" : "none"} />
        {d.saved.includes(key) ? "Saved" : "Save"}
      </button>
    </div>
  );
  if (finished)
    return (
      <div className="academy">
        {back}
        <div className="academyGrid">
          <section className="card pad lessonFinish" role="status">
            <CircleCheck />
            <h1>
              {following < 0
                ? skills[i] + " course complete"
                : "Lesson complete"}
            </h1>
            {stageComplete && (
              <div className="stageWin">
                <b>{stages[stage][0]} · 4 of 4 lessons complete</b>
                <p>{stages[stage][2]}</p>
              </div>
            )}
            <h3>{title}</h3>
            <p>{tips[i][j]}</p>
            {work.reviewOn && (
              <small>
                Review in Learn ·{" "}
                {work.reviewOn <= day()
                  ? "Today"
                  : new Date(work.reviewOn + "T12:00").toLocaleDateString(
                      "en-GB",
                      { day: "numeric", month: "long" },
                    )}
              </small>
            )}
            <div className="takeaway">
              <small>Up next</small>
              <h2>{promptNext}</h2>
            </div>
            <div className="wrap">
              <button className="primary" onClick={goNext}>
                {following >= 0
                  ? "Next lesson"
                  : nextIndex >= 0
                    ? "Continue learning"
                    : "My courses"}
                <ArrowRight />
              </button>
              <button className="secondary" onClick={() => end(false)}>
                <RotateCcw />
                Review lesson
              </button>
            </div>
          </section>
          <Outline {...{ d, i, go }} current={following} />
        </div>
      </div>
    );
  return (
    <div className="academy" style={{ "--paper": tones[i] }}>
      {back}
      <div className="academyGrid">
        <div className="learningPage">
          <section className="card lessonIntro">
            <div className="chapter">
              <StudyIcon kind={i} />
              <div>
                <small>
                  {stages[level(i, j)][0]} · {skills[i]}{" "}
                  {completed ? "· Completed" : ""}
                </small>
                <h1>{title}</h1>
              </div>
            </div>
            <div className="teach">
              <div className="row">
                <h2>{headline}</h2>
                <button
                  aria-label="Listen to explanation"
                  className="link"
                  onClick={() =>
                    speak(
                      tips[i][j] +
                        " " +
                        before +
                        highlight +
                        after +
                        " " +
                        reason,
                    )
                  }
                >
                  <Volume2 />
                </button>
              </div>
              <p>{tips[i][j]}</p>
              <blockquote>
                {before}
                <mark>{highlight}</mark>
                {after}
              </blockquote>
              <h3>Why it works</h3>
              <p>{reason}</p>
              <BuildExample example={example} />
              <button
                className="link"
                onClick={() =>
                  document
                    .querySelector(i === 0 ? ".knowledge" : ".worked")
                    ?.scrollIntoView({ block: "start" })
                }
              >
                {i === 0 ? "Listen to the clip" : "Try it yourself"}{" "}
                <ArrowRight />
              </button>
            </div>
          </section>
          {i !== 0 && exercise}
          <section className="card pad knowledge">
            <h2>
              {i === 0 ? "Listen and answer" : "Check your understanding"}
            </h2>
            {i === 0 && (
              <div className="lessonPlayer">
                <Player
                  src={"/lessons/" + j + ".mp3"}
                  title={title}
                  caption={"Listening · Lesson " + (position(i, j) + 1)}
                  onListen={() => hear(true)}
                />
              </div>
            )}
            {i === 0 && heard && (
              <details className="clipScript">
                <summary>Read transcript</summary>
                <p>{scripts[j]}</p>
              </details>
            )}
            <p className="reading">{prompt}</p>
            {i === 0 && !heard ? (
              <small>Play the audio to reveal the options.</small>
            ) : (
              (j % 2 ? [wrong, right] : [right, wrong]).map((x) => (
                <button
                  key={x}
                  className={
                    "choice " +
                    (answer === x ? (gotIt ? "pass" : "selected") : "")
                  }
                  onClick={() => pick(x)}
                >
                  {x}
                  {answer === x && gotIt && <Check />}
                </button>
              ))
            )}
            {answer ? (
              <div className="note" role="status">
                <b>{gotIt ? "That’s right" : "Look again"}</b>
                <p>{why}</p>
                <button
                  type="button"
                  disabled={busy}
                  className="link"
                  onClick={() => {
                    persist();
                    go("AI Tutor/" + i + "/" + j);
                  }}
                >
                  <Lightbulb /> Ask about this lesson
                </button>
              </div>
            ) : (
              <button className="link hint" onClick={() => show(!hint)}>
                <Lightbulb />
                {hint ? "Hide hint" : "Show hint"}
              </button>
            )}
            {hint && !answer && <p>{reflect}</p>}
          </section>
          {i === 0 && exercise}
          <section className="card finishLine">
            <div>
              <b>
                {completed
                  ? "Lesson completed"
                  : ready
                    ? "Ready to continue"
                    : "Your progress"}
              </b>
              <small>
                {busy
                  ? "Stop recording to continue."
                  : completed
                    ? "You can revisit this lesson anytime."
                    : ready
                      ? "Keep your notes and choose what to study next."
                      : i === 0
                        ? "Listen and check your answer to finish."
                        : "Compare your work or answer the check to finish."}
              </small>
            </div>
            <button
              className="primary"
              disabled={busy || (!completed && (!ready || (i === 0 && !gotIt)))}
              onClick={complete}
            >
              {completed ? "Finish review" : "Complete lesson"}
              <Check />
            </button>
          </section>
        </div>
        <div className="lessonRail">
          <Outline {...{ d, i, go }} current={j} />
          <section className="card pad personalNotes">
            <h3>
              <NotebookPen />
              My notes
            </h3>
            <textarea
              maxLength={1600}
              aria-label="Lesson notes"
              placeholder="What helped you understand this?"
              value={work.notes || ""}
              onChange={(e) => store({ notes: e.target.value })}
              onBlur={persist}
            />
            {["notes", "text"].map((f) => (
              <HistoryPanel
                key={f}
                d={d}
                id={key + "/" + f}
                value={work[f]}
                restore={(text) => {
                  store({ [f]: text });
                  persist();
                }}
              />
            ))}
            <small>
              {work.notes
                ? "Notes stay with this lesson"
                : "For your next review"}
            </small>
          </section>
        </div>
      </div>
    </div>
  );
}

function ReviewQueue({ d, day, go, finish }) {
  const queue = reviewsDue(d, day());
  const [revealed, show] = useState(false);
  const [count, setCount] = useState(0);
  const card = queue[0];
  if (!card)
    return count ? (
      <div className="card resumeBar" role="status">
        <CircleCheck />
        You’ve reviewed {count} {count === 1 ? "lesson" : "lessons"} today.
      </div>
    ) : null;
  const { i, j, title, key } = card;
  const work = d.lessonWork[key];
  const [headline, example, reason, question] = guides[i * size + j];
  const review = (remembered) => {
    const updated = scheduleReview(work, remembered, day);
    finish("Review · " + title, 1, {
      lessonWork: { ...d.lessonWork, [key]: updated },
    });
    setCount((c) => c + 1);
    show(false);
  };
  return (
    <section className="card pad recall">
      <div className="row">
        <h3>Review today</h3>
        <small>{queue.length} due</small>
      </div>
      <p>
        {skills[i]} · {title}
      </p>
      <h2>{question}</h2>
      <blockquote>{example.replaceAll("|", "")}</blockquote>
      {revealed ? (
        <>
          <h3>{headline}</h3>
          <p>{reason}</p>
          {work.notes && <p>My notes · {work.notes}</p>}
          <div className="wrap">
            <button className="secondary" onClick={() => review(false)}>
              Review tomorrow
            </button>
            <button className="primary" onClick={() => review(true)}>
              Remembered <Check />
            </button>
          </div>
        </>
      ) : (
        <button className="secondary" onClick={() => show(true)}>
          Show explanation
        </button>
      )}
      <button className="link" onClick={() => go(key)}>
        Revisit lesson <ArrowRight />
      </button>
    </section>
  );
}

export function downloadLessons() {
  const section = (t, rows) =>
    "<h2>" +
    t +
    "</h2>" +
    rows
      .map(
        ([q, a]) =>
          "<details><summary>" + q + "</summary><p>" + a + "</p></details>",
      )
      .join("");
  const html =
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BandPilot offline study</title><style>body{font:17px/1.6 system-ui;margin:5% auto;max-width:46rem;padding:1em;color:#23223b}h1,h2{color:#19211e}mark{background:#ffe09a}h2{border-top:3px solid #ff6739;padding-top:1em}summary{cursor:pointer;font-weight:600}details{padding:1em;border-bottom:1px solid #ddd}p{margin-bottom:0}</style><h1>BandPilot · Offline revision</h1>' +
    skills
      .map((x, k) =>
        section(
          x,
          paths[k].map((i) => [
            lessons[k][i],
            [
              tips[k][i],
              "<b>" + guides[size * k + i][0] + "</b>",
              guides[size * k + i][1].replace(
                /\|([^|]+)\|/g,
                "<mark>$1</mark>",
              ),
              guides[size * k + i][2],
              "<b>Try it yourself</b><br>" + applications[size * k + i][0],
              "<details><summary>Compare with example</summary>" +
                applications[size * k + i].slice(1, 3).join("<br>") +
                "</details>",
              guides[size * k + i][3],
            ].join("<br><br>"),
          ]),
        ),
      )
      .join("") +
    section(
      "Vocabulary",
      vocab.map(([w, m, x]) => [w, m + ". " + x]),
    ) +
    section(
      "Grammar",
      grammar.map(([t, q, a, b, e], i) => [
        q + " (" + ((i * 7 + q.length) % 2 ? [a, b] : [b, a]).join(" / ") + ")",
        a + ". " + e,
      ]),
    ) +
    section(
      "Writing and speaking practice",
      workshops.map(([topic, q, plan, cue, follow]) => [
        topic,
        [q, plan, cue, follow].join("<br><br>"),
      ]),
    ) +
    "</html>";
  download(html, "text/html", "BandPilot-revision.html");
}
