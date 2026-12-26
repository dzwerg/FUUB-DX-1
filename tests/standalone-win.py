"""Exercise the graphical standalone from a trusted local Windows package."""
from ctypes import wintypes as w
import ctypes as c
from pathlib import Path
import tempfile, subprocess, zipfile, time, os, sys

ui=c.windll.user32
ui.FindWindowExW.restype=w.HWND
ui.FindWindowExW.argtypes=[w.HWND,w.HWND,w.LPCWSTR,w.LPCWSTR]
ui.SendMessageW.argtypes=[w.HWND,w.UINT,w.WPARAM,w.LPARAM]
ui.GetWindowThreadProcessId.argtypes=[w.HWND,c.POINTER(w.DWORD)]
ui.GetClientRect.argtypes=[w.HWND,c.POINTER(w.RECT)]
with tempfile.TemporaryDirectory() as work:
    root=Path(work)
    with zipfile.ZipFile(sys.argv[1]) as archive:
        archive.extractall(root)
    exe=next(root.rglob('FuubStandalone.exe'))
    p=subprocess.Popen([exe,'--gui-test'],env=dict(os.environ,USERPROFILE=work),cwd=work)
    window=None
    try:
        for i in range(100):
            hwnd=None
            while True:
                hwnd=ui.FindWindowExW(None,hwnd,'STATIC','FYUB DX-1')
                if not hwnd: break
                pid=w.DWORD()
                ui.GetWindowThreadProcessId(hwnd,c.byref(pid))
                if pid.value==p.pid:
                    window=hwnd
                    break
            if window: break
            time.sleep(.05)
        assert window
        def click(x,y):
            size=w.RECT()
            assert ui.GetClientRect(window,c.byref(size))
            pos=round(x*size.right/1140)+(round(y*size.bottom/710)<<16)
            ui.SendMessageW(window,0x113,1,0)
            ui.SendMessageW(window,0x201,1,pos)
            ui.SendMessageW(window,0x202,0,pos)
        def save(number):
            click(780,38)
            path=root/'FYUB DX-1'/f'Slot-{number}.fuub'
            assert not path.exists()
            click(780,38)
            assert path.exists()
            raw=path.read_text().split()
            assert len(raw)==139 and raw[0]=='FUUB1'
            subprocess.run([exe,'--check-preset',path],stdout=subprocess.DEVNULL,check=True)
            return tuple(map(float,raw[1:]))
        click(225,110)
        click(400,179)
        first=save(1)
        assert first[6]==5 and first[72]==23
        click(400,179)
        click(700,37)
        click(655,40)
        assert save(2)==first
        click(965,40)
        click(655,40)
        before=save(3)
        assert before[72]==24
        click(462,110)
        click(655,40)
        after=save(4)
        assert before[6]!=after[6] and before[72]!=after[72]
        assert before[1:3]==after[1:3] and before[0]!=after[0]
        click(965,40)
        click(655,40)
        assert save(5)==before
        print('PASS extracted Win32 standalone panel, changes, save confirmation, recall and undo')
    finally:
        if window: ui.SendMessageW(window,0x10,0,0)
        else: p.terminate()
        assert p.wait(timeout=8)==0
