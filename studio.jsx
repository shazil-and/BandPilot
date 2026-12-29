import React, { useState, useEffect } from "react";
import {
  Headphones,
  BookOpen,
  PenLine,
  Mic,
  RotateCcw,
  Check,
  ChevronRight,
  Minus,
  Plus,
  Target,
  Volume2,
  Bookmark,
  Search,
  ArrowRight,
  BookOpenText,
  Layers,
  ChevronLeft,
} from "lucide-react";
import { skills, vocab } from "./content.js";
import { prefixes, wordCount } from "./lexicon.js";
const icons = [Headphones, BookOpen, PenLine, Mic];
const colour = ["#bca4ff", "#72dec5", "#ff9961", "#8fcbff"];
export function Calculator({ title, save, d, go }) {
  const initial = skills.map((s, i) =>
    Number.isFinite(d.scores[i])
      ? Math.min(9, Math.max(0, Math.round(d.scores[i] * 2) / 2))
      : 6,
  );
  const [v, set] = useState(initial),
    [k, pick] = useState(0),
    [target, aim] = useState(+d.target || 7);
  const sum = v.reduce((a, b) => a + b, 0),
    mean = sum / 4,
    result = Math.round(mean * 2) / 2,
    need = Math.max(0, target * 4 - 1 - sum);
  function change(n) {
    set(v.map((s, i) => (k === i ? Math.min(9, Math.max(0, n)) : s)));
  }
  const Icon = icons[k];
  const low = v.indexOf(Math.min(...v));
  const path = [...v];
  for (let i = 0; i < need * 2; i++) {
    const next = path.indexOf(Math.min(...path));
    path[next] += 0.5;
  }

  return (
    <>
      {title}
      <div className="bandBench">
        <section className="machine" style={{ "--key": colour[k] }}>
          <div className="consoleLine">
            <b>BandPilot</b>
            <span>IELTS / 04</span>
            <button
              onClick={() => {
                set(initial);
                pick(0);
                aim(+d.target || 7);
              }}
            >
              <RotateCcw /> Reset
            </button>
          </div>
          <div className="readout">
            <div>
              <small>Overall band</small>
              <output aria-live="polite">{result.toFixed(1)}</output>
            </div>
            <div className="levels">
              {v.map((x, i) => (
                <div key={i}>
                  <div>
                    <i
                      style={{
                        height: (x / 9) * 100 + "%",
                        background: colour[i],
                      }}
                    />
                  </div>
                  {skills[i][0]}
                </div>
              ))}
            </div>
          </div>
          <div className="channels">
            {v.map((value, i) => {
              const I = icons[i];
              return (
                <button
                  key={i}
                  style={{ "--tone": colour[i] }}
                  aria-pressed={i === k}
                  onClick={() => pick(i)}
                >
                  <I />
                  <span>{skills[i]}</span>
                  <strong>{value.toFixed(1)}</strong>
                </button>
              );
            })}
          </div>
          <div className="tune">
            <button
              aria-label="Decrease band"
              disabled={v[k] <= 0}
              onClick={() => change(v[k] - 0.5)}
            >
              <Minus />
            </button>
            <label>
              <span>
                <Icon />
                {skills[k]} <b>{v[k].toFixed(1)}</b>
              </span>
              <input
                aria-label={skills[k] + " band"}
                type="range"
                min="0"
                max="9"
                step=".5"
                value={v[k]}
                onChange={(e) => change(+e.target.value)}
              />
            </label>
            <button
              aria-label="Increase band"
              disabled={v[k] >= 9}
              onClick={() => change(v[k] + 0.5)}
            >
              <Plus />
            </button>
          </div>
          <div className="keypad">
            {[4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((x) => (
              <button
                key={x}
                aria-pressed={v[k] === x}
                onClick={() => change(x)}
              >
                {x.toFixed(1)}
              </button>
            ))}
            <button
              className="nextKey"
              onClick={() => pick((k + 1) % 4)}
              aria-label="Next skill"
            >
              <ArrowRight />
            </button>
          </div>
        </section>
        <div className="bandNotes">
          <section className="card pad">
            <h2>
              <Target /> Target band
            </h2>
            <div className="targetPicker">
              {[4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((t) => (
                <button
                  key={t}
                  aria-pressed={target === t}
                  onClick={() => aim(t)}
                >
                  {t.toFixed(1)}
                </button>
              ))}
            </div>
            <div className="goalResult" aria-live="polite">
              <strong>
                {need
                  ? need +
                    " more " +
                    (need === 1 ? "point" : "points") +
                    " in total"
                  : "Target reached"}
              </strong>
              <p>
                {need
                  ? "To reach an overall " +
                    target.toFixed(1) +
                    ", add " +
                    need +
                    " across your four scores."
                  : "These scores meet your overall goal. Check whether your course requires minimum scores in each skill."}
              </p>
              {need > 0 && (
                <details>
                  <summary>One way to reach {target.toFixed(1)}</summary>
                  {skills.map((label, i) => (
                    <div className="row" key={label}>
                      <span>{label}</span>
                      <b>
                        {v[i].toFixed(1)} → {path[i].toFixed(1)}
                      </b>
                    </div>
                  ))}
                </details>
              )}
            </div>
            <button
              className="item"
              onClick={() => go(low ? "Skill/" + low : "Course/0")}
            >
              <BookOpen />
              <b>Study {skills[low]}</b>
              <ChevronRight />
            </button>
          </section>
          <section className="card pad">
            <h2>How it adds up</h2>
            <p className="equation">
              {sum} ÷ 4 = {+mean.toFixed(3)} <ArrowRight />{" "}
              <strong>{result.toFixed(1)}</strong>
            </p>
            <p>
              The average rounds to the nearest half band. For example, 6.25
              becomes 6.5 and 6.75 becomes 7.0.
            </p>
            <button
              className="primary"
              onClick={() => {
                if (
                  d.scores.some((x) => x != null) &&
                  !confirm(
                    "Replace your current progress scores with these self-ratings? Test history will stay unchanged.",
                  )
                )
                  return;
                save({ scores: v, self: true });
                go("Progress");
              }}
            >
              Save as self-assessment
            </button>
          </section>
        </div>
      </div>
    </>
  );
}

export function WordStudio(props) {
  const { initial, title, Deck } = props;
  const [mode, set] = useState(
    initial === "dictionary" ? "Dictionary" : "Study deck",
  );
  return (
    <>
      {title}
      <div className="studioSwitch">
        {[
          ["Study deck", Layers],
          ["Dictionary", BookOpenText],
        ].map(([name, I]) => (
          <button
            key={name}
            aria-pressed={name === mode}
            onClick={() => set(name)}
          >
            <I />
            {name}
          </button>
        ))}
      </div>
      <div hidden={mode !== "Study deck"}>
        <Deck {...props} title={null} />
      </div>
      {mode === "Dictionary" && <Dictionary {...props} />}
    </>
  );
}
function Dictionary({ d, save, speak, term = "" }) {
  const [text, type] = useState(term),
    [saved, filter] = useState(false),
    [data, load] = useState(null),
    [page, move] = useState(0),
    [retry, again] = useState(0);
  const q = text.toLowerCase().trim().replaceAll("_", " "),
    prefix = /^[a-z]{2}/.test(q) ? q.slice(0, 2) : q[0];
  const pins = Array.isArray(d.dictionary)
    ? d.dictionary.filter((x) => typeof x === "string")
    : [];
  const card = vocab.find(([word]) => word.toLowerCase() === q);
  const starter = [
    "adapt",
    "biodiversity",
    "coherent",
    "fluctuate",
    "incentive",
    "mitigate",
    "proportion",
    "sustainable",
  ];
  function search(t) {
    type(t);
    filter(false);
    move(0);
  }
  useEffect(() => {
    if (saved || !q || !prefixes.includes(prefix)) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/lexicon/" + prefix + ".json", {
          signal: controller.signal,
        });
        if (!response.ok) throw Error();
        const entries = await response.json();
        if (!controller.signal.aborted) load({ prefix, entries });
      } catch (e) {
        if (!controller.signal.aborted) load({ prefix, error: true });
      }
    }, 120);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [prefix, saved, retry]);
  const ready = data?.prefix === prefix;
  const hits = (ready && q ? data?.entries || [] : []).filter(([key]) =>
    key.startsWith(q),
  );
  const pages = Math.ceil(hits.length / 12);
  const current = Math.min(page, Math.max(0, pages - 1));
  return (
    <section className="card pad dictionary">
      <div className="row">
        <h2>English dictionary</h2>
        <small>{wordCount.toLocaleString("en")} words & phrases</small>
      </div>
      {pins.length >= 2500 && (
        <p>My list is full. Remove a bookmark to save a new word.</p>
      )}
      <div className="lexBar">
        <label>
          <Search />
          <input
            type="search"
            value={text}
            onChange={(e) => search(e.target.value)}
            aria-label="Look up a word"
            placeholder="Look up a word or phrase"
            maxLength={100}
          />
        </label>
        <button
          className="secondary"
          aria-pressed={saved}
          onClick={() => filter(!saved)}
        >
          <Bookmark /> My list ({pins.length})
        </button>
      </div>
      {!saved && card && (
        <div className="goalResult">
          <b>IELTS · {card[3]}</b>
          <h3>{card[0]}</h3>
          <p>{card[1]}</p>
          <p>“{card[2]}”</p>
          <button className="link" onClick={() => speak(card[2])}>
            <Volume2 /> Hear example
          </button>
        </div>
      )}
      {saved || !q ? (
        <>
          <h3>{saved ? "My list" : "Try an academic word"}</h3>
          <div className="wrap">
            {(saved ? pins : starter).map((t) => (
              <button className="secondary" key={t} onClick={() => search(t)}>
                {t}
              </button>
            ))}
          </div>
          {saved && !pins.length && (
            <p>Save a word with the bookmark next to its definition.</p>
          )}
        </>
      ) : !prefixes.includes(prefix) ? (
        <p>No match. Try the first two letters of a word.</p>
      ) : !ready ? (
        <p role="status">Looking up…</p>
      ) : data.error ? (
        <button
          className="secondary"
          onClick={() => {
            load(null);
            again(retry + 1);
          }}
        >
          Try loading again
        </button>
      ) : !hits.length ? (
        <p>
          No dictionary entry. Try a shorter spelling or the base form of the
          verb.
        </p>
      ) : (
        <>
          <small role="status">
            {hits.length} {hits.length === 1 ? "match" : "matches"}
          </small>
          {hits
            .slice(current * 12, current * 12 + 12)
            .map(([key, name, senses], i) => (
              <article key={key}>
                <div className="row">
                  <h3>{name}</h3>
                  <div className="wrap">
                    <button
                      aria-label={"Hear " + name}
                      onClick={() => speak(name)}
                    >
                      <Volume2 />
                    </button>
                    <button
                      disabled={pins.length >= 2500 && !pins.includes(key)}
                      aria-label={"Bookmark " + name}
                      aria-pressed={pins.includes(key)}
                      onClick={() =>
                        save({
                          dictionary: pins.includes(key)
                            ? pins.filter((x) => x !== key)
                            : [key, ...pins],
                        })
                      }
                    >
                      <Bookmark
                        fill={pins.includes(key) ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>
                <Sense row={senses[0]} search={search} />
                {senses.length > 1 && (
                  <details>
                    <summary>
                      {senses.length - 1} more{" "}
                      {senses.length === 2 ? "meaning" : "meanings"}
                    </summary>
                    {senses.slice(1).map((row, j) => (
                      <Sense key={j} row={row} search={search} />
                    ))}
                  </details>
                )}
              </article>
            ))}
          {pages > 1 && (
            <div className="row">
              <button
                className="secondary"
                disabled={!current}
                onClick={() => {
                  move(current - 1);
                  window.scrollTo(0, 0);
                }}
              >
                <ChevronLeft />
                Back
              </button>
              <small>
                {current + 1} / {pages}
              </small>
              <button
                className="secondary"
                disabled={current + 1 === pages}
                onClick={() => {
                  move(current + 1);
                  window.scrollTo(0, 0);
                }}
              >
                Next
                <ChevronRight />
              </button>
            </div>
          )}
        </>
      )}
      <p className="lexCredit">
        Adapted from WordNet 3.0 © 2006 Princeton University.{" "}
        <a href="/lexicon/LICENSE.txt" target="_blank" rel="noreferrer">
          Licence
        </a>
      </p>
    </section>
  );
}
function Sense({ row: [part, meaning, example, related], search }) {
  return (
    <div className="sense">
      <p>
        <em>{part}</em> {meaning}
      </p>
      {example && <blockquote>“{example}”</blockquote>}
      {related.length > 0 && (
        <div className="wrap">
          {related.map((name, i) => (
            <button
              key={i}
              className="link"
              onClick={() => {
                search(name);
                window.scrollTo(0, 0);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
