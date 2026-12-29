const sets = {
  "Research methods": `Empirical|Based on observation or experiments|The report offers empirical evidence that trees cool crowded streets.
Longitudinal|Following change in the same subjects over time|A longitudinal study followed 200 families for a decade.
Quantitative|Measured or expressed in numbers|The team gathered quantitative data on household spending.
Qualitative|Describing experiences or qualities in detail|Interviews provided qualitative insights into student life.
Randomise|Put into an order or group by chance|Researchers randomise the order of questions to reduce bias.
Benchmark|A standard used for comparison|Last year's figures provide a benchmark for measuring progress.
Validity|How well a measure captures what it is meant to measure|A vague question can undermine the validity of a survey.
Outlier|A value unusually far from the others|The peak in March was an outlier rather than a lasting trend.`,
  "Cities and housing": `Tenancy|An arrangement to rent a property|The tenancy agreement includes the cost of heating.
Municipal|Related to the government of a town or city|The municipal library stays open until nine.
Retrofit|Add new features to an existing structure|The council plans to retrofit older flats with better insulation.
Displacement|Being forced to leave a home or area|Rising rents caused the displacement of long-term tenants.
Sanitation|Systems for dealing with waste and protecting health|Reliable sanitation reduces the spread of disease.
Derelict|In poor condition after a long period of neglect|A derelict factory became a busy arts centre.
Walkable|Easy and pleasant to travel through on foot|Wide pavements make the district more walkable.
Mixed-use|Combining different functions in one development|A mixed-use building can contain shops and flats.`,
  "Climate and energy": `Decarbonise|Reduce carbon emissions from an activity|Electric trains can help decarbonise transport.
Sequestration|Capturing and storing a substance|Healthy forests contribute to carbon sequestration.
Depletion|A gradual reduction in available supplies|Overfishing has caused the depletion of local stocks.
Runoff|Water that flows over land rather than soaking in|Heavy rain increased runoff from the fields.
Biodegradable|Able to break down naturally through living organisms|The cafe switched to biodegradable packaging.
Geothermal|Using heat from beneath the ground|The town relies on geothermal energy for heating.
Arable|Suitable for growing crops|The flood destroyed a large area of arable land.
Bottleneck|A point that slows down a whole system|Limited storage is a bottleneck for solar power.`,
  "Work and education": `Attrition|A gradual fall in numbers as people leave|Flexible hours may reduce staff attrition.
Vocational|Designed to prepare someone for a particular job|Vocational courses combine classroom study with practical training.
Accreditation|Official recognition that a standard has been met|The college gained accreditation for its nursing course.
Remuneration|Payment for work|The advert gives details of duties and remuneration.
Autonomy|Freedom to make your own decisions|The new timetable gives teachers greater autonomy.
Retrain|Learn the skills needed for a different job|Some workers chose to retrain as technicians.
Transferable|Useful in more than one setting|Public speaking is a transferable skill.
Numeracy|The ability to work with numbers|Budgeting exercises help learners develop numeracy.`,
  "Evaluating claims": `Plausible|Seemingly reasonable or likely|One plausible explanation is the falling cost of travel.
Compelling|Convincing enough to deserve serious attention|The report presents a compelling case for reform.
Ambiguous|Open to more than one interpretation|An ambiguous question produced inconsistent answers.
Tentative|Provisional and open to change|The authors reached a tentative conclusion.
Robust|Able to withstand careful testing or changing conditions|The finding remained robust across different age groups.
Overstate|Describe something as greater than it is|It is easy to overstate the benefits of a single policy.
Substantiate|Support a statement with evidence|More data are needed to substantiate this claim.
Discrepancy|A difference between things expected to agree|There was a discrepancy between the two estimates.`,
  "Speaking naturally": `Come in handy|Be useful when needed|My cycling gloves come in handy on cold mornings.
Settle in|Become comfortable in a new place|It took me a few weeks to settle in at university.
Cut back on|Reduce the amount of something|I decided to cut back on sugary drinks.
Catch up on|Do something missed earlier|On Sundays I catch up on my reading.
Wind down|Relax after a busy period|I wind down by listening to music after work.
Rely on|Depend on someone or something|I rely on my neighbours when I travel.
Work out|Find a solution or understand something|It took us an hour to work out the new timetable.
Stick to|Follow a plan consistently|I find it easier to stick to a routine with a friend.`,
};
export const wordsets = Object.entries(sets).flatMap(([topic, text]) =>
  text.split("\n").map((row) => [...row.split("|"), topic]),
);
