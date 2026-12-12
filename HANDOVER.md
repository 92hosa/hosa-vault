# HANDOVER: start here

*Rewritten 12 Dec 2026 for the move to the new PC. Current state only; history is in `09 Records/`. Read this, then `CLAUDE.md`, `07 Reference/Claude Playbook.md`, `07 Reference/Lessons.md` and `About Me/`.*

## Who this is for
**Dylan "Hosa" Idahosa**, 22, Dublin. Handle **92hosa**. Profile: `About Me/Profile.md`. Taste: `About Me/What Hosa is into.md`. Money: `03 Areas/Money.md`. People: `03 Areas/People.md`.
**Talk to him:** straight talk + hype, simple words, no jargon. When he's burnt out, give one pick and do the work.
**His blocker:** too many ideas, no start. One main project; new ideas get a Lock-in score in `06 Ideas` (Impact × Urgency × Energy ÷ Effort: 15+ now, 6+ schedule, under 6 park).

## The PC
New Acer desktop from Harvey Norman (12 Dec 2026, about €2,200): Intel i7, RTX 5070, 16 GB RAM, 512 GB SSD (Dylan's memory, not checked yet). The old laptop is retired once the new PC is set up.

## Move to the new PC (Dylan, about 20 minutes)
1. Install three things: **Git for Windows** (git-scm.com, all defaults), **Obsidian** (obsidian.md), **Claude desktop app** (claude.ai/download). Sign in to Claude with the same account: plugins, connectors (vidIQ, Gmail) and Claude's own skills come with the account.
2. Open PowerShell (Win + X, then Terminal) and paste:
   `git clone https://github.com/92hosa/hosa-vault.git "$HOME\Documents\Hosa Vault"`
   A GitHub sign-in window pops up once: sign in.
3. Then paste:
   `powershell -ExecutionPolicy Bypass -File "$HOME\Documents\Hosa Vault\PC setup\setup.ps1"`
   It puts Claude's skill, usage-saver hook and memory in place, sets up the Command Center (starts with Windows, Ctrl + Alt + H) and downloads the free tools (yt-dlp, whisper model, Blender 5.3.1). About 600 MB, 5 to 10 minutes. If Windows Firewall asks about PowerShell, press Allow (that's for the phone remote).
