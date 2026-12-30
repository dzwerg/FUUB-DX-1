import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
    p=browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
    p.select_option('#sound','128')
    p.tap('#lesson')
    n=p.locator('#lessonList option').count()
    for lang in range(3):
        p.select_option('#language',index=lang)
        assert len(p.inner_text('#hint'))>15
    p.tap('#listenA')
    p.wait_for_function("document.querySelector('#status').textContent==='Ready'")
    p.tap('#listenB')
    p.evaluate("""()=>{const list=document.querySelector('#lessonList')
      for(let i=0;i<list.options.length;i++){
        list.selectedIndex=i
        list.dispatchEvent(new Event('change'))
        if(!document.querySelector('#hint').textContent)throw Error(i)
      }}""")
    p.tap('#done')
    p.tap('#lesson')
    assert p.input_value('#mode')=='Split' and p.input_value('#split')=='57'
    p.reload()
    p.tap('#lesson')
    assert p.input_value('#lessonList')==str(n-1)
    assert '✓' in p.inner_text('#done')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not p.is_visible('#bonus')
    p.evaluate('''()=>{const list=document.querySelector("#lessonList")
      for(let i=0;i<list.options.length-1;i++){
        if(!document.querySelector("#bonus").hidden)throw Error('early bonus')
        list.selectedIndex=i
        list.dispatchEvent(new Event('change'))
        document.querySelector("#done").click()
      }}''')
    assert p.is_visible('#bonus') and 'CERTIFIED ULI' in p.inner_text('#bonus')
    assert not errors,errors[:3]
    print('PASS Academy',n,'mobile lessons, language, A/B, restore, progress')
