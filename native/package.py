"""Package a local x86-64 Release build, then revalidate extracted binaries."""
import argparse
import hashlib
from pathlib import Path
import platform
import shutil
import subprocess
import sys
import tarfile
import tempfile
import zipfile

parser = argparse.ArgumentParser()
for arg in ('build', 'sdk', 'miniaudio', 'destination'):
    parser.add_argument(arg, type=Path)
args = parser.parse_args()
windows = sys.platform == 'win32'
if (not windows and sys.platform != 'linux') or platform.machine().lower() not in ('x86_64','amd64'):
    parser.error('Run on Windows or Linux x86-64')
system = 'windows' if windows else 'linux'
suffix = '.exe' if windows else ''
build = args.build.resolve()
exe = build / 'Release' if windows else build
name = 'FUUB-DX-1-0.4.0-preview-' + system + '-x64'
archive = name + ('.zip' if windows else '.tar.gz')
bundle = Path('Fuub.vst3')
binary = 'x86_64-win/Fuub.vst3' if windows else 'x86_64-linux/Fuub.so'
standalone = 'FuubStandalone' + suffix
validator = build / 'bin/Release' / ('validator' + suffix)
source = Path(__file__).resolve().parent

def run(*cmd):
    result = subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    return result.stdout.decode('utf-8', errors='replace')

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

if digest(args.miniaudio / 'miniaudio.h') != '7e4f3f13c8fe66df2080ac3dd12a89193e3c2463cb7f067c798abd7331cd8ee6':
    raise ValueError('miniaudio version mismatch')

with tempfile.TemporaryDirectory() as work:
    root = Path(work) / name
    root.mkdir()
    contents = root / bundle / 'Contents'
    for item in (binary,'Resources/moduleinfo.json'):
        (contents / item).parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(build / 'VST3/Release' / bundle / 'Contents' / item, contents / item)
    shutil.copy2(exe / standalone, root / standalone)
    shutil.copyfile(source / 'INSTALL.md', root / 'INSTALL.md')
    notices = root / 'notices'
    notices.mkdir()
    shutil.copyfile(Path(__file__).parent / "ui" / "FONT-LICENSE.txt", notices / "panel-font.txt")
    for part in ('','base','cmake','pluginterfaces','public.sdk'):
        shutil.copyfile(args.sdk / part / 'LICENSE.txt', notices / ((part or 'vst3sdk')+'.txt'))
    shutil.copyfile(args.miniaudio / 'LICENSE', notices / 'miniaudio.txt')
    listing = run(root / standalone,'--list')
    if len(listing.splitlines()) != 138:
        raise ValueError('Unexpected parameter count')
    (root / 'PARAMETERS.txt').write_text(listing,encoding='utf-8',newline='')
    manifest = {f.relative_to(root):digest(f) for f in root.rglob('*') if f.is_file()}
    (root / 'SHA256SUMS').write_text(''.join(f'{manifest[p]}  {p.as_posix()}\n' for p in sorted(manifest)),encoding='utf-8')
    packed = Path(work) / archive
    unpack = Path(work) / 'verify'
    if windows:
        with zipfile.ZipFile(packed,'w',zipfile.ZIP_DEFLATED) as z:
            for file in sorted(root.rglob('*')):
                if file.is_file():
                    z.write(file,file.relative_to(root.parent))
        with zipfile.ZipFile(packed) as z:
            z.extractall(unpack)
    else:
        with tarfile.open(packed,'w:gz') as tar:
            tar.add(root,arcname=name)
        with tarfile.open(packed) as tar:
            tar.extractall(unpack,filter='data')
    extracted = unpack / name
    for path,expected in manifest.items():
        if digest(extracted / path) != expected:
            raise ValueError(f'Corrupt archive member {path}')
    if (extracted / 'PARAMETERS.txt').read_bytes().splitlines() != listing.encode('utf-8').splitlines():
        raise ValueError('Extracted parameter list differs from standalone output')
    print(run(extracted / standalone,'--self-test').strip())
    result = run(validator,extracted / bundle)
    if '47 tests passed, 0 tests failed' not in result:
        raise RuntimeError(result[-1500:])
    print('PASS extracted VST3 47/47 and package integrity')
    args.destination.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(packed,args.destination / archive)
    print(digest(packed), archive)
