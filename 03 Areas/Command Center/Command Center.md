---
type: area
area: Fun
created: 2026-12-11
---
# Hosa Command Center

Jarvis-style dashboard for the vault, built from [[Hosa Command Center|the brief]].

## Start it
It starts by itself, hidden, when the PC turns on (`keep-alive.ps1` restarts it if it ever stops; log in `server.log`). Open `http://127.0.0.1:8777` in a browser, or click the rocket icon in Obsidian. If the Obsidian tab is white, click the round-arrow reload button at the top right of the tab. To start it by hand: double-click `start.bat`. To turn auto-start off: Win + R, `shell:startup`, delete "Hosa Command Center".

## Phone remote
With the server running, open the phone link shown in the server window and on the TV panel (looks like `http://192.168.1.x:8777/remote`) in Safari on the same Wi-Fi, then Share > Add to Home Screen. Swipe the pad to move, tap for OK. Works without Claude or Obsidian, but the PC must be on with the server running. For when the PC is off, Samsung SmartThings is the official free remote app.

## What's on it
- **Look (v2, 11 Dec):** Y2K glass-card layout. Animated wallpaper scenes: Sound Bath (Jhené-style sunset + butterflies), Y2K Chrome, Neo Tokyo (anime night, sakura), Hosa Galaxy, and My Pics (rotates photos from the `Wallpapers` folder). Press H or the ✦ button for wallpaper-only mode, double-click to come back.
- **Galaxy:** every note is a star, links are lines, folders are colour clusters. Click a star to zoom in, double-click (or OPEN) to open it in Obsidian. `/` searches, `H` hides the panels.
- **Main mission:** the priority 1 project and its `next_step`, plus the queue.
- **Lock-in board:** top ideas by score (green = do now, amber = schedule, grey = park) and the latest record.
- **Audio deck:** Spotify player. Paste any playlist link and press LOAD. Log in to Spotify in the browser for full songs.
- **TV link:** remote for the bedroom TV only ("[TV] Bed room", Samsung UE46F5500, 2013, `192.168.1.1`): arrows, OK, back, volume, mute, Smart Hub, source, HDMI, channels, guide, power off. It can't be turned on over Wi-Fi. The S95B was removed (not Dylan's).

## Files
- `index.html`: the page. `serve.ps1`: server (vault scan + TV bridge). `tv.json`: TV address and pairing token (made automatically).

## Later
- Crunchyroll, TikTok and Prime Video TV app IDs not added yet.
