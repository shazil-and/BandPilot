from playwright.sync_api import sync_playwright,expect
from pilot_url import base_url as url
with sync_playwright() as k:
 b=k.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=320,height=690),is_mobile=True)
 p.set_default_timeout(18000)
 with p.expect_response('**/api/me') as identity: p.goto(url+'/')
 assert identity.value.json()['role']=='guest'
 p.evaluate("document.fonts.ready")
 assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
 p.locator('header [data-start]').click()
 expect(p.locator('dialog a.primary')).to_have_attribute('href','/signin-with-chatgpt?return_to=/app')
 print("Live guest signup passed")
 p=b.new_page(viewport=dict(width=320,height=690),is_mobile=True)
 p.route('**/api/me',lambda r:r.fulfill(json=dict(role='learner',email='student@example.org',state=None,revision='1'*48,googleOnly=True)))
 p.route('**/api/save',lambda r:r.fulfill(json=dict(revision='2'*48)))
 p.goto(url+'/app')
 expect(p.get_by_label("Email",exact=True)).to_have_value('student@example.org')
 p.locator('dialog input[name=name]').fill("Ria")
 with p.expect_request("**/api/save") as req:
  p.get_by_text("Save and continue").click()
 assert req.value.post_data_json['name']=='Ria'
 expect(p.locator('dialog')).to_have_count(0)
 print("Simulated learner profile passed")
