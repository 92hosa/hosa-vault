'use strict';
/* =========================================================
   REAL 3D MODELS (CC0): KayKit characters by Kay Lousberg.
   Loads .glb files once, then clones them with their
   skeletons and animations for every hero and enemy.
   ========================================================= */
const ASSET_FILES = {
  barbarian: 'assets/chars/Barbarian.glb', rogue: 'assets/chars/Rogue.glb', knight: 'assets/chars/Knight.glb',
  ...Object.fromEntries(['cargo_A', 'cargo_B', 'cargo_A_stacked', 'containers_A', 'containers_B', 'rocks_A', 'rocks_B', 'rock_A', 'lander_A', 'spacetruck', 'solarpanel', 'lights', 'drill_structure', 'basemodule_A', 'basemodule_C', 'cargodepot_A', 'landingpad_small', 'structure_tall'].map(n => ['sp_' + n, 'assets/space/' + n + '.gltf'])),
  wAxe: 'assets/chars/Skeleton_Axe.gltf', wBlade: 'assets/chars/Skeleton_Blade.gltf', wStaff: 'assets/chars/Skeleton_Staff.gltf', wShield: 'assets/chars/Skeleton_Shield_Small_A.gltf',
  skMinion: 'assets/chars/Skeleton_Minion.glb', skWarrior: 'assets/chars/Skeleton_Warrior.glb', skMage: 'assets/chars/Skeleton_Mage.glb', skRogue: 'assets/chars/Skeleton_Rogue.glb',
};
const ASSETS = {gltf: {}, ready: false, failed: false};
function loadAssets(onProgress) {
  const loader = new THREE.GLTFLoader(), keys = Object.keys(ASSET_FILES); let done = 0;
  return Promise.all(keys.map(k => new Promise(res => loader.load(ASSET_FILES[k], g => { ASSETS.gltf[k] = g; if (typeof HUMAN_FILES !== 'undefined' && HUMAN_FILES[k]) g.animations.forEach(c => { c.name = 'H_' + c.name.split('|').pop(); }); done++; onProgress && onProgress(done / keys.length); res(); }, undefined, e => { console.warn('model failed', k, e); ASSETS.failed = true; done++; res(); }))))
    .then(() => { ASSETS.ready = !ASSETS.failed; });
}
/* finds an animation clip by name fragments, first match wins */
function findClip(clips, names) { for (const n of names) { const c = clips.find(c => c.name.toLowerCase() === n.toLowerCase()) || clips.find(c => c.name.toLowerCase().includes(n.toLowerCase())); if (c) return c; } return null; }
/* Makes an animated copy of a model. Returns {root, mixer, play(name), bones, mats} */
function makeRig(key, opts = {}) {
  const g = ASSETS.gltf[key]; if (!g) return null;
  const root = THREE.SkeletonUtils.clone(g.scene);
  const bones = {}, meshes = [];
  root.traverse(o => {
    if (o.isBone) bones[o.name] = o;
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
      if (opts.tint && o.material && o.material.map) o.material = tintMaterial(o.material, opts.tint, key);
      else if (o.material) o.material = o.material.clone();
      meshes.push(o);
    }
  });
  const mixer = new THREE.AnimationMixer(root), actions = {};
  const rig = {root, mixer, bones, meshes, cur: null, curName: '', clips: g.animations,
    play(names, o = {}) {
      const list = Array.isArray(names) ? names : [names], id = list.join('|');
      if (this.curName === id && !o.restart) return this.cur;
      const clip = findClip(g.animations, list); if (!clip) return null;
      const a = actions[clip.name] || (actions[clip.name] = mixer.clipAction(clip));
      a.reset(); a.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = !!o.once; a.timeScale = o.speed || 1;
      if (this.cur && this.cur !== a) a.crossFadeFrom(this.cur, o.fade === undefined ? .15 : o.fade, false);
      a.play(); this.cur = a; this.curName = id; return a;
    }};
  // hide the fantasy props that come attached to the characters (swords, shields, hats)
  const hide = opts.hide || [];
  root.traverse(o => { if (o.isMesh && hide.some(h => o.name.toLowerCase().includes(h))) o.visible = false; });
  return rig;
}
/* Recolours a KayKit texture atlas: swaps the palette for our colours. */
const TINT_CACHE = {};
function tintMaterial(m, tint, key) {
  const id = key + JSON.stringify(tint);
  if (!TINT_CACHE[id]) {
    const img = m.map.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    const rules = tint.map(t => ({from: hexRgb(t[0]), to: hexRgb(t[1]), tol: t[2] || 40}));
    for (let i = 0; i < p.length; i += 4) for (const r of rules) {
      const dr = p[i] - r.from[0], dg = p[i + 1] - r.from[1], db = p[i + 2] - r.from[2];
      if (dr * dr + dg * dg + db * db < r.tol * r.tol) { const k = (p[i] + p[i + 1] + p[i + 2]) / Math.max(1, r.from[0] + r.from[1] + r.from[2]); p[i] = Math.min(255, r.to[0] * k); p[i + 1] = Math.min(255, r.to[1] * k); p[i + 2] = Math.min(255, r.to[2] * k); break; }
    }
    x.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(c); t.flipY = m.map.flipY; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = m.map.magFilter; t.minFilter = m.map.minFilter;
    TINT_CACHE[id] = t;
  }
  const nm = m.clone(); nm.map = TINT_CACHE[id]; return nm;
}
const hexRgb = h => { const n = typeof h === 'string' ? parseInt(h.replace('#', ''), 16) : h; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };

/* =========================================================
   HERO RIGS: real animated bodies, recoloured per hero.
   Body comes from one model, head from another (same skeleton).
   ========================================================= */
