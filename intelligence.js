import { paths } from "./curriculum.js";
import { lessons } from "./content.js";
// Compare only comparable attempts. Never turn a five-item placement check into an exam score.
export function readiness(d) {
  const track = d.track;
  const entries = d.log.filter(
    (x) => x.stats?.track === track && x.stats.timed !== false,
  );
  const rows = paths.map((_, i) => {
    const attempts = entries
      .filter(
        (x) =>
          x.stats.skill === i &&
          x.stats.score > 0 &&
          x.stats.score <= 9 &&
          (x.stats.timed ||
            x.stats.parts?.reduce((a, b) => a + b.count, 0) === 40),
      )
      .slice(0, 3);
    const values = attempts.map((x) => x.stats.score);
    const mean = values.length
      ? values.reduce((a, b) => a + b, 0) / values.length
      : null;
    const recurring = [0, 1, 2, 3].map(
      (k) =>
        attempts.filter((x) => {
          const p = x.stats.parts?.[k];
          return p && p.correct / p.count < 0.7;
        }).length,
    );
    const weakest = recurring.indexOf(Math.max(...recurring));
    const errors = d.mistakes.filter((m) =>
      m.page?.startsWith("Lesson/" + i + "/"),
    );
    const repeated = recurring[weakest] >= 2;
    const weight =
      1 +
      Math.max(
        0,
        d.target -
          (mean ?? (d.placement ? d.placement.points[i] + 3 : d.target)),
      ) +
      (repeated ? 1 : 0) +
      Math.min(1, errors.length * 0.5);
    const target =
      errors
        .map((m) => +m.page.split("/")[2])
        .find((j) => lessons[i][j] && !d.done.includes(i + "-" + j)) ??
      (repeated
        ? [
            [0, 1, 7, 5],
            [1, 12, 2, 3],
          ][i]?.[weakest]
        : undefined);
    return {
      i,
      values,
      mean,
      weight,
      latest: values[0],
      delta: values.length >= 2 ? values[0] - values[1] : null,
      part: repeated ? weakest + 1 : 0,
      errors: errors.length,
      target:
        target != null && !d.done.includes(i + "-" + target) ? target : null,
    };
  });
  const focus = rows
    .filter((x) => paths[x.i].some((j) => !d.done.includes(x.i + "-" + j)))
    .sort((a, b) => b.weight - a.weight)[0];
  const key = JSON.stringify([
    track,
    d.target,
    rows.map((x) => [x.values, x.part, x.errors, x.target]),
  ]);
  return {
    key,
    rows,
    focus,
    hasEvidence: rows.some((x) => x.values.length || x.errors),
  };
}
export function applyPlan(d, report, date) {
  const { key, rows, focus } = report;
  return {
    adaptive: {
      key,
      track: d.track,
      date,
      weights: rows.map((x) => x.weight),
      target: d.target,
    },
    focus: focus.i,
    planFocus: { date, skill: focus.i },
    next: rows.map((x) => x.target ?? d.next[x.i]),
    dismissedPlan: null,
  };
}
// Keep the last 6 distinct prior texts per document, within a global storage budget.
export function versionPatch(old, patch, now = Date.now()) {
  const changes = [];
  function capture(key, before, after) {
    if (typeof before === "string" && before.trim() && before !== after)
      changes.push({ key, text: before, at: now });
  }
  if (patch.workshopDrafts)
    for (const [key, value] of Object.entries(patch.workshopDrafts))
      capture("practice/" + key, old.workshopDrafts?.[key], value);
  if (patch.lessonWork)
    for (const [key, value] of Object.entries(patch.lessonWork))
      if (value !== old.lessonWork?.[key])
        for (const f of ["notes", "text"])
          capture(key + "/" + f, old.lessonWork?.[key]?.[f], value[f]);
  if (patch.drafts)
    for (const [id, previous] of Object.entries(old.drafts))
      if (id.startsWith("2-"))
        for (const k of [0, 1])
          capture(
            "exam/" + previous.track + "/" + id + "/" + k,
            previous.ans?.[k],
            patch.drafts[id]?.ans?.[k],
          );
  if (!changes.length) return patch;
  let used = 0;
  const counts = new Map(),
    history = [];
  for (const v of changes.concat(old.history || [])) {
    if (history.length >= 120) break;
    if (
      now - v.at > 30 * 86400000 ||
      used + v.text.length > 90000 ||
      (counts.get(v.key) || 0) >= 6 ||
      history.some((x) => x.key === v.key && x.text === v.text)
    )
      continue;
    history.push(v);
    used += v.text.length;
    counts.set(v.key, (counts.get(v.key) || 0) + 1);
  }
  return { ...patch, history };
}
