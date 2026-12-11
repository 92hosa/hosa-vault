---
name: arena-round
description: Run one improvement round on Dylan's Arena Rush game. Use when Dylan says "arena round", "keep going on the game", "improve Arena Rush" or names a game change.
---
# Arena Rush round

1. Read `03 Areas/Arena Rush game/CLAUDE.md` (the game brain). Follow its rules: original designs only, human-looking heroes, CC0 models, no sound work, no screenshots unless asked.
2. Pick ONE big visible change: Dylan's request, or else the top item in the brain's "Ideas not done yet".
3. Build it. Use `perl tools/rep.pl` for big file edits (no Python/Node on this PC).
4. Run the 27-config regression test from the brain, bump `CACHE` in `sw.js`, reset the save.
5. Add one line to `09 Records/2026-12-10 Arena Rush game.md` (version + what changed) and update the brain's ideas list and any new traps.
6. Tell Dylan in a few lines what changed and what to try. Stop: one round per chat.
