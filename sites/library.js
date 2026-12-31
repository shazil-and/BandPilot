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
export const newWords = rows(`
#Education
Curriculum|Subjects and activities taught on a course|The curriculum includes a term of work experience.
Tuition|Teaching, especially for an individual or small group|The college provides extra tuition in maths.
Literacy|The ability to read and write|The library runs adult literacy classes.
Assessment|A way to measure learning or performance|Continuous assessment can reward steady effort.
Apprenticeship|A job that includes training in a trade|An apprenticeship gave Jo practical skills in plumbing.
Attainment|The level of success someone has reached|The study compared educational attainment across regions.
Compulsory|Required by a rule or law|School attendance is compulsory until age sixteen in some countries.
Scholarship|Money awarded to support a student’s studies|A scholarship covered most of my course fees.
Retention|The ability to keep something over time|Frequent short quizzes improve memory retention.
Feedback|Information about how to improve performance|Specific feedback helped me rewrite my introduction.
#Environment
Biodiversity|The variety of living things in a place|Wetlands support a remarkable level of biodiversity.
Habitat|The natural home of a plant or animal|Clearing forests destroys wildlife habitat.
Emissions|Gases or particles released into the air|The new buses cut carbon emissions.
Conservation|Protection of nature or resources|Local farmers support soil conservation.
Renewable|Replaced naturally as it is used|Wind is a renewable source of energy.
Landfill|A site where waste is buried|Food scraps often end up in landfill.
Drought|A long period with very little rain|The drought forced farmers to sell their cattle.
Erosion|The gradual loss of soil or rock|Grass roots slow soil erosion.
Contamination|The presence of harmful substances|Water contamination forced the beach to close.
Resilient|Able to recover after difficulty|Mixed forests can be more resilient to disease.
#Health
Sedentary|Involving a lot of sitting|A sedentary job leaves little time for movement.
Preventive|Intended to stop a problem before it occurs|Preventive care includes routine health checks.
Chronic|Lasting a long time, often describing illness|Chronic pain can disturb sleep.
Nutrition|The process of getting nourishment from food|Good nutrition supports healthy growth.
Immunity|Protection against a particular disease|Immunity to some illnesses fades over time.
Diagnosis|Identification of a health condition|An early diagnosis can improve the chance of recovery.
Recovery|A return to a healthy state|Her recovery took several months.
Strain|Pressure that makes something difficult to manage|Staff shortages put a strain on hospitals.
Wellbeing|The state of feeling healthy and content|Green spaces can improve mental wellbeing.
Screening|Testing people for early signs of illness|The clinic offers free vision screening.
#Technology
Automation|Using machines to carry out tasks with little human input|Automation has changed factory work.
Innovation|A new idea or method put into use|The grant encourages innovation in farming.
Privacy|Control over personal information or space|Clear rules protect online privacy.
Obsolete|No longer used because something newer exists|Digital cameras made some older models obsolete.
Bandwidth|The amount of data a connection can carry at once|Video calls require more bandwidth than text messages.
Algorithm|A sequence of steps used to solve a problem|The app uses an algorithm to suggest routes.
Reliable|Consistently working as expected|Remote classes require a reliable connection.
Adoption|The process of starting to use something|Lower prices encouraged the adoption of solar panels.
Device|A tool made for a specific purpose|The device records changes in temperature.
Remote|Done from a distance|Remote consultations save patients long journeys.
#Cities and travel
Congestion|Crowding that slows movement|A new tram line reduced traffic congestion.
Infrastructure|Basic systems such as roads and water pipes|Rapid growth put pressure on urban infrastructure.
Commute|A regular journey to work or study|My morning commute takes forty minutes.
Pedestrian|A person travelling on foot|The driver stopped to let a pedestrian cross.
Suburb|A residential area outside a city centre|We moved to a quiet suburb near the river.
Affordable|Within a person’s financial reach|The council promised more affordable housing.
Density|The amount or number in a given area|Population density is highest around the station.
Redevelopment|Rebuilding an area for a new or improved use|The redevelopment of the docks created new jobs.
Fare|The price of a journey on public transport|The return fare includes a ferry crossing.
Proximity|Nearness in distance or time|We chose the flat for its proximity to campus.
#Work and money
Productivity|Output compared with time or resources used|Better tools increased productivity on the farm.
Revenue|Money received from sales or other sources before costs|Ticket revenue fell during winter.
Expenditure|Money spent for a particular purpose|Public expenditure on transport doubled.
Inflation|A general rise in prices over time|High inflation reduced the value of our savings.
Subsidy|Financial support that lowers the cost of something|The subsidy made childcare cheaper.
Workforce|All the people working for a company or in a region|A third of the workforce works part time.
Vacancy|A job that is available|The shop advertised a vacancy for a cashier.
Prospects|Chances of future success|The placement improved my career prospects.
Entrepreneur|Someone who starts and runs a business|A local entrepreneur opened a repair workshop.
Wages|Pay earned for work, often calculated hourly|Rising rents have outpaced wages.
#Society
Inequality|An unfair difference in resources or opportunities|The report examines income inequality.
Inclusion|Making sure everyone can take part|Step-free access promotes social inclusion.
Migration|Movement to a different area to live|Seasonal migration increases demand for housing.
Demographic|Relating to the characteristics of a population|The census revealed a demographic shift.
Cohesion|The degree to which people or parts hold together|Shared activities can strengthen community cohesion.
Volunteer|Someone who freely gives time to help|A volunteer reads to children every Friday.
Welfare|Health, comfort and safety|The charity works to improve animal welfare.
Discrimination|Unfair treatment based on a personal characteristic|The law protects workers against age discrimination.
Isolation|Separation from contact with others|Community centres can reduce social isolation.
Household|People who live together in one home|Each household received a recycling bin.
#Culture and media
Heritage|Traditions and places passed down from the past|Historic buildings form part of our cultural heritage.
Preserve|To protect something so it lasts|Recordings help preserve local dialects.
Custom|A traditional way of doing something|Sharing a meal is a local custom.
Audience|The people who watch, read or listen|The programme attracted a younger audience.
Coverage|Reporting of an event or issue|The election received extensive news coverage.
Bias|A preference that affects fair judgement|The survey design may introduce bias.
Credible|Believable and trustworthy|The article cites several credible sources.
Censorship|Official control over what may be published|Writers objected to censorship of the press.
Exhibition|A public display of objects or art|The museum opened an exhibition of local photography.
Identity|Qualities that make a person or group distinct|Language shapes our sense of identity.
#Science and research
Hypothesis|A proposed explanation that can be tested|The researchers tested their hypothesis in a second trial.
Evidence|Facts that support or challenge an idea|There is little evidence for this claim.
Variable|A factor that can take different values|Temperature was the only variable we changed.
Sample|A smaller group selected for study|The sample included students from six colleges.
Correlation|A relationship between changes in two measures|The study found a correlation between sleep and concentration.
Causation|A relationship in which one thing produces another|A statistical link alone cannot establish causation.
Replicate|To repeat a study to check the findings|Another team tried to replicate the results.
Interpret|To explain the meaning of something|Readers may interpret the graph differently.
Preliminary|Coming before a final decision or result|The preliminary results look promising.
Accurate|Correct and free from mistakes|A larger survey may give a more accurate estimate.
#Academic Task 1
Proportion|A part of a whole, often expressed as a percentage|The proportion of renters rose to 40 percent.
Peak|The highest point|Sales reached a peak in June.
Plateau|A period when a figure stops changing after a rise|Enrolment reached a plateau at 500 students.
Decline|A decrease in size, number or importance|The graph shows a gradual decline in demand.
Surge|A sudden large increase|There was a surge in online orders in April.
Steady|Changing at a consistent rate or staying constant|Output grew at a steady rate.
Marginal|Very small in scale|There was a marginal fall in costs.
Approximately|Close to a number but not exact|Approximately half of all trips were made by bus.
Respectively|In the same order as the things just listed|Tea and coffee cost two and three pounds respectively.
Overtake|To move ahead of another value or competitor|Rail use is forecast to overtake car use by 2040.
#Essay writing
Advocate|To publicly support an idea|Some teachers advocate shorter school days.
Justify|To give a good reason for a decision|The benefits may justify the initial expense.
Counterargument|A reason for opposing a claim|One counterargument is that fares fund essential repairs.
Implication|A possible effect or meaning|One implication of longer shifts is greater fatigue.
Feasible|Possible to do in practice|A weekly service is feasible with current staffing.
Drawback|A disadvantage|The main drawback is the cost of maintenance.
Beneficial|Having a helpful effect|Exercise is beneficial to mental health.
Nevertheless|Despite what has just been stated|The route is longer. Nevertheless, it is safer.
Consequently|As a result|Fuel costs rose. Consequently, fares increased.
Whereas|Used to contrast two facts|I work from home, whereas my sister travels daily.
#Speaking and letters
Memorable|Worth remembering|My most memorable trip was a train ride through the hills.
Convenient|Suitable and easy to use|Is Friday convenient for you?
Appreciate|To be grateful for something|I would appreciate a prompt reply.
Enquire|To ask for information|I am writing to enquire about accommodation.
Refund|Money returned after a purchase|I would like a full refund for the damaged item.
Apologise|To say sorry for something|I apologise for the delay in replying.
Recommend|To suggest a suitable option|I recommend visiting the market early.
Unwind|To relax after work or stress|I unwind by listening to music.
Rewarding|Giving a sense of satisfaction|Teaching beginners can be very rewarding.
Occasionally|Sometimes, but not often|I occasionally cycle to work.
`);
export const moreGrammar = rows(`
#Agreement
The number of|The number of applications ___ risen.|has|have|The subject is the singular noun number. Applications belongs to the phrase that describes it.
A number of|A number of students ___ part-time jobs.|have|has|A number of means several. The verb agrees with students.
Each of|Each of the candidates ___ a separate room.|needs|need|Each focuses on one person at a time and takes a singular verb.
Uncountable subjects|The equipment in these rooms ___ expensive.|is|are|Equipment is uncountable, even when it refers to many devices.
Neither of|Neither of these figures ___ exact.|is|be|Neither takes a finite verb here. In formal writing, use the singular is.
Activities as subjects|Working flexible hours ___ me study.|helps|help|The whole activity is one subject. Use a singular verb after a gerund phrase.
#Articles and quantity
Silent consonants|The project lasted ___ hour.|an|a|Hour starts with a vowel sound because the h is silent.
Vowel letters and sounds|She attends ___ university in Bristol.|a|an|University begins with the consonant sound in yes. Choose a by sound.
Information and advice|We need ___ information about the course.|more|many|Information is uncountable. Use more or much, or count pieces of information.
Comparing counts|There were ___ cars on the road this year than last year.|fewer|fewest|Use fewer for a comparison between two counts. Fewest identifies the smallest count in a group.
Comparing quantities|The new device consumes ___ electricity than the old one.|less|fewer|Electricity is a quantity here. Fewer goes with countable plural nouns.
Second mentions|I borrowed a book. ___ book had a red cover.|The|A|The second sentence identifies the same specific book, so use the definite article.
#Tenses
Finished past events|In 2005, the city ___ a new bridge.|opened|has opened|A finished time such as in 2005 calls for the past simple.
Continuing activities|She ___ here since 2019 and still works here.|has worked|worked|Use the present perfect for a period that continues to the present.
Past perfect|By the time we arrived, the train ___.|had left|has left|The departure happened before our arrival. Past perfect marks the earlier event.
Past continuous|At this time yesterday I ___ for my exam.|was revising|am revising|Past continuous describes an activity in progress at a past moment.
Future perfect|By next June, I will ___ the course.|have completed|completed|The future perfect uses will have plus the past participle.
Past habits|When I was a child, I used to ___ to school.|walk|walking|Used to describes a past habit and takes the base form of the verb.
#Comparisons
Twice as much|Rent is twice as high ___ it was in 2010.|as|than|Use as plus an adjective plus as to compare two levels.
Less or least|This method is much ___ expensive than the alternative.|less|least|Less compares two things. Least describes the smallest amount in a group.
Superlatives|Of the three routes, this one is the ___.|shortest|shorter|Use a superlative to identify one extreme in a group of three.
Linked changes|The more we practise, the ___ we become.|more confident|most confident|Two linked changes use the comparative twice.
Avoiding repetition|The cost of rail travel was higher than ___ of bus travel.|that|those|That replaces the singular noun cost. Compare one cost with another.
Modifying comparisons|The northern region had a ___ higher rainfall total.|slightly|slight|Use an adverb to modify the comparative adjective higher.
#Clauses
Relative adverbs|The town ___ I grew up has changed.|where|which|Where means in which and supplies the location missing from the clause.
Showing possession|Applicants ___ forms are incomplete must apply again.|whose|who|Whose shows that the forms belong to the applicants.
Extra information|The museum, ___ opened in May, is free.|which|that|Use which for extra information about a thing between commas.
Although with a clause|___ the fare was high, the train was crowded.|Although|Despite|Although introduces a clause containing a subject and a verb.
Despite with a noun|___ the rain, the event continued.|Despite|Although|Despite is followed by a noun phrase. Although would need a clause.
Giving a reason|The bus was late ___ a road closure.|because of|because|Because of takes a noun phrase. Because takes a clause.
#Conditionals and modals
Possible outcomes|If fares rise next year, more people ___ cycle.|will|would have|A possible future event takes if plus present simple and will plus a base verb.
Unreal past events|If I had known, I ___ earlier.|would have left|will leave|An unreal past condition takes would have plus a past participle.
Hypothetical advice|If I were you, I ___ the timetable.|would check|will have checked|If I were you introduces hypothetical advice. Would gives the suggested action.
Should and a verb|Governments should ___ public transport.|improve|to improve|A modal such as should takes the bare infinitive.
Possibility with may|The change may ___ costs in the future.|reduce|reduces|A modal is followed by the base form, even with a singular subject.
Prohibition|Visitors must not ___ photographs here.|take|taking|Use must not plus the base verb for a prohibition.
#Passive and process
Describing a process|First, the beans are ___ in water.|soaked|soaking by workers|A passive process step uses be plus the past participle. The beans receive the action.
Naming the agent|The bridge was designed ___ a local engineer.|by|from|By introduces the person who performed a passive action.
Ongoing changes|New stations are currently ___ built.|being|been|For an ongoing passive action use are being plus a past participle.
Completed passive actions|The forms have already been ___.|submitted|submit|The present perfect passive ends with a past participle.
Passive modals|The material must ___ before use.|be tested|tested|A passive modal needs a form of be before the past participle.
After and a gerund|After ___ washed, the fruit is packed.|being|been|After can take a gerund. Being washed is its passive form.
#Verb patterns
Enjoy doing|Many students enjoy ___ abroad.|studying|to study|Enjoy takes a verb ending in ing.
Agree to do|The council agreed ___ the proposal.|to review|reviewing|Agree takes a to-infinitive when another verb follows directly.
Enable someone to do|The course enables students ___ confidence.|to build|building|Use enable plus a person plus a to-infinitive.
Formal letter closings|I look forward to ___ from you.|hearing|hear|To is a preposition in look forward to, so use a noun or an ing form.
Making suggestions|The tutor suggested ___ a short outline.|writing|to write|Suggest can take an ing form or a clause beginning with that.
Let someone do|My parents let me ___ my own subjects.|choose|to choose|Let takes an object followed by a bare infinitive.
#Charts and prepositions
Size of a change|The figure went from 20 to 35, rising ___ 15 units.|by|to|By gives the size of a change. To would introduce the final value of 35.
Peak values|The unemployment rate peaked ___ 8 percent.|at|on|Peak at introduces the highest value reached.
What decreased?|There was a drop ___ demand in June.|in|at|A drop in names the measure that fell. A drop of would give its size.
Spending categories|The table compares spending ___ food and transport.|on|at|The noun spending takes on before the item purchased.
Time ranges|The survey ran ___ April and July.|between|from|Pair between with and. Pair from with to.
Shares of a total|Coal accounted ___ a quarter of output.|for|of|Account for means make up a share of a total.
#Sentence structure
Indirect questions|She asked me where the library ___.|was|was it|An indirect question uses statement order. The library is already the subject.
Embedded questions|The report explains why prices ___.|rose|did they rise|In an embedded question, put the subject before the verb and avoid question inversion.
Parallel verbs|Cycling saves money and ___ pollution.|reduces|reducing|The same subject takes two parallel present simple verbs.
Parallel infinitives|The scheme aims to reduce waste and ___ energy.|save|saving|The first to applies to both verbs. Keep the two base forms parallel.
Inversion with not only|Not only ___ costs fall, but quality also improved.|did|do|Initial not only triggers inversion. Use did to match the past tense of improved.
Sequencing with hardly|Hardly had the lecture begun ___ the alarm rang.|when|than|Pair hardly with when. No sooner would take than.
`);
newWords.push(
  ...rows(`
#Public policy
Regulate|To control an activity through rules|Local authorities regulate street trading.
Enforce|To make people obey a rule|It is expensive to enforce parking restrictions.
Compliance|The act of following a rule|Independent checks improved compliance with safety standards.
Legislation|Laws considered together|The new legislation protects seasonal workers.
Consultation|A process of asking people for views|Public consultation led to a simpler design.
Accountability|A duty to explain decisions and accept responsibility|Publishing contracts increases accountability.
Transparency|Openness about how decisions are made|Residents asked for greater transparency in planning.
Exemption|Permission to be free from a requirement|Carers can apply for an exemption from the fee.
Entitled|Having a right to something|All pupils are entitled to a free lunch.
Eligible|Meeting the conditions for something|Only local residents are eligible for the grant.
#Learning and memory
Retrieve|To bring information back to mind|Short quizzes help learners retrieve new words.
Consolidate|To make knowledge or progress more secure|A second example can consolidate learning.
Distraction|Something that takes attention away|I find background music a distraction when I read.
Fluency|The ability to communicate smoothly|Regular conversations helped my fluency.
Proficiency|A high level of skill|The course requires proficiency in written English.
Comprehension|Understanding of what is read or heard|Reading aloud can hide problems with comprehension.
Peer|A person of similar age or status|Peer feedback helped me spot gaps in my argument.
Mentor|An experienced person who offers guidance|A mentor helped me plan my first term.
Independent|Able to work without constant help|Projects encourage independent thinking.
Reinforce|To strengthen a behaviour or idea|Detailed praise can reinforce good habits.
#Energy and climate
Insulation|Material that slows heat transfer|Roof insulation reduces winter heating costs.
Grid|A network supplying electricity|The island connected solar panels to its grid.
Capacity|The greatest amount a system can handle|The battery operates at half capacity.
Intermittent|Stopping and starting at intervals|Wind power can be intermittent.
Fossil fuel|Coal, oil or gas formed from ancient organisms|Coal is a fossil fuel used in power generation.
Offset|To balance the effect of something|Lower bills may offset the installation cost.
Vulnerable|At greater risk of harm|Coastal villages are vulnerable to flooding.
Adaptation|A change that helps people cope with new conditions|Flood-resistant housing is one form of climate adaptation.
Transition|A gradual move from one state to another|Workers need support during the transition to cleaner energy.
Consumption|The amount of a resource used|Smart meters show electricity consumption by the hour.
#Food systems
Yield|Amount produced by a crop|The wheat yield rose after heavy spring rain.
Irrigation|Supplying water to crops|Drip irrigation reduces water loss.
Fertile|Able to support strong plant growth|The valley has fertile soil.
Perishable|Likely to spoil quickly|Perishable goods need cool storage.
Livestock|Animals raised on farms|Farmers moved their livestock to higher ground.
Surplus|An amount beyond what is needed|The shop donates surplus bread.
Harvest|The gathering of a crop|Storms delayed the rice harvest.
Seasonal|Available or typical at a particular time of year|Seasonal fruit is often cheaper.
Pesticide|A substance used to control harmful organisms|Farmers cut pesticide use by rotating crops.
Traceable|Possible to follow back to its source|Every batch of milk is traceable to a farm.
#Transport and planning
Interchange|A place where passengers change services|A new interchange links buses and trains.
Detour|A longer route taken to avoid a problem|The detour added ten minutes to my journey.
Bypass|A road taking traffic around a place|The bypass diverted lorries away from homes.
Timetable|A list of scheduled times|The winter timetable includes fewer evening trains.
Frequent|Happening often|Frequent buses make car ownership less attractive.
Pedestrianise|To restrict a street to people on foot|The city plans to pedestrianise the market square.
Pavement|A path beside a road for people walking|The pavement is too narrow for two wheelchairs.
Zoning|Rules governing how land may be used|Zoning limits construction near the river.
Amenities|Useful local facilities|The estate has few amenities for young families.
Sprawling|Spread over a wide area without a compact centre|A sprawling city can be expensive to serve by rail.
#Workplace English
Induction|Training given when someone joins an organisation|My induction included a safety tour.
Roster|A list showing who works when|Check the roster before exchanging shifts.
Overtime|Time worked beyond normal hours|Staff worked overtime to clear the backlog.
Probation|A trial period in a new job|We review performance at the end of probation.
Reimburse|To pay back money spent on behalf of someone|The company will reimburse travel costs.
Allowance|An amount provided for a specific purpose|The daily allowance covers lunch.
Appraisal|A formal review of performance|We agreed on two goals at my appraisal.
Delegate|To give another person responsibility for a task|A manager must learn to delegate routine work.
Redundant|No longer needed in a particular role|Several posts became redundant after the merger.
Resign|To leave a job by choice|She decided to resign and retrain.
#Tourism and culture
Itinerary|A planned sequence of travel stops|Our itinerary allows a morning at the museum.
Destination|The place someone is travelling to|The village became a popular weekend destination.
Hospitality|The welcome given to guests|I still remember my host family’s hospitality.
Overcrowding|The presence of too many people in one space|Timed entry reduces overcrowding.
Authentic|Genuine or true to its origins|The archive contains authentic letters.
Restoration|Repair aimed at returning something to its earlier state|The restoration exposed original stonework.
Artefact|An object made by people, often in the past|Each artefact has a label describing its use.
Tradition|A practice passed between generations|Making lanterns is a family tradition.
Dialect|A regional or social variety of a language|My grandparents speak a local dialect.
Exchange|A two-way sharing of ideas or experiences|Travel can encourage cultural exchange.
#Money and trade
Purchasing power|What an amount of money can buy|Rising rents reduce household purchasing power.
Disposable income|Money left after direct taxes|Families spent less of their disposable income on travel.
Debt|Money owed to another party|The loan left graduates in debt.
Instalment|One payment in a series|The final instalment is due in May.
Interest rate|Percentage charged on borrowing or paid on savings|A lower interest rate made the loan cheaper.
Deficit|The amount by which spending exceeds income|The city reduced its budget deficit.
Tariff|A tax on imported or exported goods|The tariff raised the price of imported steel.
Exchange rate|Value of one currency in another|A favourable exchange rate made the trip cheaper.
Demand|Willingness and ability to buy a product|Demand for rented homes rose in September.
Supply chain|The steps linking production with the final customer|A port closure disrupted the supply chain.
#Reading arguments
Assumption|An idea accepted without proof|The plan rests on the assumption that rents will fall.
Inference|A conclusion drawn from clues|That inference goes beyond the available evidence.
Contradict|To state the opposite of another claim|The latest figures contradict the original forecast.
Qualify|To limit the strength or scope of a claim|The authors qualify their conclusion by noting the small sample.
Underlying|Less obvious but fundamental|The underlying cause was poor maintenance.
Explicit|Stated directly and clearly|The contract gives explicit instructions for cancellation.
Implicit|Suggested without being stated directly|The warning was implicit in her choice of words.
Distinguish|To recognise a difference|Readers must distinguish fact from opinion.
Exception|A case outside a general rule|Night buses are an exception to the fare increase.
Consensus|General agreement|There is little consensus on how to fund the project.
#Academic reports
Account for|To form a particular share of a whole|Bus trips account for half of all journeys.
Narrow|To become less wide|The income gap began to narrow after 2015.
Widen|To become greater in extent|The difference may widen over time.
Double|To increase to twice the initial amount|The population could double by 2050.
Halve|To reduce to half|The scheme aims to halve food waste.
Recover|To return towards an earlier level|Sales began to recover in July.
Exceed|To be greater than|Costs now exceed the original estimate.
Remain unchanged|To stay at the same level|Fares will remain unchanged until May.
Constitute|To form part or all of something|Adults constitute a third of the sample.
Projection|An estimate of a future value|The projection assumes stable birth rates.
#Processes and maps
Extract|To remove a substance from its source|Machines extract oil from crushed seeds.
Crush|To break into smaller pieces by pressure|Rollers crush the empty cans.
Filter|To remove particles from a liquid or gas|The next step is to filter the water.
Evaporate|To change from liquid into vapour|Sunlight causes the water to evaporate.
Condense|To change from vapour into liquid|Cold pipes allow steam to condense.
Adjacent|Directly next to something|The new clinic is adjacent to the school.
Opposite|Facing something across a space|The station is opposite the theatre.
Demolish|To knock a structure down|The proposal is to demolish the warehouse.
Convert|To change the form or use of something|The council will convert the factory into flats.
Relocate|To move to a different place|The plan would relocate the entrance to the east.
#Natural conversation
Get around|To travel from place to place|I usually get around by bicycle.
Look up to|To respect and admire someone|I look up to my older sister.
Pick up|To learn something informally|I managed to pick up a few phrases abroad.
Keep in touch|To stay in contact|We keep in touch through weekly calls.
Make up for|To compensate for something missing|A great view can make up for a small room.
Set aside|To reserve time or money|I set aside half an hour to read.
Put off|To delay doing something|I try not to put off difficult tasks.
Take up|To begin a regular activity|I decided to take up swimming.
Run into|To meet unexpectedly|I sometimes run into old friends at the market.
Grow on|To become more pleasant with familiarity|The new neighbourhood began to grow on me.
`),
);
moreGrammar.push(
  ...rows(`
#Task 1 data
Percentage points|The rate rose from 30% to 35%, a gain of five ___.|percentage points|percentages|Subtract the percentages for a point difference. The relative increase is about 17%.
Plural quantities|Two thirds of the students ___ by bus.|travel|travels|The fraction describes plural students, so choose a plural verb.
Mass quantities|A third of the water ___ lost through leaks.|was|were|Water is a mass noun. Its fraction takes singular agreement.
Comparison structure|Rail carried twice ___ passengers as air travel.|as many|more|Twice as many introduces a ratio with a countable noun.
Comparing like with like|The wage in A was higher than ___ in B.|that|those|That refers back to the singular wage. Those would stand for plural wages.
Describing a trend|Sales increased ___ between April and June.|sharply|sharp|An adverb modifies the verb increased. Use an adjective before a noun such as increase.
Describing a change|There was a ___ increase in rent.|gradual|gradually|The gap describes the noun increase, so use an adjective.
Forecasting|The population is projected ___ by 2040.|to double|doubling|The passive reporting phrase is projected takes a to-infinitive.
#Processes and maps
Present passive|After collection the bottles ___ by colour.|are sorted|are sorting|Bottles receive the action. Use be plus the past participle.
Sequence|Before ___ the mixture, workers check its temperature.|pouring|pour|A verb after the preposition before takes the ing form when no subject follows.
Reduced clause|Once ___, the clay is ready for firing.|dried|drying it|Once dried means once the clay has been dried. The clay receives the action.
Purpose|The liquid passes through a mesh ___ remove solids.|to|for|Use to plus a base verb to state purpose. For would require a noun or ing form.
Completed change|Since 2010, a bridge ___ the old ferry.|has replaced|replaces|Since links a past starting point to now. The present perfect records a completed change.
Map positions|The entrance is adjacent ___ the car park.|to|with|Adjacent takes to when naming the neighbouring feature.
Change of use|The warehouse was converted ___ a library.|into|onto|Convert into describes a new form or use. Onto indicates movement to a surface.
Future plan|A footpath will ___ along the river.|be built|built|After will, start with a bare infinitive. The passive infinitive is be built.
#Careful claims
Modality|A shorter week may ___ staff turnover.|reduce|reduces|A modal verb takes the base form regardless of the subject.
Probability|Households are likely ___ less energy in spring.|to use|using|Likely follows be and is followed here by a to-infinitive.
Evidence|The evidence ___ that change takes time.|suggests|suggest|Evidence is uncountable and normally takes a singular verb.
Tendency|Prices tend ___ during school holidays.|to rise|rising|Tend takes a to-infinitive to describe a general pattern.
Concession|___ its high cost, the service remains popular.|Despite|Although|Despite takes a noun phrase. Although needs a clause with a subject and verb here.
Condition|The plan will fail ___ funding improves.|unless|unless if|Unless already means if not. Adding if duplicates the condition.
Degree|The second trial was ___ more reliable.|slightly|slight|An adverb qualifies the comparative phrase more reliable.
Research language|No causal link has yet been ___.|established|establish|Has been is a present perfect passive construction and needs the past participle.
#Letters and requests
Indirect requests|Could you tell me when the course ___?|starts|does start it|The embedded question uses statement word order with the course as its subject.
Polite requests|Would you mind ___ the missing receipt?|sending|to send|Mind takes a gerund when requesting an action.
Formal apologies|I apologise ___ arriving late.|for|about to|Apologise for introduces the action that caused the problem.
Complaint|I am writing to complain ___ the delay.|about|against to|Complain about is followed by the problem. Complain to introduces the recipient.
Polite conditionals|I would be grateful if you ___ confirm the date.|could|can to|Could pairs naturally with would and takes a bare infinitive.
Obligation|Guests are required ___ identification.|to show|showing|Be required to do something expresses a formal rule.
Friendly invitations|Why don’t we ___ at the station?|meet|to meet|After the auxiliary do, the main verb stays in its base form.
Arrangements|I have arranged ___ a taxi to collect you.|for|of|Arrange for someone or something to do something introduces the agent of the action.
#Speaking accuracy
Past habits|When I was little, I used ___ beside the lake.|to live|living|Used to plus a base verb expresses a former habit or state.
Familiarity|Now I am used to ___ early.|getting up|get up|Be used to means be accustomed to. Here to is a preposition.
Personal experience|It is the first time I ___ abroad.|have travelled|travelled yesterday|A first experience viewed from now takes the present perfect.
Narrative order|By the time I arrived, the match ___ already ended.|had|has|The ending was earlier than another past event. Mark it with the past perfect.
Interrupted actions|I was walking home when it ___ to snow.|began|has begun|A completed past event interrupts the ongoing background activity.
Preferences|I would rather ___ the train.|take|to take|Would rather takes the base form when the subject stays the same.
Hypothetical choice|If I had more space, I ___ a piano.|would buy|will bought|An imagined present situation uses a past form in the condition and would plus the base verb in the result.
Regret|I wish I ___ more photos on that trip last year.|had taken|take|Past perfect after wish expresses regret about a completed event.
#Complex sentences
Subject relative|People ___ live nearby can walk to work.|who|which|Use who for people when the relative pronoun is the subject.
Possession|Students ___ fees are covered may still need housing.|whose|who’s|Whose indicates possession. Who’s contracts who is or who has.
Non-defining clause|The theatre, ___ opened in 1932, has closed.|which|that|A non-defining clause adds information between commas. Use which for an object.
Place clause|This is the hall ___ we rehearsed.|where|which we|Where means in which and is followed here by a complete clause.
Result clause|The fare was so high ___ many people walked.|that|as that|Use so plus an adjective followed by that to introduce a consequence.
Parallel nouns|The scheme improves access, safety and ___.|reliability|reliably|The list begins with two nouns. Keep the third item in the same form.
Inversion|Only then ___ the scale of the problem.|did we realise|we did realise|Putting only then first triggers auxiliary-subject inversion in formal English.
Past counterfactual|Had we known the road was closed, we ___ a different route.|would have taken|would take yesterday|Had we known means if we had known. The unreal past result takes would have plus a participle.
`),
);
