"""Use Chromium's profile zoom preference and verify actual CSS pixel ratios."""
import json
import math
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    for zoom in (1, 1.25):
        with TemporaryDirectory() as profile:
            prefs = Path(profile)/'Default'/'Preferences'
            prefs.parent.mkdir()
            prefs.write_text(json.dumps({'partition':{'default_zoom_level':{'x':math.log(zoom,1.2)}}}))
            browser = pw.chromium.launch_persistent_context(profile,ignore_https_errors=os.getenv('IGNORE_TLS')=='1',
                executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
            p = browser.pages[0]
            p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
            p.wait_for_selector('#keys button')
            for w,h in [(1920,1200),(1920,1080),(1440,900),(1366,768)]:
                p.set_viewport_size(dict(width=w,height=h))
                for fullscreen in (False,True):
                    if fullscreen:
                        p.evaluate('document.documentElement.requestFullscreen()')
                    p.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')
                    assert p.evaluate('devicePixelRatio')==zoom
                    assert p.evaluate('!!document.fullscreenElement')==fullscreen
                    assert p.evaluate("""()=>{
                      const d=document.documentElement
                      const height = selector => document.querySelector(selector).getBoundingClientRect().height
                      for(const [selector,original] of Object.entries({
                        '.routing':310,'.operator':310,'.lower':186,'#graph':212,'#plot':161
                      })){
                        if(Math.abs(height(selector)-original*.85)>.02) return false
                      }
                      if(document.querySelector('main').offsetWidth!==innerWidth) return false
                      if([...document.querySelectorAll('.dial')].some(el=>el.offsetWidth!==60 || el.offsetHeight!==60)) return false
                      return d.scrollWidth<=innerWidth && d.scrollHeight<=innerHeight &&
                        [...document.querySelectorAll('main,button,input,select,.dial,#keys')].every(el=>{
                          const r=el.getBoundingClientRect()
                          return !el.checkVisibility() || !r.width || (r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight)
                        })
                    }"""),(w,h,zoom,fullscreen)
                    if fullscreen:
                        p.evaluate('document.exitFullscreen()')
                print('PASS normal and fullscreen',w,h,zoom)
            browser.close()
