"""Require both ABIs and validate the final extracted SDK archive."""
from pathlib import Path
import argparse
import shutil
import subprocess
import sys
import tempfile
import zipfile

parser=argparse.ArgumentParser()
for key in ('sdk','project','out'):
    parser.add_argument(key,type=Path)
args=parser.parse_args()
folder='FUUB - VST - FUUB DX-1'
params=args.project/'build'/'params.json'
if not params.is_file():
    raise RuntimeError('Run the host parameter dump first')

def tool(name,*argv):
    subprocess.run([sys.executable,args.sdk/'tools'/(name+'.py'),*argv],check=True)

tool('validate',args.project,'--strict')
with tempfile.TemporaryDirectory() as work:
    root=Path(work)
    tool('package',args.project,'--out',root)
    archive,=root.glob('*.zip')
    with zipfile.ZipFile(archive,'a',zipfile.ZIP_DEFLATED) as z:
        z.write(args.sdk/'LICENSE',folder+'/inMusic-LICENSE.txt')
    with zipfile.ZipFile(archive) as z:
        for path in ('INSTALL.txt','README.md',folder+'/inMusic-LICENSE.txt',
                     folder+'/VST/fuub-arm32.so',folder+'/VST/fuub-arm64.so',
                     folder+'/Plugin Skins/TUI.json',folder+'/Plugin Skins/Q-Links.json'):
            if not z.getinfo(path).file_size:
                raise RuntimeError('Empty '+path)
        z.extractall(root)
    tool('validate',root/folder,'--params',params,'--strict')
    args.out.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(archive,args.out/archive.name)
    print('PASS extracted MPC archive',archive.name)
