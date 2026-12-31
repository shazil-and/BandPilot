import os,datetime
from subprocess import Popen,PIPE
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:3936/'
server=Popen(['node','server.mjs'],env={**os.environ,'PORT':'3936','DB_FILE':':memory:','LOCAL_AI':'0'},stdout=PIPE)
try:
 assert server.stdout.readline()
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  p=b.new_page()
  p.set_default_timeout(30000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  creds={'email':'personal@example.com','password':'Pebble-Sunset-74-River','confirmPassword':'Pebble-Sunset-74-River','name':'Mira'}
  assert p.request.post(base+'api/register',data={**creds,'state':{'name':'Mira'}}).ok
  p.goto(base)
  def click(t):p.locator('main').get_by_text(t,exact=True).first.click()
  def check(name):
   for w in [1280,1051,825,375,320]:
    p.set_viewport_size(dict(width=w,height=810))
    p.wait_for_timeout(140)
    assert p.evaluate('document.documentElement.scrollWidth')<=w,(name,w)
    if w in [1280,320]:p.screenshot(path=f'/tmp/{name}{w}.png')
   p.set_viewport_size(dict(width=1280,height=810))
  p.locator('.walkButtons').get_by_text('Skip').click()
  p.wait_for_selector('.setup')
  check('setup')
  p.locator('.setup select').nth(0).select_option('General Training')
  p.locator('.setup select').nth(1).select_option('7.5')
  p.locator('.setup select').nth(2).select_option('45')
  p.locator('.setup input').fill(str(datetime.date.today()+datetime.timedelta(days=4)))
  click('Start placement test')
  p.locator('.soundPlay').click()
  p.wait_for_function("()=>document.querySelector('audio').currentTime>0")
  for k,v in enumerate(['14th','Morton','ten','river','bridge']):p.locator('.assessment label input').nth(k).fill(v)
  with p.expect_response(base+'api/save'):click('Continue')
  p.reload()
  p.wait_for_selector('.assessment article')
  for k,v in enumerate(['2017','30']):p.locator('.assessment label input').nth(k).fill(v)
  for k,v in enumerate(['True','False','Unsure']):p.locator('.assessment select').nth(k).select_option(v)
  click('Continue')
  p.locator('textarea').fill('Cities need more parks because walking is healthy. For example, seniors can walk on quiet trails.')
  for k in range(3):p.locator('.criterion input').nth(k).check()
  click('Continue')
  for k in range(5):p.locator('.criterion input').nth(k).check()
  with p.expect_response(base+'api/save'):click('Build my plan')
  check('result')
  click('View my plan')
  check('week')
  p.goto(base+'#Study%20library')
  p.wait_for_selector('.shelfGrid')
  check('shelf')
  p.get_by_label('Format').select_option('Book')
  assert p.locator('.shelfGrid article').count()==6
  with p.expect_response(base+'api/save'):p.get_by_label('Bookmark Advanced English').click()
  q=b.new_page()
  res=q.request.post(base+'api/login',data=creds).json()['state']
  assert res['placement']['points']==[5,1,3,4] and res['focus']==1 and res['budget']==45 and res['target']==7.5 and res['savedResources'] and not res['placementDraft'],res
  q.goto(base+'#Study%20library')
  q.get_by_label('Format').select_option('Saved')
  assert q.locator('.shelfGrid article').count()==1
  # The original tab has an older snapshot. Its save must never erase a newer bookmark.
  q.get_by_label("Format").select_option("")
  with q.expect_response(base+"api/save") as saved:
   q.get_by_label("Bookmark Academic writing samples").click()
  assert saved.value.ok
  with p.expect_response(base+"api/save") as stale:
   p.get_by_label("Bookmark Advanced English").click()
  assert stale.value.status==412
  p.locator(".syncAlert").wait_for()
  with p.expect_download() as backup:
   p.get_by_text("Download copy",exact=True).click()
  assert backup.value.suggested_filename=="BandPilot-unsynced.json"
  assert len(q.request.get(base+"api/me").json()["state"]["savedResources"])==2
  assert not errors,errors
  print('Placement, resume, personalised plan, library and account sync passed')
finally:
 server.terminate()
 server.wait()
