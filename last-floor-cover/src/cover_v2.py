"""KHTTAF covers for «ليش آخر دور ما عندهش زر؟» : Blender (bpy) 3D layers + PIL composite.
usage: python cover.py A|B OUTDIR [scale% samples]"""
import sys, os, math, random
import bpy, bmesh
from mathutils import Vector, Matrix
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen

HERE = os.path.dirname(os.path.abspath(__file__))
WHICH = sys.argv[1]; OUT = sys.argv[2]
SCALE = int(sys.argv[3]) if len(sys.argv) > 3 else 100
SAMPLES = int(sys.argv[4]) if len(sys.argv) > 4 else 96
TMP = os.environ.get('TMPDIR', '/tmp') ; random.seed(7)
W, H = 1920, 1080

def V(px, py, y=0.0):  # cover pixel -> world (frame plane y=0)
    return Vector((px/100-9.6, y, 5.4-py/100))

def lin(h):
    c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c) + (1,)

MATS = {}
def mat(name, color, rough=.4, metal=0.0, emit=None, estr=1.0, coat=0.0, spec=.5):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Specular IOR Level'].default_value = spec
    if emit:
        b.inputs['Emission Color'].default_value = lin(emit)
        b.inputs['Emission Strength'].default_value = estr
    MATS[name] = m; return m

ROOT = None
def obj(name, me, m=None, parent=None, smooth=True):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth and hasattr(me, 'polygons'):
        for p in me.polygons: p.use_smooth = True
    o.parent = parent or ROOT
    return o
def from_bm(bm, m, **kw):
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); return obj('o', me, m, **kw)

