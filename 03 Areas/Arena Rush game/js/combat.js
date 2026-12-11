'use strict';
/* =========================================================
   COMBAT EXTRAS: abilities, grenade types, weapon swap,
   map features (jump pads, slow floors, acid, boost, shock),
   helpers (turret, drone, decoy, shield dome).
   ========================================================= */

/* ---------- loadout on a fighter ---------- */
function weaponDmgFor(st, wid) { const w = WEAPONS[wid], wl = S.weapons[wid] || 1; return w.dmg * (1 + .12 * (wl - 1)) * st.dmg * (1 + .05 * masteryRank(wid)) * starMul(wid); }
function setupLoadout(f) {
  const h = f.h;
  f.weps = [h.weapon]; if (h.secondary && h.secondary !== h.weapon && WEAPONS[h.secondary]) f.weps.push(h.secondary);
  f.wi = 0; f.swapCd = 0;
  f.nadeId = GRENADES[h.grenade] ? h.grenade : 'frag';
  f.nadeMax = f.st.nadeCharges || 1; f.nadeCharges = f.nadeMax; f.nadeCd = 0;
  f.abil = (h.abilities || []).slice(0, 2).map(id => id && ABILITIES[id] ? {id, cd: 1.5, max: ABILITIES[id].cd} : null);
  while (f.abil.length < 2) f.abil.push(null);
  f.rageT = 0; f.shieldT = 0; f.cheat = f.st.cheatDeath ? 1 : 0; f.jump = null; f.padCd = 0; f.zoneTick = 0; f.zoneSlow = 1;
}
function swapWeapon(f) {
  if (f.weps.length < 2 || f.swapCd > 0) return;
  f.wi = 1 - f.wi; f.wid = f.weps[f.wi]; f.w = WEAPONS[f.wid]; f.st.weaponDmg = weaponDmgFor(f.st, f.wid);
  setHeroGun(f.m, f.wid); f.cd = .25; f.swapCd = .5; f.spin = 0; if (f.beam) { ACTORS.remove(f.beam); f.beam = null; }
  if (!f.ai) { popText(f.x, f.z, f.w.name.toUpperCase(), '#ffffff', 15, 2.8); tone(700, .06, 'square', .03, 300); tone(1000, .05, 'square', .02, 0, .06); }
}
const cdMul = f => 1 - Math.min(.5, f.st.cdr || 0);

