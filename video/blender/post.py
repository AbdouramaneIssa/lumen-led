"""Halo lumineux puis export WebP : python post.py <entrée> <sortie> <taille>"""
import sys, glob, os, numpy as np
from PIL import Image, ImageFilter
def halo(im, k=.55, r=.035):
    a = np.asarray(im.convert('RGB')).astype(np.float32)/255; l = a.min(2, keepdims=True); h = Image.fromarray((np.clip((l-.72)/.28, 0, 1)*a*255).astype('uint8')); b = 0
    for m, w in ((.35, .5), (1, .3), (2.4, .2)): b = b+w*np.asarray(h.filter(ImageFilter.GaussianBlur(im.width*r*m))).astype(np.float32)/255
    return Image.fromarray((np.clip(1-(1-a)*(1-k*b), 0, 1)*255).astype('uint8'))
if __name__ == '__main__':
    for f in sorted(glob.glob(sys.argv[1]+'/*.png')): i = halo(Image.open(f)); i.thumbnail((int(sys.argv[3]),)*2, Image.LANCZOS); i.save(f'{sys.argv[2]}/{os.path.basename(f)[:-4]}.webp', quality=84, method=6)
