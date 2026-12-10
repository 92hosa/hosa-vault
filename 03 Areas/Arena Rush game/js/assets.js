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
  return Promise.all(keys.map(k => new Promise(res => loader.load(ASSET_FILES[k], g => { ASSETS.gltf[k] = g; done++; onProgress && onProgress(done / keys.length); res(); }, undefined, e => { console.warn('model failed', k, e); ASSETS.failed = true; done++; res(); }))))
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
const LOWER_BONES = /^(root|hips|upperleg|lowerleg|foot|toes|kneeik|control-|heelik|ik-)/i;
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
const HEAVY_ARMOR = {riot: 1, juggernaut: 1, titan: 1, starforged: 1, crystal: 1, hazmat: 1};
function rigHero(o) {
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
function animRig(f, m, dt, moving, mx, mz) {
  const r = m.rig;
  if (f.down) rigPlay(r, 'full', 'Death_A', {once: true});
  else if (f.jump) rigPlay(r, 'full', 'Jump_Idle');
  else if (f.rollT > 0) rigPlay(r, 'full', 'Dodge_Forward', {speed: 1.6});
  else {
    if (r.cur_full) { r.act_full && r.act_full.fadeOut(.15); r.act_full = null; r.cur_full = null; r.cur_upper = null; r.cur_lower = null; }
    if (f.throwT > 0) rigPlay(r, 'upper', 'Throw', {once: true, speed: 1.6});
    else if (f.castT > 0) rigPlay(r, 'upper', 'Spellcast_Shoot', {once: true, speed: 1.4});
    else rigPlay(r, 'upper', '2H_Ranged_Aiming');
    if (moving) {
      // compare where we run with where we aim
      const face = f.ang, run = Math.atan2(mz, mx); let d = run - face; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      const ad = Math.abs(d);
      if (ad < .8) rigPlay(r, 'lower', 'Running_A', {speed: 1.1});
      else if (ad > 2.3) rigPlay(r, 'lower', 'Walking_Backwards', {speed: 1.8});
      else rigPlay(r, 'lower', d > 0 ? 'Running_Strafe_Left' : 'Running_Strafe_Right', {speed: 1.1});
    } else rigPlay(r, 'lower', 'Idle');
  }
  r.mixer.update(dt);
}

/* =========================================================
   ENEMY RIGS: animated skeleton horde, tinted alien colours.
   ========================================================= */
const ENEMY_RIGS = {shield: {key: 'skWarrior', s: .95}, necro: {key: 'skMage', s: .9}, sniper: {key: 'skRogue', s: .76},walker: {key: 'skMinion', s: .78}, runner: {key: 'skRogue', s: .74}, spitter: {key: 'skMage', s: .8}, brute: {key: 'skWarrior', s: 1.25}, abom: {key: 'skWarrior', s: 2.3}};
function rigEnemy(type, elite) {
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
  const r = P.rig, t = e.type;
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
  rigPlay(P.rig, 'full', ['Death_C_Skeletons', 'Death_A'], {once: true, fade: .05});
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
