"""Check Contact rendering with isolated role fixtures. No real learner records."""
from playwright.sync_api import sync_playwright, expect
from pilot_url import base_url

with sync_playwright() as kit:
    browser = kit.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for role in ('owner', 'learner', 'guest'):
        p = browser.new_page(viewport=dict(width=360, height=740), is_mobile=True)
        me = {} if role=='guest' else dict(email=role+'@example.org',admin=role=='owner')
        p.route('**/api/me',lambda route: route.fulfill(json=me))
        p.route('**/api/support',lambda route: route.fulfill(json=[]))
        p.goto(base_url+'/contact')
        link = p.locator('[data-contact-login]')
        form = p.locator('#supportForm')
        if role == 'learner':
            expect(form).to_be_visible()
            expect(link).to_be_hidden()
        else:
            expect(form).to_be_hidden()
            if role == 'owner':
                expect(link).to_have_text('Open support inbox')
                expect(link).to_have_attribute('href','/app#Contact')
            else:
                expect(link).to_have_text('Sign in to message')
        if role != 'owner':
            assert 'Open support inbox' not in p.locator('body').inner_text()
        assert 'Admin panel' not in p.locator('body').inner_text()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        if role == 'owner':
            link.click()
            expect(p.get_by_text('Support inbox',exact=True)).to_be_visible(timeout=20000)
        print(role,'Contact view passed')
        p.close()
