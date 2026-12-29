import React, { useState, useEffect, useRef } from "react";
import {
  History,
  TrendingUp,
  ChevronRight,
  Headphones,
  Mic,
  RefreshCw,
  ShieldCheck,
  Activity,
  Check,
} from "lucide-react";
import { skills, lessons } from "./content.js";
import { paths } from "./curriculum.js";
import { readiness, applyPlan } from "./intelligence.js";
export function Insights({ d, go, day, save, plan = false }) {
  const report = readiness(d),
    { rows, key, focus, hasEvidence } = report;
  const active = d.adaptive?.key === key;
  const next =
    focus &&
    (focus.target ??
      (lessons[focus.i][d.next[focus.i]] &&
      !d.done.includes(focus.i + "-" + d.next[focus.i])
        ? d.next[focus.i]
        : paths[focus.i].find((j) => !d.done.includes(focus.i + "-" + j))));
  const met = rows.filter((x) => x.mean >= d.target).length;
  if (plan && (!hasEvidence || !focus || (d.exam && d.exam <= day())))
    return null;
  return (
    <section className="card pad insight">
      <div className="row">
        <h2>{plan ? "Plan review" : "Exam readiness"}</h2>
        <small>
          {d.track} · Target {Number(d.target).toFixed(1)}
        </small>
      </div>
      {!plan && (
        <>
          <p>
            {met} of 4 skills average at or above target across your last three
            scored timed attempts per skill. Practice estimates only.
          </p>
          <div className="evidence">
            {rows.map((x) => (
              <button key={x.i} onClick={() => go("Mock tests")}>
                <b>{skills[x.i]}</b>
                <strong>{x.mean == null ? "—" : x.mean.toFixed(1)}</strong>
                <small>
                  {x.values.length
                    ? x.values.length +
                      " scored · " +
                      (x.delta == null
                        ? "First result"
                        : x.delta === 0
                          ? "Steady"
                          : (x.delta > 0 ? "+" : "") +
                            x.delta.toFixed(1) +
                            " last change")
                    : "Take a timed test"}
                </small>
                <progress
                  max="9"
                  value={x.mean || 0}
                  aria-label={skills[x.i] + " recent average"}
                />
                {!!x.part && <small>Part {x.part} below 70% twice</small>}
              </button>
            ))}
          </div>
        </>
      )}
      {hasEvidence && focus && (!d.exam || d.exam > day()) ? (
        <>
          <p>
            <b>
              {skills[focus.i]} · {lessons[focus.i][next]}
            </b>
            <br />
            {focus.mean != null
              ? "Recent average " + focus.mean.toFixed(1) + ". "
              : "Starting stage and lesson history. "}
            {focus.part
              ? "Part " + focus.part + " fell below 70% more than once. "
              : ""}
            {focus.errors ? focus.errors + " unresolved lesson mistakes. " : ""}
            {active
              ? "Your schedule uses this evidence."
              : d.dismissedPlan === key
                ? "Your earlier schedule is unchanged."
                : "Prioritise this skill and adjust the other lesson slots to your recent results."}
          </p>
          <div className="wrap">
            {!active && (
              <button
                className="primary"
                onClick={() => save(applyPlan(d, report, day()))}
              >
                <RefreshCw />
                Update my plan
              </button>
            )}
            {!active && d.dismissedPlan !== key && (
              <button
                className="link"
                onClick={() => save({ dismissedPlan: key })}
              >
                Keep current plan
              </button>
            )}
            {active && (
              <button
                className="link"
                onClick={() => go("Lesson/" + focus.i + "/" + next)}
              >
                Start lesson <ChevronRight />
              </button>
            )}
          </div>
        </>
      ) : (
        <button className="link bottom" onClick={() => go("Mock tests")}>
          Choose a timed test <ChevronRight />
        </button>
      )}
    </section>
  );
}
export function HistoryPanel({ d, id, value, restore }) {
  const items = (d.history || []).filter(
    (x) =>
      x.key === id && x.text !== value && Date.now() - x.at <= 30 * 86400000,
  );
  const [selected, pick] = useState(0);
  if (!items.length) return null;
  const item = items[selected] || items[0];
  return (
    <details className="versionBox">
      <summary>
        <History /> Previous versions ·{" "}
        {id.endsWith("/notes")
          ? "Notes"
          : id.endsWith("/text")
            ? "Response"
            : id.startsWith("exam/")
              ? "Task " + (+id.split("/").at(-1) + 1)
              : "Draft"}{" "}
        ({items.length})
      </summary>
      <p>
        Up to six earlier saves from the last 30 days. Restoring changes only
        this text.
      </p>
      <select
        aria-label="Version date"
        value={items.indexOf(item)}
        onChange={(e) => pick(+e.target.value)}
      >
        {items.map((x, i) => (
          <option key={i} value={i}>
            {new Date(x.at).toLocaleString()} · {x.text.length} characters
          </option>
        ))}
      </select>
      <div className="versionGrid">
        <div>
          <b>Earlier</b>
          <pre>{item.text}</pre>
        </div>
        <div>
          <b>Current</b>
          <pre>{value || "Empty"}</pre>
        </div>
      </div>
      <button
        type="button"
        className="secondary"
        onClick={(e) => {
          if (confirm("Replace the current text with this version?")) {
            restore(item.text);
            pick(0);
            e.currentTarget.closest("details").open = false;
          }
        }}
      >
        Restore this version
      </button>
    </details>
  );
}
export function Equipment({ Recorder }) {
  const [open, toggle] = useState(false),
    [url, setUrl] = useState(""),
    [busy, lock] = useState(false),
    [net, setNet] = useState(""),
    [heard, hear] = useState(false),
    [mic, listen] = useState(false);
  const controller = useRef();
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function test() {
    controller.current?.abort();
    const request = (controller.current = new AbortController());
    const timer = setTimeout(() => request.abort(), 8000),
      start = performance.now();
    setNet("Checking…");
    try {
      const result = await fetch("/healthz", {
        cache: "no-store",
        signal: request.signal,
      });
      if (!result.ok || (await result.json()).status !== "ok") throw Error();
      const ms = Math.round(performance.now() - start);
      if (request === controller.current)
        setNet(
          ms +
            " ms · " +
            (ms > 1000 ? "Slow response. Try another network." : "Connected"),
        );
    } catch {
      if (request === controller.current)
        setNet("Connection unavailable. Reconnect and retry.");
    } finally {
      clearTimeout(timer);
    }
  }
  return (
    <details
      className="equipment card"
      onToggle={(e) => {
        toggle(e.currentTarget.open);
        if (!e.currentTarget.open) {
          setUrl("");
          lock(false);
          hear(false);
          listen(false);
        }
      }}
    >
      <summary>
        <Headphones /> Exam device check <ChevronRight />
      </summary>
      {open && (
        <div className="checkGrid">
          <section>
            <b>1. Connection</b>
            <p>Check this server before starting your timer.</p>
            <button
              className="secondary"
              onClick={test}
              disabled={net === "Checking…"}
            >
              Check connection
            </button>
            <p role="status">{net}</p>
          </section>
          <section>
            <b>2. Headphones</b>
            <p>Play the clip at a comfortable volume.</p>
            <audio
              controls
              preload="none"
              src="/check.mp3"
              onPlaying={() => hear(true)}
            />
            {heard && <p>Playback started. Make sure you can hear it.</p>}
          </section>
          <section>
            <b>3. Microphone</b>
            <p>Say a sentence and replay it. The clip stays on this device.</p>
            <Recorder
              prompt="Tell me about your hometown."
              onRecord={(u) => {
                listen(false);
                setUrl(u);
              }}
              onBusy={lock}
              maxSeconds={10}
            />
            {url && (
              <>
                <audio src={url} controls onPlaying={() => listen(true)} />
                {mic && <p>Check for clear speech without distortion.</p>}
                <button
                  className="link"
                  disabled={busy}
                  onClick={() => setUrl("")}
                >
                  Discard clip
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </details>
  );
}
export function RequestReview({ api, notify, user, i, review, score, go }) {
  const [sent, done] = useState(false),
    [busy, wait] = useState(false);
  if (
    !user.email ||
    !user.reviews ||
    user.admin ||
    (user.pay && user.plan !== "Premium")
  )
    return null;
  return (
    <details className="versionBox">
      <summary>Request a second opinion</summary>
      <p>
        Share this {skills[i]} report with the site reviewer. Includes text and
        notes only. No audio is shared. Two requests per month.
      </p>
      {sent ? (
        <button className="link" onClick={() => go("Progress")}>
          View my reviews
        </button>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const question = e.currentTarget.elements.question.value;
            wait(true);
            try {
              await api("reviews", {
                question,
                skill: i,
                estimate: score || null,
              });
              done(true);
            } catch (e) {
              notify(e.message);
            } finally {
              wait(false);
            }
          }}
        >
          <textarea
            name="question"
            aria-label="Report to share"
            required
            maxLength={10000}
            defaultValue={review.slice(0, 10000)}
          />
          <button className="secondary" disabled={busy}>
            Share for review
          </button>
        </form>
      )}
    </details>
  );
}
