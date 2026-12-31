import React, { useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  Headphones,
  Pause,
  Square,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
  AudioLines,
  ChevronRight,
  CircleCheck,
  NotebookPen,
  ArrowUpRight,
} from "lucide-react";
import { listening, lessons } from "./content.js";
import { correctAnswer } from "./papers.js";
import waves from "./waves.json";
import "./listening.css";

const clock = (t) =>
  Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
export function Player({ src, title, caption, onListen }) {
  const el = useRef(null),
    [position, seek] = useState(0),
    [playing, run] = useState(false),
    [rate, setRate] = useState(1),
    [muted, mute] = useState(false),
    [error, fail] = useState(false),
    [duration, peaks] = waves[src];
  function jump(value) {
    el.current.currentTime = Math.min(duration, Math.max(0, value));
    seek(el.current.currentTime);
  }
  async function toggle() {
    const audio = el.current;
    if (!audio.paused) return audio.pause();
    if (error) {
      audio.load();
      fail(false);
    }
    try {
      await audio.play();
    } catch (e) {
      if (e.name !== "AbortError") fail(true);
    }
  }
  return (
    <section className="soundCard" aria-label="Practice recording">
      <audio
        ref={el}
        src={src}
        preload="metadata"
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          seek(t);
          if (t > 0) onListen?.();
        }}
        onPlaying={() => run(true)}
        onPause={() => run(false)}
        onEnded={() => run(false)}
        onError={() => fail(true)}
      />
      <div className="row">
        <span className="soundTag">
          <AudioLines />
          {caption}
        </span>
        <button
          className="soundIcon"
          aria-label={muted ? "Unmute audio" : "Mute audio"}
          onClick={() => {
            el.current.muted = !muted;
            mute(!muted);
          }}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </button>
      </div>
      <h2>{title}</h2>
      <div className="soundTransport">
        <button
          className="soundPlay"
          aria-label={
            error
              ? "Retry recording"
              : playing
                ? "Pause recording"
                : position > 0 && position < duration ? "Resume recording" : "Play recording"
          }
          onClick={toggle}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <button className="soundIcon" type="button" aria-label="Stop playback" title="Stop playback" disabled={!playing && !position} onClick={()=>{el.current.pause();jump(0);run(false)}}><Square size={17} fill="currentColor"/></button>
        <div className="soundSeek">
          <svg
            aria-hidden="true"
            viewBox="0 0 496 100"
            preserveAspectRatio="none"
          >
            {peaks.map((v, i) => (
              <rect
                key={i}
                x={i * 4}
                y={(100 - v) / 2}
                width={2.6}
                height={v}
                rx={1.3}
                fill={
                  i / peaks.length < position / duration ? "#ff794f" : "#bdbeb8"
                }
              />
            ))}
          </svg>
          <input
            type="range"
            min="0"
            max={duration}
            step=".1"
            aria-label="Recording position"
            aria-valuetext={clock(position) + " of " + clock(duration)}
            value={position}
            onChange={(e) => jump(+e.target.value)}
          />
        </div>
      </div>
      <div className="soundFoot">
        <button
          aria-label="Back 10s"
          onClick={() => jump(position - 10)}
        >
          <RotateCcw />
          10s
        </button>
        <span>
          {clock(position)} <i>/</i> {clock(duration)}
        </span>
        <select
          aria-label="Playback speed"
          value={rate}
          onChange={(e) => {
            setRate(+e.target.value);
            el.current.playbackRate = +e.target.value;
          }}
        >
          {[0.75, 1, 1.25, 1.5].map((x) => (
            <option key={x} value={x}>
              {x}×
            </option>
          ))}
        </select>
      </div>
      {error && (
        <div role="alert">
          Recording unavailable. Check your connection and press play to retry.
        </div>
      )}
    </section>
  );
}
const names = ["Conversation", "Guided tour", "Discussion", "Lecture"];
const variants = {
  "9:15": ["9.15", "09:15", "0915", "nine fifteen"],
  theatre: ["theater"],
  email: ["e-mail"],
  14: ["14th", "fourteenth"],
  10: ["ten"],
  15: ["fifteen", "£15"],
  20: ["twenty"],
  5: ["five"],
  80: ["eighty"],
};
export function Listening({ go, d, save, finish, start }) {
  const [part, pick] = useState(d.listenPart || 0),
    [responses, update] = useState(d.listeningWork || {}),
    [played, mark] = useState(false),
    [scored, score] = useState(false);
  const block = listening[part],
    answers = responses[part] || {},
    count = block.qs.filter((_, j) => answers[j]?.trim()).length;
  const right = (q, j) =>
    correctAnswer({ ...q, accept: variants[q.a] || [] }, answers[j]);
  const total = block.qs.filter(right).length;
  const form = useRef(null);
  function change(k) {
    save({ listenPart: k, listeningWork: responses });
    pick(k);
    score(false);
    mark(false);
  }
  function submit(e) {
    e.preventDefault();
    if (!played || !count) return;
    score(true);
    finish(
      block.title + " · " + total + "/10",
      Math.max(1, Math.ceil(waves["/" + part + ".mp3"][0] / 60)),
      {
        listeningWork: responses,
        listenScores: { ...d.listenScores, [part]: total },
        mistakes: [
          ...block.qs.flatMap((q, j) =>
            right(q, j)
              ? []
              : [
                  {
                    title: block.title + " · " + q.q,
                    review: "Answer · " + q.a + "\n\n" + (q.why || block.text),
                    listenPart: part,
                    page: "Skill/0",
                  },
                ],
          ),
          ...d.mistakes.filter((m) => m.listenPart !== part),
        ].slice(0, 100),
      },
    );
    form.current.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <button className="link" onClick={() => go("Practice")}>
        <ChevronLeft />
        Practice
      </button>
      <div className="row heading listenHeading">
        <h1>Listening</h1>
        <button className="secondary" onClick={() => start(0, "exam")}>
          <Timer />
          Timed test · 30 min
          <ArrowUpRight />
        </button>
      </div>
      <button className="card listenStudy" onClick={() => go("Course/0")}>
        <NotebookPen />
        <b>Learn listening techniques</b>
        <small>
          {d.done.filter((x) => x.startsWith("0-")).length} /{" "}
          {lessons[0].length} lessons
        </small>
        <ChevronRight />
      </button>
      <div className="soundLayout">
        <div className="soundColumn">
          <Player
            key={part}
            src={"/" + part + ".mp3"}
            title={block.title}
            caption={"Part " + (part + 1) + " · " + names[part]}
            onListen={() => mark(true)}
          />
          <section className="card soundList">
            <h3>Practice recordings</h3>
            {listening.map((x, i) => (
              <button
                aria-pressed={part === i}
                key={i}
                onClick={() => change(i)}
                disabled={part === i}
              >
                <span>
                  {part === i ? <Headphones /> : String(i + 1).padStart(2, "0")}
                </span>
                <b>{x.title}</b>
                <small>
                  {d.listenScores?.[i] != null
                    ? d.listenScores[i] + "/10"
                    : clock(waves["/" + i + ".mp3"][0])}
                </small>
              </button>
            ))}
          </section>
        </div>
        <form className="card pad listenForm" ref={form} onSubmit={submit}>
          <div className="row">
            <h2>{scored ? "Your results" : "Complete the notes"}</h2>
            <strong aria-live="polite">{scored ? total : count} / 10</strong>
          </div>
          <p>
            {scored
              ? "Compare your answers with the recording."
              : "Play the recording and enter one word or a number for each answer."}
          </p>
          {scored && (
            <details>
              <summary>Read transcript</summary>
              <p>{block.text}</p>
            </details>
          )}
          <div className="listeningFields">
            {block.qs.map((q, j) => (
              <label key={q.key}>
                <span>
                  <i>{j + 1}</i>
                  {q.q}
                </span>
                <input
                  autoComplete="off"
                  spellCheck="false"
                  maxLength="72"
                  placeholder="Your answer"
                  readOnly={scored}
                  value={answers[j] || ""}
                  onChange={(e) =>
                    update({
                      ...responses,
                      [part]: { ...answers, [j]: e.target.value },
                    })
                  }
                  onBlur={() => {
                    if (!scored)
                      save({ listeningWork: responses, listenPart: part });
                  }}
                />
                {scored && (
                  <small
                    className={right(q, j) ? "correctAnswer" : "fixAnswer"}
                  >
                    {right(q, j) ? "Correct" : "Answer · " + q.a}
                  </small>
                )}
              </label>
            ))}
          </div>
          <div className="row soundSubmit">
            {scored ? (
              <>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    const next = { ...responses, [part]: {} };
                    update(next);
                    save({ listeningWork: next });
                    score(false);
                    mark(false);
                    form.current.scrollIntoView();
                  }}
                >
                  Try again
                </button>
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    change((part + 1) % 4);
                    window.scrollTo(0, 0);
                  }}
                >
                  {part === 3 ? "First part" : "Next part"}
                  <ArrowRight />
                </button>
              </>
            ) : (
              <>
                <small>
                  {!played
                    ? "Listen before checking"
                    : 10 - count + " unanswered"}
                </small>
                <button
                  type="submit"
                  className="primary"
                  disabled={!played || !count}
                >
                  Check answers
                  <Check />
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </>
  );
}