def sphere(c, r, m, sc=(1,1,1), seg=96, parent=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg//2, radius=r)
    o = from_bm(bm, m, parent=parent); o.location = c; o.scale = sc; return o

def rbox(c, size, m, bev=.1, rot=(0,0,0), seg=5, parent=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    o = from_bm(bm, m, parent=parent); o.location = c; o.rotation_euler = rot
    if bev:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = seg; md.harden_normals = False
    return o

def cyl(c, r, depth, m, rot=(math.pi/2,0,0), bev=.03, parent=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=96, radius1=r, radius2=r, depth=depth)
    o = from_bm(bm, m, parent=parent); o.location = c; o.rotation_euler = rot
    md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 4
    md.limit_method = 'ANGLE'
    return o

def blob(chains, m, voxel=.035, smooth=6, parent=None):
    """union of tapered capsules: chains = [[(point, radius), ...], ...] -> one smooth mesh"""
    bm = bmesh.new()
    for ch in chains:
        for (a, ra), (b, rb) in zip(ch, ch[1:]):
            tmp = bmesh.new()
            for p, r in ((a, ra), (b, rb)):
                bmesh.ops.create_icosphere(tmp, subdivisions=3, radius=r, matrix=Matrix.Translation(Vector(p)))
            res = bmesh.ops.convex_hull(tmp, input=tmp.verts)
            bmesh.ops.delete(tmp, geom=[g for g in res['geom_interior'] if isinstance(g, bmesh.types.BMVert)], context='VERTS')
            me = bpy.data.meshes.new('t'); tmp.to_mesh(me); tmp.free(); bm.from_mesh(me)
    o = from_bm(bm, m, parent=parent)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = .6
    return o

def tube(pts, r, m, taper=None, parent=None, res=24):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6
    cu.use_fill_caps = True; cu.resolution_u = res
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for i, p in enumerate(pts):
        bp = sp.bezier_points[i]; bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
        if taper: bp.radius = taper[i]
    return obj('t', cu, m, parent=parent, smooth=False)

def empty(c, rot=(0,0,0), scale=1, parent=None):
    e = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(e)
    e.location = c; e.rotation_euler = rot; e.scale = (scale,)*3; e.parent = parent; return e

# ---------------------------------------------------------------- KHTTAF
R = 1.55
def on_head(u, w, k=1.004):
    r = R*k; u2 = u*u + w*w
    if u2 > r*r*.985:
        s = math.sqrt(r*r*.985/u2); u *= s; w *= s; u2 = u*u+w*w
    return Vector((u, -math.sqrt(r*r-u2), w))

def patch(poly, m, parent, k=1.006, rings=14):
    cu = sum(p[0] for p in poly)/len(poly); cw = sum(p[1] for p in poly)/len(poly)
    bm = bmesh.new(); c = bm.verts.new(on_head(cu, cw, k)); prev = None
    for i in range(1, rings+1):
        t = i/rings
        ring = [bm.verts.new(on_head(cu+(u-cu)*t, cw+(w-cw)*t, k)) for u, w in poly]
        n = len(ring)
        for j in range(n):
            if prev is None: bm.faces.new((c, ring[j], ring[(j+1)%n]))
            else: bm.faces.new((prev[j], ring[j], ring[(j+1)%n], prev[(j+1)%n]))
        prev = ring
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return from_bm(bm, m, parent=parent)

def ell(cu, cw, a, b, rot=0, n=72, cut=None):
    out = []
    for i in range(n):
        t = 2*math.pi*i/n; x = a*math.cos(t); y = b*math.sin(t)
        u = cu + x*math.cos(rot) - y*math.sin(rot); w = cw + x*math.sin(rot) + y*math.cos(rot)
        if cut: w = min(w, cut(u))
        out.append((u, w))
    return out

def arc(pts, r, m, parent, k=1.012):
    return tube([on_head(u, w, k) for u, w in pts], r, m, parent=parent, taper=[.35]+[1]*(len(pts)-2)+[.35])

def hand(wrist, d, palm_n, kind, m, parent):
    """d = finger direction, palm_n = palm normal (both vectors)"""
    W_ = Vector(wrist); d = Vector(d).normalized(); n = Vector(palm_n).normalized()
    n = (n - d*n.dot(d)).normalized(); s = d.cross(n).normalized()
    K = 1.2
    P = W_ + d*.34
    ch = [[(W_, .24), (P, .34)], [(P - s*.2, .24), (P + s*.2, .24)]]
    def finger(off, ang, ln, r, curl=0.0):
        base = P + s*off + d*.12
        dd = (d*math.cos(ang) + s*math.sin(ang)).normalized()
        mid = base + (dd*math.cos(curl*.6) + n*math.sin(curl*.6))*ln*.55
        tip = mid + (dd*math.cos(curl*1.9) + n*math.sin(curl*1.9))*ln*.5
        ch.append([(base, r*1.1), (mid, r), (tip, r*.93)])
    if kind == 'open':
        for i, (o_, a) in enumerate(((-.27,-.34), (-.09,-.11), (.09,.11), (.27,.34))):
            finger(o_, a, .56 if i in (1,2) else .46, .105, .12)
        ch.append([(P - s*.22 - d*.12, .14), (P - s*.55 + d*.12 + n*.08, .11)])
    elif kind == 'point':
        finger(-.2, -.05, .85, .125, 0)
        for o_ in (0.0, .17, .31): finger(o_, .05, .36, .115, 1.35)
        ch.append([(P - s*.24 - d*.12, .15), (P - s*.3 + d*.12 + n*.3, .12)])
    else:  # fist
        for o_ in (-.24, -.08, .08, .24): finger(o_, 0, .38, .115, 1.4)
        ch.append([(P - s*.25 - d*.1, .15), (P - s*.2 + d*.15 + n*.33, .12)])
    ch = [[(W_ + (p-W_)*K if i else p, rr*K) for i, (p, rr) in enumerate(c)] if j == 0 else [(W_ + (p-W_)*K, rr*K) for p, rr in c] for j, c in enumerate(ch)]
    blob(ch, m, voxel=.03, smooth=3, parent=parent)

def rimmat():
    m = mat('rimhand', '0c0c11', rough=.25, coat=.3)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
    pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.3
    ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = 4.5
    nt.links.new(lw.outputs['Facing'], pw.inputs[0]); nt.links.new(pw.outputs[0], ml.inputs[0])
    nt.links.new(ml.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Emission Color'].default_value = lin('ffb45a')
    return m

def khttaf(root, face, arms, old=False, head_rot=(0,0,0), head_off=(0,0,0), legs=True):
    """local: feet z=0, facing -Y, head centre about z=6.0"""
    global ROOT; ROOT = root
    black = mat('head', '07070a', rough=.11, coat=.6)
    skin = mat('hand', '0c0c11', rough=.28, coat=.3)
    white = mat('eye', 'ffffff', rough=.3, emit='ffffff', estr=.92)
    hood = mat('hoodie', 'e9ecf4', rough=.72, spec=.3)
    hoodin = mat('hoodin', 'b9c0d2', rough=.85)
    tee = mat('tee', '101014', rough=.8)
    pants = mat('pants', '14151c', rough=.7)
    blue = mat('blue', '1457ff', rough=.3, coat=.3)
    sole = mat('sole', 'f4f4f6', rough=.35)
    dark = mat('mouthd', '000000', rough=1, spec=0, emit='e0142e', estr=1.0)
    tongue = mat('tongue', '000000', rough=1, spec=0, emit='ff8b9a', estr=1.0)
    wr = mat('wrinkle', '8b8798', rough=.6, emit='8b8798', estr=.45)
    lean = -.35 if old else 0.0
    # legs, sneakers
    if legs:
        for sx in (-1, 1):
            blob([[((sx*.42, 0, 2.55), .55), ((sx*.66, 0, 1.6), .58), ((sx*.74, 0, .72), .40)],
                  [((sx*.95, -.05, 1.65), .30), ((sx*.97, -.05, 1.25), .26)],
                  [((sx*.72, 0, .85), .46), ((sx*.75, 0, .66), .36)]], pants, smooth=3)
            rbox((sx*1.18, -.33, 1.45), (.18, .5, .48), pants, .08)
            x = sx*.82
            blob([[((x, .12, .45), .45), ((x+sx*.05, -.55, .34), .40)], [((x, .1, .62), .36), ((x, .02, .7), .33)]], blue, smooth=4)
            blob([[((x, .22, .14), .48), ((x+sx*.06, -.62, .14), .46)]], sole, smooth=3)
            sphere((x+sx*.07, -.82, .33), .27, sole, (1.25, .75, .7))
            for k in range(3):
                tube([(x-.2, -.45-k*.14, .76-k*.1), (x, -.52-k*.14, .80-k*.1), (x+.2, -.45-k*.14, .76-k*.1)], .035, sole)
        blob([[((-.4, 0, 2.6), .6), ((.4, 0, 2.6), .6)]], pants)
    # torso: black tee + open white hoodie
    blob([[((0, .05+lean*.2, 2.7), .72), ((0, .05+lean*.5, 3.9), .78), ((0, .08+lean, 4.3), .55)]], tee)
    prof = [(2.45, 1.06), (2.62, 1.12), (2.8, 1.02), (3.4, .98), (4.0, 1.07), (4.4, .98), (4.68, .66), (4.8, .48)]
    bm = bmesh.new(); N = 90; rows = []
    for i, (z, r) in enumerate(prof):
        gap = [.20, .20, .21, .23, .27, .36, .55, .75][i]
        ly = lean*max(0, (z-2.6)/2.2)
        row = []
        for j in range(N+1):
            a = -math.pi/2 + gap + (2*math.pi - 2*gap)*j/N
            row.append(bm.verts.new((r*1.04*math.cos(a), r*.86*math.sin(a) + ly, z)))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(N): bm.faces.new((a[j], a[j+1], b[j+1], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = from_bm(bm, hood)
    s = o.modifiers.new('th', 'SOLIDIFY'); s.thickness = .12; s.offset = 0
    s2 = o.modifiers.new('sub', 'SUBSURF'); s2.levels = s2.render_levels = 2
    for sgn in (0, -1):  # zipper edges + hem
        col = [rows_pt for rows_pt in []]
    for sgn in (-1, 1):
        pts = []
        for i, (z, r) in enumerate(prof):
            gap = [.20, .20, .21, .23, .27, .36, .55, .75][i]
            a = -math.pi/2 + sgn*gap; ly = lean*max(0, (z-2.6)/2.2)
            pts.append((r*1.04*math.cos(a), r*.86*math.sin(a)+ly-.02, z))
        tube(pts, .085, hood)
    # kangaroo pockets
    for sx in (-1, 1):
        tube([(sx*.45, -.87, 3.35), (sx*.72, -.74, 3.0), (sx*.82, -.66, 2.75)], .028, hoodin)
    # hood resting on shoulders
    pts = []
    for i in range(13):
        a = math.radians(-58 + i*(296/12))
        back = max(0, math.sin(a))
        pts.append((1.0*math.cos(a), .80*math.sin(a) + lean + .02, 4.62 - .05*back - .22*max(0, -math.sin(a))))
    tube(pts, .24, hood, taper=[.45, .75, 1, 1.15, 1.3, 1.45, 1.5, 1.45, 1.3, 1.15, 1, .75, .45])
    sphere((0, .7+lean, 4.25), .7, hood, (1.25, .65, .8))
    # drawstrings
    for sx in (-1, 1):
        y = -.93 + lean*.6
        p = [(sx*.42, -.72+lean*.9, 4.45), (sx*.40, y-.14, 4.0), (sx*.45, y-.12, 3.55), (sx*.43, y-.10, 3.15)]
        tube(p, .055, blue)
        cyl((sx*.43, y-.10, 3.02), .085, .3, blue, rot=(0,0,0))
    # neck
    tube([(0, lean, 4.3), (0, lean-.05, 5.0)], .34, black)
    # arms
    for sx, a in zip((-1, 1), arms):
        sh = Vector((sx*.92, lean*.85+.02, 4.22)); el = Vector(a['elbow']); wr_ = Vector(a['wrist'])
        blob([[(sh, .42), (el, .36), (el.lerp(wr_, .8), .31)]], hood, smooth=5)
        c0 = el.lerp(wr_, .78); c1 = el.lerp(wr_, .93)
        blob([[(c0, .345), (c1, .30)]], hood, voxel=.025, smooth=1)
        hand(wr_, a['dir'], a['palm'], a['kind'], rimmat() if a.get('rim') else skin, root)
    for ch_ in root.children:   # keep body and hands out of the glossy head's reflection
        ch_.visible_glossy = False
    # head
    hz = 6.12 if not old else 5.95
    hr = empty(Vector((0, lean*1.4, hz)) + Vector(head_off), head_rot, 1, root)
    sphere((0,0,0), R, black, seg=192, parent=hr)
    gloss = mat('gloss', '000000', rough=1, spec=0, emit='8f9cc4', estr=1.0)
    for rr_, a0, a1, th in ((.84, 112, 152, .065), (.84, 160, 168, .06)):
        arc([(rr_*R*math.cos(math.radians(a0+(a1-a0)*i/8)), rr_*R*math.sin(math.radians(a0+(a1-a0)*i/8))) for i in range(9)], th, gloss, hr, k=1.005)
    face(hr, dict(white=white, dark=dark, tongue=tongue, wr=wr, black=black))

def face_shock(hr, m, big=1.0, look=(0,0)):
    lx, lz = look
    for sx in (-1, 1):
        patch(ell(sx*.55+lx, .12+lz, .37*big, .49*big, sx*.07), m['white'], hr)
    patch(ell(lx*.9, -.80+lz*.6, .27, .34), m['dark'], hr, k=1.008)
    patch(ell(lx*.9, -.98+lz*.6, .17, .11), m['tongue'], hr, k=1.016, rings=8)

def face_old(hr, m):
    for sx in (-1, 1):
        cx = sx*.55 - .08
        lid = lambda u, cx=cx, sx=sx: .14 - sx*(u-cx)*.30
        patch(ell(cx, .03, .38, .33, sx*.05, cut=lid), m['white'], hr)
        arc([(cx-.43, lid(cx-.43)+.03), (cx, lid(cx)+.07), (cx+.43, lid(cx+.43)+.03)], .052, m['wr'], hr)
        arc([(cx-.34, -.40), (cx, -.49), (cx+.34, -.40)], .043, m['wr'], hr)
        arc([(cx-.22, -.55), (cx, -.61), (cx+.22, -.55)], .034, m['wr'], hr)
        for k, dz in enumerate((.12, -.05, -.22)):
            arc([(cx+sx*.46, dz*.7), (cx+sx*.6, dz), (cx+sx*.72, dz*1.45)], .033, m['wr'], hr)
    for z, a in ((.66, .72), (.86, .55), (1.04, .34)):
        arc([(-a-.08, z-.05), (-a/2-.08, z+.03), (-.08, z-.01), (a/2-.08, z+.03), (a-.08, z-.05)], .043, m['wr'], hr)
    arc([(-.34, -.88), (-.08, -.79), (.18, -.88)], .045, m['white'], hr)
    for sx in (-1, 1):
        arc([(sx*.40-.08, -.62), (sx*.50-.08, -.82), (sx*.50-.08, -1.0)], .034, m['wr'], hr)

# ---------------------------------------------------------------- scene base
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('cam'); cam.lens = 36*60/19.2; cam.sensor_width = 36
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co)
    co.location = (0, -60, 0); co.rotation_euler = (math.pi/2, 0, 0); sc.camera = co
    sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.resolution_percentage = SCALE
    sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = lin('4a3f78'); bg.inputs['Strength'].default_value = .75

def area(loc, energy, color, size, target=(0,0,0)):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = energy; l.color = lin(color)[:3]; l.size = size; l.shape = 'DISK'
    o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False
    return o

def point(loc, energy, color, radius=.4):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = energy; l.color = lin(color)[:3]; l.shadow_soft_size = radius
    o = bpy.data.objects.new('p', l); bpy.context.scene.collection.objects.link(o); o.location = loc; return o

def studio(cx):
    area((cx-7, -9, 6), 1100, 'f3f1ff', 5, (cx, 0, 0)).visible_glossy = False  # key
    area((cx+9, -8, 0), 380, 'ffd9c4', 6, (cx, 0, 0)).visible_glossy = False  # fill
    area((cx-5.5, 3.5, 2), 1300, '2f7bff', 2.5, (cx, 0, 0))  # blue rim
    area((cx+5.5, 3.5, 2), 1100, 'ff7a18', 2.5, (cx, 0, 0))  # orange rim

def render(name):
    p = os.path.join(TMP, f'{WHICH}_{name}.png')
    bpy.context.scene.render.filepath = p; bpy.ops.render.render(write_still=True)
    return Image.open(p).convert('RGBA')

# ---------------------------------------------------------------- text
class Pen(BasePen):
    def __init__(s, gs, sc, ox, oy):
        super().__init__(gs); s.sc, s.ox, s.oy = sc, ox, oy; s.cont = []; s.cur = []
    def P(s, p): return (s.ox + p[0]*s.sc, s.oy + p[1]*s.sc)
    def _moveTo(s, p): s.cur = [[s.P(p), None, None]]
    def _lineTo(s, p):
        a = s.cur[-1][0]; b = s.P(p)
        s.cur[-1][2] = (a[0]+(b[0]-a[0])/3, a[1]+(b[1]-a[1])/3)
        s.cur.append([b, (b[0]+(a[0]-b[0])/3, b[1]+(a[1]-b[1])/3), None])
    def _curveToOne(s, c1, c2, p):
        s.cur[-1][2] = s.P(c1); s.cur.append([s.P(p), s.P(c2), None])
    def _closePath(s):
        c = s.cur
        if len(c) > 1:
            a, b = c[0], c[-1]
            if math.dist(a[0], b[0]) < 1e-5: a[1] = b[1]; c.pop()
            else:
                p, q = b[0], a[0]
                b[2] = (p[0]+(q[0]-p[0])/3, p[1]+(q[1]-p[1])/3)
                a[1] = (q[0]+(p[0]-q[0])/3, q[1]+(p[1]-q[1])/3)
            s.cont.append(c)
        s.cur = []
    _endPath = _closePath

FONTS = {n: os.path.join(HERE, 'fonts', f'lalezar-{n}.ttf') for n in ('arabic', 'latin')}
WORDGAP = 130
def shape(text):
    """returns list of (fontname, glyphname, x, y) in font units, visual order, and width"""
    ar = TTFont(FONTS['arabic']).getBestCmap()
    runs = []  # logical order
    for ch in text:
        f = 'latin' if (ch == '!' and ord(ch) not in ar) else 'arabic'
        if runs and runs[-1][0] == f: runs[-1][1] += ch
        else: runs.append([f, ch])
    out = []; x = 0
    for f, t in reversed(runs):  # RTL paragraph: last logical run is leftmost
        face = hb.Face(hb.Blob.from_file_path(FONTS[f])); font = hb.Font(face)
        buf = hb.Buffer(); buf.add_str(t); buf.direction = 'rtl'; buf.script = 'arab'; buf.language = 'ar'
        hb.shape(font, buf)
        tt = TTFont(FONTS[f]); order = tt.getGlyphOrder()
        for g, p in zip(buf.glyph_infos, buf.glyph_positions):
            assert g.codepoint != 0, t
            out.append((f, order[g.codepoint], x+p.x_offset, p.y_offset)); x += p.x_advance
            if order[g.codepoint] == 'space' or t[g.cluster] == ' ': x += WORDGAP
    return out, x

def text3d(text, px, py, size, color, rot, max_w):
    """centre at cover pixel (px,py); size = em in pixels"""
    global ROOT
    glyphs, adv = shape(text)
    upm = TTFont(FONTS['arabic'])['head'].unitsPerEm
    sc = size/100/upm
    if adv*sc > max_w/100: sc = max_w/100/adv
    ys = []
    ROOT = empty(V(px, py, -2.0), rot, 1)
    face_m = mat('tf'+color, color, rough=.35, emit=color, estr=.93, spec=.15)
    face_m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0,0,0,1)
    side_m = mat('ts'+color, {'ffffff': '7f86b8'}.get(color, 'c2560a'), rough=.3, coat=.4)
    objs = []; lo = 1e9; hi = -1e9
    tts = {n: TTFont(p) for n, p in FONTS.items()}
    for f, g, x, y in glyphs:
        gs = tts[f].getGlyphSet(); pen = Pen(gs, sc, (x-adv/2)*sc, y*sc); gs[g].draw(pen)
        if not pen.cont: continue
        cu = bpy.data.curves.new('g', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.resolution_u = 10
        cu.extrude = .22*size/250; cu.bevel_depth = .012; cu.bevel_resolution = 2
        for c in pen.cont:
            sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(c)-1); sp.use_cyclic_u = True
            for bp, (co, hl, hr_) in zip(sp.bezier_points, c):
                bp.handle_left_type = bp.handle_right_type = 'FREE'
                bp.co = (*co, 0); bp.handle_left = (*hl, 0); bp.handle_right = (*hr_, 0)
                lo = min(lo, co[1]); hi = max(hi, co[1])
        o = bpy.data.objects.new('g', cu); bpy.context.scene.collection.objects.link(o); objs.append(o)
    mid = (lo+hi)/2
    for o in objs:
        dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
        me.transform(Matrix.Rotation(math.pi/2, 4, 'X') @ Matrix.Translation((0, -mid, 0)))
        me.materials.clear(); me.materials.append(face_m); me.materials.append(side_m)
        me.update()
        for p in me.polygons:
            p.material_index = 0 if p.normal.y < -.9 else 1; p.use_smooth = False
        t = bpy.data.objects.new('gm', me); bpy.context.scene.collection.objects.link(t); t.parent = ROOT

# ---------------------------------------------------------------- 2D helpers
S = SCALE/100
def shift(im, dx, dy):
    out = Image.new(im.mode, im.size); out.paste(im, (dx, dy)); return out
def sz(v): return int(round(v*S))
def grad(stops):
    h, w = sz(H), sz(W); ys = np.linspace(0, 1, h)
    cols = np.zeros((h, 3))
    for c in range(3):
        cols[:, c] = np.interp(ys, [s for s, _ in stops], [int(col[c*2:c*2+2], 16) for _, col in stops])
    return np.repeat(cols[:, None, :], w, 1)

def glow(base, cx, cy, rx, ry, color, strength):
    h, w, _ = base.shape
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.exp(-(((xx-cx*S)/(rx*S))**2 + ((yy-cy*S)/(ry*S))**2))
    col = np.array([int(color[i:i+2], 16) for i in (0, 2, 4)])
    a = (d*strength)[..., None]
    return base*(1-a) + col*a

def moon(img, cx, cy, r):
    n = sz(r*2)*2
    yy, xx = np.mgrid[0:n, 0:n]; u = (xx-n/2)/(n/2); v = (yy-n/2)/(n/2); d = u*u+v*v
    nz = np.sqrt(np.clip(1-d, 0, 1))
    lum = np.clip(.80 + .2*(-.5*u - .5*v + .7*nz), 0, 1)
    rng = np.random.default_rng(3)
    for _ in range(26):
        a, b = rng.uniform(-.75, .75, 2); rr = rng.uniform(.04, .17)
        lum -= .085*np.clip((rr - np.hypot(u-a, v-b))/(rr*.35), 0, 1)
    rgb = np.stack([lum*255, lum*243, lum*226], -1)
    al = np.clip((1-np.sqrt(d))*n/2, 0, 1)*255
    m = Image.fromarray(np.dstack([rgb, al]).clip(0, 255).astype(np.uint8), 'RGBA').resize((n//2, n//2), Image.LANCZOS)
    img.alpha_composite(m, (sz(cx-r), sz(cy-r)))

def sky(stops, glows, mx, my, mr):
    base = grad(stops)
    for g in glows: base = glow(base, *g)
    base = glow(base, mx, my, mr*2.1, mr*2.1, 'ffd9ee', .42)
    img = Image.fromarray(base.clip(0, 255).astype(np.uint8)).convert('RGBA')
    d = Image.new('RGBA', img.size); dr = ImageDraw.Draw(d)
    for _ in range(170):
        x = random.uniform(0, W); y = random.uniform(0, H*.62); r = random.choice([1,1,1.4,1.8,2.6])
        dr.ellipse([sz(x-r), sz(y-r), sz(x+r)+1, sz(y+r)+1], fill=(255, 255, 255, random.randint(90, 220)))
    img.alpha_composite(d)
    moon(img, mx, my, mr)
    return img

def city():
    """dark 3D city with lit windows"""
    global ROOT
    reset(); ROOT = None
    wall = [mat('b%d' % i, c, rough=.75) for i, c in enumerate(('131238', '1b1747', '241c52'))]
    win = [mat('w1', 'ffcf55', emit='ffc53d', estr=1.25), mat('w2', 'ffe7a0', emit='ffe08a', estr=1.0), mat('w0', '0c0b22')]
    random.seed(21 if WHICH == 'A' else 5)
    for layer, (yy, base_h, mi) in enumerate(((9, 250, 2), (6, 170, 0))):
        x = -60 - layer*40
        while x < 1980:
            w = random.uniform(100, 190); h = base_h + random.uniform(-70, 90); k = (60+yy)/60
            c = V(x+w/2, 1120-h/2); 
            rbox((c.x*k, yy, c.z*k), (w/100*k, 1.2, h/100*k+.4), wall[mi], .06)
            for cx_ in range(int(w//34)):
                for ry in range(int(h//44)):
                    q = random.random()
                    mm = win[0] if q < .24 else win[1] if q < .32 else win[2]
                    p = V(x+20+cx_*34, 1120-h+28+ry*44)
                    rbox((p.x*k, yy-.64, p.z*k), (.14*k, .06, .22*k), mm, .02, seg=2)
            if random.random() < .35:
                p = V(x+w/2, 1120-h-18)
                rbox((p.x*k, yy, p.z*k), (.06, .06, .5), wall[mi], 0)
            x += w + random.uniform(4, 26)
    area((-8, -6, 8), 900, '8f7bff', 8, (0, 6, -3))
    area((10, 0, 3), 700, 'ff5fa2', 6, (2, 7, -3))
    return render('city')

def outline(a, px):
    """dilate alpha by px (round), antialiased"""
    r = max(1, sz(px))
    big = a.filter(ImageFilter.GaussianBlur(r/2.0))
    return big.point(lambda v: max(0, min(255, int((v-6)*28))))

def solid(a, color):
    im = Image.new('RGBA', a.size, color+(0,)); im.putalpha(a); return im

def dilate(a, px):
    r = sz(px); arr = np.array(a)
    out = arr.copy(); P = np.pad(arr, r); h, w = arr.shape
    for rr, n in ((r, 48), (r*.66, 24), (r*.33, 12)):
        for k in range(n):
            t = 2*math.pi*k/n
            dx, dy = int(round(rr*math.cos(t))), int(round(rr*math.sin(t)))
            np.maximum(out, P[r-dy:r-dy+h, r-dx:r-dx+w], out=out)
    return Image.fromarray(out)

def put_text(img, layer):
    a = layer.getchannel('A')
    k = dilate(a, 12); y = dilate(k, 7)
    shadow = shift(y, sz(10), sz(16)).filter(ImageFilter.GaussianBlur(sz(9)))
    img.alpha_composite(solid(shadow.point(lambda v: int(v*.62)), (6, 0, 24)))
    img.alpha_composite(solid(y, (255, 208, 32)))
    img.alpha_composite(solid(k, (10, 6, 20)))
    img.alpha_composite(layer)

def brush(img, cx, cy, w, h, ang, seed=4):
    ss = 2; rng = random.Random(seed)
    C = Image.new('L', (sz(W)*ss, sz(H)*ss)); d = ImageDraw.Draw(C)
    f = S*ss; x0, x1 = cx-w/2, cx+w/2
    def edge(n, y, amp):
        return [((x0 + (x1-x0)*i/n + rng.uniform(-8, 8))*f, (y + rng.uniform(-amp, amp) + 9*math.sin(i/n*3.0))*f) for i in range(n+1)]
    top = edge(26, cy-h*.40, h*.06); bot = edge(26, cy+h*.40, h*.07)
    d.polygon(top + bot[::-1], fill=255)
    for i in range(60):  # bristles
        y = cy + rng.uniform(-.55, .55)*h
        L = rng.uniform(15, 80) * (1.0 if abs(y-cy) < h*.4 else .7); t = rng.uniform(6, 14)
        for end, s in ((x0, -1), (x1, 1)):
            if rng.random() < .75:
                a = end - s*40; b = end + s*L*rng.random()
                d.polygon([(a*f, (y-t)*f), (b*f, (y + rng.uniform(-4, 4))*f), (a*f, (y+t)*f)], fill=255)
    for i in range(10):  # dry gaps
        end, s = (x0, -1) if i % 2 else (x1, 1)
        y = cy + rng.uniform(-.42, .42)*h
        d.line([((end - s*rng.uniform(30, 90))*f, y*f), ((end+s*120)*f, (y+rng.uniform(-6, 6))*f)], fill=0, width=int(rng.uniform(2, 4)*f))
    C = C.rotate(ang, center=(cx*f, cy*f), resample=Image.BICUBIC).resize((sz(W), sz(H)), Image.LANCZOS)
    hi = ImageChops.multiply(C, shift(C, 0, sz(14)))
    img.alpha_composite(solid(shift(C, sz(8), sz(16)).point(lambda v: int(v*.55)), (20, 0, 20)))
    img.alpha_composite(solid(C, (132, 4, 22)))
    img.alpha_composite(solid(hi, (228, 22, 40)))

def halo(img, a, dx=26):
    for col, off, rad, gain in (((30, 140, 255), -dx, 30, 1.0), ((255, 128, 20), dx, 30, 1.0)):
        g = shift(dilate(a, 16), sz(off), -sz(6)).filter(ImageFilter.GaussianBlur(sz(rad)))
        img.alpha_composite(solid(g.point(lambda v: min(255, int(v*gain))), col))
    edge = dilate(a, 6).filter(ImageFilter.GaussianBlur(sz(2)))
    l = shift(edge, -sz(5), 0); r = shift(edge, sz(5), 0)
    img.alpha_composite(solid(l, (90, 190, 255))); img.alpha_composite(solid(r, (255, 165, 60)))

def bloom(layer, thresh=200, rad=28, gain=.9):
    a = np.array(layer).astype(np.float32)
    red = np.clip((a[..., 0] - np.maximum(a[..., 1], a[..., 2])*1.1 - 90)/110, 0, 1) * (a[..., 3]/255)
    m = Image.fromarray((red*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(sz(rad)))
    return solid(m.point(lambda v: min(255, int(v*gain*1.6))), (255, 30, 40))

def mark(img, pts, color=(255, 214, 40), w=16):
    d = ImageDraw.Draw(img)
    for (a, b) in pts:
        for col, wd in (((12, 6, 24), w+12), (color, w)):
            d.line([(sz(a[0]), sz(a[1])), (sz(b[0]), sz(b[1]))], fill=col, width=sz(wd))
            for p in (a, b):
                r = wd/2
                d.ellipse([sz(p[0]-r), sz(p[1]-r), sz(p[0]+r), sz(p[1]+r)], fill=col)

# ---------------------------------------------------------------- props
def panel():
    """giant lift panel, top button ripped out: glowing red hole"""
    global ROOT
    reset(); ROOT = empty(V(1555, 886), (0, 0, math.radians(-13)), .88)
    steel = mat('steel', 'b9c2d6', rough=.28, metal=.95)
    frame = mat('frame', '4c5472', rough=.3, metal=.9)
    btn = mat('btn', 'e9edf6', rough=.22, metal=.6)
    ink = mat('ink', '14122a', rough=.5)
    amber = mat('amber', 'ffb52e', emit='ffa41c', estr=1.4)
    hole = mat('hole', '1a0004', rough=.9, emit='700008', estr=.6)
    core = mat('core', 'ff2030', emit='ff1424', estr=5.0)
    hot = mat('hot', 'ffd0b0', emit='ff8a5a', estr=6.0)
    # panel: local origin at centre; top z=3.6
    rbox((0, .2, -.9), (5.3, .5, 9.2), frame, .45)
    rbox((0, -.08, -.9), (4.8, .3, 8.7), steel, .35)
    for x in (-2.05, 2.05):
        for z in (3.1, -4.9):
            cyl((x, -.28, z), .14, .1, frame); rbox((x, -.34, z), (.18, .04, .04), ink, .01, rot=(0, .7, 0))
    # the hole
    hz = 1.55
    def ring(r_in, r_out, y0, y1, m, n=36, jag=0.0, seed=1):
        rng = random.Random(seed); bm = bmesh.new(); vi = []; vo = []
        for i in range(n):
            a = 2*math.pi*i/n
            ri = r_in*(1 + (rng.uniform(.0, jag) if i % 2 else -rng.uniform(0, jag)*.6))
            vi.append(bm.verts.new((ri*math.cos(a), y0, hz + ri*math.sin(a))))
            vo.append(bm.verts.new((r_out*math.cos(a), y1, hz + r_out*math.sin(a))))
        for i in range(n):
            j = (i+1) % n; bm.faces.new((vi[i], vo[i], vo[j], vi[j]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return from_bm(bm, m, smooth=False)
    cyl((0, -.24, hz), 1.42, .04, hole, bev=0)
    for i, (rad, col, e) in enumerate(((1.18, '5a0008', 1.0), (.96, '9a000c', 1.1), (.76, 'd80416', 1.4), (.57, 'ff1420', 2.2),
                                        (.40, 'ff4a2a', 3.0), (.25, 'ffa060', 4.0), (.11, 'fff0d0', 6.0))):
        mm = mat('h%d' % i, '000000', rough=1, spec=0, emit=col, estr=e)
        bm = bmesh.new(); rng = random.Random(30+i)
        vs = [bm.verts.new(((rad*(1+rng.uniform(-.09, .09)))*math.cos(2*math.pi*k/40), -.27-.004*i, hz + (rad*(1+rng.uniform(-.09, .09)))*math.sin(2*math.pi*k/40))) for k in range(40)]
        bm.faces.new(vs); from_bm(bm, mm, smooth=False)
    ring(1.22, 1.62, -.62, -.24, frame, jag=.16, seed=9)   # torn metal rim
    ring(1.14, 1.27, -.55, -.60, core, jag=.14, seed=9)
    rng = random.Random(12)
    for i in range(11):  # scratches / cracks
        a = 2*math.pi*i/11 + rng.uniform(-.2, .2); r = 1.55; pts = []
        for k in range(4):
            pts.append((r*math.cos(a), -.27, hz + r*math.sin(a))); r += rng.uniform(.16, .3); a += rng.uniform(-.13, .13)
        if all(abs(p[0]) < 2.3 and p[2] < 3.35 for p in pts[:2]):
            pts = [(max(-2.3, min(2.3, x)), y, min(3.4, z)) for x, y, z in pts]
            tube(pts, .045, ink, taper=[1, .8, .55, .2], res=2)
    # ripped wires
    for x0, col, dz in ((-.35, '1457ff', -1.75), (.05, 'ffc400', -2.05), (.4, 'ff2435', -1.5)):
        w_ = mat('wire'+col, col, rough=.3, emit=col, estr=.25)
        pts = [(x0*.6, -.35, hz-.35), (x0, -1.0, hz-.75), (x0*2.0, -.85, hz+dz+.2), (x0*2.9, -.75, hz+dz)]
        tube(pts, .075, w_); sphere(pts[-1], .12, hot if col != 'ffc400' else amber, seg=24)
    # buttons with Arabic-Indic numerals
    face = hb.Face(hb.Blob.from_file_path(FONTS['arabic'])); font = hb.Font(face)
    tt = TTFont(FONTS['arabic']); cmap = tt.getBestCmap(); gs = tt.getGlyphSet()
    for row, pair in enumerate((('٨', '٩'), ('٦', '٧'), ('٤', '٥'))):
        for col, ch in enumerate(pair):
            x = -1.05 + col*2.1; z = -1.35 - row*1.55; lit = ch == '٩'
            cyl((x, -.34, z), .66, .24, amber if lit else frame, bev=.05)
            cyl((x, -.50, z), .53, .26, amber if lit else btn, bev=.09)
            g = cmap[ord(ch)]; pen = Pen(gs, .92/1000, 0, 0); gs[g].draw(pen)
            xs = [p[0][0] for c in pen.cont for p in c]; ys = [p[0][1] for c in pen.cont for p in c]
            ox = (min(xs)+max(xs))/2; oy = (min(ys)+max(ys))/2
            cu = bpy.data.curves.new('n', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .03; cu.offset = .012
            for c in pen.cont:
                sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(c)-1); sp.use_cyclic_u = True
                for bp, (co, hl, hr_) in zip(sp.bezier_points, c):
                    bp.handle_left_type = bp.handle_right_type = 'FREE'
                    bp.co = (co[0]-ox, co[1]-oy, 0); bp.handle_left = (hl[0]-ox, hl[1]-oy, 0); bp.handle_right = (hr_[0]-ox, hr_[1]-oy, 0)
            o = obj('n', cu, ink, smooth=False); o.location = (x, -.66, z); o.rotation_euler = (math.pi/2, 0, 0)
    point(ROOT.matrix_world @ Vector((0, 0, 0)) if False else V(1575, 750, -2.0), 420, 'ff1020', .7)
    area((2, -10, 7), 800, 'ffffff', 5, (6, 0, -2))
    area((13, -5, 1), 500, 'ff8a3c', 4, (6, 0, -2))
    area((-1, -5, -2), 260, '6f8cff', 4, (6, 0, -2))
    return render('prop')

def lift():
    """open lift full of red light (old KHTTAF rendered separately on top)"""
    global ROOT
    reset(); ROOT = None
    frame = mat('frame', '6a7092', rough=.3, metal=.9)
    door = mat('door', 'aab2c8', rough=.27, metal=.95)
    wall = mat('wall', '2b2150', rough=.6)
    back = mat('back', '8a0414', rough=.6, emit='e00a1e', estr=.85)
    side = mat('side', '70101c', rough=.4, metal=.3)
    led = mat('led', 'ff2030', emit='ff2a2a', estr=3.0)
    dark = mat('dk', '0b0818', rough=.5)
    X = V(1500, 0).x; top = V(0, 190).z; bot = -5.9
    hw = 3.1
    mid = (top+bot)/2; ht = top-bot
    rbox((X, 2.6, mid), (2*hw, .2, ht), back, 0)
    for s in (-1, 1):
        rbox((X+s*(hw-.05), 1.3, mid), (.25, 2.8, ht), side, .03)
        rbox((X+s*(hw+.3), -.15, mid), (.65, .6, ht+.2), frame, .12)
        rbox((X+s*(hw-.33), .1, mid), (.62, .16, ht), door, .05)
        rbox((X+s*(hw-.66), -.02, mid), (.07, .1, ht), dark, .02)
        rbox((X+s*(hw+.95), .3, mid), (.7, .3, ht+1.4), wall, .06)
    rbox((X, -.15, top+.3), (2*hw+1.25, .7, .65), frame, .14)
    for k in (-1.7, 0, 1.7):
        rbox((X+k, 2.45, mid), (.09, .1, ht), side, .02)
    rbox((X, 1.0, top-.12), (3.2, 1.6, .08), mat('lamp', 'ffd8c0', emit='ffb89a', estr=2.2), .02)
    # display: ١٠
    zc = top+.98
    rbox((X, -.2, zc), (1.9, .45, .86), frame, .12); rbox((X, -.44, zc), (1.6, .08, .62), dark, .04)
    tt = TTFont(FONTS['arabic']); cmap = tt.getBestCmap(); gs = tt.getGlyphSet()
    for ch, dx in (('١', -.2), ('٠', .22)):
        pen = Pen(gs, .8/1000, 0, 0); gs[cmap[ord(ch)]].draw(pen)
        xs = [p[0][0] for c in pen.cont for p in c]; ys = [p[0][1] for c in pen.cont for p in c]
        ox = (min(xs)+max(xs))/2; oy = (min(ys)+max(ys))/2
        cu = bpy.data.curves.new('n', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .02; cu.offset = .012
        for c in pen.cont:
            sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(c)-1); sp.use_cyclic_u = True
            for bp, (co, hl, hr_) in zip(sp.bezier_points, c):
                bp.handle_left_type = bp.handle_right_type = 'FREE'
                bp.co = (co[0]-ox, co[1]-oy, 0); bp.handle_left = (hl[0]-ox, hl[1]-oy, 0); bp.handle_right = (hr_[0]-ox, hr_[1]-oy, 0)
        o = obj('n', cu, led, smooth=False); o.location = (X+dx, -.5, zc); o.rotation_euler = (math.pi/2, 0, 0)
    point((X, .3, top-1.2), 500, 'ff2a1a', .8); point((X-1.6, 1.5, -2), 160, 'ff1028', .5); point((X+1.6, 1.5, -2), 160, 'ff1028', .5)
    area((X-8, -8, 4), 600, 'b9c6ff', 5, (X, 0, 0))
    area((X+6, -7, 0), 300, 'ff8a5c', 5, (X, 0, 0))
    return render('prop')

# ---------------------------------------------------------------- characters
def A(p): return (p[0], p[1], p[2])
def young_A():
    reset()
    root = empty(V(450, 1030), (0, 0, math.radians(14)), 1.19)
    arms = [  # screen-left: hand to cheek in shock ; screen-right: pointing at the hole
        dict(elbow=(-2.15, -.55, 3.65), wrist=(-1.78, -1.25, 4.9), dir=(.22, -.1, 1), palm=(.55, -1, 0), kind='open'),
        dict(elbow=(2.1, -.5, 3.45), wrist=(2.95, -1.2, 3.32), dir=(1, -.15, -.34), palm=(0, -.3, -1), kind='point', rim=True)]
    khttaf(root, lambda h, m: face_shock(h, m, look=(.14, .02)), arms, head_rot=(0, math.radians(-5), math.radians(8)))
    studio(V(455, 0).x); return render('char')

def young_B():
    reset()
    root = empty(V(390, 1030), (0, 0, math.radians(38)), 1.19)
    arms = [  # both hands up, recoiling
        dict(elbow=(-2.0, -.7, 2.95), wrist=(-2.45, -1.35, 3.55), dir=(-.45, -.1, 1), palm=(.3, -1, 0), kind='open'),
        dict(elbow=(1.75, -.95, 2.95), wrist=(.8, -1.5, 3.3), dir=(-1, -.1, .45), palm=(0, 1, 0), kind='open')]
    khttaf(root, lambda h, m: face_shock(h, m, big=1.05, look=(.16, 0)), arms, head_rot=(math.radians(-4), math.radians(-9), math.radians(-6)))
    studio(V(395, 0).x); return render('char')

def old_B():
    global ROOT
    reset()
    root = empty(V(1505, 1045), (0, 0, math.radians(-34)), 1.09)
    cane_top = Vector((-1.55, -1.45, 2.95))
    arms = [
        dict(elbow=(-1.75, -.55, 3.05), wrist=(-1.62, -1.2, 3.02), dir=(.15, -.8, -.25), palm=(0, 0, -1), kind='fist'),
        dict(elbow=(1.5, -.15, 3.15), wrist=(1.55, -.45, 2.3), dir=(-.1, -.2, -1), palm=(-1, 0, 0), kind='fist')]
    khttaf(root, face_old, arms, old=True, head_rot=(math.radians(7), math.radians(7), math.radians(-6)), head_off=(0, -.1, 0))
    ROOT = root
    wood = mat('wood', 'a8632a', rough=.3, coat=.5)
    x, y = -1.6, -1.62
    tube([(x, y, .08), (x, y, 1.6), (x, y, 2.85), (x+.12, y, 3.28), (x+.5, y+.02, 3.33), (x+.72, y+.05, 3.05)], .14, wood)
    cyl((x, y, .12), .2, .24, mat('tip', '18141f', rough=.6), rot=(0, 0, 0))
    X = V(1505, 0).x
    area((X-6, -9, 5), 750, 'fff0ea', 4, (X, 0, 0)).visible_glossy = False
    area((X+7, -7, 0), 220, 'ff6a5c', 5, (X, 0, 0)).visible_glossy = False
    area((X-3.4, 1.6, 2.5), 700, 'ff2030', 2, (X, -1, 0)).visible_glossy = False
    area((X+3.4, 1.6, 2.5), 700, 'ff2030', 2, (X, -1, 0)).visible_glossy = False
    return render('old')

def text_layer(lines):
    reset()
    for t in lines: text3d(*t)
    area((-4, -14, 8), 900, 'ffffff', 6, (0, 0, 2))
    area((8, -10, -2), 600, 'ffc080', 5, (0, 0, 2))
    return render('text')

# ---------------------------------------------------------------- composites
def rot(yaw, roll): return (math.radians(-4), math.radians(roll), math.radians(yaw))

def cover_A():
    img = sky([(0, '070a2e'), (.42, '241a66'), (.72, '8a2a86'), (1, 'ff5f9e')],
              [(1555, 800, 520, 500, 'ff2040', .42)], 722, 150, 68)
    img.alpha_composite(city())
    prop = panel()
    img.alpha_composite(bloom(prop, rad=60, gain=1.0)); img.alpha_composite(prop); img.alpha_composite(bloom(prop, rad=16, gain=.45))
    ch = young_A(); halo(img, ch.getchannel('A')); img.alpha_composite(ch)
    l1 = text_layer([('آخر دور', 1225, 160, 225, 'ffffff', rot(-9, -3), 800)])
    l2 = text_layer([('ما له زر!', 1205, 368, 236, 'ffd800', rot(-9, -3), 760)])
    brush(img, 1205, 382, 860, 180, 3.0)
    put_text(img, l1); put_text(img, l2)
    mark(img, [((96, 300), (40, 262)), ((124, 228), (92, 162)), ((190, 196), (186, 128))])
    return img

def cover_B():
    img = sky([(0, '120526'), (.4, '3a0f5c'), (.72, 'b02a6a'), (1, 'ff8a5c')],
              [(1500, 620, 560, 700, 'ff1030', .55)], 915, 720, 108)
    img.alpha_composite(city())
    prop = lift()
    img.alpha_composite(bloom(prop, rad=55, gain=.8)); img.alpha_composite(prop)
    old = old_B()
    sh = old.getchannel('A').filter(ImageFilter.GaussianBlur(sz(22)))
    img.alpha_composite(solid(sh.point(lambda v: int(v*.45)), (30, 0, 8)))
    img.alpha_composite(old)
    ch = young_B(); halo(img, ch.getchannel('A')); img.alpha_composite(ch)
    l1 = text_layer([('الشايب هذا', 945, 170, 188, 'ffffff', rot(8, 3), 610)])
    l2 = text_layer([('أنا!', 950, 430, 360, 'ffd800', rot(8, 3), 520)])
    brush(img, 955, 455, 570, 240, -3.0, seed=11)
    put_text(img, l1); put_text(img, l2)
    mark(img, [((110, 250), (52, 196)), ((170, 190), (150, 116)), ((86, 340), (22, 320))])
    return img

img = (cover_A() if WHICH == 'A' else cover_B()).convert('RGB')
os.makedirs(OUT, exist_ok=True)
p = os.path.join(OUT, f'cover-{WHICH.lower()}-v2')
img.save(p+'.png', optimize=True)
q = 95
while True:
    img.save(p+'.jpg', quality=q, optimize=True, subsampling=0)
    if os.path.getsize(p+'.jpg') < 1_900_000: break
    q -= 3
img.resize((320, 180), Image.LANCZOS).save(os.path.join(TMP, f'{WHICH}_small.png'))
print('done', p)
