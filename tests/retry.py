"""A browser can leave resume pending indefinitely if it has no output."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
    p=browser.new_page()
    p.set_default_timeout(4000)
    p.add_init_script("""const realResume=AudioContext.prototype.resume
      window.realTimeout=window.setTimeout
      window.setTimeout=(fn,delay,...args)=>realTimeout(fn,delay===8000?50:delay,...args)
      AudioContext.prototype.resume=function(){
        AudioContext.prototype.resume=realResume
        return new Promise(()=>{})
      }""")
    p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
    p.click('#start')
    p.wait_for_function("document.querySelector('#start').textContent==='Retry audio'")
    p.evaluate('window.setTimeout=realTimeout')
    p.click('#start')
    p.wait_for_function("document.querySelector('#status').textContent==='Ready'")
    print('PASS pending resume timeout and user retry')
