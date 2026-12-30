from pathlib import Path
Path("../release").mkdir(exist_ok=True)
from pilot_url import base_url
from playwright.sync_api import sync_playwright
with sync_playwright() as kit:
 b=kit.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
 p=b.new_page(viewport=dict(width=1320,height=900),reduced_motion="reduce")
 p.set_default_timeout(30000)
 errs=[]
 p.on("pageerror",lambda e:errs.append(str(e)))
 p.on('dialog',lambda d:d.accept())
 base=base_url+'/'
 p.goto(base+"#Dashboard");p.locator(".homeLinks").wait_for()
 p.evaluate("""()=>{let d=JSON.parse(localStorage.pilot||"{}"); d.log=[5,5.5,6].map((score,i)=>({title:"Reading sample",date:"2026-04-01",min:60,stats:{track:"Academic",timed:true,skill:1,score,parts:[{correct:3,count:13},{correct:12,count:13},{correct:13,count:14}]}}));d.next=[8,8,8,8];d.done=[];localStorage.pilot=JSON.stringify(d)}""")
 p.reload()
 def route(name):p.goto(base+'#'+name)
 def click(t):p.locator('main').get_by_text(t,exact=True).first.click()
 p.locator('button.desktop').click()
 assert not p.locator('.navGroup .group').last.is_visible()
 p.screenshot(path='../release/collapsed.png')
 p.locator('button.desktop').click()
 assert p.locator('.navGroup .group').last.is_visible()
 route('Progress')
 p.locator('.evidence').wait_for()
 assert p.locator('.evidence strong').nth(1).inner_text()=='5.5'
 p.screenshot(path='../release/ready.png')
 click('Keep current plan')
 click('Update my plan')
 assert p.evaluate('JSON.parse(localStorage.pilot).focus')==1
 route('Study%20plan')
 p.get_by_text('Start lesson',exact=True).first.wait_for()
 for w in [320,390,1051,1330]:
  p.set_viewport_size(dict(width=w,height=820))
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
 route('Practice')
 area=p.get_by_label('Essay draft')
 for text in ['first version','later version']:
  area.fill(text)
  click('Save draft')
 p.locator('.workshop summary').last.click()
 click('Restore this version')
 assert area.input_value()=='first version'
 route('Lesson/1/8')
 notes=p.get_by_label("Lesson notes")
 for t in ['first note','second note']:
  notes.fill(t);notes.blur()
 p.locator('.versionBox summary').last.click()
 click('Restore this version')
 assert notes.input_value()=='first note'
 route('Mock%20tests')
 p.locator('.equipment summary').click()
 click('Check connection')
 p.get_by_text('ms ·',exact=False).first.wait_for()
 p.locator('.equipment audio').first.evaluate('a=>a.play()')
 click('Record answer')
 p.wait_for_timeout(850)
 click('Stop recording')
 p.locator('.equipment audio').nth(1).wait_for()
 click('Discard clip')
 p.screenshot(path='../release/device.png')
 p.set_viewport_size(dict(width=320,height=720))
 assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
 route('Study%20library')
 p.locator('.shelfGrid').wait_for()
 assert p.locator('.shelfGrid article').count()==25
 p.goto(base+'ielts')
 p.locator('.grid a').first.click()
 p.locator('.grid a').first.click()
 p.locator("article blockquote").wait_for()
 assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
 assert not errs,errs
 print('Sidebar, readiness, replan, version restore, device checks, library and public lessons passed')
