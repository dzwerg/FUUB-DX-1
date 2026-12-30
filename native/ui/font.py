"""Generate coverage masks for the panel legends. Pillow + Liberation Sans Bold."""
from PIL import Image,ImageFont,ImageDraw
from pathlib import Path
import sys
font=ImageFont.truetype(sys.argv[1],28)
chars=" ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-./+:%<>!"
with Path(__file__).with_name('glyphs.inc').open('w') as f:
    print('// Panel legend masks. See FONT-LICENSE.txt',file=f)
    print('constexpr char alphabet[]="'+chars+'";',file=f)
    print('constexpr unsigned char widths[]={'+','.join(str(round(font.getlength(c))) for c in chars)+'};',file=f)
    print('constexpr unsigned char ink[][30*24]={',file=f)
    for c in chars:
        im=Image.new('L',(30,24))
        ImageDraw.Draw(im).text((0,-5),c,font=font,fill=255)
        print('{'+','.join(map(str,im.tobytes()))+'},',file=f)
    print('};',file=f)
