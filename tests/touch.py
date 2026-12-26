"""Emulated Chrome touch only. Does not verify physical iPad playback."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
    p=browser.new_page(viewport={'width':768,'height':1024},has_touch=True,is_mobile=True)
    p.set_default_timeout(4000)
    p.add_init_script('window.AudioContext=class extends AudioContext {constructor(){super();window.ac=this}}')
    p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
    p.tap('#start')
    p.wait_for_function("document.querySelector('#status').textContent==='Ready'")
    p.locator('#keys').scroll_into_view_if_needed()
    cdp=p.context.new_cdp_session(p)
    def touch(kind,points):
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=points))
    def point(i):
        b=p.locator('#keys button').nth(i).bounding_box()
        return dict(x=b['x']+b['width']/2,y=b['y']+100,id=i+1)
    a,b=point(0),point(4)
    touch('Start',[a])
    touch('Start',[a,b])
    p.wait_for_function("document.querySelectorAll('.down').length===2")
    touch('Cancel',[])
    p.wait_for_function("!document.querySelector('.down')")
    touch('Start',[a])
    p.evaluate('ac.suspend()')
    p.wait_for_function("!document.querySelector('.down')")
    touch('End',[])
    p.tap('#start')
    p.wait_for_function("ac.state==='running'")
    print('PASS emulated two-touch chord, cancellation, suspend and resume')
    # Some virtual keyboards omit code. Two different pitches must still
    # own independent note IDs, including release after a modifier change.
    def key(kind,letter):
        p.evaluate("""([kind,key])=>document.body.dispatchEvent(
            new KeyboardEvent('key'+kind,{key,bubbles:true}))""",[kind,letter])
    key('down','a')
    key('down','d')
    assert p.locator('#keys .down').count()==2, 'missing key codes collapsed a chord'
    key('up','A')
    assert p.locator('#keys .down').count()==1
    key('up','d')
    assert p.locator('#keys .down').count()==0
    # Pointer capture may be refused. A release outside must still stop the note.
    p.evaluate("""()=>{document.querySelector('#keys button').setPointerCapture=()=>{
        throw new DOMException('Unavailable','NotFoundError')
    }}""")
    for kind in ['up','cancel']:
        p.evaluate("""()=>document.querySelector('#keys button').dispatchEvent(
            new PointerEvent('pointerdown',{bubbles:true,pointerId:66,button:0}))""")
        assert p.locator('#keys .down').count()==1
        p.evaluate("""kind=>document.body.dispatchEvent(
            new PointerEvent('pointer'+kind,{bubbles:true,pointerId:66}))""",kind)
        assert p.locator('#keys .down').count()==0
    print('PASS missing key codes and rejected pointer capture')
