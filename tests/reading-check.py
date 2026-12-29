"""A real learner journey including a reload and a deliberately incorrect answer."""
from playwright.sync_api import sync_playwright
from reflow import measure
import os
with sync_playwright() as kit:
 b=kit.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(reduced_motion='reduce',viewport=dict(width=1280,height=800))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 base=os.getenv('BANDPILOT_TEST_URL','http://localhost:3000')
 p.goto(base+'/#Practice')
 def click(t):p.locator('main').get_by_text(t,exact=True).first.click()
 click('Try reading check')
 click('Start reading')
 p.locator('.reader .reading').wait_for()
 p.get_by_label('Large passage text').click()
 assert p.locator('.reader .reading').evaluate('e=>getComputedStyle(e).fontSize')=='21px'
 assert p.evaluate('document.fonts.ready.then(()=>document.fonts.check(\'21px "Source Serif 4"\'))')
 for w in (320,390,768,1051,1366):
  p.set_viewport_size(dict(width=w,height=780))
  print(w,p.evaluate(measure),flush=True)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 p.locator('.reader .reading').evaluate("""el=>{const node=el.firstChild;const word='the';const n=node.textContent.lastIndexOf(word);const r=document.createRange();r.setStart(node,n);r.setEnd(node,n+word.length);getSelection().removeAllRanges();getSelection().addRange(r)}""")
 click('Highlight')
 assert p.locator('.reading mark').count()==1
 if os.getenv('SHOTS'):p.screenshot(path=os.environ['SHOTS']+'/reading.png')
 for i,a in enumerate(['False','True','Not Given','False','aluminium','24','passengers','The trial took place in winter.']):
  if i in [4,5,6]:p.get_by_placeholder('Your answer').fill(a)
  else:click(a)
  if i==1:
   p.wait_for_timeout(500)
   p.evaluate("""()=>{let d=JSON.parse(localStorage.pilot);d.drafts['1-practice-3'].deadline-=86400000;localStorage.pilot=JSON.stringify(d)}""")
   p.reload()
   p.locator('button.choice.selected').wait_for()
   assert p.locator('button.choice.selected').inner_text()=='True'
   assert p.get_by_label('Large passage text').get_attribute('aria-pressed')=='true'
   assert p.locator('.reading mark').count()==1
   click('Clear')
  if i<7:click("Next")
 click('Submit');click('Submit now')
 p.get_by_text('7 / 8 correct',exact=True).wait_for()
 assert p.get_by_text('The bakery shaded',exact=False).count()
 state=p.evaluate('JSON.parse(localStorage.pilot)')
 assert state['log'][0]['min']<10
 assert len(state['mistakes'])==1 and state['mistakes'][0]['page']=='Test/1/practice/3'
 assert not state['log'][0]['stats']['timed'] and not state['scores'] and '1-practice-3' not in state['drafts']
 click('View progress')
 p.get_by_text('Shade at the bus stop',exact=False).first.wait_for()
 assert not errors,errors
 print('Reading check, resume, scoring, explanation, mistake review and progress passed')
