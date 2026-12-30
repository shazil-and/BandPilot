import React, { useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  RefreshCw,
  Lightbulb,
  Mic,
  BookOpen,
  CheckCircle2,
} from "lucide-react";
import { studyQueue, lessonFocus, writingCheck } from "./coach.js";
export function Revision({ d, day, go }) {
  const { entries, count } = studyQueue(d, day());
  if (!count) return null;
  return (
    <details className="reviewTray">
      <summary>
        <RefreshCw />
        Review queue <b>{count}</b>
        <ChevronRight />
      </summary>
      {entries.slice(0, 4).map(({ title, reason, path }) => (
        <button key={path} onClick={() => go(path)}>
          <span>
            <small>{reason}</small>
            <strong>{title}</strong>
          </span>
          <ArrowRight />
        </button>
      ))}
    </details>
  );
}
export function Focus({ focus, go, onAsk }) {
  return (
    <div className="focusStrip">
      <BookOpen />
      <div>
        <small>
          {focus.skill} · {focus.reason}
        </small>
        <strong>{focus.title}</strong>
      </div>
      <button className="link" onClick={() => go(focus.path)}>
        Lesson <ChevronRight />
      </button>
      <button className="secondary" onClick={onAsk}>
        Ask for help
      </button>
    </div>
  );
}
export function DraftCheck({ value = "", minimum }) {
  const report = writingCheck(value, minimum);
  return (
    <details className="draftCheck">
      <summary>
        <Lightbulb /> Check my draft
      </summary>
      <p>
        {report.remaining
          ? report.remaining +
            (report.remaining === 1 ? " more word" : " more words") +
            " to reach the minimum."
          : "Length target reached."}{" "}
        {report.paragraphs}{" "}
        {report.paragraphs === 1 ? "paragraph" : "paragraphs"}. Give each main
        idea its own paragraph.
      </p>
      {report.long > 0 && (
        <p>
          {report.long}{" "}
          {report.long === 1 ? "sentence exceeds" : "sentences exceed"} 35
          words. Check whether each connection is clear.
        </p>
      )}
      {!!report.repeat.length && (
        <p>
          Repeated words:{" "}
          {report.repeat.map(([w, n]) => w + " (" + n + ")").join(", ")}. Keep
          key terms when a synonym would change the meaning.
        </p>
      )}
      <small>
        These checks run on your device. They do not predict your band.
      </small>
    </details>
  );
}
export function SkillReview({ criteria, pace }) {
  if (!criteria?.length && !pace?.length) return null;
  return (
    <section className="skillReview">
      <h2>Feedback by skill</h2>
      {criteria?.map(({ name, scores, labels }) => {
        const low = scores.indexOf(Math.min(...scores));
        return (
          <div key={name}>
            <h3>{name}</h3>
            {scores.map((score, k) => (
              <div className="criterionBar" key={k}>
                <span>{labels[k]}</span>
                <progress max="9" aria-label={labels[k]} value={score} />
                <strong>{score.toFixed(1)}</strong>
              </div>
            ))}
            <p>
              <CheckCircle2 /> Start with {labels[low].toLowerCase()}.{" "}
              {
                [
                  "Check that you answered every part of the question.",
                  "Check how each idea leads to the next.",
                  "Choose a precise word and check its usual partners.",
                  "Check that every clause has a subject and a matching verb.",
                ][low]
              }
            </p>
          </div>
        );
      })}
      {pace?.length > 0 && (
        <>
          <h3>
            <Mic /> Recorded pace
          </h3>
          {pace.map(({ name, count, seconds, pace }) => (
            <p key={name}>
              {name} · {count} {count === 1 ? "word" : "words"} in {seconds}s ·
              about {pace} words/min
            </p>
          ))}
          <small>
            Based on automatic transcripts and recording lengths, including
            silence. Listen for rushed phrases or long gaps. This is not a
            pronunciation score.
          </small>
        </>
      )}
    </section>
  );
}