const RIG_HIDE = ['axe', 'shield', 'mug', 'knife', 'crossbow', 'throwable', 'sword', 'hat', 'helmet', 'cape', 'staff', 'wand', 'book', 'quiver', 'arrow', 'blade'];
const LOWER_BONES = /^(root|body|hips|upperleg|lowerleg|foot|toes|pt[lr]$|kneeik|control-|heelik|ik-)/i;
const SUB_CLIPS = {};
function subClip(key, clip, part) {
  const id = key + clip.name + part;
  if (!SUB_CLIPS[id]) { const c = clip.clone(); c.tracks = c.tracks.filter(t => LOWER_BONES.test(t.name.split('.')[0]) === (part === 'lower')); c.name = clip.name + '_' + part; SUB_CLIPS[id] = c; }
  return SUB_CLIPS[id];
}
const lum = (r, g, b) => .3 * r + .59 * g + .11 * b;
function isSkin(r, g, b) { return r > .74 && g > .5 && b > .33 && r - b > .2 && r >= g && g >= b; }
function isBrown(r, g, b) { return r > .25 && r < .76 && r > g && g >= b * .9 && r - b > .14; }
function isGrey(r, g, b) { return Math.max(r, g, b) - Math.min(r, g, b) < .1; }
/* Bakes the texture colour into each vertex, then lets `fn` swap colours. */
function recolorMesh(mesh, fn) {
  const src = mesh.material.map.image;
  if (!recolorMesh.px) { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.drawImage(src, 0, 0); recolorMesh.px = x.getImageData(0, 0, c.width, c.height); }
  const P = recolorMesh.px, W = P.width, H = P.height;
  const geo = mesh.geometry.clone(), uv = geo.attributes.uv, pos = geo.attributes.position, col = new Float32Array(uv.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < uv.count; i++) {
    const px = Math.min(W - 1, Math.max(0, Math.floor(uv.getX(i) * W))), py = Math.min(H - 1, Math.max(0, Math.floor(uv.getY(i) * H))), j = (py * W + px) * 4;
    let r = P.data[j] / 255, g = P.data[j + 1] / 255, b = P.data[j + 2] / 255;
    const out = fn(r, g, b, pos.getY(i), pos.getZ(i));
    if (out) { const k = Math.min(1.5, Math.max(.45, lum(r, g, b) / (out.ref || .6))); r = Math.min(1, (out.hex >> 16 & 255) / 255 * k); g = Math.min(1, (out.hex >> 8 & 255) / 255 * k); b = Math.min(1, (out.hex & 255) / 255 * k); }
    c.setRGB(r, g, b, THREE.SRGBColorSpace); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  mesh.geometry = geo;
  mesh.material = new THREE.MeshToonMaterial({vertexColors: true, gradientMap: TOON_RAMP});
}
/* Moves `obj` under `bone`, keeping where it sits right now. */
function pinTo(bone, obj, worldPos, worldRot, worldScale) {
  obj.position.copy(worldPos); if (worldRot) obj.rotation.copy(worldRot); if (worldScale) obj.scale.copy(worldScale);
  obj.updateMatrixWorld(true); bone.attach(obj);
}
const HEAVY_ARMOR = {champion: 1, riot: 1, juggernaut: 1, titan: 1, starforged: 1, crystal: 1, hazmat: 1};
function rigHero(o) {
  if (humansReady()) { const h = rigHuman(o); if (h) return h; }
  const f = o.female, heavy = HEAVY_ARMOR[o.armor];
  const bodyKey = heavy ? 'knight' : f ? 'rogue' : 'barbarian', headKey = f ? 'rogue' : 'barbarian';
  const rig = makeRig(bodyKey, {hide: RIG_HIDE}); if (!rig) return null;
  const skinHex = new THREE.Color(o.skin).getHex(), hairHex = new THREE.Color(o.hairCol).getHex();
  const outHex = new THREE.Color(o.outfit).getHex(), out2Hex = new THREE.Color(o.outfit2).getHex();
  const metal = o.armorCol !== undefined ? o.armorCol : 0x8a93a6;
  const metalD = new THREE.Color(metal).lerp(new THREE.Color(0x10131c), .35).getHex();
  rig.root.updateMatrixWorld(true);
  // swap in the head from the head model, bound to this skeleton
  let anyBody = null;
  rig.root.traverse(m => { if (m.isSkinnedMesh && /_Body$/.test(m.name)) anyBody = m; });
  rig.root.traverse(m => { if (m.isSkinnedMesh && /_Head$/.test(m.name)) m.visible = false; });
  const src = ASSETS.gltf[headKey].scene.getObjectByName(headKey === 'rogue' ? 'Rogue_Head' : 'Barbarian_Head');
  const head = src.clone(); head.visible = true;
  const skel = new THREE.Skeleton(src.skeleton.bones.map(b => rig.bones[b.name]), src.skeleton.boneInverses);
  anyBody.parent.add(head); head.bind(skel, anyBody.bindMatrix);
  // recolour
  const cloth = (r, g, b) => (g > r + .12 || b > r + .08) && !isGrey(r, g, b);
  recolorMesh(head, (r, g, b, y, z) => {
    if (isSkin(r, g, b)) return {hex: skinHex, ref: .82};
    if (!f && isGrey(r, g, b) && lum(r, g, b) > .35) return y > 1.66 ? {hex: hairHex, ref: .5} : (o.beard === "full" || o.beard === "goatee" ? {hex: hairHex, ref: .55} : {hex: skinHex, ref: .62});
    if (f && (isBrown(r, g, b) || (isGrey(r, g, b) && lum(r, g, b) > .3))) return {hex: hairHex, ref: .6};
    return null;
  });
  rig.root.traverse(m => {
    if (!m.isSkinnedMesh || m === head || !m.visible || /_Head$/.test(m.name)) return;
    recolorMesh(m, (r, g, b) => {
      if (isSkin(r, g, b)) return {hex: skinHex, ref: .82};
      if (heavy && isGrey(r, g, b) && lum(r, g, b) > .25) return {hex: metalD, ref: .62};
      if (cloth(r, g, b)) return {hex: outHex, ref: .4};
      if (isBrown(r, g, b)) return {hex: new THREE.Color(out2Hex).lerp(new THREE.Color(0x3a2a20), .35).getHex(), ref: .5};
      if (!heavy && isGrey(r, g, b) && o.armorCol !== undefined) return {hex: metal, ref: .6};
      return null;
    });
  });
  // creator hair on top of the head
  const B = rig.bones, hb = B.head;
  const hairG = new THREE.Group(); buildHair(hairG, f && o.hair === 'braids' ? 'bun' : o.hair, mat(o.hairCol), o.hairCol);
  if (!f) buildBeard(hairG, o.beard === 'full' || o.beard === 'goatee' ? 'none' : 'none', o.hairCol);
  pinTo(hb, hairG, new THREE.Vector3(0, f ? 1.78 : 1.76, f ? -.02 : 0), null, new THREE.Vector3(1.75, 1.6, 1.75));
  // armour hookups: proxies that line up with the old hand-made hero
  const headP = new THREE.Group(); pinTo(hb, headP, new THREE.Vector3(0, 1.62, .02), null, new THREE.Vector3(1.75, 1.45, 1.75));
  const bodyP = new THREE.Group(); pinTo(B.chest, bodyP, new THREE.Vector3(0, 1.08 - 1.52 * .9, .02), null, new THREE.Vector3(1.05, .9, 1.6));
  const elbow = (bone, s) => { const g = new THREE.Group(); pinTo(bone, g, bone.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(s * -.05, 0, 0)), new THREE.Euler(0, 0, s * Math.PI / 2), new THREE.Vector3(1.4, 1.1, 1.4)); return g; };
  const knee = (bone) => { const g = new THREE.Group(); pinTo(bone, g, bone.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .2, 0)), null, new THREE.Vector3(1.5, .7, 1.5)); return g; };
  const dummy = () => new THREE.Group();
  const armL = dummy(), armR = dummy(), legL = dummy(), legR = dummy();
  armL.userData.elbow = elbow(B.lowerarml, 1); armR.userData.elbow = elbow(B.lowerarmr, -1);
  legL.userData.knee = knee(B.lowerlegl); legR.userData.knee = knee(B.lowerlegr);
  // gun in the right hand
  const mount = new THREE.Group(); pinTo(B.handslotr, mount, B.handslotr.getWorldPosition(new THREE.Vector3()), new THREE.Euler(0, 0, 0), new THREE.Vector3(.95, .95, .95));
  const gun = new THREE.Group(), gun2 = new THREE.Group(); mount.add(gun);
  const mount2 = new THREE.Group(); pinTo(B.handslotl, mount2, B.handslotl.getWorldPosition(new THREE.Vector3()), null, new THREE.Vector3(.95, .95, .95)); mount2.add(gun2);
  // final assembly: scale the chibi model to game size
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(rig.root);
  rig.root.scale.setScalar(.92);
  rig.root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
  const parts = {root, body, head: headP, armL, armR, legL, legR, gun, gun2, rig, mount, mount2};
  if (o.armor && typeof dressArmor === 'function') dressArmor(Object.assign({}, parts, {body: bodyP}), o.armor, f);
  // turn each gun so it points where the hero aims (measured from the aiming pose)
  rig.play("2H_Ranged_Aiming"); rig.mixer.update(.4); root.updateMatrixWorld(true);
  const qr = root.getWorldQuaternion(new THREE.Quaternion());
  for (const mt of [mount, mount2]) { const rel = qr.clone().invert().multiply(mt.getWorldQuaternion(new THREE.Quaternion())); mt.quaternion.multiply(rel.invert()); }
  rig.mixer.stopAllAction(); rig.cur = null; rig.curName = "";
  rigPlay(rig, "full", "Idle"); rig.mixer.update(.01);
  return parts;
}
/* Picks animations: legs follow movement, arms aim the gun. */
function rigPlay(rig, layer, names, o = {}) {
  const key = layer + ':' + names;
  if (rig['cur_' + layer] === key && !o.restart) return;
  const clip0 = findClip(rig.clips, Array.isArray(names) ? names : [names]); if (!clip0) return;
  const clip = layer === 'full' ? clip0 : subClip(rig.root.uuid.slice(0, 0) + 'k', clip0, layer);
  const a = rig.mixer.clipAction(clip);
  a.reset(); a.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = !!o.once; a.timeScale = o.speed || 1; a.setEffectiveWeight(1);
  const layers = layer === 'full' ? ['full', 'upper', 'lower'] : [layer, 'full'];
  for (const l of layers) { const prev = rig['act_' + l]; if (prev && prev !== a) prev.fadeOut(o.fade || .15); if (l !== layer) { rig['act_' + l] = null; rig['cur_' + l] = null; } }
  a.fadeIn(o.fade || .15).play();
  rig['act_' + layer] = a; rig['cur_' + layer] = key;
}
const KAY_ANIMS = {aim: '2H_Ranged_Aiming', run: 'Running_A', back: 'Walking_Backwards', left: 'Running_Strafe_Left', right: 'Running_Strafe_Right', idle: 'Idle', death: 'Death_A', roll: 'Dodge_Forward', jump: 'Jump_Idle', throw: 'Throw', cast: 'Spellcast_Shoot', menu: 'Idle', runSpd: 1.1, backSpd: 1.8};
function animRig(f, m, dt, moving, mx, mz) {
  const r = m.rig, A = r.A || KAY_ANIMS;
  if (f.down) rigPlay(r, 'full', A.death, {once: true});
  else if (f.jump) rigPlay(r, 'full', A.jump);
  else if (f.rollT > 0) rigPlay(r, 'full', A.roll, {speed: 1.6});
  else {
    if (r.cur_full) { r.act_full && r.act_full.fadeOut(.15); r.act_full = null; r.cur_full = null; r.cur_upper = null; r.cur_lower = null; }
    if (f.throwT > 0) rigPlay(r, 'upper', A.throw, {once: true, speed: 1.6});
    else if (f.castT > 0) rigPlay(r, 'upper', A.cast, {once: true, speed: 1.4});
    else rigPlay(r, 'upper', A.aim);
    if (moving) {
      // compare where we run with where we aim
      const face = f.ang, run = Math.atan2(mz, mx); let d = run - face; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      const ad = Math.abs(d);
      if (ad < .8) rigPlay(r, 'lower', A.run, {speed: A.runSpd});
      else if (ad > 2.3) rigPlay(r, 'lower', A.back, {speed: A.backSpd});
      else rigPlay(r, 'lower', d > 0 ? A.left : A.right, {speed: A.runSpd});
    } else rigPlay(r, 'lower', A.idle);
  }
  r.mixer.update(dt);
}

