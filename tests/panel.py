"""Exercise real panel gestures and take browser screenshots."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(os.environ.get('CAPTURE','/tmp/fuub-panel'))
folder.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
    p=browser.new_page(viewport={'width':1360,'height':1000})
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
    p.wait_for_selector('#plot .point')
    def drag(selector,dx,dy):
        b=p.locator(selector).first.bounding_box()
        x,y=b['x']+b['width']/2,b['y']+b['height']/2
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x+dx,y+dy,steps=6)
        p.mouse.up()
    def capture(name):
        p.screenshot(path=str(folder/(name+'.png')),full_page=True)
    capture('Web')
    before=p.locator('#op input').first.input_value()
    drag('#op .dial',0,-32)
    assert p.locator('#op input').first.input_value()!=before
    p.click('#undo')
    assert p.locator('#op input').first.input_value()==before
    # Rejected capture must not wedge the control or commit stale drags.
    p.locator('#op .dial').first.evaluate("""node=>{
      node.setPointerCapture=()=>{throw new DOMException('Denied','NotFoundError')}
    }""")
    drag('#op .dial',0,-70)
    assert p.locator('#op input').first.input_value()!=before, 'drag failed after capture rejection'
    p.click('#undo')
    assert p.locator('#op input').first.input_value()==before
    attack=p.locator('#op [data-key=attack] input')
    old=attack.input_value()
    drag('.point',22,0)
    assert attack.input_value()!=old
    p.click('#undo')
    assert attack.input_value()==old
    for target in ['amp','contour','op']:
        p.click('[data-env='+target+']')
        assert p.locator('#plot .point').count()==4
    p.click('#B')
    for n in range(1,33):
        p.select_option('#algo',str(n))
        assert p.locator('#graph button').count()==6
    p.click('#browse')
    assert p.locator('#tiles button').count()==32
    assert p.locator('#tiles rect').count()==192
    capture('WebGallery')
    p.locator('#tiles button').first.click()
    assert p.input_value('#algo')=='1'
    p.click('#undo')
    assert p.input_value('#algo')=='32'
    p.select_option('#algo','22')
    for width in [1280,1024,900,768,480,390,375,320]:
        p.set_viewport_size(dict(width=width,height=1000))
        p.locator('.memory summary').click()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),('memory',width)
        p.locator('.memory summary').click()
        if width==768:capture('Tablet')
        if width==390:capture('Phone')
        p.click('#browse')
        assert p.locator('#gallery').evaluate('d=>d.scrollWidth<=d.clientWidth')
        assert p.locator('#tiles [aria-pressed=true] span').inner_text()=='22'
        p.click('#dismiss')
        print(width,p.evaluate('document.documentElement.scrollWidth'))
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    for n in range(1,33):
        p.select_option('#algo',str(n))
        p.locator('#graph').scroll_into_view_if_needed()
        assert p.locator('#graph button').evaluate_all("""buttons=>buttons.every(b=>{
          const rect=b.getBoundingClientRect()
          return document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)===b
        })"""),('operator target at 320px',n)
    p.select_option('#algo','22')
    p.set_viewport_size(dict(width=1280,height=1000))
    p.click('[data-env=contour]')
    p.click('#lesson')
    p.click('#next')
    capture('Teacher')
    for key,number in [('level',0),('frequency',1),('sustain',36),('decay',34),('release',5)]:
        p.select_option('#lessonList',str(number))
        assert p.locator('#op .cue').get_attribute('data-key')==key
        if key in ['sustain','decay','release']:
            assert p.locator('#plot .cue').count()==1
    p.click('#lesson')
    assert p.locator('[data-env=contour]').get_attribute('aria-pressed')=='true'
    assert p.locator('#B').get_attribute('aria-pressed')=='true'
    assert p.locator('.cue').count()==0
    assert not errors,errors
    print('PASS 32 graphs, gestures, undo, widths and teacher')
