"""Measure Chrome-reported playback stats under live Dual load."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
    for rate in [44100,48000]:
        p=browser.new_page()
        p.add_init_script('window.AudioContext=class extends AudioContext {constructor(){super({sampleRate:'+str(rate)+'});window.ac=this}}')
        p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
        p.click('#start')
        p.wait_for_function("document.querySelector('#status').textContent==='Ready'")
        p.evaluate("""()=>{for(const id of ['chorus','reverb']){
          const el=document.getElementById(id)
          el.value=50
          el.dispatchEvent(new Event('input'))
        }}""")
        for count in map(int, os.getenv('NOTES','1,4,8,16').split(',')):
            assert 1 <= count <= 16
            p.click('#panic')
            p.evaluate("""n=>{for(let i=0;i<n;i++)document.body.dispatchEvent(
              new KeyboardEvent('keydown',{bubbles:true,key:'awsedftgyhujk'[i%13],code:'Test'+i}))}""",count)
            p.wait_for_function("n=>document.querySelectorAll('#keys .down').length===Math.min(n,13)", arg=count)
            p.wait_for_timeout(600)
            p.evaluate('ac.playbackStats.resetLatency()')
            start=p.evaluate('ac.playbackStats.toJSON()')
            p.wait_for_timeout(int(os.getenv('DURATION_MS','10000')))
            end=p.evaluate('ac.playbackStats.toJSON()')
            print(rate,count,end['underrunEvents']-start['underrunEvents'],end['averageLatency'],end['totalDuration']-start['totalDuration'],flush=True)
        p.close()
