import { interview } from "./bank/series/interviews.js";
import { practical } from "./bank/series/updates.js";
import recordings from "./bank/series/audio.json" with { type: "json" };
import passages from "./bank/series/readings.json" with { type: "json" };
import notices from "./bank/series/practical.json" with { type: "json" };

const topics =
  `Some cities are turning car parks into shared gardens. Do the advantages outweigh the disadvantages?|parks|a public space where you like to spend time|Should residents help decide how unused land is developed?|Weigh access to green space against the needs of drivers with limited mobility.
Museums should return historical objects to the places they came from. To what extent do you agree or disagree?|local history|an old object that matters to your family|Who should pay to preserve historic buildings?|Distinguish ownership from access. Consider a loan as an alternative to permanent transfer.
Many graduates move abroad soon after qualifying. What problems does this create for their home countries and what measures can reduce them?|working abroad|someone who moved to a different place for work|What can employers do to retain skilled staff?|Link each problem to a response, such as local mentoring to address a lack of experienced staff.
Some believe children learn more through group projects, while others favour individual study. Discuss both views and give your opinion.|studying with others|a time you helped someone understand something|Should all members of a team receive the same mark?|Compare peer feedback with the benefits of concentrating alone. Give a condition for choosing each.
Public money spent on space exploration would be better spent protecting the oceans. To what extent do you agree or disagree?|science programmes|a discovery you heard about in the news|How can people judge the reliability of a scientific claim?|Explain how you would weigh immediate environmental benefits against longer-term discoveries.
People increasingly rely on digital maps for even short journeys. Why is this happening? Is it a positive or negative development?|finding your way|a journey that took longer than expected|Should schools still teach children to read paper maps?|Answer both questions. Try a concrete example of a traveller rerouted around a closure.
Some argue that businesses should publish the salaries of all employees. Others favour privacy. Discuss both views and give your own opinion.|choosing a job|a job you would like to try for a day|Is salary a good measure of the value of work?|Explain pay equity and personal privacy separately, then decide whether salary ranges are sufficient.
In some countries students specialise in a few subjects from an early age. Do the benefits outweigh the drawbacks?|school subjects|a subject that surprised you at school|When should children begin making decisions about their education?|Compare time for mastery with the cost of closing off future choices.
Governments should require food producers to limit the amount of packaging they use. How far do you agree?|shopping for food|a shop that you often recommend|Should shops be responsible for what customers throw away?|Consider how packaging affects spoilage as well as waste. State which products your argument covers.
Fewer people attend live performances in some areas. What are the reasons and how could venues attract larger audiences?|live music|a performance you still remember|Should artists receive a guaranteed income from the state?|Match a barrier such as late transport to a specific response such as earlier shows.
Some people prefer a shorter working week with longer days. Others prefer five shorter days. Discuss both views and give your opinion.|daily routines|a change that made your day easier|How much freedom should employees have to set their own hours?|Compare commuting time and fatigue in two different occupations.
Young people should be required to do unpaid work in their neighbourhood. To what extent do you agree or disagree?|helping neighbours|a time you volunteered to help|Why might a community struggle to find volunteers?|Address the requirement itself. Compare a mandatory scheme with an optional one.
Many families now eat their meals separately. Why is this happening and how does it affect family life?|family meals|a meal you prepared for other people|How important is it to pass on traditional recipes?|Explain scheduling pressures and one consequence for communication within a family.
International sporting events bring visitors but can be expensive to host. Do the advantages for local people outweigh the disadvantages?|watching sport|a competition you enjoyed watching|What makes a sport popular across different countries?|Compare temporary income with maintenance costs after visitors leave.
Libraries should lend tools and household equipment as well as books. To what extent do you agree?|borrowing things|something useful you borrowed|Why do some people prefer to own things they rarely use?|Discuss access and the practical costs of checking and repairing borrowed items.
Some people think older relatives should live with their families. Others believe independent living is preferable. Discuss both views and give your opinion.|family visits|an older person who gave you good advice|How can towns help older residents remain independent?|Balance daily support with independence and consider the preferences of the older person.
Many people change careers several times. What causes this trend? Do you think it is a positive development?|learning new skills|something you recently taught yourself|Who should fund courses for adults changing careers?|Separate voluntary changes from jobs lost through automation before making a judgement.
Advertising aimed at children should be banned. To what extent do you agree or disagree?|online videos|an advertisement you remember clearly|Can people always tell when they are being sold something?|Consider how well children recognise persuasion and how a ban could work online.
Popular holiday destinations sometimes limit daily visitor numbers. Do the benefits outweigh the drawbacks?|holidays|a busy place you visited on holiday|How should tourism income be shared with local residents?|Explain the impact on a particular destination and weigh conservation against lost business.
Many people find it difficult to get enough sleep. What are the causes and what could individuals and employers do to help?|evening routines|a time you had to get up unusually early|Should schools start later in the morning?|Include both groups. For example, link shift patterns to predictable rotas and phone use to a personal routine.`.split(
    "\n",
  );
