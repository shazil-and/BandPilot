import {wordsets} from "./wordsets.js";
import { extraGrammar } from "./syntax.js";
import { additions } from "./curriculum.js";
import audio from "./listening.json" with { type: "json" };
export const skills = ["Listening", "Reading", "Writing", "Speaking"];
const originalTitles = [
  [
    "Listening for details",
    "Map labelling",
    "Spotting distractors",
    "Multiple choice",
    "Sentence completion",
    "Following a lecture",
    "Spelling and numbers",
    "Matching speakers",
  ],
  [
    "Skimming a passage",
    "Scanning for details",
    "True, False, Not Given",
    "Matching Headings",
    "Summary completion",
    "Matching features",
    "Yes, No, Not Given",
    "Short answers",
  ],
  [
    "Task 1 overview",
    "Comparing figures",
    "Writing a letter",
    "Essay structure",
    "Developing an argument",
    "Discussion essays",
    "Linking ideas",
    "Editing your draft",
  ],
  [
    "Everyday questions",
    "Extending answers",
    "Cue card practice",
    "Storytelling",
    "Giving opinions",
    "Comparing ideas",
    "Fluency and pauses",
    "Pronunciation",
  ],
];
const originalTips = [
  [
    "Predict the missing word before listening. A gap after “total cost” needs a price. Write just the number if the currency is printed.",
    "Find the entrance first. Face the same way as the speaker. Mark each turn and listen for landmarks such as “opposite the gate”.",
    "Wait for the final decision. “Tuesday was full, so we booked Thursday” means Thursday. Words like but and instead signal corrections.",
    "Read the options for differences. If every choice names transport, listen for which one the speaker actually chose.",
    "Read the words around the gap. “Several” needs a plural noun. Check word limits and spelling.",
    "Use signposts to find your place. “Another cause” starts a new point. “In contrast” changes direction.",
    "Split long numbers into groups. Double five means 55. Check spelling against the letters you hear.",
    "Make a short note of each person’s opinion. Listen for agreement and changes of mind.",
  ],
  [
    "Read the title, first sentence and final sentence. Say what the whole passage is about in five words.",
    "Look for a distinctive name, date or number. Read the surrounding sentence to check what it describes.",
    "True means the text agrees. False means it says the opposite. Not Given means there is no proof either way.",
    "Read the whole paragraph. Sum up its main idea in a few words. Choose the heading that covers the whole idea. A shared keyword may point to a minor example.",
    "Predict the grammar of each gap. Find a paraphrase of the surrounding sentence and copy the missing words exactly.",
    "Circle names or dates. Match each claim to the person who made it. Check whether you may use an option twice.",
    "Look for the author’s opinion. A quotation may express someone else’s view. Choose Not Given if the writer takes no position.",
    "Check how many words are allowed. Copy the smallest phrase that answers the question without repeating the question.",
  ],
  [
    "Group the largest trends into a short overview. Save precise figures for the body paragraphs.",
    "Compare like units. A rise from 20% to 30% is ten percentage points.",
    "Open with your purpose. Address every bullet and match the tone to the reader.",
    "State your position in the introduction. Develop one claim per paragraph. Answer the original question again in your conclusion.",
    "Give a reason and show the result. For example, a cheaper bus pass helps families keep more money for food.",
    "Explain the strongest point on each side. State your own judgement if requested.",
    "Use however for contrast and therefore for a result. A clear pronoun can link two sentences too.",
    "Check verbs against their subjects. People think, technology makes. Read again for missing articles.",
  ],
  [
    "Answer directly, then add a personal detail. “I live near a market, so I buy fresh fruit most mornings.”",
    "Try an answer, a reason and an example. Avoid memorising a script.",
    "Use your preparation minute for four keywords. Write a place, a person, an event and a feeling.",
    "Set the scene, describe a turning point and finish with the result. Use past tenses for finished events.",
    "State a view and explain why it matters. Add a case where the opposite might be true.",
    "Choose one basis for comparison. Compare cost first and convenience second.",
    "Pause between ideas. Record one answer, listen for repeated filler words and try again.",
    "Stress words that carry meaning. Record the same sentence twice, changing the emphasis from who to when.",
  ],
];
import { newWords, moreGrammar } from "./library.js";
export const vocab = [
  [
    "Sustainable",
    "Able to continue over time",
    "Cities need sustainable transport.",
  ],
  ["Allocate", "Set aside for a purpose", "Schools allocate funds for books."],
  [
    "Mitigate",
    "Reduce the impact of something harmful",
    "Trees mitigate heat in cities.",
  ],
  [
    "Prevalent",
    "Common in a place or group",
    "Remote work is prevalent in technology.",
  ],
  ["Substantial", "Large in amount", "Sales saw a substantial increase."],
  [
    "Fluctuate",
    "Rise and fall irregularly",
    "Prices fluctuate throughout the year.",
  ],
  [
    "Accessible",
    "Easy to reach or use",
    "The new library is accessible by bus.",
  ],
  [
    "Constraint",
    "A limit on what is possible",
    "Time was the main constraint.",
  ],
  [
    "Diverse",
    "Including many different kinds",
    "The city has a diverse population.",
  ],
  [
    "Incentive",
    "Something that encourages action",
    "Tax relief is an incentive to invest.",
  ],
  ["Reluctant", "Unwilling or hesitant", "Residents were reluctant to move."],
  ["Scarce", "In short supply", "Water is scarce in summer."],
];
vocab.forEach((row) => row.push("Essentials"));
vocab.push(...newWords,...wordsets);
export const grammar = [
  [
    "Subject and verb",
    "People ___ more time online.",
    "spend",
    "spends",
    "People is plural. Use the base verb in the present simple.",
  ],
  [
    "Articles",
    "She is ___ engineer.",
    "an",
    "a",
    "Engineer starts with a vowel sound.",
  ],
  [
    "Comparison",
    "The new route is ___.",
    "easier",
    "more easier",
    "Easier already expresses a comparison.",
  ],
  [
    "Time expressions",
    "We have lived here ___ 2018.",
    "since",
    "for",
    "Since introduces a starting point. For introduces a duration.",
  ],
  [
    "Conditionals",
    "If I had more time, I ___ travel.",
    "would",
    "will",
    "A hypothetical situation uses if with the past tense and would for the result.",
  ],
  [
    "Relative clauses",
    "A person ___ studies plants is a botanist.",
    "who",
    "which",
    "Use who to refer to a person.",
  ],
  [
    "Passive voice",
    "The houses ___ in 1990.",
    "were built",
    "are built",
    "A finished event in 1990 requires the past tense.",
  ],
];
grammar.forEach((row) => row.push("Essentials"));
grammar.push(...moreGrammar, ...extraGrammar);
function part([title, text, raw], n) {
  let a = raw.split("|"),
    qs = [];
  for (let i = 0; i < a.length; i += 2)
    qs.push({ q: a[i], a: a[i + 1], key: title + i, part: n });
  return { title, text, qs };
}
export const listening = audio.map(part);
const reading = [
  [
    "A library of things",
    `A. A library in Northport began lending tools in 2018. The trial started with 30 donations from residents. The organisers wanted to prevent waste by making it possible for neighbours to share equipment that would otherwise sit idle. Saving money was an additional benefit.

B. Within a year a shortage of storage threatened to end the scheme. The council offered an unused garage next to the station. Volunteers fitted shelves and installed a counter. The move let the team accommodate larger items such as ladders.

C. Members pay an annual fee of £12. Students pay half that amount. A reservation lasts three days, but a loan lasts seven. Items must be collected in person. On Saturdays a technician checks returned tools and teaches members how to carry out minor repairs.`,
    "Year the project started|2018|Number of donated items|30|Main goal was to prevent|waste|Shortage that threatened the scheme|storage|Building offered by council|garage|New location next to the|station|Example of a larger item|ladders|Standard annual fee in pounds|12|Student annual fee in pounds|6|Reservation length in days|3|Loan length in days|7|Inspection day|Saturdays|Who checks the tools?|technician",
  ],
  [
    "The changing workplace",
    `A. In March, Alder Studio moved from a single central office to three neighbourhood hubs. The board hoped to reduce commuting and help staff with caring responsibilities. A proposed fourth hub was postponed until autumn because the chosen building needed repairs.

B. Staff select a desk using an app up to fourteen days ahead. For accessibility, anyone who cannot use the app may telephone reception. Quiet rooms are for individual work. Teams should use the meeting rooms, which contain screens but no printers. Visitors must collect a badge at the entrance and return it before leaving.

C. After six months, an anonymous survey found that travel time had fallen by a quarter. Some new employees, however, struggled to find informal guidance. In response, managers set up a mentoring programme on Fridays. Participation is optional. An independent review is scheduled for December.`,
    "Month of move|March|Number of new hubs opened|3|Planned season for fourth hub|autumn|Reason for delay|repairs|Book desks using an|app|Maximum advance booking in days|14|Alternative booking contact|reception|Equipment in meeting rooms|screens|Visitors collect a|badge|Survey after how many months?|6|Reduction in travel time as percentage|25|Mentoring day|Fridays|Month of independent review|December",
  ],
  [
    "The hidden value of wetlands",
    `A. For decades planners regarded coastal marshes as vacant ground awaiting development. Only when a series of storms damaged coastal settlements did attention turn to their protective role. Stems slow incoming waves, while roots bind loose sediment. The degree of protection depends on the width of the marsh and the density of vegetation.

B. Measuring this effect is difficult. Comparisons between two shores can be misleading because underwater slopes vary. To isolate the effect of vegetation, researchers in one experiment constructed a channel and installed blocks of living marsh in it. A mechanical paddle generated waves. Sensors recorded the energy reaching the far end, first with plants in place and later after the stems were cut.

C. The experiment showed that even flexible stems absorbed considerable energy. Yet the researchers cautioned against treating a laboratory result as a universal prediction. In the field, tides alter the depth of water above the plants, and seasonal growth changes their stiffness. Restoration therefore requires local observations.

D. One town has begun paying farmers to permit occasional flooding of low fields. Although less expensive than extending a concrete wall, the plan depends on long-term agreements with landowners. Its success will be assessed over a decade.`,
    "Events that shifted public opinion|storms|Plant parts that bind sediment|roots|Marsh dimension affecting protection|width|What varies beneath the water?|slopes|Structure built for the experiment|channel|Device generating waves|paddle|Devices recording energy|sensors|What was cut?|stems|What changes water depth?|tides|Property affected by seasonal growth|stiffness|Who receives payments?|farmers|Material used for the wall|concrete|Agreements needed with|landowners|Evaluation period in years|10",
  ],
];
export const passages = reading.map(part);
export const heads = [
  "A new use for an empty building",
  "The reason for sharing tools",
  "How borrowing works",
  "A change in working locations",
  "Rules for using the hubs",
  "Support for new colleagues",
  "How marshes protect shores",
  "Testing plants in controlled conditions",
  "Limits of laboratory evidence",
  "An agreement with farmers",
];
export const prompts = [
  "What do you like about your neighbourhood?",
  "How do you usually travel around your city?",
  "Has the way you travel changed since childhood?",
  "Describe a journey you remember well. Say where you went, who travelled with you, what happened and why you remember it.",
  "How should governments decide which transport projects to fund?",
  "How might tourism affect small towns?",
  "Should cities discourage private car use?",
];
export const writing = [
  "The table shows the share of commuters using each mode in a city. Summarise the main features and make comparisons.",
  "Some people think public transport should be free. Others believe passengers should pay. Discuss both views and give your own opinion.",
  "Write to your local council about a bus service that has been cancelled. Describe the route, explain its impact on your routine and suggest a solution.",
];
export function band(n, g = false) {
  return [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].reduce(
    (a, b, i) =>
      n >=
      (g
        ? [2, 4, 6, 9, 12, 19, 23, 27, 30, 32, 35, 37, 38, 39, 40]
        : [2, 3, 5, 7, 10, 13, 16, 18, 23, 26, 30, 33, 35, 37, 39])[i]
        ? b / 2
        : a,
    n ? 1 : 0,
  );
}
const trueFalse = ["True", "False", "Not Given"];
[
  [
    0,
    2,
    "The main aim was to help residents save money.",
    "False",
    "Preventing waste was the main aim. Saving money was secondary.",
  ],
  [
    0,
    3,
    "The scheme had difficulty finding enough storage.",
    "True",
    "A shortage of storage threatened the scheme.",
  ],
  [
    0,
    4,
    "The garage had been empty for six years.",
    "Not Given",
    "Unused does not tell us how long it was empty.",
  ],
  [
    1,
    2,
    "The fourth hub opened in March.",
    "False",
    "The fourth hub was postponed until autumn.",
  ],
  [
    1,
    3,
    "Repairs will cost more than the original estimate.",
    "Not Given",
    "We know repairs are needed, but there is no cost estimate.",
  ],
  [
    1,
    4,
    "Staff can book a desk by phone if they cannot use the app.",
    "True",
    "Reception takes telephone bookings for accessibility.",
  ],
].forEach(([p, k, q, a, why]) =>
  Object.assign(passages[p].qs[k], { q, a, why, options: trueFalse }),
);
[
  [0, 10, 1],
  [0, 11, 0],
  [0, 12, 2],
  [1, 10, 3],
  [1, 11, 4],
  [1, 12, 5],
  [2, 10, 6],
  [2, 11, 7],
  [2, 12, 8],
  [2, 13, 9],
].forEach(([p, k, m]) => {
  const index = k - 10;
  Object.assign(passages[p].qs[k], {
    q: "Choose the heading for paragraph " + "ABCD"[index],
    a: heads[m],
    options:
      p === 0
        ? heads.slice(0, 4)
        : p === 1
          ? [heads[4], heads[6], heads[5], heads[3]]
          : [heads[7], heads[9], heads[6], heads[8]],
    why: passages[p].text.split("\n\n")[index],
  });
});

export const lessons = originalTitles.map((row, i) =>
  row.concat(additions[i].map((x) => x.title)),
);
export const tips = originalTips.map((row, i) =>
  row.concat(additions[i].map((x) => x.method)),
);
