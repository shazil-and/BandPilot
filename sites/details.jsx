import React, { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  ChevronUp,
  Camera,
  RotateCw,
  Trash2,
  Compass,
  ImagePlus,
} from "lucide-react";

// Original miniature objects, drawn on the same 64-unit grid as the lesson art.
export function StudyIcon({ kind }) {
  const ink = "#27241f",
    paper = "#fffaf0";
  return (
    <svg
      className="studyMark"
      viewBox="0 0 64 64"
      aria-hidden="true"
      fill="none"
      stroke={ink}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse
        cx="32"
        cy="58"
        rx="21"
        ry="2.6"
        fill="#735035"
        opacity=".13"
        stroke="none"
      />
      {
        [
          <g transform="rotate(-11 32 32)">
            <path d="M10 39v-9C10 0 54 0 54 30v9" strokeWidth="7" />
            <path
              d="M10 38v-8C10 1 54 1 54 30v8"
              stroke="#a49afc"
              strokeWidth="3.2"
            />
            <path d="M12 27v6m40-6v6" stroke="#fff" strokeWidth="3" />
            <g fill="#8470ff">
              <rect x="5" y="32" width="15" height="19" rx="7" />
              <rect x="44" y="32" width="15" height="19" rx="7" />
            </g>
            <g fill="#433e65">
              <rect x="14" y="29" width="10" height="26" rx="5" />
              <rect x="40" y="29" width="10" height="26" rx="5" />
            </g>
            <path d="M18 34v13m26-13v13M9 38v4m46-4v4" stroke="#ddd8ff" />
            <path d="M26 8q7-2 14 1" stroke={paper} />
          </g>,
          <g transform="rotate(-8 32 32)">
            <path d="M5 17l27 5 27-5v34l-23 3-4 2-5-2-22-3z" fill="#00937d" />
            <path
              d="M8 12q13-1 24 6 11-7 24-6v34q-14-1-24 6-10-7-24-6z"
              fill={paper}
            />
            <path
              d="M32 18v34M13 20q7 0 13 3m-13 3q7 0 13 3m-13 3q7 0 10 2m15-10q5-3 13-3m-13 9q6-3 13-3m-13 9 8-2"
              strokeWidth="1.6"
            />
            <path d="M43 14l7-2v18l-4-3-3 4z" fill="#ff693b" />
            <path d="M9 48q11 0 19 4m9 0q10-4 18-4" stroke="#87dec2" />
          </g>,
          <g>
            <path d="M10 56q6-6 16-4t10-2 15 2" strokeWidth="2.5" />
            <g transform="rotate(39 34 30)">
              <path d="M27 12h14v32l-7 15-7-15z" fill="#ffc99b" />
              <path d="M27 12h14v33l-4-2-3 2-4-2-3 2z" fill="#ff6b32" />
              <path d="M37 16v26" stroke="#bb391c" />
              <path d="M30 16v24" stroke="#ffe2bf" />
              <path d="M27 14V8q0-4 4-4h6q4 0 4 4v6" fill="#ffaca0" />
              <path d="M27 11h14v6H27z" fill={paper} />
              <path d="M31 53h6l-3 6z" fill={ink} />
            </g>
          </g>,
          <g transform="rotate(9 32 32)">
            <path d="M31 44v11m-11 1h23" strokeWidth="5" />
            <path d="M31 45v8" stroke={paper} strokeWidth="1.5" />
            <path d="M14 27q0 18 17 18t17-18" strokeWidth="4" />
            <rect x="20" y="6" width="22" height="33" rx="11" fill="#649dfb" />
            <path d="M21 16h6m-6 6h6m-6 6h6m8-12h6m-6 6h6m-6 6h6" />
            <path d="M26 12q4-4 9-1" stroke={paper} />
            <path d="M49 10l4-5m-2 12 7-2M12 13 7 9m4 11-6-1" />
          </g>,
          <g transform="rotate(-10 32 32)">
            <rect x="13" y="10" width="39" height="45" rx="4" fill="#eda33f" />
            <path d="M16 47h35v6H16q-5-2 0-6Z" fill={paper} />
            <rect x="12" y="7" width="39" height="40" rx="4" fill="#ffcb56" />
            <path d="M19 8v38m7-9 8-20 8 20m-12-7h9" strokeWidth="2.6" />
            <path d="M38 48h7v11l-4-3-3 3z" fill="#f76e44" />
          </g>,
          <g>
            <path d="M31 9V5m-5 0h10m10 12 5-5" strokeWidth="4" />
            <circle cx="31" cy="34" r="22" fill="#ff9462" />
            <circle cx="31" cy="34" r="17" fill={paper} />
            <path d="M31 20v14l9 4M17 34h2m12 13v2m14-15h-2" />
            <circle cx="31" cy="34" r="2" fill={ink} />
          </g>,
        ][kind]
      }
    </svg>
  );
}
export function Avatar({ d }) {
  return d.photo?.startsWith("data:image/jpeg;base64,") ? (
    <img className="portrait" alt="" src={d.photo} />
  ) : (
    <span aria-hidden="true" className="initial">
      {d.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
export function ProfileLine({ d, open, detail }) {
  return (
    <div className="profileLine">
      <button type="button" aria-label="Edit profile photo" onClick={open}>
        <Avatar d={d} />
        <Camera />
      </button>
      <div>
        <h3>{d.name}</h3>
        {detail && <small>{detail}</small>}
        <button type="button" className="link" onClick={open}>
          {d.photo ? "Edit photo" : "Add photo"}
        </button>
      </div>
    </div>
  );
}
export function PhotoEditor({ d, apply, cancel }) {
  const [src, set] = useState(d.photo || ""),
    [err, error] = useState(""),
    [zoom, Z] = useState(1),
    [turn, T] = useState(0),
    [pos, P] = useState([0, 0]),
    [loading, L] = useState(false);
  const input = useRef(),
    canvas = useRef(),
    pointer = useRef(),
    img = useRef();
  function reset() {
    P([0, 0]);
    Z(1);
    T(0);
  }
  async function choose(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 12 * 1024 * 1024
    )
      return error("Choose a JPG, PNG or WebP up to 12 MB.");
    L(true);
    error("");
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const temp = document.createElement("canvas");
      const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
      temp.width = Math.max(1, image.width * scale);
      temp.height = Math.max(1, image.height * scale);
      const ctx = temp.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, temp.width, temp.height);
      ctx.drawImage(image, 0, 0, temp.width, temp.height);
      set(temp.toDataURL("image/jpeg", 0.95));
      reset();
    } catch {
      error("That image could not be opened. Choose another photo.");
    } finally {
      URL.revokeObjectURL(url);
      L(false);
    }
  }
  useEffect(() => {
    if (!src) return;
    let active = true;
    const image = new Image();
    L(true);
    image.onload = () => {
      if (active) {
        img.current = image;
        L(false);
      }
    };
    image.onerror = () => {
      if (active) {
        error("Choose another image.");
        set("");
        L(false);
      }
    };
    image.src = src;
    return () => {
      active = false;
    };
  }, [src]);
  function bounds(z = zoom) {
    const image = img.current;
    if (!image) return [0, 0];
    const dims = [image.width, image.height];
    if (turn % 2) dims.reverse();
    return dims.map((n) => ((n * z) / Math.min(...dims) - 1) / 2);
  }
  function move(next, z = zoom) {
    P(bounds(z).map((b, i) => Math.min(b, Math.max(-b, next[i]))));
  }
  useEffect(() => {
    const image = img.current;
    if (!src || loading || !image || !canvas.current) return;
    const c = canvas.current.getContext("2d");
    const scale = (320 * zoom) / Math.min(image.width, image.height);
    c.save();
    c.translate(160 + 320 * pos[0], 160 + 320 * pos[1]);
    c.rotate((turn * Math.PI) / 2);
    c.scale(scale, scale);
    c.drawImage(image, -image.width / 2, -image.height / 2);
    c.restore();
  }, [src, loading, zoom, turn, pos]);
  return (
    <div className="photoEditor">
      <input
        hidden
        style={{ display: "none" }}
        ref={input}
        type="file"
        accept="image/jpeg,image/webp,image/png"
        onChange={choose}
      />
      {src ? (
        <>
          <canvas
            width="320"
            height="320"
            tabIndex={0}
            ref={canvas}
            aria-label="Photo crop. Drag or use the arrow keys to move."
            onKeyDown={(e) => {
              const dir = {
                ArrowRight: [1, 0],
                ArrowLeft: [-1, 0],
                ArrowDown: [0, 1],
                ArrowUp: [0, -1],
              }[e.key];
              if (dir) {
                e.preventDefault();
                move(pos.map((p, i) => p + dir[i] * 0.04));
              }
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              pointer.current = [e.clientX, e.clientY, ...pos];
            }}
            onLostPointerCapture={() => (pointer.current = null)}
            onPointerMove={(e) => {
              if (!pointer.current) return;
              const [x, y, a, b] = pointer.current;
              move([
                a + (e.clientX - x) / e.currentTarget.clientWidth,
                b + (e.clientY - y) / e.currentTarget.clientWidth,
              ]);
            }}
          />
          <small>Drag or use arrow keys to position</small>
          <div className="zoomRow">
            Zoom
            <input
              type="range"
              aria-label="Zoom"
              min={1}
              max={4}
              step=".01"
              value={zoom}
              onChange={(e) => {
                Z(+e.target.value);
                move(pos, +e.target.value);
              }}
            />
            <button
              aria-label="Rotate clockwise"
              onClick={() => {
                T(turn + 1);
                P([0, 0]);
              }}
            >
              <RotateCw />
            </button>
          </div>
        </>
      ) : (
        <button className="upload" onClick={() => input.current.click()}>
          <ImagePlus />
          Choose a photo<small>JPG, PNG or WebP · Up to 12 MB</small>
        </button>
      )}
      {err && <p role="alert">{err}</p>}
      <div className="row">
        {src && (
          <button className="link" onClick={() => input.current.click()}>
            Change photo
          </button>
        )}
        {d.photo && (
          <button className="link" onClick={() => apply("")}>
            <Trash2 /> Remove photo
          </button>
        )}
      </div>
      <div className="photoActions">
        <button className="secondary" onClick={cancel}>
          Cancel
        </button>
        <button
          className="primary"
          disabled={!src || loading}
          onClick={() => apply(canvas.current.toDataURL("image/jpeg", 0.88))}
        >
          Save photo
        </button>
      </div>
    </div>
  );
}
export function Navigation({ tour, nav, page, navButton, footer }) {
  const ref = useRef(null);
  const [direction, set] = useState(0);
  useEffect(() => {
    const el = ref.current;
    function check() {
      set(
        el.scrollHeight - el.clientHeight <=
          (el.nextElementSibling?.classList.contains("moreTools") ? 45 : 1)
          ? 0
          : el.scrollTop + el.clientHeight < el.scrollHeight - 2
            ? 1
            : -1,
      );
    }
    const observer = new ResizeObserver(check);
    for (const node of [el, ...el.children]) observer.observe(node);
    el.addEventListener("scroll", check);
    check();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", check);
    };
  }, []);
  useEffect(() => {
    if (tour < 0)
      ref.current
        .querySelector("[aria-current]")
        ?.scrollIntoView({ block: "nearest" });
  }, [page, tour]);
  const label = direction === 1 ? "More tools" : "Back to top";
  return (
    <>
      <nav ref={ref} className="scroll" aria-label="Study navigation">
        {["Workspace", "Learning tools"].map((title, i) => (
          <div className="navGroup" key={title}>
            <div className="group">{title}</div>
            {(i ? nav.slice(6) : nav.slice(0, 6)).map(navButton)}
          </div>
        ))}
      </nav>
      {!!direction && (
        <button
          className="moreTools"
          aria-label={label}
          onClick={() =>
            ref.current.scrollBy({
              top:
                direction === 1
                  ? ref.current.clientHeight * 0.84
                  : -ref.current.scrollHeight,
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            })
          }
        >
          {direction === 1 ? <ChevronDown /> : <ChevronUp />}
          <span>{label}</span>
        </button>
      )}
      <div className="foot">{footer}</div>
    </>
  );
}
