import React, { useEffect, useRef } from "react";

const ink = "#27221f",
  orange = "#ff592f",
  paper = "#fffdf6",
  deep = "#c83a15";
const rgb = (hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1);
const still = (k) => ({ a: 0, k });
function keys(steps) {
  return {
    a: 1,
    k: steps.map(([t, s], i) => ({
      t,
      s: Array.isArray(s) ? s : [s],
      ...(i === steps.length - 1
        ? {}
        : { o: { x: 0.22, y: 0.04 }, i: { x: 0.26, y: 1 } }),
    })),
  };
}
function path(points, closed = true) {
  return {
    v: points.map((p) => p.slice(0, 2)),
    i: points.map((p) => (p.slice(2, 4).length ? p.slice(2, 4) : [0, 0])),
    o: points.map((p) => (p.slice(4, 6).length ? p.slice(4, 6) : [0, 0])),
    c: closed,
  };
}
const shape = (points, fill, stroke = ink, w = 2.4, closed = true) => ({
  ty: "gr",
  it: [
    {
      ty: "sh",
      ks: Array.isArray(points) ? still(path(points, closed)) : points,
    },
    ...(stroke
      ? [
          {
            ty: "st",
            c: still(rgb(stroke)),
            o: still(100),
            w: still(w),
            lc: 2,
            lj: 2,
          },
        ]
      : []),
    ...(fill ? [{ ty: "fl", c: still(rgb(fill)), o: still(100), r: 1 }] : []),
    {
      ty: "tr",
      p: still([0, 0]),
      a: still([0, 0]),
      s: still([100, 100]),
      r: still(0),
      o: still(100),
    },
  ],
});
const line = (points, color = ink, w = 2) =>
  shape(points, null, color, w, false);
