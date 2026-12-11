# Rig an AI-made (TRELLIS) character onto the game's human skeleton so it keeps every animation.
# Run: blender -b -P tools/rig_raw.py -- assets/raw/hosa_trellis.glb assets/humans/hosa_hd.glb
import bpy, sys, os, math
from mathutils import Vector, Matrix
from mathutils.geometry import intersect_point_line

RAW, OUT = sys.argv[sys.argv.index('--') + 1:][:2]
GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(GAME, 'assets', 'humans', 'casual.glb'))
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
cas = [o for o in bpy.data.objects if o.type == 'MESH' and o.parent]
cpts = [o.matrix_world @ v.co for o in cas for v in o.data.vertices]
for o in list(bpy.data.objects):
    if o.type == 'MESH': bpy.data.objects.remove(o)

def profile(pts, n=60):
    lo, hi = min(p.z for p in pts), max(p.z for p in pts); out = []
    for k in range(n):
        z0 = lo + (hi - lo) * k / n; sl = [p for p in pts if z0 <= p.z < z0 + (hi - lo) / n]
        out.append((z0, (max(p.x for p in sl) - min(p.x for p in sl)) if sl else 0))
    return lo, hi, out
def shoulder_top(pts):   # highest height under the neck where the body is much wider than the neck
    lo, hi, pr = profile(pts); top = [w for z, w in pr if z > lo + (hi - lo) * .78 and w > 0]
    neck = min(top); nk = [i for i, (z, w) in enumerate(pr) if w == neck][0]
    for i in range(nk, 0, -1):
        if pr[i][1] > 1.8 * neck: return lo, pr[i][0]
    return lo, lo + (hi - lo) * .8

# ---- load the AI model, bake its transform, turn it to face the same way as the skeleton
bpy.ops.import_scene.gltf(filepath=RAW)
ro = [o for o in bpy.data.objects if o.type == 'MESH' and o not in cas][0]
me = ro.data; me.transform(ro.matrix_world); ro.parent = None; ro.matrix_world = Matrix()
for o in list(bpy.data.objects):
    if o.type == 'EMPTY': bpy.data.objects.remove(o)
# TRELLIS already faces the same way as the skeleton (-Y), so no turn needed
rp = [v.co for v in me.vertices]
rfl, rsh = shoulder_top(rp); cfl, csh = shoulder_top(cpts)
s = (csh - cfl) / (rsh - rfl)
torso = [p for p in rp if rfl + (rsh - rfl) * .7 < p.z < rsh]
rc = Vector(((min(p.x for p in torso) + max(p.x for p in torso)) / 2, (min(p.y for p in torso) + max(p.y for p in torso)) / 2, rfl))
W = arm.matrix_world
hip = W @ arm.data.bones['Hips'].head_local
me.transform(Matrix.Translation(Vector((hip.x, hip.y, cfl))) @ Matrix.Scale(s, 4) @ Matrix.Translation(-rc))
me.update()
P = [v.co.copy() for v in me.vertices]
print('FIT scale', round(s, 3), 'height', round(max(p.z for p in P) - min(p.z for p in P), 3))

