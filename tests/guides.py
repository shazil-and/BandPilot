"""Check representative public layouts and sample accessibility with a local build."""
from pilot_url import base_url
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as kit:
 b=kit.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox"])
 page=b.new_page()
 base=base_url
 page.goto(base+'/ielts')
 page.locator('.grid a').first.click()
 lesson=page.locator('.grid a').first.get_attribute('href')
 for path in ['/about','/contact','/privacy','/terms','/ielts','/ielts/reading','/ielts/library',lesson,'/ielts/study-plan','/ielts/vocabulary','/ielts/grammar','/ielts/mock-tests']:
  page.goto(base+path)
  for w in [320,768,1280]:
   page.set_viewport_size(dict(width=w,height=800))
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(path,w)
  if os.getenv('AXE_PATH'):
   page.evaluate(Path(os.environ['AXE_PATH']).read_text())
   results=page.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id)""")
   assert not results,(path,results)
  print(path,'passed',flush=True)
