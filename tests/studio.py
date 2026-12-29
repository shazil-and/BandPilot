"""Exercise the activity menus, calculator and reference tools in a built app."""
import os,sys
from playwright.sync_api import sync_playwright,expect
from reflow import measure
name=sys.argv[1] if len(sys.argv)>1 else "chromium"
base=os.getenv("BANDPILOT_TEST_URL","http://localhost:3000")+"/app#"
with sync_playwright() as kit:
 b=kit.chromium.launch(executable_path=os.environ['EDGE_PATH']) if name=='edge' else kit.chromium.launch(executable_path='/usr/bin/chromium') if name=='chromium' else getattr(kit,name).launch()
 errors=[]
 p=b.new_page(reduced_motion="reduce",has_touch=True,viewport=dict(width=390,height=800))
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(12000)
 p.goto(base+'Dashboard')
 p.locator('.bell').tap()
 p.locator('.noticeStatus button').tap()
 expect(p.locator('.bell')).to_have_class('bell read')
 p.locator('.streak').tap()
 expect(p.locator('.streakDays b')).to_have_count(7)
 p.keyboard.press('Escape')
 p.goto(base+'Band%20calculator')
 p.locator('.machine').wait_for()
 def key(n):p.locator('.keypad').get_by_text(n,exact=True).tap()
 key("7.0")
 expect(p.locator('output')).to_have_text("6.5")
 p.locator('.nextKey').tap()
 key("8.0")
 expect(p.locator('output')).to_have_text("7.0")
 p.locator('.goalResult summary').click()
 expect(p.locator('.goalResult .row')).to_have_count(4)
 p.locator('.consoleLine button').click()
 expect(p.locator('output')).to_have_text("6.0")
 p.goto(base+'Grammar')
 p.locator('.bank select').select_option('Causatives')
 p.locator('.patternTabs button').nth(1).tap()
 expect(p.locator('.pattern p')).to_contain_text("windows replaced")
 p.locator('.drillBody').get_by_text("repaired",exact=True).click()
 expect(p.locator('.note')).to_contain_text("Correct")
 p.locator('header .search').tap()
 p.locator('.findInput input').fill('sustainable')
 p.locator('.dictionaryJump').tap()
 p.locator('.sense').first.wait_for()
 p.get_by_label("Bookmark sustainable",exact=True).tap()
 p.reload()
 p.locator('.lexBar button').tap()
 p.locator('.dictionary').get_by_text("sustainable",exact=True).first.wait_for()
 p.locator('.lexBar input').fill("traveller")
 p.locator('.sense').first.wait_for()
 for route,selector in [('Vocabulary/dictionary','.dictionary'),('Grammar','.pattern'),('Band%20calculator','.machine'),('Dashboard','.homeLinks')]:
  p.goto(base+route)
  p.locator(selector).wait_for()
  for w in [320,390,768,1024,1366]:
   p.set_viewport_size(dict(width=w,height=700))
   if route=='Dashboard':
    for menu in ['.bell','.streak']:
     p.locator(menu).click()
     box=p.locator('.drop').bounding_box()
     assert box['x']>=0 and box['x']+box['width']<=w+1 and box['y']+box['height']<=701,(w,menu,box)
     p.keyboard.press('Escape')
   issues=p.evaluate(measure)
   assert not issues,(route,w,issues[:4])
 assert not errors,errors
 print(name,'Menus, band rounding, grammar, dictionary, bookmarks and responsive checks passed')
 b.close()