/* ---------- grenades ---------- */
function nadeMaxCd(f) { return GRENADES[f.nadeId].cd * cdMul(f); }
function throwNade(f, target) {
  if (f.nadeCharges <= 0) return;
  f.throwT = .45; if (!f.ai) questAdd('nades');
  f.nadeCharges--; if (f.nadeCd <= 0) f.nadeCd = nadeMaxCd(f);
  const gd = GRENADES[f.nadeId];
  let tx, tz; if (target) { tx = target.x; tz = target.z; } else { tx = f.x + Math.cos(f.ang) * 8; tz = f.z + Math.sin(f.ang) * 8; }
  const m = take('nade' + f.nadeId, () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), mat(gd.col))); const cap2 = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .12, 8), mat(0x4b5160)); cap2.position.y = .2; g.add(cap2); g.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 4), basicMat(0xffffff))); g.children[2].position.y = .28; return g; });
  const dmg = gd.dmg * (1 + f.st.nade) * (1 + (f.h.lv - 1) * .06) * (1 + (S.level - 1) * .02);
  G.nades.push({src: f, x0: f.x, z0: f.z, tx, tz, t: 0, dur: .6, m, dmg, gid: f.nadeId});
  tone(500, .1, 'triangle', .03, -200);
}
function nadeLand(n) {
  const gd = GRENADES[n.gid || 'frag'], f = n.src, x = n.tx, z = n.tz, R = gd.r;
  if (n.gid === 'cryo') {
    explode(x, z, R, n.dmg, f, {col: gd.col, weak: 1});
    for (const e of G.enemies) if (!e.dead && dst(e.x, e.z, x, z) < R + e.r) { e.slowT = gd.freeze; e.slowAmt = e.boss ? .5 : .85; e.frozen = gd.freeze; }
    burst(x, .5, z, C3(0xdff4ff), 40, 6, .8, .35, 3, 4);
  } else if (n.gid === 'shock') {
    explode(x, z, R, n.dmg, f, {col: gd.col, weak: 1});
    const hit = G.enemies.filter(e => !e.dead && dst(e.x, e.z, x, z) < R + e.r);
    hit.forEach(e => { e.stunT = e.boss ? gd.stun * .4 : gd.stun; zap(x, z, e.x, e.z, gd.col); });
  } else if (n.gid === 'cluster') {
    explode(x, z, R, n.dmg, f, {col: gd.col});
    for (let i = 0; i < gd.split; i++) { const a = i / gd.split * TAU + rnd(-.3, .3), d = rnd(2.5, 4.5), bx2 = x + Math.cos(a) * d, bz = z + Math.sin(a) * d; G.timers.push({t: .2 + i * .08, fn: () => explode(bx2, bz, 2.2, n.dmg * .7, f, {col: gd.col, weak: 1})}); }
  } else if (n.gid === 'toxic') {
    explode(x, z, 2, n.dmg, f, {col: gd.col, weak: 1});
    G.clouds.push({x, z, r: R, t: gd.cloud, dps: n.dmg * 1.6, src: f, tick: 0});
  } else if (n.gid === 'singular') {
    const core = take('voidcore', () => new THREE.Mesh(unitSphere, new THREE.MeshBasicMaterial({color: 0x0a0012})));
    core.position.set(x, 1, z); anim(core, gd.pull, (o, k) => o.scale.setScalar(.3 + Math.sin(k * Math.PI) * .9));
    ring(x, z, R * 1.4, .3, gd.col, gd.pull);
    G.pulls.push({x, z, r: R * 1.6, t: gd.pull});
    G.timers.push({t: gd.pull, fn: () => explode(x, z, R, n.dmg, f, {col: gd.col})});
  } else explode(x, z, R, n.dmg, f, {col: gd.col});
}
function updateCombatExtras(dt) {
  for (const c of G.clouds) {
    c.t -= dt; c.tick -= dt;
    if (Math.random() < .7) SMOKE.add(c.x + rnd(-c.r, c.r) * .7, rnd(.2, 1.2), c.z + rnd(-c.r, c.r) * .7, rnd(-.3, .3), rnd(.2, .6), rnd(-.3, .3), 1.2, 1.4, 2, COL.goo, .4, -.1, 1.4);
    if (c.tick <= 0) { c.tick = .35; for (const e of G.enemies) if (!e.dead && dst(e.x, e.z, c.x, c.z) < c.r + e.r) hitEnemy(e, c.dps * .35, c.src, undefined, undefined, {quiet: 1}); }
  }
  G.clouds = G.clouds.filter(c => c.t > 0);
  for (const p of G.pulls) {
    p.t -= dt;
    for (const e of G.enemies) { if (e.dead || e.spawnT > 0) continue; const d = dst(e.x, e.z, p.x, p.z); if (d < p.r && d > .4) { const k = e.boss ? 3 : 22; e.kx += (p.x - e.x) / d * k * dt; e.kz += (p.z - e.z) / d * k * dt; } }
    if (Math.random() < .9) { const a = Math.random() * TAU; PARTS.add(p.x + Math.cos(a) * p.r, 1, p.z + Math.sin(a) * p.r, -Math.cos(a) * p.r * 2, 0, -Math.sin(a) * p.r * 2, .4, .3, .05, COL.purple, 1, 0, 0); }
  }
  G.pulls = G.pulls.filter(p => p.t > 0);
  if (G.warpT > 0) G.warpT -= dt;
  updateHelpers(dt);
  updateZones(dt);
}

