"""Run on a disposable server without hosted AI keys."""
import os
from playwright.sync_api import sync_playwright,expect
from reflow import measure
base=os.environ["BANDPILOT_TEST_URL"]+"/app#"
with sync_playwright() as kit:
 browser=kit.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox"])
 p=browser.new_page(viewport={"width":320,"height":745},reduced_motion="reduce")
 p.set_default_timeout(12000)
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.goto(base+"Lesson/1/8")
 p.locator(".choice").first.click()
 p.get_by_text("Ask about this lesson",exact=True).click()
 field=p.get_by_label("Message tutor",exact=True)
 assert "worked example" in field.input_value()
 assert not p.evaluate("JSON.parse(localStorage.pilot).chat?.length")
 assert not p.evaluate(measure)
 field.press("Enter")
 p.wait_for_function("()=>JSON.parse(localStorage.pilot).chat?.length===1")
 p.get_by_text("Return to",exact=False).first.click()
 p.locator(".choice").first.wait_for()
 p.evaluate("""()=>{const d=JSON.parse(localStorage.pilot);d.ruleReviews={0:{due:"2000-01-01",level:1}};d.mistakes=[];d.words={};d.lessonWork={};localStorage.pilot=JSON.stringify(d)}""")
 p.goto(base+"Dashboard")
 p.reload()
 p.locator(".reviewTray summary").click()
 assert not p.evaluate(measure)
 p.locator(".reviewTray button").first.click()
 p.wait_for_function("()=>decodeURIComponent(location.hash)==='#Grammar/0'")
 assert not errors,errors
 print("Lesson to tutor, explicit send, return, review queue and mobile layout passed")
 browser.close()
