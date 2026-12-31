"""Audio regression checks with a running BandPilot server and Chromium."""
from pilot_url import base_url
from playwright.sync_api import sync_playwright
with sync_playwright() as kit:
    b = kit.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    p = b.new_page(viewport=dict(width=1320,height=900))
    p.set_default_timeout(30000)
    failures, scripts = [], []
    p.on('pageerror',lambda e: failures.append(str(e)))
    p.on('request',lambda r: scripts.append(r.url) if r.resource_type=='script' else None)
    base=base_url+'/'
    p.goto(base)
    p.get_by_text("Explore demo",exact=True).click()
    p.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('pilot'));d.done=[];d.next=[0,0,0,0];localStorage.setItem('pilot',JSON.stringify(d))}""")
    p.reload()
    p.locator('aside [title="Practice"]').click()
    p.locator('.skill').first.click()
    p.wait_for_selector('.soundPlay')
    assert not any('/assets/paper' in uri for uri in scripts)
    def play():
        p.locator('.soundPlay').click()
        p.wait_for_function("()=>document.querySelector('main audio')?.currentTime>.2")
    for n in range(4):
        if n: p.locator('.soundList button').nth(n).click()
        assert p.locator('.listeningFields input').count()==10
        assert p.locator('main audio').get_attribute('src')=='/'+str(n)+'.mp3'
        play()
        p.get_by_label("Mute audio",exact=True).click()
        assert p.locator('main audio').evaluate('a=>a.muted')
        p.get_by_label("Unmute audio",exact=True).click()
        if n==0:
            p.get_by_label("Pause recording",exact=True).click()
            p.get_by_label("Resume recording",exact=True).click()
            p.get_by_label("Stop playback",exact=True).click()
            assert p.locator('main audio').evaluate('a=>a.paused && a.currentTime===0')
            play()
            p.locator('.listeningFields input').first.fill('14')
            p.get_by_text('Check answers',exact=True).click()
            p.locator('.correctAnswer').first.wait_for()
            p.get_by_text('Read transcript',exact=True).click()
            p.get_by_text('Try again',exact=True).click()
    p.set_viewport_size(dict(width=375,height=800))
    for n in range(24):
        p.goto(base+'#Lesson/0/'+str(n))
        p.wait_for_selector(f'main audio[src="/lessons/{n}.mp3"]',state='attached')
        assert not p.locator('button.choice').count()
        play()
        p.locator('button.choice').nth(n%2).click()
        assert p.get_by_text('Complete lesson',exact=True).is_enabled()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.goto(base+'#Skill/0')
    p.get_by_text('Timed test · 30 min',exact=True).click()
    p.get_by_text('Start listening',exact=True).click()
    p.wait_for_function("()=>document.querySelector('.examAudio progress')?.value>0")
    assert p.locator('.examAudio input').count()==1
    assert p.locator('.examAudio input').get_attribute('aria-label')=='Playback volume'
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not failures,failures
    print('4 practice recordings, scoring, 24 spoken lessons, mobile timed playback and lazy loading passed.')
