from pathlib import Path
import random,json
# Distinct local listings and policy facts. Lines give the item, its matching clue and supporting detail.
offers="""Pottery|forming a bowl on a wheel|clay|Keep your sleeves above the elbows while you work. Glazing takes place a week later, after the pieces have dried.
Photography|taking pictures after dark|tripod|A phone camera is perfectly adequate. We will begin indoors with a demonstration of exposure before going outside at dusk.
Calligraphy|creating decorative lettering|ink|You will experiment with three widths of pen before making a personalised invitation. Left-handed pens can be reserved.
Cookery|preparing a meat-free lunch|apron|The kitchen handles nuts, so please discuss allergies in advance. Each participant prepares two dishes to take home.
Cycling|repairing a puncture|pump|Bring the bike you normally ride. There is no road test, and you do not need to be confident riding in traffic.
Gardening|growing vegetables in small spaces|compost|Our demonstration beds are the size of a typical balcony. Seedlings can be taken home in recycled containers.
Music|trying a stringed instrument|violin|Reading music is unnecessary. We begin with listening games before learning a short tune together.
Printing|making a pattern on fabric|roller|Wear clothes you do not mind staining. Your design will be transferred onto a cotton bag at the end.
Birdwatching|recognising species by sound|binoculars|An early start gives us the best chance of hearing calls before traffic builds up. The route includes uneven ground.
Drama|performing without a prepared script|costume|You will work in pairs before presenting a short scene. There is no obligation to perform in front of visitors.
Carpentry|building a small wooden shelf|saw|Closed shoes are essential. Our tutor demonstrates each cut, then checks the joints before you assemble the unit.
Sewing|altering a garment to fit|thread|Bring a shirt that needs shortening. You will learn to measure the hem before using a machine.
Navigation|finding a route without a phone|compass|The walk includes a practical exercise in estimating distance. A waterproof jacket is advisable even in summer.
Animation|creating a film one frame at a time|camera|Small models are moved between shots. At the end you can download the finished film using a private link.
Weaving|making a patterned scarf|loom|Choose your colours at registration. A short video demonstrates how to finish the edges at home.
Baking|making bread without commercial yeast|flour|Allow time for the dough to rise. Bring a jar so you can continue feeding your starter at home.
Jewellery|shaping metal into a ring|hammer|We work with copper first. Silver is available at an extra charge based on the weight you use.
Writing|turning memories into short stories|notebook|Bring an object associated with a childhood event. The final discussion focuses on revising your opening paragraph.
Ceramics|decorating an existing tile|brush|We use ready-made surfaces so that you can concentrate on colour. Fired pieces must be collected within a fortnight.
Dance|learning a sequence of steps with a partner|music|You may attend alone as partners rotate throughout the session. Soft shoes protect the studio floor.
Sketching|drawing buildings in perspective|pencil|The first demonstration takes place under cover. We then move outside to compare the angles of nearby roofs.
Astronomy|locating constellations|telescope|Cloudy evenings are spent indoors using projections. Tickets remain valid for a second visit if visibility is poor.
Sound|recording a short interview|microphone|Work in pairs to plan questions. You will learn how to remove unwanted background noise before sharing a recording.
First aid|supporting an injured arm|bandage|This introductory session does not provide a professional qualification. All demonstrations use volunteers from the group.
Running|planning a first five-kilometre race|stopwatch|The coach will help you plan rest days. We alternate walking and jogging rather than attempting the full distance.
Bookbinding|joining pages into a hard cover|glue|Bring twelve sheets of paper of the same size. There is a choice of plain or patterned covers.
Mosaics|assembling pictures from small pieces|grout|The tutor cuts the glass in advance. Allow your finished panel to dry flat overnight before moving it.
Coding|building a first web page|laptop|You should be comfortable typing but need no programming experience. Save a copy of your work before leaving.
Orienteering|competing to reach outdoor checkpoints|map|Start times are staggered to prevent teams following each other. Return to the desk even if you miss a checkpoint.
Languages|ordering food in another language|dictionary|The class is conducted as a series of short conversations. Participants take turns playing customers and restaurant staff.
Floristry|arranging cut flowers|vase|Everyone works with locally grown stems. Please bring a strong box to protect your arrangement on the journey home.
Restoration|repairing scratches on furniture|wax|Bring a photograph of the damaged surface. We practise on sample panels before discussing your own project.
Puppetry|bringing a hand-made character to life|felt|The morning is devoted to construction. In the afternoon we explore how small movements can convey emotions.
Podcasting|editing a spoken programme|headphones|You can use a recording of your own or choose from our archive. We cover pacing as well as technical skills.
Kayaking|steering a small boat|paddle|You must be able to swim fifty metres. Practice takes place in a sheltered basin away from other traffic.
Sculpture|carving a three-dimensional form|chisel|The soft stone is easy to shape but creates dust. Protective glasses must be worn throughout the practical session.
Composting|turning kitchen scraps into fertiliser|container|Our demonstrations include a system suitable for flats. We explain how to prevent smells and discourage pests.
Presentation|speaking confidently to a group|projector|Bring a two-minute talk on a familiar subject. Feedback will focus on posture, pace and eye contact.
Yoga|practising gentle stretches|mat|Adaptations are demonstrated for people who prefer to remain seated. Wear loose clothing and arrive a few minutes early.
Bicycle safety|riding safely at junctions|helmet|The session begins on a closed circuit. Only confident riders will progress to the supervised ride through town.""".splitlines()
jobs="""Bakery|uniform|oven|flour|trays|production
Hotel|jacket|lift|linen|towels|housekeeping
Warehouse|vest|forklift|packaging|pallets|dispatch
Theatre|badge|platform|paint|props|stage
Library|lanyard|scanner|paper|books|circulation
Cafe|apron|grinder|coffee|cups|kitchen
Nursery|coat|heater|soil|pots|planting
Workshop|overalls|drill|timber|tools|assembly
Studio|shirt|printer|ink|posters|design
Museum|pass|trolley|fabric|exhibits|collections""".splitlines()
def make(n):
 rnd=random.Random(n+89)
 sections=[]
 city='Fairford Sandport Lakeside Meadowbrook Millford Brentwood Newfield Oakham Ridgeway Seaview'.split()[n]
 def init():
  nonlocal p,Q
  p=[];Q=[]
 def add(q,a,w,o=None):
  Q.append(dict(q=q,a=str(a),why=w,options=o))
 p=[];Q=[]
 names=['Cedar','Brook','Elm','Maple','Willow','Ash','Pine','Beech','Oak','Birch']
 letters=list('ABCD')
 days='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split()
 places='hall library studio theatre college station school museum gallery hotel'.split()
 for j,line in enumerate(offers[n*4:n*4+4]):
  course,feature,tool,about=line.split('|')
  x=letters[j];fee=rnd.randrange(17,49);place=places[(n+j*3)%10];day=days[(n+j)%7];early=rnd.randrange(2,8);age=rnd.choice([12,14,15,16,17,18]);last=days[(n+j-2)%7]
  p.append(f"{x}. {course} at {names[(n+j)%10]} Centre\nInterested in {feature}? {about} The centre will provide all specialist equipment, including the {tool}. There is a short introduction for newcomers at the {place} on {day} morning. The group will then move to the main teaching area together. Anyone under {age} needs written permission from a parent or guardian. The usual fee of £{fee} falls by £{early} for bookings received by noon on {last}. This concession cannot be combined with a membership discount. If you register later, check availability by telephone before sending money.")
  add('Which class covers '+feature+'?',x,f'Notice {x} describes {feature}. {about}',letters)
  if j%2==n%2:add(course+' · Where do beginners meet initially?',place,f'Notice {x} locates the introduction at the {place}. The main teaching area is the second destination.')
  else:add(course+' · What is the early booking fee in pounds?',fee-early,f'Notice {x} gives a standard charge of £{fee} and a reduction of £{early}. Subtract the reduction to get £{fee-early}.')
  if j in [(n+1)%4,(n+2)%4]:add(course+' · From what age can participants attend without parental consent?',age,f'Only participants under {age} need permission in notice {x}, so the threshold itself qualifies.')
  elif j==(n+3)%4:add(course+' · Which day is the deadline for the cheaper rate?',last,f'Notice {x} sets the cut-off at midday on {last}. {day} is the teaching day.')
  else:add(course+' · What item is specifically mentioned as supplied?',tool,f'The equipment clause in notice {x} explicitly includes the {tool}.')
 rnd.shuffle(Q)
 window=2+n%5;office=places[n]
 p.append(f"E. Booking conditions for all courses\nPayment reserves your place. An enquiry alone gives you no priority. To cancel, return your receipt to the town {office}, where our accounts team is based, rather than to your tutor. A full refund is available if the team receives your request at least {window} days before the start. Later cancellations may qualify for a transfer if a replacement can be found. If we cancel the event, we will refund all payments automatically, but cannot cover travel expenses. A participant may nominate a substitute only with written approval.")
 add(city+' · Minimum notice for a guaranteed voluntary refund, in days',window,f'Notice E requires at least {window} days. A later transfer depends on finding someone else.')
 tf=['True','False','Not Given']
 add(city+' · '+['The organisers cover travel costs when they cancel.','Anyone offering a replacement must get written permission.','Refunds are usually processed within a week.'][n%3],tf[[1,0,2][n%3]],['E excludes travel costs even when fees are refunded.','Notice E requires written approval before another person takes a place.','E states how to qualify, but never specifies the processing time.'][n%3],tf)
 sections.append(dict(title=city+' · Short courses',text='\n\n'.join(p),qs=Q))
 init()
 job,wear,device,supply,stock,team=jobs[n].split('|');h=rnd.randrange(12,36);mins=rnd.randrange(12,24);room=places[(n+5)%10];letter=names[(n+6)%10];day=days[n%7];d=3+n;limit=6+n;hr=4+n%3
 p.append(f"A. Joining the {job.lower()} team\nYour offer letter gives the time of your first shift. Allow an additional {mins} minutes on that first morning to collect your {wear} and sign for it. You should enter by the entrance facing the {room}, even though customers normally arrive through the main doors. Tell security that you are joining the {team} team. Only after you have completed the site walk may you go to your work area, where a colleague will demonstrate your usual duties. For your first {d} shifts a named mentor will observe your work. The mentor may recommend extra supervision but cannot authorise you to work independently. That decision belongs to the manager, who will review your training record with you.")
 p.append(f"B. Equipment rules\nThe {device} is available only to staff who have completed the relevant practical training here. A certificate from a previous employer does not remove this requirement. Before each use, consult the inspection record attached to the machine. If the date is missing or a fault is suspected, do not attempt to investigate it yourself. Place a red label on the equipment and report the problem to maintenance by telephone. Sending an email alone is insufficient because the mailbox is not monitored continuously. A qualified technician must remove the label before the equipment is brought back into service. Staff should record all interruptions, including those resolved before the end of the shift.")
 p.append(f"C. Supplies and stock\nA weekly count takes place on {day}. One member of each pair counts the {stock} while the other enters the figures on a tablet. If the result differs from the expected total by more than {limit} units, repeat the count with a different colleague before notifying the supervisor. Do not amend the original entry. Where a delivery of {supply} arrives during the count, keep it separate from existing supplies until both the physical check and the electronic record are complete. This avoids counting a delivery twice. Supplies that arrive damaged must be photographed before they are returned to the supplier, even if the driver is still on site.")
 p.append(f"D. Changes to working hours\nRequests to exchange shifts must reach the scheduling team at least {h} hours before the earlier shift starts. Both employees must confirm their agreement using the staff portal. The exchange is not final until it appears on the published rota. If illness prevents you from attending work, call the duty manager instead of attempting to arrange your own cover. There is a separate procedure for staff who discover a problem with their pay. Check your electronic attendance record first, then give payroll the dates involved and a copy of the rota. Please do not send medical information to payroll. Confidential advice is available in the {letter} room between two and {hr} in the afternoon.")
 p.append("E. Development and support\nStaff can attend an optional workshop on communicating with customers after their initial training period. Places go to colleagues who have never attended before, regardless of length of service. Attendance during a normal shift is paid, but the company does not reimburse travel on a day off. If a workshop is full, add your name to the waiting list. The coordinator will contact you if a place becomes available. You do not have to pay to join the list. For those who cannot attend in person, a recording of the presentation is available from the training office. The discussion that follows is confidential and is never recorded.")
 for label,a,why in [('Extra time needed on arrival (minutes)',mins,'A separates the arrival allowance from the shift time.'),('Item issued when you sign in',wear,'A says you must collect this item and sign for it.'),('Initial number of supervised shifts',d,'A states the minimum period before the mentor can advise on independence.'),('Who makes the final decision on independent work?','manager','A gives the mentor an advisory role only.'),('Which machine requires local training?',device,'B requires practical training here, even for a certificate holder.'),('What colour indicates a machine must not be used?','red','B assigns this colour to the label that isolates faulty equipment.'),('Day of the inventory',day,'C calls this the weekly count.'),('Where are stock figures entered?','tablet','C assigns the second colleague responsibility for the digital record.'),('What incoming material stays separate?',supply,'C isolates this delivery to prevent double counting.'),('Minimum notice of a shift swap (hours)',h,'D measures notice from the earlier of the two shifts.')]:
  add(job+' · '+label,a,why+' The required answer is '+str(a)+'.')
 for claim,answer,why in [('When a colleague agrees to swap, the change is immediately official.',1,'D requires a published rota entry after both confirmations.'),('The advice room closes at '+str(hr)+' pm.',0,'D gives the closing hour in the afternoon.'),('The coordinator contacts applicants in alphabetical order.',2,'E explains who gets priority, without giving a sorting rule for names.'),('Staff can replay the discussion after the workshop.',1,'E says that only the presentation is recorded.')]:
  add(job+' · '+claim,tf[answer],why,tf)
 sections.append(dict(title=city+' '+job+' · Staff handbook',text='\n\n'.join(p),qs=Q))
 return sections
all=[make(n) for n in range(10)]
print([[(len(s['text'].split()),len(s['qs'])) for s in pair] for pair in all][:2])
(base:=Path(__file__).parent/'practical.json').write_text(json.dumps(all,ensure_ascii=False))
