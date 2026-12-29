"""Verify that every option fits in a closed native select, including the arrow."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as kit:
 b=kit.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox"])
 p=b.new_page(reduced_motion="reduce")
 base=os.getenv("BANDPILOT_TEST_URL","http://localhost:3000")
 p.route('**/api/me',lambda r:r.fulfill(json={'guestAI':True,'localAI':True,'ai':True,'plan':'Free'}))
 p.goto(base+'/#Dashboard')
 failures=[]
 for r in ['AI Tutor','Mock tests','Vocabulary','Grammar','Study library','Settings','Placement test','Dashboard','Progress','Band calculator']:
  p.evaluate('r=>location.hash=encodeURIComponent(r)',r)
  p.wait_for_function('r=>document.title.startsWith(r+" ·") && document.querySelector("main")?.innerText.trim().length>0&&!document.querySelector("main .waiting")',arg=r)
  p.evaluate('()=>document.fonts.ready.then(()=>true)')
  for w in [1366,1051,871,735,600,460,390,360,320]:
   p.set_viewport_size(dict(width=w,height=780))
   result=p.evaluate("""()=>{const ctx=document.createElement('canvas').getContext('2d'),bad=[];
   for(const el of document.querySelectorAll('main select')){
    if(!el.offsetWidth)continue;
    const styles=getComputedStyle(el);
    ctx.font=styles.fontWeight+' '+styles.fontSize+' '+styles.fontFamily;
    const avail=el.clientWidth-parseFloat(styles.paddingLeft)-parseFloat(styles.paddingRight)-17;
    const widest=Array.from(el.options).map(o=>[o.label,Math.ceil(ctx.measureText(o.label).width)]).sort((a,b)=>b[1]-a[1])[0]
    if(widest&&widest[1]>avail+1)bad.push([el.getAttribute('aria-label')||el.name,...widest,avail])
   }return bad}""")
   if result:failures.append([r,w,result]);print(failures[-1],flush=True)
   if w==320 and r in ['AI Tutor','Mock tests'] and os.getenv('SHOTS'):p.screenshot(path=os.environ['SHOTS']+'/'+r+'-select.png')
 assert not failures
 print('Native dropdown sizing passed for 10 screens at 9 widths')
