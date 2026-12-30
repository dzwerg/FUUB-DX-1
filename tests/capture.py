"""Check actual browser downloads without connecting to an MPC."""
from io import BytesIO
import os
from pathlib import Path
import wave
import xml.etree.ElementTree as ET
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

def read_pcm(stream):
    with wave.open(stream, 'rb') as sound:
        assert sound.getnchannels()==1 and sound.getsampwidth()==2
        n=sound.getnframes()
        data=sound.readframes(n)
        assert len(data)==n*2
        return sound.getframerate(),memoryview(data).cast('h')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'))
    p=browser.new_page(accept_downloads=True)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(os.getenv('STUDIO','http://127.0.0.1:8111/studio/'))
    for i in range(2):
        p.click('#rec')
        p.wait_for_selector('#rec[aria-pressed=true]')
        assert p.is_disabled('#mpc')
        p.keyboard.down('a')
        p.wait_for_function("parseFloat(document.querySelector('#capture').textContent)>.3")
        p.keyboard.up('a')
        with p.expect_download() as event:
            p.click('#rec')
        wav=event.value
        assert wav.suggested_filename.endswith('.wav')
        rate,signal=read_pcm(str(wav.path()))
        assert rate>=32000 and rate*.25<len(signal)<rate*5
        assert 50<max(signal)<32767 and min(signal)<-50
        print('WAV',rate,len(signal),max(signal))
    p.select_option('#mode','Split')
    p.fill('#split','64')
    p.locator('#split').blur()
    p.click('[data-dice=everything]')
    with p.expect_download(timeout=90000) as event:
        p.click('summary')
        p.click('#mpc')
        assert p.is_disabled('#rec')
        p.select_option('#mode','Single')
    assert p.input_value('#mode')=='Single' and p.is_enabled('#rec')
    download=event.value
    name=Path(download.suggested_filename).stem
    with ZipFile(download.path()) as z:
        assert z.testzip() is None
        program=ET.fromstring(z.read(f'{name}/{name}.xpm')).find('Program')
        assert program.get('type')=='Keygroup' and program.findtext('ProgramName')==name
        groups=program.findall('Instruments/Instrument')
        assert len(groups)==int(program.findtext('KeygroupNumKeygroups'))==len(z.namelist())-1
        keys=[]
        samples=set()
        for i,g in enumerate(groups,1):
            assert int(g.get('number'))==i
            low,high=map(lambda k:int(g.findtext(k)),('LowNote','HighNote'))
            assert not low<64<=high
            keys.extend(range(low,high+1))
            layer=g.find('Layers/Layer')
            root=int(layer.findtext('RootNote'))-1
            assert low<=root<=high and max(root-low,high-root)<=1
            assert layer.findtext('KeyTrack')=='True'
            filename=layer.findtext('SampleName')
            assert filename==f'{name}-{root:03d}' and filename not in samples
            samples.add(filename)
            rate,signal=read_pcm(BytesIO(z.read(f'{name}/{filename}.wav')))
            assert rate==44100 and len(signal)==int(layer.findtext('SliceEnd'))==6*rate
            assert signal[-1]==0 and max(map(abs,signal))<=11470
            if root==60: assert max(signal)>10
        assert keys==list(range(128))
        print('PASS',browser.version,len(samples),'zones, split snapshot, CRC, PCM, keys 0-127')
    assert not errors,errors
    browser.close()
