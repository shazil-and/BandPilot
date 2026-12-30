from pilot_url import base_url
from playwright.sync_api import sync_playwright
import time,os
with sync_playwright() as kit:
 b=kit.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for reduced in ['no-preference','reduce']:
  p=b.new_page(viewport=dict(width=1350,height=880),reduced_motion=reduced)
  errors=[];requests=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('request',lambda req: requests.append(req.url))
  def delayed(route):
   time.sleep(.85)
   route.continue_()
  p.route('**/api/me',delayed)
  p.goto(base_url+'/#Dashboard',wait_until='commit')
  p.locator('.homeLinks svg.deskObject').first.wait_for()
  assert p.locator('.homeLinks svg.deskObject').count()==3
  print(reduced,'me requests',sum(u.endswith('/api/me') for u in requests),flush=True)
  for w in (1350,1052,880,767,390,320):
   p.set_viewport_size({'width':w,'height':820})
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
   assert p.locator('.homeLinks button').evaluate_all('(buttons)=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1)'),w
   if w in (1350,320) and os.getenv('SHOTS'):p.locator('.homeLinks').screenshot(path=os.environ['SHOTS']+'/icons'+str(w)+'.png')
  p.route('**/assets/academy-*.js',lambda r:(time.sleep(3),r.continue_()))
  p.locator('.homeLinks button').first.click()
  p.locator('.motion-takeoff svg').wait_for(timeout=8000)
  p.locator('.waiting').wait_for(state='detached')
  for name in ['Practice','Study plan']:
   p.goto(base_url+'/#Dashboard')
   p.locator('.homeLinks').get_by_text(name,exact=True).click()
   p.wait_for_function('name=>document.title.startsWith(name)',arg=name)
  assert not errors,errors
  p.close()
 print('Dashboard actions, loading and reduced motion passed')