const charts =
  `weekday journeys in a city, in thousands|Bus,Train,Car,Bicycle,On foot|2001,2011,2021|80 93 115,42 57 91,168 170 142,12 24 49,51 46 48|Car use peaked in the middle year. Cycling rose fastest in relative terms.
annual museum visits, in thousands|Art,Science,Local history,Transport|1995,2005,2015,2025|340 322 315 298,160 196 270 345,125 110 125 132,90 145 144 141|Science overtook art while local history changed little overall.
graduates employed within six months, as percentages|Nursing,Design,Law,Engineering,Languages|2010,2015,2020|93 94 91,64 72 60,82 78 73,79 86 90,71 73 75|Nursing stayed ahead. Engineering almost closed the gap.
average weekly study hours by activity for three year groups|Lectures,Group work,Reading,Lab work,Other|Year 1,Year 2,Year 3|14 10 6,4 7 5,6 9 14,3 5 9,2 2 3|The main activity differs by year group. These are groups, so avoid assuming the same people were followed.
research funding in millions of dollars|Energy,Medicine,Space,Oceans,Agriculture|2008,2016,2024|25 42 84,91 95 98,50 48 45,12 16 34,45 44 45|Medicine remained largest although energy gained the most in dollars.
average travel time to work in minutes|North,South,Central,West|1990,2000,2010,2020|23 29 36 41,34 36 32 31,19 17 16 16,21 24 28 33|Central journeys stayed shortest. The gap between north and central widened.
median monthly earnings in dollars by sector|Retail,Finance,Construction,Education,Health|City A,City B,City C|1900 2200 1800,4100 3800 4600,3200 3100 3600,2800 2900 2500,3400 3200 3100|Finance leads in all cities. City C has the widest range.
students taking optional subjects at a school|Drama,Computing,Music,Economics,Art|2006,2014,2022|34 46 51,28 86 114,62 49 36,73 79 71,55 57 60|Computing went from last to first. Economics finished near its starting point.
household recycling rates by material, in percentages|Glass,Paper,Plastic,Metal|2000,2008,2016,2024|36 50 71 73,58 65 68 70,8 14 27 35,21 38 46 59|Glass overtook paper. Plastic remained last despite a substantial relative gain.
tickets sold at three theatres in a year, in thousands|Musicals,Comedy,Drama,Dance,Opera|Royal,Abbey,Grand|42 16 34,27 28 29,20 35 21,14 15 23,12 9 18|Musicals led at two venues. Comedy showed the least variation.`.split(
    "\n",
  );
const letters =
  `your manager|Your commute has changed.|Explain what happened|Request a different start time|Say how you will cover your duties
a friend|You are organising a street clean-up.|Describe the area|Explain why it needs attention|Ask your friend to take on a particular job
a restaurant manager|A family celebration at the restaurant went particularly well.|Identify your booking|Describe what a member of staff did|Suggest how to recognise their work
a sports club secretary|You left a bag at a match.|Describe the bag|Explain where you may have left it|Arrange collection
the local librarian|The library is looking for new services.|Suggest a service|Explain who would use it|Offer to help set it up
your cousin|An older relative is coming to stay with you.|Explain the reason for the visit|Suggest a joint activity|Ask for help with transport
a college tutor|You missed a practical class.|Explain why you were absent|Describe what you have done to catch up|Ask to attend another session
a website editor|An online advert gives incorrect information about your shop.|Identify the advert|Correct the information|Ask for a specific change
a friend|You have to cancel a trip together.|Explain why|Apologise for the inconvenience|Suggest another arrangement
your landlord|Noise in your building keeps you awake.|Describe the noise|Explain how it affects you|Request action`.split(
    "\n",
  );
