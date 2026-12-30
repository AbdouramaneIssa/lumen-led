"""Boucle du site : les lampes s'allument une à une, puis tout s'éteint : python boucle.py <dossier des .exr> <sortie.mp4>"""
import sys, os, math, subprocess, numpy as np; sys.argv, A = [sys.argv[0], sys.argv[1], 'x', '', '.'], sys.argv
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assemble.py')).read().split("d, pre, suf")[0])
W, H, N = 1120, 652, 270
def petit(f): a = lire(f); i = [Image.fromarray(a[..., k]).resize((W, H), Image.LANCZOS) for k in range(3)]; return np.maximum(np.stack([np.asarray(x) for x in i], 2), 0)
P = {k: petit(f'{os.path.abspath(A[1])}/{k}.exr') for k in 'nabcd'}
def on(f, d): return float(np.interp(f-d, [0, 1, 3, 5, 7, 9, 14], [0, .8, .15, .9, .4, .85, 1]))*float(np.interp(f, [246, 252], [1, 0]))
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', A[2]], stdin=subprocess.PIPE); vu = {}
for f in range(N):
    k = tuple(round(on(f, d), 3) for d in (24, 54, 84, 114)); 
    if k not in vu: vu = {k: image(P['n']+P['c']*k[0]+P['d']*k[1]+P['a']*k[2]+P['b']*k[3])}
    z = 1.05-.05*math.cos(2*math.pi*f/N); w, h = W/z, H/z; x, y = (W-w)*.58, (H-h)*.45
    p.stdin.write(vu[k].resize((W, H), Image.BICUBIC, box=(x, y, x+w, y+h)).tobytes())
p.stdin.close(); p.wait()
