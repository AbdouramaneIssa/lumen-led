"""Additionne les passes (une par lampe) : python assemble.py <dossier des .exr> <préfixe> <suffixe> <sortie>"""
import sys, os, numpy as np, bpy; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from post import halo
def lire(f):
    i = bpy.data.images.load(f); w, h = i.size; a = np.empty(w*h*4, np.float32); i.pixels.foreach_get(a); return np.maximum(a.reshape(h, w, 4)[::-1, :, :3], 0)
def neutre(c):   # Khronos PBR Neutral
    s, d = .8-.04, .15; x = c.min(2, keepdims=True); c = c-np.where(x < .08, x-6.25*x*x, .04); p = c.max(2, keepdims=True); e = 1-s; n = 1-e*e/np.maximum(p+e-s, 1e-6); t = c*n/np.maximum(p, 1e-6); g = 1-1/(d*(p-n)+1)
    return np.where(p < s, c, t*(1-g)+n*g)
def image(l):
    c = np.clip(neutre(l), 0, 1); c = np.where(c <= .0031308, c*12.92, 1.055*c**(1/2.4)-.055); return halo(Image.fromarray((c*255+.5).astype('uint8')), .6, .02)
d, pre, suf, out = sys.argv[1:5]; P = {k: lire(f'{os.path.abspath(d)}/{k}.exr') for k in 'nabcd'}
for nom, l in (('-nuit', P['n']*.9), ('-mi', P['n']+P['c']+P['d']), ('', sum(P.values()))): image(l).save(f'{out}/{pre}{nom}{suf}.webp', quality=78, method=6)
