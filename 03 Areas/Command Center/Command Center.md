---
type: area
area: Fun
created: 2026-12-11
---
# Hosa Command Center

Jarvis-style dashboard for the vault, built from [[Hosa Command Center|the brief]].

## Start it
It starts by itself, hidden, when the PC turns on (`keep-alive.ps1` restarts it if it ever stops; log in `server.log`).

**Open it:**
- **Ctrl + Alt + H** anywhere in Windows: opens it in the browser (Start menu shortcut "Hosa Command Center").
- **Alt + H** inside Obsidian: opens it as an Obsidian tab.
- Or click the rocket: 2nd icon from the top in the thin icon strip on the far left of Obsidian (the "ribbon", turned on 11 Dec).
- Or type `http://127.0.0.1:8777` in a browser. If the Obsidian tab is white, click the round-arrow reload button at the top right of the tab. To start it by hand: double-click `start.bat`. To turn auto-start off: Win + R, `shell:startup`, delete "Hosa Command Center".

## Phone remote
With the server running, open **`http://192.168.1.31:8777/remote`** (new PC, Wi-Fi IP from 12 Dec 2026; if it stops working the router gave the PC a new IP, so use the link shown in the server window and on the TV panel) in Safari on the same Wi-Fi, then Share > Add to Home Screen. Swipe the pad to move, tap for OK. Works without Claude or Obsidian, but the PC must be on with the server running. For when the PC is off, Samsung SmartThings is the official free remote app.

## What's on it
- **Home galaxy (v3.2, start screen):** Obsidian opens straight onto it (Homepage plugin runs the Command Center on startup). Pure black space with grey dust, a black hole in the middle (gold glowing disk) with a HOME tag, your notes as white stars grouped by folder with web lines, and thin orbit rings with comets. Click a folder tag or star to zoom in, double-click a star to open the note, ◎ or Esc goes back to centre. Click HOME or the black hole (or press Enter, or "Command Center" at the top) to dive in and land on the dashboard. The black-hole button in the dock takes you back out.
- **Look (v3, 11 Dec):** star logo, 4 cards (music, galaxy, main quest, Lock-in board), and a dock at the bottom. Removed: ticker, Last chapter card, Vibe card, Y2K Chrome and Neo Tokyo scenes. A rotating one-liner sits under the greeting.
- **Scenes (round buttons in the dock):** Sound Bath, Hosa Galaxy, Chilombo (original golden-hour volcano island, palms, gold sparkles, light leaks) and Jhené Pics (your own pics from the `Wallpapers` folder with a warm vintage film look; "find some on Pinterest" and "this folder" links under the greeting). Press H or ★ for wallpaper-only mode, double-click to come back.
- **Dock apps:** Pinterest, TikTok, YouTube, Spotify, Instagram, Roblox Create, Claude, ChatGPT.
- **Mini screen (T or the phone icon):** a small floating phone screen you can drag anywhere. Paste TikTok or YouTube links (several at once is fine) and press Enter; ‹ › skips through the queue. ↗ opens the real TikTok For You feed in a phone-sized window (TikTok doesn't let other pages show its feed). Short `vm.tiktok` links need opening once to get the full link.
- **Pocket remote (R or the remote icon):** small floating remote for the bedroom TV. Esc closes it.
- **Galaxy:** every note is a star, links are lines, folders are colour clusters. Click a star to zoom in, double-click (or OPEN) to open it in Obsidian. `/` searches, `H` hides the panels.
- **Main mission:** the priority 1 project and its `next_step`, plus the queue.
- **Lock-in board:** top ideas by score (green = do now, amber = schedule, grey = park) and the latest record.
- **Audio deck:** Spotify player. Paste any playlist link and press LOAD. Log in to Spotify in the browser for full songs.
- **TV:** the pocket remote controls the bedroom TV only ("[TV] Bed room", Samsung UE46F5500, 2013, `192.168.1.1`): arrows, OK, back, volume, mute, Smart Hub, source, HDMI, channels, guide, power off. It can't be turned on over Wi-Fi. The S95B was removed (not Dylan's).

## Files
- `index.html`: the page. `serve.ps1`: server (vault scan + TV bridge). `tv.json`: TV address and pairing token (made automatically).

## Later
- Crunchyroll, TikTok and Prime Video TV app IDs not added yet.