function layer(
  name,
  shapes,
  p = [0, 0],
  a = [0, 0],
  r = 0,
  s = still([100, 100, 100]),
) {
  return {
    ty: 4,
    nm: name,
    ip: 0,
    op: 300,
    st: 0,
    sr: 1,
    ks: {
      o: still(100),
      p: Array.isArray(p) ? still([...p, 0]) : p,
      a: still([...a, 0]),
      r: typeof r === "number" ? still(r) : r,
      s,
    },
    shapes: shapes.reverse(),
  };
}
const movie = (w, h, op, layers) => ({
  v: "5.12.2",
  fr: 60,
  w,
  h,
  ip: 0,
  op,
  assets: [],
  layers: layers.reverse().map((l, i) => ({ ...l, ind: i + 1 })),
});
function twinkle(x, y, size, t, fill) {
  const star = [
    [0, -14, 0, 0, 1, 10],
    [11, 0, -8, -1, -8, 1],
    [0, 14, 1, -10, -1, -10],
    [-11, 0, 8, 1, 8, -1],
  ];
  return layer(
    "Glint",
    [shape(star, fill, null)],
    [x, y],
    [0, 0],
    0,
    keys(
      [
        [0, size],
        [t, size * 0.65],
        [t + 15, size * 1.28],
        [t + 40, size],
      ].map(([frame, z]) => [frame, [z, z, 100]]),
    ),
  );
}
function book() {
  const stack = [
    shape(
      [
        [38, 80],
        [148, 107],
        [255, 80],
        [268, 180],
        [158, 217],
        [139, 217],
        [28, 180],
      ],
      ink,
    ),
    shape(
      [
        [35, 73],
        [148, 102],
        [257, 73],
        [266, 173],
        [155, 211],
        [138, 211],
        [26, 173],
      ],
      orange,
    ),
    shape(
      [
        [42, 73],
        [146, 106],
        [250, 73],
        [257, 167],
        [149, 207, 21, -19, -22, -19],
        [35, 167],
      ],
      "#ffb497",
    ),
    shape(
      [
        [44, 72],
        [145, 94],
        [248, 72],
        [255, 160],
        [148, 205, 22, -18, -28, -21],
        [37, 160],
      ],
      paper,
    ),
    line(
      [
        [40, 164, 0, 0, 46, 10],
        [147, 205, -31, -24, 32, -22],
        [253, 164, -47, 9],
      ],
      "#b35e3c",
      1.4,
    ),
    shape(
      [
        [147, 92, -29, -26, 0, 0],
        [148, 203, 0, 0, -25, -25],
        [39, 155, 43, 10],
        [46, 54, 0, 0, 37, 7],
      ],
      "#fff9eb",
    ),
    shape(
      [
        [147, 92, 0, 0, 36, -31],
        [246, 53, -44, 11],
        [254, 155, 0, 0, -48, 10],
        [148, 203, 27, -27],
      ],
      paper,
    ),
    shape(
      [
        [146, 91],
        [147, 202],
        [135, 190],
        [135, 82],
      ],
      "#ffdfc7",
      null,
    ),
    line(
      [
        [147, 92],
        [148, 202],
      ],
      ink,
      2,
    ),
    shape(
      [
        [184, 173],
        [207, 163],
        [210, 206],
        [197, 199],
        [186, 214],
      ],
      orange,
      ink,
      2,
    ),
  ];
  for (let k = 0; k < 5; k++) {
    let y = 85 + k * 13;
    stack.push(
      line(
        [
          [62, y, 0, 0, 24, 6],
          [k === 4 ? 101 : 123, y + (k === 4 ? 13 : 23), -17, -9],
        ],
        k === 0 ? orange : "#51473e",
        k === 0 ? 5 : 2,
      ),
    );
    stack.push(
      line(
        [
          [171, y + 21, 0, 0, 19, -10],
          [k === 4 ? 212 : 230, y + (k === 4 ? 6 : 0), -19, 4],
        ],
        "#51473e",
        2,
      ),
    );
  }
  // The page edges follow two different arcs as they cross the spine.
  function page(bend) {
    let sign = Math.sign(bend),
      w = Math.abs(bend);
    return path([
      [147, 92, 0, 0, bend * 0.35, -33],
      [147 + bend, 24 + w * 0.36, -bend * 0.27, 7],
      [147 + bend * 1.07, 131 + w * 0.32, 0, 0, -bend * 0.5, 10],
      [148, 202, sign * 18, -28],
    ]);
  }
  const flip = keys([
    [0, page(92)],
    [15, page(92)],
    [38, page(42)],
    [64, page(42)],
    [76, page(-18)],
    [94, page(-95)],
  ]);
  const sheet = layer(
    "Turning page",
    [shape(flip, paper, ink, 2.3)],
    [148, 130],
    [148, 130],
    -10,
  );
  sheet.ks.o = keys([
    [0, 0],
    [14, 0],
    [15, 100],
    [92, 100],
    [96, 0],
  ]);
  const base = layer("Bound volume", stack, [148, 130], [148, 130], -10);
  return movie(310, 260, 100, [
    layer("Shadow", [
      shape(
        [
          [53, 227, 0, 7, 0, -7],
          [151, 219, -55, 0, 55, 0],
          [250, 227, 0, -7, 0, 7],
          [151, 236, 55, 0, -55, 0],
        ],
        "#f6b18c",
        null,
      ),
    ]),
    layer("Motion lines", [
      line(
        [
          [62, 48],
          [48, 32],
        ],
        ink,
        3,
      ),
      line(
        [
          [76, 41],
          [73, 29],
        ],
        ink,
        3,
      ),
      line(
        [
          [51, 61],
          [33, 54],
        ],
        ink,
        3,
      ),
      line(
        [
          [269, 139],
          [286, 132],
        ],
        ink,
        3,
      ),
      line(
        [
          [269, 149],
          [282, 151],
        ],
        ink,
        3,
      ),
    ]),
    base,
    sheet,
    twinkle(165, 32, 96, 14, orange),
    twinkle(272, 72, 120, 29, ink),
    twinkle(27, 136, 90, 41, orange),
    twinkle(245, 200, 63, 35, ink),
    twinkle(125, 51, 55, 14, ink),
  ]);
}
// The paper plane uses the same folded silhouette as the BandPilot mark.
function flight() {
  const snow = "#fff8df",
    rock = "#ee7443",
    orange = "#ff5324",
    pine = "#124945";
  const paint = (v, c) => shape(v, c, null);
  const disc = (x, y, r, c) =>
    paint(
      [
        [x, y - r, -r * 0.552, 0, r * 0.552, 0],
        [x + r, y, 0, -r * 0.552, 0, r * 0.552],
        [x, y + r, r * 0.552, 0, -r * 0.552, 0],
        [x - r, y, 0, r * 0.552, 0, -r * 0.552],
      ],
      c,
    );
  const cloud = (x, y, s) =>
    layer(
      "Cloud bank",
      [
        paint(
          [
            [0, 0, 0, 0, 5, -10],
            [24, -11, -4, -1, 3, -21],
            [78, -19, -15, -30, 18, -6],
            [102, -8, -5, -11, 6, 0],
            [119, 0, -3, -6],
          ],
          "#fff7e1",
        ),
      ],
      keys([
        [0, [x + 11, y, 0]],
        [78, [x, y, 0]],
      ]),
      [0, 0],
      0,
      still([s, s, 100]),
    );
  const tree = (x, y, h, c) =>
    paint(
      [
        [0, 0],
        [-0.07, 0],
        [-0.07, -0.18],
        [-0.28, -0.16],
        [-0.13, -0.44],
        [-0.21, -0.4],
        [0, -1],
        [0.195, -0.42],
        [0.12, -0.46],
        [0.256, -0.2],
        [0.066, -0.22],
        [0.07, 0],
      ].map(([a, b]) => [x + a * h, y + b * h]),
      c,
    );
  const layers = [
    layer("Sun", [disc(359, 99, 67, "#ffba32")]),
    cloud(97, 103, 52),
    cloud(332, 95, 112),
    cloud(153, 38, 44),
    layer("Eastern ridge", [
      paint(
        [
          [28, 270],
          [113, 205],
          [126, 207],
          [181, 150],
          [205, 170],
          [227, 158],
          [263, 190],
          [308, 157],
          [326, 159],
          [379, 109],
          [405, 129],
          [425, 117],
          [455, 140],
          [455, 276],
        ],
        "#ffa666",
      ),
      paint(
        [
          [379, 109],
          [354, 169],
          [326, 159],
          [341, 146],
        ],
        "#ff874d",
      ),
      paint(
        [
          [341, 145],
          [379, 109],
          [404, 129],
          [419, 147],
          [383, 132],
          [374, 142],
          [369, 131],
        ],
        snow,
      ),
      paint(
        [
          [139, 194],
          [181, 150],
          [205, 170],
          [215, 193],
          [185, 168],
          [177, 180],
          [170, 177],
        ],
        snow,
      ),
      paint(
        [
          [80, 275],
          [195, 219],
          [223, 210],
          [290, 131],
          [302, 144],
          [312, 147],
          [333, 173],
          [372, 191],
          [406, 231],
          [408, 278],
        ],
        rock,
      ),
      paint(
        [
          [290, 131],
          [279, 173],
          [296, 183],
          [260, 214],
          [219, 232],
          [186, 255],
          [222, 211],
        ],
        "#ff9652",
      ),
      paint(
        [
          [246, 184],
          [290, 131],
          [302, 144],
          [312, 147],
          [333, 173],
          [310, 162],
          [305, 171],
          [289, 152],
          [276, 172],
          [272, 166],
        ],
        snow,
      ),
      paint(
        [
          [95, 272],
          [147, 238],
          [168, 235],
          [206, 208],
          [244, 225],
          [285, 258],
          [341, 270],
        ],
        "#dd5a34",
      ),
      paint(
        [
          [155, 270],
          [214, 252],
          [258, 231],
          [288, 225],
          [343, 195],
          [364, 191],
          [398, 163],
          [450, 141],
          [450, 275],
        ],
        "#bd482b",
      ),
      paint(
        [
          [200, 270],
          [246, 257],
          [272, 245],
          [323, 235],
          [370, 214],
          [406, 201],
          [450, 206],
          [450, 275],
        ],
        "#ff9e4a",
      ),
      paint(
        [
          [280, 270],
          [333, 242],
          [367, 236],
          [405, 213],
          [450, 194],
          [450, 270],
        ],
        "#197064",
      ),
      ...Array.from({ length: 14 }, (_, j) =>
        tree(324 + 10 * j, 256 - 4 * j, 16 + ((j * 17) % 26), "#197064"),
      ),
      paint(
        [
          [0, 270],
          [75, 264],
          [122, 253],
          [160, 249],
          [198, 237],
          [231, 242],
          [267, 260],
          [329, 270],
        ],
        "#2c8676",
      ),
      ...Array.from({ length: 10 }, (_, j) =>
        tree(
          130 + j * 14,
          262 - Math.sin(j * 0.36) * 17,
          14 + ((j * 11) % 34),
          "#2c8676",
        ),
      ),
      paint(
        [
          [58, 270],
          [109, 262],
          [175, 259],
          [217, 254],
          [266, 263],
          [305, 270],
        ],
        pine,
      ),
      paint(
        [
          [259, 270],
          [318, 260],
          [353, 244],
          [419, 225],
          [450, 202],
          [450, 271],
        ],
        pine,
      ),
      ...[
        [342, 251, 44],
        [362, 250, 67],
        [382, 244, 47],
        [413, 235, 88],
        [435, 230, 114],
        [451, 221, 76],
        [169, 264, 45],
        [185, 261, 31],
      ].map((t) => tree(...t, pine)),
    ]),
  ];
  const route = [
    [82, 205],
    [118, 186],
    [163, 185],
    [187, 166],
    [198, 146],
    [188, 134],
    [170, 144],
    [174, 164],
    [204, 171],
    [235, 153],
    [264, 119],
  ];
  const pts = [];
  for (let j = 1; j < route.length - 2; j++) {
    const [a, b, c, d] = route.slice(j - 1, j + 3);
    for (let k = 0; k < 36; k++) {
      const t = k / 36;
      pts.push(
        [0, 1].map(
          (i) =>
            0.5 *
            (2 * b[i] +
              (c[i] - a[i]) * t +
              (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t +
              (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t),
        ),
      );
    }
  }
  let prev = pts[0],
    dots = [];
  for (const pt of pts)
    if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) > 6) {
      if (dots.length % 2 === 0)
        layers.push(layer("Trail", [line([prev, pt], "#74351c", 2.1)]));
      dots.push(pt);
      prev = pt;
    }
  layers.push(
    layer(
      "Flight",
      [
        shape(
          [
            [-78, -15],
            [79, -41],
            [-25, 14],
          ],
          "#fffdf6",
          ink,
          3,
        ),
        shape(
          [
            [-25, 14],
            [79, -41],
            [-17, 48],
          ],
          "#ff9260",
          ink,
          3,
        ),
        shape(
          [
            [-17, 48],
            [-9, 22],
            [10, 28],
          ],
          "#9c351c",
          ink,
          3,
        ),
        shape(
          [
            [-9, 22],
            [79, -41],
            [27, 51],
          ],
          "#fffdf6",
          ink,
          3,
        ),
        line(
          [
            [-48, -11],
            [-25, -15],
          ],
          "#ffa55d",
          3,
        ),
        line(
          [
            [14, 29],
            [25, 37],
            [46, 5],
          ],
          orange,
          4,
        ),
      ],
      keys([
        [0, [246, 118, 0]],
        [37, [285, 74, 0]],
        [69, [282, 80, 0]],
      ]),
      [0, 0],
      keys([
        [0, -12],
        [37, -7],
        [69, -9],
      ]),
    ),
    twinkle(184, 83, 84, 11, ink),
    twinkle(367, 46, 73, 21, orange),
    twinkle(212, 62, 43, 26, orange),
  );
  return movie(450, 270, 80, layers);
}