/* ---------- abilities ---------- */
function useAbility(f, slot) {
  const a = f.abil[slot]; if (!a || a.cd > 0 || f.down) return false;
  const id = a.id, st = f.st;
  a.cd = a.max * cdMul(f); f.castT = .5; if (!f.ai) questAdd('abilities');
  if (st.freeCast && Math.random() < st.freeCast) { a.cd = .5; if (!f.ai) popText(f.x, f.z, 'LUCKY!', '#3dfcff', 16, 3); }
  const pw = st.dmg;
  switch (id) {
    case 'medkit':
      for (const o of G.fighters) if (!o.down) { const heal = o.maxhp * .35; o.hp = Math.min(o.maxhp, o.hp + heal); burst(o.x, 1, o.z, COL.heal, 24, 3, .8, .35); ring(o.x, o.z, .4, 3, 0x4cd97b, .5); popText(o.x, o.z, '+' + Math.round(heal), '#4cd97b', 18); }
      tone(520, .15, 'sine', .05, 400); tone(780, .2, 'sine', .04, 400, .1); break;
    case 'turret': spawnHelper('turret', f, 12, pw); break;
    case 'drone': spawnHelper('drone', f, 15, pw); break;
    case 'decoy': spawnHelper('decoy', f, 6, pw); break;
    case 'shield': f.shieldT = 5; spawnHelper('dome', f, 5, pw); tone(300, .3, 'sine', .04, 500); break;
    case 'shockwave':
      ring(f.x, f.z, .5, 5.5, 0x8fb4ff, .4); flashSphere(f.x, 1, f.z, 3, 0x8fb4ff, .25); shake(6); SND.boom();
      for (const e of G.enemies) { if (e.dead || e.spawnT > 0) continue; const d = dst(e.x, e.z, f.x, f.z); if (d < 5.5 + e.r) { hitEnemy(e, 40 * pw, f, (e.x - f.x) / (d || 1), (e.z - f.z) / (d || 1), {kb: 4}); e.stunT = e.boss ? .4 : 1.3; } }
      for (const b of G.ebullets) if (dst(b.x, b.z, f.x, f.z) < 5.5) b.life = 0; break;
    case 'roll': {
      const l = Math.hypot(f.mx, f.mz); f.rdx = l > .1 ? f.mx / l : Math.cos(f.ang); f.rdz = l > .1 ? f.mz / l : Math.sin(f.ang);
      f.rollT = .32; burst(f.x, .2, f.z, COL.dust, 10, 3, .5, .4, 1, 2, SMOKE); tone(300, .12, 'sine', .03, -150); break;
    }
    case 'timewarp': G.warpT = 5; banner('TIME WARP', '#9ad9ff'); ring(f.x, f.z, 1, 30, 0x9ad9ff, .8); tone(200, .6, 'sine', .05, -150); break;
    case 'airstrike': {
      const ca = Math.cos(f.ang), sa = Math.sin(f.ang);
      for (let i = 0; i < 7; i++) { const x = f.x + ca * (3 + i * 2), z = f.z + sa * (3 + i * 2); telegraphCircle(x, z, 2.4, .6 + i * .12, 0xff6b5a, () => { const pl = take('pillar', () => new THREE.Mesh(unitCyl, basicMat(0xffffff))); pl.material.color.set(0xffa23a); pl.position.set(x, 15, z); anim(pl, .3, (o, k) => { o.scale.set(.8 * (1 - k), 30, .8 * (1 - k)); o.material.opacity = 1 - k; }); explode(x, z, 2.6, 70 * pw, f, {col: 0xff6b5a}); }); }
      tone(1200, .8, 'sine', .03, -900); break;
    }
    case 'berserk': f.rageT = 6; ring(f.x, f.z, .5, 4, 0xff3d3d, .5); if (!f.ai) banner('RAMPAGE!', '#ff3d3d'); SND.roar(); break;
  }
  return true;
}
function tickAbilities(f, dt) {
  for (const a of f.abil) if (a && a.cd > 0) a.cd -= dt;
  if (f.nadeCharges < f.nadeMax) { f.nadeCd -= dt; if (f.nadeCd <= 0) { f.nadeCharges++; f.nadeCd = f.nadeCharges < f.nadeMax ? nadeMaxCd(f) : 0; } }
  f.rageT -= dt; f.shieldT -= dt; f.swapCd -= dt; f.padCd -= dt;
  if (f.rageT > 0 && Math.random() < .4) PARTS.add(f.x + rnd(-.4, .4), rnd(.3, 2), f.z + rnd(-.4, .4), 0, 2, 0, .4, .3, .05, COL.red, 1, 0, 1);
}

