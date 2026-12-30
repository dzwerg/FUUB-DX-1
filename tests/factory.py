from playwright.sync_api import sync_playwright
import os

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
    p=browser.new_page()
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
    p.wait_for_selector('#sound')
    assert p.locator('#sound option').count()==129
    p.click('#prevSound')
    assert p.input_value('#sound')=='128' and p.input_value('#mode')=='Split'
    p.click('#nextSound')
    assert p.input_value('#sound')=='1' and p.input_value('#mode')=='Single'
    p.select_option('#category','Bass')
    p.click('#nextSound')
    assert p.input_value('#sound')=='17'
    p.click('summary')
    p.click('#save')
    p.select_option('#mode','Dual')
    p.select_option('#category','User')
    p.click('#nextSound')
    assert p.input_value('#mode')=='Single'
    assert not errors,errors
    print('PASS Studio factory navigation and user slot')
