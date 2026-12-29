import { paths, position, minutes, size } from "./curriculum.js";
import { lessons } from "./content.js";
export const countLessons = (d, i) =>
  lessons[i].filter((_, j) => d.done.includes(i + "-" + j)).length;
export function upcoming(d, i, start = d.next[i]) {
  const origin = Math.max(0, position(i, start));
  for (let n = 0; n < size; n++) {
    const j = paths[i][(origin + n) % size];
    if (!d.done.includes(i + "-" + j)) return j;
  }
  return -1;
}
export const afterLesson = (i, j) => paths[i][(position(i, j) + 1) % size];
// A targeted review is a detour before the suggested stage.
function reviewTopic(placement, i) {
  const missed = placement?.missed?.[i]?.[0];
  return [
    [13, 8, 10, 0, 1],
    [13, 1, 2, 12, 2],
  ][i]?.[missed];
}
export function followingLesson(d, i, j) {
  const placement = d.placement;
  return placement?.points[i] && j === reviewTopic(placement, i)
    ? paths[i][placement.points[i] * 4]
    : afterLesson(i, j);
}
export function resume(d) {
  const initial = d.focus ?? (d.sample ? 1 : 0);
  for (let n = 0; n < 4; n++) {
    const i = (initial + n) % 4,
      j = upcoming(d, i);
    if (j >= 0) return [i, j];
  }
  return [initial, -1];
}
export function progressAfter(d, i, j) {
  const done = [...new Set([...d.done, i + "-" + j])];
  const next = [...d.next];
  next[i] = upcoming({ ...d, done }, i, followingLesson(d, i, j));
  return { done, next, focus: i };
}

export function reviewsDue(d, date) {
  return lessons
    .flatMap((items, i) =>
      items.flatMap((title, j) => {
        const key = "Lesson/" + i + "/" + j;
        const due = d.lessonWork?.[key]?.reviewOn;
        return due && due <= date && d.done.includes(i + "-" + j)
          ? [{ i, j, title, key, due }]
          : [];
      }),
    )
    .sort((a, b) => a.due.localeCompare(b.due));
}
export function scheduleReview(work, remembered, day) {
  const level = remembered ? Math.min((work.reviewLevel || 0) + 1, 4) : 0;
  return {
    ...work,
    reviewLevel: level,
    reviewOn: day([1, 3, 7, 14, 30][level]),
  };
}

export function placementPatch(d, placement) {
  const { points, date } = placement;

  const next = points.map((score, i) => {
    const gap = reviewTopic(placement, i);
    const start =
      gap != null && score > 0 && !d.done.includes(i + "-" + gap)
        ? gap
        : paths[i][score * 4];
    return upcoming(d, i, start);
  });
  const focus =
    points
      .map((_, i) => i)
      .filter((i) => next[i] >= 0)
      .sort((a, b) => points[a] - points[b])[0] ?? 0;
  return { next, focus, planFocus: { date, skill: focus } };
}
function weights(d) {
  if (
    d.adaptive &&
    d.adaptive.target === d.target &&
    d.adaptive?.track === d.track &&
    Array.isArray(d.adaptive.weights) &&
    d.adaptive.weights.length === 4 &&
    d.adaptive.weights.every((x) => Number.isFinite(x) && x > 0)
  )
    return d.adaptive.weights;
  return d.placement?.points.map(
    (score, i) => 1 + Math.max(0, d.target - (score + 3)),
  );
}
export function priority(d, day) {
  const w = weights(d);
  if (!w) return resume(d)[0];
  const recent = d.log.filter(
    (x) =>
      x.date >= (d.adaptive?.date || d.placement?.date || "") &&
      x.date >= day(-6) &&
      x.date < day(),
  );
  const cost = w.map((weight, i) =>
    upcoming(d, i) < 0
      ? Infinity
      : (1 + recent.filter((x) => lessons[i].includes(x.title)).length) /
        weight,
  );
  return cost.indexOf(Math.min(...cost));
}
// Allocate in proportion to the gap from the goal, counting recent study.

