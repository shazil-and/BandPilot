"""Disposable browser profiles for saving, lost replies and session revocation."""
import os
from subprocess import PIPE, Popen
from playwright.sync_api import sync_playwright, expect
from reflow import measure

base = "http://127.0.0.1:3958"
env = dict(PATH=os.environ["PATH"], PORT="3958", DB_FILE=":memory:")
server = Popen(["node", "server.mjs"], env=env, stdout=PIPE)
try:
    assert server.stdout.readline()
    with sync_playwright() as kit:
        browser = kit.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox"])
        page = browser.new_page(viewport={"width":390,"height":800},reduced_motion="reduce")
        page.set_default_timeout(9000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base+"/app#Practice")
        essay = page.get_by_label("Essay draft", exact=True)
        essay.fill("Preserve this unfinished paragraph.")
        page.evaluate("location.hash='Dashboard'")
        page.locator(".homeLinks").wait_for()
        page.evaluate("location.hash='Practice'")
        expect(essay).to_have_value("Preserve this unfinished paragraph.")
        page.goto(base+"/app#Test/2/practice/0")
        page.get_by_text("Start writing",exact=True).click()
        page.locator(".essay").fill("Final keystroke!")
        page.evaluate("location.hash='Dashboard'")
        page.locator(".homeLinks").wait_for()
        page.goto(base+"/app#Test/2/practice/0")
        expect(page.locator(".essay")).to_have_value("Final keystroke!")
        page.get_by_text("Submit",exact=True).click()
        page.get_by_text("Submit now",exact=True).click()
        page.get_by_text("Writing results",exact=True).wait_for()
        page.evaluate("location.hash='Dashboard'")
        page.locator(".homeLinks").wait_for()
        assert not page.evaluate("JSON.parse(localStorage.pilot).drafts['2-practice-0']")
        print("Practice and exam drafts survive fast navigation without reviving submitted work",flush=True)
        for path in ("/privacy","/terms"):
            page.goto(base+path)
            for width in (320,768,1280):
                page.set_viewport_size({"width":width,"height":760})
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.set_viewport_size({"width":320,"height":760})
        assert page.request.get(base+"/api/sessions").status==401
        credentials={"email":"tester@example.org",'password':'Pebble-Sunset-74-River','confirmPassword':'Pebble-Sunset-74-River','name':'Learner'}
        assert page.request.post(base+"/api/register",data={**credentials,"state":{"tourSeen":True}}).ok
        other = browser.new_context()
        assert other.request.post(base+"/api/login",data=credentials).ok
        another = browser.new_context()
        assert another.request.post(base+"/api/register",data={**credentials,"email":"other@example.org"}).ok
        page.goto(base+"/app#Settings")
        page.get_by_text("Signed-in sessions",exact=True).click()
        page.get_by_text("One other session is active.",exact=True).wait_for()
        assert not page.evaluate(measure)
        page.once("dialog",lambda d:d.accept())
        page.get_by_text("Sign out other sessions",exact=True).click()
        page.get_by_text("Other sessions ended.",exact=False).wait_for()
        assert other.request.get(base+"/api/sessions").status==401
        assert another.request.get(base+"/api/sessions").status==200
        assert page.request.get(base+"/api/sessions").json()=={"others":0}
        print("Public notices, narrow layout and account-scoped session controls passed",flush=True)
        # A device clock ahead of the server must not submit a saved test on reload.
        page.goto(base+"/app#Test/2/quick/0")
        page.get_by_text("Start writing",exact=True).click()
        page.locator(".essay").fill("Still working.")
        page.wait_for_timeout(550)
        page.add_init_script("const now=Date.now; Date.now=()=>now()+3600000")
        page.reload()
        page.locator(".essay").wait_for()
        page.wait_for_timeout(1250)
        expect(page.locator(".essay")).to_have_value("Still working.")
        assert page.locator(".testbar b").first.inner_text().startswith("09:")
        print("Timed writing resumes against the server clock after reload",flush=True)
        writes=[]
        def intercept(route):
            result=route.fetch()
            assert result.ok
            writes.append(result.json()["revision"])
            if len(writes)==1:
                route.abort("failed")
            else:
                route.fulfill(response=result)
        page.route("**/api/save",intercept)
        page.goto(base+"/app#Practice")
        essay.fill("Persist after a dropped response.")
        with page.expect_response(lambda response: response.url.endswith("/api/save") and response.ok):
            page.get_by_text("Save draft",exact=True).click()
        assert len(writes)==2 and writes[0]==writes[1]
        page.unroute("**/api/save",intercept)
        saved=page.request.get(base+"/api/me").json()
        assert saved["state"]["workshopDrafts"]["essay0"]=="Persist after a dropped response."
        assert page.request.post(base+"/api/save",data={**saved["state"],"name":"Different tab"},headers={"If-Match":'"'+saved["revision"]+'"'}).ok
        essay.fill("Do not overwrite the other device.")
        page.get_by_text("Save draft",exact=True).click()
        page.locator(".syncAlert").get_by_text("Download copy",exact=True).wait_for()
        assert page.request.get(base+"/api/me").json()["state"]["name"]=="Different tab"
        assert not errors, errors
        print("Lost-reply retry and real cross-tab conflict protection passed")
        browser.close()
finally:
    server.terminate()
    server.wait()
