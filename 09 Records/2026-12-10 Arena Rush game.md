---
type: record
date: 2026-12-10
source: Claude chat
topics: [fun, gaming, game-dev]
---
# Record: Arena Rush game

## Summary
Hosa asked for a version of Gun Bros 2 to play offline on his iPhone. Claude can't copy a real game (its characters, art, levels or look), so it built an original game in the same style: **Arena Rush**, a 3D twin-stick co-op shooter. Version 1 (flat 2D) was rejected as too basic. Version 2 is real 3D (Three.js), with:
- Two Black heroes (him and her) with a character creator: names, skin tone, 9 hair styles, beard, outfit colours. Defaults: Hosa and Nova.
- The other hero is an AI partner with upgradeable gear and a "Partner Brain" (levels 1-5).
- Campaign: 4 chapters (Dublin Docks, Neon District, The Hive, Black Lab), 24 missions, 6 mission types, 3 bosses plus a Twin Terror double-boss finale, stars and star chests.
- Endless waves: Normal / Hard / Hell with power (CP) requirements and x1 / x2 / x4 rewards.
- Boss Rush, Daily Challenge with a daily twist, daily login rewards, daily store deal, 19 achievements, combo coin bonus, exploding barrels.
- Store: 15 weapons unlocked by level and bought with coins, shards or both. Reward boxes (Supply, Elite, Mythic) drop 15 armours and 22 mods; duplicates give coins or a bonus box.
- Currencies: coins, shards, revive tokens, XP levels (max 60), boosters.

## Decisions made
- Original game in the genre, not a copy. Hosa is fine with that.
- Instagram needs a login, so his look is set with the in-game character creator.
- Hosa approved downloading Three.js (free 3D library) and spending vidIQ credits to watch the gameplay video.

## Follow-ups
- [ ] Put it on a free link (GitHub Pages) so Hosa can Add to Home Screen on his iPhone (needs his OK to publish).
- [ ] Hosa to play and say what to change.

## Update: v3 (same day)
Hosa said the models were hideous and asked for better visuals everywhere, map features, and build choices. Changes:
- New cartoon art style with ink outlines for heroes, enemies, guns, props and maps. Textured floors, city skylines, hazard-striped walls.
- Map features: jump pads, slow floors (oil, goo, cryo), acid pools, speed strips, electric floor panels.
- Loadout limits: primary gun, secondary gun (swap in battle), 1 grenade, 2 abilities, armour, 2 mods. 3 saved loadouts per hero.
- 6 grenade types and 10 abilities, unlocked by level. Combat Roll is now an ability that unlocks at level 10.
- Skill tree: 3 branches (Gunner, Survivor, Tactician), 24 skills. 1 point per level (59 max) but the tree costs 81, so you must pick a build. Reset is free the first time, then costs coins.
- Icons on every in-game button and menu tile instead of words.