export function buildWeek(d, day) {
  const w = weights(d);
  const allocated = paths.map((_, i) =>
    w
      ? d.log.filter(
          (x) =>
            x.date >= (d.adaptive?.date || d.placement?.date || "") &&
            x.date >= day(-6) &&
            lessons[i].includes(x.title),
        ).length
      : 0,
  );
  const lead = w
    ? priority(d, day)
    : d.planFocus?.date === day()
      ? d.planFocus.skill
      : resume(d)[0];
  const queues = paths.map((row, i) => {
    const first = upcoming(d, i);
    if (first < 0) return [];
    const start = position(i, followingLesson(d, i, first));
    return [
      first,
      ...row
        .slice(start)
        .concat(row.slice(0, start))
        .filter((j) => j !== first && !d.done.includes(i + "-" + j)),
    ];
  });
  const due = reviewsDue(d, day(6));
  return Array.from({ length: 7 }, (_, offset) => {
    const date = day(offset);
    const slots = [];
    if (d.exam && date >= d.exam) return slots;
    if (d.exam === day(offset + 1))
      return [["Vocabulary review", 10, null, "Vocabulary", 4]];
    let remaining = Number(d.budget);
    const add = (title, time, path, skill) => {
      slots.push([title, time, null, path, skill]);
      remaining -= time;
    };
    const today = d.log.filter((x) => x.date === date);
    const seen = new Set();
    for (const x of today) {
      if (x.title.startsWith("Review · ")) {
        const skill = lessons.findIndex((row) =>
          row.some((title) => "Review · " + title === x.title),
        );
        if (
          skill >= 0 &&
          remaining >= 2 &&
          !slots.some((row) => row[0] === x.title)
        )
          add(x.title, 2, "Learn", skill);
        continue;
      }
      const skill = lessons.findIndex((row) => row.includes(x.title));
      if (skill < 0 || slots.some((row) => row[0] === x.title)) continue;
      const j = lessons[skill].indexOf(x.title);
      seen.add(skill);
      add(
        x.title,
        Math.min(remaining, minutes(skill, j)),
        "Lesson/" + skill + "/" + j,
        skill,
      );
      if (remaining <= 0) break;
    }
    if (
      remaining >= 7 &&
      (!w || remaining >= 25 || !queues.some((row) => row.length))
    )
      add("Vocabulary review", remaining >= 35 ? 10 : 5, "Vocabulary", 4);
    while (
      due.length &&
      due[0].due <= date &&
      remaining >= 7 &&
      slots.length < 6
    ) {
      const x = due.shift();
      add("Review · " + x.title, 2, "Learn", x.i);
    }
    for (let t = 0; t < 4 * size && remaining >= 5; t++) {
      let i = (lead + offset + t) % 4;
      if (w) {
        const candidates = [0, 1, 2, 3].filter((k) => queues[k].length);
        const fits = candidates.filter(
          (k) => minutes(k, queues[k][0]) <= remaining,
        );
        const pool =
          fits.length && slots.some((x) => x[3].startsWith("Lesson/"))
            ? fits
            : candidates;
        if (!pool.length) break;
        i = pool.sort(
          (a, b) => (allocated[a] + 1) / w[a] - (allocated[b] + 1) / w[b],
        )[0];
      }
      if (!queues.some((row) => row.length)) break;
      if (!queues[i].length || (!w && t < 4 && seen.has(i))) continue;
      const j = queues[i][0],
        time = minutes(i, j);
      if (remaining < time && slots.some((x) => x[3].startsWith("Lesson/"))) {
        if (queues.every((q, k) => !q.length || minutes(k, q[0]) > remaining))
          break;
        continue;
      }
      queues[i].shift();
      allocated[i]++;
      add(lessons[i][j], Math.min(remaining, time), "Lesson/" + i + "/" + j, i);
    }
    return slots;
  });
}
