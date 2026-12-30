"""Check profile upgrades, the beginner path, stage milestones and calendar export."""
from pilot_url import base_url
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as kit:
    b=kit.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page(viewport={'width':1340,'height':920})
    base=base_url+'/'
    p.set_default_timeout(30000)
    errs=[]
    p.on("pageerror",lambda e:errs.append(str(e)))
    p.goto(base)
    p.get_by_text("Explore demo",exact=True).click()
    def profile(data):
        p.evaluate("data=>localStorage.setItem('pilot',JSON.stringify(data))",dict(data,tourSeen=True,guideDone=True))
        p.goto(base+'#Dashboard')
        p.reload()
        p.wait_for_selector('.homeLinks')
    profile({'next':[0,3,0,0],'focus':1,'done':['1-0','1-1','1-2'],'saved':['Lesson/1/3'],'lessonWork':{'Lesson/1/3':{'notes':'Keep this paragraph.'}}})
    p.locator('.hero .primary').click()
    assert p.locator('.chapter h1').inner_text()=='Matching Headings'
    assert p.get_by_label('Lesson notes').input_value()=='Keep this paragraph.'
    assert p.locator('.learnTop').get_by_text('Saved',exact=True).count()==1
    p.locator('aside [title="Learn"]').click()
    p.locator('.courseTile').first.click()
    assert p.locator('.courseSpot h2').inner_text()=='First names and surnames'
    profile({'next':[0,0,0,0],'focus':1,'done':['1-8','1-9','1-10']})
    p.goto(base+'#Lesson/1/11')
    p.locator('.choice').last.click()
    p.get_by_text('Complete lesson',exact=True).click()
    assert 'Beginner' in p.locator('.stageWin').inner_text()
    p.get_by_text('Next lesson',exact=True).click()
    p.get_by_role('heading',name='Skimming a passage').wait_for()
    p.locator('aside [title="Study plan"]').click()
    p.locator('.planBudget').get_by_text('30 min',exact=True).click()
    totals=[]
    for n in range(7):
        tab=p.locator('.week button').nth(n)
        tab.click()
        mins=int(tab.locator('small').inner_text().replace('m',''))
        assert mins<=30
        totals.append(mins)
    with p.expect_download() as dl:
        p.locator('.planned').get_by_text('7 daily study reminders',exact=False).click()
    ics=dl.value.path().read_text()
    assert ics.count('BEGIN:VEVENT')==7
    assert [int(line[11:-1]) for line in ics.splitlines() if line.startswith('DURATION:PT')]==totals
    assert not errs,errs
    print('Old links, notes, new beginners, stage completion and exported week passed.')
