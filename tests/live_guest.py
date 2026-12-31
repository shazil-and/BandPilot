"""Read-only public release tests. Uses fresh browser storage and the deployed audio."""
from time import monotonic
from playwright.sync_api import sync_playwright, expect
from pilot_url import base_url

with sync_playwright() as kit:
    browser = kit.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (390, 1366, 320, 768):
        p = browser.new_page(viewport=dict(width=width, height=820), is_mobile=width<768, has_touch=width<1024)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        def layout():
            p.evaluate('document.fonts.ready')
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), (width,p.url)
        def button(name):
            return p.get_by_role('button',name=name,exact=True)
        p.goto(base_url+'/')
        layout()
        for label, path in [('Features','/#features'),('Courses','/ielts'),('About','/about'),('Contact','/contact'),('Home','/')]:
            p.locator('header nav').get_by_text(label,exact=True).click()
            p.wait_for_url(base_url+path)
            layout()
            if label=='Contact':
                expect(p.locator('[data-contact-login]')).to_have_text('Sign in to message')
                expect(p.locator('#supportForm')).to_be_hidden()
                assert 'Admin panel' not in p.locator('body').inner_text()
        print(width,'public navigation and guest contact passed')
        p.get_by_text('Open the tutor',exact=True).click()
        expect(p.get_by_label('Message tutor')).to_be_visible(timeout=20000)
        layout()
        assert 'Groq' not in p.locator('main').inner_text()
        button('Essay structure').click()
        expect(p.locator('.chatTurn')).to_be_visible()
        expect(button('Listen')).to_be_visible()
        layout()
        print(width,'guest tutor reply and read-aloud button passed')
        if width == 390:
            p.set_viewport_size(dict(width=820,height=390))
            expect(button('Sign in for AI coaching')).to_be_visible()
            expect(p.get_by_label('Message tutor')).to_be_in_viewport()
            expect(button('Clear conversation')).to_be_in_viewport()
            layout()
            p.set_viewport_size(dict(width=width,height=820))
        button('Listen').click()
        expect(button('Pause').or_(p.get_by_text('Voice unavailable.',exact=False))).to_be_visible()
        if button('Pause').is_visible():
            button('Pause').click()
            button('Resume').click()
            button('Stop').click()
            expect(button('Listen')).to_be_visible()
            print(width,'read-aloud controls passed')
        else:
            print(width,'no system voice, read-aloud fallback passed')
        p.goto(base_url+'/app#Practice')
        p.locator('.skill').first.click()
        play=p.locator('.soundPlay')
        play.click()
        audio=p.locator('main audio')
        expect(audio).to_have_js_property('paused',False)
        def progress(start):
            deadline = monotonic()+15
            while audio.evaluate('a=>a.currentTime') < start+.25:
                assert monotonic()<deadline, 'audio stalled'
                p.wait_for_timeout(100)
        progress(0)
        button('Pause recording').click()
        assert audio.evaluate('a=>a.paused && a.currentTime>0')
        button('Resume recording').click()
        progress(audio.evaluate('a=>a.currentTime'))
        button('Stop playback').click()
        assert audio.evaluate('a=>a.paused && a.currentTime===0')
        layout()
        print(width,'live recording played, paused, resumed, reset')
        assert not errors,errors
        p.close()
