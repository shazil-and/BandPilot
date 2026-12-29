"""Run against a local built preview. Set AXE_PATH to an axe-core distribution for WCAG checks."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
routes="Dashboard|Learn|Study plan|Practice|Mock tests|Progress|AI Tutor|Vocabulary|Grammar|Mistake book|Saved|Study library|Settings|Help center|Achievements|Band calculator|Placement test|Profile|Notifications|Plans|About|Exam resources|Course/0|Skill/0|Skill/1|Skill/2|Skill/3|Editor".split('|')
routes+=['Lesson/'+str(i)+'/'+str(j) for i in range(4) for j in [0,10,23]]
routes+=['Test/'+str(i)+'/exam/1' for i in range(4)]
routes+=["Study library/Saved"]
if os.getenv("QA_ROUTES"):routes=os.environ["QA_ROUTES"].split("|")
issues=[]
axe=os.getenv('AXE_PATH')
with sync_playwright() as kit:
 b=kit.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(reduced_motion="reduce")
 p.set_default_timeout(12000)
 p.on('pageerror',lambda e:issues.append([route,str(e)]))
 route='Dashboard'
 p.goto(os.getenv('BANDPILOT_TEST_URL','http://localhost:3000')+'/#Dashboard')
 if axe:p.evaluate(Path(axe).read_text())
 for route in routes:
  p.evaluate('s=>location.hash=encodeURIComponent(s)',route)
  p.wait_for_function('s=>document.title.startsWith(s+" ·")',arg=route.split('/')[0])
  p.wait_for_function("()=>document.querySelector('main')?.innerText.trim().length>0&&!document.querySelector('main').innerText.startsWith('Loading')")
  p.wait_for_timeout(100)
  assert not p.get_by_text("This section couldn’t load",exact=True).count(),route
  for w in [1280,1051,825,390,320]:
   p.set_viewport_size(dict(width=w,height=760))
   result=p.evaluate("""()=>{const bad=[...document.querySelectorAll('main button,header button, main h1,main h2,main h3')].filter(x=>x.offsetWidth&&!x.matches('.streak')&&x.scrollWidth>x.clientWidth+4&&x.innerText.trim()&&getComputedStyle(x).overflowX=='visible').map(x=>x.className+' '+x.innerText.slice(0,30));return [document.documentElement.scrollWidth, bad,document.querySelector('main')?.textContent.length]}""")
   if result[0]>w+1 or result[1] or not result[2]:issues.append([route,w,result])
  if axe:
   p.set_viewport_size(dict(width=1280,height=860))
   audit=p.evaluate("""async()=>{const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>[v.id,v.nodes.map(n=>[n.target[0],n.failureSummary.slice(0,160)])])}""")
   if audit:issues.append([route,"axe",audit])
  print(route,json.dumps([x for x in issues if x[0]==route]),flush=True)
 assert not issues, str(len(issues))+' route checks failed'
 print(len(routes),'routes passed')
