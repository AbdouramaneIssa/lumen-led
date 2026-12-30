"""Tissu inspiré du ndop bamiléké (indigo, réserves blanches), dessiné par code : python ndop.py <fichier>"""
import sys, random, math
from PIL import Image, ImageDraw, ImageFilter
random.seed(7); W, H = 1200, 1600; im = Image.new('RGB', (W, H), '#0b1f52'); d = ImageDraw.Draw(im); C = '#e9ecf2'
def dots(x0, y0, x1, y1, st=15, r=3.6):
    n = max(1, int(math.dist((x0, y0), (x1, y1))/st))
    for i in range(n+1): x, y = x0+(x1-x0)*i/n+random.uniform(-1, 1), y0+(y1-y0)*i/n+random.uniform(-1, 1); q = r*random.uniform(.8, 1.15); d.ellipse((x-q, y-q*1.35, x+q, y+q*1.35), fill=C)
def poly(p, **k): [dots(*p[i], *p[(i+1) % len(p)], **k) for i in range(len(p))]
for r in range(8):
    for c in range(6):
        x, y, k = c*200, r*200, (r+c) % 4; poly([(x+8, y+8), (x+192, y+8), (x+192, y+192), (x+8, y+192)]); m = (x+100, y+100)
        if k == 0: [poly([(m[0], m[1]-a), (m[0]+a, m[1]), (m[0], m[1]+a), (m[0]-a, m[1])]) for a in (76, 50, 24)]
        elif k == 1: d.polygon([(m[0], m[1]-70), (m[0]+70, m[1]), (m[0], m[1]+70), (m[0]-70, m[1])], fill=C); d.polygon([(m[0], m[1]-42), (m[0]+42, m[1]), (m[0], m[1]+42), (m[0]-42, m[1])], fill='#0b1f52'); dots(m[0]-22, m[1], m[0]+22, m[1])
        elif k == 2: [dots(x+28, y+28+j*36, x+172, y+28+j*36) for j in range(5)]; dots(x+28, y+28, x+172, y+172, r=6)
        else: [d.ellipse((m[0]-a, m[1]-a, m[0]+a, m[1]+a), outline=C, width=7) for a in (72, 46)]; d.ellipse((m[0]-18, m[1]-18, m[0]+18, m[1]+18), fill=C)
im.filter(ImageFilter.GaussianBlur(1.1)).save(sys.argv[1])
