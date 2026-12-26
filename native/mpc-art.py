"""Generate fixed MPC SDK 1.2 touch page backplates. Keep all Q-Link slots."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out = Path(__file__).parent / 'mpc' / 'assets'
font = 'DejaVuSans-Bold.ttf'
import json
for page in json.loads((out.parent/'ui.json').read_text())['pages']:
    name = page['name']
    if name.endswith(('3-4','5-6')):
        continue
    accent = '#ff884e' if name.startswith('B') else '#67ebd3'
    image = Image.new('RGB', (1280,628), '#101419')
    draw = ImageDraw.Draw(image)
    for row in range(4):
        for col in range(4):
            if row*4+col>=len(page['controls']): continue
            x,y = col*320,[8,122,319,433][row]
            draw.rounded_rectangle((x+6,y+4,x+313,y+111),8,'#252c32',outline='#414951')
            draw.rectangle((x+8,y+14,x+11,y+103),accent)
    if name=='MAIN':
        for i in range(5):
            x = 68+i*22
            draw.rectangle((x,407,x+14,535),accent if i<3 else '#ff884e')
        draw.text((212,407),'FYUB DX-1',font=ImageFont.truetype(font,84),fill='#f4efe2')
        draw.text((218,507),'DATENZWERGS EDELSCHROTT',font=ImageFont.truetype(font,25),fill=accent)
        for x in range(740,1210,16):
            draw.rectangle((x,407,x+7,535),'#30363c')
    elif name.endswith('ENV'):
        draw.text((64,503),'ENGINE '+name[0],font=ImageFont.truetype(font,56),fill=accent)
        draw.text((430,525),'FYUB DX-1    /    '+name[2:],font=ImageFont.truetype(font,28),fill='#f4efe2')
    image.save(out/page['background'])

# Fixed-size touch targets. Paint the caption inside the button so it
# never intercepts touches as a separate layer.
for key in ['A','B','Everything','Chaos','FX','Algo','Filter','LFO','All','Undo']+['OP'+str(i) for i in range(1,7)]:
    paired=key in ('Everything','Chaos')
    width=134 if paired else 278
    button=Image.new('RGBA',(width,60),(0,0,0,0))
    draw=ImageDraw.Draw(button)
    accent='#ff884e' if key=='B' else '#ff6262' if key=='Chaos' else '#67ebd3'
    draw.rounded_rectangle((1,1,width-2,58),9,'#303a43',outline='#606a74',width=2)
    if key!='Undo':
        dx=width//2-34 if paired else 0
        draw.rounded_rectangle((16+dx,12,52+dx,48),6,accent)
        for x,y in [(25,21),(43,21),(34,30),(25,39),(43,39)]:
            draw.ellipse((x+dx-3,y-3,x+dx+3,y+3),'#101419')
    if paired:
        button.save(out/('Die'+key+'.png'))
        continue
    label={'All':'ALL OP','A':'RANDOM A','B':'RANDOM B'}.get(key,key.upper())
    draw.text((139 if key=='Undo' else 162,30),label,font=ImageFont.truetype(font,24),
              fill='#f4efe2',anchor='mm')
    button.save(out/('Die'+key+'.png'))
