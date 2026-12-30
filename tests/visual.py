from pilot_url import base_url
from playwright.sync_api import sync_playwright
with sync_playwright() as kit:
 browser=kit.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=browser.new_page(viewport={'width':1300,'height':890},reduced_motion="reduce")
 issues=[]
 t.on('pageerror',lambda e:issues.append(str(e)))
 t.on('console',lambda e:issues.append(e.text[:180]) if 'Content Security Policy' in e.text else None)
 t.goto(base_url+'/')
 t.get_by_text("Explore demo",exact=True).click()
 t.wait_for_selector('.motion-flight svg')
 def go(s):
  t.evaluate("s=>location.hash=encodeURIComponent(s)",s)
  t.wait_for_timeout(230)
 for dark in [False,True]:
  if dark:
   t.evaluate("()=>{let d=JSON.parse(localStorage.pilot);d.dark=true;localStorage.pilot=JSON.stringify(d)}")
   t.reload()
   t.wait_for_selector('.app.dark')
  for s in ['Dashboard','Practice','Vocabulary','Grammar','AI Tutor','Mock tests','Progress','Study plan','Exam resources']:
   go(s)
   t.set_viewport_size(dict(width=1300,height=890))
   if s=='Mock tests':
    t.locator('[aria-label="Next paper"]').focus()
    t.keyboard.press('Enter')
    t.locator('.mockCover h2').get_by_text('Paper 02').wait_for()
    t.locator('[aria-label="Previous paper"]').click()
   if (dark and s in ['Dashboard','AI Tutor','Mock tests']) or (not dark and s in ['Vocabulary','Progress','Practice','Grammar','Dashboard','Mock tests']):
    t.screenshot(path='/tmp/bp-'+str(dark)+'-'+s[:2]+str(len(s))+'.png')
   for w in [1058,835,600,390,320]:
    t.set_viewport_size(dict(width=w,height=760))
    if t.evaluate('document.documentElement.scrollWidth>window.innerWidth+1'):issues.append([s,w,dark,t.evaluate('document.documentElement.scrollWidth')])
    if s=='Mock tests' and w==320 and not dark:t.screenshot(path='/tmp/bp-tiny.png')
 print(issues[:12])
 assert not issues
 print('Responsive widths, light and dark themes, reduced motion and keyboard paper changes passed')
