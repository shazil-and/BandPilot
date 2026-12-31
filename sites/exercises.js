import { expandRows } from "./curriculum.js";
// Append to existing lists so bookmarks and saved word links keep their indices.
function rows(text) {
  let topic;
  return text
    .trim()
    .split("\n")
    .flatMap((line) => {
      if (line.startsWith("#")) {
        topic = line.slice(1);
        return [];
      }
      return [[...line.split("|"), topic]];
    });
}
const originalApplications = rows(`
#Listening
The deposit is £30 and the balance is £70. How much must you pay today if only the deposit is due?|£30|Balance means the amount still to pay. Keep the two figures separate.
You enter facing north. Turn right at the desk and take the second door on the left. Which side of the corridor is the door on?|The north side|After turning right you face east, so your left points north.
We first considered Monday, but the only space left was on Thursday. Which day was booked?|Thursday|The first date was a proposal. Listen for the correction after but.
A speaker says the course is cheap and nearby, but the flexible hours made the decision easy. What was the main reason?|The timetable|The speaker mentions several advantages but identifies only one deciding factor.
Complete “The roof is made of ___” using one word. You hear “They used local timber for the roof.”|timber|The gap needs a material. Local describes it and would exceed the word limit.
You hear “Having looked at costs, let us turn to the environmental consequences.” What comes next?|Environmental effects|The first phrase closes one topic. Turn to introduces the next.
A caller spells B-E-L-L, then says the reference ends in zero four. Write the six characters.|BELL04|Use both letters in the double L and keep the leading zero.
Lina says the rooms were small but quiet. Tom says the noise bothered him. Who valued the lack of noise?|Lina|Quiet paraphrases lack of noise. Contrast the two speakers instead of matching the word noise.
#Reading
Sales fell after a road closed. The next two paragraphs describe how traders adapted. What is the likely focus?|How traders responded to disruption|The closure provides context. Most of the passage is about the response.
Find a construction date among references to a 1902 design, a 1907 opening and a 1920 repair. Is the exact construction date stated?|No|Scan for dates and check the associated verbs. Opening and construction are different events.
Only residents can borrow equipment. Statement — Visitors may borrow equipment. Which answer fits?|False|Only excludes visitors. Without only, the rule might give no information about visitors.
A paragraph lists three failed attempts to clean a river before describing one successful technique. Which focus covers the whole paragraph?|The search for an effective cleaning method|A heading about the final technique alone leaves out the earlier attempts.
Text — The team used recycled glass to insulate roofs. Complete “Roof insulation came from ___” in two words.|recycled glass|Copy the source phrase and check that it works after from.
Rao measured rainfall, while Green investigated evaporation. Who studied water loss into the air?|Green|Water loss into the air paraphrases evaporation.
A writer quotes a critic who calls a scheme wasteful but gives no view of their own. Does the writer oppose the scheme?|Not Given|A quoted opinion belongs to the critic. The writer has not endorsed it.
Text — The trial started in late March at a coastal clinic. Where did it begin? Use two words.|coastal clinic|Where asks for a place. Omitting the article keeps the response within the limit.
#Writing
Bus use rose from 20 to 60 percent while car use fell from 70 to 30 percent. Draft an overview.|Bus travel overtook car travel as the more popular option.|The overview highlights the reversal. Save exact figures for the detail paragraph.
The share rose from 25 to 40 percent. Describe the difference accurately.|The share increased by 15 percentage points.|Subtract the shares for percentage points. Relative growth was 15 divided by 25, or 60 percent.
A parcel arrived damaged. Write a polite opening to the retailer.|I am writing to request a replacement for a lamp that arrived damaged.|State the purpose, item and problem in one sentence.
Should universities require work placements? Write a thesis with a qualification.|I support compulsory placements provided that students receive financial support.|This gives a clear view and a condition that can structure the next paragraph.
Explain one reason to subsidise buses beyond saying they are cheaper.|Lower fares let workers accept jobs farther from home, widening their employment options.|Connect the policy to a change in behaviour and then to a consequence.
Some favour roads, others rail. Outline both views and take a position.|Roads reach isolated homes, but rail moves larger numbers of commuters. I would prioritise rail in dense cities.|The comparison gives each view a reason and limits the judgement to a clear context.
Combine “The rent was high. We stayed because the commute was short.”|Although the rent was high, we stayed because the commute was short.|Although marks contrast. Because gives the actual reason for staying.
Repair “The amount of students have doubled.”|The number of students has doubled.|Students are countable. The subject is the singular noun number.
#Speaking
Answer “What do you do after work?” with a detail that sounds personal.|I usually take the long route home so I can stop at a little bakery near the park.|A specific place makes a simple answer memorable.
Extend “I like cooking” with a reason and an example.|I like cooking because it helps me slow down. On Sundays I make bread from scratch.|A reason and one example give the answer shape without a memorised introduction.
Plan a two-minute talk about a helpful person using four cues.|Neighbour — broken bicycle — patient demonstration — first solo repair.|One cue per idea leaves time to speak naturally from the notes.
Describe a journey that went wrong in three stages.|We set off early, but our train broke down. A local bus got us there just in time.|The account moves from the setting to a problem and a resolution.
Should children have phones? Give a qualified answer.|It depends on their age. A basic phone can help them travel safely, but younger children may need limits on apps.|State the condition first, then explain both sides of it.
Compare city and rural life on one dimension.|In the city I can walk to work, whereas my parents drive half an hour from their village.|Travel time gives both sides a common basis for comparison.
Break this into natural groups — When I first moved abroad I missed my family but weekly calls helped.|When I first moved abroad / I missed my family / but weekly calls helped.|Pause between ideas. Record yourself and listen for breaks in the middle of phrases.
Say “I ordered the blue jacket” to correct the colour, then to correct the item.|I ordered the BLUE jacket. I ordered the blue JACKET.|Stress the information that changes. Keep the other words lighter.
`);

