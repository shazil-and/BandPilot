"""Check cancellation and retry on a disposable browser profile with a delayed reply."""
from pilot_url import base_url
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page(viewport={'width':320,'height':700})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/api/me',lambda r:r.fulfill(json={'ai':True,'localAI':True,'guestAI':True,'plan':'Free'}))
    waiting=[]
    p.route('**/api/ai',lambda r:waiting.append(r))
    p.goto(base_url+'/#AI%20Tutor')
    prompt=p.get_by_label("Message tutor")
    prompt.fill("Can I use rise here?")
    with p.expect_request('**/api/ai'):
        p.get_by_label('Send',exact=True).click()
    with p.expect_event('requestfailed',predicate=lambda r:r.url.endswith('/api/ai')):
        p.get_by_label("Stop reply").click()
    assert prompt.input_value()=="Can I use rise here?"
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    waiting[0].abort()
    p.unroute('**/api/ai')
    p.route('**/api/ai',lambda r:r.fulfill(json={'text':'Use rose for past changes.'}))
    p.get_by_label('Send',exact=True).click()
    p.get_by_text("Use rose for past changes.",exact=True).wait_for()
    assert len(p.evaluate("JSON.parse(localStorage.pilot).chat"))==1
    assert not errors,errors
    print("Stop, restore draft and resend passed at 320px")
    b.close()
