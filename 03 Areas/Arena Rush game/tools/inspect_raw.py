import bpy, sys
from mathutils import Vector
f = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f)
for o in bpy.data.objects:
    if o.type != 'MESH': print('OBJ', o.type, o.name); continue
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    lo = Vector([min(p[i] for p in pts) for i in range(3)]); hi = Vector([max(p[i] for p in pts) for i in range(3)])
    print('MESH', o.name, len(o.data.vertices), 'verts', len(o.data.polygons), 'faces', 'mats', [m.name for m in o.data.materials])
    print('BOX lo', tuple(round(x, 3) for x in lo), 'hi', tuple(round(x, 3) for x in hi))
    # width profile by height: helps find arms/shoulders
    h = hi.z - lo.z
    for k in range(0, 20):
        z0 = lo.z + h * k / 20; sl = [p for p in pts if z0 <= p.z < z0 + h / 20]
        if sl: print('Z%.2f' % (k / 20), 'x', round(min(p.x for p in sl), 3), round(max(p.x for p in sl), 3), 'y', round(min(p.y for p in sl), 3), round(max(p.y for p in sl), 3))
for m in bpy.data.materials:
    if m.node_tree:
        print('MAT', m.name, [n.type for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'], [i.size[:] for i in bpy.data.images])
