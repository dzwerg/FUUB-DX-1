"""Verify the Pages distribution against HEAD and test its ZIP before delivery."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from subprocess import check_output, run
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import os
import shutil
import sys
import tempfile
import threading

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('destination', type=Path)
args = parser.parse_args()
if not __debug__:
    parser.error('Run with Python assertions enabled for browser checks')

def git(*args):
    return check_output(['git', *args])

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def add(archive, name, data):
    info = ZipInfo('FYUB-Web/' + name)
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    archive.writestr(info, data, compress_type=ZIP_DEFLATED)

rev = git('rev-parse', 'origin/gh-pages').decode().strip()
files = git('ls-tree', '-r', '--name-only', rev).decode().splitlines()
entry = {'index.html', 'instrument.js', 'panel.css'}
expected = entry | set(git('ls-tree', '-r', '--name-only', 'HEAD', 'studio', 'engine').decode().splitlines())
if set(files) != expected:
    raise ValueError(f'Unexpected Pages file set {set(files) ^ expected}')

with tempfile.TemporaryDirectory() as work:
    package = Path(work) / 'FYUB-DX-1-Web-0.5.0.zip'
    with ZipFile(package, 'w') as archive:
        for name in files:
            blob = git('show', rev + ':' + name)
            source = git('show', 'HEAD:' + ('preview/' if name in entry else '') + name)
            url = 'https://dzwerg.github.io/FUUB-DX-1/' + name + '?check=' + rev[:7]
            live = check_output(['curl', '--retry', '2', '--max-time', '20', '-fsSL', url])
            if not blob == source == live:
                raise ValueError(f'Pages, HEAD and live bytes differ for {name}')
            add(archive, name, blob)
        print('PASS HTTPS, repository and Pages match', len(files), 'assets', rev, flush=True)
        add(archive, 'START.txt', Path('scripts/WEB-START.txt').read_text(encoding='utf-8'))
    with ZipFile(package) as archive:
        if archive.testzip() is not None:
            raise ValueError('Web archive failed CRC verification')
        archive.extractall(work)
    handler = partial(Quiet, directory=str(Path(work) / 'FYUB-Web'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        base = f'http://127.0.0.1:{server.server_port}/'
        env = dict(os.environ, ENTRY='', ROOT=base, STUDIO=base + 'studio/', CAPTURE=work)
        env.pop('IGNORE_TLS', None)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            for test in ('branding', 'academy', 'factory', 'studio', 'panel', 'touch', 'retry', 'randomizer', 'capture'):
                run([sys.executable, f'tests/{test}.py'], env=env, check=True)
        finally:
            server.shutdown()
    args.destination.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(package, args.destination / package.name)
    print('PASS extracted Web distribution')
