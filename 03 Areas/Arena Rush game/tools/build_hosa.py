# Builds assets/humans/hosa.glb from the CC0 Quaternius casual body: Hosa's colours + tactical gear.
# Run: blender -b -P tools/build_hosa.py
import bpy, bmesh, os
from mathutils import Vector, Matrix

GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(GAME, 'assets', 'humans', 'casual.glb')
OUT = os.path.join(GAME, 'assets', 'humans', 'hosa.glb')

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
for o in list(bpy.data.objects):
    if o.type == 'MESH' and o.parent is None: bpy.data.objects.remove(o)   # stray icosphere
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
mesh = {o.name.split('_')[-1]: o for o in bpy.data.objects if o.type == 'MESH'}

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

def mat(name, hexc, metal=0, rough=.6, glow=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True; p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = lin(hexc); p.inputs['Metallic'].default_value = metal; p.inputs['Roughness'].default_value = rough
    if glow: p.inputs['Emission Color'].default_value = lin(glow); p.inputs['Emission Strength'].default_value = 3
    return m

# palette from the reference sheet (assets/reference/hosa.png)
M = dict(jacket=mat('Hosa_Jacket', '#2a2b31'), carrier=mat('Hosa_Carrier', '#1c1d22', .1, .7), accent=mat('Hosa_Accent', '#FF7A1A'),
         metal=mat('Hosa_Metal', '#9a9ea6', .7, .35), grey=mat('Hosa_Grey', '#6e7078', .4, .5), glow=mat('Hosa_Glow', '#00F0FF', glow='#00F0FF'),
         cargo=mat('Hosa_Cargo', '#26272d'), boot=mat('Hosa_Boot', '#222328', .2, .5), dark=mat('Hosa_Dark', '#15161a', .2, .6))

# recolour the clothes by swapping material slots
swap = {'LightBrown': M['jacket'], 'LightBlue': M['cargo'], 'White': M['boot'], 'Red_Dark': M['grey']}
for o in mesh.values():
    for s in o.material_slots:
        if s.material and s.material.name in swap: s.material = swap[s.material.name]

# baggier clothes: push the trouser and shirt surfaces outwards (keeps the skinning, so animations still work)
def inflate(o, matname, d):
    sf = o.matrix_world.to_scale().x; me = o.data
    idx = {i for i, s in enumerate(o.material_slots) if s.material and s.material.name == matname}
    vs = {v for p in me.polygons if p.material_index in idx for v in p.vertices}
    from mathutils import kdtree
    kd = kdtree.KDTree(len(vs))
    for i in vs: kd.insert(me.vertices[i].co * sf, i)
    kd.balance(); new = {}
    for i in vs:   # copies of the same corner (within 0.6 mm) share one direction, so no cracks open
        n = Vector()
        for _, j, _ in kd.find_range(me.vertices[i].co * sf, .0006): n += me.vertices[j].normal
        new[i] = me.vertices[i].co + n.normalized() * (d / sf)
    for i, c in new.items(): me.vertices[i].co = c


inflate(mesh['Legs'], 'Hosa_Cargo', .022); inflate(mesh['Body'], 'Hosa_Jacket', .012)

# measure the body in rest pose
def verts_by_bone(o):
    names = {g.index: g.name for g in o.vertex_groups}; out = {}
    for v in o.data.vertices:
        if not v.groups: continue
        g = max(v.groups, key=lambda g: g.weight)
        out.setdefault(names[g.group], []).append(o.matrix_world @ v.co)
    return out
VB = {}
for o in mesh.values():
    for k, l in verts_by_bone(o).items(): VB.setdefault(k, []).extend(l)
def bbox(*bones):
    pts = [p for b in bones for p in VB.get(b, [])]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return lo, hi, (lo + hi) / 2, hi - lo
def bone_head(n): return arm.matrix_world @ arm.data.bones[n].head_local

# which way is "forward": from the head bone towards the eyes
head = mesh['Head']; eye_i = [i for i, s in enumerate(head.material_slots) if s.material and s.material.name == 'Eye'][0]
eyes = [head.matrix_world @ head.data.vertices[v].co for p in head.data.polygons if p.material_index == eye_i for v in p.vertices]
FWD = 1 if sum(e.y for e in eyes) / len(eyes) > bone_head('Head').y else -1

def finish(name, bm, m, bone):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(m)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.parent = arm; o.matrix_parent_inverse = arm.matrix_world.inverted()
    vg = o.vertex_groups.new(name=bone); vg.add(list(range(len(me.vertices))), 1.0, 'REPLACE')
    mod = o.modifiers.new('Armature', 'ARMATURE'); mod.object = arm
    for p in me.polygons: p.use_smooth = True
    made.append(o); return o

def place(bm, c, s, rot=0, pre=None):
    R = Matrix.Rotation(rot, 3, 'Y')   # tilt in the front view
    for v in bm.verts:
        p = Vector((v.co.x * s[0], v.co.y * s[1], v.co.z * s[2]))
        if pre: p = pre @ p
        v.co = R @ p + c

def box(name, c, s, m, bone, bev=.012, rot=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); place(bm, c, s, rot)
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, min(s) * .3), segments=2, affect='EDGES')
    return finish(name, bm, m, bone)

