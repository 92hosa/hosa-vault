---
type: brief
status: built
created: 2026-12-11
---
# Brief: Hosa Command Center

Dylan wants a "Jarvis"-style command center for his vault: animated, futuristic, made for him, with layouts he's never seen before. Purple anime space vibe to match the **Hosa Galaxy** theme (`.obsidian/snippets/hosa-galaxy.css`, wallpaper `07 Reference/Images/Hosa Galaxy wallpaper.jpg`).

## Must have
- Vault as a living 3D galaxy: notes = stars, links = lines, folders = colour clusters (colours from `.obsidian/graph.json`). Clicking a star opens the note in Obsidian (`obsidian://open?vault=Hosa%20Vault&file=...`).
- HUD panels: main project (priority 1) + its `next_step`, today's date/time, Lock-in board top ideas, latest record.
- **Music:** a Spotify embed (playlist player, no account setup needed). "Now playing" needs a free Spotify developer app: Dylan creates it and types any secrets himself.
- **TV remote panel:** launch apps on the TV over Wi-Fi (details below).

## TV facts (found 2026-12-11)
- (Update: Dylan's own TV is the bedroom UE46F5500 at 192.168.1.1. The S95B is another TV on the Wi-Fi.)
- Samsung **S95B 55" QD-OLED (2022)**, Tizen, IP `192.168.1.2` (may change; scan ports 8001/8002 to find it).
- Device info: `GET http://192.168.1.2:8001/api/v2/`
- App status: `GET http://192.168.1.2:8001/api/v2/applications/<id>`. Launch with `POST` to the same URL (not tested yet). Keys and more need `wss://IP:8002` with a token, and the TV asks "Allow?" on screen the first time.
- Installed: YouTube `111299001912`, Netflix `3201907018807`, Disney+ `3201901017640`, Apple TV `3201807016597`, Spotify `3201606009684`.
- Not checked yet: Crunchyroll, TikTok, Prime Video IDs.

## How to build (cheap)
- One local HTML page plus a small vault-scan script that writes the graph JSON. Serve it locally (copy the pattern in `03 Areas/Arena Rush game/tools/serve.ps1`), since a browser page can't call the TV from a public site. No Python/Node on this PC: use PowerShell or Perl.
- Open it inside Obsidian if possible (Custom Frames plugin, with Dylan's OK), or in the browser.
- No screenshots unless asked. One chat for this job.

## Built (2026-12-11)
See [[03 Areas/Command Center/Command Center|Command Center]]. Start with `start.bat`.
