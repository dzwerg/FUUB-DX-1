"""Check the entry panel, player guide and instrument routing picker."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root=os.getenv('ROOT','http://127.0.0.1:8111/').rstrip('/')+'/'
out=Path(os.environ.get('CAPTURE','/tmp/fuub-panel'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.webkit.launch() if os.getenv('BROWSER')=='webkit' else pw.chromium.launch(
        executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
    p=browser.new_page(ignore_https_errors=os.getenv('IGNORE_TLS')=='1')
    p.set_default_timeout(7000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    for path in [os.getenv('ENTRY','preview/'),'studio/guide.html','studio/']:
        p.goto(root+path)
        assert 'FYUB DX-1' in p.title()
        assert 'DATENZWERGS' in p.locator('body').inner_text()
        for w in [1280,768,390,320]:
            p.set_viewport_size(dict(width=w,height=880))
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(path,w)
            if path==os.getenv('ENTRY','preview/') and w==1280:
                p.click('#start')
                p.wait_for_function("document.querySelector('#start').textContent==='Audio on'")
                p.keyboard.down('a')
                p.screenshot(path=str(out/'Classic.png'),full_page=True)
                p.keyboard.up('a')
                p.click('#panic')
            if path=='studio/':
                p.click('#browse')
                assert p.locator('#tiles button').count()==32
                p.locator('#tiles button').last.click()
                assert p.input_value('#algo')=='32'
    assert not errors,errors
    print('PASS',browser.version,'classic startup, branding, guide widths and Studio gallery')
