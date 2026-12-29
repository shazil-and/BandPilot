import React, { useLayoutEffect, useRef } from "react";
import { ArrowRight, ArrowLeft, Compass, Check } from "lucide-react";
export const stops = [
  [
    ".hero .primary",
    "Welcome to BandPilot",
    "Open your lesson, study an example and try it yourself. Finish to choose your next lesson or review your work.",
  ],
  [
    "header .profile",
    "Make this your space",
    "Open your profile to change your photo and exam track. If you see Alex’s sample scores, create an account to start with your own results.",
  ],
  [
    ".gauge .goal",
    "Set your target band",
    "Select your target to adjust your goal, exam date and daily minutes in Settings. The dial tracks completed lessons.",
  ],
  [
    ".homeLinks button",
    "Choose a skill",
    "Choose Learn to study a skill from Beginner to Band 8. Practice opens independent exercises.",
  ],
  [
    ".todaySummary .link",
    "Follow today’s plan",
    "Select View plan to see the week. Pick a task to begin. Completed activities get a checkmark.",
  ],
  [
    ".activity .row",
    "Check your study time",
    "Use the week selector to compare your study minutes with the previous week.",
  ],
  [
    "header .search",
    "Find a lesson quickly",
    "Search for a tool or lesson by name. You can also press Ctrl K or ⌘ K.",
  ],
  [
    "Learn",
    "Follow a course",
    "Choose one of six levels. Study four lessons at each level, try the examples and keep your notes.",
  ],
  [
    "Mock tests",
    "Rehearse the exam",
    "Choose Academic or General Training, then a full paper or one timed section. Enable writing or speaking feedback before you start.",
  ],
  [
    "Progress",
    "Review your results",
    "Check your skill scores after a mock. Use the band calculator to see how a change in one skill affects the overall estimate.",
  ],
  [
    "AI Tutor",
    "Ask for another example",
    "Pick a coaching style and language. Ask about a difficult question or paste a sentence for feedback. Check important advice with a teacher.",
  ],
  [
    "Vocabulary",
    "Build your word bank",
    "Choose a topic or search for a word. Try to recall the meaning, then reveal the example. Mark difficult words for another review.",
  ],
  [
    "Grammar",
    "Practise a grammar rule",
    "Choose a topic and complete the sentence. Read the explanation, then try the next question.",
  ],
  [
    "Mistake book",
    "Learn from mistakes",
    "Open a missed question, review the reason and choose Try again. Mark it resolved when you can explain the answer.",
  ],
  [
    "Saved",
    "Keep useful material",
    "Use the bookmark on a lesson or word. Find your notes, drafts and bookmarks here.",
  ],
  [
    "header .streak",
    "Keep a steady routine",
    "Open your streak to see achievements. Complete a study activity each day to keep your streak going.",
  ],
  [
    "header .bell",
    "Check reminders",
    "Open the bell for today’s tasks, the daily challenge and mistakes to revisit.",
  ],
  [
    "Help center",
    "You’re ready to start",
    "Find answers and contact the team here. Finish to start studying.",
  ],
];
export const navStep = (i) => (i >= 7 && i <= 14) || i === stops.length - 1;
export function Tour({ index, step, close }) {
  const root = useRef(),
    ring = useRef(),
    panel = useRef(),
    next = useRef();
  const [key, title, copy] = stops[index],
    last = index === stops.length - 1;
  const advance = () => (last ? close() : step(index + 1));
  useLayoutEffect(() => {
    const modal = root.current,
      old = document.documentElement.style.overflow;
    modal.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      modal.close();
      document.documentElement.style.overflow = old;
      window.scrollTo(0, 0);
    };
  }, []);
  useLayoutEffect(() => {
    const box = panel.current,
      halo = ring.current;
    const original = document.querySelector(
      key.includes(".") ? key : 'aside button[title="' + key + '"]',
    );
    const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
    function place() {
      const W = window.innerWidth,
        H = window.innerHeight;
      const target =
        index === 3 && H < 440
          ? document.querySelector(".skills .studyMark")
          : original;
      if (!target) return;
      if (target.closest("aside nav"))
        target.scrollIntoView({ block: "nearest", behavior: "instant" });
      window.scrollTo(0, 0);
      const w = box.offsetWidth;
      box.style.maxHeight = H - 24 + "px";
      let h = box.offsetHeight;
      let r = target.getBoundingClientRect();
      const side =
        W - r.right > w + 40 ? "right" : r.left > w + 40 ? "left" : "";
      if (
        !navStep(index) &&
        !key.startsWith("header") &&
        (r.bottom > H - 10 || (!side && Math.max(H - r.bottom, r.top) < h + 38))
      ) {
        window.scrollTo(
          0,
          Math.max(0, r.top - (side ? H / 2 - r.height / 2 : 15)),
        );
        r = target.getBoundingClientRect();
      }
      let x, y;
      if (side) {
        x = side === "right" ? r.right + 24 : r.left - w - 24;
        y = r.top + (r.height - h) / 2;
      } else {
        const below = H - r.bottom >= r.top;
        box.style.maxHeight =
          Math.max(128, (below ? H - r.bottom : r.top) - 30) + "px";
        h = box.offsetHeight;
        y = below ? r.bottom + 17 : r.top - h - 17;
        x = (r.left + r.right - w) / 2;
      }
      Object.assign(halo.style, {
        top: r.top - 5 + "px",
        left: r.left - 5 + "px",
        width: r.width + 10 + "px",
        height: r.height + 10 + "px",
      });
      Object.assign(box.style, {
        top: clamp(y, 10, H - h - 10) + "px",
        left: clamp(x, 10, W - w - 10) + "px",
      });
    }
    place();
    box.scrollTop = 0;
    next.current.focus({ preventScroll: true });
    const obs = new ResizeObserver(place);
    if (original) obs.observe(original);
    obs.observe(box);
    window.addEventListener("resize", place);
    return () => {
      obs.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [index]);
  return (
    <dialog
      ref={root}
      className="walkthrough"
      aria-labelledby="walkTitle"
      aria-describedby="walkCopy"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          advance();
        }
        if (e.key === "ArrowLeft" && index) {
          e.preventDefault();
          step(index - 1);
        }
      }}
    >
      <div ref={ring} className="halo" aria-hidden="true" />
      <section ref={panel} className="walkPanel">
        <div className="walkTop">
          <Compass />
          Starter guide{" "}
          <span>
            {index + 1} / {stops.length}
          </span>
        </div>
        <div className="walkMeter">
          <div style={{ width: ((index + 1) / stops.length) * 100 + "%" }} />
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h2 id="walkTitle">{title}</h2>
          <p id="walkCopy">{copy}</p>
        </div>
        <div className="walkButtons">
          <button onClick={close}>Skip</button>
          <button disabled={!index} onClick={() => step(index - 1)}>
            <ArrowLeft />
            Back
          </button>
          <button ref={next} className="primary" onClick={advance}>
            {last ? "Finish" : "Next"}
            {last ? <Check /> : <ArrowRight />}
          </button>
        </div>
      </section>
    </dialog>
  );
}
