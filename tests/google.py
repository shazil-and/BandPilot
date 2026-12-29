"""Check both Google entry points and the redirect with a dummy client, without calling Google."""
import os
from subprocess import Popen,PIPE
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:3981'
env={**os.environ,'APP_URL':base,'DB_FILE':':memory:','PORT':'3981','GOOGLE_CLIENT_ID':'dummy','GOOGLE_CLIENT_SECRET':'test-only'}
server=Popen(['node','server.mjs'],env=env,stdout=PIPE)
try:
 assert server.stdout.readline()
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  page=b.new_page()
  page.route('https://accounts.google.com/**',lambda route:route.fulfill(body='Test consent'))
  for action in ['Create account','Sign in']:
   page.goto(base+'/app#Contact')
   page.locator('.supportPage').get_by_text(action,exact=True).click()
   page.locator('dialog .googleEntry').click()
   page.wait_for_url('https://accounts.google.com/**')
   params=parse_qs(urlparse(page.url).query)
   assert params['redirect_uri']==[base+'/api/google/callback']
   assert params['code_challenge_method']==['S256'] and params['nonce']
   page.goto(base+'/api/google/callback?error=access_denied&state='+params['state'][0])
   page.get_by_text('Google sign-in was cancelled or expired.',exact=False).wait_for()
   print(action,'redirect and cancellation passed',flush=True)
  b.close()
finally:
 server.terminate()
 server.wait()