/* =========================================================
   ENEMY RIGS: animated skeleton horde, tinted alien colours.
   ========================================================= */
const ENEMY_RIGS = {shield: {key: 'skWarrior', s: .95}, necro: {key: 'skMage', s: .9}, sniper: {key: 'skRogue', s: .76},walker: {key: 'skMinion', s: .78}, runner: {key: 'skRogue', s: .74}, spitter: {key: 'skMage', s: .8}, brute: {key: 'skWarrior', s: 1.25}, abom: {key: 'skWarrior', s: 2.3}};
function rigEnemy(type, elite) {
  if (typeof ALIEN_RIGS !== 'undefined' && ALIEN_RIGS[type]) { const a = rigAlien(type, elite); if (a) return a; }
  if (typeof ZOMBIE_RIGS !== 'undefined' && ZOMBIE_RIGS[type] && humansReady()) { const z = rigZombie(type, elite); if (z) return z; }
  const d = ENEMIES[type], cfg = ENEMY_RIGS[type]; if (!cfg || !ASSETS.ready) return null;
  const rig = makeRig(cfg.key, {hide: RIG_HIDE}); if (!rig) return null;
  const tint = new THREE.Color(d.col).lerp(new THREE.Color(0xffffff), .18);
  const skin = new THREE.MeshToonMaterial({gradientMap: TOON_RAMP, color: tint, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0});
  const eyeCol = type === 'spitter' ? 0x7dff5a : type === 'brute' || type === 'abom' ? 0xff3d3d : 0xeaff4a;
  rig.root.traverse(m => {
    if (!m.isMesh) return;
    if (/eyes/i.test(m.name)) { m.material = new THREE.MeshBasicMaterial({color: eyeCol}); return; }
    if (!skin.map && m.material.map) skin.map = m.material.map;
    m.material = skin;
  });
  const W = {shield: ['wBlade', 'wShield'], necro: ['wStaff'], sniper: ['wStaff'], walker: ['wBlade'], runner: ['wBlade', 'wBlade'], spitter: ['wStaff'], brute: ['wAxe', 'wShield'], abom: ['wAxe', 'wShield']}[type] || [];
  W.forEach((k, i) => { const g = ASSETS.gltf[k]; if (!g) return; const w = g.scene.clone(true); w.traverse(m => { if (m.isMesh) { m.castShadow = true; m.material = skin; } }); (i ? rig.bones.handslotl : rig.bones.handslotr).add(w); });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(rig.root); rig.root.scale.setScalar(cfg.s);
  const P = {root, body, legs: [], arms: [], skin, rig};
  if (elite) { const r = new THREE.Mesh(new THREE.TorusGeometry(.75 * cfg.s * 1.3, .05, 8, 32), glow(0xffb020)); r.rotation.x = Math.PI / 2; r.position.y = .08; root.add(r); P.ring = r;
    const crown = new THREE.Group(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; const c = new THREE.Mesh(new THREE.ConeGeometry(.07, .25, 5), mat(0xffd23f, {em: .8})); c.position.set(Math.cos(a) * .3, .2, Math.sin(a) * .3); crown.add(c); }
    pinTo(rig.bones.head, crown, new THREE.Vector3(0, 2.2 * cfg.s, 0)); }
  rigPlay(rig, 'full', 'Spawn_Ground_Skeletons', {once: true}); rig.mixer.update(.01);
  return P;
}
function animEnemyRig(e, P, dt, mv) {
  if (P.zombie) return animZombie(e, P, dt, mv);
  if (P.alien) return animAlien(e, P, dt, mv);
  const r = P.rig, t = e.type;
  // flinch: a quick squash and lean back when hit
  const fk = Math.max(0, e.flash) / .08; P.body.scale.set(1 + fk * .14, 1 - fk * .12, 1 + fk * .14); P.body.rotation.x = -fk * .22;
  if (e.stunT > 0 || e.frozen > 0) { r.mixer.update(dt * (e.frozen > 0 ? 0 : .2)); return; }
  if (e.aimT > 0) { rigPlay(r, 'full', ['1H_Ranged_Aiming', 'Spellcast_Raise']); r.mixer.update(dt); return; }
  if (e.castT > 0) { e.castT -= dt; rigPlay(r, 'full', ['Spellcast_Summon', 'Spellcast_Raise'], {speed: 1.3}); r.mixer.update(dt); return; }
  if (e.wind > 0) rigPlay(r, 'full', t === 'spitter' ? 'Spellcast_Shoot' : t === 'brute' || t === 'abom' ? '2H_Melee_Attack_Chop' : '1H_Melee_Attack_Chop', {speed: 1.6});
  else if (mv > .3) rigPlay(r, 'full', t === 'runner' ? 'Running_C' : t === 'walker' ? ['Walking_D_Skeletons', 'Walking_A'] : t === 'brute' || t === 'abom' ? 'Walking_C' : 'Walking_B', {speed: Math.max(.7, mv / (t === 'runner' ? 5 : 2.4))});
  else rigPlay(r, 'full', ['Idle_Combat', 'Idle']);
  r.mixer.update(dt);
}
function rigCorpse(e) {
  const P = e.P; if (!P.rig) return false;
  // bones scatter and a puff of alien goo
  P.body.scale.set(1, 1, 1); P.body.rotation.x = 0;
  const big = e.boss ? 3 : e.type === 'brute' || e.type === 'shield' ? 1.6 : 1;
  burst(e.x, 1.2 * big, e.z, C3(P.zombie ? 0x5a8a2a : 0xe6dcc6), Math.round(10 * big), 5, .7, .22 * big, 5, 14);
  burst(e.x, .6, e.z, C3(e.d.col), Math.round(8 * big), 3, .5, .3 * big, 2, 6);
  ring(e.x, e.z, .2, 1.6 * big, e.d.col, .35);
  rigPlay(P.rig, 'full', P.alien ? P.alien.A.death : P.zombie ? 'H_Death' : ['Death_C_Skeletons', 'Death_A'], {once: true, fade: .05, speed: P.zombie ? 1.6 : 1.3});
  if (P.alien) { burst(e.x, 1.2, e.z, C3(P.alien.glowC), 18, 6, .6, .22, 5, 10); if (P.disc) P.disc.visible = false; }
  if (P.mats) P.mats.forEach(m => { m.emissiveIntensity = 0; });
  // headshot: a critical kill pops the zombie's head off
  if (P.zombie && e.lastCrit && !e.boss && !P.zombie.crawl) {
    P.rig.root.traverse(m => { if (m.isMesh && (/Head/.test(m.name) || m.parent === P.rig.bones.Head)) m.visible = false; });
    P.rig.bones.Head.children.forEach(c => { if (!c.isBone) c.visible = false; });
    const hy = 1.75 * P.zombie.s * (e.scale || 1);
    burst(e.x, hy, e.z, C3(0x5a8a2a), 22, 6, .6, .28, 6, 14);
    burst(e.x, hy, e.z, C3(0xd8e8b0), 6, 4, .5, .18, 5, 12);
    if (G.t - (G.hsT || -9) > .6) { G.hsT = G.t; popText(e.x, e.z, 'HEADSHOT', '#ffd23f', 18, 2.6); }
  }
  (G.corpses || (G.corpses = [])).push({P, t: 1.3});
  return true;
}
function updateCorpses(dt) {
  if (!G.corpses) return;
  for (const c of G.corpses) { c.t -= dt; c.P.rig.mixer.update(dt); if (c.t < .4) c.P.root.position.y -= dt * 2.5; if (c.t <= 0) ACTORS.remove(c.P.root); }
  G.corpses = G.corpses.filter(c => c.t > 0);
}

