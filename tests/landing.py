"""Run against a disposable production build. The speech engine and AI response are test doubles."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from pilot_url import base_url
with sync_playwright() as kit:
 browser=kit.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox"])
 page=browser.new_page(reduced_motion="reduce")
 page.set_default_timeout(5000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("""Object.defineProperty(window,'speechSynthesis',{value:{speak(u){this.current=u},cancel(){this.current=null},pause(){this.paused=true},resume(){this.paused=false}}})""")
 def btn(name):return page.get_by_role('button',name=name,exact=True)
 def layout(label):
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),label
  if os.environ.get('CAPTURE'):page.screenshot(path='/tmp/'+label+'.png')
 for width in [1440,1024,768,390,320]:
  page.set_viewport_size(dict(width=width,height=820))
  page.goto(base_url+'/')
  page.evaluate('document.fonts.ready')
  layout('home'+str(width))
  page.get_by_role('link',name='Features',exact=True).click()
  assert page.url.endswith('/#features')
  for route in ['About','Contact']:
   page.locator('header').get_by_text(route,exact=True).click()
   page.wait_for_url(base_url+'/'+route.lower())
   layout(route+str(width))
  page.locator('header').get_by_text('Sign in',exact=True).click()
  page.locator('dialog').wait_for()
  print('Public navigation',width,flush=True)
 page.route('**/api/me',lambda r:r.fulfill(json={'ai':True,'provider':'Groq','guestAI':True,'plan':'Free'}))
 page.route('**/api/ai',lambda r:r.fulfill(json={'text':'A useful example for this lesson. '*25}))
 for width in [320,390,768,1366]:
  page.set_viewport_size(dict(width=width,height=740))
  page.goto(base_url+'/app?test='+str(width)+'#AI%20Tutor')
  page.get_by_text('BandPilot AI',exact=True).wait_for()
  page.get_by_text('Online',exact=True).wait_for()
  assert 'Groq' not in page.locator('main').inner_text()
  inp=page.get_by_label('Message tutor')
  for i in range(3):
   inp.fill('Practice question '+str(i));inp.press('Enter')
   page.locator('.chatTurn').nth(i).wait_for()
   inp.wait_for()
  page.locator('.chatTurn').last.wait_for()
  btn('Listen').last.click()
  btn('Pause').click()
  assert page.evaluate('speechSynthesis.paused')
  btn('Resume').click()
  assert not page.evaluate('speechSynthesis.paused')
  layout('tutor'+str(width))
  btn('Stop').click()
  assert page.evaluate('!speechSynthesis.current')
  assert page.evaluate('document.documentElement.scrollHeight<=innerHeight+1')
  assert inp.bounding_box()['y']+inp.bounding_box()['height']<=740
  btn('Listen').last.click()
  btn('Listen').first.click()
  assert btn('Pause').count()==1
  page.evaluate('location.hash="Dashboard"')
  page.locator('.coach').wait_for(state='detached')
  assert page.evaluate('!speechSynthesis.current')
  print('Playback, navigation and composer',width,flush=True)
 assert not errors,errors
