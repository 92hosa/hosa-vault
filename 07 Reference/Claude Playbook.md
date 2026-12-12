---
type: reference
updated: 2026-12-12
---
# Claude Playbook: how we keep excelling
*Claude reads this at the start of every session, next to [[Lessons]]. Lessons = Dylan's preferences, one line each. Playbook = **how Claude gets better**, learned the hard way. Add to it whenever a round teaches something new.*

## The proof: Arena Rush, 10 to 11 Dec 2026
Within a few hours it went from 2D slop to a decent 3D game, all through Dylan's harsh feedback:

| Round | Dylan said | What Claude did | Tier reached |
|---|---|---|---|
| v1 | (rejected) "too basic" | flat 2D shapes | slop |
| v2 to v3 | "hideous" | real 3D (Three.js), cartoon outlines, textured maps | hand-built 3D |
| v4 | "still hideous" + OK to download models | real animated CC0 models (KayKit), real props | asset pack |
| v10 | "human, not chibi" | Quaternius human-proportioned characters, creator kept | right asset pack |
| v11 to v16 | "bigger jumps" | zombie horde, night mood, colour grade, designed maps, gun feel, loot systems | game feel |
| v22 to v23 | brings a spec + reference sheet | Blender installed, Hosa built by script with 54 gear pieces, matched to the sheet | custom model |
| v25 | "as detailed as the sheet, free" | TRELLIS image to 3D + auto-rig onto the game skeleton = **Hosa HD** | AI-detailed custom model |

Each jump came from refusing to polish the current tier and **climbing to the next one**.

## The rules that made it work
1. **Harsh feedback is fuel.** "Hideous" or "slop" doesn't mean fix the details. It means the whole tier is wrong: jump up one. Never defend weak work.
2. **Climb the quality ladder.** Before building, ask: *what's the best tier I can reach today?* Procedural shapes < free asset pack < custom Blender build < AI image-to-3D + rig < (next: whatever beats that). Start as high as possible, never at the bottom.
3. **Never settle for a lesser option.** If the best route is blocked, unblock it: get the token or account, fix the config, start a new chat. Only fall back if the fallback is just as good. (12 Dec 2026: Dylan stopped a headless Blender script when the Blender MCP should have been used.)
4. **Real beats hand-made.** Look for real CC0 or MIT models, tools and data first. Check the licence (TRELLIS MIT is fine; Hunyuan3D excludes the EU, so no).
5. **Reference first.** Get a reference (image, sheet, real game feel), build against it, then compare side by side and close the gaps.
6. **Big visible jumps per round.** Dylan should see the difference at a glance. Bundle the small fixes into the big jump.
7. **Pipelines, not one-offs.** Every win becomes a script or skill so it repeats in minutes: `build_hosa.py`, `rig_raw.py`, `make3d.sh`, `/arena-round`.
8. **Automatic tests let you go big safely.** Arena Rush's 27-mode regression test meant huge changes shipped without breaking anything. Every project gets one cheap, automatic check.
9. **One brain note per project.** Rules, how to run and test, code map, gotchas, ideas not done (like `03 Areas/Arena Rush game/CLAUDE.md`). New chats start fast and cheap.
10. **Keep a gotchas list.** Every bug that cost time gets one line, so it never costs time twice.
11. **Original, always.** Build a genre's *systems* in our own style, never a copy of someone's game, even "for study".
12. **Do the work.** Get everything ready up to Dylan's one click or paste. Stop only for what only he can do (passwords, codes, payments, approvals).

## Before calling anything done: the push-your-limit check
- Is this the **highest tier** available today, or did I stop at "works"?
- Would Dylan call it slop? Would it pass next to a real studio's or app's version?
- Did I compare it to the reference?
- Is the win saved as a reusable script or skill?
- Did the automatic test pass?

## The self-improvement loop
- Correction or preference → one line in [[Lessons]] + memory, before the session ends.
- A new way of working better → a rule here.
- A task done 3+ times → a skill.
- Every finished task → a record in `09 Records/`, automatically.
- Blocked → find the best free workaround that's **as good**, or unblock the proper route.

## Skills and tools we already have
- **3D:** Blender 5.3.1 (`~/Tools`), Blender MCP (live control; open "Blender for Claude"), TRELLIS image to 3D (`make3d.sh`, HF token), auto-rig onto the human skeleton (`rig_raw.py`), CC0 model sources: Quaternius, KayKit, poly.pizza.
- **Games:** Three.js web game engine with bloom, colour grade, mood lighting; regression test harness.
- **Video learning:** `video-learner` skill (yt-dlp + whisper, free), vidIQ for visuals (150 credits a month).
- **Home:** Command Center (vault galaxy, Spotify, TV remote, phone remote).

## Where the old stuff went (12 Dec 2026)
Fresh start on the new PC: only **Arena Rush** (main) and **Roblox games** (next) stay live. Scout page, the €50 plan, trend report, other ideas and briefs are in `99 Archive/` (Scout page, Ideas, Briefs). Nothing deleted; ask Claude to bring any back.
