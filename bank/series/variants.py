"""Set a different listening target each time a short evidence clip recurs."""
from pathlib import Path
import json,re
folder=Path(__file__).parent
park="""trees estates nursery|What type of business supplied the estates?
reservoir town boating|Which activity began after fishing was permitted?
pasture army cattle|Which animals were once kept here?
railway bricks clay|What did workers remove from the ground?
school decades stables|Which buildings were used by a sports club?
grant residents pay|What did local people agree to work without?
boundary winter court|Where was the dispute finally resolved?
council family grant|Which source of funding arrived a year late?
rent land landowner|Who accepted a reduction in the annual payment?
staff equipment engineers|Who assessed the safety of the bridge?
materials roof rain|What is collected for use in the toilets?
walls panel moved|Once dismantled, what can be done to the structure?
lights winter mirrors|What is used to distribute natural light?
architect plans students|Who built the facility?
heating brick school|What type of building provided construction materials?
trees path main|What has burst underground?
bridge children cycle|Which type of race is being held today?
survey weather supports|Which parts of the walkway are damaged?
water surface birds|What creatures have occupied the area?
surface evening crew|A film ___ has been given sole access.
stile railway sand|What makes the red route difficult to walk on?
grass drive steps|What obstacle comes at the end of yellow?
shortest field gates|What barriers are found on the shortest route?
bank orange gravel|Which surface material is particularly deep?
steps longer blue|Which route has a steep gradient?
terrace reading dining|The former reading room is now used for ___.
loaf hours village|Where are the bakery products made?
prices online picnic|What can now be ordered in advance?
service hours sunset|What marks the new closing time?
meals drinks cup|What must customers bring for a discount?
book clothes muddy|What can working conditions be like in dry weather?
list desk ticket|What identifies a participant’s group?
equipment hall film|What must everyone watch before starting?
boots gloves sheet|Where must visitors write their names?
bags lockers meeting|After storing their belongings, visitors go to the ___ point.
equipment speaker barn|Which building is unavailable because it is used for storage?
lawn forecast barn|Which location was chosen because of the weather?
tickets hall gate|Where do visitors hand over tickets?
garden gallery painted|What is being done to the lecture theatre?
studio sign microphones|What equipment in the hall has been fixed?
office visitors weekends|When are extra guides required?
articles pictures newsletter|Which publication needs photographs?
walks benches fences|What needs repairing in addition to seats?
people events trees|What will the money raised pay for?
gardeners guides membership|Which records need updating?
reviews card exit|Which part of the building is the collection box near?
website note reception|Where is the person collecting ideas based?
letter recorded phone|What kind of dedicated line can visitors use?
box address ticket|Where is the new contact information printed?
form website committee|Who receives online submissions directly?"""
project="""studies conclusions opposite|How did the students describe the relationship between the findings?
historical comparison twenty|How many years ago was the earlier investigation?
article interesting visit|What event sparked the students’ curiosity?
evidence plans council|Which body requested the research?
topics specialist equipment|What did the students lack for alternative projects?
responses omission thirty|Below what age were participants poorly represented?
author figures satisfaction|Which term had inconsistent definitions?
project city towns|Which smaller communities were overlooked?
intended watched authors|Several ___ wrote about intentions rather than actions.
surveys situation rules|What changed after the earlier research?
funded area typical|What sort of location did the researchers need?
transport journey hours|A one-way trip would take nearly two ___.
manager interviews roadworks|What was causing the noise outside?
repairs comparison close|What was the site scheduled to do during the study?
manager permission visitors|Whom were the students forbidden to approach?
answered first sequence|What did the students vary in response to the problem?
experiences box answers|What did the original list fail to offer enough of?
friends year week|What shorter period were participants asked to recall?
captions size phone|Which device caused readability problems?
quickly opening language|The first item was rewritten using everyday ___.
prize sessions evening|What time of day attracted more participants?
survey turning workplaces|Where did the students go to find respondents?
report reward names|Which personal details were excluded from the report?
link posts newsletter|Which local publication helped attract participants?
posters worker community|The person who introduced the students was a trusted ___ worker.
problem dozens answers|What had the students expected to vary considerably?
expected convenience price|Which factor had the students assumed was the priority?
figures weekday lunchtime|When did demand unexpectedly peak?
responses difference income|What had the students expected to influence responses?
regular complain happiest|How did frequent users compare in terms of satisfaction?
forms total genuine|What did the students establish about the unusual returns?
report effect audience|Who will decide how important the unusual figures are?
identification copies duplicates|What did the students discover the entries were?
group distinction separately|How should data from this group be analysed?
respondents permission contact|What are the students authorised to do again?
dense groups bars|How will the groups appear next to one another?
graph values four|How many numbers should appear in the table?
map change time|The essential feature to display is change over ___.
photographs diagram two|How many images will be placed side by side?
chart shade district|What geographical unit will be coloured on the map?
winter picture summer|In which other season might findings differ?
pay spent intentions|What can give a misleading impression of actual spending?
link sentence factor|The students cannot prove one ___ caused the other.
situation change baseline|What is missing for a valid comparison?
service part leave|The research cannot explain why customers ___.
volunteers record diary|What should participants keep to provide more detail?
survey results users|Whom would the students bring together for discussion?
feature effect week|For how long would the change be tested? One ___.
people year original|Which group should be followed up?
population contrast village|Which smaller setting could be used for comparison?"""
booking="""Thursday|Which day does the caller teach?
Friday|Which day did the group originally want?
Tuesday|Which day is no longer possible?
Thursday|Which day will the group travel home?
Monday|Which day is inconvenient?
Milton|Which location is reserved for deliveries?
Newton|Where is the office located?
Eastwood|Which place is wrongly listed in the guide?
closed|What has the former site done?
enquiries|What is the city centre location used for?
hotel|Which building will visitors see first?
museum|Which building is opposite?
cafe|What is located on the corner?
station|What does the venue face?
chemist|Which business should visitors pass before reaching the door?
drinks|What refreshments will the organisers supply?
sandwiches|What food is provided?
cutlery|What do guests need not bring?
water|What can visitors get at no charge?
soup|What food will be served in bowls?
postcards|Which printed items cost extra?
Pens|Which stationery items are available at an extra charge?
bags|Which items are offered for sale?
diary|What did visitors receive last year?
guidebook|What publication is sold separately?
19|What was the original price (£)?
35|What was the fee before the discount (£)?
20|What is the normal charge (£)?
30|What price has been reduced (£)?
8|How much is deducted per person (£)?
letter|What does the caller normally request?
letter|What might not arrive in time?
records|Why does the caller need a paper copy? For their ___.
computer|Which device will be used to read the message?
email|Which account is locked?
Paul|Who works at weekends only?
Ben|Who is dealing with the reservation by phone?
Helen|Who now works elsewhere?
Sarah|Who normally greets visitors?
Jane|Who is speaking to the caller?"""
for part,source in enumerate([booking,park,project],1):
 original=json.loads((folder/f'part{part}.json').read_text())
 rows=source.splitlines()
 assert len(rows)==(40 if part==1 else 50)
 for j in range(2 if part==1 else 0,10):
  clips={}
  for n,entry in enumerate(original):
   q=entry['qs'][j]
   evidence=q['why'].split('“')[-1][:-1]
   count=clips.get(evidence,0)
   clips[evidence]=count+1
   index=(j-(2 if part==1 else 0))*5+list(clips).index(evidence)
   targets,label=rows[index].split('|')
   turn=(count+(j%4 if part>1 else 0))%4
   if turn==0 or (part==1 and turn%2==0): continue
   if part==1:
    answer=targets
   else:
    answer=targets.split()[turn-1]
    assert re.search(r'\b'+answer+r'\b',evidence,re.I),evidence
    if turn<3:
     label='Complete the quotation with one word. “'+re.sub(r'\b'+answer+r'\b','___',evidence,count=1,flags=re.I)+'”'
   why='Listen for “'+evidence+'” '
   if part==1:why+='The detail you need is '+answer+', while '+q['a']+' refers to '+q['q'].split(' · ')[1].lower()+'.'
   else:why+='The missing detail is '+answer+'. '+q['why'].split(' Listen for')[0]
   q.update(q=entry['title']+' · '+label,a=answer,options=None,why=why)
 (folder/f'form{part}.json').write_text(json.dumps([{k:v for k,v in e.items() if k!='units'} for e in original],ensure_ascii=False))