// Topic, Task 2 prompt, planning cue, speaking cue, discussion question.
export const workshops =
  `Education|Some people think schools should spend more time teaching practical skills, while others favour traditional academic subjects. Discuss both views and give your opinion.|Compare a concrete skill such as budgeting with a transferable skill such as interpreting evidence. Explain how much time each deserves.|Describe a skill you learned outside school. Say who helped you, what was difficult and how you use it now.|Which skills are better taught by a person than by a video?
Environment|Some cities charge households for each bag of rubbish they throw away. Do the advantages outweigh the disadvantages?|Weigh reduced waste against illegal dumping. Explain how easy access to recycling might change your judgement.|Describe a place in nature that has changed. Explain when you first saw it, what changed and how you felt.|Who should pay for the protection of natural spaces?
Health|Many adults spend most of the working day sitting down. What problems can this cause and how could employers address them?|Match each issue to a feasible workplace change. Explain how a scheduled walking break would work for someone on a busy shift.|Describe a habit that helped you feel healthier. Explain why you started, how you kept going and what difference it made.|Why do health campaigns sometimes fail to change behaviour?
Technology|More public services are moving online. Is this a positive or negative development?|Contrast time saved by online applications with the barriers faced by people without reliable internet. State your overall judgement.|Describe a device that saves you time. Say when you got it, what you used before and what you would change.|Should public offices always offer face-to-face support?
Cities and travel|Governments should spend more on public transport than on new roads. To what extent do you agree?|Distinguish between a crowded city route and a rural link. Show where the same budget benefits more people.|Describe a journey you often make. Include the route, how long it takes and a memorable moment along the way.|How could a city persuade drivers to leave their cars at home?
Work and money|Some employees prefer a higher salary, while others value flexible hours. Discuss both views and give your opinion.|Compare financial security with control over time. Use one worker’s changing needs to explain your position.|Describe a job you would like to try for a month. Say what it involves, what you would learn and why it appeals to you.|How might shorter working weeks affect employers?
Society|In many towns, people rarely speak to their neighbours. Why might this happen and what could improve the situation?|Link time pressure or a lack of meeting places to a specific solution. Explain who would organise it and why residents would attend.|Describe a person who improved your neighbourhood. Explain what they did, who benefited and how you found out.|Should teenagers be expected to volunteer?
Culture and media|Some museums charge admission, while others are free. Do the benefits of charging visitors outweigh the drawbacks?|Compare conservation funding with unequal access. Consider whether discounted entry would affect the balance.|Describe an exhibition or performance you enjoyed. Say where it took place, who joined you and what surprised you.|How does online access change the purpose of museums?
Science and research|Governments should prioritise research with immediate practical uses. To what extent do you agree?|Separate urgent public needs from discoveries whose value becomes clear later. Explain how you would divide limited funding.|Describe a discovery you read about. Explain how you heard about it, what you understood and why it interested you.|How can a reader judge whether a scientific claim is trustworthy?
Housing|In some places more people live alone than in the past. What are the causes and consequences of this trend?|Separate causes from consequences. Connect later marriage or job mobility to a change in housing demand.|Describe a home you remember well. Say where it was, what a favourite room looked like and what you did there.|What makes a neighbourhood suitable for different generations?
Food and farming|Some people believe that shops should sell mainly locally produced food. To what extent do you agree?|Consider seasonality, prices and how food is produced. Avoid assuming that shorter journeys always mean lower emissions.|Describe a meal that reminds you of home. Explain who prepared it, what it tasted like and when you last ate it.|Why do traditional recipes change over time?
Leisure|Children have less unstructured free time than in the past. Is this a positive or negative development?|Weigh the benefits of organised activities against the value of independent play. State which effect matters more and why.|Describe a pastime you returned to after a break. Say why you stopped, what brought you back and how it feels now.|How does the cost of leisure activities affect participation?`
    .split("\n")
    .map((row) => row.split("|"));

