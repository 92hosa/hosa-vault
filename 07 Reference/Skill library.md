---
type: reference
updated: 2026-12-11
---
# Skill library (Claude's abilities)

Every skill or tool Dylan finds for Claude gets one row here, so nothing gets lost and he never has to sit through a long list.

## How it works
1. Dylan sends links (TikTok, GitHub, anything).
2. Claude checks each one: what it is, is it safe, does it beat what Claude already has.
3. **Clearly good:** Claude installs it and puts it under *Installed*.
4. **Maybe, or a big change (costs money, needs an account, touches the PC's settings):** Claude explains it in caveman terms with a score and asks Dylan. Only the top few are shown at once.
5. **Not needed right now:** goes under *Parked*, with the kind of task that would wake it up (animation, marketing, Roblox, music...). Claude checks this list when that kind of task comes up.
6. **Junk or risky:** goes under *Skipped* with a one-line reason, so it's never checked twice.

Score = how much it helps (1-5) × how often we'd use it (1-5) ÷ hassle (1-5). 8+ install, 4+ park, under 4 skip.

## Installed
| Skill | What it does (caveman) | For | Score | Added |
|---|---|---|---|---|
| **video-learner** (Claude made it) | Claude read TikTok and YouTube for free on the PC. Can also eat a whole YouTube channel and turn it into a skill. Ideas from samai4233 (tip 5) + benkimball.ai | everything, Roblox next | 5×5÷1 = **25** | 11 Dec |
| Obsidian skills (kepano) | Claude know how to write Obsidian notes, Bases, Canvas. From nicksaraev.daily | the vault | already had it | 10 Dec |
| Caveman | Claude talk short. From slop_fest + thehypekevin. Kevin's test: it only saves a little, because what eats usage is long chats and long tool output, not Claude's words | usage | already had it | 10 Dec |
| Galaxy home screen | Not a skill: built the idontvibecode look into the Command Center (black hole HOME, vault stars) | Command Center | done | 11 Dec |
| **Usage-saver hook** (thehypekevin) | When Claude runs a test, build or install, only the last 80 lines reach Claude. Other commands untouched. Lives in `~/.claude/hooks/shrink.ps1` + `~/.claude/settings.json` | usage | 4×5÷2 = **10** | 11 Dec |

## Approved, waiting for the new PC
| Skill | What it is | Good | Bad | Score |
|---|---|---|---|---|
| **Blender MCP** (slop_fest) — YES, set up on the new PC: [[Blender MCP setup]] | Claude drives Blender (free 3D app) and makes 3D models for you | Real 3D models for Arena Rush and Roblox, no art skills needed | Needs Blender installed on the new PC + a small add-on. Big models take a few tries | 5×4÷2 = **10** |


## Plugin catalog picks (11 Dec, from the Claude plugin directory)
Dylan adds these with one click on the card in chat (Claude can't switch on claude.ai plugins itself).
| Plugin | What it does (caveman) | For | Score |
|---|---|---|---|
| **roblox-dev** | Roblox coding rules: anti-cheat, safe saving (DataStores), fast code, UI, tests. Turns on by itself in Luau code | Roblox games | 5×4÷1 = **20** |
| **Game Trend Skills** | Finds what games are trending, scores game ideas, plans a free launch | Picking the Roblox game | 4×4÷1 = **16** |
| **frontend-design** (Anthropic) | Makes pages look designed, not "AI made this" | Command Center, websites | 4×3÷1 = **12** |
| **Website Design** (UXKIN) | Builds websites from 15k real site designs | Local-business websites idea, scout page site | 3×3÷1 = **9** |
| **animation-studio** | Makes animated shorts with music, all in code, outputs TikTok-size MP4 | Scout page intros, Roblox trailers | 3×3÷1 = **9** |

Skipped from the catalog: music makers (Abracadabrax: paid credits), image-generation (already have image-prompt skills), learning-tutor and learning-framework (already have Tutor), Finance and NumbersGame (company accounting), playwright (built-in browser does it), extra code-review plugins (/code-review is built in).
Already on: Marketing, Design, Productivity, Hyper Marketing, Obsidian, Obsidian Notes, social-media-skills, superpowers, videodb, caveman, humanizer.
## Parked (wakes up for...)
| Skill | What it does | Wakes up for | Score |
|---|---|---|---|
| MotionSites skill (nicksaraevdaily, codevibes_1) | 700+ animated website designs Claude copies from, so sites look premium, not "AI slop" | Websites for local businesses idea, scout page site | 4×2÷1 = 8 |
| Harvey (jackroberts, github.com/ethanplusai/harvey) | Free cold-email agent: finds leads, reads their site, writes a personal email | Artist growth service / website clients | 4×2÷2 = 4 |
| last30days skill (nocode.joshua) | Digs Reddit, X, YouTube, TikTok for what people said about a topic last month | Roblox trend picking, scout page trends | 3×3÷2 = 4.5 |
| Marketing psychology skill (nocode.joshua) | 50+ selling tricks (loss aversion, pricing) for posts and offers | Scout page paid features, clothing drop | 3×2÷1 = 6 |
| Anatomy skill (nocode.joshua) | Explains tech stuff as a little interactive machine you can play with | Learning Roblox/coding | 2×2÷1 = 4 |
| Figma MCP (slop_fest) | Claude designs app screens in Figma | Roblox UI, website mockups | 3×2÷2 = 3 → only if needed |
| Studify (slop_fest) | Turns any 3D model into a Roblox-style studded model | Roblox games | 2×2÷1 = 4 |
| Roblox rules pack (trulyrbx: /inoculate, /experiment, /cleanup, /moc) | A rules file so Claude follows your Roblox coding style, a test tracker, a map page | Day 1 of Roblox games | 4×4÷1 = 16 (build it when Roblox starts) |
| Self-improvement loop (oddblockstudios) | Agent reads its own mistakes after each job and writes a rule so it never repeats them. We already do this with Lessons.md | Roblox builds | already doing it |
| Playbook + "done looks like" checklist (itsborjao) | One agent, one playbook per job, with a checklist it checks before handing work back. Same idea as our skills | Any repeating job | already doing it |
| Free local AI models (samai4233 tip 2) | Run free AI models on your own PC (Ollama) for cheap background jobs | When the new PC is set up | 3×2÷3 = 2 |
| Obsidian Wiki (nicksaraev.daily) | AI turns what you read into linked notes by itself | Learning a big topic | 2×2÷2 = 2 |
| ffmpeg | Lets whisper transcribe videos that have no captions (3 of 17 didn't) | A must-read video with no captions | ask then |
| HyperFrames (`npx hyperframes render`, seen on screen in alextsoi) | Turns a web page into an MP4 video. alextsoi made his whole reel with it | Roblox trailers, scout page intros (pairs with animation-studio) | 3×2÷2 = 3 |
| Vercel + Supabase + Namecheap (seen on screen in codevibes_1) | Free website hosting, a database, a cheap domain. Claude puts a client site live | Websites for local businesses idea | 3×2÷2 = 3 |
| "Creator into a skill" (samai4233, his /hormoz skill on screen) | Feed every video of one expert to Claude and turn it into a skill. video-learner already does this | Pick a Roblox dev YouTuber when Roblox starts | 4×3÷1 = 12 (do it with video-learner) |

## Skipped
| Skill | Why |
|---|---|
| Bot-detection bypass with a fake browser (samai4233 tip 1) | Breaks the apps' rules, can get your accounts banned, and Claude won't do it |
| Agent Huddle (alextsoi.ai) | Made for VS Code. The Claude app already shows your sessions |
| Chief of Staff skill (nocode.joshua) | Runs a team of agents in the background = burns your usage fast |
| Teach skill (nocode.joshua) | You already have the Tutor plugin |
| kepano vault template, Obsidian templates, Obsidian releases list | Your vault is already set up; the plugin list is just a website |
| chris_glz05 "dashboard on startup" | Done: Obsidian now opens the Command Center on start |
| webloved (3D chain site), netpilotstudio (sample site) | Design inspiration, not skills. Saved for the websites idea |
| "Reverse engineer anything" skill (samai4233 tip 4) | Claude can already rebuild an app from a description; no skill needed |
| Higgsfield Katana (game_on.69) | Dylan said skip (11 Dec). Paid credits |

## Comments
Not read yet: TikTok hides comments unless you're logged in. Log in once in the Claude app's built-in browser and Claude can read them (page text, free). Worth it for benkimball.ai (the YouTube-to-skill tool's name is only in the comments) and nicksaraevdaily (MotionSites link pinned).

## All links (11 Dec, all reviewed)
samai4233/7706984609367575830 · jackroberts____/7701766152866860321 · nicksaraevdaily/7703291556622601495 · chris_glz05/7707472395870702861 · game_on.69/7696277614431964448 · netpilotstudio/7695623791640087821 · slop_fest_studios/photo/7714182163494620429 · codevibes_1/7708824138906897686 · trulyrbx/photo/7704860090578291998 · webloved/7705160038691835159 · thehypekevin/7709014272319294728 · oddblockstudios/7710014795361029389 · alextsoi.ai/7707948429116198166 · benkimball.ai/7712346103240248606 · nicksaraev.daily/7709495264939183382 · itsborjao/7698751866762562829 · nocode.joshua/7697000653733891346 · idontvibecode/7708555536966470925 (done: galaxy home planet intro)

## Screen check (11 Dec)
All 16 videos were also read frame by frame with Windows' own text reader, to catch tool names shown on screen but never said out loud. New finds: HyperFrames, Vercel/Supabase/Namecheap and "creator into a skill" (added to Parked). No other plugin or repo names were on screen. Not readable: benkimball's 20K-star repo name (only "20K STARS" is shown; video-learner already does the job). Comments still need a TikTok login in Claude's browser pane.

## Plugin cleanup (12 Dec, new PC)
Account plugins follow Dylan's Claude login to any PC. Dylan removes the dropped ones once: claude.ai → Settings → Customize → Plugins (Claude can't remove account plugins).
| Plugin | Keep? | Why |
|---|---|---|
| Obsidian (official) | keep | The vault runs on it |
| Social Media Skills | keep | Scout page, TikTok, captions, hooks |
| Caveman | keep | Short answers when Dylan wants them |
| Humanizer | keep | Writing sounds like Dylan |
| Tutor | keep | FL Studio, driving theory, Roblox learning |
| scout-post, weekly-review, lock-in-scorer (own) | keep | Made for Dylan's routines |
| Superpowers | **drop** | Loads a big coding rulebook into every chat = burns usage; built for pro coders, slows the "ship big rounds" style |
| Marketing | **drop** | Weaker copy of Social Media Skills |
| Hyper Marketing | **drop** | Needs paid ad accounts; nothing connected |
| Design | **drop** | For design teams with Figma; frontend-design (catalog pick) fits better |
| Productivity | **drop** | Its task and memory system copies what the vault already does |
| Persona | **drop** | Not used |
| STORM | **drop** | Claude's built-in deep-research does the same |
| VideoDB | **drop** | Paid credits; video-learner does it free |
| Obsidian Notes | **drop** | Weaker copy of the official Obsidian plugin |
The old `Claude skills shortlist.md` is archived: this library replaces it.
