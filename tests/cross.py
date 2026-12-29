"""Run against a built local BandPilot server with Python Playwright browsers and EDGE_PATH."""
import os,sys
from reflow import routes,measure,sync_playwright
base=os.environ.get('BANDPILOT_TEST_URL','http://localhost:3000')
name=sys.argv[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['EDGE_PATH']) if name=='edge' else getattr(pw,name).launch()
 print(name,b.version,flush=True)
 errors=[];count=0
 for w,h in [(320,568),(768,1024),(1366,800)]:
  p=b.new_page(viewport={'width':w,'height':h},has_touch=w<1000,reduced_motion='reduce',**({} if name=='firefox' else {'is_mobile':w<1000}))
  p.set_default_timeout(12000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'/#Dashboard')
  p.locator('main').wait_for()
  assert not p.locator('.walkthrough,.guideLink,.miniGuide').count()
  p.locator('.morePages').click()
  p.locator('.topOptions').get_by_text('About',exact=True).click()
  p.get_by_text('Contact us',exact=True).click()
  p.get_by_text('Message the team',exact=True).wait_for()
  for route in os.getenv('PAGES','|'.join(routes)).split('|'):
   p.evaluate('r=>location.hash=encodeURIComponent(r)',route)
   p.wait_for_function('r=>document.title.startsWith(r+" ·") && document.querySelector("main")?.innerText.trim().length>0&&!document.querySelector("main .waiting")',arg=route.split('/')[0])
   p.evaluate('()=>document.fonts.ready.then(()=>true)')
   issues=p.evaluate(measure);count+=1
   if issues:print(w,route,issues[:4],flush=True);errors.append(route)
   if os.getenv('SHOTS') and route in ['Dashboard','Profile','About']:p.screenshot(path=f"{os.environ['SHOTS']}/{name}{route}{w}.png")
  p.close()
  print(w,count,'checks',flush=True)
 b.close()
 assert not errors,errors[:6]
