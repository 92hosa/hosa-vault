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
- 11 Dec v2 redesign: Y2K / Jhené / anime look, animated original wallpaper scenes, My Pics folder for Dylan's own photos (Claude doesn't download celebrity photos).
- Records are automatic from now on: Claude saves or updates one record per topic when a task is done, and the next session turns any unsummarized session log into a record.
- One PowerShell server (`serve.ps1`, plain TCP on port 8777) does everything: vault scan, TV bridge, phone access. Vault data only shows on the PC itself; the phone only gets the remote.
- Spotify "now playing" uses the PKCE login, so it only needs a Client ID (no secret to type or store).
- The phone talks to the TV through the PC, because a phone browser can't reach the TV's secure port directly.

## Follow-ups
- [x] Spotify developer app "Hosa Command Center" made, Client ID saved in `tv.json`
- [ ] Click CONNECT SPOTIFY on the dashboard once
- [ ] First TV button press: press Allow on the TV
- [ ] Phone: open the phone link in Safari, Share, Add to Home Screen
- [x] Prime Video button added (ID 3201910019365)
- [x] Found Dylan's own TV: "[TV] Bed room", Samsung UE46F5500 (2013) at 192.168.1.1, old remote protocol on port 55000. The remotes now control only this TV; all S95B code was removed (Dylan only wants his own TV).
- [ ] Crunchyroll, TikTok and Prime Video can't run on the 2013 bedroom TV (no apps for it). Options: use the S95B, or a streaming stick later.
- [x] Server starts by itself with Windows (undo: Win + R, shell:startup, delete the shortcut)
