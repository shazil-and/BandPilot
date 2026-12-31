import React, { useEffect, useRef, useState } from "react";
import { Volume2, Pause, Play, Square } from "lucide-react";
import "./playback.css";

let active = null;
export function stopSpeech() {
  const session = active;
  active = null;
  if (session) {
    window.speechSynthesis?.cancel();
    session.set("idle");
  }
}
window.addEventListener("hashchange", stopSpeech);
window.addEventListener("pagehide", stopSpeech);
document.addEventListener("play", stopSpeech, true);

export function Playback({
  text,
  label = "Listen",
  small = false,
  disabled = false,
  auto = false,
  language = "English",
}) {
  const id = useRef(Symbol());
  const [phase, set] = useState("idle");
  const [problem, warn] = useState("");
  function start() {
    stopSpeech();
    warn("");
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      warn(
        "Read-aloud isn’t supported here. Try a browser with speech enabled.",
      );
      return;
    }
    document.querySelectorAll("audio").forEach((a) => {
      if (!a.paused) a.pause();
    });
    const session = { id: id.current, set };
    active = session;
    const chunks =
      String(text)
        .trim()
        .match(/.{1,165}(?:[.!?。]\s+|\s+|$)|.{1,165}/gu) || [];
    function next() {
      if (active !== session) return;
      if (!chunks.length) {
        active = null;
        set("idle");
        return;
      }
      const speech = new SpeechSynthesisUtterance(chunks.shift());
      session.speech = speech;
      speech.lang =
        {
          Hindi: "hi-IN",
          Urdu: "ur-PK",
          Punjabi: "pa-IN",
          Bengali: "bn-IN",
          Arabic: "ar-SA",
          French: "fr-FR",
          Spanish: "es-ES",
          Chinese: "zh-CN",
        }[language] || "en-GB";
      speech.onend = () => {
        if (active === session && session.speech === speech) next();
      };
      speech.onerror = () => {
        if (active === session && session.speech === speech) {
          active = null;
          set("idle");
          warn("Voice unavailable. Check your device’s speech settings.");
        }
      };
      speechSynthesis.speak(speech);
    }
    speechSynthesis.resume();
    set("playing");
    next();
  }
  useEffect(() => {
    if (auto && !disabled) start();
    return () => {
      if (active?.id === id.current) stopSpeech();
    };
  }, [text, auto]);
  useEffect(() => {
    if (disabled && active?.id === id.current) stopSpeech();
  }, [disabled]);
  const playing = phase === "playing",
    idle = phase === "idle";
  const title = idle ? label : playing ? "Pause" : "Resume";
  const Icon = idle ? Volume2 : playing ? Pause : Play;
  return (
    <span className="speechBar" data-phase={phase}>
      <button
        type="button"
        className="link"
        title={title}
        aria-label={title}
        disabled={disabled}
        onClick={() => {
          if (idle) return start();
          if (active?.id !== id.current) return;
          if (playing) {
            speechSynthesis.pause();
            set("paused");
          } else {
            speechSynthesis.resume();
            set("playing");
          }
        }}
      >
        <Icon aria-hidden="true" />
        {!small && title}
      </button>
      {!idle && (
        <button
          type="button"
          title="Stop"
          aria-label="Stop"
          onClick={stopSpeech}
          className="link"
        >
          <Square aria-hidden="true" />
          {!small && "Stop"}
        </button>
      )}
      {problem && <small role="status">{problem}</small>}
    </span>
  );
}
