"""Run the access-control UI with one isolated SQLite database."""
import os,secrets
from subprocess import Popen, PIPE
from playwright.sync_api import sync_playwright
url='http://127.0.0.1:3962'
invite=secrets.token_hex(24)
password='Test!74-'+secrets.token_hex(12)
server=Popen(['node','server.mjs'],env={**os.environ,'PORT':'3962','DB_FILE':':memory:','ADMIN_EMAIL':'staff@example.org','ADMIN_INVITE':invite,'LOCAL_AI':'0','APP_URL':'','OPENAI_API_KEY':''},stdout=PIPE)
try:
 assert server.stdout.readline()
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  page=b.new_page()
  user=b.new_page()
  creds={'email':'learner@example.org','password':password,'confirmPassword':password,'name':'Test User'}
  assert user.request.post(url+'/api/register',data=creds).ok
  user.goto(url+'/#Editor')
  user.get_by_text('Administrator access required').wait_for()
  assert page.request.post(url+'/api/register',data={'email':'staff@example.org','password':password,'confirmPassword':password,'name':'Test User','invite':invite}).ok
  page.goto(url+'/#Editor')
  page.on('dialog',lambda d:d.accept())
  page.get_by_role('button',name='Suspend',exact=True).click()
  page.get_by_role('button',name='Restore',exact=True).wait_for()
  assert user.request.post(url+'/api/login',data=creds).status==403
  page.get_by_role('button',name='Restore',exact=True).click()
  page.get_by_role('button',name='Suspend',exact=True).wait_for()
  assert user.request.post(url+'/api/login',data=creds).ok
  review=url+'/api/reviews'
  assert user.request.post(review,data={'question':'Please review my draft','skill':2,'estimate':6}).ok
  item=page.request.get(review).json()[0]
  assert item['estimate']==6 and item['skill']==2
  mark={'id':item['id'],'reply':'Develop your example further.','rating':6.5}
  assert user.request.post(review,data=mark).status==403
  assert page.request.post(review,data={**mark,'rating':6.3}).status==400
  assert page.request.post(review,data=mark).ok
  assert page.request.post(review,data=mark).status==409
  assert user.request.get(review).json()[0]['rating']==6.5
  for n in range(12):
   fixture=b.new_context()
   assert fixture.request.post(url+'/api/register',data={'email':f'student{n:02d}@example.org','password':password,'confirmPassword':password,'name':'Test User'}).ok
   fixture.close()
  page.reload()
  page.locator('.staffHub').get_by_text('1 / 2',exact=True).wait_for()
  page.locator('.staffHub').get_by_text('Next',exact=True).click()
  page.locator('.staffHub').get_by_text('2 / 2',exact=True).wait_for()
  page.get_by_label('Search accounts').fill('learner@')
  page.get_by_text('Accounts · 1',exact=True).wait_for()
  page.get_by_label('Account status').select_option("Suspended")
  page.get_by_text("No matching accounts.").wait_for()
  page.get_by_label('Account status').select_option("All")
  page.get_by_label('Search accounts').fill('')
  page.get_by_text('Accounts · 14',exact=True).wait_for()
  for w in (320,390,768,1024,1440):
   page.set_viewport_size(dict(width=w,height=940))
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
   if os.getenv("ADMIN_SHOTS"):page.screenshot(path=os.environ["ADMIN_SHOTS"]+f"/admin-{w}.png")
  page.set_viewport_size(dict(width=390,height=844))
  page.locator('.adminNav').get_by_text('Content').click()
  page.get_by_label("Lesson title",exact=True).fill("Revision test")
  page.get_by_label("Lesson content",exact=True).fill("First draft")
  page.get_by_role("button",name="Save draft",exact=True).click()
  history=page.locator(".versionList")
  history.locator("summary").click()
  history.locator("textarea").fill("New draft")
  history.get_by_text("Save changes",exact=True).click()
  page.get_by_text("New draft",exact=True).first.wait_for()
  history.locator("summary").click()
  history.get_by_role("button",name="Restore").click()
  page.locator("p",has_text="First draft").first.wait_for()
  page.get_by_role("button",name="Publish",exact=True).click()
  page.get_by_role("button",name="Unpublish",exact=True).wait_for()
  assert user.request.get(url+"/api/library").json()[0]["body"]=="First draft"
  assert user.request.get(url+"/api/editor/1/history").status==403
  assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
  print("Private draft history, restoration and publishing passed")
  print("Account pagination, filtering and responsive widths passed")
  print('Moderation, score validation and duplicate protection passed')
  print('Admin panel, access restrictions, suspension and restoration passed')
finally:
 server.terminate();server.wait()
