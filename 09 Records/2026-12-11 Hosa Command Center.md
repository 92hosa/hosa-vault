---
type: record
date: 2026-12-11
source: Claude chat
topics: [command center, tv, spotify, obsidian]
---
# Record: Hosa Command Center

## Summary
Built the [[Command Center]] from the [[Hosa Command Center|brief]]: a local page with the vault as a 3D galaxy (click a star to zoom, double-click to open), HUD panels (main mission, queue, Lock-in board, latest record, clock), a Spotify player with "now playing", and a TV remote for the Samsung S95B. Added a phone remote (`/remote`) that works over Wi-Fi from any phone while the PC is on. Installed the Custom Frames plugin so it opens inside Obsidian (ribbon rocket icon).

## Decisions made
- One PowerShell server (`serve.ps1`, plain TCP on port 8777) does everything: vault scan, TV bridge, phone access. Vault data only shows on the PC itself; the phone only gets the remote.
- Spotify "now playing" uses the PKCE login, so it only needs a Client ID (no secret to type or store).
- The phone talks to the TV through the PC, because a phone browser can't reach the TV's secure port directly.

## Follow-ups
- [x] Spotify developer app "Hosa Command Center" made, Client ID saved in `tv.json`
- [ ] Click CONNECT SPOTIFY on the dashboard once
- [ ] First TV button press: press Allow on the TV
- [ ] Phone: open the phone link in Safari, Share, Add to Home Screen
- [ ] Add Crunchyroll, TikTok and Prime Video TV app IDs
- [x] Server starts by itself with Windows (undo: Win + R, shell:startup, delete the shortcut)
