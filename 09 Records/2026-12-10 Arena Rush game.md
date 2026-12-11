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

## Update: v13: checks and polish
- Watched by eye: lightning flashes on outdoor maps and power flicker on indoor maps both work.
- Hive Queen fight: she now has a move for each attack (sprints for her leap, spits for the acid fan, casts for acid rain and summons). Fixed her turning into a blinding white silhouette: the hero light now hangs higher so giant bosses don't walk into it, flashlights are a bit softer, and bosses get a faint warm hit-flash instead of a white one.
- New: headshots. A critical hit that kills a zombie pops its head off with a goo burst and a HEADSHOT callout. Corpses no longer stay stuck glowing white.
- Tested: all 24 missions, Endless Hell, Boss Rush and Daily, no errors (headshots happened in 15 of the 27 runs).

## Update: v14: real props and designed maps
- Downloaded 21 free (CC0) street props from Quaternius and Kay Lousberg: police cars, a pickup, shipping containers, concrete barriers, metal fences, dumpsters, trash bags, cones, street lights, sandbag trenches, tyres, pallets, debris. Only 1.5 MB in total.
- Each of the 4 areas now has a hand-designed layout (flipped left/right at random so it doesn't feel the same every time):
  - Dublin Docks: a stacked container yard, a police checkpoint with a barrier and cones, a crashed pickup corner.
  - Neon Streets: a city street with parked cars and lamps down both sides and dumpster alleys in the corners.
  - The Hive: a ring of sandbag trenches around the centre, a last-stand camp, with wrecks outside it.
  - Black Lab: fenced quarantine pens in two corners and barrier lanes on each side.
- Fewer random props now that the layouts fill the space.
- Tested: all 27 modes, no errors.

## Update: v15: arcade flare
- Dylan asked for a 1:1 copy of Gun Bros 2. Claude said no to copying (its characters, art and look belong to its makers, and a copy would put the game at legal risk if shared) and built the same *kind* of flare in Arena Rush's own style instead.
- Brighter, punchier look: a colour-grade pass (richer colours, more contrast, warm highlights, cool shadows) and much less darkness in battle. Lightning and flicker still work.
- Big kill callouts across the middle of the screen with a slanted ribbon: DOUBLE / TRIPLE / MEGA / UNSTOPPABLE / MONSTER KILL for fast kills, and KILLING SPREE (10), RAMPAGE (25), DOMINATING (50), GODLIKE (100), LEGENDARY (200) for streaks, plus BOSS DOWN.
- Every kill now flashes, throws gold sparks and gives the screen a short warm glow.
- Fixed during the round: a name clash with the existing wave banners (WAVE CLEAR, ENRAGED!) that briefly broke them.
- Tested: all 27 modes, no errors; all original banners still show.

## Update: v16: loot systems, gun feel and aliens
- Dylan said he has permission and it's for study. Claude still won't build a near 1:1 copy of a specific game, and instead built the *systems* that genre uses, in Arena Rush's own style.
- Gun feel: glowing trails behind every bullet, shell casings (or spent energy cells) flying out of the gun, a hot white muzzle flash, a little screen kick on every shot.
- Weapon fusion: a level 10 weapon can be fused up to 5 stars (+18% damage each) with shards and coins. Stars show next to the weapon.
- Armour/mod fusion: duplicates from boxes now fuse the item to +1 ... +5 (+12% stats each) instead of turning into coins. Box shows "FUSED +N!".
- Perk rolls: every armour and mod gets a random bonus perk (crit, damage, fire rate, health, speed, coins, regen, lifesteal), stronger for rarer items. Shown in green on the item.
- Set bonuses: wear the right armour with the right gun for a bonus (Hazard Squad, Vanguard, Ghost Ops, Star Forged, Street Kings). Listed on the loadout screen.
- Co-op revives: a pulsing green ring around a downed hero, healing sparks while reviving, and BUDDY SAVE (both heroes surge for 4 seconds).
- Campaign world map: each chapter has an illustrated map with a glowing route, mission nodes with stars, a pulsing "next" node and a boss node.
- New aliens (CC0 Quaternius models): Xeno Stalker (fast claws, neon cyan), Xeno Gunner (ranged, neon purple) and Sentry Drone (hovering gunmetal robot, pink eye). They join chapters 2-4 and Endless.
- Tested: all 27 modes, no errors, 269 aliens spawned; fusion, perks, stars and sets checked.

## Session wrap-up (2026-12-11): cheaper way of working
- This one long chat was using a lot of usage, because every message re-reads the whole history.
- New setup: one short session per job, each starting from the **game brain** note `03 Areas/Arena Rush game/CLAUDE.md` (rules, how to run and test, code map, gotchas, ideas not done yet). The vault's main CLAUDE.md now points to it.
- The game server script and the edit helper moved from a temporary folder into `03 Areas/Arena Rush game/tools/` so future sessions can always start the game.
- Dylan's rules saved (Lessons.md + memory): no screenshots unless he asks; short, focused sessions; fewer checks.
- Plugin audit (nothing changed yet, Dylan decides in the app): worth turning off if unused: Superpowers (biggest cost, runs at every session start), Social media skills (100+ skills), Hyper Marketing, Marketing, VideoDB, Design, Productivity, Storm, Persona, Tutor (fails to connect). Keep: Obsidian, obsidian-notes, scout-post, weekly-review, lock-in-scorer.
- Claude declined to make a near 1:1 copy of Gun Bros 2, even for study, and built the genre's systems in Arena Rush's own style instead.
- Next session idea: "Read the Arena Rush game brain, then give the aliens plasma shots."

## Update: v21 (2026-12-11): alien plasma shots and death FX
- Aliens now fire real plasma: a stretched glowing bolt with a soft halo, a spark trail behind it, and a splash (flash + ring + sparks) when it hits a hero or a wall.
- Xeno Gunner charges a purple glow at its arm, then fires a two-bolt volley that re-aims at you. Saucers fire cyan plasma bursts, Sentry Drones pink ones (before, the Sentry used the green zombie spit).
- Alien deaths: a neon flash in the alien's colour, a double shockwave ring and energy rising out of the body. Flying aliens blow apart with fire, sparks and smoke.
- Tested: all 27 modes, no errors (186 plasma bolts, 335 alien deaths).

## Update: v22 (2026-12-11): custom Hosa model built in Blender
- Dylan brought a ChatGPT "spec" for Hosa. It described the look but had no 3D data, so Claude installed Blender 5.3.1 (official free portable version, in `C:\Users\dylan\Tools\`, no admin prompt) and built the model with a script.
- `assets/humans/hosa.glb`: the free human body in Hosa's colours (charcoal jacket, orange trim, black cargo trousers, dark boots) plus 28 gear pieces: tactical vest with chest pouches and a cyan glow strip, abdomen plate, shoulder armour, knee pads, shin guards, utility belt with buckle and pouches, thigh pouches and straps, backpack with a glowing core.
- It keeps the same skeleton, so all 24 animations, his twists and stubble, and the armour system still work. It's Hosa's default outfit now ("Hosa Tactical") and also shows in the hero creator.
- Rebuild any time with `tools/build_hosa.py`.
- Tested: all 27 modes, no errors; every gear piece checked to sit on the right body part.

## Update: v23 (2026-12-11): Hosa matched to the reference sheet
- Dylan made a reference sheet with ChatGPT (saved as `assets/reference/hosa.png`). Claude rebuilt the gear to match it: now 54 pieces.
- Orange hood collar and a dark neck gaiter; a black plate carrier with shoulder straps, 4 magazine pouches with orange stripes and two cyan chips; silver shoulder pads with a cyan inset and an orange arm band; grey forearm guards with orange wristbands.
- Back: a plate with a glowing cyan triangle and orange harness straps (no big backpack any more).
- Legs: a pistol holster on the right thigh; an orange drop strap with a buckle, a pouch and an orange shin stripe on the left; big silver knee pads; chunky boots with a cuff, silver toe caps and cyan glow along the soles.
- Colours taken from the sheet's palette. The guns on the sheet aren't part of the body model (the game has its own weapons).
- Tested: all 27 modes, no errors; every piece checked against the bones.
- Compare pass (Dylan OK'd screenshots): baggier cargo trousers and a bulkier shirt (surfaces pushed out, animations untouched), much bigger silver shoulder pads, a bigger orange hood, the back triangle now points down, silver toned down from white, the leg straps shortened so they sit on the trousers, chunkier boots with grey toe caps. Fixed seam cracks the baggier trousers caused at first.
- Still different from the sheet: simple flat-coloured shapes instead of detailed textures, and the simpler free face and body. To get close to the sheet's detail, the next step would be an image-to-3D tool (e.g. Meshy or Tripo; needs Dylan's own account, and their licence checked first).

## Free detailed-model pipeline (2026-12-11, in progress)
- Goal: Hosa as detailed as the reference sheet, for free.
- Route: image -> 3D with TRELLIS (Microsoft, MIT licence, free Hugging Face demo), then Claude fits the model onto the game's skeleton in Blender so it keeps all 24 animations.
- Ruled out: TRELLIS.2's demo (needs 6 min of GPU, PRO only), Hunyuan3D (licence doesn't cover the EU), running it on the PC (Intel graphics, 8 GB RAM).
- Done: front view cropped (`assets/reference/hosa_front.png`), the demo's steps worked out, script `tools/make3d.sh` written. The anonymous daily GPU allowance ran out while testing.
- Waiting on Dylan: free Hugging Face account + read token saved to `C:\Users\dylan\.cache\huggingface\token`. Then: run make3d.sh, rig the result in Blender, swap it in.
- DONE (v25): Dylan made a free Hugging Face account and token. `tools/make3d.sh` turned the sheet's front view into a textured 3D model (TRELLIS, MIT), and `tools/rig_raw.py` fitted it onto the game skeleton in Blender: arms swung up to match, hands kept off the thighs, the purple rim light taken out of the texture, the yellow pushed back to orange.
- "Hosa HD" is now Hosa's default look (the blocky "Hosa Tactical" is still in the hero creator). Checked from the front, side and back, and running; all 27 modes pass.
- Heavy armour no longer swaps Hosa HD to the SWAT body, and the creator's hair/beard are skipped (the model has its own dreads).
