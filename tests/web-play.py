"""Studio first gesture, interrupted audio and knob focus regression checks."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'),
                                 args=['--autoplay-policy=user-gesture-required'])
    for touch in (False, True):
        p = browser.new_page(ignore_https_errors=os.getenv('IGNORE_TLS')=='1', has_touch=touch, is_mobile=touch,
                             viewport=dict(width=768 if touch else 1366, height=768))
        p.set_default_timeout(15000)
        p.add_init_script("""const connect=AudioWorkletNode.prototype.connect
          AudioWorkletNode.prototype.connect=function(dest){
            window.meter=dest.context.createAnalyser()
            connect.call(this,meter)
            return connect.call(this,dest)
          }
          window.peak=()=>{
            const data=new Float32Array(2048)
            window.meter?.getFloatTimeDomainData(data)
            return Math.max(...data.map(Math.abs))
          }""")
        p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
        p.wait_for_selector('.dial')
        if touch:
            p.locator('#keys button').first.tap()
        else:
            p.keyboard.press('a')
        p.wait_for_function('peak()>.001')
        p.wait_for_function('peak()===0')
        p.evaluate('meter.context.suspend()')
        p.keyboard.down('a')
        p.keyboard.down('d')
        p.wait_for_function('peak()>.001')
        for dial in p.locator('.dial').all():
            if touch:
                dial.tap()
            else:
                r = dial.bounding_box()
                x,y = r['x']+r['width']/2,r['y']+r['height']/2
                p.mouse.move(x,y)
                p.mouse.down()
                p.mouse.move(x,y-12)
                p.keyboard.down('g')
                assert p.locator('#keys .down').count()==3
                p.keyboard.up('g')
                p.mouse.up()
            assert not p.locator('input:focus').count()
            p.keyboard.down('s')
            assert p.locator('#keys .down').count()==3
            p.keyboard.up('s')
        field = p.locator('#op input[type=number]').first
        field.click()
        field.fill(field.get_attribute('min'))
        field.press('Enter')
        assert not p.locator('input:focus').count()
        p.keyboard.down('g')
        assert p.locator('#keys .down').count()==3
        p.click('#panic')
        assert not p.locator('#keys .down').count()
        p.wait_for_function('peak()===0')
        print('PASS',browser.version,'touch',touch,p.locator('.dial').count(),'dials')
        p.close()

    # Keep startup pending while repeated taps and a chord arrive.
    p = browser.new_page(ignore_https_errors=os.getenv('IGNORE_TLS')=='1')
    p.set_default_timeout(15000)
    p.add_init_script("""const load=Worklet.prototype.addModule
      Worklet.prototype.addModule=async function(...args){
        await new Promise(resolve=>window.proceed=resolve)
        return load.apply(this,args)
      }
      window.events=[]
      const post=MessagePort.prototype.postMessage
      MessagePort.prototype.postMessage=function(data,...args){
        if(['on','off','panic'].includes(data?.[0])) events.push(data)
        return post.call(this,data,...args)
      }""")
    for cancel in (False,True):
        p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
        p.wait_for_selector('.dial')
        p.keyboard.press('a')
        p.keyboard.down('a')
        p.keyboard.down('d')
        p.wait_for_function('!!window.proceed')
        if cancel:
            p.click('#panic')
        p.evaluate('proceed()')
        p.wait_for_function("document.querySelector('#status').textContent==='Ready'")
        p.keyboard.up('a')
        p.keyboard.up('d')
        p.wait_for_timeout(150)
        events = p.evaluate('events')
        starts = [e[1] for e in events if e[0]=='on']
        assert len(set(starts))==(0 if cancel else 3)
        assert sorted(starts)==sorted(e[1] for e in events if e[0]=='off')
    print('PASS delayed startup, repeated pitches, chord and cancellation')
