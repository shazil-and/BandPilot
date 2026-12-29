"""Measure individual words, clipped text and viewport overflow using Chromium."""
import os,json
from playwright.sync_api import sync_playwright
routes="Dashboard|Learn|Study plan|Practice|Mock tests|Progress|AI Tutor|Vocabulary|Grammar|Mistake book|Saved|Study library|Settings|Help center|Achievements|Band calculator|Placement test|Profile|Notifications|Plans|Contact|About|Exam resources|Course/0|Skill/0|Skill/1|Skill/2|Skill/3|Editor|Study library/Saved".split('|')
routes+=['Lesson/'+str(i)+'/'+str(j) for i in range(4) for j in (range(24) if os.getenv('FULL') else [0,10,23])]
routes+=['Test/'+str(i)+'/exam/1' for i in range(4)]
measure=r"""()=>{
const problems=[], w=document.documentElement.clientWidth
if(document.documentElement.scrollWidth>w+1)problems.push('page overflow')
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
let node;
while(node=walker.nextNode()){
 const el=node.parentElement;
 if(!node.textContent.trim()||!el.offsetWidth||el.closest('script,style,svg,select,.sr-only,.skip,.skipLink,[hidden]'))continue
 const box=el.getBoundingClientRect()
 if(box.right<1||box.left>w||box.width<3)continue
 const css=getComputedStyle(el)
 if(css.visibility==='hidden'||css.opacity==='0')continue
 const label=el.tagName+'.'+el.className+' in '+el.parentElement.className+' '+node.textContent.trim().slice(0,45)
 if(css.overflowX==='hidden' && css.textOverflow!=='ellipsis' && el.scrollWidth>el.clientWidth+3)problems.push('clip '+label)
 if(css.overflowY==='hidden' && el.scrollHeight>el.clientHeight+4)problems.push('height '+label)
 if (!el.closest('button,h1,h2,h3,h4,label,small,summary,.row,.navGroup,.wrap,b,strong,header'))continue
 const range=document.createRange()
 for(const m of node.textContent.matchAll(/[a-zA-Z]{3,}/g)){
 range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length);
 const rects=Array.from(range.getClientRects()).filter(r=>r.width>0)
 if(rects.length>1 && rects.at(-1).top>rects[0].top+6)problems.push('split '+m[0]+' '+label)
 }
}
return [...new Set(problems)]
}"""
def run():
 with sync_playwright() as kit:
  b=kit.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  p=b.new_page(reduced_motion='reduce')
  base=os.getenv("BANDPILOT_TEST_URL","http://localhost:3000")
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'/#Dashboard')
  p.locator('main').wait_for()
  if os.getenv("LONG"):p.evaluate("""()=>{let d=JSON.parse(localStorage.pilot); d.name="Alexandertesting Anne Verylongname";localStorage.pilot=JSON.stringify(d)}""");p.reload()
  count=0;bad=0
  for route in os.getenv("PAGES","|".join(routes)).split('|'):
   p.evaluate('r=>location.hash=encodeURIComponent(r)',route)
   p.wait_for_function('r=>document.title.startsWith(r+" ·") && document.querySelector("main")?.innerText.trim().length>0&&!document.querySelector("main .waiting")',arg=route.split('/')[0])
   p.evaluate('()=>document.fonts.ready.then(()=>true)')
   for width in map(int,os.getenv('WIDTHS','1366 1051 1024 871 768 601 390 360 320').split()):
    p.set_viewport_size({'width':width,'height':780})
    issues=p.evaluate(measure);count+=1
    if issues:bad+=1;print(route,width,json.dumps(issues[:8]),flush=True)
    if os.getenv('SHOTS') and width in [1366,320,871] and route in ['Dashboard','Study plan','Practice','Learn','Mock tests','Progress','AI Tutor']:p.screenshot(path=os.environ['SHOTS']+'/'+route+str(width)+'.png')
  print(count,'layouts,',bad,'flagged',errors)
  assert not bad and not errors
if __name__=='__main__':run()