workshops.push(
  ...`Public safety|Some cities lower speed limits near schools. Others prefer physical changes to roads. Discuss both approaches and give your view.|Compare a cheap rule that needs enforcement with a crossing that changes behaviour all day.|Describe a street you find easy to cross. Explain where it is, who uses it and what protects pedestrians.|When should pedestrians have priority over vehicles?
Languages|Is the spread of a shared international language a positive development?|Compare access to study with a risk to smaller languages. Explain whether both can coexist.|Describe an expression you learned in another language. Include its meaning, who taught you and when you use it.|Why do some minority languages survive for centuries?
Childhood|In some places children travel to school independently less often. What explains this and what are the consequences?|Connect perceived risk with one effect on confidence. Distinguish age groups.|Describe a journey you made as a child. Explain who was with you and what felt unfamiliar.|How should parents decide when a child can travel alone?
Ageing|Some argue retirement should occur at a fixed age. Others prefer individual choice. Discuss both views and give your opinion.|Consider physical work and office work separately. Explain how pensions affect real choice.|Describe a person who stayed active after retirement. Say what changed and what impressed you.|How can employers retain experienced workers?
Wildlife|Should conservation budgets focus on endangered species or whole ecosystems? Discuss both views and give your opinion.|Explain how habitat protection affects several species. Test your position against a rare animal needing urgent care.|Describe an animal you saw outside a zoo. Include where you were, how it behaved and what surprised you.|Can wildlife tourism help protect habitats?
Consumer rights|Manufacturers should be required to supply repair parts for ten years. To what extent do you agree?|Compare product life and the cost of storing parts. Consider products with very different prices.|Describe something you managed to repair. Say what went wrong, who helped and how long it took.|Why might companies discourage customers from repairing goods?
Public spaces|More town centres are holding free evening events. Do the advantages outweigh the disadvantages?|Compare local trade with noise for nearby residents. Evaluate limits on closing times.|Describe an evening event in a public place. Say who attended and what you remember most.|Who should decide how public squares are used?
News|Fewer young people read local news. Why is this and what could local publishers do?|Connect a change in habits to a specific publishing decision and explain how to judge success.|Describe a local story you followed. Explain where you heard about it and what happened next.|How can a small newspaper maintain trust?
Water|Should households pay more per litre once their water use exceeds a basic allowance?|Distinguish luxury use from the needs of large families. Give a rule that covers both.|Describe a time water was in short supply. Say what caused it, what you did and what you learned.|How should cities prepare for dry years?
Transport policy|Some countries subsidise rail travel instead of domestic flights. Is this a positive development?|Use one route where rail competes well and one where geography limits the choice.|Describe a train or bus station you remember. Talk about the layout, the people and your experience.|When should travel times matter more than emissions?
Arts funding|Companies increasingly sponsor public art. Do the benefits outweigh the drawbacks?|Weigh funding stability against influence over subject matter. Consider a published agreement.|Describe a work of art in a public building. Explain how it changes the space and who notices it.|How can towns judge whether a public artwork is successful?
Digital access|Some schools lend computers to all pupils. What problems can this solve and what challenges might remain?|Test whether a device alone solves access by examining connectivity, skills and repairs.|Describe a time you helped someone use a digital service. Explain the obstacle and how you overcame it.|What services should remain available offline?`
    .split("\n")
    .map((s) => s.split("|")),
);

export const applications = expandRows(originalApplications, (x, i) => [
  x.task,
  x.model,
  x.feedback,
  ["Listening", "Reading", "Writing", "Speaking"][i],
]);
