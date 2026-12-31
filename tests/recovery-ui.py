"""Recovery UX with intercepted mail calls and a disposable browser."""
import os
from playwright.sync_api import sync_playwright, expect
from reflow import measure
base=os.environ["BANDPILOT_TEST_URL"]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=320,height=720),reduced_motion="reduce")
 p.set_default_timeout(10000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route("**/api/recover",lambda r:r.fulfill(json={}))
 p.goto(base+"/app#Recover")
 p.locator("main input[name=email]").fill("learner@example.org")
 p.get_by_role("button",name="Send link").click()
 p.get_by_text("If you use a BandPilot password",exact=False).wait_for()
 p.goto(base+"/app#Recover/fixture")
 p.route("**/api/reset",lambda r:r.fulfill(status=503,content_type="text/html",body="Gateway offline"),times=1)
 p.get_by_label("New password").fill("Pebble-Sunset-74-River")
 p.get_by_label("Confirm password",exact=True).fill("Pebble-Sunset-74-River")
 button=p.get_by_role("button",name="Reset password")
 button.click()
 p.get_by_text("The service is temporarily unavailable.",exact=False).wait_for()
 expect(button).to_be_enabled()
 p.route("**/api/reset",lambda r:r.fulfill(json={}))
 button.click()
 p.get_by_role("heading",name="Password updated").wait_for()
 assert 'fixture' not in p.url and not p.evaluate(measure)
 p.locator('main').get_by_role("button",name="Sign in",exact=True).click()
 p.locator("dialog input[name=email]").wait_for()
 assert not errors,errors
 print("Recovery form, service error, retry, confirmation, sign-in and narrow layout passed")
 b.close()