/* Map props from the sci-fi kit. Returns a copy sized to `size` across. */
function kitProp(name, size) {
  const g = ASSETS.gltf['sp_' + name]; if (!g) return null;
  const obj = g.scene.clone(true);
  const box = new THREE.Box3().setFromObject(obj), sz = box.getSize(new THREE.Vector3());
  const k = size / Math.max(sz.x, sz.z); obj.scale.setScalar(k);
  obj.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const w = new THREE.Group(); w.add(obj); obj.position.y = -box.min.y * k;
  return {obj: w, hw: sz.x * k / 2, hd: sz.z * k / 2, h: sz.y * k};
}

/* =========================================================
   HUMAN HEROES (CC0): Quaternius "Ultimate Animated Character
   Pack". Real human proportions, one shared skeleton, so
   heads, bodies and outfits can be mixed and recoloured.
   ========================================================= */
const HUMAN_FILES = {hHoodie: 'hoodie', hCasual: 'casual', hBusiness: 'business', hAdv: 'adventurer', hSwat: 'swat', hWoman1: 'woman1', hWoman2: 'woman2', hPunk: 'punk', hHosa: 'hosa', hHosaHD: 'hosa_hd'};
for (const k in HUMAN_FILES) ASSET_FILES[k] = 'assets/humans/' + HUMAN_FILES[k] + '.glb';
// outfit styles: which model, which materials take the outfit and trim colours, which head piece is its hair
const HUMAN_BODIES = {
  hosahd:  {name: 'Hosa HD', key: 'hHosaHD', tex: 1},     // AI-made from the reference sheet: painted texture, own hair
  hosa:    {name: 'Hosa Tactical', key: 'hHosa', main: ['Hosa_Jacket'], trim: ['Hosa_Accent'], hair: ['Hair']},
  hoodie:  {name: 'Hoodie',   key: 'hHoodie',   main: ['Purple'], trim: ['LightBlue'], hair: ['Hair']},
  jacket:  {name: 'Jacket',   key: 'hCasual',   main: ['LightBrown'], trim: ['LightBlue', 'Red_Dark'], hair: ['Hair']},
  suit:    {name: 'Suit',     key: 'hBusiness', main: ['Suit'], trim: ['Tie'], hair: ['Hair']},
  ranger:  {name: 'Ranger',   key: 'hAdv',      main: ['Green', 'LightGreen'], trim: ['Brown', 'Brown2'], hair: ['Hair']},
  tank:    {name: 'Tank top', key: 'hWoman1',   main: ['Orange'], trim: ['White'], hair: ['Hair_Blond'], brows: ['Hair_Brown'], f: 1},
  dress:   {name: 'Dress',    key: 'hWoman2',   main: ['LimeGreen'], trim: ['Gold', 'Red'], hair: ['Red'], f: 1},
  punk:    {name: 'Punk',     key: 'hPunk',     main: ['Pink'], trim: ['Black'], hair: ['Pink'], brows: ['Hair_Brown'], f: 1},
};
const HUMAN_BODY_LIST = f => Object.keys(HUMAN_BODIES).filter(k => !!HUMAN_BODIES[k].f === !!f);
const HUMAN_ANIMS = {aim: 'H_Idle_Gun_Pointing', run: 'H_Run', back: 'H_Run_Back', left: 'H_Run_Left', right: 'H_Run_Right', idle: 'H_Idle_Gun', death: 'H_Death', roll: 'H_Roll', jump: 'H_Idle_Gun', throw: 'H_Sword_Slash', cast: 'H_Interact', menu: 'H_Idle', runSpd: 1, backSpd: 1.1};
const HUMAN_SCALE = 1.4;    // the models are 1.8 tall; heroes end up about 2.5, easy to see from above
function humansReady() { return Object.keys(HUMAN_FILES).every(k => ASSETS.gltf[k]); }
function rigHuman(o) {
  const f = o.female;
  const style = HUMAN_BODIES[o.body] && !!HUMAN_BODIES[o.body].f === !!f ? o.body : (f ? 'tank' : 'hosahd'), BD = HUMAN_BODIES[style];
  const heavy = BD.tex ? null : HEAVY_ARMOR[o.armor];
  const rig = makeRig(heavy ? 'hSwat' : BD.key); if (!rig) return null;
  rig.A = HUMAN_ANIMS; rig.human = true;
  const C = h => new THREE.Color(h), skinC = C(o.skin), hairC = C(o.hairCol); let outC = C(o.outfit), out2C = C(o.outfit2);
  // light armour dyes the clothes in its own colours so it reads as a suit
  const AL = o.armor && typeof ARMOR_LOOK !== "undefined" && ARMOR_LOOK[o.armor];
  if (AL && !heavy) { outC = C(AL.main).lerp(outC, .12); out2C = C(AL.main).multiplyScalar(.55).lerp(out2C, .25); }
  const metal = C(o.armorCol !== undefined ? o.armorCol : 0x8a93a6), metalD = metal.clone().lerp(C(0x10131c), .45);
  rig.root.updateMatrixWorld(true);
  // heavy armour wears the armoured suit, but keeps the hero's own face
  if (heavy) {
    let anchor = null; rig.root.traverse(m => { if (m.isSkinnedMesh) { if (/Head/.test(m.name)) m.visible = false; else anchor = anchor || m; } });
    ASSETS.gltf[BD.key].scene.traverse(src => {
      if (!src.isSkinnedMesh || !/Head/.test(src.name)) return;
      const h = src.clone(); h.userData.headPart = 1;
      h.bind(new THREE.Skeleton(src.skeleton.bones.map(b => rig.bones[b.name]), src.skeleton.boneInverses), src.bindMatrix);
      anchor.parent.add(h);
    });
  }
  const toon = c => new THREE.MeshToonMaterial({color: c, gradientMap: TOON_RAMP});
  const has = (list, n) => list && list.includes(n);
  const metalM = toon(metalD), metal2M = toon(metalD.clone().multiplyScalar(.45)), skinM = toon(skinC.clone().multiplyScalar(.6)), skinM2 = toon(skinC.clone().multiplyScalar(.5));
  const outM = toon(outC), out2M = toon(out2C), browM = toon(hairC.clone().multiplyScalar(.8)), eyeM = toon(C(0x16110e));
  let headSkin = null;
  rig.root.traverse(m => {
    if (!m.isSkinnedMesh || !m.visible) return;
    if (BD.tex) { m.material = new THREE.MeshToonMaterial({map: m.material.map, gradientMap: TOON_RAMP}); return; }
    const n = m.material.name, isHead = /Head/.test(m.name);
    if (isHead && has(BD.hair, n)) { m.visible = false; return; }              // the creator's hair replaces the model's
    if (n === 'Skin') { m.material = skinM; if (isHead && !headSkin) headSkin = m; }
    else if (n === 'Skin_Darker') m.material = skinM2;
    else if (n === 'Eyebrows' || (isHead && has(BD.brows, n))) m.material = browM;
    else if (n === 'Eye' || (isHead && n === 'Brown') || (isHead && n === 'Black')) m.material = eyeM;
    else if (heavy && !isHead && n === 'Swat') m.material = metalM;
    else if (heavy && !isHead && n === 'Swat_Black') m.material = metal2M;
    else if (n === 'Hosa_Glow') m.material = new THREE.MeshBasicMaterial({color: 0x00efff, toneMapped: false});
    else if (!heavy && has(BD.main, n)) m.material = outM;

    else if (!heavy && has(BD.trim, n)) m.material = out2M;
    else m.material = toon(m.material.color ? m.material.color.clone() : C(0x888888));
  });
  // measure the head so hair and helmets fit it
  rig.root.updateMatrixWorld(true); let hb;
  if (headSkin) { headSkin.skeleton.update(); hb = new THREE.Box3().setFromObject(headSkin, true); }
  else { const hp = rig.bones.Head.getWorldPosition(new THREE.Vector3()); hb = new THREE.Box3().setFromCenterAndSize(hp.add(new THREE.Vector3(0, .11, 0)), new THREE.Vector3(.22, .26, .24)); }
  const hs = hb.getSize(new THREE.Vector3());
  const hr = Math.max(hs.x, hs.z) * .5 * 1.04, hc = new THREE.Vector3((hb.min.x + hb.max.x) / 2, hb.min.y + hs.y * .6, (hb.min.z + hb.max.z) / 2 - hs.z * .04);
  const kh = hr / .292;
  const B = rig.bones, hb0 = B.Head;
  const hairG = new THREE.Group(); if (!BD.tex) buildHair(hairG, o.hair, mat(o.hairCol), o.hairCol);
  if (!BD.tex && !f && o.beard
 && o.beard !== 'none' && typeof buildBeard === 'function') buildBeard(hairG, o.beard, o.hairCol);
  pinTo(hb0, hairG, hc.clone().add(new THREE.Vector3(0, -.02 * kh, 0)), null, new THREE.Vector3(kh, kh, kh));
  // armour hookups at the same spots as the old hero, sized to a human
  const headP = new THREE.Group(); pinTo(hb0, headP, hc.clone().add(new THREE.Vector3(0, -.06 * kh, .01)), null, new THREE.Vector3(kh * 1.05, kh, kh * 1.05));
  const wp = b => b.getWorldPosition(new THREE.Vector3());
  const hipY = wp(B.Hips).y, shY = (wp(B.UpperArmL).y + wp(B.UpperArmR).y) / 2 + .03, span = wp(B.UpperArmL).distanceTo(wp(B.UpperArmR));
  const sy = (shY - hipY) / (1.52 - .77), sx = span / .424 * .52;
  const bodyP = new THREE.Group(); pinTo(B.Chest, bodyP, new THREE.Vector3(wp(B.Chest).x, shY - 1.52 * sy, wp(B.Chest).z + .01), null, new THREE.Vector3(sx, sy, sx * 1.45));
  const up = new THREE.Vector3(0, 1, 0);
  const elbow = (lo, hi) => { const g = new THREE.Group(); const p = wp(lo), q = new THREE.Quaternion().setFromUnitVectors(up, wp(hi).sub(p).normalize()); pinTo(lo, g, p, new THREE.Euler().setFromQuaternion(q), new THREE.Vector3(.68, .78, .68)); return g; };
  const knee = lo => { const g = new THREE.Group(); pinTo(lo, g, wp(lo).add(new THREE.Vector3(0, .08, .01)), null, new THREE.Vector3(.8, .95, .8)); return g; };
  const dummy = () => new THREE.Group();
  const armL = dummy(), armR = dummy(), legL = dummy(), legR = dummy();
  armL.userData.elbow = elbow(B.LowerArmL, B.UpperArmL); armR.userData.elbow = elbow(B.LowerArmR, B.UpperArmR);
  legL.userData.knee = knee(B.LowerLegL); legR.userData.knee = knee(B.LowerLegR);
  // guns sit in the palms
  const gs = .874 / HUMAN_SCALE;
  const palm = s => wp(B['Wrist' + s]).lerp(wp(B['Middle1' + s]), .6);
  const mount = new THREE.Group(); pinTo(B.WristR, mount, palm('R'), null, new THREE.Vector3(gs, gs, gs));
  const mount2 = new THREE.Group(); pinTo(B.WristL, mount2, palm('L'), null, new THREE.Vector3(gs, gs, gs));
  const gun = new THREE.Group(), gun2 = new THREE.Group(); mount.add(gun); mount2.add(gun2);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(rig.root);
  rig.root.scale.setScalar(HUMAN_SCALE);
  rig.root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
  const parts = {root, body, head: headP, armL, armR, legL, legR, gun, gun2, rig, mount, mount2};
  if (o.armor && typeof dressArmor === 'function') dressArmor(Object.assign({}, parts, {body: bodyP}), o.armor, f);
  // turn each gun so it points where the hero aims (measured from the aiming pose)
  rig.play(HUMAN_ANIMS.aim); rig.mixer.update(.4); root.updateMatrixWorld(true);
  const qr = root.getWorldQuaternion(new THREE.Quaternion());
  for (const mt of [mount, mount2]) { const rel = qr.clone().invert().multiply(mt.getWorldQuaternion(new THREE.Quaternion())); mt.quaternion.multiply(rel.invert()); }
  rig.mixer.stopAllAction(); rig.cur = null; rig.curName = '';
  rigPlay(rig, 'full', HUMAN_ANIMS.menu); rig.mixer.update(.01);
  return parts;
}

