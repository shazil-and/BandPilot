import os,uuid
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(1366,768),(390,844),(320,568),(844,390),(568,320)]:
  a=b.new_page(viewport=dict(width=w,height=h))
  errors=[]
  a.on("pageerror",lambda e:errors.append(str(e)))
  a.set_default_timeout(30000)
  base=os.environ["BANDPILOT_TEST_URL"]
  assert a.request.post(base+'/api/register',data={'email':uuid.uuid4().hex+'@example.org','password':'Pebble-Sunset-74-River','confirmPassword':'Pebble-Sunset-74-River','name':'Learner','state':{'placementLater':True}}).ok
  a.goto(base+'/#Dashboard')
  a.wait_for_selector('.walkthrough')
  def click(name):a.locator('.walkButtons').get_by_text(name,exact=True).click()
  click('Next');click('Back')
  for i in range(18):
   a.wait_for_function("n=>document.querySelector('.walkTop span')?.textContent.startsWith(n+' /')",arg=i+1)
   if i in [0,11] and w in [1366,390]:a.screenshot(path=f'/tmp/tour{w}-{i}.png')
   data=a.evaluate("""()=>{let [r,s]=['.halo','.walkPanel'].map(k=>document.querySelector(k).getBoundingClientRect());let t=document.querySelector('.walkPanel');return [r.width,r.height,Math.round(r.y), Math.round(r.bottom),Math.round(s.bottom),Math.round(t.scrollHeight-t.clientHeight),r.right>s.left&&r.left<s.right&&r.bottom>s.top&&r.top<s.bottom,document.elementFromPoint(1,1)?.tagName]}""")
   if data[0]<20 or data[2]<-2 or data[3]>h+1 or data[4]>h+1 or data[5]>1 or data[6]: errors.append((w,i,data))
   click('Next' if i<17 else 'Finish')
  a.reload();a.wait_for_selector("main")
  assert not a.locator(".walkthrough").count()
  print('Passed' if not errors else errors,w,flush=True)
  assert not errors,errors
  a.close()
 b.close()
