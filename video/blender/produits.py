"""Packshots du catalogue : python produits.py <sortie> <taille> <échantillons> [noms…]   (HAUT=3.375 pour le format vertical du film)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
W = lambda: mat(S('f4f5f7'), .32, coat=.3)
STEEL = lambda: mat(S('c9ced6'), .22, 1)
DARK = lambda: mat(S('12182a'), .4)
LIT = lambda k=6, c=(1, .87, .68, 1): opale(k, c)
def screw(m, z, r=.17, n=5, up=False):
    p = []
    for i in range(n*8+1): p.append((r+.018*math.sin(i/8*2*math.pi), z+i*.0062*1.1))
    return lathe(p, m)
def ampoule(z=.28, lit=1.0, rech=False):
    lathe([(0, z-.02), (.05, z-.02), (.08, z+.03), (.16, z+.06)], DARK()); screw(STEEL(), z+.05)
    lathe(smooth_prof([(.17, z+.3), (.21, z+.34), (.27, z+.44), (.31, z+.62), (.37, z+.76), (.425, z+.84)]), mat(OR if rech else S('f4f5f7'), .32, coat=.3))
    lathe(smooth_prof([(.42, z+.84), (.468, z+.97), (.455, z+1.15), (.36, z+1.33), (.2, z+1.43), (0, z+1.46)]), LIT(lit)); point((0, -.1, z+1.1), 45, WARM, .3)
def cage(z=.72):
    c = mat(OR, .3, .3); R = [(.0, .62), (.30, .34), (.62, -.16), (.3, -.58)]; n = 6; P = lambda k, i: (R[k][0]*math.cos(2*math.pi*(i+(k == 2)*.5)/n), R[k][0]*math.sin(2*math.pi*(i+(k == 2)*.5)/n), z+R[k][1])
    for i in range(n):
        for a, b in [(P(1, i), P(1, i+1)), (P(3, i), P(3, i+1)), (P(1, i), P(2, i)), (P(1, i+1), P(2, i)), (P(2, i), P(3, i)), (P(2, i), P(3, i+1)), ((.05*math.cos(i), .05*math.sin(i), z+.62), P(1, i))]: cable([a, b], .013, c, spline=False)
    lathe([(0, z+.68), (.07, z+.68), (.08, z+.45), (.08, z+.34), (0, z+.34)], DARK()); ball(.17, LIT(7, (1, .62, .28, 1)), (0, 0, z+.12)); lathe([(.07, z+.36), (.09, z+.26), (.13, z+.2)], LIT(3, (1, .62, .28, 1))); cable([(0, 0, z+.66), (0, 0, 9)], .012, DARK(), spline=False); point((0, 0, z+.1), 55, WARM, .17)
def dome():
    z = .45; o = smooth_prof([(.86, 0), (.84, .12), (.7, .38), (.42, .6), (.16, .68), (.1, .7)])
    lathe([(r, z+h) for r, h in o], mat(OR, .28, coat=.6)); lathe([(r*.975, z+h-.012) for r, h in o], mat(WH, .5, emit=.6, ecol=(1, .8, .55, 1)))
    lathe([(.86, z), (.84, z-.004)], mat(WH, .4)); lathe([(.1, z+.7), (.1, z+.86), (.04, z+.92), (0, z+.92)], STEEL()); cable([(0, 0, z+.9), (0, 0, 9)], .014, DARK(), spline=False); ball(.17, LIT(12), (0, 0, z+.13)); point((0, 0, z+.05), 130, WARM, .17)
def globe(m=None, z=.8):
    ball(.6, LIT(.95, (1, .85, .62, 1)), (0, 0, z)); lathe([(0, z+.78), (.09, z+.78), (.15, z+.74), (.16, z+.57), (.1, z+.55)], m or mat(OR, .3, .2)); cable([(0, 0, z+.7), (0, 0, 9)], .014, DARK(), spline=False); point((0, -.1, z), 60, WARM, .6)
def ruban(sil=False):
    pcb = mat(S('fafafa'), .5); led = LIT(5, (1, .66, .3, 1) if not sil else (.75, .87, 1, 1)); cu = mat(S('d98b4a'), .3, 1); pts = []; w = .17
    for i in range(301):
        a = i/300*2*math.pi*4.3; r = .33+.052*a/(2*math.pi)*1.55; pts.append((r*math.cos(a), r*math.sin(a)))
    ex, ey = pts[-1]; a = 2*math.pi*4.3; tx, ty = -math.sin(a), math.cos(a)
    for i in range(1, 60): t = i/60*1.05; pts.append((ex+tx*t+.25*t*t, ey+ty*t-.35*t*t))
    v = [(x, y, z) for x, y in pts for z in (0, w)]; f = [(2*i, 2*i+2, 2*i+3, 2*i+1) for i in range(len(pts)-1)]; me = bpy.data.meshes.new('r'); me.from_pydata(v, [], f); o = add(me, pcb); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02 if not sil else .032
    d = 0
    for i in range(1, len(pts)-1):
        x, y = pts[i]; d += math.dist(pts[i], pts[i-1])
        if d > .085:
            d = 0; an = math.degrees(math.atan2(pts[i+1][1]-pts[i-1][1], pts[i+1][0]-pts[i-1][0])); nx, ny = math.sin(math.radians(an)), -math.cos(math.radians(an))
            box((.045, .014, .06), led, (x+nx*.022, y+ny*.022, w/2), (0, 0, an), .004); box((.016, .008, .03), cu, (x-nx*0+nx*.014, y+ny*.014, w*.88), (0, 0, an), 0)
    bpy.context.view_layer.update()
    for q in bpy.context.collection.objects:
        if q.type == 'MESH': q.matrix_world = __import__('mathutils').Matrix.Translation((-.05, 0, .6)) @ __import__('mathutils').Matrix.Rotation(math.radians(58), 4, 'X') @ q.matrix_world
    point((0, -.5, .8), 14, WARM if not sil else (.7, .85, 1), .4)
def panneau():
    a = (4, 0, -28)
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); e.location = (0, 0, .86); e.rotation_euler = [math.radians(x) for x in a]
    for o in [box((1.5, .07, 1.5), W(), bevel=.02), box((1.36, .012, 1.36), LIT(.95, (1, .97, .92, 1)), (0, -.035, 0), bevel=.004)]: o.parent = e
    l = area((-.2, -.3, .86), (-1.2, -3, .5), 1.2, 25, (1, .95, .88))
def spot(ext=False):
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); e.location = (0, 0, .82); e.rotation_euler = (math.radians(68), 0, math.radians(24)); m = STEEL() if ext else W()
    L = [lathe(smooth_prof([(.5, .02), (.54, .06), (.66, .07), (.72, .02), (.7, -.02), (.5, -.02)], 6), m), lathe([(.5, .03), (.42, -.04), (.42, -.08)], DARK()), lathe(smooth_prof([(.42, .04), (.45, .02), (.42, -.1)], 5), mat(OR, .3, .4)), lathe([(.4, .02), (.24, -.14)], mat(S('e8e8e8'), .12, 1)), lathe([(0, -.1), (.12, -.105), (.25, -.14)], LIT(14)), lathe([(.42, -.04), (.42, -.5), (.36, -.55), (0, -.55)], DARK())]
    for i in range(18): L.append(box((.02, .1, .4), DARK(), (.45*math.cos(i*math.pi/9), .45*math.sin(i*math.pi/9), -.3), (0, 0, i*20+90), .004))
    for o in L: o.parent = e
    q = point((.2, -.55, 1.0), 16, WARM, .25)
def plafonnier(dark=False):
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); e.location = (0, 0, .85); e.rotation_euler = (math.radians(66), 0, math.radians(-26))
    for o in [lathe(smooth_prof([(.6, -.14), (.76, -.13), (.8, -.06), (.8, .06), (.76, .1), (.71, .1)], 6), DARK() if dark else mat(OR, .3, .1)), lathe(smooth_prof([(.71, .09), (.66, .13), (.4, .17), (0, .18)], 8), LIT(.9, (1, .88, .7, 1)))]: o.parent = e
    point((-.3, -.9, 1), 25, WARM, .5)
def tube():
    for x, a, k in ((-.24, 24, 1), (.3, 24, 0)):
        e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); e.location = (x, -.1*k, .85); e.rotation_euler = (math.radians(8), math.radians(a+35), 0)
        for o in [lathe([(.1, -.8), (.1, .8)], LIT(1.0, (.88, .94, 1, 1)))]+[lathe([(0, s*.94), (.085, s*.94), (.105, s*.92), (.105, s*.78), (.1, s*.78)], mat(OR if k else S('dfe4ea'), .3, .4)) for s in (1, -1)]+[lathe([(0, s*1.02), (.014, s*1.02), (.014, s*.93)], STEEL(), (d, 0, 0)) for s in (1, -1) for d in (-.04, .04)]: o.parent = e
    point((0, -.9, 1), 20, (.85, .93, 1), .5)
def champignon():
    m = mat(OR, .22, coat=.7); lathe(smooth_prof([(0, 0), (.36, 0), (.38, .03), (.3, .07), (.12, .14), (.075, .3), (.07, .7), (.09, .86)]), m)
    lathe(smooth_prof([(.6, .82), (.61, .86), (.55, 1.06), (.36, 1.26), (0, 1.36)]), m); lathe(smooth_prof([(.59, .825), (.5, 1.02), (.3, 1.18), (0, 1.25)]), mat(WH, .5, emit=2.4, ecol=(1, .72, .4, 1))); lathe([(.1, .86), (.2, .9), (.2, .95), (0, .96)], LIT(9)); point((0, 0, .8), 40, WARM, .15)
def abatjour(z, r1=.42, r2=.56, h=.52):
    m = mat(S('fff3e2'), .9, emit=.35, ecol=(1, .6, .28, 1)); lathe([(r2, z), (r1, z+h)], m); lathe([(r2+.004, z), (r2+.004, z+.02)], mat(OR, .5)); lathe([(r1+.004, z+h-.02), (r1+.004, z+h)], mat(OR, .5)); ball(.11, LIT(12), (0, 0, z+.2)); point((0, 0, z+.25), 75, WARM, .12)
def lampadaire():
    w = wood()
    for i in range(3): a = math.radians(i*120+100); cable([(.05*math.cos(a), .05*math.sin(a), 1.16), (.42*math.cos(a), .42*math.sin(a), 0)], .022, w, spline=False)
    lathe([(0, 1.2), (.09, 1.2), (.09, 1.1), (0, 1.1)], mat(OR, .3, .3)); lathe([(.018, 1.1), (.018, 1.4)], STEEL()); abatjour(1.24, .32, .42, .42)
def lampetable():
    lathe(smooth_prof([(0, 0), (.24, 0), (.26, .03), (.3, .2), (.33, .38), (.24, .56), (.09, .66), (.06, .7)]), mat(BL, .2, coat=1)); lathe([(.03, .68), (.03, .95)], STEEL()); abatjour(.8)
def applique():
    box((9, .1, 9), mat(S('33457a'), .95), (0, .42, .9), bevel=0); box((.4, .3, .86), DARK(), (0, .2, .9), bevel=.03)
    for s in (1, -1):
        box((.3, .2, .01), LIT(18), (0, .2, .9+s*.432), bevel=0); l = point((0, .1, .9+s*.46), 90, WARM, .05, spot=105); l.rotation_euler = (math.radians(180 if s > 0 else 0), 0, 0)
def borne():
    d = mat(S('1c2436'), .4, .5); lathe([(0, 0), (.24, 0), (.24, .03), (.13, .04), (.13, 1.2), (0, 1.2)], d); lathe([(.105, 1.2), (.105, 1.42)], LIT(1.4)); lathe([(0, 1.42), (.15, 1.42), (.16, 1.44), (.16, 1.52), (.14, 1.54), (0, 1.54)], d); point((0, -.02, 1.31), 60, WARM, .11)
    random.seed(4); g = mat(S('2f7a3c'), .6)
    for i in range(420):
        a = random.uniform(0, 6.28); r = random.uniform(.24, .95); h = random.uniform(.08, .24)*(1.2-r*.5); x, y = r*math.cos(a), r*math.sin(a); cable([(x, y, 0), (x+random.uniform(-.03, .03), y, h*.6), (x+random.uniform(-.1, .1), y+random.uniform(-.08, .08), h)], .006, g)
def solaire():
    d = mat(S('1c2436'), .45, .4); e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); e.location = (-.42, -.1, .55); e.rotation_euler = (math.radians(-8), 0, math.radians(20)); led = LIT(9, (1, .95, .85, 1)); L = [box((.95, .16, .72), d, bevel=.04), box((.84, .02, .6), mat(S('d8dce2'), .15, 1), (0, -.075, 0), bevel=.005)]
    L += [box((.075, .02, .055), led, (-.33+.11*i, -.09, -.22+.11*j), bevel=.006) for i in range(7) for j in range(5)]+[box((.8, .1, .03), d, (0, .1, -.24+.12*i), bevel=.005) for i in range(5)]+[cable([(-.5, 0, 0), (-.54, .02, -.42), (0, .02, -.46), (.54, .02, -.42), (.5, 0, 0)], .022, mat(OR, .3, .2))]
    for o in L: o.parent = e
    p = bpy.data.objects.new('p', None); bpy.context.collection.objects.link(p); p.location = (.52, .5, .98); p.rotation_euler = (math.radians(-24), 0, math.radians(-16)); cell = mat(S('0a1f5c'), .12, .3, coat=1)
    for o in [box((1.05, .05, 1.35), STEEL(), bevel=.01)]+[box((.235, .012, .2), cell, (-.366+.244*i, -.03, -.525+.21*j), bevel=.012) for i in range(4) for j in range(6)]: o.parent = p
    cable([(.52, .5, .32), (.52, .55, 0)], .035, d, spline=False); cable([(.3, .5, .3), (.1, .3, .03), (-.1, .2, .05), (-.35, .15, .3)], .014, DARK()); point((-.6, -1, .5), 18, NEUT, .4)
P = {'bulb': (ampoule, 'b'), 'rech': (lambda: ampoule(rech=True), 'n'), 'strip': (ruban, 'n'), 'panel': (panneau, 'b'), 'spot': (spot, 'n'), 'ceil': (plafonnier, 'b'), 'tube': (tube, 'n'), 'dome': (dome, 'b'), 'globe': (globe, 'n'), 'cage': (cage, 'b'), 'mush': (champignon, 'n'), 'floor': (lampadaire, 'b'), 'table': (lampetable, 'n'), 'wall': (applique, 'n'), 'bollard': (borne, 'b'), 'stripx': (lambda: ruban(True), 'b'), 'ceilx': (lambda: plafonnier(True), 'n'), 'solar': (solaire, 'b')}
CADRE = {'bulb': (0, .96, 108), 'rech': (0, .96, 108), 'dome': (0, .95, 98), 'globe': (0, 1, 98), 'cage': (0, .84, 100), 'mush': (0, .68, 104), 'strip': (-.12, .62, 112), 'stripx': (-.12, .62, 112), 'table': (0, .66, 108), 'floor': (0, .83, 88), 'solar': (.12, .82, 92), 'wall': (0, .9, 84), 'spot': (0, .82, 104), 'panel': (0, .86, 96)}
if __name__ == '__main__':
    out, T, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    for k in sys.argv[4:] or P:
        R = float(os.environ.get('HAUT', 1)); s = start(T, int(T*R), spp); f, bg = P[k]; f()
        for o in bpy.context.collection.objects:
            if o.type == 'MESH' and any(n.type == 'MAP_RANGE' for n in o.data.materials[0].node_tree.nodes): o.visible_shadow = False
        c = S('0a3488') if bg == 'n' else S('3f63f5')
        fond(mat(c, .7)) if k != 'wall' else None
        world(c, .22); area((-3, -3.4, 4), (0, 0, .7), 2, 120); area((3.4, .4, 2.2), (0, 0, .8), .8, 150, y=3); area((0, -5, 1.2), (0, 0, .8), 3, 22)
        x, z, l = CADRE.get(k, (0, .82, 92)); camera((x, -6.3, 1.35), (x, 0, z), l*(1.1 if R > 1 else 1)).data.sensor_fit = 'HORIZONTAL'; s.render.image_settings.file_format = 'PNG'; s.render.filepath = f'{out}/{k}.png'; bpy.ops.render.render(write_still=True)
