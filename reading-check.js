const tf = ["True", "False", "Not Given"];
const rows = [
  [
    "The council chose the library site because it had the lowest summer temperature.",
    "False",
    "The site was hotter than the other sites. The reason for choosing it was the number of people waiting there.",
    tf,
  ],
  [
    "The researchers measured air temperature at the same height at both stops.",
    "True",
    "Both sensors were installed 1.5 metres above the pavement.",
    tf,
  ],
  [
    "Most passengers preferred the new canopy to the old shelter.",
    "Not Given",
    "The study counted people and recorded temperature. It gives no survey of preferences.",
    tf,
  ],
  [
    "The tree programme was completed before the trial began.",
    "False",
    "The programme had been approved, but planting had not started when the trial ended.",
    tf,
  ],
  [
    "Which material formed the upper surface of the canopy? Write one word from the passage.",
    "aluminium",
    "The upper layer was aluminium. The fabric was underneath it.",
  ],
  [
    "For how many days did both sensors supply usable data? Write a number.",
    "24",
    "The trial lasted 28 days. Four days were excluded from both records, leaving 24.",
  ],
  [
    "What did the researchers count to estimate how many people used the shade? Write one word from the passage.",
    "passengers",
    "The observers counted passengers standing inside the shaded area, rather than the number of buses.",
  ],
  [
    "Why did the researchers avoid claiming that the canopy alone caused the observed difference?",
    "The two sites had different surroundings.",
    "The bakery shaded one stop in the afternoon. This could affect the results independently of the canopy.",
    [
      "The two sites had different surroundings.",
      "One sensor was closer to the ground.",
      "The trial took place in winter.",
    ],
  ],
];
export const readingCheck = {
  title: "Shade at the bus stop",
  text: `A coastal town wanted to find out whether a new type of bus shelter could make waiting in summer more comfortable. Of the five sites under consideration, the stop outside the library was the hottest. It was selected for a different reason, however. More people waited there each day than at any of the other four stops.

The council fitted a canopy above the library stop. The upper surface was made of polished aluminium to reflect sunlight. A layer of fabric beneath it reduced glare. A second stop, outside a bakery on the same street, kept its original shelter. At each site the team installed a sensor 1.5 metres above the pavement to measure air temperature.

The experiment ran for 28 days in July. The bakery sensor failed on four days. To make the comparison fair, the researchers removed those dates from both sets of readings. At noon on the remaining days, the air beneath the new canopy was, on average, 1.6 degrees cooler than at the other stop. Every half hour observers also counted passengers standing inside the shaded area.

The report urged caution. In the afternoon, the bakery building itself cast a shadow over part of the pavement, while the library was set well back from the road. The researchers could not isolate the effect of the canopy from that of the buildings. They recommended moving the canopy between stops in a second trial. A separate tree programme had already been approved, but planting had yet to begin when the July trial ended.`,
  qs: rows.map(([q, a, why, options], i) => ({
    q,
    a,
    why,
    options,
    part: 3,
    key: "shade-" + i,
  })),
};