def band(name, c, rx, ry, h, m, bone, rot=0, r2=1):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=28, radius1=1, radius2=r2, depth=1); place(bm, c, (rx, ry, h), rot)
    return finish(name, bm, m, bone)

def tri(name, c, r, m, bone):   # downward-pointing glowing triangle, flat on the back
    bm = bmesh.new(); pts = [(-r, .6 * r), (r, .6 * r), (0, -r)]
    a = [bm.verts.new(c + Vector((x, -FWD * .004, z))) for x, z in pts]; b = [bm.verts.new(c + Vector((x, FWD * .004, z))) for x, z in pts]
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(3): bm.faces.new((a[i], a[(i + 1) % 3], b[(i + 1) % 3], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return finish(name, bm, m, bone)

F = Vector((0, FWD, 0)); made = []; Z = lambda z: Vector((0, 0, z)); X = lambda x: Vector((x, 0, 0))
# --- neck: dark gaiter + orange hood collar
nlo, nhi, nc, ns = bbox('Neck')
band('Hosa_Gaiter', nc - Z(ns.z * .1), ns.x * .62, ns.y * .62, ns.z * .9, M['dark'], 'Neck')
lo, hi, c, s = bbox('Chest', 'Torso')
band('Hosa_Hood', Vector((nc.x, nc.y, nlo.z + .03)), ns.x * 1.5, ns.y * 1.5, .1, M['accent'], 'Chest', r2=.72)
box('Hosa_HoodBack', Vector((nc.x, nc.y, nlo.z + .04)) - F * (ns.y * 1.25), (ns.x * 2.3, .09, .15), M['accent'], 'Chest', .035)
# --- plate carrier: shoulder straps, 4 mag pouches with orange stripes, cyan chips
vw, vd, vh = s.x * 1.08, s.y * 1.2, s.z * .82
vc = c + Z(-s.z * .04)
box('Hosa_Carrier', vc, (vw, vd, vh), M['carrier'], 'Chest', .025)
for sx in (-1, 1):
    box('Hosa_Strap%d' % sx, vc + X(sx * vw * .3) + Z(vh / 2 + .012), (vw * .17, vd * 1.04, .03), M['carrier'], 'Chest', .008)
    box('Hosa_Chip%d' % sx, vc + F * (vd / 2 + .004) + X(sx * vw * .27) + Z(vh * .3), (vw * .13, .01, vh * .07), M['glow'], 'Chest', .003)
for i, dx in enumerate((-.3, -.1, .1, .3)):
    p = vc + F * (vd / 2 + .022) + X(vw * dx) + Z(-vh * .14)
    box('Hosa_Mag%d' % i, p, (vw * .17, .045, vh * .34), M['dark'], 'Chest', .008)
    box('Hosa_MagStripe%d' % i, p + F * .024 + Z(vh * .06), (vw * .15, .006, vh * .045), M['accent'], 'Chest', .002)
# --- back plate with cyan triangle and orange harness
bp = vc - F * (vd / 2 + .022)
box('Hosa_BackPlate', bp + Z(vh * .08), (vw * .62, .04, vh * .62), M['carrier'], 'Chest', .015)
tri('Hosa_BackTri', bp - F * .024 + Z(vh * .2), vw * .14, M['glow'], 'Chest')
for sx in (-1, 1): box('Hosa_Harness%d' % sx, vc - F * (vd / 2 + .006) + X(sx * vw * .36), (.032, .012, vh * .98), M['accent'], 'Chest', .003)
# --- belt
alo, ahi, ac, asz = bbox('Abdomen'); bz = alo.z + .01
sl = [p for l in VB.values() for p in l if abs(p.z - bz) < .035]
blo = Vector((min(p.x for p in sl), min(p.y for p in sl), bz)); bhi = Vector((max(p.x for p in sl), max(p.y for p in sl), bz))
bc, bs = (blo + bhi) / 2, bhi - blo
band('Hosa_Belt', bc, bs.x * .55, bs.y * .58, .055, M['dark'], 'Hips')
box('Hosa_Buckle', bc + F * (bs.y * .58), (.07, .02, .045), M['metal'], 'Hips', .006)
for sx in (-1, 1):
    for k in (.55, .85): box('Hosa_BeltPouch%d%d' % (sx, int(k * 10)), bc + X(sx * bs.x * .5 * k) - F * (bs.y * .3 * k), (.06, .055, .075), M['dark'], 'Hips', .008)
# --- arms, legs, feet
for side in ('L', 'R'):
    ua = bone_head('UpperArm.' + side); sx = 1 if ua.x > bc.x else -1
    ulo, uhi, uc, us = bbox('UpperArm.' + side); t = min(us.y, us.z)
    rot = sx * .35
    box('Hosa_Pad' + side, ua + Vector((sx * t * .55, 0, t * .62)), (t * 1.75, t * 1.6, t * .42), M['metal'], 'UpperArm.' + side, .045, rot)
    box('Hosa_PadGlow' + side, ua + Vector((sx * t * .62, 0, t * .62)) + Matrix.Rotation(rot, 3, 'Y') @ Z(t * .22), (t * .7, t * .55, .014), M['glow'], 'UpperArm.' + side, .004, rot)
    band('Hosa_ArmBand' + side, ua + X(sx * us.x * .55), us.z * .58, us.y * .58, .045, M['accent'], 'UpperArm.' + side, 1.5708)
    llo_, lhi_, lc_, ls_ = bbox('LowerArm.' + side); at = min(ls_.y, ls_.z)
    box('Hosa_Bracer' + side, lc_ + X(sx * ls_.x * .12), (ls_.x * .5, at * 1.2, at * 1.2), M['grey'], 'LowerArm.' + side, .02)
    band('Hosa_Wrist' + side, bone_head('Wrist.' + side) - X(sx * .035), at * .66, at * .66, .035, M['accent'], 'LowerArm.' + side, 1.5708)
    # legs
    kn = bone_head('LowerLeg.' + side); llo, lhi, lc, ls = bbox('LowerLeg.' + side); lt = min(ls.x, ls.y)
    box('Hosa_Knee' + side, kn + F * lt * .52, (lt * 1.0, lt * .5, lt * 1.2), M['metal'], 'LowerLeg.' + side, .03)
    tlo, thi, tc, ts = bbox('UpperLeg.' + side); ox = thi.x if sx > 0 else tlo.x
    if side == 'R':   # pistol holster
        box('Hosa_Holster', Vector((ox + sx * .03, tc.y, tc.z - ts.z * .05)), (.055, ts.y * .6, ts.z * .42), M['dark'], 'UpperLeg.R', .012)
        box('Hosa_HolsterGrip', Vector((ox + sx * .03, tc.y + F.y * ts.y * .1, tc.z + ts.z * .2)), (.04, .05, .07), M['grey'], 'UpperLeg.R', .008)
        for k in (.15, -.2): band('Hosa_HolsterStrap%d' % int(k * 100), Vector((tc.x, tc.y, tc.z + ts.z * k)), ts.x * .54, ts.y * .54, .025, M['dark'], 'UpperLeg.R')
    else:             # orange drop strap, small pouch, shin stripe
        box('Hosa_DropStrap', tc + F * (ts.y * .5 + .006), (.05, .012, ts.z * .5), M['accent'], 'UpperLeg.L', .003, -sx * .45)
        box('Hosa_DropBuckle', tc + F * (ts.y * .5 + .012) + Z(ts.z * .18) + X(-sx * ts.z * .1), (.045, .01, .045), M['metal'], 'UpperLeg.L', .004)
        box('Hosa_ThighPouch', Vector((ox + sx * .025, tc.y, tc.z - ts.z * .1)), (.045, ts.y * .5, ts.z * .28), M['dark'], 'UpperLeg.L', .01)
        box('Hosa_ShinStripe', lc + F * (lt * .5 + .004) + Z(ls.z * .05), (.045, .01, ls.z * .32), M['accent'], 'LowerLeg.L', .003, sx * .5)
    # chunky boots: cuff, metal toe cap, cyan sole glow
    flo, fhi, fc, fs = bbox('Foot.' + side)
    band('Hosa_BootCuff' + side, Vector((lc.x, lc.y, fhi.z + .02)), lt * .78, lt * .78, .12, M['boot'], 'LowerLeg.' + side)
    box('Hosa_BootShell' + side, Vector((fc.x, fc.y, flo.z + fs.z * .35)), (fs.x * 1.15, fs.y * 1.05, fs.z * .7), M['boot'], 'Foot.' + side, .03)
    front = fc.y + F.y * fs.y / 2
    box('Hosa_Toe' + side, Vector((fc.x, front - F.y * fs.y * .17, flo.z + fs.z * .3)), (fs.x * 1.18, fs.y * .3, fs.z * .5), M['grey'], 'Foot.' + side, .02)

    for k in (-1, 1): box('Hosa_SoleGlow%s%d' % (side, k), Vector((fc.x + k * (fs.x * .55 + .004), fc.y, flo.z + .025)), (.01, fs.y * .5, .02), M['glow'], 'Foot.' + side, .003)

print('FWD', FWD, 'GEAR', len(made), 'UPPERARM', tuple(round(x, 3) for x in us), 'FOOT', tuple(round(x, 3) for x in fs))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=True, export_skins=True, export_apply=False)
print('WROTE', OUT, os.path.getsize(OUT))
