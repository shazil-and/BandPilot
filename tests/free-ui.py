"""Exercise restricted sign-in on phone and desktop with a disposable server."""
from subprocess import Popen, PIPE
from playwright.sync_api import sync_playwright
from reflow import measure
import os
base='http://127.0.0.1:3974'
env=dict(PATH=os.environ['PATH'],APP_URL=base,DB_FILE=':memory:',PORT='3974',
         HOSTED_AUTH='google',GOOGLE_CLIENT_ID='dummy',GOOGLE_CLIENT_SECRET='fixture',
         ADMIN_EMAIL='staff@example.org',ADMIN_TOTP_SECRET='A'*32)
server=Popen(['node','server.mjs'],env=env,stdout=PIPE)
try:
 assert server.stdout.readline()
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  for width in (320,768,1366):
   page=browser.new_page(viewport=dict(width=width,height=790),reduced_motion='reduce')
   page.set_default_timeout(8000)
   page.goto(base+'/app#Contact')
   for action in ('Create account','Sign in'):
    page.locator('.supportPage').get_by_text(action,exact=True).click()
    page.locator('dialog .googleEntry').wait_for()
    assert page.locator('dialog input').count()==0
    assert not page.evaluate(measure)
    page.get_by_text('Staff access',exact=True).click()
    page.locator('dialog input[name=password]').wait_for()
    assert not page.locator('dialog input[name=emailCode]').count()
    assert page.locator('dialog input[name=otp]').count()==1
    assert not page.evaluate(measure)
    page.keyboard.press('Escape')
    page.locator('dialog').wait_for(state='detached')
   page.goto(base+'/app#Recover')
   page.get_by_text("Account help",exact=True).wait_for()
   page.goto(base+'/app#Sign-in/invitation')
   page.get_by_text("This pilot is limited",exact=False).wait_for()
   assert not page.evaluate(measure)
   page.close()
   print(width,'Google learner, staff, recovery and invitation screens passed')
  browser.close()
finally:
 server.terminate()
 server.wait()
