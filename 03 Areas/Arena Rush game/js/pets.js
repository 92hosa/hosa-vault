'use strict';
/* =========================================================
   PETS: a small companion that floats beside you in battle.
   One pet at a time. Unlock with shards, upgrade to level 5.
   ========================================================= */
const PETS = {
  sparky: {name: 'Sparky', role: 'Zap Drone', col: 0x3dfcff, lvl: 3, cost: 0, desc: L => `Zaps the nearest enemy every ${(1.3 - L * .08).toFixed(2)}s for ${petZapDmg(L)} damage.`},
  medi:   {name: 'Medi', role: 'Heal Sprite', col: 0x4cd97b, lvl: 6, cost: 60, desc: L => `Heals you and your partner ${(.6 + L * .35).toFixed(1)}% health every second.`},
  goldie: {name: 'Goldie', role: 'Coin Moth', col: 0xffd23f, lvl: 9, cost: 80, desc: L => `+${10 + L * 6}% coins from every battle and a much bigger pickup range.`},
  frosty: {name: 'Frosty', role: 'Frost Wisp', col: 0x9ad9ff, lvl: 14, cost: 120, desc: L => `Every 3s, slows all enemies near you by ${30 + L * 6}% and chills them for ${Math.round(8 * L * (1 + S.level * .04))} damage.`},
  blaze:  {name: 'Blaze', role: 'Ember Imp', col: 0xff6b3d, lvl: 20, cost: 180, desc: L => `Throws a fireball every ${(3 - L * .25).toFixed(1)}s that explodes for ${petZapDmg(L) * 3} damage.`},
};
const PET_MAX = 5;
function petZapDmg(L) { return Math.round(14 * (1 + .45 * (L - 1)) * (1 + S.level * .04)); }
function petsSave() { return S.pets || (S.pets = {owned: {}, active: null}); }
function petLevel(id) { return petsSave().owned[id] || 0; }
function petUpCost(id) { return 25 * petLevel(id) + 15; }
function petBlock(id) { const p = PETS[id]; if (S.level < p.lvl) return 'Reach level ' + p.lvl; if (!petLevel(id) && S.shards < p.cost) return 'Need ' + p.cost + ' shards'; return ''; }
function unlockPet(id) { if (petBlock(id) || petLevel(id)) return false; S.shards -= PETS[id].cost; const P = petsSave(); P.owned[id] = 1; if (!P.active) P.active = id; save(); return true; }
function upgradePet(id) { const L = petLevel(id); if (!L || L >= PET_MAX || S.shards < petUpCost(id)) return false; S.shards -= petUpCost(id); petsSave().owned[id] = L + 1; save(); return true; }
function petCoinBonus() { const P = petsSave(); return P.active === 'goldie' ? (10 + petLevel('goldie') * 6) / 100 : 0; }

/* ---- models: small glowing creatures built from shapes ---- */
function petModel(id) {
  const p = PETS[id], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const gl = mat(p.col, {em: 1.3}), dark = mat(0x1b1f2a), shell = mat(new THREE.Color(p.col).lerp(new THREE.Color(0x1b1f2a), .75).getHex());
  const eye = (x, y, z, s = .06) => { body.add(P(sp(s, 10, 8), mat(0xffffff, {em: 1}), [x, y, z])); body.add(P(sp(s * .55, 8, 6), dark, [x, y, z + s * .6])); };
  const wings = [];
  if (id === 'sparky') {
    body.add(P(sp(.28, 20, 14), shell, [0, 0, 0])); body.add(P(tor(.36, .035), gl, [0, 0, 0], null, [Math.PI / 2, 0, 0]));
    body.add(P(sp(.12, 12, 10), gl, [0, 0, .22])); body.add(P(cy(.015, .015, .25, 6), dark, [0, .3, 0])); body.add(P(sp(.05, 8, 6), gl, [0, .44, 0]));
  } else if (id === 'medi') {
    body.add(P(sp(.24, 20, 14), mat(0x2a8a4a, {em: .5}), [0, 0, 0])); eye(-.08, .04, .2); eye(.08, .04, .2);
    for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * .18, .05, -.05); w.add(P(sp(.2, 12, 8), mat(0xc8ffd8, {op: .55, em: .6}), [s * .16, .08, 0], [1, .45, .2])); body.add(w); wings.push(w); }
    body.add(P(cone(.05, .16, 6), mat(0x2a8a4a), [0, .28, 0]));
  } else if (id === 'goldie') {
    body.add(P(cap(.12, .3, 12), mat(0xb8860b, {em: .2}), [0, 0, 0], null, [Math.PI / 2, 0, 0])); eye(-.06, .06, .2, .05); eye(.06, .06, .2, .05);
    for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * .1, .05, 0); w.add(P(sp(.26, 14, 10), mat(0xffb020, {em: .9, op: .85}), [s * .24, 0, 0], [1, .12, .75])); body.add(w); wings.push(w);
      body.add(P(cy(.008, .008, .25, 4), dark, [s * .05, .22, .15], null, [.6, 0, s * .3])); }
  } else if (id === 'frosty') {
    for (let i = 0; i < 5; i++) { const o = P(new THREE.OctahedronGeometry(.13 + (i === 0 ? .1 : 0), 0), mat(0xbff4ff, {em: 1.2, flat: 1}), i ? [Math.cos(i * 1.6) * .25, Math.sin(i * 2.1) * .15, Math.sin(i * 1.6) * .25] : [0, 0, 0], [1, 1.6, 1]); body.add(o); }
    eye(-.07, .05, .2, .045); eye(.07, .05, .2, .045);
  } else {
    body.add(P(sp(.24, 18, 12), mat(0xb8321e), [0, 0, 0])); eye(-.08, .05, .19); eye(.08, .05, .19);
    for (const s of [-1, 1]) body.add(P(cone(.05, .18, 6), dark, [s * .14, .24, 0], null, [0, 0, -s * .5]));
    const fl = P(cone(.16, .4, 8), mat(0xffa23a, {em: 1.2, op: .8}), [0, .3, -.05]); body.add(fl); g.userData.flame = fl;
  }
  const light = new THREE.PointLight(p.col, 2.5, 4, 2); light.position.y = 0; body.add(light);
  g.userData.body = body; g.userData.wings = wings; g.scale.setScalar(1.15);
  return g;
}

