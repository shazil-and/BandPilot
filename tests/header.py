import re
from playwright.sync_api import expect
"""Check the More disclosure and search with a local production build."""
import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as kit:
 name=sys.argv[1] if len(sys.argv)>1 else 'chromium'
 b=kit.chromium.launch(executable_path=os.environ['EDGE_PATH']) if name=='edge' else kit.chromium.launch(executable_path='/usr/bin/chromium') if name=='chromium' else getattr(kit,name).launch()
 page=b.new_page(reduced_motion='reduce')
 page.set_default_timeout(12000)
 page.goto(os.getenv('BANDPILOT_TEST_URL','http://localhost:3000')+'/app#Dashboard')
 trigger=page.locator('header .morePages')
 trigger.wait_for()
 page.evaluate('()=>document.fonts.ready.then(()=>true)')
 for width in (320,360,390,480,531,600,730,768,920,1024,1051,1161,1261,1280,1340,1366,1440,1600):
  page.set_viewport_size({'width':width,'height':375 if width==730 else 800})
  trigger.click()
  page.locator('.topOptions').wait_for()
  issues=page.evaluate("""()=>{
   const q=s=>document.querySelector(s), box=s=>q(s).getBoundingClientRect(), menu=box('.topOptions'), search=box('header .search'), issues=[];
   if(menu.x<0 || menu.right>innerWidth || menu.bottom>innerHeight)issues.push('menu bounds')
   if(document.documentElement.scrollWidth>innerWidth)issues.push('page width')
   if(search.width<Math.min(85,innerWidth/4)||innerWidth>=768&&search.width<230)issues.push('search width '+search.width)
   if(!q('.searchName').offsetWidth||q('.searchName').scrollWidth>q('.searchName').clientWidth+1)issues.push('search text')
   for (const el of q('.topOptions').querySelectorAll('button'))if(el.clientWidth && el.scrollWidth>el.clientWidth+1)issues.push(el.innerText)
   return issues
  }""")
  assert not issues,(name,width,issues)
  page.keyboard.press('Escape')
  assert trigger.get_attribute('aria-expanded')=='false'
 trigger.focus()
 page.keyboard.press('ArrowDown')
 page.wait_for_selector('.topOptions button:focus')
 page.keyboard.press('ArrowDown')
 expect(page.locator(".topOptions button:focus")).to_have_text("Contact")
 page.keyboard.press('Enter')
 page.wait_for_selector('.supportPage')
 trigger.click()
 page.locator('header .search').click()
 assert not page.locator('.topOptions').count()
 field=page.locator('.findInput input[type=search]')
 field.fill('Band calculator')
 page.locator('.findPanel').get_by_text('Band calculator',exact=True).click()
 expect(page).to_have_title(re.compile("^Band calculator"))
 page.keyboard.press('Control+k')
 field.wait_for()
 print(name,'passed 18 sizes, keyboard menu and search')
 field.fill('zzzznonexistent')
 page.locator('.findPanel [role=status]').wait_for()
 field.fill('reading')
 page.keyboard.press('ArrowDown')
 page.keyboard.press('Enter')
 page.wait_for_url(re.compile("#Skill"))
 page.reload()
 for width in (1366,768,390,320):
  page.set_viewport_size({'width':width,'height':640})
  page.locator('header .search').click()
  page.get_by_text('Recent searches',exact=False).first.wait_for()
  assert page.locator('.findRow strong').first.inner_text()=='reading'
  for selector in ['.findInput','.findPanel','.accountMenu']:
   if selector=='.accountMenu':
    page.keyboard.press('Escape')
    page.locator('header .profile').click()
   box=page.locator(selector).bounding_box()
   assert box['x']>=0 and box['x']+box['width']<=width+1 and box['y']+box['height']<=641,(selector,width,box)
  page.locator('.morePages').click()
  page.locator('.topOptions#topOptions').wait_for()
  assert page.locator('.accountMenu').count()==0
  page.keyboard.press('Escape')
 page.locator('header .search').click()
 page.locator('.findTitle button').click()
 assert page.locator('.findTitle').first.inner_text().lower()=='suggested'
 page.keyboard.press('Escape')
 page.locator('header .profile').click()
 page.locator('.accountMenu').get_by_text('Profile',exact=True).click()
 page.locator('.identityCard').wait_for()
 print(name,'recent history, no matches, dropdowns and profile passed')
 b.close()