4. Obsidian: Open folder as vault → `Documents\Hosa Vault` → **Trust author and enable plugins**.
5. Claude app → Code tab → folder `Documents\Hosa Vault` → say **"new PC, carry on"**.
6. Old laptop (going to family, Mam's work stuff stays): copy off any personal files, then in PowerShell paste
   `git -C "$HOME\Documents\Hosa Vault" pull; powershell -ExecutionPolicy Bypass -File "$HOME\Documents\Hosa Vault\PC setup\old-laptop-cleanup.ps1"`
   It removes only Dylan's setup: vault, Claude, Obsidian, GitHub sign-in, HF token, tools, Command Center. Then remove Dylan's profile in Chrome/Edge (profile icon, gear, Remove), which signs out Google, TikTok, Spotify and the rest. If Dylan has his own Windows login on it, removing that account from Mam's login (Settings, Accounts, Other users) does all of this in one go.

**Only Dylan can do these (once):** Hugging Face token (run `03 Areas/Arena Rush game/tools/save-hf-token.ps1`, paste the token), CONNECT SPOTIFY on the Command Center, sign in to TikTok in Claude's browser pane, remove the dropped plugins (list in `07 Reference/Skill library.md`, "Plugin cleanup").

### For Claude on the first session on the new PC (mostly done 12 Dec 2026)
*Done on PC "HOSA": Git + Obsidian installed, vault cloned, setup.ps1 ran (all four checks pass), phone link `http://192.168.1.31:8777/remote` in Command Center.md, Blender MCP server added to `~/.claude.json`. Still open: `~/Tools/finish-setup.ps1` must run in a normal PowerShell window (Blender add-on, Blender for Claude shortcuts, Command Center Startup + Ctrl+Alt+H shortcuts all live in %APPDATA%, which the Claude app only sees a private copy of). Then restart the Claude app and test Blender (port 9876).*
- First run `$env:COMPUTERNAME` and check it's the new Acer, not MARIAS-LAPTOP (on 12 Dec a "new PC" chat actually ran on the old laptop).
- Check `PC setup/setup.ps1` ran: `~/.claude/skills/video-learner`, `~/.claude/hooks/shrink.ps1`, `~/Tools/hosa-video/yt-dlp.exe`, `~/Tools/blender-5.3.1-windows-x64/blender.exe`. If not, run it.
- Phone remote: find the PC's Wi-Fi IP (`ipconfig`), update the phone link in `03 Areas/Command Center/Command Center.md`.
- Then set up the **Blender MCP** (`07 Reference/Guides/Blender MCP setup.md`, tested steps).
- The scout-page morning task is **not** on the new PC. When the scout page goes back to active, recreate it from `PC setup/claude/scheduled-tasks/scout-post-morning-draft.md` (daily 8:30, Sonnet).

## What's set up
| Thing | Details |
|---|---|
| Vault | `Documents\Hosa Vault`, backed up to private GitHub **92hosa/hosa-vault** (`master`). Obsidian Git commits and pushes every 30 min. |
| Obsidian plugins | Templater, Dataview, Homepage (opens `00 Home`), Obsidian Git, Custom Frames (Command Center, Alt + H), New 3D Graph. Purple "Hosa Galaxy" snippet. |
| Vault Claude setup | `.claude/skills/`: `/good-morning`, `/arena-round`. `.claude/settings.json`: session-log hook (saves each chat to `09 Records/Session logs/`). `.claude/launch.json`: Arena Rush (port 8765), Command Center (8777). |
| Claude (user level) | `video-learner` skill (free TikTok/YouTube reading), usage-saver hook, memory. Source copies in `PC setup/claude/`. |
| Tools | `~/Tools/hosa-video` (yt-dlp, whisper), `~/Tools/blender-5.3.1-windows-x64`. Outside the vault on purpose. |
| Command Center | `03 Areas/Command Center/` at http://127.0.0.1:8777: vault galaxy, Spotify, bedroom TV remote. Guide: `Command Center.md`. |
| Account plugins kept | Obsidian, Social Media Skills, Caveman, Humanizer, Tutor, plus Dylan's own scout-post, weekly-review, lock-in-scorer. |
| Connectors | vidIQ (free, 150 credits a month, resets around the 16th), Gmail. |

## Projects (priority order, `Bases/Projects.base`)
1. **Arena Rush** (active): `02 Projects/Arena Rush.md`, game brain `03 Areas/Arena Rush game/CLAUDE.md`. Next: Nova HD once `assets/reference/nova.png` exists (`/arena-round`).
2. **Roblox games** (next, Lock-in 20): `06 Ideas/Roblox games.md`. Uses the same 3D skills (Blender MCP, CC0 models).

**Fresh start, 12 Dec 2026:** everything else was left behind in `99 Archive/` (nothing deleted): UGM Scout Page + its notes, drafts, assets, €50 plan and trend report (`99 Archive/Scout page`), the ideas Artist growth service, Clothing label, Make my own music, Websites for local businesses (`99 Archive/Ideas`), and all briefs (`99 Archive/Briefs`). Everything *learned* stays live: [[Claude Playbook]] (how Claude keeps excelling) and [[Lessons]].

## Open tasks
1. Arena Rush: Nova reference sheet, then Nova HD.
2. Blender MCP: installed; first live test in a new chat with "Blender for Claude" open.
3. ChatGPT export: `01 Inbox/ChatGPT export to-do.md`.
4. Money: claim the Rent Tax Credit (Revenue myAccount), check the first payslip, update `03 Areas/Money.md`. Savings plan: `04 Plans/Savings plan.md`.
5. Apply for the learner permit (NDLS) so the 6-month clock starts.
6. Command Center: CONNECT SPOTIFY, press Allow on the TV the first time, phone home-screen link.
7. Weekly review each Sunday (`/weekly-review`, `08 Reviews`).

## Limits
- With Dylan's OK each time: create accounts (he types passwords and codes), buy after confirming item and total, send messages, post.
- Never, even with OK: type or store passwords, solve CAPTCHAs, click Windows UAC prompts, trade stocks or crypto.