/* ---- battle behaviour ---- */
function updatePet(dt) {
  const P = petsSave(), id = P.active; if (!id || !petLevel(id) || !G || !G.fighters) return;
  const owner = G.fighters[0]; if (!owner) return;
  if (!G.pet) { const m = petModel(id); ACTORS.add(m); G.pet = {id, m, x: owner.x - 1, z: owner.z - 1, cd: 1, t: 0}; if (id === 'goldie') owner.st.magnet = (owner.st.magnet || 0) + 1.5; }
  const pt = G.pet, L = petLevel(id); pt.t += dt; pt.cd -= dt;
  // follow behind the owner's shoulder
  const tx = owner.x - Math.cos(owner.ang) * 1.3 + Math.sin(owner.ang) * .9, tz = owner.z - Math.sin(owner.ang) * 1.3 - Math.cos(owner.ang) * .9;
  pt.x += (tx - pt.x) * Math.min(1, dt * 4); pt.z += (tz - pt.z) * Math.min(1, dt * 4);
  const m = pt.m, b = m.userData.body; m.position.set(pt.x, 2.2 + Math.sin(pt.t * 3) * .18, pt.z);
  m.rotation.y = Math.PI / 2 - owner.ang; b.rotation.z = Math.sin(pt.t * 2) * .12;
  m.userData.wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * Math.sin(pt.t * 18) * .6);
  if (m.userData.flame) m.userData.flame.scale.set(1, 1 + Math.sin(pt.t * 20) * .2, 1);
  if (owner.down) return;
  const near = (r) => { let best = null, bd = r; for (const e of G.enemies) { if (e.dead || e.spawnT > 0) continue; const d = dst(e.x, e.z, pt.x, pt.z); if (d < bd) { bd = d; best = e; } } return best; };
  if (id === 'sparky' && pt.cd <= 0) {
    const e = near(9); if (e) { pt.cd = 1.3 - L * .08; zap(pt.x, pt.z, e.x, e.z, 0x3dfcff); hitEnemy(e, petZapDmg(L), owner, 0, 0, {quiet: 1}); burst(e.x, 1, e.z, C3(0x3dfcff), 5, 3, .3, .2); } else pt.cd = .2;
  }
  if (id === 'medi') { for (const f of G.fighters) if (!f.down && f.hp < f.maxhp) f.hp = Math.min(f.maxhp, f.hp + f.maxhp * (.006 + L * .0035) * dt);
    if (pt.cd <= 0) { pt.cd = 1.5; burst(pt.x, 2, pt.z, C3(0x4cd97b), 3, 1, .5, .2, 1, -1); } }
  if (id === 'frosty' && pt.cd <= 0) {
    pt.cd = 3; ring(owner.x, owner.z, .5, 5, 0x9ad9ff, .5);
    for (const e of G.enemies) if (!e.dead && dst(e.x, e.z, owner.x, owner.z) < 5) { e.slowT = 2; e.slowAmt = Math.max(e.slowAmt || 0, (30 + L * 6) / 100); hitEnemy(e, 8 * L * (1 + S.level * .04), owner, 0, 0, {quiet: 1}); }
  }
  if (id === 'blaze' && pt.cd <= 0) {
    const e = near(11); if (e) { pt.cd = 3 - L * .25; const ex = e.x, ez = e.z, sx = pt.x, sz = pt.z;
      const fb = M(sp(.2, 10, 8), mat(0xffa23a, {em: 3}), sx, 2.2, sz, false); FXG.add(fb);
      (pt.shots || (pt.shots = [])).push({fb, sx, sz, ex, ez, k: 0, dmg: petZapDmg(L) * 3}); } else pt.cd = .3;
  }
  if (pt.shots) { for (const s of pt.shots) { s.k += dt * 1.8; const k = Math.min(1, s.k); s.fb.position.set(s.sx + (s.ex - s.sx) * k, 2.2 - 2 * k + Math.sin(k * Math.PI) * 1.5, s.sz + (s.ez - s.sz) * k);
      if (Math.random() < .5) burst(s.fb.position.x, s.fb.position.y, s.fb.position.z, C3(0xffa23a), 1, .5, .3, .2, 0, 0);
      if (s.k >= 1) { FXG.remove(s.fb); explode(s.ex, s.ez, 2.6, s.dmg, owner, {col: 0xff6b3d, weak: 1}); } }
    pt.shots = pt.shots.filter(s => s.k < 1); }
}
