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

## Update: v4 (same day, while Hosa watched a movie)
Hosa said "still hideous" and gave permission to download any free models. Changes:
- Skill tree v2: 10 tiers per branch, unlocked by level and points spent, pick-one choice rows, skills with up to 3 ranks, capstone choices. Full paths cost 70 points against 59.
- Every armour is now visible on the hero (helmets, wings, capes, crystal shards, auras). 5 new alien/crystal armours: Crystal Warden, Void Carapace, Xeno Bio-Plate, Prism Knight, Starforged Exo.
- Real animated 3D models (free CC0 packs by Kay Lousberg / KayKit): heroes recoloured to Hosa and Nova's skin, hair and outfit, run-and-gun animations, throw and cast moves, dodge roll, death. Heavy armours swap to a plated body.
- Enemies are an animated skeleton-alien horde with weapons, rising-from-the-ground spawns and death animations.
- Maps have real sci-fi props: cargo stacks, space trucks, crashed landers, base modules, drills, solar panels.
- Kenney's gun pack could not be downloaded (the browser blocks the transfer), so guns are still the hand-made ones.
- Tested: all 24 campaign missions, Endless Hell, Boss Rush and Daily ran with no errors.

## Update: v5 (same day)
- Glow effects (bloom): muzzle flashes, energy, neon and crystals now glow. On for Medium and High graphics, off on Low.
- Battle camera sits a little lower so the 3D models read better.
- Weapon Mastery: every gun ranks up from kills (Rookie → Bronze → Silver → Gold → Diamond → Master). Each rank gives +5% damage and shards; Master turns the gun gold. Stars show in the loadout.
- Daily Quests: 3 new quests each day (kills, elites, grenades, abilities, battles, missions, Endless waves, coins, bosses) with coin/shard rewards, plus a bonus Elite Box for finishing all 3. New home tile.
- Tested: all 24 missions, Endless Hell, Boss Rush and Daily ran with no errors.

## Update: v6 (same day)
- Pets: a companion floats beside you in battle. Take one at a time, unlock with shards, upgrade to level 5.
  - Sparky (Zap Drone, level 3, free): zaps the nearest enemy.
  - Medi (Heal Sprite, level 6): heals you and your partner every second.
  - Goldie (Coin Moth, level 9): more coins per battle and bigger pickup range.
  - Frosty (Frost Wisp, level 14): slows and chills nearby enemies every 3 seconds.
  - Blaze (Ember Imp, level 20): throws exploding fireballs.
- New Pets tile and screen; your pet also shows in the menu.
- Glow toned down so only the brightest parts glow.
- Tested: all 24 missions, Endless Hell, Boss Rush and Daily ran with every pet, no errors.

## Update: v7 (same day)
- 3 new enemies, each needing a different tactic:
  - Shieldbearer: blocks 75% of damage from the front (shows BLOCK). Flank it or use grenades/explosions.
  - Necromancer: stays back and raises 2 skeletons every 7 seconds. Kill it first.
  - Bone Sniper: keeps its distance, shows a red aim line for 1 second, then fires a fast heavy shot. Step out of the line.
- They appear in chapters 3 and 4 and from Endless wave 12 onward.
- Tested: all 24 missions, Endless Hell (late waves), Boss Rush and Daily ran with no errors.
