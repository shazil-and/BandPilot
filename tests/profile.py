"""Exercise photo persistence in a disposable student account."""
import os
from subprocess import Popen, PIPE
from playwright.sync_api import sync_playwright
url='http://127.0.0.1:3961'
server=Popen(['node','server.mjs'],env={**os.environ,'PORT':'3961','DB_FILE':':memory:','LOCAL_AI':'0','OPENAI_API_KEY':''},stdout=PIPE)
try:
    assert server.stdout.readline()
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        credentials={'email':'test@example.com','password':'Pebble-Sunset-74-River','confirmPassword':'Pebble-Sunset-74-River','name':'Test Student'}
        page=b.new_page()
        page.set_default_timeout(30000)
        assert page.request.post(url+'/api/register',data={**credentials,'state':{'name':'Test Student'}}).ok
        page.goto(url+'/#Settings')
        page.get_by_text('Add photo',exact=True).click()
        page.locator('dialog input[type=file]').set_input_files(dict(name='test.png',mimeType='image/png',buffer=page.screenshot()))
        with page.expect_response(url+'/api/save') as res:
            page.get_by_text('Save photo',exact=True).click()
        assert res.value.ok
        other=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,reduced_motion="reduce")
        assert other.request.post(url+'/api/login',data=credentials).ok
        other.goto(url+"/#Profile")
        other.locator("header .portrait").wait_for()
        assert other.locator('header .portrait').get_attribute("src")==page.locator('header .portrait').get_attribute('src')
        print('Photo synced across independent logins')
        other.set_default_timeout(7000)
        other.locator("header .search").tap()
        other.locator(".findInput input").fill("Band calc")
        other.locator(".findRow").first.tap()
        other.locator("header .profile").tap()
        other.locator(".accountMenu").get_by_text(credentials["email"]).wait_for()
        with other.expect_response(url+"/api/logout") as result:
            other.locator(".accountMenu").get_by_text("Sign out",exact=True).tap()
        assert result.value.ok
        assert not other.request.get(url+"/api/me").json().get("email")
        print("Touch search, profile and sign-out passed")
        b.close()
finally:
    server.terminate()
    server.wait()
