from playwright.sync_api import sync_playwright
from subprocess import Popen,PIPE
import os
server=Popen(['node','--import','./tests/provider.mjs','server.mjs'],env={**os.environ,'PORT':'3928','DB_FILE':':memory:','OPENAI_API_KEY':'fixture','APP_URL':''},stdout=PIPE)
try:
 assert server.stdout.readline()
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
  page=b.new_page()
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_default_timeout(30000)
  page.goto('http://localhost:3928')
  page.get_by_text("Explore demo",exact=True).click()
  page.evaluate("""async()=>{let r=await fetch('/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'sample@example.com',name:'Sample',password:'Pebble-Sunset-74-River',confirmPassword:'Pebble-Sunset-74-River',state:{tourSeen:true,name:'Sample',track:'Academic'}})});if(!r.ok)throw Error()}""")
  page.reload()
  def click(s):page.locator('main').get_by_text(s,exact=True).first.click()
  def go(s):page.evaluate('s=>location.hash=encodeURIComponent(s)',s);page.wait_for_timeout(300)
  go('AI Tutor');click('Essay structure');page.get_by_text('Test tutor message').wait_for()
  go('Test/2/exam/0');page.get_by_role('checkbox').check();click('Start writing')
  page.locator('.essay').fill('Example essay. '*85);click('Next')
  page.locator('.essay').fill('Example essay. '*130);click('Submit');click('Submit now')
  page.wait_for_timeout(500);print(page.locator('body').inner_text()[:320],errors)
  page.get_by_text('Estimated band 7.0',exact=True).first.wait_for()
  print('Tutor and writing round-trip passed')
  go('Test/3/exam/0');page.get_by_role('checkbox',name='Send my recordings').check();click('Start speaking')
  for n in [1,2,9,11,12]:
   page.locator('.questions button').nth(n-1).click()
   click('Record answer');page.wait_for_timeout(850);click('Stop recording');page.wait_for_timeout(750)
   page.locator('audio').first.wait_for()
  click('Submit');click('Submit now')
  page.wait_for_timeout(500);print(page.locator('body').inner_text()[:320],errors)
  page.get_by_text('Estimated band 7.0',exact=True).first.wait_for()
  print('Audio and speaking round-trip passed', errors)
  assert not errors
finally:
 server.terminate();server.wait()
