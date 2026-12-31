import React from "react";
export function ExamChart({ table, type }) {
  const [[, ...periods], ...rows] = table,
    line = type === "line graph";
  const names = (line ? rows : table[0].slice(1).map((h) => [h])).map(
    (r) => r[0],
  );
  const labels = line ? periods : rows.map((r) => r[0]);
  const max = Math.max(...rows.flatMap((r) => r.slice(1)));
  const unit = 10 ** Math.floor(Math.log10(max / 4)),
    step = Math.ceil(max / 4 / unit) * unit;
  const y = (v) => 248 - (220 * v) / (step * 4),
    x = (i) =>
      65 +
      (line
        ? (i * 400) / (labels.length - 1)
        : ((i + 0.5) * 400) / labels.length);
  const colors = ["#1265bd", "#ca502d", "#097354", "#7145ae", "#9d356b"];
  const width = 300 / labels.length / names.length;
  return (
    <figure className="examChart">
      <figcaption>
        {names.map((name, i) => (
          <span key={name}>
            <i style={{ background: colors[i] }} />
            {name}
          </span>
        ))}
      </figcaption>
      <svg
        viewBox="0 0 490 296"
        role="img"
        aria-label={type + ". Exact figures in the table below."}
      >
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k}>
            <path d={"M52 " + y(step * k) + "H478"} stroke="#cad3de" />
            <text x="45" y={y(step * k) + 5} textAnchor="end">
              {step * k}
            </text>
          </g>
        ))}
        {labels.map((label, i) => (
          <text
            key={label}
            x={x(i)}
            y="270"
            textAnchor="middle"
            fontSize={label.length > 9 ? 12 : 14}
          >
            {label}
          </text>
        ))}
        {names.map((name, i) => {
          const values = line ? rows[i].slice(1) : rows.map((r) => r[i + 1]);
          return (
            <g key={name} fill={colors[i]}>
              {line && (
                <polyline
                  points={values.map((v, j) => x(j) + "," + y(v)).join(" ")}
                  stroke={colors[i]}
                  strokeWidth="3"
                  fill="none"
                  strokeDasharray={["none", "8 3", "3 2", "9 3 2 3", "5 4"][i]}
                />
              )}
              {values.map((v, j) =>
                line ? (
                  <circle key={j} cx={x(j)} cy={y(v)} r="4">
                    <title>
                      {name} · {labels[j]} · {v}
                    </title>
                  </circle>
                ) : (
                  <rect
                    key={j}
                    x={x(j) + (i - names.length / 2) * width}
                    y={y(v)}
                    width={width - 1}
                    height={248 - y(v)}
                  >
                    <title>
                      {name} · {labels[j]} · {v}
                    </title>
                  </rect>
                ),
              )}
            </g>
          );
        })}
      </svg>
      <details>
        <summary>View data table</summary>
        <table>
          <thead>
            <tr>
              {table[0].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, ...values]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {values.map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
