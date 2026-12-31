import React from "react";
import Motion from "./motion.jsx";

export function DeskObject({ kind }) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const ref = (n) => "url(#" + id + n + ")";
  const color = [
    ["#928af5", "#4739b5"],
    ["#48c8a7", "#087563"],
    ["#ff935e", "#df4019"],
  ][kind];
  return (
    <svg
      className="deskObject"
      viewBox="0 0 64 64"
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        {[
          color,
          ["#fffefa", "#eadfca"],
          ["#eee9df", "#a8977f"],
          ["#ffe596", "#f7aa28"],
        ].map(([a, b], n) => (
          <linearGradient key={n} id={id + n} x1="0" x2=".55" y1="0" y2="1">
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
      </defs>
      <ellipse cx="32" cy="55" rx="22" ry="3" fill="#463622" opacity=".1" />
      {kind === 0 ? (
        <g transform="rotate(-9 32 32)">
          <path
            fill="#382c8e"
            d="M3 16Q18 12 32 21Q45 12 61 16V51Q45 48 32 56Q18 48 3 51Z"
          />
          <path
            fill={ref(0)}
            d="M3 14Q18 10 32 19Q45 10 61 14V49Q45 46 32 54Q18 46 3 49Z"
          />
          <path
            fill={ref(2)}
            d="M6 14L32 22L58 14V47Q45 44 32 52Q19 44 6 47Z"
          />
          <path fill={ref(1)} d="M7 11Q20 10 32 18V49Q20 42 7 43Z" />
          <path fill="#fffdf6" d="M32 18Q46 9 56 10V42Q44 42 32 49Z" />
          <path
            fill="#a69179"
            opacity=".18"
            d="M28 16L32 18L36 16L34 48L32 49L29 47Z"
          />
          {[0, 6, 12].map((n) => (
            <path
              key={n}
              transform={"translate(0 " + n + ")"}
              d="M12 20Q18 20 24 23M40 22L50 19"
              stroke="#a79989"
              strokeWidth="1.8"
            />
          ))}
          <path fill="#fa6132" d="M42 13L49 11V29L45 26L42 30Z" />
        </g>
      ) : kind === 1 ? (
        <g transform="rotate(10 32 32)">
          <rect x="13" y="9" width="39" height="46" rx="6" fill="#065e51" />
          <rect x="13" y="6" width="39" height="46" rx="6" fill={ref(0)} />
          <rect x="17" y="11" width="31" height="37" rx="2.5" fill={ref(1)} />
          <path
            stroke="#129074"
            strokeWidth="2.5"
            d="M21 21L23 23L26 19M21 30L23 32L26 28"
          />
          <path
            stroke="#ada895"
            strokeWidth="2"
            d="M31 22H43M31 31H40M21 39H33"
          />
          <rect x="23" y="5" width="18" height="9" rx="3" fill="#284b49" />
          <path stroke="#94b6ac" strokeWidth="2" d="M27 9H37" />
          <g transform="rotate(26 49 36)">
            <path fill="#e1ac7b" d="M45 48L49 57L53 48Z" />
            <path fill="#343534" d="M47 53L49 57L51 53Z" />
            <rect x="45" y="13" width="8" height="36" rx="1.5" fill={ref(3)} />
            <path stroke="#fff1ab" strokeWidth="2" d="M47 21V47" />
            <rect x="45" y="11" width="8" height="7" rx="2" fill="#ff8664" />
            <path
              stroke="#859895"
              strokeWidth="4"
              strokeLinecap="butt"
              d="M45 18H53"
            />
          </g>
        </g>
      ) : (
        <g transform="rotate(-7 32 32)">
          <rect x="7" y="13" width="50" height="43" rx="7" fill="#ad4426" />
          <rect x="7" y="11" width="50" height="43" rx="7" fill={ref(2)} />
          <rect x="7" y="9" width="50" height="42" rx="7" fill={ref(1)} />
          <path fill={ref(0)} d="M7 24V16Q7 9 14 9H50Q57 9 57 16V24Z" />
          {[18, 32, 46].map((x) => (
            <g key={x}>
              <circle cx={x} cy="16" r="3.5" fill="#a23213" />
              <path d={"M" + x + " 6v10"} stroke="#343937" strokeWidth="4" />
              <path
                d={"M" + (x - 0.6) + " 6v8"}
                stroke="#939b99"
                strokeWidth="1.3"
              />
            </g>
          ))}
          {[18, 32, 46].map((x) => (
            <g key={x}>
              <rect
                x={x - 4}
                y="29"
                width="8"
                height="6"
                rx="1.6"
                fill="#c8bfaf"
              />
              <rect
                x={x - 4}
                y="39"
                width="8"
                height="6"
                rx="1.6"
                fill="#c8bfaf"
              />
            </g>
          ))}
          <circle cx="46" cy="42" r="9" fill="#f6582a" />
          <path d="M42 42l3 3 5-6" stroke="white" strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
}
export function Loading({ label = "Loading lesson…" }) {
  return (
    <section role="status" className="waiting">
      <Motion name="takeoff" />
      {label}
    </section>
  );
}
