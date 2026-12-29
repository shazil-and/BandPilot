import { grammar, lessons, skills, vocab, tips } from "./content.js";
import { resume, reviewsDue, upcoming } from "./learning.js";
import { readiness } from "./intelligence.js";

export function overall(scores) {
  return scores.length === 4 &&
    Array.from(scores).every((x) => Number.isFinite(x) && x >= 1 && x <= 9)
    ? (Math.round(scores.reduce((a, b) => a + b, 0) / 2) / 2).toFixed(1)
    : "—";
}
export function scheduleRule(previous, correct, day) {
  const level = correct ? Math.min(5, (previous?.level || 0) + 1) : 0;
  return { level, due: day([0, 1, 3, 7, 14, 30][level]) };
}
export function studyQueue(d, today) {
  const queue = [];
  for (const item of d.mistakes) {
    const m = /^(Grammar|Lesson|Vocabulary)\/(\d+)(?:\/(\d+))?$/.exec(
      item?.page,
    );
    if (!m) continue;
    const title =
      m[1] === "Lesson"
        ? lessons[m[2]]?.[m[3]]
        : m[1] === "Grammar"
          ? grammar[m[2]]?.[0]
          : vocab[m[2]]?.[0];
    if (title)
      queue.push({
        title,
        path: item.page,
        reason: "Missed last time",
        date: "",
      });
  }
  for (const [i, item] of Object.entries(d.ruleReviews || {})) {
    if (grammar[i] && item?.due <= today)
      queue.push({
        title: grammar[i][0],
        path: "Grammar/" + i,
        reason: "Grammar review",
        date: item.due,
      });
  }
  for (const [i, [word]] of vocab.entries()) {
    const due = d.words[word]?.due;
    if (due && due <= today)
      queue.push({
        title: word,
        path: "Vocabulary/" + i,
        reason: "Word review",
        date: due,
      });
  }
  const due = reviewsDue(d, today);
  if (due.length)
    queue.push({
      title: due[0].title,
      path: "Learn",
      reason: "Lesson recall",
      date: due[0].due,
    });
  const seen = new Set();
  const entries = queue
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter((item) => {
      if (seen.has(item.path)) return false;
      seen.add(item.path);
      return true;
    });
  return { entries, count: entries.length + Math.max(0, due.length - 1) };
}
export function lessonFocus(d, requested) {
  const [first, step] = resume(d);
  const report = readiness(d);
  const f = report.hasEvidence ? report.focus : null;
  let i = f?.i ?? first,
    j = f?.target ?? (f ? upcoming(d, i) : step);
  if (requested && lessons[requested[0]]?.[requested[1]]) [i, j] = requested;
  if (j < 0) j = 0;
  return {
    path: "Lesson/" + i + "/" + j,
    title: lessons[i][j],
    skill: skills[i],
    tip: tips[i][j],
    reason: requested
      ? "Your lesson"
      : f?.part
        ? "Part " + f.part + " below 70% in multiple attempts"
        : f?.errors
          ? "A mistake to revisit"
          : f?.mean != null
            ? "Recent timed average " + f.mean.toFixed(1)
            : d.placement
              ? "Based on your placement"
              : "Your course sequence",
  };
}
export function writingCheck(text, minimum) {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const paragraphs = text.split(/\n+/).filter((x) => x.trim()).length;
  const sentences = text.split(/[.!?]+(?:\s+|$)/).filter((x) => x.trim());
  const long = sentences.filter(
    (x) => x.trim().split(/\s+/).length > 35,
  ).length;
  const counts = new Map();
  for (const word of text.toLowerCase().match(/[a-z]{5,}/g) || []) {
    if (
      ![
        "their",
        "there",
        "which",
        "would",
        "could",
        "should",
        "these",
        "those",
        "about",
        "where",
        "other",
      ].includes(word)
    )
      counts.set(word, (counts.get(word) || 0) + 1);
  }
  const repeat = [...counts]
    .filter(([, n]) => n >= 4)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  return {
    words: tokens.length,
    remaining: Math.max(0, minimum - tokens.length),
    paragraphs,
    long,
    repeat,
  };
}
export function speechCheck(transcript, seconds) {
  if (!transcript?.trim() || !Number.isFinite(seconds) || seconds < 5)
    return null;
  const count = transcript.trim().split(/\s+/).length;
  return {
    count,
    seconds: Math.round(seconds),
    pace: Math.round((count * 60) / seconds),
  };
}
