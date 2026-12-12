import bpy, sys
path = sys.argv[sys.argv.index("--")+1]
bpy.ops.preferences.addon_install(filepath=path, overwrite=True)
bpy.ops.preferences.addon_enable(module="addon")
bpy.ops.wm.save_userpref()
print("ENABLED:", "addon" in bpy.context.preferences.addons.keys())
