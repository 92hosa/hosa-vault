---
tags: [guide, skill]
---
# Blender MCP setup (new PC)

Lets Claude drive Blender and build 3D models for [[Arena Rush]] and [[Roblox games]]. Approved 11 Dec. See [[Skill library]].

**Status: done on the new PC (12 Dec 2026).** Claude did all of it.

## What's in place
- Blender 5.3.1 (portable): `~/Tools/blender-5.3.1-windows-x64`.
- uv (runs the MCP), installed with winget. Its Python and cache live in `~/Tools/uv`, because uv can't install Python inside the Claude app's private AppData copy.
- Add-on "MCP for Blender" (from github.com/ahujasid/blender-mcp, copy in `~/Tools/blender-mcp-addon/addon.py`), installed and enabled in Blender.
- Claude config: server `blender` in `~/.claude.json` (`uvx --python 3.12 blender-mcp`, telemetry off).
- **Blender for Claude** shortcut (desktop + Start menu): opens Blender with the MCP already connected (`autoconnect.py`), no N-panel clicking.

## Using it
- Open **Blender for Claude**, then ask Claude. Blender has to stay open while Claude works.
- Ask for one thing at a time, for example "low-poly arena pillar". Big scenes take a few tries.
- Export as `.fbx` or `.obj` for Roblox Studio.
- The add-on lets Claude run code inside Blender, so only open it when you want Claude building. Plain Blender (not the shortcut) stays unconnected.

## If it breaks
- Tools missing in Claude: restart the Claude app.
- "Could not connect to Blender": open Blender with the shortcut, or press N in the 3D view, MCP for Blender tab, **Connect to Claude**.
- Redo the add-on: `blender --background --python install_mcp.py -- addon.py` (Claude can do it).
