"""Run against a local HTTP server or the published studio with Playwright."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    family = os.getenv('BROWSER','chromium')
    options = dict(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium')) if family=='chromium' else {}
    browser = getattr(pw,family).launch(**options)
    page = browser.new_page(ignore_https_errors=os.getenv('IGNORE_TLS')=='1')
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""const connect=AudioWorkletNode.prototype.connect
    AudioWorkletNode.prototype.connect=function(dest){
      window.meter=dest.context.createAnalyser()
      connect.call(this,meter)
      return connect.call(this,dest)
    }
    window.peak=()=>{
      const data=new Float32Array(2048)
      meter.getFloatTimeDomainData(data)
      return Math.max(...data.map(Math.abs))
    }""")
    page.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
    page.click('#start')
    page.wait_for_function("document.querySelector('#status').textContent==='Ready'")
    page.keyboard.down('a')
    page.wait_for_function('peak()>.001')
    print(browser.version, 'peak',page.evaluate('peak()'))
    page.keyboard.up('a')
    page.wait_for_function('peak()===0')
    page.locator('#graph button').first.click()
    def tune():
        return page.locator('#op input').first.input_value()
    old = tune()
    page.locator('#op input').first.fill('5')
    page.keyboard.press('Tab')
    assert tune()=='5'
    page.click('#B')
    assert tune()!='5'
    page.click('#A')
    page.click('#undo')
    assert tune()==old
    page.select_option('#algo','32')
    assert page.locator('#graph button').count()==6
    page.click('#toggle')
    assert page.is_hidden('#keys')
    page.click('#toggle')
    page.locator('#keys button').first.hover()
    page.mouse.down()
    page.wait_for_function('peak()>.001')
    page.keyboard.press('Escape')
    page.wait_for_function('peak()===0')
    page.mouse.up()
    page.select_option("#algo","12")
    page.click("#lesson")
    assert page.input_value("#algo")=="5"
    page.click("#next")
    assert page.input_value("#mode")=="Single"
    page.click("#lesson")
    assert page.input_value("#algo")=="12"
    page.click("#undo")
    assert page.input_value("#algo")=="32"
    page.locator('summary').last.click()
    page.evaluate("""()=>{
      window.port={id:'mock'}
      Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>({inputs:new Map([['mock',port]])})})
    }""")
    page.click('#midi')
    page.click('#learn')
    page.evaluate('port.onmidimessage({data:[176,7,127]})')
    assert page.input_value('#mix')=='100'
    page.click('#save')
    page.select_option('#algo','3')
    page.click('#load')
    assert page.input_value('#algo')=='32'
    for button,size in [('export',163),('bank',4104)]:
        with page.expect_download() as download:
            page.click('#'+button)
        payload=download.value.path().read_bytes()
        assert len(payload)==size
        # Preserve a non-default name, device channel and unused DX7 controls.
        data=bytearray(payload)
        data[2]=9
        data[6+(145 if size==163 else 118)]=90
        data[-2]=(-sum(data[6:-2]))&127
        payload=bytes(data)
        page.set_input_files('#file',dict(name='test.syx',mimeType='application/octet-stream',buffer=payload))
        page.wait_for_function("document.querySelector('#message').textContent.startsWith('Validated')")
        page.click('#import')
        assert page.input_value('#algo')=='32'
        page.click('[data-dice=everything]')
        page.click('#undo')
        page.click('#save')
        page.click('#load')
        with page.expect_download() as exported:
            page.click('#'+button)
        assert exported.value.path().read_bytes()==payload
    with page.expect_download() as save:
        page.click('#saveDesktop')
    preset=save.value.path().read_bytes()
    assert preset.startswith(b'FUUB1') and len(preset.split())==139
    page.select_option('#algo','5')
    for data,expected in [(preset[:40],'Invalid standalone preset'),(preset,'Standalone preset loaded')]:
        page.set_input_files('#desktop',dict(name='test.fuub',mimeType='text/plain',buffer=data))
        page.click('#openDesktop')
        page.wait_for_function("msg=>document.querySelector('#message').textContent===msg",arg=expected)
        assert page.input_value('#algo')==('32' if data==preset else '5')
    page.evaluate('port.onmidimessage({data:[144,60,90]})')
    page.wait_for_function('peak()>.001')
    page.evaluate('port.onmidimessage({data:[128,60,0]})')
    page.wait_for_function('peak()===0')
    for width in [375,768,1280]:
        page.set_viewport_size(dict(width=width,height=900))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    assert not errors,errors
    print('PASS audio, release, edit isolation, undo, routing, keyboard, panic and widths')