export function ExamAudio({ audio, part, track, running, play }) {
  const [elapsed, tick] = useState(0),
    [duration, length] = useState(track.duration || 0),
    [volume, adjust] = useState(1),
    [waiting, buffer] = useState(false),
    [failed, error] = useState(false);
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    const update = () => {
      tick(Math.floor(el.currentTime));
      if (Number.isFinite(el.duration)) length(el.duration);
    };
    const stalled = () => buffer(true);
    const ready = () => {
      buffer(false);
      error(false);
    };
    const fail = () => {
      buffer(false);
      error(true);
    };
    const listeners = {
      timeupdate: update,
      loadedmetadata: update,
      waiting: stalled,
      playing: ready,
      canplay: ready,
      error: fail,
    };
    update();
    adjust(el.volume);
    if (el.error) fail();
    for (const [name, fn] of Object.entries(listeners))
      el.addEventListener(name, fn);
    return () => {
      for (const [name, fn] of Object.entries(listeners))
        el.removeEventListener(name, fn);
    };
  }, [audio, part]);
  return (
    <>
      <section className="soundCard examAudio" aria-label="Test recording">
        <div className="row">
          <span className="soundTag">
            <AudioLines />
            Recording {part + 1} of 4
          </span>
          <strong role="status">
            {failed
              ? "Unavailable"
              : waiting
                ? "Loading…"
                : running
                  ? "Playing"
                  : "Ready"}
          </strong>
        </div>
        <progress
          value={elapsed}
          max={duration || 1}
          aria-label="Recording progress"
        />
        <div className="row">
          <span>
            {clock(elapsed)} / {duration ? clock(duration) : "–:––"}
          </span>
          <label>
            <Volume2 />
            <input
              aria-label="Playback volume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => {
                audio.current.volume = Number(e.target.value);
                adjust(audio.current.volume);
              }}
            />
          </label>
        </div>
        {(!running || failed) && (
          <button
            className="primary"
            onClick={() => {
              if (failed) audio.current.load();
              play();
            }}
          >
            <Play />
            {failed ? "Retry audio" : "Resume audio"}
          </button>
        )}
      </section>
      {track.intro && <p>{track.intro}</p>}
      <p>Use the pauses to read ahead. Each recording plays once.</p>
    </>
  );
}
