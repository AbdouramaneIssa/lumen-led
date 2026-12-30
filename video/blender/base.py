"""Outils communs aux rendus 3D (Blender / bpy, moteur Cycles)."""
import bpy, math, bmesh, random
from mathutils import Vector
S = lambda h: tuple((lambda c: c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2], 16)/255) for i in (0, 2, 4)) + (1,)
OR, NV, BL, GR, WH = S('ff390c'), S('002366'), S('1f45e4'), S('edf0f3'), S('ffffff')

def start(w, h, spp):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 7; c.sample_clamp_indirect = 4
    c.caustics_reflective = c.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = w, h; s.render.resolution_percentage = 100
    s.render.use_persistent_data = True
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True
    return s

def world(col, k):
    b = bpy.context.scene.world.node_tree.nodes.get('Background'); b.inputs[0].default_value = col; b.inputs[1].default_value = k

def mat(col, rough=.45, metal=0, emit=0, trans=0, coat=0, ecol=None):
    m = bpy.data.materials.new('m'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value = col; p['Roughness'].default_value = rough; p['Metallic'].default_value = metal
    p['Transmission Weight'].default_value = trans; p['Coat Weight'].default_value = coat
    if emit: p['Emission Color'].default_value = ecol or col; p['Emission Strength'].default_value = emit
    return m

def opale(k, c):
    """Verre éclairé : plus vif au centre que sur les bords"""
    m = mat(c, .35, emit=k); n = m.node_tree; w = n.nodes.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .35; r = n.nodes.new('ShaderNodeMapRange')
    for i, v in enumerate((0, 1, k*1.1, k*.62), 1): r.inputs[i].default_value = v
    x = n.nodes.new('ShaderNodeValToRGB'); x.color_ramp.elements[0].color = c; x.color_ramp.elements[1].color = (c[0], c[1]*(.68 if c[2] < .9 else .95), c[2]*(.38 if c[2] < .9 else 1), 1)
    n.links.new(w.outputs['Facing'], x.inputs[0]); n.links.new(x.outputs[0], n.nodes['Principled BSDF'].inputs['Emission Color']); n.links.new(w.outputs['Facing'], r.inputs[0]); n.links.new(r.outputs[0], n.nodes['Principled BSDF'].inputs['Emission Strength']); return m

def wood(a='5a2f17', b='8f5a30', scale=2.2):
    m = mat(S(b), .5); n = m.node_tree; t = n.nodes.new('ShaderNodeTexNoise'); mp = n.nodes.new('ShaderNodeMapping'); co = n.nodes.new('ShaderNodeTexCoord'); r = n.nodes.new('ShaderNodeValToRGB')
    mp.inputs['Scale'].default_value = (scale, scale*9, scale*9); t.inputs['Detail'].default_value = 6
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = S(a), S(b); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68
    n.links.new(co.outputs['Object'], mp.inputs[0]); n.links.new(mp.outputs[0], t.inputs[0]); n.links.new(t.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], n.nodes['Principled BSDF'].inputs['Base Color'])
    return m

def image_mat(path, rough=.85):
    m = mat(WH, rough); n = m.node_tree; t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path)
    n.links.new(t.outputs[0], n.nodes['Principled BSDF'].inputs['Base Color']); return m

def add(me, m, loc=(0, 0, 0), rot=(0, 0, 0), smooth=35):
    o = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    if m: me.materials.append(m)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(smooth))
    return o

def lathe(prof, m, loc=(0, 0, 0), rot=(0, 0, 0), seg=96, smooth=35):
    """Solide de révolution ; prof = [(rayon, hauteur)]"""
    v, f, n = [], [], len(prof)
    for i in range(seg):
        a = 2*math.pi*i/seg; v += [(r*math.cos(a), r*math.sin(a), z) for r, z in prof]
    for i in range(seg):
        j = (i+1) % seg; f += [(i*n+k, j*n+k, j*n+k+1, i*n+k+1) for k in range(n-1)]
    me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); b = bmesh.new(); b.from_mesh(me)
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=1e-6); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    return add(me, m, loc, rot, smooth)

def smooth_prof(pts, n=10):
    """Lisse un profil (Catmull-Rom)"""
    p = [pts[0]]+list(pts)+[pts[-1]]; out = []
    for i in range(1, len(p)-2):
        for t in [k/n for k in range(n)]:
            out.append(tuple(max(0 if d == 0 else -99, .5*(2*p[i][d]+(p[i+1][d]-p[i-1][d])*t+(2*p[i-1][d]-5*p[i][d]+4*p[i+1][d]-p[i+2][d])*t*t+(3*p[i][d]-p[i-1][d]-3*p[i+1][d]+p[i+2][d])*t**3)) for d in (0, 1)))
    return out+[tuple(pts[-1])]

def box(size, m, loc=(0, 0, 0), rot=(0, 0, 0), bevel=.02):
    me = bpy.data.meshes.new('b'); b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=size, verts=b.verts)
    if bevel: bmesh.ops.bevel(b, geom=b.edges[:], offset=min(bevel, min(size)*.45), segments=4, affect='EDGES', profile=.5)
    b.to_mesh(me); b.free(); return add(me, m, loc, rot)

def cable(pts, r, m, cyc=False, loc=(0, 0, 0), rot=(0, 0, 0), spline=True):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.resolution_u = 12
    s = c.splines.new('BEZIER' if spline else 'POLY'); q = s.bezier_points if spline else s.points; q.add(len(pts)-1)
    for a, p in zip(q, pts):
        if spline: a.co = p; a.handle_left_type = a.handle_right_type = 'AUTO'
        else: a.co = (*p, 1)
    s.use_cyclic_u = cyc; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); c.materials.append(m); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; return o

def fond(m):
    p = [(-9, 0), (1.2, 0)]+[(1.2+2.4*math.sin(a), 2.4-2.4*math.cos(a)) for a in [i*math.pi/48 for i in range(1, 25)]]+[(3.6, 9)]
    v = [(x, y, z-.002) for y, z in p for x in (-12, 12)]; me = bpy.data.meshes.new('f'); me.from_pydata(v, [], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(p)-1)]); return add(me, m, smooth=60)

def ball(r, m, loc): return lathe([(r*math.sin(a), -r*math.cos(a)) for a in [math.pi*i/40 for i in range(41)]], m, loc)

def area(loc, to, size, power, col=(1, 1, 1), y=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = col[:3]; l.size = size
    if y: l.shape = 'RECTANGLE'; l.size_y = y
    o = bpy.data.objects.new('a', l); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o

def point(loc, power, col, r=.05, spot=None):
    l = bpy.data.lights.new('p', 'SPOT' if spot else 'POINT'); l.energy = power; l.color = col[:3]; l.shadow_soft_size = r
    if spot: l.spot_size = math.radians(spot); l.spot_blend = .5
    o = bpy.data.objects.new('p', l); bpy.context.collection.objects.link(o); o.location = loc; o.visible_camera = False; return o

def camera(loc, to, lens, fstop=None, focus=None):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(to)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = focus or (Vector(to)-Vector(loc)).length
    return o

WARM, NEUT = (1, .72, .42), (1, .9, .78)
