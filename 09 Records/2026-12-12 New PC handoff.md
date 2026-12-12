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

## Mix-up and old laptop wipe (12 Dec, later)
- A "set up this PC" chat ran on the **old laptop** (MARIAS-LAPTOP, Samsung), not the new PC. Claude set up Blender MCP there and wrongly reported the new PC as done. Caught when Dylan said he was on the laptop. Notes corrected; the tested Blender MCP steps and helper scripts are saved (`PC setup/tools/blender-mcp-*.py`, [[Blender MCP setup]]).
- The laptop is going to family (it was Mam's, her work files stay). Claude removed Dylan's Hosa setup from it, not a full reset. `PC setup/old-laptop-cleanup.ps1` is the reusable script.

## Follow-ups
- [ ] Dylan: follow "Move to the new PC" in [[HANDOVER]] on the new Acer (install Git, Obsidian, Claude; clone; run setup.ps1)
- [ ] Claude (new PC): check computer name first, then phone-remote IP, then Blender MCP setup
- [x] 8 dropped plugins removed from claude.ai by Claude (12 Dec), Gmail kept. Superpowers is installed only in this laptop's Claude app, not the account, so it won't come to the new PC
- [ ] Dylan: HF token, CONNECT SPOTIFY, TikTok sign-in in the browser pane
- [ ] Old laptop: close Obsidian / turn off Obsidian Git after the move
- [x] Scout-morning task paused on the old laptop (12 Dec)
