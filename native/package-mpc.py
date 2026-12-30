"""Require both ABIs and validate the final extracted SDK archive."""
from pathlib import Path
import argparse
import json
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

# Stock gen_ui alone omits the direct dice actions. Fail closed even
# when the SDK would consider that older skin valid.
def check_dice(path):
    commands=json.loads(params.read_text())['params'][139:]
    if len(commands)!=26 or any(p['automatable'] for p in commands):
        raise RuntimeError('Refresh the MPC parameter dump')
    # Commands are touch targets only. Keep the 139 sound controls on
    # their existing hardware slots, including the paired operator pages.
    maps=json.loads(path.with_name('Q-Links.json').read_text())['Screen Mode Q-Links']['map']
    pages=json.loads((args.project/'ui.json').read_text())['pages']
    names=[p['name'] for p in json.loads(params.read_text())['params'][:139]]
    if len(maps)!=len(pages) or len(maps)!=11:
        raise RuntimeError('Unexpected MPC page count')
    for page,bank in zip(pages,maps):
        for slot,control in enumerate(page['controls']):
            link=13-4*(slot//4)+slot%4
            if bank['Q-Links']['Q-Link '+str(link)]!=names.index(control['param']):
                raise RuntimeError('Unexpected Q-Link binding on '+page['name'])
    data=json.loads(path.read_text(encoding='utf-8'))['pageData']
    bindings=set()
    for tab in data['tabs']:
        for entry in tab['componentDefinition']['componentsData']:
            component=entry['componentData']
            if component['type']=='Button' and component['data']['offImage'].startswith('Die'):
                for mapping in entry['handle remapping']['map']:
                    bindings.add((component['name'],mapping['value']))
    if bindings!={(p['name'],'Parameter '+str(p['index'])) for p in commands}:
        raise RuntimeError('Run native/mpc-dice.py to map all touch commands')

check_dice(args.project/'build'/folder/'Plugin Skins'/'TUI.json')
tool('validate',args.project,'--strict')
with tempfile.TemporaryDirectory() as work:
    root=Path(work)
    tool('package',args.project,'--out',root)
    archive,=root.glob('*.zip')
    with zipfile.ZipFile(archive,'a',zipfile.ZIP_DEFLATED) as z:
        z.write(args.sdk/'LICENSE',folder+'/inMusic-LICENSE.txt')
    with zipfile.ZipFile(archive) as z:
        if len([n for n in z.namelist() if n.startswith(folder+"/Presets/") and n.endswith(".xpl")])!=128:
            raise RuntimeError("Missing MPC factory presets")
        for path in ('INSTALL.txt','README.md',folder+'/inMusic-LICENSE.txt',
                     folder+'/VST/fuub-arm32.so',folder+'/VST/fuub-arm64.so',
                     folder+'/Plugin Skins/TUI.json',folder+'/Plugin Skins/Q-Links.json'):
            if not z.getinfo(path).file_size:
                raise RuntimeError('Empty '+path)
        z.extractall(root)
    check_dice(root/folder/'Plugin Skins'/'TUI.json')
    tool('validate',root/folder,'--params',params,'--strict')
    args.out.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(archive,args.out/archive.name)
    print('PASS extracted MPC archive',archive.name)