/* ---------- helpers: turret, drone, decoy, dome ---------- */
function helperModel(kind, f) {
  const g = new THREE.Group();
  if (kind === 'turret') {
    g.add(M(cy(.55, .7, .3, 12), mat(0x3a3f4a), 0, .15, 0));
    for (let i = 0; i < 3; i++) g.add(M(bx(.12, .5, .12), mat(0x4b5160), Math.cos(i * 2.1) * .55, .2, Math.sin(i * 2.1) * .55));
    const head = new THREE.Group(); head.position.y = .7; g.add(head); g.userData.head = head;
    head.add(M(sp(.38, 14, 10), mat(0xffd23f), 0, 0, 0)); head.add(M(cy(.08, .08, .8, 10), mat(0x23262e), 0, .05, .45).rotateX(Math.PI / 2));
    head.add(M(sp(.1, 8, 6), mat(0xff3d3d, {em: 3}), 0, .18, .3));
  } else if (kind === 'drone') {
    const hull = M(sp(.35, 14, 10), mat(0x52d6ff), 0, 0, 0); hull.scale.set(1, .6, 1.2); g.add(hull);
    for (const s of [-1, 1]) { g.add(M(bx(.6, .06, .1), mat(0xcfd6e6), s * .5, .1, 0)); const r = M(cy(.28, .28, .02, 12), glow(0xffffff, .5), s * .8, .14, 0, false); g.add(r); }
    g.add(M(sp(.08, 8, 6), mat(0xff3d3d, {em: 3}), 0, 0, .4)); g.position.y = 2.3;
  } else if (kind === 'decoy') {
    const hm = heroModel(f.id); hm.root.traverse(o => { if (o.isMesh) { o.material = o.userData.isInk ? o.material : new THREE.MeshBasicMaterial({color: 0x9a6bff, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false}); } });
    g.add(hm.root); g.userData.hm = hm;
  } else if (kind === 'dome') {
    const d = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 14, 0, TAU, 0, Math.PI / 2), new THREE.MeshBasicMaterial({color: 0x3dfcff, transparent: true, opacity: .18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}));
    const r = M(tor(2.4, .05), glow(0x3dfcff), 0, .05, 0, false); r.rotation.x = Math.PI / 2; g.add(d, r); g.userData.d = d;
  }
  inkify(g, .02);
  return g;
}
function spawnHelper(kind, f, life, pw) {
  const m = helperModel(kind, f); ACTORS.add(m);
  const h = {kind, src: f, x: f.x + Math.cos(f.ang) * (kind === 'turret' ? 1.6 : 0), z: f.z + Math.sin(f.ang) * (kind === 'turret' ? 1.6 : 0), t: life, life, m, cd: 0, dmg: (kind === 'turret' ? 14 : 10) * pw * (1 + (f.h.lv - 1) * .04), ang: f.ang, orbit: Math.random() * TAU};
  if (kind === 'turret') { const s = solidAt(h.x, h.z); if (s) { h.x = f.x; h.z = f.z; } }
  m.position.set(h.x, kind === 'drone' ? 2.3 : 0, h.z);
  ring(h.x, h.z, .3, 1.8, kind === 'decoy' ? 0xc77dff : kind === 'dome' ? 0x3dfcff : 0xffd23f, .4);
  if (kind === 'decoy') G.decoy = h;
  G.helpers.push(h);
}
function updateHelpers(dt) {
  for (const h of G.helpers) {
    h.t -= dt;
    const fade = h.t < 1 ? Math.max(0, h.t) : 1;
    if (h.kind === 'turret' || h.kind === 'drone') {
      if (h.kind === 'drone') { const f = h.src; h.orbit += dt * 1.6; h.x += (f.x + Math.cos(h.orbit) * 2.2 - h.x) * dt * 5; h.z += (f.z + Math.sin(h.orbit) * 2.2 - h.z) * dt * 5; h.m.position.set(h.x, 2.3 + Math.sin(G.t * 4) * .15, h.z); }
      const e = nearestEnemy(h.x, h.z, h.kind === 'turret' ? 14 : 11);
      if (e) {
        const a = Math.atan2(e.z - h.z, e.x - h.x); h.ang = a;
        (h.m.userData.head || h.m).rotation.y = Math.PI / 2 - a;
        h.cd -= dt;
        if (h.cd <= 0) { h.cd = h.kind === 'turret' ? .16 : .3; spawnBullet(h.src, h.x + Math.cos(a) * .8, h.z + Math.sin(a) * .8, a + rnd(-.04, .04), 45, h.dmg, {life: .5, col: h.kind === 'turret' ? 0xffd23f : 0x52d6ff}); flashLight(h.x, h.z, 0xffd23f, 10, .05); if (Math.random() < .4) tone(1100, .03, 'square', .012); }
      }
    } else if (h.kind === 'decoy') {
      const hm = h.m.userData.hm; hm.root.position.set(h.x, 0, h.z); hm.root.rotation.y = G.t * 2; hm.body.position.y = Math.sin(G.t * 6) * .05;
      h.m.visible = h.t > 1 || (G.t * 12 | 0) % 2 === 0;
    } else if (h.kind === 'dome') {
      const f = h.src; h.x = f.x; h.z = f.z; h.m.position.set(h.x, 0, h.z); h.m.userData.d.material.opacity = (.12 + Math.sin(G.t * 8) * .04) * fade + .02;
      for (const b of G.ebullets) if (dst(b.x, b.z, h.x, h.z) < 2.5) { b.life = 0; burst(b.x, b.y, b.z, C3(0x3dfcff), 4, 3, .3, .2); }
    }
  }
  for (const h of G.helpers) if (h.t <= 0) { ACTORS.remove(h.m); if (G.decoy === h) G.decoy = null; ring(h.x, h.z, 1.5, .2, 0xffffff, .3); }
  G.helpers = G.helpers.filter(h => h.t > 0);
}

