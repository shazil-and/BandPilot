from pilot_url import base_url
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
 page=b.new_page(viewport={'width':1320,'height':920})
 page.set_default_timeout(30000)
 page.on('pageerror',lambda e:print('ERROR',e,flush=True))
 page.goto(base_url)
 page.get_by_text("Explore demo",exact=True).click()
 def click(s):page.get_by_text(s,exact=True).first.click()
 def go(s):
  page.evaluate('s=>location.hash=encodeURIComponent(s)',s);page.wait_for_timeout(180)
 click('Resume lesson')
 click('How trees cool cities')
 click('Complete lesson')
 click('Study plan')
 for s in ['Dashboard','Practice','Mock tests','Progress','AI Tutor','Vocabulary','Grammar','Mistake book','Saved','Settings','Achievements','Help center','Plans','Band calculator','Notifications','Skill/1','Lesson/0/1']:
  go(s);print(s,page.locator('main').inner_text()[:27],flush=True)
 go('Test/0/quick/0')
 for i,s in enumerate(['listening','reading','writing','speaking']):
  click('Start '+s)
  if i==0:click('Play recording');page.wait_for_timeout(700);print('AUDIO',page.locator('audio').evaluate('(a)=>a.currentTime'))
  if i<2:
   page.get_by_placeholder('Your answer').first.fill(['14','2018'][i]);click('Next')
  if i==2:page.locator('.essay').fill('This is my response.')
  if i==3:click('Record answer');page.wait_for_timeout(600);click('Stop recording');page.wait_for_timeout(500)
  click('Submit');click('Submit now');page.wait_for_timeout(300)
  print(page.locator('main').inner_text()[:120],flush=True)
  if i<3:click('Continue to '+['Reading','Writing','Speaking'][i])
 go('Test/1/exam/0');click('Start reading');click('True');page.wait_for_timeout(450);page.reload();page.wait_for_selector('button.choice.selected');assert page.locator('button.choice.selected').inner_text()=='True'
 click('Submit');click('Submit now');page.locator('main').get_by_text('Dashboard',exact=True).click()
 for w in [1360,1055,835,390]:
  page.set_viewport_size(dict(width=w,height=910));page.wait_for_timeout(500)
  page.screenshot(path=f'/tmp/bandpilot-{w}.png')
  print('overflow',w,page.evaluate('document.documentElement.scrollWidth'))
