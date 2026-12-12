# Opens the Blender MCP server as soon as Blender is ready (used by "Blender for Claude").
import bpy
def _go():
    try:
        bpy.ops.blendermcp.start_server()
        print("Blender MCP: connected, Claude can build now")
    except Exception as e:
        print("Blender MCP autoconnect failed:", e)
    return None
bpy.app.timers.register(_go, first_interval=2.0)
