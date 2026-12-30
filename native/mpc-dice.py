"""Add direct touch buttons to the existing SDK 1.2 tabs without consuming Q-Links."""
import json
from pathlib import Path
import shutil
import sys

sdk,project=map(Path,sys.argv[1:])
sys.path.insert(0,str(sdk/'tools'))
import gen_ui as ui

out=project/'build'/'FUUB - VST - FUUB DX-1'/'Plugin Skins'
params=project/'build'/'params.json'
actions={p['name']:p['index'] for p in json.loads(params.read_text())['params'][139:]}
if len(actions)!=26:
    raise RuntimeError('Refresh host_sim dump for the dice build')
# Leave space below each eight-control operator for its touch actions.
ui.SLOT_Y=[14,128,325,439]
tab=ui.tab_component
used=set()

def with_dice(page,style,extra=()):
    buttons=list(extra)
    def row(y,items,start=0):
        for i,(name,icon) in enumerate(items,start):
            paired=icon in ('Everything','Chaos')
            x=ui.SLOT_X[2 if paired else i]
            if icon=='Chaos':
                x+=144
            width=134 if paired else 278
            image='Die'+icon+'.png'
            if not (project/'assets'/image).is_file():
                raise FileNotFoundError(image)
            data=ui.button_data(image,image,1,1)
            buttons.append(ui.entry(name,'Button',data,f'{x} {y} {width} 60','No','Hide','Always',
                                    remap=[('Data','Parameter '+str(actions[name]))]))
            used.add(name)
    undo=('Undo','Undo')
    prefix='Roll '+page.name[0]+' '
    if page.name=='MAIN':
        row(151,[('Random FX','FX')],3)
        row(251,[('Random A','A'),('Random B','B'),('Everything','Everything'),undo])
        row(251,[('Random Chaos','Chaos')],2)
    elif page.name.endswith('SOUND'):
        row(247,[(prefix+'Algo','Algo'),(prefix+'Filter','Filter')])
        row(348,[(prefix+'LFO','LFO'),undo],2)
    elif page.name.endswith('ENV'):
        row(251,[(prefix+'Filter','Filter'),undo])
    else:
        first=int(page.name.split('OP')[1][0])
        for offset,y in enumerate((247,558)):
            label='OP'+str(first+offset)
            row(y,[(prefix+label,label),(prefix+'All OP','All'),undo])
    return tab(page,style,buttons)

ui.tab_component=with_dice
if ui.main(['--params',str(params),'--ui',str(project/'ui.json'),
            '--assets-dir',str(project/'assets'),'--out',str(out)]):
    raise RuntimeError('SDK touch layout failed')
if used!=set(actions):
    raise RuntimeError('Unmapped commands '+str(set(actions)-used))
for image in (project/'assets').glob('*.png'):
    shutil.copyfile(image,out/image.name)
print('PASS all touch commands mapped, original Q-Link slots retained')
