---
tags: [guide, skill]
---
# Blender MCP setup (new PC)

Lets Claude drive Blender and build 3D models for [[Arena Rush]] and [[Roblox games]]. Approved 11 Dec. See [[Skill library]].

The old PC has neither Blender nor `uv`, so the setup happens on the new PC. In a chat on the new PC, say "set up Blender MCP" and Claude does steps 1, 2 and 4. You click any Windows "allow changes" prompts and do step 3.

## Steps
1. **Install Blender** (free, about 350 MB, from blender.org): `winget install BlenderFoundation.Blender`
2. **Install uv** (about 20 MB, runs the MCP): `winget install astral-sh.uv`
3. **Blender add-on (you do this):**
   - Download `addon.py` from github.com/ahujasid/blender-mcp.
   - In Blender, go to Edit, then Preferences, then Add-ons. Click "Install from disk" and pick `addon.py`. Tick "Blender MCP".
   - In the 3D view, press N. Open the BlenderMCP tab and click **Connect to Claude**.
4. **Connect it to Claude:** `claude mcp add blender --scope user -- uvx blender-mcp`. Then restart the Claude app.

## Using it
- Blender has to be open, with the add-on connected, while Claude works.
- Ask for one thing at a time, for example "low-poly arena pillar". Big scenes take a few tries.
- Export as `.fbx` or `.obj` for Roblox Studio.
- The add-on lets Claude run code inside Blender, so only connect it when you want Claude building.
