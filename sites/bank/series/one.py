from listen import *
bank=[
item('Family name of caller/Surname for the booking/Customer surname','0Before we go any further, could I check the name the reservation will be under? I have your first name from the message but the rest was rather hard to hear.|@|0Thank you. That is much clearer.^0Let me bring up the booking form. Are you making this reservation on behalf of someone else? If so, I need their surname.|1No, for myself.|@^0I have your initial here. Do you mind giving me the rest of your name? It is really important that the spelling on the ticket matches the one on your identification.|@',"""
Baker~1It is Baker. B, A, K, E, R.~Use the letters after the surname to check the spelling.
Miles~1My surname is Miles. M, I, L, E, S.~The last letter is S, even though the ending sounds like a Z.
Reed~1It is Reed. That is R, double E, D.~Double E distinguishes this name from Reid.
Lane~1Lane. L, A, N, E. My first name is Jo.~Jo is the given name. The four letters spell the surname.
Clark~1It is Clark. C, L, A, R, K. No E on the end.~The caller specifically rules out an extra final E.
Frost~1Frost. F, R, O, S, T. Sam is my first name.~Sam identifies the first name. Use the word spelt out.
Dunn~1Dunn. D, U, double N.~The repeated final consonant is part of the surname.
Gray~1Gray. G, R, A, Y. With an A.~The vowel makes this Gray rather than Grey.
Park~1Park. P, A, R, K. Just four letters.~The caller gives a four-letter surname, with no final S.
West~1West. W, E, S, T. The initial is actually J.~J is the corrected initial and does not belong to the surname.
"""),
item('Number attending/Total places required/Seats to reserve','0Now, our smaller groups can sometimes share a table with another party. Before I work out whether that is possible, how many of you should I put down?|@|0That will be fine. We should be able to keep you together.^0I can see from your enquiry that you might be bringing some colleagues. There is no need to give me all their names now, but I do need a final figure today.|@^0How big is the party? We need an accurate figure for the staff on duty. Even people who are just coming to watch are counted in that total.|@',"""
6~1There were eight of us but two have pulled out, so six now.~Subtract the two cancellations from the original eight.
9~1Seven originally. My neighbours have just confirmed, so nine altogether.~The neighbours increase the original number by two.
4~1Five including me, except my brother has just cancelled. Make that four.~The caller revises the total after a cancellation.
12~1Ten adults, and two children. Twelve if you count everyone.~Include both adults and children.
5~1My four friends will be there, and I will join them. Five in total.~The caller needs a place as well as the four friends.
7~1Nine was an estimate. We have seven definite names, including mine.~Use confirmed places rather than the estimate.
8~1Six guests, my partner and me. That makes eight.~The two hosts are included.
3~1I asked about four places. Actually there are only three of us now.~Actually introduces a correction.
10~1I was hoping for eleven, but we have settled on ten.~Settled on indicates the final decision.
11~1Twelve were invited. Just one cannot come, so eleven places please.~The answer excludes the one absent guest.
"""),
item('Confirmed day of the week/Day finally chosen/Day of visit','0We are fully booked at weekends, unfortunately. During the week we can be much more flexible. Have you discussed any other possibilities with the group?|@|0I have checked the diary. Yes, there is still space then.^0Did you have a particular day in mind? Some of the dates that appear to be free on the website are no longer available, though I can usually fit people in during the week.|@^0The calendar online is a little out of date, so let us check the day while you are on the phone. I would hate you to make a wasted journey.|@',"""
Tuesday~1Monday is awkward. Let us book Tuesday instead.~Instead marks the replacement day.
Thursday~1We had wanted Friday, but Thursday suits everyone better.~The preferred day changes after but.
Friday~1I teach on Thursday. Friday is the only possibility.~Thursday is a work commitment.
Monday~1We cannot do Tuesday after all. Monday, please.~Tuesday is explicitly rejected.
Wednesday~1Could we have Wednesday? That gives us Thursday to travel home.~Thursday is for the return journey.
"""),
item('Neighbourhood of the venue/Area where the event takes place/District to travel to','1I have seen two quite different addresses. The one on the receipt for my last visit is miles away from the one on the notice. Which district should I tell everyone to head for?|@^1A colleague said you have moved. Has the activity moved with the office? I will have to organise transport, so it makes quite a difference to us.|@^1Is the location the same as last year? I have the map you sent, but I cannot work out which of the two places is the actual venue.|@',"""
Hillcrest~0Our office is in Newton, but the event itself is in Hillcrest.~Separate the office address from the event location.
Riverside~0The old site has closed. Everything now takes place in Riverside.~Now signals the current venue.
Westwood~0You may have seen Eastwood in the guide. It should say Westwood.~The speaker corrects a printing error.
Kingston~0Head for Kingston. The address in Milton is for deliveries only.~The delivery location is irrelevant to visitors.
Newtown~0We run the whole programme in Newtown. The city centre is only for enquiries.~The programme location is distinct from the enquiry office.
"""),
item('Landmark beside the entrance/Look for the door near the ___/Building next to the way in','1Several of us will arrive on foot, and one friend is not at all good at following directions. Is there something obvious we can look out for when we get there?|@^1What is the easiest way to recognise the entrance? Last time we walked straight past the door and ended up going all the way round the block.|@^1I wonder if you could give me one more detail for the directions. Which building is right by the gate? I can put that in the message to the group.|@',"""
bakery~0Go past the chemist. Our door is alongside the bakery.~Past indicates a landmark to leave behind. Alongside means next to.
library~0The museum is on the opposite side. We share a wall with the library.~A shared wall implies immediately adjacent buildings.
cinema~0There is a cafe on the corner. The gate is next to the cinema a little further on.~The corner is an earlier landmark along the route.
bank~0You will see a hotel first. Look beside the bank for our entrance.~The first building is not the destination.
theatre~0We face the station. The building next door is the theatre.~Facing means opposite. The question asks for next door.
"""),
item('Item to bring for the break/Bring your own ___ for refreshments/Personal item needed at tea time','1Could I ask about the break halfway through? I know you used to have a small shop but somebody told me it had shut down. Do we need to bring anything with us?|@^1The information sheet mentions refreshments. Is everything provided? I am trying to avoid asking people to carry things that they will not actually use.|@^1There was a note about cutting down on waste at tea time. Is there something in particular you would like us all to bring from home?|@',"""
cup~0We provide drinks but no disposable containers, so pack a cup.~Drinks are supplied. The visitor supplies the container.
spoon~0The bowls are here. Bring a spoon for the soup.~The bowls are already available.
bottle~0Cold water is free if you bring a bottle to fill.~The item is what holds the water.
plate~0We will have sandwiches. Please bring a plate to put them on.~The food is provided, but the surface to put it on is not.
napkin~0There is no need for cutlery. Bring a cloth napkin, though.~The request after though identifies the only item needed.
"""),
item('Free souvenir/Item included as a gift/Each visitor will receive a ___','1Is there anything we can take away as a reminder? We are putting together a little collection of things from all the events our group has been to this year.|@^1I remember seeing a photograph of some souvenirs. Does the cost of the booking include any of those, or do we need to allow a bit extra for them?|@^1I read that every visitor gets something to keep. The website does not actually say what it is though. Could you tell me a bit more?|@',"""
poster~0The postcards cost extra. Everyone gets a poster at no charge.~At no charge means the poster is free.
badge~0There is a small badge for each guest. The bags are for sale.~The bag has to be purchased separately.
map~0We give you a souvenir map. The guidebook is sold separately.~The map is included while the book costs extra.
calendar~0The diary was last year’s gift. This year it is a calendar.~The question concerns the current offer.
bookmark~0There is a bookmark in every welcome pack. Pens are extra.~Every welcome pack contains the complimentary item.
"""),
item('Cost per person after discount (£)/Reduced price for one place (£)/Individual fee after the reduction (£)','1I have been adding things up and I just wanted to check my figures. Does our group qualify for a reduction? We are all members of the local association.|@^1Moving on to the price, I have a voucher from the community centre. Can I use it for the whole group or does it only cover my own place?|0It covers everybody.|@^1The prices in the brochure seem quite high. Are those the standard charges? Somebody mentioned that there was a special offer for local people this month.|@',"""
18~0The normal price is twenty pounds. You each pay eighteen.~The standard price is replaced by the discounted fee.
24~0It comes down from thirty pounds to twenty four per person.~The second amount is the reduced charge.
15~0Instead of nineteen pounds, we charge fifteen each.~Instead of marks the higher price as inapplicable.
32~0We take eight pounds off forty. That makes thirty two each.~The discount is eight, not the final price.
27~0The fee is twenty seven pounds each, down from thirty five.~Down from introduces the original cost.
"""),
item('Preferred way to send confirmation/Confirmation will arrive by ___/How the booking will be confirmed','0I will send you confirmation once the payment has gone through. We have a couple of ways of doing that. What would be easiest for you?|@^0You will need to show the confirmation when you arrive. There is no need to print anything unless you prefer to have a paper copy. How shall I send it?|@^0We can send out a formal confirmation straight away. If it does not reach you, please let us know before you travel. How would you like to receive it?|@',"""
email~1I usually ask for a letter, but email is quicker. Let us use that.~The caller selects the quicker method.
post~1My email account is locked. Could you send it by post?~The electronic option is unavailable.
text~1Send a text, please. A letter might arrive too late.~The concern about delay rules out a letter.
email~1I cannot read documents on my phone. Email it to my computer, please.~The caller specifies electronic mail.
post~1Could you put it in the post? I need a paper copy for our records.~The need for paper explains the selected delivery method.
"""),
item('Contact person on arrival/First name of the group host/Ask for ___ at reception','1One final question, if you do not mind. Who should we ask for when we arrive? I would like to put a name and a contact number on our itinerary.|@^1We have a couple of people who may arrive separately. Is there a particular person at reception who will be expecting us and can show them where to go?|@^1Thank you for going through all that. Just before you go, could you remind me of the name of the person who is going to meet us on the day?|@',"""
Rose~0I am Jane, but Rose will be your host.~Jane is handling the telephone enquiry.
Mark~0Ask for Mark. Paul only works at weekends.~The weekend worker will not meet this group.
Anna~0Normally it is Sarah. This week Anna is taking her place.~The replacement is the person to contact.
Jack~0Jack will meet you. I am Ben and I handle bookings.~The booking clerk has a different role.
Emma~0Ask for Emma when you arrive. Helen has moved to another site.~The former host no longer works there.
""")]
put(1,bank,words('Pottery workshop|Harbour tour|Garden visit|Photography course|Book festival|Dance class|Food fair|Art exhibition|Craft market|History walk|Theatre workshop|Music festival|Science exhibition|Cooking class|Textile workshop|Railway tour|Storytelling evening|Wildlife talk|Design workshop|Film festival'),'You will hear a customer arranging a group visit by telephone.',['0Good morning, community bookings. How can I help you?|1Hello. I would like to reserve some places for the @, please.','0Hello, central reservations.|1Hi, I spoke to you earlier about the @. We are ready to go ahead now.'],['1That is everything. Many thanks for your help.|0You are very welcome. We look forward to seeing you.'])
