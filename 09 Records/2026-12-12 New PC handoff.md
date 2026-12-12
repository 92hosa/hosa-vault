---
type: record
date: 2026-12-12
source: Claude chat
topics: [new PC, handoff, cleanup, plugins]
---
# Record: New PC handoff

## Summary
Dylan got his new PC (Acer, Harvey Norman, about €2,200, i7, RTX 5070, 16 GB RAM, 512 GB SSD). Built a one-script move so nothing is retrained: the vault travels through GitHub, and `PC setup/setup.ps1` puts back everything outside the vault (video-learner skill, usage-saver hook, Claude memory, Command Center autostart + Ctrl+Alt+H, tv.json, git identity, yt-dlp, whisper, Blender 5.3.1). Tested on a fake new user folder: paths fix themselves if the username or vault folder changes, and re-running is safe. `HANDOVER.md` rewritten as current state with the step list.

## Decisions made
- Archived (not deleted) to `99 Archive/Ideas`: Bitcoin mining (score 1), Dropshipping (1.3), Faceless TikTok Shop (4.5), Underground music scout page (done, became UGM Scout Page), Parked ideas brief (outdated: it still said Roblox was parked).
- Archived `07 Reference/Claude skills shortlist.md`: `Skill library.md` replaces it.
- Plugins: keep Obsidian, Social Media Skills, Caveman, Humanizer, Tutor and Dylan's own three. Drop Superpowers, Marketing, Hyper Marketing, Design, Productivity, Persona, STORM, VideoDB, Obsidian Notes (reasons in [[Skill library]]).
- Scout-page morning task is not moved (project paused). Fixed copy kept in `PC setup/claude/scheduled-tasks/` (it pointed at the old `Scout page.md` name).
- Fixed `CLAUDE.md` pointing at the old `Scout page.md` name. All 8 open session logs marked summarized.

## New PC set up (12 Dec, later)
- Checked: vault cloned and in sync with GitHub, setup.ps1 ran fully (skill, hook, memory, tools, whisper model, Command Center live on 8777, git identity).
- Phone remote: PC Wi-Fi IP is **192.168.1.8**, link `http://192.168.1.8:8777/remote` (tested, works), put in [[Command Center]].
- Blender MCP done: uv installed (winget), add-on `MCP for Blender` installed + enabled in Blender 5.3.1 by script, registered in Claude's user config (`~/.claude.json`, server `blender`, telemetry off). New **Blender for Claude** shortcut (desktop + Start menu) opens Blender with the MCP already connected (tested: port 9876 listens). Restart the Claude app once to load it.
- Snag fixed: uv couldn't install Python inside the Claude app's private AppData copy, so uv's folders live in `~/Tools/uv` (set in the MCP config).

## Follow-ups
- [x] Dylan: follow "Move to the new PC" in [[HANDOVER]] (done 12 Dec)
- [x] Claude (new PC): new phone-remote IP, then Blender MCP setup (done 12 Dec)
- [ ] Dylan: restart the Claude app so the Blender tools show up, then open "Blender for Claude" and ask for a test model
- [x] 8 dropped plugins removed from claude.ai by Claude (12 Dec), Gmail kept. Superpowers is installed only in this laptop's Claude app, not the account, so it won't come to the new PC
- [ ] Dylan: HF token, CONNECT SPOTIFY, TikTok sign-in in the browser pane
- [ ] Old laptop: close Obsidian / turn off Obsidian Git after the move
- [x] Scout-morning task paused on the old laptop (12 Dec)