/* =========================================================
   ZOMBIE HORDE: the same human models as the heroes, turned
   into infected: rotting skin, dirty clothes tinted by type,
   glowing eyes, arms-out shamble, rising out of the ground.
   ========================================================= */
const ZOMBIE_RIGS = {
  walker:  {keys: ['hHoodie', 'hCasual', 'hWoman1'], s: 1.05},
  runner:  {keys: ['hPunk', 'hWoman2', 'hCasual'], s: 1.0, run: 1},
  spitter: {keys: ['hBusiness'], s: 1.05, glowMouth: 1},
  brute:   {keys: ['hAdv'], s: 1.5},
  shield:  {keys: ['hSwat'], s: 1.12, shield: 1},
  necro:   {keys: ['hBusiness'], s: 1.12, staff: 1},
  sniper:  {keys: ['hAdv'], s: 1.02, gun: 'ion'},
  abom:    {keys: ['hSwat'], s: 2.6, axe: 1},
  crawler: {keys: ['hHoodie', 'hCasual', 'hWoman1', 'hPunk'], s: 1.0, crawl: 1},
  bloater: {keys: ['hBusiness', 'hAdv', 'hCasual'], s: 1.12, fat: 1, glowMouth: 1},
  queen:   {keys: ['hWoman2'], s: 2.7, queen: 1},
};
const ZOMBIE_SKIN = 0x6a7a52;
function rigZombie(type, elite) {
  const cfg = ZOMBIE_RIGS[type], d = ENEMIES[type]; if (!cfg || !humansReady()) return null;
  const key = cfg.keys[Math.floor(Math.random() * cfg.keys.length)];
  const rig = makeRig(key); if (!rig) return null;
  rig.A = HUMAN_ANIMS; rig.human = true;
  const C = h => new THREE.Color(h), typeC = C(d.col);
  const skinC = C(ZOMBIE_SKIN).lerp(typeC, .12).offsetHSL(0, 0, (Math.random() - .5) * .08);
  const eyeCol = type === 'spitter' || type === 'bloater' ? 0x7dff5a : type === 'brute' || type === 'abom' ? 0xff3d3d : type === 'necro' || type === 'queen' || type === 'crawler' ? 0xc77dff : 0xeaff4a;
  const toon = c => new THREE.MeshToonMaterial({color: c, gradientMap: TOON_RAMP, emissive: C(0xffffff), emissiveIntensity: 0});
  const skin = toon(skinC), eyes = new THREE.MeshBasicMaterial({color: eyeCol}), mats = [skin], cache = {};
  const cloth = c => { const k = c.getHex(); if (!cache[k]) { const hsl = {}; const cc = c.clone(); cc.getHSL(hsl); cc.setHSL(hsl.h, hsl.s * .45, hsl.l * .8); const m = toon(cc.lerp(C(0x2e2a22), .4).lerp(typeC, .1)); mats.push(m); cache[k] = m; } return cache[k]; };
  rig.root.traverse(m => {
    if (!m.isSkinnedMesh) return;
    const n = m.material.name, isHead = /Head/.test(m.name);
    if (n === 'Skin' || n === 'Skin_Darker') m.material = skin;
    else if (n === 'Eye' || n === 'Visor' || (isHead && (n === 'Brown' || n === 'Black'))) m.material = eyes;
    else if (/Hair|Eyebrows/.test(n)) m.material = toon(m.material.color.clone().multiplyScalar(.45));
    else m.material = cloth(m.material.color || C(0x777777));
    m.castShadow = /Body|Legs/.test(m.name) && m.material !== eyes; m.frustumCulled = false;
  });
  const B = rig.bones, wp = b => b.getWorldPosition(new THREE.Vector3());
  rig.root.updateMatrixWorld(true);
  const palm = s => wp(B['Wrist' + s]).lerp(wp(B['Middle1' + s]), .6);
  // gear: guns, shields, staffs and axes, aimed using the pointing pose
  const gear = [];
  const hold = (side, obj, sc) => { const mt = new THREE.Group(); pinTo(B['Wrist' + side], mt, palm(side), null, new THREE.Vector3(sc, sc, sc)); mt.add(obj); gear.push(mt); return mt; };
  if (cfg.gun && typeof buildGun === 'function') hold('R', buildGun(cfg.gun), .62);
  if (cfg.staff && ASSETS.gltf.wStaff) { const w = ASSETS.gltf.wStaff.scene.clone(true); w.rotation.x = Math.PI / 2; w.position.z = -.1; hold('R', w, .55); }
  if (cfg.axe && ASSETS.gltf.wAxe) { const w = ASSETS.gltf.wAxe.scene.clone(true); w.rotation.x = Math.PI / 2; hold('R', w, .6); }
  let shieldM = null;
  if (cfg.shield && ASSETS.gltf.wShield) { const w = ASSETS.gltf.wShield.scene.clone(true); w.scale.setScalar(1.15); shieldM = hold('L', w, .75); }
  gear.forEach(g => g.traverse(m => { if (m.isMesh) { m.castShadow = true; if (m.material.map) m.material = cloth(C(0x8a8f99)); } }));
  rig.play(HUMAN_ANIMS.aim); rig.mixer.update(.4); rig.root.updateMatrixWorld(true);
  for (const mt of gear) { const rel = mt.getWorldQuaternion(new THREE.Quaternion()); mt.quaternion.multiply(rel.invert()); }
  if (shieldM) shieldM.rotateY(-Math.PI / 2);
  rig.mixer.stopAllAction(); rig.cur = null; rig.curName = '';
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(rig.root); rig.root.scale.setScalar(cfg.s);
  let belly = null;
  // crawler: legless torso dragging itself along on its arms
  if (cfg.crawl) {
    rig.root.traverse(m => { if (m.isSkinnedMesh && /Legs|Feet/.test(m.name)) m.visible = false; });
    rig.root.rotation.x = Math.PI / 2 - .12; rig.root.position.set(0, .02 * cfg.s, -1.25 * cfg.s);
  }
  // bloater: swollen body with a glowing, pulsing belly of acid
  if (cfg.fat) {
    rig.root.scale.set(cfg.s * 1.5, cfg.s * 1.04, cfg.s * 1.45);
    belly = new THREE.Group(); const sk = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), skin); sk.scale.set(1.1, 1, 1); belly.add(sk);
    const pus = new THREE.MeshBasicMaterial({color: 0xc9ff4a});
    for (let i = 0; i < 7; i++) { const a = rnd(-1.2, 1.2), b = rnd(-.7, .7); const p = new THREE.Mesh(new THREE.SphereGeometry(rnd(.025, .05), 8, 6), pus); p.position.set(Math.sin(a) * .2, b * .18, Math.cos(a) * .19); belly.add(p); }
    const holder = new THREE.Group(); holder.add(belly); pinTo(B.Abdomen, holder, wp(B.Abdomen).add(new THREE.Vector3(0, .02, .1)));
  }
  // hive queen: a giant crowned in purple crystal, orbs circling her
  if (cfg.queen) {
    const cm = new THREE.MeshStandardMaterial({color: 0x6a3df0, emissive: 0x8f5bff, emissiveIntensity: .9, flatShading: true});
    const crown = new THREE.Group(); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.6, h = .1 + (1 - Math.abs(i / 8 - .5) * 2) * .14; const c = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), cm); c.scale.set(.025, h, .025); c.position.set(Math.sin(a) * .1, h * .6, Math.cos(a) * .08); crown.add(c); }
    pinTo(B.Head, crown, wp(B.Head).add(new THREE.Vector3(0, .22, .06)));
    belly = new THREE.Group(); for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), new THREE.MeshBasicMaterial({color: 0xc77dff})); const a = i / 5 * TAU; o.position.set(Math.cos(a) * .9, 1.3, Math.sin(a) * .9); belly.add(o); }
    root.add(belly);
  }
  // the spitter's mouth glows with acid
  if (cfg.glowMouth) { const g = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), eyes); pinTo(B.Head, g, wp(B.Head).add(new THREE.Vector3(0, .05, .12))); }
  const P = {root, body, legs: [], arms: [], skin, mats, rig, zombie: cfg, ph: Math.random() * TAU, belly: cfg.fat ? belly : null, orbs: cfg.queen ? belly : null};
  if (elite) { const r = new THREE.Mesh(new THREE.TorusGeometry(.75 * cfg.s, .05, 8, 32), glow(0xffb020)); r.rotation.x = Math.PI / 2; r.position.y = .08; root.add(r); P.ring = r;
    const crown = new THREE.Group(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; const c = new THREE.Mesh(new THREE.ConeGeometry(.035, .12, 5), mat(0xffd23f, {em: .8})); c.position.set(Math.cos(a) * .12, .0, Math.sin(a) * .12); crown.add(c); }
    pinTo(B.Head, crown, wp(B.Head).add(new THREE.Vector3(0, .3, .08))); }
  rigPlay(rig, 'full', 'H_Idle'); rig.mixer.update(.01 + Math.random());
  return P;
}
/* zombie animation: shamble with arms out, sprint, swing, rise from the ground */
function animZombie(e, P, dt, mv) {
  const r = P.rig, z = P.zombie, t = e.type;
  // softer hit flash: a whole lit-up giant would blind the player
  P.skin.emissiveIntensity *= e.boss ? .12 : .45;
  if (e.boss && P.skin.emissive.getHex() === 0xffffff) P.skin.emissive.setHex(0xff9a6a);
  for (let i = 1; i < P.mats.length; i++) { P.mats[i].emissive.copy(P.skin.emissive); P.mats[i].emissiveIntensity = P.skin.emissiveIntensity; }
  const fk = Math.max(0, e.flash) / .08; P.body.scale.set(1 + fk * .1, 1 - fk * .08, 1 + fk * .1); P.body.rotation.x = -fk * .25;
  P.body.position.y = e.spawnT > 0 ? -e.spawnT * (e.boss ? 3 : 2.4) : 0;
  if (e.stunT > 0 || e.frozen > 0) { r.mixer.update(dt * (e.frozen > 0 ? 0 : .2)); return; }
  if (P.orbs) { P.orbs.rotation.y += dt * 1.2; P.orbs.position.y = Math.sin((G ? G.t : 0) * 2) * .2; }
  if (z.crawl) return animCrawler(e, P, dt, mv);
  let armsOut = false;
  if (e.aimT > 0) rigPlay(r, 'full', 'H_Idle_Gun_Pointing');
  else if (e.castT > 0) { e.castT -= dt; rigPlay(r, 'full', 'H_Interact', {speed: 1.4}); }
  else if (e.boss && e.act) { // each boss attack gets its own move
    const A = {charge: ['H_Run', 1.6], leap: ['H_Run', 2], slam: [z.axe ? 'H_Sword_Slash' : 'H_Punch_Right', 1.2], throw: ['H_Sword_Slash', 1.3], fan: ['H_Idle_Gun_Shoot', 1], spiral: ['H_Wave', 1.2]}[e.act] || ['H_Interact', .9];
    rigPlay(r, 'full', A[0], {speed: A[1]});
  }
  else if (e.wind > 0) rigPlay(r, 'full', z.axe || t === 'brute' || z.shield ? 'H_Sword_Slash' : t === 'spitter' ? 'H_Idle_Gun_Shoot' : (P.ph > 3 ? 'H_Punch_Left' : 'H_Punch_Right'), {speed: 1.5});
  else if (mv > .3) {
    if (z.run || mv > 4) rigPlay(r, 'full', 'H_Run', {speed: Math.max(.8, mv / 6)});
    else { rigPlay(r, 'full', 'H_Walk', {speed: Math.max(.6, mv / 1.6)}); armsOut = !z.gun && !z.shield; }
  } else rigPlay(r, 'full', z.gun ? 'H_Idle_Gun' : 'H_Idle');
  r.mixer.update(dt);
  const B = r.bones;
  if (armsOut) { // reach for the heroes, head lolling
    const tm = (G ? G.t : performance.now() / 1000);
    B.Head.rotation.z += Math.sin(tm * 2 + P.ph) * .25; if (B.Torso) B.Torso.rotation.x += .2;
    r.root.updateMatrixWorld(true);
    const rq = r.root.getWorldQuaternion(ZQ.a);
    for (const s of ['L', 'R']) {
      const sway = Math.sin(tm * 3 + P.ph + (s === 'L' ? 0 : 1.7)) * .12;
      ZV.t.set(s === 'L' ? .16 : -.16, -.12 + sway, 1).normalize().applyQuaternion(rq);
      aimBone(B['UpperArm' + s], B['LowerArm' + s], ZV.t);
      r.root.updateMatrixWorld(true);
      ZV.t.set(s === 'L' ? .05 : -.05, -.05 - sway, 1).normalize().applyQuaternion(rq);
      aimBone(B['LowerArm' + s], B['Wrist' + s], ZV.t);
    }
  }
}
const ZQ = {a: new THREE.Quaternion(), b: new THREE.Quaternion(), c: new THREE.Quaternion(), d: new THREE.Quaternion()};
const ZV = {t: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3()};
/* turns `bone` so the line to `child` points along world direction `dir` */
function aimBone(bone, child, dir) {
  bone.getWorldPosition(ZV.a); child.getWorldPosition(ZV.b); ZV.b.sub(ZV.a).normalize();
  ZQ.b.setFromUnitVectors(ZV.b, dir);                       // world-space turn needed
  bone.getWorldQuaternion(ZQ.c); ZQ.c.premultiply(ZQ.b);    // new world rotation
  bone.parent.getWorldQuaternion(ZQ.d).invert();
  bone.quaternion.copy(ZQ.d.multiply(ZQ.c));

}
/* crawler: arms take turns reaching forward and dragging the body */
function animCrawler(e, P, dt, mv) {
  const r = P.rig, B = r.bones;
  rigPlay(r, 'full', 'H_Idle'); r.mixer.update(dt);
  P.crawlT = (P.crawlT || 0) + dt * (e.wind > 0 ? 16 : 1.5 + mv * 1.3);
  const bq = P.body.getWorldQuaternion(ZQ.a);
  B.Head.rotation.x -= .7; // lift the head to look ahead
  P.body.rotation.z = Math.sin(P.crawlT) * .12;
  r.root.updateMatrixWorld(true);
  for (const s of ['L', 'R']) {
    const side = s === 'L' ? 1 : -1, c = Math.cos(P.crawlT + (s === 'L' ? 0 : Math.PI)), reach = (c + 1) / 2;
    ZV.t.set(side * .35, -.3 - .3 * (1 - reach), 1.1 * reach - .2).normalize().applyQuaternion(bq);
    aimBone(B['UpperArm' + s], B['LowerArm' + s], ZV.t); r.root.updateMatrixWorld(true);
    ZV.t.set(side * .1, -.7, .6 * reach + .1).normalize().applyQuaternion(bq);
    aimBone(B['LowerArm' + s], B['Wrist' + s], ZV.t); r.root.updateMatrixWorld(true);
  }
}

