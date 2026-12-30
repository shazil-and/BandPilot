"""Course progression and guided activities. Start a disposable BandPilot server first."""
from pilot_url import base_url
from playwright.sync_api import sync_playwright
with sync_playwright() as kit:
    b=kit.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    p=b.new_page(viewport={'width':1350,'height':900})
    p.set_default_timeout(30000)
    errs=[]
    p.on('pageerror',lambda exc:errs.append(str(exc)))
    base=base_url+'/'
    p.goto(base)
    p.get_by_text("Explore demo",exact=True).click()
    def click(t): p.get_by_text(t,exact=True).first.click()
    def route(path):
        p.goto(base+'#'+path)
        p.wait_for_timeout(300)
    def state():
        return p.evaluate("JSON.parse(localStorage.getItem('pilot'))")
    p.evaluate("""()=>{let d=JSON.parse(localStorage.pilot);d.done=[];d.next=[8,8,8,8];d.sample=false;localStorage.pilot=JSON.stringify(d)}""")
    p.reload()
    p.locator('aside [title="Learn"]').click()
    p.locator('.courseTile').nth(1).click()
    click('Start lesson')
    p.locator('.teach mark').wait_for()
    assert 'Who did what?' in p.locator('.chapter').inner_text()
    click('Rebuild the example')
    pieces=p.locator('.wordPieces button')
    pieces.first.click()
    assert 'Try the phrase' in p.locator('.arrange').inner_text()
    for idx in [1,2,3,0]:pieces.nth(idx).click()
    assert 'Complete' in p.locator('.arrange').inner_text()
    p.get_by_label('Lesson notes').fill('Find a common idea.')
    p.locator('.choice').last.click()
    assert not p.locator('.finishLine .primary').is_enabled()
    p.locator('.choice').first.click()
    click('Complete lesson')
    p.locator('.lessonFinish').wait_for()
    assert 'Dashboard' not in p.url
    assert state()['done']==['1-8'] and not state()['mistakes']
    p.wait_for_timeout(350)
    p.screenshot(path='/tmp/finishlearn.png')
    click('Review lesson')
    assert p.get_by_label('Lesson notes').input_value()=='Find a common idea.'
    click('Finish review')
    assert len(state()['log'])==1
    click('Next lesson')
    p.get_by_role('heading',name="Following pronouns").wait_for()
    route('Lesson/2/4')
    p.get_by_label('Your practice response').fill('Cheaper travel helps families cover rent.')
    p.wait_for_timeout(750)
    p.reload()
    assert p.get_by_label('Your practice response').input_value().startswith('Cheaper')
    click('Compare with example')
    p.locator('.reviewTick input').check()
    click('Complete lesson')
    p.locator('.lessonFinish').wait_for()
    route('Saved')
    assert p.locator('.notebook details').count()==2
    route('Lesson/3/0')
    click('Record answer')
    p.wait_for_timeout(800)
    click('Stop recording')
    p.locator('.worked audio').wait_for()
    click('Compare with example')
    p.locator('.reviewTick input').check()
    click('Complete lesson')
    p.locator('.lessonFinish').wait_for()
    p.evaluate("""()=>{let d=JSON.parse(localStorage.pilot);d.done=Array.from({length:95},(_,n)=>Math.floor(n/24)+'-'+n%24);localStorage.pilot=JSON.stringify(d)}""")
    p.reload()
    route('Lesson/3/23')
    p.locator('.choice').nth(1).click()
    click('Complete lesson')
    p.get_by_text('Speaking course complete').wait_for()
    p.locator('.lessonFinish .primary').click()
    p.locator('.courseTile').first.wait_for()
    assert state()['done'].__len__()==96
    route('Dashboard')
    p.get_by_text('All courses complete').wait_for()
    p.evaluate("""()=>{let d=JSON.parse(localStorage.pilot);d.lessonWork['Lesson/1/8'].reviewOn='2000-01-01';localStorage.pilot=JSON.stringify(d)}""")
    p.reload()
    route('Learn')
    click('Show explanation')
    click('Remembered')
    assert state()['lessonWork']['Lesson/1/8']['reviewLevel']==1
    assert len(state()['done'])==96
    route('Learn')
    with p.expect_download() as dl:click('Download offline')
    assert dl.value.path().read_text().count('<mark>')==96
    p.set_viewport_size(dict(width=320,height=650))
    for path in ['Learn','Course/0','Skill/1','Skill/2','Skill/3','Lesson/0/0','Lesson/1/1','Lesson/2/5','Lesson/3/2','Saved','Practice']:
        route(path)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
    assert not errs,errs
    print('Progress, lesson wrap-up, notebook, draft reload, speaking practice, full completion and mobile layout passed')