const assets = {
  takeoff: movie(108, 72, 100, [
    ...[0, 1, 2].map((i) =>
      layer(
        "Slipstream",
        [
          line(
            [
              [0, 0],
              [i === 1 ? 20 : 13, 0],
            ],
            "#f09a62",
            3,
          ),
        ],
        keys([
          [0, [11, 32 + i * 8, 0]],
          [48, [4, 31 + i * 8, 0]],
          [100, [11, 32 + i * 8, 0]],
        ]),
      ),
    ),
    layer(
      "Paper glider",
      [
        shape(
          [
            [0, 20],
            [63, 0],
            [45, 54],
            [29, 35],
            [20, 49],
            [16, 30],
          ],
          orange,
          ink,
          2,
        ),
        shape(
          [
            [16, 30],
            [53, 8],
            [26, 32],
            [20, 49],
          ],
          paper,
          ink,
          1.6,
        ),
        shape(
          [
            [26, 32],
            [31, 36],
            [20, 49],
          ],
          deep,
          ink,
          1.5,
        ),
      ],
      keys([
        [0, [57, 38, 0]],
        [48, [65, 31, 0]],
        [100, [57, 38, 0]],
      ]),
      [31, 27],
      keys([
        [0, [9]],
        [48, [-4]],
        [100, [9]],
      ]),
    ),
  ]),
  flight: flight(),
  book: book(),
  typing: movie(
    48,
    24,
    60,
    [0, 1, 2].map((j) =>
      layer(
        "Thinking",
        [
          shape(
            [
              [0, -4, -2, 0, 2, 0],
              [4, 0, 0, -2, 0, 2],
              [0, 4, 2, 0, -2, 0],
              [-4, 0, 0, 2, 0, -2],
            ],
            orange,
            null,
          ),
        ],
        keys(
          [
            [0, 15],
            [j * 8 + 1, 15],
            [j * 8 + 12, 7],
            [j * 8 + 25, 15],
            [60, 15],
          ].map(([t, y]) => [t, [9 + j * 15, y, 0]]),
        ),
      ),
    ),
  ),
  check: movie(48, 48, 36, [
    layer("Done", [
      line(
        [
          [10, 24],
          [20, 34],
          [38, 14],
        ],
        "#09895d",
        4,
      ),
      {
        ty: "tm",
        s: still(0),
        e: keys([
          [0, 0],
          [27, 100],
        ]),
        o: still(0),
        m: 1,
      },
    ]),
  ]),
};
export default function Motion({ name }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current,
      pref = matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false,
      dispose;
    import("lottie-web/build/player/lottie_light")
      .then(({ default: lottie }) => {
        if (cancelled) return;
        const anim = lottie.loadAnimation({
          container: el,
          renderer: "svg",
          rendererSettings: {
            preserveAspectRatio: name === "flight" ? "none" : "xMidYMid meet",
          },
          loop: name === "typing" || name === "takeoff",
          autoplay: false,
          animationData: structuredClone(assets[name]),
        });
        const play = () =>
          pref.matches
            ? anim.goToAndStop(anim.totalFrames - 1, true)
            : anim.goToAndPlay(0, true);
        play();
        pref.addEventListener("change", play);
        const replay = () => {
          if (
            anim.isPaused &&
            !pref.matches &&
            matchMedia("(hover: hover)").matches
          )
            play();
        };
        el.addEventListener("pointerenter", replay);
        dispose = () => {
          pref.removeEventListener("change", play);
          el.removeEventListener("pointerenter", replay);
          anim.destroy();
        };
      })
      .catch(() => {
        if (!cancelled) el.hidden = true;
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [name]);
  return (
    <div className={"motion motion-" + name} ref={ref} aria-hidden="true" />
  );
}
