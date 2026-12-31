"""Disposable production UI and role checks without sending mail or contacting Google."""
from subprocess import Popen, PIPE
from playwright.sync_api import sync_playwright, expect
import os, tempfile
folder=tempfile.TemporaryDirectory()

base = 'http://127.0.0.1:3986'
env = dict(PATH=os.environ["PATH"], APP_URL='https://test.example.org', DB_FILE=folder.name+'/test.sqlite',
           NODE_ENV='production', PORT='3986', GOOGLE_CLIENT_ID='test', GOOGLE_CLIENT_SECRET='dummy')
server = Popen(['node','server.mjs'], env=env, stdout=PIPE)
try:
    assert server.stdout.readline()
    with sync_playwright() as kit:
        browser=kit.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=browser.new_page(viewport=dict(width=320,height=680))
        page.set_default_timeout(7000)
        page.goto(base+'/')
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"mobile homepage"
        page.locator('header [data-start]').click()
        dialog=page.locator('dialog')
        expect(dialog.get_by_text('Continue with Google')).to_be_visible()
        assert dialog.evaluate('d=>d.scrollWidth<=d.clientWidth+1')
        payload=dict(name='Sara Lee',email='sara@example.org',password='yellow flower bright morning',
                     confirmPassword='yellow flower bright morning')
        for change in [dict(role='admin'),dict(admin=True),dict(state={'role':'admin'}),
                       dict(name='  '),dict(email='a@@b.org'),dict(confirmPassword=''),
                       dict(password='password1234567890!',confirmPassword='password1234567890!')]:
            r=page.request.post(base+'/api/register',data={**payload,**change},headers={'Origin':env['APP_URL']})
            assert r.status==400, (r.status,change.keys())
        for key,value in payload.items():
            dialog.locator('[name='+key+']').fill(value)
        confirmation=dialog.locator('[name=confirmPassword]')
        confirmation.fill('wrong')
        expect(dialog.get_by_text('Passwords do not match.',exact=True)).to_be_visible()
        assert not dialog.locator('form').evaluate('form=>form.checkValidity()')
        confirmation.fill(payload['password'])
        assert dialog.locator('form').evaluate('form=>form.checkValidity()')
        # This HTTP fixture cannot retain a production Secure cookie.
        result=page.request.post(base+'/api/register',data=payload,headers={'Origin':env['APP_URL']})
        assert result.ok, result.status
        data=result.json()
        assert data['role']=='learner' and not data['admin'] and data['state']['name']==payload['name']
        print('Mobile registration, Google option, password feedback and role checks passed')
finally:
    server.terminate()
    server.wait()
    folder.cleanup()
