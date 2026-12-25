"""Generate fixed MPC SDK 1.2 touch page backplates. Keep all Q-Link slots."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out = Path(__file__).parent / 'mpc' / 'assets'
font = 'LiberationSans-Bold.ttf'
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
            x,y = col*320,row*157
            draw.rounded_rectangle((x+6,y+4,x+313,y+152),8,'#252c32',outline='#414951')
            draw.rectangle((x+8,y+14,x+11,y+142),accent)
    if name=='MAIN':
        for i in range(5):
            x = 68+i*22
            draw.rectangle((x,407,x+14,535),accent if i<3 else '#ff884e')
        draw.text((212,407),'FYUB DX-1',font=ImageFont.truetype(font,84),fill='#f4efe2')
        draw.text((218,507),'DATENZWERGS EDELSCHROTT',font=ImageFont.truetype(font,25),fill=accent)
        for x in range(740,1210,16):
            draw.rectangle((x,407,x+7,535),'#30363c')
    elif len(page['controls'])<16:
        draw.text((64,503),'ENGINE '+name[0],font=ImageFont.truetype(font,56),fill=accent)
        draw.text((430,525),'FYUB DX-1    /    '+name[2:],font=ImageFont.truetype(font,28),fill='#f4efe2')
    image.save(out/page['background'])
