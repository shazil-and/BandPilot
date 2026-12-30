import { useDraftFlush } from "./draft-flush.js";
import { scheduleRule } from "./coach.js";
import { guides } from "./syntax.js";
import { HistoryPanel } from "./advanced.jsx";
import { size, paths } from "./curriculum.js";
import React, { useState } from "react";
import {
  Bookmark,
  ArrowRight,
  Check,
  ChevronRight,
  ChevronLeft,
  Volume2,
  RotateCcw,
} from "lucide-react";
import { StudyIcon } from "./details.jsx";
import { vocab, grammar } from "./content.js";
import { applications } from "./exercises.js";
function shuffle(array) {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const indices = (data, topic) =>
  data.flatMap((row, k) =>
    topic === "All topics" || row.at(-1) === topic ? [k] : [],
  );
function Topic({ data, value, change }) {
  return (
    <select
      aria-label="Topic"
      value={value}
      onChange={(e) => change(e.target.value)}
    >
      {["All topics", ...new Set(data.map((row) => row.at(-1)))].map((name) => (
        <option key={name}>{name}</option>
      ))}
    </select>
  );
}
export function Worked({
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
}) {
  const [question, answer, why] = applications[i * size + j];
  const [open, O] = useState(false);
  const text = work.text || "";
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const canCompare = !!(words || clip);
  const matches =
    text
      .trim()
      .toLowerCase()
      .replace(/[.!?]+$/, "") === answer.toLowerCase();
  return (
    <section className="card pad worked">
      <h2>Try it yourself</h2>
      <p className="reading">{question}</p>
      {i === 3 && (
        <Recorder
          prompt={question}
          maxSeconds={120}
          url={clip}
          onBusy={recording}
          onRecord={(url) => {
            listen(url);
            O(false);
            store({ reflected: false });
          }}
        />
      )}
      <textarea
        aria-label="Your practice response"
        maxLength={3500}
        placeholder={
          i === 3
            ? "Add keywords to guide your answer…"
            : i === 2
              ? "Write your first draft here…"
              : "Explain your answer in your own words…"
        }
        value={text}
        onChange={(e) => {
          store({ text: e.target.value, reflected: false });
          O(false);
        }}
        onBlur={persist}
      />
      <div className="row compareRow">
        <button
          className="secondary"
          aria-expanded={open}
          disabled={busy}
          onClick={() => O(!open)}
        >
          {open
            ? "Hide example"
            : canCompare
              ? "Compare with example"
              : "See an example"}
        </button>
        <small>
          {words} {words === 1 ? "word" : "words"}
        </small>
      </div>
      {open && (
        <div className="note">
          <b>
            {matches
              ? "You matched the example"
              : i < 2
                ? "Suggested answer"
                : "One possible response"}
          </b>
          <p>{answer}</p>
          {why}
          <p>
            <b>{reflect}</b>
          </p>
          {canCompare && (
            <label className="reviewTick">
              <input
                type="checkbox"
                checked={!!work.reflected}
                onChange={(e) => store({ reflected: e.target.checked })}
              />
              I’ve compared my response
            </label>
          )}
        </div>
      )}
    </section>
  );
}
export function Quiz({ d, finish, go, daily, initial, day }) {
  const completed = d.grammarDone || [];
  const [find, search] = useState("");
  const [section, view] = useState(0);
  const [topic, topicSet] = useState("All topics");
  const [k, K] = useState(() =>
    daily
      ? Math.floor(Date.parse(day()) / 86400000) % grammar.length
      : grammar[+initial]
        ? +initial
        : grammar.findIndex((_, i) => !completed.includes(i)) < 0
          ? 0
          : grammar.findIndex((_, i) => !completed.includes(i)),
  );
  const [answer, setAnswer] = useState(""),
    [done, Done] = useState(false);
  const ids = indices(grammar, topic),
    [t, q, yes, no, why, group] = grammar[k];
  const correct = ids.filter((x) => completed.includes(x)).length;
  const filtered = ids.filter((i) =>
    [grammar[i][0], grammar[i][5], grammar[i][4]]
      .join(" ")
      .toLowerCase()
      .includes(find.trim().toLowerCase()),
  );
  const choices = React.useMemo(() => shuffle([yes, no]), [k]);
  function pick(id) {
    K(id);
    view(0);
    setAnswer("");
    Done(false);
  }
  function choose(x) {
    if (answer) return;
    setAnswer(x);
    const pass = x === yes;
    const link = "Grammar/" + k;
    const mistakes = pass
      ? d.mistakes.filter((m) => m.page !== link)
      : [
          { title: t, review: q + "\n\n" + yes + " — " + why, page: link },
          ...d.mistakes.filter((m) => m.page !== link),
        ];
    finish(t, 1, {
      ruleReviews: {
        ...d.ruleReviews,
        [k]: scheduleRule(d.ruleReviews?.[k], pass, day),
      },
      grammarDone: pass
        ? [...new Set([...completed, k])]
        : completed.filter((i) => i !== k),
      mistakes,
    });
  }
  const prompt = (
    <>
      <div className="promptTop">
        <small>
          {group} ·{" "}
          {daily
            ? "Daily question"
            : "Question " + (ids.indexOf(k) + 1) + " of " + ids.length}
        </small>
        <StudyIcon kind={2} />
      </div>
      <h3>{t}</h3>
      {!daily && (
        <div className="ruleStudy">
          <small>How it works</small>
          <p>{why}</p>
          <details key={k}>
            <summary>See the sentence in context</summary>
            <p>{q.replace("___", yes)}</p>
          </details>
        </div>
      )}
      <p className="reading">{q}</p>
      {choices.map((x) => (
        <button
          key={x}
          disabled={!!answer}
          className={
            "choice " +
            (answer && x === yes ? "pass" : x === answer ? "selected" : "")
          }
          onClick={() => choose(x)}
        >
          {x}
          {answer && x === yes && <Check />}
        </button>
      ))}
      {answer && (
        <>
          <div className="note" role="status">
            <b>{answer === yes ? "Correct" : "Review this rule"}</b>
            <p>{q.replace("___", yes)}</p>
            {why}
          </div>
          <div className="wrap">
            {answer !== yes && (
              <button className="secondary" onClick={() => pick(k)}>
                Try again
              </button>
            )}
            <button
              className="primary"
              onClick={() => {
                if (daily) return Done(true);
                const next = ids[ids.indexOf(k) + 1];
                if (next === undefined) Done(true);
                else {
                  pick(next);
                  document
                    .querySelector(".grammarStudio .pattern")
                    ?.scrollIntoView({ block: "start" });
                }
              }}
            >
              {daily || ids.at(-1) === k ? "Finish" : "Next question"}
              <ArrowRight />
            </button>
          </div>
        </>
      )}
    </>
  );
  if (daily)
    return (
      <div className="drillBody">
        {done ? (
          <>
            <p>Daily practice complete</p>
            <button className="secondary" onClick={() => go("Grammar")}>
              Explore grammar <ArrowRight />
            </button>
          </>
        ) : (
          prompt
        )}
      </div>
    );
  return (
    <>
      <div className="card syntaxBar">
        <div>
          <small>Grammar library</small>
          <strong>
            {Object.keys(guides).length} topics · {grammar.length} questions
          </strong>
        </div>
        <div>
          <progress
            aria-label="Grammar progress"
            max={grammar.length}
            value={completed.length}
          />
          <small>{completed.length} correct</small>
        </div>
        <a
          href="#grammarTopics"
          onClick={(e) => {
            e.preventDefault();
            document
              .getElementById("grammarTopics")
              .scrollIntoView({ block: "start" });
            document
              .getElementById("grammarLookup")
              .focus({ preventScroll: true });
          }}
        >
          Browse topics <ArrowRight />
        </a>
      </div>
      <div className="studyGrid grammarStudio">
        <div>
          <section className="card pattern">
            <small>
              Topic{" "}
              {String(Object.keys(guides).indexOf(group) + 1).padStart(2, "0")}{" "}
              · {group}
            </small>
            <h2>{guides[group][0]}</h2>
            <div className="patternTabs">
              {["Rule", "Example", "Self-check"].map((name, i) => (
                <button
                  key={name}
                  aria-pressed={section === i}
                  onClick={() => view(i)}
                >
                  {name}
                </button>
              ))}
            </div>
            <p key={group + section} aria-live="polite">
              {guides[group][section + 1]}
            </p>
          </section>
          <section className="card pad drillBody">
            {done ? (
              <>
                <h2>Set complete</h2>
                <p>
                  {correct} of {ids.length} answered correctly in this set.
                  Revisit missed questions in the Mistake book.
                </p>
                <div className="wrap">
                  <button
                    className="primary"
                    onClick={() =>
                      pick(ids.find((i) => !completed.includes(i)) ?? ids[0])
                    }
                  >
                    {correct === ids.length
                      ? "Practise again"
                      : "Review remaining"}
                  </button>
                  <button
                    className="secondary"
                    onClick={() => go("Mistake book")}
                  >
                    Mistake book
                  </button>
                </div>
              </>
            ) : (
              prompt
            )}
          </section>
        </div>
        <section className="card pad bank" id="grammarTopics">
          <h2>Grammar topics</h2>
          <input
            type="search"
            id="grammarLookup"
            placeholder="Find a rule or topic"
            aria-label="Find a rule or topic"
            value={find}
            onChange={(e) => {
              search(e.target.value);
              topicSet("All topics");
            }}
          />
          <Topic
            data={grammar}
            value={topic}
            change={(t) => {
              search("");
              topicSet(t);
              const list = indices(grammar, t);
              pick(list.find((i) => !completed.includes(i)) ?? list[0]);
            }}
          />
          <small>
            {correct} / {ids.length} correct
          </small>
          <div className="listScroll">
            {!filtered.length && (
              <p role="status">
                No matching rule. Try a topic such as “past” or “clauses”.
              </p>
            )}
            {filtered.map((i) => (
              <button
                className="item"
                aria-current={i === k ? "true" : undefined}
                key={i}
                onClick={() => {
                  if (find) {
                    topicSet(grammar[i][5]);
                    search("");
                  }
                  pick(i);
                  window.scrollTo(0, 0);
                }}
              >
                <div>
                  <small>{grammar[i][5]}</small>
                  <b>{grammar[i][0]}</b>
                </div>
                {completed.includes(i) ? <Check /> : <ChevronRight />}
              </button>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
export function Words({
  d,
  save,
  finish,
  title,
  saveItem,
  initial,
  day,
  speak,
}) {
  const [topic, filter] = useState("All topics"),
    [text, search] = useState(""),
    [status, mode] = useState("All words"),
    [page, pageSet] = useState(0);
  const due = (i) => d.words[vocab[i][0]]?.due <= day();
  const [k, K] = useState(() =>
    vocab[+initial]
      ? +initial
      : vocab.findIndex((_, i) => due(i)) >= 0
        ? vocab.findIndex((_, i) => due(i))
        : Math.max(
            0,
            vocab.findIndex(([w]) => !d.words[w]),
          ),
  );
  const [shown, show] = useState(false),
    [test, Test] = useState(false),
    [answer, Answer] = useState(""),
    [empty, Empty] = useState(false);
  const [w, m, e, group] = vocab[k];
  function matching(t, s, q) {
    return indices(vocab, t).filter((i) => {
      const [word, meaning] = vocab[i];
      return (
        (s === "All words" ||
          (s === "Due today" && due(i)) ||
          (s === "New" && !d.words[word]) ||
          (s === "Saved" && d.saved.includes(word))) &&
        (word + " " + meaning).toLowerCase().includes(q.trim().toLowerCase())
      );
    });
  }
  const ids = matching(topic, status, text),
    pages = Math.max(1, Math.ceil(ids.length / 8)),
    p = Math.min(pages - 1, page);
  function pick(i) {
    K(i);
    show(false);
    Answer("");
    Empty(false);
  }
  function reset(t, s, q) {
    filter(t);
    mode(s);
    search(q);
    pageSet(0);
    const id = matching(t, s, q)[0];
    if (id != null) pick(id);
    else Empty(true);
  }
  const options = React.useMemo(
    () =>
      shuffle([
        m,
        ...shuffle(indices(vocab, group).filter((x) => x !== k))
          .slice(0, 3)
          .map((x) => vocab[x][1]),
      ]),
    [k, test],
  );
  function next(good) {
    const level = good ? (d.words[w]?.level || 0) + 1 : 0;
    const link = "Vocabulary/" + k;
    finish("Vocabulary review", 1, {
      words: {
        ...d.words,
        [w]: { level, due: day([0, 1, 3, 7, 30][Math.min(level, 4)]) },
      },
      ...(test && !good
        ? {
            mistakes: [
              { title: w, page: link, review: m + "\n" + e },
              ...d.mistakes.filter((x) => x.page !== link),
            ],
          }
        : test && good
          ? { mistakes: d.mistakes.filter((x) => x.page !== link) }
          : {}),
    });
    const pos = ids.indexOf(k),
      next = ids[(pos + 1) % ids.length];
    if (
      ids.length < 2 &&
      (status === "New" || (status === "Due today" && good) || !ids.length)
    )
      Empty(true);
    else if (next != null) {
      pick(next);
      pageSet(Math.floor(ids.indexOf(next) / 8));
    }
  }
  return (
    <>
      {title}
      <div className="studyGrid">
        <section className="card pad deck">
          <div className="row">
            <div className="modes">
              {["Flashcards", "Quiz"].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={test === !!i}
                  onClick={() => {
                    Test(!!i);
                    Answer("");
                    show(false);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            {!empty && (
              <button
                aria-label="Save word"
                aria-pressed={d.saved.includes(w)}
                onClick={() => {
                  if (status === "Saved" && d.saved.includes(w)) {
                    const n = ids.find((i) => i !== k);
                    if (n == null) Empty(true);
                    else pick(n);
                  }
                  saveItem(w);
                }}
              >
                <Bookmark
                  fill={d.saved.includes(w) ? "currentColor" : "none"}
                />
              </button>
            )}
          </div>
          {empty ? (
            <div className="flash">
              <h3>No words in this selection</h3>
              <button
                className="secondary bottom"
                onClick={() => reset("All topics", "All words", "")}
              >
                Show all words
              </button>
            </div>
          ) : (
            <>
              <div className="flash wordFace">
                <StudyIcon kind={4} />
                <small>
                  {group} ·{" "}
                  {d.words[w]?.due ? "Review " + d.words[w].due : "New word"}
                </small>
                <h1>
                  {w}{" "}
                  <button aria-label="Hear word" onClick={() => speak(w)}>
                    <Volume2 />
                  </button>
                </h1>
                {!test && !shown && (
                  <button className="primary bottom" onClick={() => show(true)}>
                    Reveal meaning
                  </button>
                )}
                {test && !answer && <p>Which definition fits?</p>}
                {shown && (
                  <>
                    <p>
                      <b>{m}</b>
                    </p>
                    <p>{e}</p>
                    <button className="link" onClick={() => speak(e)}>
                      <Volume2 />
                      Hear example
                    </button>
                    <label className="wordSentence">
                      Use it in your own sentence
                      <textarea
                        key={w}
                        maxLength={250}
                        defaultValue={d.sentences?.[w] || ""}
                        onBlur={(ev) =>
                          save({
                            sentences: { ...d.sentences, [w]: ev.target.value },
                          })
                        }
                        placeholder={
                          "Write a sentence with “" + w.toLowerCase() + "”…"
                        }
                      />
                    </label>
                    <div className="wrap">
                      <button className="secondary" onClick={() => next(false)}>
                        Review again
                      </button>
                      <button className="primary" onClick={() => next(true)}>
                        Got it <Check />
                      </button>
                    </div>
                  </>
                )}
              </div>
              {test && (
                <div className="drillBody">
                  {options.map((x) => (
                    <button
                      className={
                        "choice " +
                        (answer && x === m
                          ? "pass"
                          : answer === x
                            ? "selected"
                            : "")
                      }
                      disabled={!!answer}
                      key={x}
                      onClick={() => Answer(x)}
                    >
                      {x}
                      {answer && x === m && <Check />}
                    </button>
                  ))}
                  {answer && (
                    <>
                      <div className="note" role="status">
                        <b>
                          {answer === m
                            ? "Correct"
                            : "The answer is “" + m + "”."}
                        </b>
                        <p>{e}</p>
                      </div>
                      <button
                        className="primary"
                        onClick={() => next(answer === m)}
                      >
                        Next word <ArrowRight />
                      </button>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </section>
        <section className="card pad bank">
          <div className="row">
            <h2>Word bank</h2>
            <small>{ids.length} words</small>
          </div>
          <input
            type="search"
            placeholder="Find a word or definition"
            aria-label="Search word bank"
            value={text}
            onChange={(e) => reset(topic, status, e.target.value)}
          />
          <div className="filters">
            <Topic
              data={vocab}
              value={topic}
              change={(t) => reset(t, status, text)}
            />
            <select
              aria-label="Review status"
              value={status}
              onChange={(e) => reset(topic, e.target.value, text)}
            >
              {["All words", "New", "Due today", "Saved"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          {ids.slice(8 * p, 8 * p + 8).map((i) => (
            <button
              key={i}
              className="item"
              aria-current={i === k ? "true" : undefined}
              onClick={() => {
                pick(i);
                window.scrollTo(0, 0);
              }}
            >
              <b>{vocab[i][0]}</b>
              <small>
                {due(i)
                  ? "Due"
                  : d.words[vocab[i][0]]
                    ? "Level " + d.words[vocab[i][0]].level
                    : "New"}
              </small>
              <ChevronRight />
            </button>
          ))}
          {pages > 1 && (
            <div className="row bottom">
              <button
                className="secondary"
                aria-label="Previous words"
                disabled={!p}
                onClick={() => pageSet(p - 1)}
              >
                <ChevronLeft />
              </button>
              <small>
                {p + 1} / {pages}
              </small>
              <button
                className="secondary"
                aria-label="More words"
                disabled={p === pages - 1}
                onClick={() => pageSet(p + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

import { workshops } from "./exercises.js";
export function Workshop({ d, save, Recorder }) {
  const [index, I] = useState(0),
    [oral, S] = useState(false),
    [url, U] = useState(""),
    [busy, B] = useState(false);
  const [topic, question, hint, cue, follow] = workshops[index],
    key = (oral ? "talk" : "essay") + index;
  const [draft, D] = useState(d.workshopDrafts?.[key] || "");
  const dirty = draft !== (d.workshopDrafts?.[key] || "");
  const count = draft.trim().split(/\s+/).filter(Boolean).length;
  React.useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  function commit() {
    if (dirty) save({ workshopDrafts: { ...d.workshopDrafts, [key]: draft } });
  }
  const flushDraft = useDraftFlush(
    dirty ? commit : null,
    [draft, dirty, key],
    1500,
  );
  function change(i, voice) {
    if (i === index && voice === oral) return;
    if (
      url &&
      !window.confirm(
        "Switching will discard this practice recording. Continue?",
      )
    )
      return;
    flushDraft();
    I(i);
    S(voice);
    U("");
    D(d.workshopDrafts?.[(voice ? "talk" : "essay") + i] || "");
  }
  return (
    <section className="card pad bottom deck workshop">
      <div className="row">
        <h2>Writing & speaking practice</h2>
        <div className="modes">
          {["Writing", "Speaking"].map((mode, i) => (
            <button
              disabled={busy}
              aria-pressed={oral === !!i}
              key={mode}
              onClick={() => change(index, !!i)}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>
      <div className="studyGrid bottom">
        <div>
          <select
            aria-label="Practice topic"
            disabled={busy}
            value={index}
            onChange={(e) => change(+e.target.value, oral)}
          >
            {workshops.map(([name], i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
          <small>
            {oral
              ? "Part 2 · Prepare for 1 minute, then speak for up to 2 minutes"
              : "Task 2 · Aim for 250 words in 40 minutes"}
          </small>
          <p className="reading">{oral ? cue : question}</p>
          {oral && (
            <Recorder
              key={index}
              prompt={cue}
              onBusy={B}
              onRecord={U}
              url={url}
              maxSeconds={120}
            />
          )}
          <details key={key}>
            <summary>
              {oral ? "Part 3 discussion question" : "Planning hint"}
            </summary>
            <p>{oral ? follow : hint}</p>
          </details>
        </div>
        <div>
          <textarea
            aria-label={oral ? "Speaking notes" : "Essay draft"}
            value={draft}
            maxLength={8500}
            onChange={(e) => D(e.target.value)}
            placeholder={
              oral ? "Jot down a few keywords…" : "Write your response…"
            }
          />
          <HistoryPanel
            d={d}
            id={"practice/" + key}
            value={draft}
            restore={(text) => {
              D(text);
              save({ workshopDrafts: { ...d.workshopDrafts, [key]: text } });
            }}
          />
          <div className="row">
            <small>
              {count} {count === 1 ? "word" : "words"}
            </small>
            <button
              className="secondary"
              disabled={!dirty}
              onClick={flushDraft}
            >
              {!dirty && draft ? "Draft saved" : "Save draft"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
