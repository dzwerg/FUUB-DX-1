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
ui.ClientToScreen.argtypes=[w.HWND,c.POINTER(w.POINT)]
with tempfile.TemporaryDirectory() as work:
    root=Path(work)
    with zipfile.ZipFile(sys.argv[1]) as archive:
        archive.extractall(root)
    exe=next(root.rglob('FuubStandalone.exe'))
    startup=subprocess.STARTUPINFO()
    startup.dwFlags=subprocess.STARTF_USESHOWWINDOW
    startup.wShowWindow=subprocess.SW_HIDE
    p=subprocess.Popen([exe,'--gui-test'],env=dict(os.environ,USERPROFILE=work),cwd=work,
                       creationflags=subprocess.CREATE_NEW_CONSOLE,startupinfo=startup)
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
        # Probe from a detached child. Never detach the caller's own terminal.
        probe="""import ctypes, sys
k=ctypes.WinDLL('kernel32',use_last_error=True)
attached=k.AttachConsole(int(sys.argv[1]))
sys.exit(0 if not attached and ctypes.get_last_error()==6 else 1)
"""
        subprocess.run([sys.executable,'-c',probe,str(p.pid)],check=True,
                       creationflags=subprocess.DETACHED_PROCESS)
        def click(x,y,drag_y=None):
            size=w.RECT()
            assert ui.GetClientRect(window,c.byref(size))
            point=w.POINT(round(x*size.right/1140),round(y*size.bottom/710))
            pos=point.x+(point.y<<16)
            assert ui.ClientToScreen(window,c.byref(point))
            screen=(point.x&65535)+((point.y&65535)<<16)
            hit=ui.SendMessageW(window,0x84,0,screen)  # WM_NCHITTEST
            assert hit==1, f'Expected HTCLIENT for ({x},{y}), got {hit}'
            ui.SendMessageW(window,0x113,1,0)
            ui.SendMessageW(window,0x201,1,pos)
            if drag_y is not None:
                pos=round(x*size.right/1140)+(round(drag_y*size.bottom/710)<<16)
                ui.SendMessageW(window,0x200,1,pos)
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
        click(790,491,410)
        click(655,40)
        assert save(6)[3]>before[3]
        click(965,40)
        click(655,40)
        assert save(7)==before
        print('PASS extracted Win32 hit tests, knob drag, save confirmation, recall and undo')
    finally:
        if window: ui.SendMessageW(window,0x10,0,0)
        else: p.terminate()
        assert p.wait(timeout=8)==0
