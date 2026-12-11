# blender -b -P inspect_glb.py -- file.glb : lists meshes, materials, bones, actions
import bpy, sys
f = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=f)
for o in bpy.data.objects:
    if o.type == 'MESH':
        print('MESH', o.name, [m.name for m in o.data.materials], len(o.data.vertices), 'parent', o.parent and o.parent.name)
    if o.type == 'ARMATURE':
        print('BONES', [b.name for b in o.data.bones])
print('ACTIONS', len(bpy.data.actions), [a.name for a in bpy.data.actions][:6])
import mathutils
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
print('ARMSCALE', tuple(arm.scale), 'ROT', tuple(arm.rotation_euler))
for n in ['Hips', 'Spine', 'Chest', 'Head', 'UpperArmL', 'LowerLegL', 'FootL']:
    b = arm.data.bones.get(n)
    if b: print('BONEPOS', n, tuple(round(v, 3) for v in (arm.matrix_world @ b.head_local)))
