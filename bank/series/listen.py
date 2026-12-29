from pathlib import Path
import json,random
base=Path(__file__).parent
def words(s):return s.split('|')
def choices(s):return s.split('/')
def put(part,bank,title,opening,intros,end):
 output=[]
 for n in range(20):
  rnd=random.Random(part*100+n)
  name=title[n]
  units=[[0,'Part '+str(part)+'. '+opening],[0,'You now have time to look at questions '+str(10*part-9)+' to '+str(10*part-5)+'.'],27]
  qs=[]
  def say(lines):
   for line in lines.split('|'):
    if line:units.append([int(line[0]),line[1:]])
  say(intros[n%len(intros)].replace('@',name))
  for k,(labels,frames,cases) in enumerate(bank):
   if k==5:units.extend([[0,'Before you hear the rest, look at questions '+str(part*10-4)+' to '+str(part*10)+'.'],28,[0,'Now listen and answer the remaining questions.']])
   index=(n*(1,3,7,9,11,13,17,19,7,3)[k]+k*7)%20
   index=random.Random(k*101+10*part).sample(range(20),20)[n]
   case=cases[index%len(cases)]
   variant=rnd.randrange(len(frames))
   label=labels[(index//len(cases)+n)%len(labels)]
   a,clue,reason,*other=case.split('~')
   frame=frames[variant]
   fragments=frame.split('@')
   assert len(fragments)==2
   say(fragments[0]);say(clue);say(fragments[1])
   if part==1 and k in [1,4,7]:
    bridges={1:["1I am glad about that. We have not managed to get everyone together since the start of the year. One or two people have changed jobs, which makes arranging something outside work quite difficult.|0I know the feeling. We get a lot of groups in exactly the same position.","0If someone needs to cancel at short notice, you are welcome to bring another guest in their place. As long as the total stays the same, there is no need to ring us again.|1That is useful. I was just about to ask you about that."],4:["1Excellent. I will draw a little sketch of the route. I know not everybody uses a phone to find their way around, and the paper map in our office is at least ten years old.|0Well, the street names have stayed the same, which is something.","0Just a warning if anyone intends to come by car. The road outside will be open to buses as usual, but you cannot leave a vehicle there. The main car park is a short walk away.|1Right. Most of us will come by public transport anyway."],7:["0Remember that if you need a receipt for your association, I can arrange for one to be sent directly to the treasurer. We sometimes do that for groups who are paying out of a central fund.|1Thanks. In our case everyone is covering their own costs.","1Fine. I will collect the money this evening. I imagine it is simpler for you to receive a single payment, rather than lots of little ones from people you have never heard of.|0Yes, that makes it much easier for us to keep track."]}
    say(bridges[k][rnd.randrange(2)])
   units.append(3)
   if other:
    opts=[a]+other
    rnd.shuffle(opts)
   else:opts=None
   question=name+' · '+label
   qs.append(dict(q=question,a=a,why=reason+' Listen for “'+' '.join(x[1:] for x in clue.split('|'))+'”',options=opts,part=part-1,key=f'{n}-{part}-{k}'))
  say(end[n%len(end)])
  units.extend([[0,'That is the end of part '+str(part)+'. Check your answers.'],27])
  output.append(dict(title=name,text='\n\n'.join(u[1] for u in units if type(u)==list),qs=qs,units=units,src=f'/audio/set{n+1:02d}-{part}.mp3'))
 tmp=base/'pending'
 tmp.write_text(json.dumps(output,ensure_ascii=False));tmp.rename(base/f'part{part}.json')
def item(labels,frames,cases):return (choices(labels),frames.split('^'),cases.strip().split('\n'))