const digits =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
function variants(a) {
  const alternatives = {
    theatre: ["theater"],
    metres: ["meters"],
    behaviour: ["behavior"],
    125: ["one hundred and twenty-five", "one hundred twenty-five"],
    275: ["two hundred and seventy-five", "two hundred seventy-five"],
    300: ["three hundred"],
    colour: ["color"],
    colours: ["colors"],
    centre: ["center"],
    centres: ["centers"],
    labour: ["labor"],
    travelling: ["traveling"],
    organised: ["organized"],
    grey: ["gray"],
    programme: ["program"],
    neighbourhood: ["neighborhood"],
    email: ["e-mail"],
    cafe: ["café"],
    thirty: ["30"],
    four: ["4"],
    one: ["1"],
    five: ["5"],
    six: ["6"],
    nine: ["9"],
    fourteen: ["14"],
    seventeen: ["17"],
    harbormaster: ["harbourmaster"],
    behavior: ["behaviour"],
    fall: ["autumn"],
    gray: ["grey"],
    1120: ["1,120"],
    1200: ["1,200"],
    100: ["one hundred", "a hundred"],
    150: ["one hundred and fifty", "one hundred fifty"],
    160: ["one hundred and sixty", "one hundred sixty"],
    400: ["four hundred"],
    600: ["six hundred"],
    two: ["2"],
    twenty: ["20"],
    phone: ["telephone"],
  };
  if (!/^\d+$/.test(a) || +a > 99) return alternatives[a.toLowerCase()] || [];
  const word =
    digits[+a] ||
    [
      "",
      "",
      "twenty",
      "thirty",
      "forty",
      "fifty",
      "sixty",
      "seventy",
      "eighty",
      "ninety",
    ][Math.floor(a / 10)] + (+a % 10 ? " " + digits[a % 10] : "");
  return [word, word.replace(" ", "-")];
}
export const sets = [
  null,
  ...topics.map((line, k) => {
    const n = k % 10,
      id = k + 1,
      academic = k < 10,
      track = academic ? "Academic" : "General Training";
    const [essay, t, c, discussion, idea] = line.split("|");
    const [title, rows, cols, values, overview] = charts[n].split("|");
    const table = [
      ["Category", ...cols.split(",")],
      ...rows.split(",").map((v, j) => [v, ...values.split(",")[j].split(" ")]),
    ];
    const [to, situation, ...points] = letters[n].split("|");
    const letter =
      situation +
      " Write a letter to " +
      to +
      ".\n\n• " +
      points.join(".\n• ") +
      ".\n\nYou do not need to write any addresses.";
    const visual = academic
      ? [
          null,
          "line graph",
          "bar chart",
          "bar chart",
          null,
          "line graph",
          "bar chart",
          "line graph",
          "line graph",
          "bar chart",
        ][n]
      : null;
    const writing = [
      academic
        ? "The " +
          (visual || "table") +
          " shows " +
          title +
          ". Summarise the information by selecting and reporting the main features, and make comparisons where relevant."
        : letter,
      essay +
        " Give reasons and relevant examples from your own knowledge or experience.",
      letter,
    ];
    const prompts = interview(k, t, c, discussion);
    function group(blocks, type) {
      return blocks.map(({ units, qs, ...section }, part) => ({
        ...section,
        qs: qs.map((q, j) => ({
          ...q,
          part,
          key: [id, type, part, j].join("-"),
          accept: [
            ...variants(q.a),
            ...(/in pounds|£/i.test(q.q) ? ["£" + q.a] : []),
          ],
        })),
      }));
    }
    const listening = group(recordings[k], "L");
    const reading = group(
      academic
        ? [passages[n], passages[n + 10], passages[n + 20]]
        : [...practical(notices[n], n), passages[30 + n]],
      "R",
    );
    return {
      id,
      track,
      label: "Paper " + String(n + 1).padStart(2, "0"),
      listening,
      reading,
      writing,
      table,
      visual,
      prompts,
      topic: t,
      notes: [
        academic
          ? overview
          : "Write to " +
            to +
            ". Use a " +
            ([1, 5, 8].includes(n) ? "friendly" : "polite") +
            " tone. Check each point in turn — " +
            points.join(", ").toLowerCase() +
            ".",
        idea,
      ],
    };
  }),
];
