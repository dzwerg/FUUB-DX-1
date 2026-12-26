"""Exercise the actual Studio buttons and saved state, including chained Undo."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
    p=browser.new_page(has_touch=True)
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
    p.tap('#start')
    p.wait_for_function("document.querySelector('#status').textContent==='Ready'")
    p.click('summary')
    p.select_option('#mode','Split')
    p.fill('#split','74')
    p.click('#bypass')
    p.click('#save')
    p.evaluate("""()=>{
      const k='fuub.studio.v1.1',s=JSON.parse(localStorage[k])
      s.links={7:'mix',9:'chorus'}
      localStorage[k]=JSON.stringify(s)
    }""")
    p.click('#load')
    p.click('#B')
    p.locator('#graph button').get_by_text('OP 5').click()
    def state():
        p.click('#save')
        return p.evaluate("JSON.parse(localStorage.getItem('fuub.studio.v1.1'))")
    history=[]
    assert p.locator('[data-dice]').count()==10
    for width in [1280,768,320]:
        p.set_viewport_size(dict(width=width,height=820))
        pair=p.locator('[data-dice=everything], [data-dice=chaos]')
        assert pair.all_text_contents()==['','']
        left,right=[pair.nth(i).bounding_box() for i in range(2)]
        assert left['y']==right['y'] and left['x']<right['x']
        for key in ('op','all','algo','filter','lfo','fx','A','B','everything','chaos'):
            before=state()
            history.append(before)
            p.tap('[data-dice="'+key+'"]')
            after=state()
            if key!='algo':  # A uniform draw may repeat the current algorithm.
                assert before!=after,(key,width)
            for prop in ['mode','split','links']:
                assert before[prop]==after[prop]
            assert after['links']=={'7':'mix','9':'chorus'}
            if key not in ('everything','chaos'):
                assert before['mix']==after['mix']
            if key not in ('fx','everything','chaos'):
                for prop in ['chorus','reverb','bypass']:
                    assert before[prop]==after[prop]
            if key not in ('A','everything','chaos'):
                assert before['parts']['A']==after['parts']['A']
            if key in ('fx','A'):
                assert before['parts']['B']==after['parts']['B']
            b=after['parts']['B']
            if key=='op':
                for i,op in enumerate(b['operators']):
                    assert (before['parts']['B']['operators'][i]!=op)==(i==4)
            assert p.input_value('#algo')==str(b['algorithm'])
            assert float(p.input_value('#op [data-key=level] input'))==b['operators'][4]['level']
            assert float(p.input_value('#filter [data-key=rate] input'))==b['hybrid']['rate']
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    for expected in reversed(history):
        p.tap('#undo')
        assert state()==expected
    p.click('#lesson')
    assert p.locator('[data-dice]:disabled').count()==10
    assert not errors,errors
    print('PASS',browser.version,'ten dice, touch, split, MIDI, UI and 30 Undo steps')
