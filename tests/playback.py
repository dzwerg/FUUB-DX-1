"""Measure Chrome-reported playback stats under live Dual load."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
    for rate in [44100,48000]:
        p=browser.new_page()
        p.add_init_script('window.AudioContext=class extends AudioContext {constructor(){super({sampleRate:'+str(rate)+'});window.ac=this}}')
        if os.getenv('DICE'):
            p.add_init_script("""let seed=123456789
              Math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)""")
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
            if os.getenv('DICE'):
                p.click('[data-dice=everything]')
            p.click('#panic')
            p.evaluate("""n=>{for(let i=0;i<n;i++)document.body.dispatchEvent(
              new KeyboardEvent('keydown',{bubbles:true,key:'awsedftgyhujk'[i%13],code:'Test'+i}))}""",count)
            p.wait_for_function("n=>document.querySelectorAll('#keys .down').length===Math.min(n,13)", arg=count)
            p.wait_for_timeout(600)
            p.evaluate('ac.playbackStats.resetLatency()')
            start=p.evaluate('ac.playbackStats.toJSON()')
            duration=int(os.getenv('DURATION_MS','10000'))
            if os.getenv('DICE'):
                # Patch snapshots are taken on note-on. Keep the 16-note load
                # active while rolling, then retrigger one voice per second.
                for i in range(duration//1000):
                    p.click('[data-dice=everything]')
                    p.evaluate("""i=>{
                      for(const type of ['keyup','keydown'])
                        document.body.dispatchEvent(new KeyboardEvent(type,
                          {bubbles:true,key:'awsedftgyhujk'[i%13],code:'Test'+i}))
                    }""",i%count)
                    p.wait_for_timeout(1000)
            else:
                p.wait_for_timeout(duration)
            end=p.evaluate('ac.playbackStats.toJSON()')
            print(rate,count,end['underrunEvents']-start['underrunEvents'],end['averageLatency'],end['totalDuration']-start['totalDuration'],flush=True)
        p.close()