/* =========================================================
   STREET PROPS (CC0, Quaternius + Kay Lousberg via poly.pizza)
   used by the designed map layouts.
   ========================================================= */
const STREET_PROPS = ['policecar', 'policecar2', 'pickup', 'container', 'containerRed', 'containerGreen', 'barrierLarge', 'barrierTrash', 'fence', 'metalFence', 'dumpster', 'trashOpen', 'trashBags', 'cone', 'streetLight', 'streetLight2', 'sackTrench', 'bags', 'debris', 'tires', 'pallet'];
for (const k of STREET_PROPS) ASSET_FILES['pr_' + k] = 'assets/props/' + k + '.glb';
/* a copy of a street prop, `size` across (or tall, with byHeight) */
function streetProp(name, size, byHeight) {
  const g = ASSETS.gltf['pr_' + name]; if (!g) return null;
  const obj = g.scene.clone(true);
  const box = new THREE.Box3().setFromObject(obj), sz = box.getSize(new THREE.Vector3());
  const k = size / (byHeight ? sz.y : Math.max(sz.x, sz.z)); obj.scale.setScalar(k);
  obj.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const w = new THREE.Group(); w.add(obj); obj.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k);
  return {obj: w, hw: sz.x * k / 2, hd: sz.z * k / 2, h: sz.y * k};
}
/* hand-designed layouts: [prop, size, x, z, turn, options]. m = mirror left/right. */
function arenaLayout(themeId) {
  const P2 = Math.PI / 2, L = 4.6;
  const lamp = (x, z) => ['streetLight', L, x, z, 0, {h: 1, round: .35}];
  return {
    docks: [
      ['container', 6.5, -20, -13, P2], ['containerRed', 6.5, -16.6, -13, P2], ['containerGreen', 6.5, -20, -13, P2, {stack: 1}],
      ['containerGreen', 6.5, -20, 3, P2], ['container', 6.5, -20, 3, P2, {stack: 1}],
      ['containerRed', 6.5, 17, -19.5, 0], ['containerGreen', 6.5, 17, -16.2, 0], ['container', 6.5, 17, -19.5, 0, {stack: 1}],
      ['policecar', 4.8, -6.5, -15.5, .25], ['policecar2', 4.8, 6.5, -15.8, Math.PI - .2], ['barrierLarge', 3.2, 0, -17, 0],
      ['cone', .7, -9.5, -12.5, 0, {round: .3}], ['cone', .7, -3, -12.8, 0, {round: .3}], ['cone', .7, 3.2, -12.6, 0, {round: .3}], ['cone', .7, 9.6, -12.4, 0, {round: .3}],
      ['pickup', 5.2, 15, 8, 1.35], ['tires', 1.5, 11.8, 11.5, 0, {round: .6}], ['debris', 2.6, 18.5, 12.5, .5, {round: 1}],
      ['bags', 1.5, 8.5, -9.5, 0, {round: .6}], ['bags', 1.5, -8.5, -9.5, 0, {round: .6}],
      ['pallet', 1.5, -12, 8.5, .3, {round: .6}], ['trashBags', 1.7, -13.8, 10.8, 0, {round: .7}], ['dumpster', 2.5, 22.5, -3, P2],
      lamp(-12, 16), lamp(12, 16), lamp(-21.5, -8), lamp(21.5, 10),
    ],
    neon: [
      ['policecar', 4.8, -16, -10, 0], ['pickup', 5.2, 14, -10.5, Math.PI], ['policecar2', 4.8, -2, -11.5, .1],
      ['pickup', 5.2, -14, 10.5, 0], ['policecar', 4.8, 6, 11, Math.PI + .15],
      lamp(-20, -14.5), lamp(-6, -15), lamp(8, -15), lamp(20, -14.5), lamp(-18, 15), lamp(18, 15),
      ['dumpster', 2.5, 21, -20.5, 0], ['trashOpen', 2.2, 17.8, -21, 0], ['trashBags', 1.7, 23, -17.5, 0, {round: .7}],
      ['dumpster', 2.5, -21, 20.5, Math.PI], ['trashBags', 1.7, -17.6, 21.5, 0, {round: .7}],
      ['barrierLarge', 3.2, -22.5, 0, P2], ['barrierLarge', 3.2, 22.5, 0, P2],
      ['cone', .7, -11, -1, 0, {round: .3}], ['cone', .7, -11, 1.5, 0, {round: .3}], ['cone', .7, 11, -1, 0, {round: .3}], ['cone', .7, 11, 1.5, 0, {round: .3}],
      ['debris', 2.6, 0, -21, 0, {round: 1}],
    ],
    hive: [
      ...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2 + .3; return ['sackTrench', 3.6, Math.cos(a) * 11.5, Math.sin(a) * 11.5, -a + P2, {round: 1.35}]; }),
      ['policecar', 4.8, -17, -13, .55, {round: 1.6}], ['pickup', 5.2, 17.5, 15, -.4, {round: 1.8}],
      ['debris', 2.8, 12, -18, 0, {round: 1.1}], ['debris', 2.8, -15, 16.5, 1, {round: 1.1}], ['barrierTrash', 2.8, 20.5, -4, P2],
      ['tires', 1.5, -21, 4, 0, {round: .6}], ['bags', 1.5, 4, -20, 0, {round: .6}], ['pallet', 1.5, -5, 20.5, .4, {round: .6}],
    ],
    lab: [
      ['metalFence', 3.6, -21.5, -15, 0], ['metalFence', 3.6, -17.9, -15, 0], ['metalFence', 3.6, -14.3, -15, 0], ['metalFence', 3.6, -12.4, -17, P2], ['metalFence', 3.6, -12.4, -20.6, P2],
      ['metalFence', 3.6, 21.5, 15, 0], ['metalFence', 3.6, 17.9, 15, 0], ['metalFence', 3.6, 14.3, 15, 0], ['metalFence', 3.6, 12.4, 17, P2], ['metalFence', 3.6, 12.4, 20.6, P2],
      ['barrierLarge', 3.2, -13.5, -2, P2], ['barrierLarge', 3.2, -13.5, 2, P2], ['barrierLarge', 3.2, 13.5, -2, P2], ['barrierLarge', 3.2, 13.5, 2, P2],
      ['containerRed', 6.5, 19, -19.5, 0], ['containerGreen', 6.5, 19, -16.1, 0], ['container', 6.5, 19, -19.5, 0, {stack: 1}],
      ['pallet', 1.5, 13.5, -21.5, 0, {round: .6}], ['pallet', 1.5, 15.2, -21.5, 0, {round: .6}],
      ['cone', .7, -6, -18, 0, {round: .3}], ['cone', .7, 6, -18, 0, {round: .3}], ['cone', .7, -6, 18, 0, {round: .3}], ['cone', .7, 6, 18, 0, {round: .3}],
      ['dumpster', 2.5, -21, 19, 0], ['trashBags', 1.7, -18, 20.5, 0, {round: .7}],
    ],
  }[themeId] || [];
}

