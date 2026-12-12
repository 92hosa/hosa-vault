---
tags: [guide, skill]
---
# Blender MCP setup (new PC)

Lets Claude drive Blender and build 3D models for [[Arena Rush]] and [[Roblox games]]. Approved 11 Dec. See [[Skill library]].

**Status (12 Dec 2026, new PC HOSA):** steps 1, 2, 4 done (uv installed, `blender` server in `~/.claude.json`, Python 3.12 + blender-mcp pre-downloaded into `~/Tools/uv`). Steps 3 and 5 need a real terminal outside the Claude app (Blender saves the add-on to %APPDATA%, which the app only sees a private copy of): run `~/Tools/finish-setup.ps1` in a normal PowerShell window if it hasn't run yet. Then step 6.

## Steps (Claude, on the new PC)
1. Blender 5.3.1 is put in `~/Tools/blender-5.3.1-windows-x64` by `PC setup/setup.ps1`.
2. Install uv: `winget install --id astral-sh.uv -e --scope user`.
3. Add-on: download `addon.py` from github.com/ahujasid/blender-mcp (main) into `~/Tools/blender-mcp-addon/`, then
   `blender.exe --background --python "PC setup/tools/blender-mcp-install.py" -- <addon.py>` (installs + enables "MCP for Blender").
4. Add server `blender` to `~/.claude.json` `mcpServers`: command = full path to `uvx.exe` (under `%LOCALAPPDATA%\Microsoft\WinGet\Packages\astral-sh.uv_*`), args `--python 3.12 blender-mcp`, env `UV_PYTHON_INSTALL_DIR`, `UV_CACHE_DIR`, `UV_TOOL_DIR`, `UV_PYTHON_BIN_DIR` all under `~/Tools/uv`, and `DISABLE_TELEMETRY=true`.
   (uv can't install Python inside the Claude app's private AppData copy, hence `~/Tools/uv`.)
5. Shortcut **Blender for Claude** (desktop + Start menu): `blender.exe --python "<vault>/PC setup/tools/blender-mcp-autoconnect.py"`, opens Blender with the MCP already connected.
6. Test: launch the shortcut, check port 9876 listens. Dylan restarts the Claude app once.

## Using it
- Open **Blender for Claude**, then ask Claude. Blender has to stay open while Claude works.
- Ask for one thing at a time, for example "low-poly arena pillar". Export `.fbx` or `.obj` for Roblox Studio.
- The add-on lets Claude run code inside Blender, so only open it when you want Claude building.
