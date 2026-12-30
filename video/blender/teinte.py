# La lumière des lampes = pièce allumée moins pièce éteinte ; on la recolore seule, en espace linéaire.
import numpy as np
from PIL import Image
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
srg=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,0,None)**(1/2.4)-.055)
o=lambda n:lin(np.asarray(Image.open(f'img/{n}.webp').convert('RGB'),float)/255)
for m in('','-m'):
    j,n=o('piece'+m),o('piece-nuit'+m);l=np.clip(j-n,0,None)
    for nom,c in(('chaud',(1.42,.90,.40)),('froid',(.62,1.0,1.75))):
        r=np.clip(srg(n+l*np.array(c)),0,1)
        Image.fromarray((r*255).round().astype('uint8')).save(f'img/piece-{nom}{m}.webp',quality=80,method=6)
