const tf = ["True", "False", "Not Given"],
  yn = ["Yes", "No", "Not Given"];
const item = (q, a, why, options, accept) => ({ q, a, why, options, accept });
const choose = (q, opts, n, why) => item(q, opts[n], why, opts);
const fact = (q, n, why) => choose(q, tf, n, why);
const view = (q, n, why) => choose(q, yn, n, why);
const heading = (labels, order) =>
  order.map((n, i) =>
    choose(
      "Choose the best heading for paragraph " + "ABCDEFGH"[i] + ".",
      labels,
      n,
      "The main idea of this paragraph is " + labels[n].toLowerCase() + ".",
    ),
  );
const match = (options, rows) =>
  rows.map(([q, n, why]) => choose(q, options, n, why));
export const audioQ = [
  [
    item("Family name", "Ridley", "Anna spells R I D L E Y."),
    item(
      "First class in May (day of month)",
      "13",
      "The exhibition delays the start by a week.",
      undefined,
      ["13th", "thirteenth"],
    ),
    item(
      "Teaching starts at ___ pm",
      "6:15",
      "Doors open at six, teaching begins a quarter of an hour later.",
      undefined,
      ["6.15", "06:15", "6:15 pm", "six fifteen"],
    ),
    item(
      "Room used in week one",
      "studio",
      "The garden is used from week two.",
    ),
    item(
      "Car park behind the ___",
      "library",
      "The school car park closes earlier.",
    ),
    item(
      "Bring an ___ to protect clothing",
      "apron",
      "Gloves have to come off for weaving.",
    ),
    item(
      "Reduced course fee in pounds",
      "105",
      "Members pay £120 less £15.",
      undefined,
      ["£105"],
    ),
    item("Deposit in pounds", "30", "The balance is due later.", undefined, [
      "£30",
    ]),
    item(
      "Pay deposit by bank ___",
      "transfer",
      "The card machine is being replaced.",
    ),
    item(
      "Include the ___ number with the payment",
      "reference",
      "The organiser asks for a number in place of a surname.",
    ),
  ],
  [
    choose(
      "What initially motivated the council to buy the land?",
      [
        "Saving a rare species",
        "Maintaining public access",
        "Building holiday accommodation",
      ],
      1,
      "Its first concern was loss of access to the coast.",
    ),
    choose(
      "What will the appeal pay for?",
      ["A storage building", "A footbridge", "A larger platform"],
      0,
      "The shed leaks and the bridge was funded separately.",
    ),
    choose(
      "Which forecast leads to cancellation of outdoor work?",
      ["Strong winds", "Rain", "Fog"],
      2,
      "Poor visibility rules out outdoor work.",
    ),
    choose(
      "How should volunteers book a session?",
      ["Use the calendar", "Call the office", "Contact a team leader"],
      1,
      "The calendar now only shows availability.",
    ),
    choose(
      "Which expense can be reclaimed?",
      ["Bus tickets", "Parking", "Bicycle components"],
      0,
      "All bus fares are reimbursed with tickets.",
    ),
    ...match(
      [
        "Requires weekly attendance",
        "Can be done seated",
        "Starts very early",
        "Requires specialist skills",
        "Benefits from language skills",
        "Can be done remotely",
        "Includes night shifts",
      ],
      [
        ["Dune survey", 2, "The team reports before sunrise."],
        ["Pond clearance", 1, "Sorting is done sitting at a table."],
        ["Path testing", 0, "The team must attend the same day each week."],
        ["Visitor survey", 4, "Foreign coach parties are expected."],
        ["Night cameras", 5, "The images can be reviewed at home."],
      ],
    ),
  ],
  [
    choose(
      "What prompted the focus on signs?",
      [
        "A request from the architect",
        "The behaviour of patients",
        "A staff complaint",
      ],
      1,
      "The first six people stopped at the same junction.",
    ),
    choose(
      "Why are the journey times difficult to compare?",
      [
        "Individual mobility differed",
        "The lifts were unreliable",
        "The phones were inaccurate",
      ],
      0,
      "The students mention crutches and rest stops.",
    ),
    choose(
      "What helped participants recall decisions?",
      [
        "Recording conversations",
        "Providing sample responses",
        "Making sketches",
      ],
      2,
      "Drawing their route prompted specific memories.",
    ),
    choose(
      "What surprised the students about the numbering proposal?",
      ["Staff opposed it", "It had been planned before", "It was inexpensive"],
      1,
      "The old plans already included numbers.",
    ),
    choose(
      "What is the main benefit of their proposed trial?",
      [
        "Isolating the effect of one change",
        "Meeting an opening deadline",
        "Reducing design costs",
      ],
      0,
      "They compare similar wings with and without numbers.",
    ),
    ...match(
      [
        "An unknown date",
        "A lack of technical knowledge",
        "An unrepresentative sample",
        "Restricted physical access",
        "Unclear motivations",
        "Limited relevance to this setting",
        "Low picture quality",
      ],
      [
        [
          "Staff questionnaire",
          2,
          "Most respondents came from one department.",
        ],
        [
          "Security footage",
          4,
          "Turning back could be observed but the reason was unclear.",
        ],
        [
          "Online comments",
          0,
          "The date of the visit could not be established.",
        ],
        [
          "Student photographs",
          3,
          "The students could not take a camera through a particular door.",
        ],
        [
          "Railway study",
          5,
          "Frequent travel and rare hospital visits are different contexts.",
        ],
      ],
    ),
  ],
  [
    item(
      "The original purpose of daily entries was ___",
      "navigation",
      "Position had to be estimated during every voyage.",
    ),
    item(
      "Legal disputes preserved logs in the archives of ___",
      "courts",
      "Logs submitted as evidence stayed there.",
    ),
    item(
      "Software struggles when the ___ changes",
      "handwriting",
      "Several officers often wrote in the same volume.",
    ),
    item(
      "Number of independent transcribers per page",
      "three",
      "A specialist only resolves disagreements.",
      undefined,
      ["3"],
    ),
    item(
      "A nautical day could start at ___",
      "noon",
      "Midnight is the civil convention.",
      undefined,
      ["midday"],
    ),
    item(
      "Maps of the magnetic field help correct readings from a ___",
      "compass",
      "Its needle does not point exactly to true north.",
    ),
    item(
      "Wind strength can be inferred from changes to the ___",
      "sails",
      "Crews reduced the exposed area in strong winds.",
    ),
    item(
      "Water samples cooled as a result of ___",
      "evaporation",
      "Water was lost during lifting.",
    ),
    item(
      "Records cluster along established trade ___",
      "routes",
      "Merchant vessels followed regular paths.",
    ),
    item(
      "On land, researchers check the width of annual ___",
      "rings",
      "Dry summers lead to narrow tree rings.",
    ),
  ],
];
export const academicQ = [
  [
    fact(
      "The original model placed the more delicate crops inside the town.",
      0,
      "A places them in enclosed gardens within the walls.",
    ),
    fact(
      "The road proposal was abandoned after the discovery.",
      2,
      "A mentions the proposal but gives no outcome.",
    ),
    fact(
      "The intervals between hollows varied substantially with the slope.",
      1,
      "B describes constant spacing in every direction.",
    ),
    fact(
      "The hearth provided conclusive evidence of the species grown on site.",
      1,
      "C says the source of the fuel was unknown.",
    ),
    fact(
      "The engineering students built their replica in the valley.",
      2,
      "E gives no location for the replica.",
    ),
    item(
      "Casts of root channels were made with liquid ___.",
      "resin",
      "B describes the material poured into the channels.",
    ),
    item(
      "The decisive plant evidence consisted of deposits of ___.",
      "silica",
      "C explains why these particles remain near the plant.",
    ),
    item(
      "Circular marks identified the tops of underground ___.",
      "shafts",
      "D describes the maintenance and construction access points.",
    ),
    item(
      "The movement of water through the tunnel depended entirely on ___.",
      "gravity",
      "D explains the effect of the incline.",
    ),
    item(
      "The basin outlets differed slightly in their ___.",
      "heights",
      "E describes the change in flow during dry spells.",
    ),
    item(
      "The rights in the tablets were measured in ___.",
      "hours",
      "F contrasts time with area.",
    ),
    item(
      "The oldest dates for the basin came from ___.",
      "seeds",
      "G identifies the organic evidence.",
    ),
    choose(
      "Why might the tunnel appear younger than it really is?",
      [
        "Seeds travelled through it",
        "The lining was periodically replaced",
        "It was built in several locations",
        "The shaft filled with sediment",
      ],
      1,
      "G distinguishes the age of the lining from that of the tunnel.",
    ),
  ],
  [
    ...heading(
      [
        "A limit to the protection offered by training",
        "Two objections to the first experiment",
        "The problem of judging implied promises",
        "A test using a competing mental task",
        "A questionable historical account",
        "An unresolved distinction behind a commercial opportunity",
        "A comparison that avoids descriptive words",
        "Two outcomes that lasted for different periods",
        "A technique for improving recipes",
      ],
      [5, 1, 6, 3, 0, 7, 2],
    ),
    choose(
      "What happened when the label was shown only after swallowing?",
      [
        "People stopped tasting the reference",
        "The selected mixture was sweeter",
        "The observed label effect disappeared",
        "The comparisons took longer",
      ],
      2,
      "C reports that timing determined the effect.",
    ),
    choose(
      "What makes the digit study hard to interpret?",
      [
        "The numbers were visible",
        "Matching generally became less accurate",
        "All samples had a single label",
        "Participants were specialists",
      ],
      1,
      "D notes the general deterioration in performance.",
    ),
    choose(
      "When did tea buyers most often change their decisions?",
      [
        "When initial opinions differed",
        "When one altitude was familiar",
        "When prices were higher",
        "When they had no previous training",
      ],
      0,
      "E links revisions with disagreement in the blind test.",
    ),
    fact(
      "After four weeks the bakery’s sales had fallen to their old level.",
      1,
      "F says sales stayed higher for three months.",
    ),
    fact(
      "The bakery spent more on the brown bags than the white ones.",
      2,
      "F gives no costs.",
    ),
    fact(
      "Origin claims can be compared with documentary evidence.",
      0,
      "G distinguishes factual claims from implied suggestions.",
    ),
  ],
  [
    ...match(
      ["A", "B", "C", "D", "E", "F", "G"],
      [
        [
          "Which paragraph describes a way to soften a sharp threshold?",
          2,
          "C proposes progressively lower weights.",
        ],
        [
          "Where does the author warn against counting a gain more than once?",
          4,
          "E discusses the reflection of accessibility in property values.",
        ],
        [
          "Which paragraph describes an expense that encourages people to build in spare time?",
          5,
          "F describes the penalty for late collection.",
        ],
        [
          "Which paragraph gives examples of the effects of a fixed schedule on different travellers?",
          1,
          "B describes a factory and a connecting bus.",
        ],
      ],
    ),
    view(
      "Standard time calculations have some value for comparing projects.",
      0,
      "A acknowledges the appeal of comparing gains across populations.",
    ),
    view(
      "Differences between passengers can safely be assumed to cancel out in coordinated networks.",
      1,
      "B calls this assumption least plausible there.",
    ),
    view(
      "Forty minutes is the most appropriate limit for job accessibility maps.",
      2,
      "C uses forty minutes as an example only.",
    ),
    view(
      "Returning to previous commuting times proves that the express line was a failure.",
      1,
      "D identifies a possible gain in housing space.",
    ),
    view(
      "Landlords should pay a special tax when rail access improves.",
      2,
      "E discusses rents without proposing taxes.",
    ),
    view(
      "Detailed accounts of current behaviour ensure accurate long-term predictions.",
      1,
      "G explicitly disputes that guarantee.",
    ),
    choose(
      "What is the disadvantage of weighting opportunities by distance?",
      [
        "It omits housing",
        "It obscures every inequality",
        "It is less easily communicated",
        "It only works for small projects",
      ],
      2,
      "C says the measure becomes harder to explain.",
    ),
    choose(
      "Why could parents leave work later?",
      [
        "Nursery hours changed",
        "Travel became more dependable",
        "The fare was reduced",
        "Employers provided a bus",
      ],
      1,
      "F describes a reduction in buffer time.",
    ),
    choose(
      "Which approach does the writer favour?",
      [
        "Projecting several possible futures",
        "Adopting a single precise model",
        "Removing all financial values",
        "Surveying rail employees alone",
      ],
      0,
      "G recommends comparing plausible scenarios.",
    ),
    choose(
      "What is the main purpose of the passage?",
      [
        "To rank three schemes",
        "To advocate free rail travel",
        "To explain railway engineering",
        "To question how transport benefits are valued",
      ],
      3,
      "The examples show why time totals alone can mislead.",
    ),
  ],
];
export const generalQ = [
  [
    ...match(
      ["A", "B", "C", "D", "E"],
      [
        [
          "Which event offers an indoor alternative in certain weather?",
          1,
          "The customs building hosts a talk in high winds.",
        ],
        [
          "Where can an earlier participant join part of the activity for free?",
          2,
          "A stamped sheet gives access to the flying session.",
        ],
        [
          "Where can a booking be passed to someone else?",
          4,
          "The pottery course permits transfers.",
        ],
        [
          "Where must visitors obtain timed entry in person?",
          0,
          "The information desk sells same-day tickets.",
        ],
        [
          "Which admission price covers transport both ways?",
          3,
          "A return railway ride is included.",
        ],
        [
          "Where are written alternatives to recorded material available?",
          3,
          "The museum provides printed accounts.",
        ],
      ],
    ),
    fact(
      "The shuttle runs every twenty minutes after six in the evening.",
      1,
      "There is one departure per hour after six.",
    ),
    fact(
      "The temporary stop change also affects buses bound for the station.",
      1,
      "Those services are unaffected.",
    ),
    fact(
      "Switching between a phone and the linked physical card counts as changing payment methods.",
      0,
      "The shuttle treats them as separate methods.",
    ),
    fact(
      "Group tickets are cheaper than four single fares.",
      2,
      "The notice gives no prices.",
    ),
    fact(
      "An ordinary bicycle space can be booked in advance.",
      1,
      "Rack spaces cannot be reserved.",
    ),
    item(
      "Lost property goes to a charity after ___ days.",
      "fourteen",
      "The depot keeps it for two weeks.",
      undefined,
      ["14"],
    ),
    item(
      "Visitors must give the depot a ___ number.",
      "collection",
      "Staff issue this after checking the description.",
    ),
    item(
      "The second document must show the claimant’s ___.",
      "name",
      "The notice requires proof of name.",
    ),
  ],
  [
    item(
      "A change in ___ may justify an early development meeting.",
      "duties",
      "The policy links a meeting to new responsibilities.",
    ),
    item(
      "For compulsory qualifications the company pays the first ___ fee.",
      "examination",
      "Subsequent attempts are normally paid by staff.",
    ),
    item(
      "An exception for illness requires medical ___.",
      "evidence",
      "The interruption must be supported.",
    ),
    item(
      "Applications for future roles are considered at the start of each ___.",
      "quarter",
      "The annual limit is a different rule.",
    ),
    item(
      "Employees must wait for written approval before paying a ___.",
      "deposit",
      "Only free provisional reservations are allowed.",
    ),
    item(
      "Submit an itemised ___ with the certificate.",
      "receipt",
      "Both documents go to finance.",
    ),
    item(
      "Reimbursement is made through the next available ___.",
      "payroll",
      "It is paid after completion.",
    ),
    ...match(
      ["A", "B", "C", "D", "E"],
      [
        [
          "Which paragraph identifies equipment left on after closing?",
          4,
          "Ventilation must run overnight.",
        ],
        [
          "Which paragraph describes delayed disposal of unidentified items?",
          2,
          "There is a four-week holding period.",
        ],
        [
          "Which paragraph specifies when a booking expires?",
          1,
          "It lapses after fifteen minutes.",
        ],
        [
          "Which paragraph describes a practical demonstration before access is granted?",
          0,
          "Employees must operate the emergency stop.",
        ],
        [
          "Where is the authority to restore equipment to service explained?",
          3,
          "Only engineering staff may remove a red tag.",
        ],
        [
          "Where can you find a visual guide to tool storage?",
          4,
          "Photographs are displayed beside the door.",
        ],
      ],
    ),
  ],
  [
    choose(
      "What caused the council to seek help locally?",
      [
        "A delay in obtaining professional help",
        "An unexpectedly large bill",
        "A missing maintenance record",
        "A new safety regulation",
      ],
      0,
      "B describes a wait of nearly a year.",
    ),
    choose(
      "How did the specialist inspect the clock?",
      [
        "By climbing the stairs",
        "Through live video",
        "From a photograph in a book",
        "By removing the mechanism",
      ],
      1,
      "B describes pictures sent to a screen below.",
    ),
    choose(
      "What concerned Ellis after the repair?",
      [
        "The supply of parts",
        "The price of insurance",
        "The loss of knowledge that is hard to express",
        "The length of the repair",
      ],
      2,
      "C describes recognition based on long experience.",
    ),
    choose(
      "What had the editor originally removed?",
      [
        "Close views of the mechanism",
        "The final inspection",
        "Comments by the council",
        "Questions asked by the student",
      ],
      3,
      "D describes the value of interruptions.",
    ),
    fact(
      "The learners initially welcomed the rule about screwdrivers.",
      1,
      "E says the rule was unpopular at first.",
    ),
    fact(
      "The station building had to open to visitors every week.",
      0,
      "F makes public access a condition.",
    ),
    fact(
      "The woman’s parents bought the shop from the local repairer.",
      2,
      "F mentions no purchase.",
    ),
    fact(
      "The group chooses the jobs that bring in the highest fees.",
      1,
      "G prioritises educational value.",
    ),
    fact(
      "The tutors now receive help with travel expenses.",
      0,
      "G mentions a recent change.",
    ),
    item(
      "The original fault in the tower was a broken ___.",
      "spring",
      "B identifies the damaged part.",
    ),
    item(
      "The first grant covered the cost of ___.",
      "lighting",
      "D describes the filming budget.",
    ),
    item(
      "The dates in the shop clock were written in ___.",
      "pencil",
      "F explains the marks on the case.",
    ),
    choose(
      "What quality does Ellis now value most in a tutor?",
      [
        "Speed",
        "A business background",
        "Patience with a learner’s errors",
        "An extensive collection",
      ],
      2,
      "H emphasises letting learners make mistakes.",
    ),
  ],
];