/* ---------- map features ---------- */
const inZone = (z, x, zz, r = 0) => z.r ? dst(x, zz, z.x, z.z) < z.r + r : Math.abs(x - z.x) < z.hw + r && Math.abs(zz - z.z) < z.hd + r;
function fighterZones(f, dt) {
  f.zoneSlow = 1;
  if (f.jump) return;
  f.zoneTick -= dt;
  for (const z of ARENA.zones) {
    if (!inZone(z, f.x, f.z, z.type === 'jump' ? 0 : -.1)) continue;
    if (z.type === 'jump' && f.padCd <= 0) {
      const to = z.to, a = Math.atan2(to.z - z.z, to.x - z.x);
      f.jump = {x0: f.x, z0: f.z, x1: to.x + Math.cos(a) * 1.9, z1: to.z + Math.sin(a) * 1.9, t: 0, dur: .85};
      f.padCd = 1.2; f.inv = Math.max(f.inv, .9); burst(f.x, .3, f.z, C3(0x3dfcff), 20, 5, .5, .3, 6, 4); tone(300, .3, 'sine', .05, 700);
      return;
    }
    if (z.type === 'slow') { f.zoneSlow = Math.min(f.zoneSlow, 1 - z.amt); if (Math.random() < .2) SMOKE.add(f.x, .1, f.z, 0, .3, 0, .5, .3, .5, COL.dust, .4, 0, 1); }
    if (z.type === 'boost') { f.x += z.dx * 9 * dt; f.z += z.dz * 9 * dt; if (Math.random() < .3) PARTS.add(f.x, .2, f.z, -z.dx * 3, .5, -z.dz * 3, .3, .3, .05, COL.gold, 1, 0, 0); }
    if ((z.type === 'acid' || (z.type === 'shock' && z.on)) && f.zoneTick <= 0) { f.zoneTick = .5; hurtFighter(f, (z.dps || 20) * .5); if (z.type === 'shock') zap(f.x, f.z, z.x, z.z, 0x3dfcff); }
  }
}
function updateJump(f, dt) {
  const j = f.jump; j.t += dt; const k = Math.min(1, j.t / j.dur);
  f.x = j.x0 + (j.x1 - j.x0) * k; f.z = j.z0 + (j.z1 - j.z0) * k; f.y = Math.sin(k * Math.PI) * 5;
  f.m.root.position.set(f.x, f.y, f.z); f.m.body.rotation.x = 0;
  if (k >= 1) { f.jump = null; f.y = 0; collide(f, f.r); ring(f.x, f.z, .3, 2.2, 0x3dfcff, .35); burst(f.x, .2, f.z, COL.dust, 14, 4, .5, .4, 1, 2, SMOKE); shake(3);
    for (const e of G.enemies) { const d = dst(e.x, e.z, f.x, f.z); if (!e.dead && d < 2.4 + e.r) hitEnemy(e, 25 * f.st.dmg, f, (e.x - f.x) / (d || 1), (e.z - f.z) / (d || 1), {kb: 3}); } }
}
function enemyZoneMul(e, dt) {
  if (e.fly) return 1;
  let m = 1;
  for (const z of ARENA.zones) {
    if (!inZone(z, e.x, e.z)) continue;
    if (z.type === 'slow') m = Math.min(m, 1 - z.amt);
    if (z.type === 'boost') { e.x += z.dx * 7 * dt; e.z += z.dz * 7 * dt; }
    if (z.type === 'acid' && Math.random() < dt * 3) hitEnemy(e, 8 * G.hpMul, null, undefined, undefined, {quiet: 1});
    if (z.type === 'shock' && z.on && !e.boss) e.stunT = Math.max(e.stunT || 0, .3);
  }
  return m;
}
function updateZones(dt) { for (const fn of ARENA.anim) fn(dt); }

/* ---------- AI partner using its gear ---------- */
function aiAbilities(f) {
  if (S.brain < 3) return;
  const near = G.enemies.filter(e => !e.dead && dst(e.x, e.z, f.x, f.z) < 8).length;
  f.abil.forEach((a, i) => {
    if (!a || a.cd > 0) return;
    const id = a.id; let go = false;
    if (id === 'medkit') go = G.fighters.some(o => !o.down && o.hp / o.maxhp < .45);
    else if (id === 'shield') go = G.ebullets.some(b => dst(b.x, b.z, f.x, f.z) < 4);
    else if (id === 'roll') go = S.brain >= 5 && G.ebullets.some(b => dst(b.x, b.z, f.x, f.z) < 2.2);
    else if (id === 'timewarp' || id === 'berserk') go = near >= 6 || !!G.boss;
    else go = near >= 3 || (G.boss && dst(G.boss.x, G.boss.z, f.x, f.z) < 12);
    if (go) useAbility(f, i);
  });
}