# ---- bones (world space)
B = {b.name: b for b in arm.data.bones}
def hw(n): return W @ B[n].head_local
def tw(n): return W @ B[n].tail_local
segs = {}
for n in B:
    if n in ('Root', 'Body', 'PT.L', 'PT.R') or any(n.startswith(f) for f in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb')): continue
    a, b = hw(n), tw(n)
    if n == 'Head': b = a + (b - a).normalized() * max((b - a).length, .22)
    if n.startswith('Wrist'): b = hw('Middle3' + n[-2:])
    segs[n] = [a, b]

# ---- swing each skeleton arm down to where the model's arm is (the "A pose")
cx = hip.x; R = {}
for side in ('.L', '.R'):
    S = hw('UpperArm' + side); sg = 1 if S.x > cx else -1
    # gap between hand and thigh: scan for empty columns at hand height
    zone = [abs(p.x - cx) for p in P if cfl + (csh - cfl) * .42 < p.z < cfl + (csh - cfl) * .62 and (p.x - cx) * sg > 0]
    best, gap = 0, None; xs = sorted(zone)
    for i in range(1, len(xs)):
        if xs[i] - xs[i - 1] > best and xs[i - 1] > .05: best, gap = xs[i] - xs[i - 1], (xs[i] + xs[i - 1]) / 2
    armv = [p for p in P if (p.x - cx) * sg > gap and cfl + (csh - cfl) * .4 < p.z < S.z - .05]
    armv.sort(key=lambda p: p.z); hand = sum(armv[:max(1, len(armv) // 7)], Vector()) / max(1, len(armv) // 7)
    q = (hw('Middle3' + side) - S).rotation_difference(hand - S)
    R[side] = (S, q.to_matrix().to_4x4(), gap, sg, hand.z)
    print('ARM', side, 'gap', round(gap, 3), 'hand', tuple(round(x, 2) for x in hand), 'angle', round(math.degrees(q.angle), 1))
CHAIN = {sd: ['UpperArm' + sd, 'LowerArm' + sd, 'Wrist' + sd] for sd in ('.L', '.R')}
def rotA(sd, p): S, M, *_ = R[sd]; return S + (M @ (p - S).to_4d()).to_3d()
segA = {n: ([rotA(n[-2:], a), rotA(n[-2:], b)] if any(n in c for c in CHAIN.values()) else [a, b]) for n, (a, b) in segs.items()}

# ---- weights: nearest two bones, hands kept off the thighs
def dist(p, a, b):
    t = max(0, min(1, intersect_point_line(p, a, b)[1])); return (p - (a + (b - a) * t)).length
WTS = []
for p in P:
    allowed = list(segA)
    for sd, (S, M, gap, sg, hz) in R.items():
        low = cfl + (csh - cfl) * .4 < p.z < hz + (S.z - hz) * .45      # hand height only, never the boots
        if low and (p.x - cx) * sg > gap: allowed = CHAIN[sd]                     # hand / forearm column
        elif low: allowed = [n for n in allowed if n not in CHAIN[sd]]             # body next to the hand
    ds = sorted((dist(p, *segA[n]), n) for n in allowed)[:2]
    ws = [(1 / (d + .01) ** 4, n) for d, n in ds]; t = sum(w for w, n in ws)
    WTS.append([(w / t, n) for w, n in ws])

# ---- bend the model into the skeleton's own pose (arms out), using those weights
for i, v in enumerate(me.vertices):
    out = Vector()
    for w, n in WTS[i]:
        sd = n[-2:]
        if any(n in c for c in CHAIN.values()):
            S, M, *_ = R[sd]; out += w * (S + (M.inverted() @ (P[i] - S).to_4d()).to_3d())
        else: out += w * P[i]
    v.co = out
groups = {}
for i, ws in enumerate(WTS):
    for w, n in ws:
        if n not in groups: groups[n] = ro.vertex_groups.new(name=n)
        groups[n].add([i], w, 'ADD')
ro.name = 'HosaHD_Body'; ro.data.materials[0].name = 'Hosa_HD'
# take the reference sheet's purple rim light out of the painted colours (keeps the cyan glow and the orange)
import numpy as np
for img in bpy.data.images:
    if img.size[0] < 256: continue
    a = np.array(img.pixels[:], dtype=np.float32).reshape(-1, 4); r, g, b = a[:, 0], a[:, 1], a[:, 2]
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); d = mx - mn + 1e-6
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    purple = (hue > .62) & (hue < .92) & (d > .04)
    grey = (r * .3 + g * .59 + b * .11)
    for ch in (0, 1, 2): a[:, ch] = np.where(purple, grey * .9 + a[:, ch] * .1, a[:, ch])
    # strong yellows back to the sheet's orange (#FF7A1A): keep red, pull green down, drop blue
    r, g, b = a[:, 0], a[:, 1], a[:, 2]; sat = (np.maximum(r, g) - b) / (np.maximum(r, g) + 1e-6)
    yel = (r > .45) & (g > r * .55) & (sat > .55) & (b < g * .6)
    a[:, 1] = np.where(yel, r * .48, g); a[:, 2] = np.where(yel, r * .1, b)
    print('ORANGE', int(yel.sum()))

    img.pixels[:] = a.ravel(); img.pack()
    print('RECOLOUR', img.name, int(purple.sum()), 'purple pixels')

ro.parent = arm; ro.matrix_parent_inverse = W.inverted()
mod = ro.modifiers.new('Armature', 'ARMATURE'); mod.object = arm
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(GAME, OUT) if not os.path.isabs(OUT) else OUT, export_format='GLB', export_animations=True, export_skins=True, export_apply=False)
print('WROTE', OUT)
