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

## Update: v8 (same day)
- Hit feel: enemies flinch (squash and lean back) when shot; on death they burst into bones and alien goo.
- Multi-kill callouts: TRIPLE KILL, MEGA KILL (with a short freeze-frame) and UNSTOPPABLE for quick kill chains.
- Boss intro: the camera swings over and zooms in on each boss as it rises, then returns to you.
- Tested: all 24 missions, Endless Hell, Boss Rush and Daily ran with no errors.

## Update: v9 (same day)
- Rank Road: a prize for every level from 2 to 60, with a Claim all button and a new home tile.
  - Most levels: coins. Every 5 levels: Supply Box + shards. Every 10: Elite Box (10, 20) or Mythic Box (30, 40, 50) + shards.
  - Level 60: Champion Regalia (gold plated armour with crown, halo and star wings) + 2 Mythic Boxes. It can't drop from boxes.
- Fixed a crash from v7: ending a battle while a Bone Sniper was aiming caused an error.
- Tested: 54 runs (every mode twice, every pet), no errors; 40 Mythic Boxes never dropped the Champion armour.

## Update: v10 (same day): human heroes
- Hosa and Nova are now real human-proportioned 3D characters (Quaternius "Ultimate Animated Character Pack", CC0, from poly.pizza), replacing the big-headed chibi models.
  - Skin tone, hair style, hair colour, facial hair, outfit and trim colours from the creator all still apply (the creator's hairstyles are kept: fade, twists, locs, afro, puffs, braids, buzz, bun, 360 waves).
  - New creator option **Outfit style**: Hoodie, Jacket, Suit, Ranger (Hosa); Tank top, Dress, Punk (Nova).
  - Heavy armour (Riot, Juggernaut, Titan, Champion, Crystal, Hazmat, Starforged) puts the hero in an armoured tactical suit in the armour's colours.
  - Light armour now dyes the clothes in its colours (white medic, black ninja, red dragon...), so each armour is easy to tell apart.
  - New animations: running in all directions, aiming, rolling, throwing, using abilities, going down.
- Heroes are a bit taller than before so they're easy to spot from the battle camera.
- Enemies are still the KayKit skeleton-aliens.
- Model files: `assets/humans/` (8 files, about 12 MB), credits in `assets/humans/CREDITS.txt`.
- Tested: all 24 missions, Endless Hell, Boss Rush and Daily ran with no errors; all armours checked by eye.

## Update: v11 (same day): zombie horde
- The cartoon skeleton enemies are replaced by realistic zombies built from the same human models as the heroes (8 enemy types).
  - Rotting grey-green skin, dirty faded clothes lightly tinted by enemy type, glowing eyes (the Shieldbearer's riot visor glows).
  - Walkers shamble with arms reaching forward and heads lolling; Runners sprint; attackers punch or swing.
  - Shieldbearer = riot-gear zombie with a shield; Necromancer = zombie in a purple suit with a staff; Bone Sniper = zombie with a glowing alien rifle; Brute and the Abomination are big zombies.
  - Zombies rise out of the ground when they spawn and splash green goo when they die. Mixed looks: walkers and runners pick from several bodies, so the horde isn't all clones.
- Speed: same frame rate as before with 40 zombies on screen (shadows only on bodies and legs).
- Crawlers, Bloaters and Drones keep their old look for now.
- Tested: all 24 missions, Endless Hell, Boss Rush and Daily ran with no errors.
- Leftover: `03 Areas/Arena Rush game/assets/monsters/` holds 14 unused cartoon monster downloads; safe to delete.

## Update: v12 (same day): crawlers, bloaters, queen, night mood
- Skitter: a legless zombie torso dragging itself on its arms. Bloater: swollen zombie with a glowing, pulsing acid belly. Hive Queen boss: giant zombie in a dress with a purple crystal crown and circling orbs. Saucer drones and the Overmind stay alien tech.
- Night mood in battles (new `js/mood.js`): dimmer light, flashlights on Hosa and Nova that point where they aim, thicker fog at the edges, faint drifting ground mist, lightning outdoors (Docks, Neon) and flickering power indoors (Hive, Lab), dark screen edges. Menus stay bright; turned off on Low quality.
- Fixed: a Bloater bug that filled the screen with green haze.
- Tested: all 24 missions, Endless Hell, Boss Rush and Daily, no errors. Not yet checked by eye after the last fix: lightning/flicker timing and the Hive Queen in a real boss fight.