/* =========================================================
   ALIENS (CC0, Quaternius via poly.pizza): original sci-fi
   invaders recoloured with glowing markings.
   ========================================================= */
const ALIEN_RIGS = {
  xeno:   {key: 'al_alienA', h: 1.95, glowC: 0x3dfcff, bodyC: 0x141b2e, A: {run: 'Alien_Run', walk: 'Alien_Walk', atk: 'Alien_SwordSlash', death: 'Alien_Death', idle: 'Alien_Idle'}, glow: /Stripe|Eyes|Nails/},
  xgun:   {key: 'al_alienB', h: 1.85, glowC: 0xd06bff, bodyC: 0x1c1230, A: {run: 'Run', walk: 'Walk', atk: 'Weapon', death: 'Death', idle: 'Idle'}, glow: /Secondary|Eye_White|Tongue/, dark: /Eye_Black/},
  sentry: {key: 'al_flyer', metal: 1, w: 1.5, hover: 1.5, glowC: 0xff3d81, bodyC: 0x1a1d26, A: {run: 'Run', walk: 'Walk', atk: 'Shoot', death: 'Dead', idle: 'Idle'}, glow: /Material\.00[24]|Material$/},
};
for (const k of ['alienA', 'alienB', 'flyer']) ASSET_FILES['al_' + k] = 'assets/aliens/' + k + '.glb';
function rigAlien(type, elite) {
  const cfg = ALIEN_RIGS[type], g = cfg && ASSETS.gltf[cfg.key]; if (!g) return null;
  if (!g.fixed) { g.animations.forEach(c => { c.name = c.name.split('|').pop(); }); g.fixed = true; }
  const rig = makeRig(cfg.key); if (!rig) return null;
  if (!cfg.k) { // measure the posed copy (the raw file is in centimetres)
    rig.mixer.update(0); rig.root.updateMatrixWorld(true); rig.root.traverse(o => { if (o.isSkinnedMesh) o.skeleton.update(); });
    const b = new THREE.Box3().setFromObject(rig.root, true), s = b.getSize(new THREE.Vector3());
    cfg.k = cfg.w ? cfg.w / Math.max(s.x, s.z) : cfg.h / s.y; cfg.y0 = -b.min.y * cfg.k;
  }
  const d = ENEMIES[type], glowM = new THREE.MeshBasicMaterial({color: elite ? 0xffb020 : cfg.glowC}), mats = [];
  rig.root.traverse(m => {
    if (!m.isMesh) return;
    const nm = (m.material && m.material.name) || '';
    if (cfg.dark && cfg.dark.test(nm)) { m.material = new THREE.MeshBasicMaterial({color: 0x05040a}); return; }
    if (cfg.glow.test(nm)) { m.material = glowM; return; }
    const src = m.material, tm = new THREE.MeshToonMaterial({gradientMap: TOON_RAMP, map: src.map || null, color: (src.color ? src.color.clone() : new THREE.Color(1, 1, 1)).lerp(new THREE.Color(cfg.bodyC), .82), emissive: new THREE.Color(0xffffff), emissiveIntensity: 0});
    if (cfg.metal) { tm.color.setHex(0x3a4152); tm.vertexColors = false; tm.map = null; }
    if (src.skinning) tm.skinning = true;
    m.material = tm; mats.push(tm); m.castShadow = true;
  });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(rig.root);
  rig.root.scale.setScalar(cfg.k); rig.root.position.y = cfg.y0 + (cfg.hover || 0);
  // glow light under each alien sells the sci-fi look (cheap: a flat additive disc, no real light)
  const disc = new THREE.Mesh(new THREE.CircleGeometry(.7, 20), new THREE.MeshBasicMaterial({color: cfg.glowC, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false}));
  disc.rotation.x = -Math.PI / 2; disc.position.y = .05; root.add(disc);
  const P = {root, body, legs: [], arms: [], skin: mats[0] || new THREE.MeshToonMaterial(), mats, rig, alien: cfg, disc};
  if (elite) { const r = new THREE.Mesh(new THREE.TorusGeometry(.95, .05, 8, 32), glow(0xffb020)); r.rotation.x = Math.PI / 2; r.position.y = .08; root.add(r); P.ring = r; }
  rigPlay(rig, 'full', cfg.A.idle); rig.mixer.update(.01);
  return P;
}
function animAlien(e, P, dt, mv) {
  const r = P.rig, A = P.alien.A;
  P.skin.emissiveIntensity *= .5;
  for (let i = 1; i < P.mats.length; i++) { P.mats[i].emissive.copy(P.skin.emissive); P.mats[i].emissiveIntensity = P.skin.emissiveIntensity; }
  const fk = Math.max(0, e.flash) / .08; P.body.rotation.x = -fk * .2;
  const t = (G ? G.t : performance.now() / 1000) + e.x;
  if (P.alien.hover) { P.body.position.y = Math.sin(t * 3) * .18; P.body.rotation.z = Math.sin(t * 1.7) * .08; }
  P.disc.material.opacity = .25 + Math.sin(t * 5) * .1;
  if (e.stunT > 0 || e.frozen > 0) { r.mixer.update(dt * (e.frozen > 0 ? 0 : .2)); return; }
  if (e.wind > 0 || e.aimT > 0 || e.castT > 0) { if (e.castT > 0) e.castT -= dt; rigPlay(r, 'full', A.atk, {speed: 1.5}); }
  else if (mv > 2.5) rigPlay(r, 'full', A.run, {speed: Math.max(.8, mv / 5)});
  else if (mv > .3) rigPlay(r, 'full', A.walk, {speed: Math.max(.8, mv / 2.2)});
  else rigPlay(r, 'full', A.idle);
  r.mixer.update(dt);
}
