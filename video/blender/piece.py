"""La pièce : séjour camerounais le soir.
python piece.py passes <sortie> <l> <h> <spp> [portrait]   une image par lampe (à additionner)
python piece.py film   <sortie> <l> <h> <spp> <début> <fin>   travelling, les lampes s'allument une à une"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
from produits import LIT, STEEL, DARK, W
D = os.path.dirname(os.path.abspath(__file__)); G = {k: [] for k in 'abcd'}   # lampes : a dômes, b globe, c lampadaire, d ruban
def L(g, o):
    G[g].append(o); o.visible_shadow = o.type != 'MESH'; return o
def scene():
    random.seed(3); mur = mat(S('274b93'), .85); sol = wood('6b3d20', '9a6238', .8)
    box((14, .1, 5), mur, (0, 2.6, 2.5), bevel=0); box((.1, 9, 5), mur, (-4.6, -1.5, 2.5), bevel=0); box((14, 9, .1), mat(S('dfe5ee'), .9), (0, -1.5, 3.45), bevel=0)
    for i in range(26): box((.44, 9, .05), sol, (-5.6+.45*i, -1.8, -.025), bevel=.004)
    box((14, .03, .14), mat(S('e8ecf2'), .6), (0, 2.54, .07))
    # fenêtre à lames, cour et bananier au crépuscule
    fx, fz = 3.35, 1.75; box((1.9, .02, 1.9), mat(S('2b4fa8'), 1, emit=.8, ecol=S('4a6fd0')), (fx, 2.54, fz), bevel=0); cad = mat(S('f0f3f7'), .5)
    feu = mat(S('0a1a3d'), .8)
    for a, l in ((60, .95), (85, 1.1), (110, 1), (135, .85), (35, .8), (75, .7), (100, 1.25)):
        a = math.radians(a); p = [(t*l*math.cos(a), t*l*math.sin(a)-.35*t*t*l) for t in [i/14 for i in range(15)]]; v = []; [v.extend([(x-.09*math.sin(math.pi*min(1, i/14+.05))*math.sin(a), 0, y+.09*math.sin(math.pi*min(1, i/14+.05))*math.cos(a)), (x+.09*math.sin(math.pi*min(1, i/14+.05))*math.sin(a), 0, y-.09*math.sin(math.pi*min(1, i/14+.05))*math.cos(a))]) for i, (x, y) in enumerate(p)]
        me = bpy.data.meshes.new('b'); me.from_pydata(v, [], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(14)]); add(me, feu, (fx-.1, 2.52, fz-.98))
    for x in (-.95, 0, .95): box((.07, .1, 2), cad, (fx+x, 2.5, fz))
    for z in (-.97, .97): box((1.97, .1, .07), cad, (fx, 2.5, fz+z))
    for i in range(12):
        for x in (-.475, .475): box((.86, .09, .012), mat(S('b8cbe8'), .1, trans=.6), (fx+x, 2.47, fz-.85+.155*i), (32, 0, 0), .002)
    # tenture ndop et ruban LED derrière
    t = image_mat(D+'/ndop.png'); me = bpy.data.meshes.new('t'); n = 60; X = lambda i: -.85+1.7*i/n
    me.from_pydata([(X(i), .018*math.sin(i*.75)*(1-z*.6), z*2.1) for z in (0, .5, 1) for i in range(n+1)], [], [(r*(n+1)+i, r*(n+1)+i+1, (r+1)*(n+1)+i+1, (r+1)*(n+1)+i) for r in (0, 1) for i in range(n)])
    uv = me.uv_layers.new(); 
    for lo in me.loops: co = me.vertices[lo.vertex_index].co; uv.data[lo.index].uv = ((co.x+.85)/1.7, co.z/2.1)
    add(me, t, (.75, 2.38, .82)); cable([(-.98, 2.38, 2.93), (2.48-1, 2.38, 2.93), (1.72, 2.38, 2.93)], .018, wood(), spline=False)
    for x, z, sx, sz in ((.75, 2.9, 1.6, .02), (-.08, 1.85, .02, 2), (1.58, 1.85, .02, 2)): L('d', area((x, 2.44, z), (x, 2.6, z), sx, 34, (1, .62, .3), y=sz)); 
    # chapeau juju
    ball(.1, mat(S('fff1dc'), .9), (-1.75, 2.42, 1.95)); pl = [mat(S(c), .9) for c in ('ff390c', 'ff5a2e', 'e02c04')]; ce = mat(S('fff1dc'), .9); jx, jz = -1.75, 1.95
    for k in range(900):
        a = random.uniform(0, 2*math.pi); r = .62*math.sqrt(random.random()); q = .2+.02*random.random(); h = .06+.16*(1-(r/.7)**2); m = random.choice(pl) if r > .17 else ce; w = .028; u = (math.cos(a), math.sin(a)); v = (-u[1], u[0])
        P = [(jx+u[0]*(r+t*q)+v[0]*s*w, 2.5-h-.05*math.sin(t*3)*random.uniform(.6, 1.2), jz+u[1]*(r+t*q)+v[1]*s*w) for t, s in ((0, -.3), (0, .3), (.55, 1), (1, .35), (1, -.35), (.55, -1))]
        me = bpy.data.meshes.new('p'); me.from_pydata(P, [], [(0, 1, 2, 5), (5, 2, 3, 4)]); add(me, m, smooth=0)
    # table, tabourets sculptés, vaisselle
    b = wood('4a2612', '7d4a26'); box((2.7, 1.05, .07), b, (.95, .75, .78), bevel=.025)
    for x in (-.2, 2.1): box((.09, .85, .75), b, (x, .75, .375)); 
    box((2.1, .09, .09), b, (.95, .75, .28))
    me = bpy.data.meshes.new('c'); me.from_pydata([(-.27, -.62, -.28), (.27, -.62, -.28), (-.27, -.545, 0), (.27, -.545, 0), (-.27, .56, 0), (.27, .56, 0)], [], [(0, 1, 3, 2), (2, 3, 5, 4)]); uv = me.uv_layers.new()
    for lo in me.loops: co = me.vertices[lo.vertex_index].co; uv.data[lo.index].uv = ((co.x+.27)/1.2+.02, (co.y-co.z+.62)/2.2)
    add(me, t, (.95, .75, .8225), smooth=0)
    for x, y in ((.2, -.35), (1.75, -.3), (-1.55, .2)):
        lathe([(0, .46), (.24, .46), (.26, .44), (.26, .4), (.22, .39)], b, (x, y, 0)); lathe([(.22, .06), (.25, .05), (.25, .01), (0, 0)], b, (x, y, 0)); lathe([(.12, .39), (.12, .05)], b, (x, y, 0))
        for i in range(9):
            for s in (1, -1): cable([(x+.2*math.cos(2*math.pi*i/9+s*u*.7), y+.2*math.sin(2*math.pi*i/9+s*u*.7), .05+.35*u) for u in (0, .33, .66, 1)], .021, b)
    ter = mat(S('b5532b'), .8); lathe(smooth_prof([(0, 0), (.1, 0), (.17, .08), (.19, .17), (.12, .27), (.085, .32), (.1, .36)]), ter, (1.6, .95, .82)); v = mat(S('2c7a4b'), .5)
    for i in range(16):
        a = random.uniform(0, 6.28); l = random.uniform(.18, .36); P = [(1.6+t*l*math.cos(a), .95+t*l*math.sin(a), 1.16+t*.42-(t*l)**2*.9) for t in (0, .35, .7, 1)]; cable(P, .005, v)
        for t in (.45, .6, .75, .9, 1): x, y, z = [P[0][d]+(P[-1][d]-P[0][d])*t for d in range(3)]; f = lathe([(.036*math.sin(math.pi*u/8), .1*u/8) for u in range(9)], v, (x, y, z+.05*math.sin(t*3)), (random.uniform(20, 110), 0, random.uniform(0, 360)), 10); f.scale[1] = .15
    lathe(smooth_prof([(0, 0), (.08, 0), (.17, .05), (.21, .1)]), mat(WH, .3, coat=.5), (.95, .72, .825)); [ball(.055, mat(S(c), .45), (.95+x, .72+y, .92)) for x, y, c in ((0, .06, 'f0a01c'), (.08, -.03, 'e8641c'), (-.08, -.03, 'f0b429'))]
    for x in (.33,): lathe([(0, 0), (.16, 0), (.17, .015)], mat(S('edf0f3'), .3), (x, .55, .825)); lathe([(.035, 0), (.04, .11), (.037, .11)], mat(S('cfe0f5'), .05, trans=.9), (x+.27, .75, .825))
    # plante au sol à gauche dans un panier
    pan = wood('a9713a', 'd3a263', 9); lathe(smooth_prof([(0, 0), (.2, 0), (.27, .15), (.27, .3), (.22, .4)]), pan, (-3.2, 1.7, 0))
    for i in range(12):
        a = 2*math.pi*i/12+random.uniform(-.2, .2); l = random.uniform(.55, .95); h = random.uniform(.9, 1.5); q = []
        for u in range(13): t = u/12; e = .1*math.sin(math.pi*t)**.7+.004; c = (-3.2+l*.75*t**1.4*math.cos(a), 1.7+l*.55*t**1.4*math.sin(a), .38+h*t-.55*t**3); q += [(c[0]-e*math.sin(a), c[1]+e*math.cos(a), c[2]), (c[0]+e*math.sin(a), c[1]-e*math.cos(a), c[2])]
        me = bpy.data.meshes.new('f'); me.from_pydata(q, [], [(2*j, 2*j+1, 2*j+3, 2*j+2) for j in range(12)]); add(me, v, smooth=60)
    # lampadaire
    x, y = -2.35, 1.35; lathe([(0, 0), (.2, 0), (.2, .025), (.02, .03), (.02, 1.45)], mat(S('d7dde6'), .3, .8), (x, y, 0)); ab = opale(.95, (1, .74, .45, 1)); L('c', lathe([(.3, 1.35), (.2, 1.75)], ab, (x, y, 0))); L('c', ball(.07, LIT(20), (x, y, 1.5))); L('c', point((x, y, 1.5), 60, WARM, .1))
    # suspensions
    def dome(x, y, z, r, k, p, c=OR):
        o = smooth_prof([(.86, 0), (.84, .12), (.7, .38), (.42, .6), (.16, .68), (.1, .7)]); lathe([(a*r, h*r) for a, h in o], mat(c, .3, coat=.5), (x, y, z)); lathe([(a*r*.97, h*r-.006) for a, h in o], mat(S('fff4e4'), .6), (x, y, z)); lathe([(.1*r, .7*r), (.1*r, .88*r), (0, .92*r)], STEEL(), (x, y, z)); cable([(x, y, z+.9*r), (x, y, 3.42)], .007, DARK(), spline=False); lathe([(.06, 3.4), (.06, 3.36), (0, 3.36)], DARK(), (x, y, 0))
        L('a', ball(.15*r, LIT(k), (x, y, z+.12*r))); L('a', point((x, y, z+.05*r), p, WARM, .15*r))
    dome(.55, .7, 1.72, .36, 26, 150); dome(1.45, .75, 1.95, .26, 26, 85, S('f2f4f7'))
    x, y, z = 2.35, .95, 2.05; L('b', ball(.24, LIT(1.3, (1, .82, .58, 1)), (x, y, z))); ball(.243, mat(S('f3f1ec'), .3), (x, y, z)).hide_render = True; G['g'] = [bpy.context.collection.objects[-1]]; lathe([(.03, .33), (.06, .3), (.065, .23)], mat(OR, .3, .2), (x, y, z)); cable([(x, y, z+.3), (x, y, 3.42)], .006, DARK(), spline=False); L('b', point((x, y, z), 60, WARM, .24))
AMB = [None]
def ambiance(): AMB[0] = [area((3.4, 1.9, 2), (.6, .3, .6), 1.4, 40, (.42, .6, 1)), area((-1, -4.4, 3), (0, 1.5, 1), 3.5, 45, (.5, .65, 1))]; world(S('24458f'), .16)
CAM = {'': ((.05, -4.9, 1.45), (.05, 1, 1.5), 28), 'portrait': ((.75, -4.6, 1.5), (.75, 1, 1.38), 33)}
if __name__ == '__main__':
    mode, out, w, h, spp = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); s = start(w, h, spp); scene(); ambiance()
    if mode == 'passes':
        camera(*CAM['portrait' if 'portrait' in sys.argv else '']); s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'
        for g in 'nabcd':
            for k in 'abcd':
                for o in G[k]: 
                    if o.type == 'MESH':
                        r = next(n for n in o.data.materials[0].node_tree.nodes if n.type == 'MAP_RANGE'); o['u'] = o.get('u', r.inputs[3].default_value); o['v'] = o.get('v', r.inputs[4].default_value); r.inputs[3].default_value = o['u']*(k == g); r.inputs[4].default_value = o['v']*(k == g)
                    else: o.hide_render = k != g
            for o in AMB[0]: o.hide_render = g != 'n'
            world(S('24458f'), .16 if g == 'n' else 0)
            for m in bpy.data.materials:   # le ciel n'éclaire que la passe d'ambiance
                p = m.node_tree and m.node_tree.nodes.get('Principled BSDF')
                if p and abs(p.inputs['Emission Strength'].default_value-.8) < .001 or m.get('ciel'): m['ciel'] = 1; p.inputs['Emission Strength'].default_value = .8 if g == 'n' else 0
            s.render.filepath = f'{out}/{g}.exr'; bpy.ops.render.render(write_still=True)
    else:
        a, b = map(int, sys.argv[6:8]); T = 168; s.cycles.adaptive_threshold = .1; s.cycles.max_bounces = 4; s.cycles.transmission_bounces = 2; cam = camera((0, 0, 0), (0, 1, 0), 30); s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 95
        base = {o: o.data.energy for k in 'abcd' for o in G[k] if o.type == 'LIGHT'}; ms = {k: [o.data.materials[0] for o in G[k] if o.type == 'MESH' and any(n.type == 'MAP_RANGE' for n in o.data.materials[0].node_tree.nodes)] for k in 'abcd'}; br = {}
        for k in ms:
            for m in ms[k]: r = next(n for n in m.node_tree.nodes if n.type == 'MAP_RANGE'); br[m] = (r, r.inputs[3].default_value, r.inputs[4].default_value)
        on = lambda f, d: (lambda t: 0 if t <= 0 else min(1, t)**.6*(1 if t > .5 else .75+.25*math.sin(t*40)))((f-d)/12)
        for f in range(a, b):
            t = f/(T-1); e = t*t*(3-2*t); P, Q = Vector((-1.7, -2.3, 1.25)), Vector((.55, -4.3, 1.5)); cam.location = P.lerp(Q, e); to = Vector((-1.2, 2, 1.65)).lerp(Vector((.35, 1, 1.45)), e); cam.rotation_euler = (to-cam.location).to_track_quat('-Z', 'Y').to_euler()
            for k, d in (('c', 15), ('d', 38), ('a', 61), ('b', 84)):
                x = on(f, d)
                for o in G[k]:
                    if o.type == 'LIGHT': o.data.energy = base[o]*x
                for m in ms[k]: r, u, v = br[m]; r.inputs[3].default_value = u*x; r.inputs[4].default_value = v*x+.02
            s.cycles.seed = f; s.render.filepath = f'{out}/{f:04d}.jpg'; bpy.ops.render.render(write_still=True)
