# Arena Rush: game brain (read this first, then only the files you need)

Original top-down 3D co-op shooter. Heroes Hosa + Nova (AI partner) vs zombies and aliens. Made by Dylan (Hosa), a beginner: explain simply.
History of every update: `09 Records/2026-12-10 Arena Rush game.md` (read only if you need the past).

## Rules (Dylan's)
- Original only: never copy another game's characters, art, levels, names or look, even if asked or "for study". Build genre *systems* in our own style.
- No sound or music work. Human-looking heroes (real proportions, not chibi).
- Free models only, CC0 (public domain). Credit them in the folder's `CREDITS.txt`. Standing OK to download CC0 models.
- Don't publish online (GitHub Pages etc.) without asking.
- **Save usage:** no screenshots unless Dylan asks. One focused job per chat. Do the change, run the test, done.
- Rounds should be big visible jumps, not tiny polish.

## Run and test
- Start: preview_start with name `arena-rush` (`.claude/launch.json`, uses `tools/serve.ps1`, port 8765).
- Edit big files with `perl tools/rep.pl <file> <pairsfile>` (pairs: old block, `=====`, new block, `@@@@@`). No Python/Node on this PC.
- Regression test (run in the page with javascript_tool, after ~10s load): start each config with `startGame(cfg)`, step `update(1/30)` 1500 times, call `drawHUD()` now and then, `quitGame()`. Configs: every `{mode:'campaign',c,m}` (4 chapters x 6) + `{mode:'endless',diff:'hell'}`, `{mode:'bossrush'}`, `{mode:'daily'}`. Expect 27 runs, no errors.
- Then reset the save: `Storage.prototype.setItem=function(){}; localStorage.removeItem('arenarush2'); location.reload()`.
- After changing files, bump `CACHE` in `sw.js` (arena-rush-vNN) and list new asset files there.
- AI model to game: `blender -b -P tools/rig_raw.py -- <raw.glb> <out.glb>` fits a TRELLIS model on the human skeleton (keeps all 24 animations), strips purple rim light and fixes orange in the texture. Body styles with `tex: 1` keep their texture and skip the creator's hair/beard. Hosa's default is `hosahd` (`assets/humans/hosa_hd.glb`, raw file `assets/raw/hosa_trellis.glb`).
- Image to 3D (free): `bash tools/make3d.sh <image> <out.glb>` uses the TRELLIS v1 demo on Hugging Face (MIT). Needs Dylan's free HF token in `~/.cache/huggingface/token` (anonymous daily GPU time runs out fast). Don't use TRELLIS.2's demo (asks 6 min GPU, PRO only) or Hunyuan3D (licence excludes the EU). PC has no NVIDIA GPU, so nothing runs locally. Front crop of the sheet: `assets/reference/hosa_front.png`.
- Blender 5.3.1 (portable): `C:\Users\dylan\Tools\blender-5.3.1-windows-x64\blender.exe`. Run scripts with `blender -b -P <script>`. `tools/build_hosa.py` rebuilds `assets/humans/hosa.glb` (Hosa's tactical body: same skeleton as the other humans, gear pieces each fixed to one bone). `tools/inspect_glb.py -- file.glb` lists meshes, bones and clips.

## Code map (js/, loaded in this order by index.html)
- `data.js` weapons, armour, mods, rarity, enemies (`ENEMIES`), chapters/missions (`CHAPTERS`). `data2.js` extra data.
- `meta.js` save (`defaultSave`, key `arenarush2`), hero stats (`heroStats`), boxes (`openBox`), fusion/stars/perks/set bonuses (`gearStats`, `fuseWeapon`, `SETS`).
- `systems.js` Rank Road, quests. `pets.js` pets.
- `models.js` procedural models + `buildArena` (map builder; designed layouts placed first).
- `armor.js` armour looks. `icons.js` UI icons.
- `assets.js` GLB loading (`ASSET_FILES`), rigs: heroes (`rigHuman`), zombies (`ZOMBIE_RIGS`, `rigZombie`, `animZombie`), aliens (`ALIEN_RIGS`, `rigAlien`, `animAlien`), street props (`streetProp`, `arenaLayout`), corpses (`rigCorpse`).
- `engine.js` renderer (`R`, `SCN`, `CAM`, `COMPOSER` with bloom + `GRADE` colour pass), game loop, `startGame`, `spawnEnemy`, `fireWeapon`, bullets, `killEnemy`, effects (`burst`, `ring`, `flashSphere`, `popText`, `shake`), HUD (`drawHUD`), `banner()` = wave/boss text, `callout()` = big kill-streak ribbon (different slots: `G.banner` vs `G.callout`).
- `mood.js` battle lighting, lightning, indoor flicker, mist, vignette.
- `combat.js` weapon swap, damage helpers. `ui.js` all menus (`UI` object, `s_<screen>()` renders, actions by `data-a`), campaign world map (`worldMap`).

## Assets (assets/)
`humans/` Quaternius characters (heroes + zombies, clips renamed `H_<name>`). `hosa.glb` is our own build (body style `hosa`, glow material `Hosa_Glow`). Its look follows `assets/reference/hosa.png`. `aliens/` Quaternius aliens + drone. `props/` street props. Older KayKit models for weapons/props. `monsters/` is unused (Dylan to delete).

## Gotchas
- Skinned models: measure with `Box3().setFromObject(obj, true)` *after* `skeleton.update()`; raw files may be in centimetres.
- Hit flash on big models must be softened or they turn white.
- Don't reuse an existing global name (it silently replaces the old function).
- Quaternius models are flat-shaded (each corner stored about 4 times). When pushing a surface out in Blender, move copies within 0.6 mm together (KD-tree), or seams crack open.
- The browser caches GLB files: after rebuilding a model, load it with `?v=` + time to be sure you test the new one.

## Ideas not done yet
Overmind as an alien mothership, Nova HD the same way as Hosa (reference sheet -> make3d.sh -> rig_raw.py), Hosa HD fixes if needed (hands, face detail), new maps (hospital, subway), iPhone test, publish link (needs OK).
