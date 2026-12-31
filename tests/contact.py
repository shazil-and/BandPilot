"""Use only with disposable in-memory server, see Google-setup.md."""
import os,uuid
from playwright.sync_api import sync_playwright
from reflow import measure
base=os.environ['BANDPILOT_TEST_URL']
assert base=='http://127.0.0.1:3977'
with sync_playwright() as kit:
 b=kit.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 learner,staff=[b.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce') for i in range(2)]
 email=uuid.uuid4().hex+'@example.org'
 learner.goto(base+'/#Contact')
 learner.locator('.supportPage').get_by_text('Create account').click()
 for k,v in dict(name='Alexandertesting Anne Verylongname',email=email,password='Pebble-Sunset-74-River',confirmPassword='Pebble-Sunset-74-River').items():learner.locator('dialog input[name='+k+']').fill(v)
 learner.locator('dialog form .primary').click()
 learner.locator('.walkButtons').get_by_text('Skip').click()
 learner.wait_for_function("()=>document.title.startsWith('Placement test')")
 learner.locator('.morePages').click()
 learner.locator('.topOptions').get_by_text('Contact').click()
 learner.locator('textarea[name=message]').fill('What should I study next?')
 learner.get_by_text('Send message').click()
 learner.get_by_text('Awaiting reply').wait_for()
 id=learner.request.get(base+'/api/support').json()[0]['id']
 assert learner.request.post(base+'/api/support',data={'id':id,'reply':'test'}).status==403
 assert staff.request.get(base+'/api/support').status==401
 auth=dict(email='staff@example.org',name='Staff',password='Pebble-Sunset-74-River',confirmPassword='Pebble-Sunset-74-River',invite='testing-local-only')
 if not staff.request.post(base+'/api/register',data=auth).ok:assert staff.request.post(base+'/api/login',data=auth).ok
 staff.goto(base+'/#Dashboard')
 staff.locator('.morePages').click()
 staff.locator('.topOptions').get_by_text('Admin panel').click()
 for tab in ['Accounts','Content','Reviews','Inbox']:
  staff.locator('.adminNav').get_by_text(tab).click()
  print(tab,staff.evaluate(measure),flush=True)
 row=staff.locator('.supportPage article').filter(has_text=email)
 row.locator('textarea').fill('Try Listening lesson 2.')
 row.get_by_text('Send reply').click()
 staff.get_by_text('Reply saved.').wait_for()
 learner.get_by_text('Refresh',exact=True).click()
 learner.get_by_text('Try Listening lesson 2.').wait_for()
 learner.goto(base+'/#Profile')
 learner.locator('.identityCard').wait_for()
 print('Profile',learner.evaluate(measure),flush=True)
 learner.reload()
 learner.goto(base+'/#Dashboard')
 learner.locator('.homeLinks').wait_for()
 assert not learner.locator('.walkthrough').count()
 print('Passed learner and staff interaction')
 b.close()
