'use strict';
/* =========================================================
   3D models: heroes, enemies, guns, arenas. All built from
   simple shapes in code, so no model files are needed.
   ========================================================= */
const TAU = Math.PI * 2;
const MATS = {}, GEOS = {};
function mat(col, o) {
  o = o || {};
  const key = String(col) + '|' + (o.em || 0) + '|' + (o.metal || 0) + '|' + (o.rough || .72) + '|' + (o.op || 1);
  if (!MATS[key]) {
    const m = new THREE.MeshStandardMaterial({color: new THREE.Color(col), roughness: o.rough || .72, metalness: o.metal || 0});
    if (o.em) { m.emissive = new THREE.Color(col); m.emissiveIntensity = o.em; }
    if (o.op && o.op < 1) { m.transparent = true; m.opacity = o.op; }
    MATS[key] = m;
  }
  return MATS[key];
}
function glow(col, op) {
  const key = 'glow' + col + '|' + (op || 1);
  if (!MATS[key]) MATS[key] = new THREE.MeshBasicMaterial({color: new THREE.Color(col), transparent: true, opacity: op || 1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false});
  return MATS[key];
}
const bx = (w, h, d) => GEOS['b' + w + h + d] || (GEOS['b' + w + h + d] = new THREE.BoxGeometry(w, h, d));
const sp = (r, a = 14, b = 10) => GEOS['s' + r + a] || (GEOS['s' + r + a] = new THREE.SphereGeometry(r, a, b));
const cy = (t, b, h, s = 10) => GEOS['c' + t + b + h + s] || (GEOS['c' + t + b + h + s] = new THREE.CylinderGeometry(t, b, h, s));
const cone = (r, h, s = 8) => GEOS['k' + r + h + s] || (GEOS['k' + r + h + s] = new THREE.ConeGeometry(r, h, s));
function M(geo, m, x = 0, y = 0, z = 0, shadow = true) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = false; return o;
}
// stick-like part pointing along its local +Z (for hair twists, spikes, legs)
const rodGeo = (r, len) => {
  const k = 'rod' + r + len;
  if (!GEOS[k]) { const g = new THREE.CylinderGeometry(r, r * .8, len, 6); g.rotateX(Math.PI / 2); g.translate(0, 0, len / 2); GEOS[k] = g; }
  return GEOS[k];
};
function rod(r, len, m, x, y, z, tx, ty, tz) { const o = M(rodGeo(r, len), m, x, y, z); o.lookAt(tx, ty, tz); return o; }

/* ---------------- heroes ---------------- */
function buildHair(head, style, hm) {
  const capGeo = GEOS.cap || (GEOS.cap = new THREE.SphereGeometry(.275, 18, 10, 0, TAU, 0, Math.PI * .52));
  const cap = M(capGeo, hm, 0, .02, -.015); head.add(cap);
  const onSphere = (th, ph, r) => new THREE.Vector3(Math.sin(th) * Math.sin(ph) * r, Math.cos(th) * r, Math.sin(th) * Math.cos(ph) * r);
  if (style === 'fade') cap.scale.set(1, .85, 1);
  if (style === 'buzz') cap.scale.set(.98, .8, .98);
  if (style === 'waves') { cap.material = mat(hm.color.getHex(), {rough: .25, metal: .2}); cap.scale.set(1, .85, 1); }
  if (style === 'twists') {
    for (let i = 0; i < 22; i++) {
      const th = .15 + (i % 3) * .35 + Math.random() * .1, ph = i * 2.4;
      const p = onSphere(th, ph, .27), t = onSphere(th, ph, 1.2);
      head.add(rod(.045, .17, hm, p.x, p.y + .02, p.z - .02, t.x, t.y, t.z));
    }
  }
  if (style === 'locs') {
    for (let i = 0; i < 16; i++) {
      const ph = Math.PI * .35 + i / 15 * Math.PI * 1.3, x = Math.sin(ph) * .26, z = Math.cos(ph) * .26;
      head.add(rod(.045, .5, hm, x, .12, z, x * 1.6, -.6, z * 1.6));
    }
    for (let i = 0; i < 8; i++) { const p = onSphere(.3 + (i % 2) * .3, i * .8, .27), t = onSphere(.3 + (i % 2) * .3, i * .8, 1.2); head.add(rod(.05, .1, hm, p.x, p.y, p.z, t.x, t.y, t.z)); }
  }
  if (style === 'afro') { const a = M(sp(.4, 16, 12), hm, 0, .12, -.05); a.scale.set(1, .9, 1); head.add(a); }
  if (style === 'puffs') { head.add(M(sp(.17), hm, -.21, .2, -.03)); head.add(M(sp(.17), hm, .21, .2, -.03)); }
  if (style === 'bun') head.add(M(sp(.14), hm, 0, .3, -.1));
  if (style === 'braids') {
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * .07;
      head.add(rod(.04, .65, hm, x, .05, -.22, x * 1.5, -.9, -.45));
      head.add(M(sp(.045, 6, 4), mat('#e2b13c', {metal: .6, rough: .3}), x * 1.3, -.52, -.38));
    }
  }
}
function buildBeard(head, style, hm) {
  if (style === 'none') return;
  const stub = mat(hm.color.getHex(), {op: .55});
  if (style === 'stubble') { const b = M(bx(.4, .16, .18), stub, 0, -.14, .13); head.add(b); return; }
  head.add(M(bx(.18, .035, .04), hm, 0, -.075, .255)); // moustache
  if (style === 'goatee') head.add(M(bx(.13, .13, .08), hm, 0, -.2, .21));
  if (style === 'full') { head.add(M(bx(.44, .22, .24), hm, 0, -.17, .11)); }
}
const GUN_DARK = 0x262a33, GUN_MID = 0x4b5160;
function buildGun(wid) {
  const w = WEAPONS[wid], g = new THREE.Group(), dark = mat(GUN_DARK, {metal: .6, rough: .4}), mid = mat(GUN_MID, {metal: .5, rough: .4}), gl = mat(w.col, {em: 1.6});
  let len = .7;
  const std = (l, thick = .13) => { g.add(M(bx(thick, .16, l), dark, 0, 0, l / 2 - .1)); g.add(M(bx(thick * .6, .05, l * .6), gl, 0, .09, l * .35)); g.add(M(bx(.08, .18, .1), mid, 0, -.14, .05)); };
  switch (wid) {
    case 'twins': std(.45); len = .45; break;
    case 'storm': std(.55); g.add(M(bx(.08, .24, .1), mid, 0, -.18, .25)); len = .55; break;
    case 'breaker': std(.75, .18); g.add(M(cy(.06, .06, .5), mid, -.04, .04, .5).rotateX(Math.PI / 2)); g.add(M(cy(.06, .06, .5), mid, .04, .04, .5).rotateX(Math.PI / 2)); len = .8; break;
    case 'ion': std(1.0, .12); g.add(M(bx(.2, .06, .7), gl, 0, 0, .55)); len = 1.05; break;
    case 'flak': std(.7, .22); g.add(M(cy(.12, .12, .3), mid, 0, 0, .75).rotateX(Math.PI / 2)); len = .9; break;
    case 'minigun': {
      g.add(M(bx(.26, .26, .45), dark, 0, 0, .1));
      const barrels = new THREE.Group(); barrels.position.z = .35; g.add(barrels); g.userData.spinner = barrels;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; barrels.add(M(cy(.03, .03, .7), mid, Math.cos(a) * .08, Math.sin(a) * .08, .35).rotateX(Math.PI / 2)); }
      g.add(M(cy(.13, .13, .05), gl, 0, 0, .66).rotateX(Math.PI / 2)); len = .75; break;
    }
    case 'inferno': std(.6, .16); g.add(M(cy(.13, .13, .4), mat(0xc0392b, {metal: .3}), 0, .18, -.05).rotateX(Math.PI / 2)); g.add(M(cy(.07, .1, .2), gl, 0, 0, .65).rotateX(Math.PI / 2)); len = .75; break;
    case 'nova': g.add(M(cy(.17, .17, 1.0, 12), dark, 0, .05, .3).rotateX(Math.PI / 2)); g.add(M(cy(.19, .19, .08, 12), gl, 0, .05, .8).rotateX(Math.PI / 2)); g.add(M(bx(.08, .2, .1), mid, 0, -.15, 0)); len = .85; break;
    case 'arc': std(.65); for (let i = 0; i < 3; i++) g.add(M(cy(.1, .1, .04, 12), gl, 0, 0, .3 + i * .14).rotateX(Math.PI / 2)); len = .75; break;
    case 'ripper': std(.6, .18); g.add(M(sp(.16), mat(0x1a0b2e, {em: .2}), 0, .05, .7)); g.add(M(new THREE.TorusGeometry(.2, .03, 6, 16), gl, 0, .05, .7)); len = .8; break;
    case 'frost': std(.7); for (let i = 0; i < 3; i++) g.add(M(new THREE.OctahedronGeometry(.07 + i * .02), gl, (i - 1) * .06, .16, .2 + i * .12)); len = .75; break;
    case 'tempest': std(.7, .2); for (let i = 0; i < 2; i++) g.add(M(new THREE.TorusGeometry(.14, .03, 6, 14), gl, 0, 0, .45 + i * .18)); len = .8; break;
    case 'hydra': for (let i = -1; i <= 1; i++) { g.add(M(cy(.09, .09, .9, 10), dark, i * .17, .05, .3).rotateX(Math.PI / 2)); g.add(M(cy(.1, .1, .06, 10), gl, i * .17, .05, .75).rotateX(Math.PI / 2)); } g.add(M(bx(.1, .2, .1), mid, 0, -.15, 0)); len = .8; break;
    case 'solar': std(.7, .16); g.add(M(new THREE.TorusGeometry(.17, .05, 8, 18), gl, 0, 0, .78)); g.add(M(sp(.08), gl, 0, 0, .78)); len = .8; break;
    default: std(.7); len = .7;
  }
  g.userData.muzzle = len;
  return g;
}
function buildHero(o) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const f = o.female;
  const skin = mat(o.skin, {rough: .55}), out = mat(o.outfit), out2 = mat(o.outfit2), dark = mat(0x15161c), hm = mat(o.hairCol, {rough: .9});
  const armC = o.armorCol !== undefined ? o.armorCol : 0x3b4252, arm = mat(armC, {metal: .35, rough: .45});
  const mkLeg = x => {
    const g = new THREE.Group(); g.position.set(x, .82, 0);
    g.add(M(bx(.25, .64, .27), out2, 0, -.32, 0)); g.add(M(bx(.29, .16, .41), dark, 0, -.74, .05)); g.add(M(bx(.27, .15, .07), arm, 0, -.38, .15));
    body.add(g); return g;
  };
  const legL = mkLeg(-.15), legR = mkLeg(.15);
  const tw = f ? .54 : .64;
  body.add(M(bx(f ? .56 : .52, .24, .32), out2, 0, .86, 0));
  body.add(M(bx(tw, .6, .36), out, 0, 1.26, 0));
  body.add(M(bx(tw + .06, .32, .42), arm, 0, 1.36, .01));
  body.add(M(bx(tw + .03, .08, .39), dark, 0, 1.0, 0));
  body.add(M(bx(.06, .06, .02), mat(o.outfit2, {em: .6}), .12, 1.4, .225));
  body.add(M(bx(.42, .46, .2), dark, 0, 1.3, -.27));
  body.add(M(bx(.3, .1, .06), mat(o.outfit2, {em: .8}), 0, 1.36, -.38));
  for (const s of [-1, 1]) { const p = M(sp(.15, 10, 8), arm, s * (tw / 2 + .06), 1.52, 0); p.scale.set(1.1, .7, 1.1); body.add(p); }
  body.add(M(cy(.1, .11, .14), skin, 0, 1.62, 0));
  const head = new THREE.Group(); head.position.set(0, 1.84, 0); body.add(head);
  const hd = M(sp(.26, 18, 14), skin); hd.scale.set(1, 1.08, 1.02); head.add(hd);
  const white = mat('#f4f4f4'), pupil = mat('#111');
  for (const s of [-1, 1]) {
    head.add(M(bx(.08, .055, .02), white, s * .09, .02, .245)); head.add(M(bx(.04, .045, .02), pupil, s * .09, .02, .255));
    head.add(M(bx(.1, .025, .03), hm, s * .09, .085, .24));
    head.add(M(sp(.06, 8, 6), skin, s * .265, 0, 0));
    if (f) head.add(M(sp(.03, 6, 4), mat('#e2b13c', {metal: .8, rough: .25}), s * .27, -.08, .02));
  }
  head.add(M(bx(.06, .08, .06), skin, 0, -.04, .27));
  head.add(M(bx(.12, .03, .02), mat(f ? '#5b2232' : '#3a201a'), 0, -.13, .25));
  buildHair(head, o.hair, hm); buildBeard(head, o.beard, hm);
  const mkArm = x => {
    const g = new THREE.Group(); g.position.set(x, 1.5, 0);
    g.add(M(bx(.17, .5, .17), out, 0, -.25, 0)); g.add(M(bx(.19, .2, .19), arm, 0, -.38, 0)); g.add(M(sp(.095, 8, 6), skin, 0, -.53, 0));
    body.add(g); return g;
  };
  const armL = mkArm(-(tw / 2 + .1)), armR = mkArm(tw / 2 + .1);
  const gun = new THREE.Group(); gun.position.set(.1, 1.28, .5); body.add(gun);
  const gun2 = new THREE.Group(); gun2.position.set(-.3, 1.28, .45); body.add(gun2);
  root.traverse(c => { if (c.isMesh) c.castShadow = true; });
  return {root, body, legL, legR, armL, armR, head, gun, gun2};
}
function heroModel(id, extra) {
  const h = S.heroes[id], a = h.armor ? ARMORS[h.armor].col : undefined;
  const m = buildHero({female: id === 'her', skin: h.skin, hair: h.hair, hairCol: h.hairCol, beard: h.beard, outfit: h.outfit, outfit2: h.outfit2, armorCol: a});
  setHeroGun(m, h.weapon);
  return m;
}
function setHeroGun(m, wid) {
  m.gun.clear(); m.gun2.clear();
  const g = buildGun(wid); m.gun.add(g); m.gunMesh = g;
  if (wid === 'twins') { const g2 = buildGun(wid); m.gun2.add(g2); m.gun2Mesh = g2; } else m.gun2Mesh = null;
  m.armL.rotation.set(-1.35, .45, 0); m.armR.rotation.set(-1.35, -.15, 0);
  if (wid === 'twins') m.armL.rotation.set(-1.4, .1, 0);
}

/* ---------------- enemies ---------------- */
const RAGS = [0x4a3b2e, 0x2f3e4f, 0x5a2e2e, 0x3d3d3d, 0x4f4a2a, 0x2e4a3a];
function enemyModel(type, elite) {
  const d = ENEMIES[type], root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skinMat = new THREE.MeshStandardMaterial({color: new THREE.Color(d.col), roughness: .8, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0});
  const eye = mat(0xd7ff3a, {em: 2.5}), dark = mat(0x16161c);
  const P = {root, body, skin: skinMat, legs: [], arms: []};
  const humanoid = (sc, rag, armsUp = 1) => {
    const rm = mat(rag);
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * .15 * sc, .8 * sc, 0);
      g.add(M(bx(.24 * sc, .64 * sc, .26 * sc), rm, 0, -.32 * sc, 0)); g.add(M(bx(.18 * sc, .14 * sc, .3 * sc), skinMat, 0, -.72 * sc, .04 * sc));
      body.add(g); P.legs.push(g);
    }
    body.add(M(bx(.62 * sc, .62 * sc, .36 * sc), rm, 0, 1.22 * sc, 0));
    body.add(M(bx(.3 * sc, .3 * sc, .37 * sc), skinMat, .12 * sc, 1.1 * sc, .01));
    const head = M(sp(.25 * sc, 12, 10), skinMat, 0, 1.75 * sc, .05 * sc); head.scale.set(1, 1.05, 1); body.add(head);
    for (const s of [-1, 1]) body.add(M(sp(.045 * sc, 6, 4), eye, s * .09 * sc, 1.78 * sc, .26 * sc));
    body.add(M(bx(.16 * sc, .05 * sc, .03 * sc), dark, 0, 1.64 * sc, .28 * sc));
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * .4 * sc, 1.48 * sc, 0);
      g.add(M(bx(.16 * sc, .62 * sc, .16 * sc), skinMat, 0, -.3 * sc, 0));
      g.rotation.x = -1.45 * armsUp; body.add(g); P.arms.push(g);
    }
    P.head = head;
  };
  switch (d.model) {
    case 'zombie': humanoid(1, RAGS[Math.random() * RAGS.length | 0]); if (d.lean) body.rotation.x = .35; break;
    case 'spitter': {
      humanoid(.95, RAGS[Math.random() * RAGS.length | 0], .4);
      const sac = M(sp(.36, 12, 10), mat(0x7dff5a, {em: .9, op: .9}), 0, 1.85, -.05); body.add(sac); P.sac = sac; break;
    }
    case 'brute': {
      humanoid(1.7, 0x2a2233);
      for (const a of P.arms) { a.scale.set(1.8, 1.15, 1.8); a.rotation.x = -.9; }
      for (let i = 0; i < 5; i++) body.add(rod(.07, .45, mat(0xd8d0c0), (i - 2) * .22, 2.5, -.35, (i - 2) * .4, 3.4, -1.2));
      break;
    }
    case 'crawler': {
      const c = M(sp(.45, 14, 10), skinMat, 0, .5, 0); c.scale.set(1, .55, 1.35); body.add(c);
      const shell = M(sp(.42, 14, 10), mat(0x2b1a5e, {metal: .4, rough: .35}), 0, .62, -.1); shell.scale.set(.9, .4, 1.1); body.add(shell);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(s * .3, .5, (i - 1) * .35); g.add(rod(.04, .6, skinMat, 0, 0, 0, s * 1, -.6, 0)); body.add(g); P.legs.push(g); }
        body.add(M(sp(.05, 6, 4), mat(0xff3df0, {em: 3}), s * .12, .6, .58));
        body.add(rod(.03, .3, dark, s * .1, .45, .55, s * .05, .4, 1.2));
      }
      break;
    }
    case 'bloater': {
      const b = M(sp(.8, 16, 12), skinMat, 0, 1.05, 0); body.add(b); P.belly = b;
      for (let i = 0; i < 9; i++) { const a = i * 2.3, y = .7 + (i % 3) * .3; body.add(M(sp(.12 + (i % 2) * .05, 8, 6), mat(0xf6ff6a, {em: 1.6}), Math.cos(a) * .72, y, Math.sin(a) * .72)); }
      for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * .3, .4, 0); g.add(M(bx(.2, .4, .2), skinMat, 0, -.2, 0)); body.add(g); P.legs.push(g); }
      body.add(M(sp(.22, 10, 8), skinMat, 0, 1.95, .2));
      for (const s of [-1, 1]) body.add(M(sp(.04, 6, 4), eye, s * .08, 2.0, .4));
      break;
    }
    case 'drone': {
      const disc = M(cy(.7, .55, .22, 16), mat(0x9aa6b8, {metal: .8, rough: .25}), 0, 0, 0); body.add(disc);
      body.add(M(sp(.32, 14, 10), mat(0x52d6ff, {em: 1.2, op: .85}), 0, .2, 0));
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; body.add(M(sp(.06, 6, 4), mat(i % 2 ? 0xff4f4f : 0x52d6ff, {em: 3}), Math.cos(a) * .66, -.02, Math.sin(a) * .66)); }
      body.add(M(sp(.07, 6, 4), mat(0x000000), 0, .25, .28));
      body.position.y = 1.7; break;
    }
    case 'abom': {
      humanoid(3.0, 0x3b2a2a, .7);
      for (let i = 0; i < 9; i++) body.add(rod(.12, .9, mat(0xd8d0c0), Math.cos(i) * .8, 4.4 + Math.sin(i * 3) * .5, -.7, Math.cos(i) * 2, 6, -2.5));
      for (let i = 0; i < 12; i++) { const a = i * 2.1; body.add(M(sp(.18 + (i % 3) * .08, 8, 6), mat(0xc9ff4a, {em: 1.5}), Math.cos(a) * .95, 2.6 + (i % 4) * .5, Math.sin(a) * .6)); }
      const extra = new THREE.Group(); extra.position.set(.9, 3.6, .3); extra.add(M(bx(.4, 1.6, .4), skinMat, 0, -.8, 0)); extra.rotation.set(-1.0, 0, -.6); body.add(extra); P.arms.push(extra);
      break;
    }
    case 'queen': {
      const c = M(sp(1.1, 16, 12), skinMat, 0, 1.2, .3); c.scale.set(1.1, .7, 1.4); body.add(c);
      const abd = M(sp(1.2, 16, 12), mat(0x9b6bff, {em: .7}), 0, 1.4, -1.6); abd.scale.set(1, .8, 1.3); body.add(abd); P.belly = abd;
      const headQ = M(sp(.7, 14, 10), mat(0x2b1a5e, {metal: .4, rough: .35}), 0, 1.6, 1.8); body.add(headQ);
      for (let i = 0; i < 7; i++) body.add(rod(.1, 1.4, mat(0x2b1a5e, {metal: .4}), (i - 3) * .25, 2.0, 1.7, (i - 3) * .8, 4.2, .6));
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(s * .9, 1.1, (i - 1) * .9 + .3); g.add(rod(.12, 2.2, skinMat, 0, 0, 0, s * 1, -.7, .2)); body.add(g); P.legs.push(g); }
        body.add(M(sp(.13, 8, 6), mat(0xff3df0, {em: 3}), s * .3, 1.75, 2.42));
      }
      break;
    }
    case 'overmind': {
      const brain = M(new THREE.IcosahedronGeometry(1.7, 2), skinMat, 0, 0, 0); body.add(brain); P.belly = brain;
      const eyeBall = M(sp(.6, 16, 12), mat(0xffffff, {em: .3}), 0, -.2, 1.45); body.add(eyeBall);
      body.add(M(sp(.3, 12, 8), mat(0x200010), 0, -.2, 1.95)); P.eye = eyeBall;
      for (let i = 0; i < 18; i++) { const a = i * 1.7; body.add(M(sp(.12, 6, 4), mat(0xff9ad1, {em: 2}), Math.cos(a) * 1.6, Math.sin(i) * .9, Math.sin(a) * 1.6)); }
      P.tents = [];
      for (let i = 0; i < 6; i++) {
        const t = new THREE.Group(), a = i / 6 * TAU; t.position.set(Math.cos(a) * 1.1, -1.2, Math.sin(a) * 1.1);
        let prev = t; for (let j = 0; j < 4; j++) { const seg = new THREE.Group(); seg.position.y = j ? -.6 : 0; seg.add(M(cy(.18 - j * .035, .15 - j * .035, .65, 6), skinMat, 0, -.3, 0)); prev.add(seg); prev = seg; }
        body.add(t); P.tents.push(t);
      }
      body.position.y = 3.2; break;
    }
  }
  if (elite) {
    const ring = M(new THREE.TorusGeometry(d.r * 1.25, .06, 6, 28), glow(0xffb020, .9), 0, .08, 0, false); ring.rotation.x = Math.PI / 2; root.add(ring); P.ring = ring;
    body.add(M(cone(.18, .35, 6), mat(0xffb020, {em: 1.5, metal: .6}), 0, d.model === 'crawler' ? 1 : 2.2, 0));
  }
  root.traverse(c => { if (c.isMesh && c.material !== MATS['never']) c.castShadow = true; });
  return P;
}

/* ---------------- arenas ---------------- */
const THEMES = {
  docks: {name: 'Docks', sky: 0x0d1626, fog: 0x0d1626, hemi: [0x9fc3ff, 0x2a2018], hemiI: 1.7, sun: 0xffe2c0, sunI: 3.0, floorA: '#3a3f47', floorB: '#33373e', line: '#d9b829', wall: 0x2b3240, strip: 0xffb020},
  neon: {name: 'Neon District', sky: 0x120821, fog: 0x160a28, hemi: [0xd08bff, 0x10202a], hemiI: 1.6, sun: 0xd0b8ff, sunI: 2.4, floorA: '#1b1726', floorB: '#17131f', line: '#ff4fd8', wall: 0x1d1830, strip: 0x3dfcff},
  hive: {name: 'The Hive', sky: 0x0b120a, fog: 0x0f170c, hemi: [0x9dff8a, 0x2a1030], hemiI: 1.5, sun: 0xd8ffc0, sunI: 2.3, floorA: '#2a1f2e', floorB: '#241a28', line: '#7dff5a', wall: 0x2a1d30, strip: 0x9dff5a},
  lab: {name: 'Black Lab', sky: 0x081014, fog: 0x0a1418, hemi: [0xc0f0ff, 0x101820], hemiI: 1.7, sun: 0xffffff, sunI: 2.8, floorA: '#2c3438', floorB: '#283034', line: '#3dfcff', wall: 0x222a30, strip: 0xff4f4f},
};
function floorTexture(t) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = t.floorA; x.fillRect(0, 0, 256, 256);
  x.fillStyle = t.floorB; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128);
  for (let i = 0; i < 400; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * .035 + ')'; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  for (let i = 0; i < 200; i++) { x.fillStyle = 'rgba(0,0,0,' + Math.random() * .08 + ')'; x.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); }
  x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256); x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 256); x.moveTo(0, 128); x.lineTo(256, 128); x.stroke();
  x.strokeStyle = t.line; x.globalAlpha = .25; x.lineWidth = 2; x.strokeRect(10, 10, 236, 236); x.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}
/* Builds an arena. Returns {group, obstacles, barrels, half} */
function buildArena(themeId, seed) {
  const t = THEMES[themeId], g = new THREE.Group(), half = 26, obs = [], barrels = [];
  let s = seed || 1; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tex = floorTexture(t); tex.repeat.set(13, 13);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(half * 2 + 30, half * 2 + 30), new THREE.MeshStandardMaterial({map: tex, roughness: .85, metalness: .1}));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  // walls
  const wm = mat(t.wall, {metal: .3, rough: .6}), sm = mat(t.strip, {em: 2});
  for (const [x, z, w, d] of [[0, -half - .5, half * 2 + 2, 1], [0, half + .5, half * 2 + 2, 1], [-half - .5, 0, 1, half * 2 + 2], [half + .5, 0, 1, half * 2 + 2]]) {
    const wall = M(bx(w, 2.2, d), wm, x, 1.1, z); wall.receiveShadow = true; g.add(wall);
    g.add(M(bx(w + .02, .12, d + .02), sm, x, 1.6, z, false));
    g.add(M(bx(w + .1, .1, d + .1), mat(0x6a7894, {metal: .5, rough: .4}), x, 2.25, z, false));
    g.add(M(bx(d > w ? .3 : w, .04, d > w ? d : .3), sm, x, 2.31, z, false));
  }
  const free = (x, z, r) => Math.hypot(x, z) > 7 && obs.every(o => Math.hypot(o.x - x, o.z - z) > (o.r || Math.max(o.hw, o.hd)) + r + 2.5) && Math.abs(x) < half - r - 2 && Math.abs(z) < half - r - 2;
  const place = (r, fn, tries = 60) => { for (let i = 0; i < tries; i++) { const x = (rand() * 2 - 1) * (half - 4), z = (rand() * 2 - 1) * (half - 4); if (free(x, z, r)) { fn(x, z); return true; } } return false; };
  if (themeId === 'docks') {
    const cols = [0xb8432f, 0x2f6cb8, 0x2f8a4f, 0xd08a2a, 0x6a6f7a];
    for (let i = 0; i < 6; i++) place(3.2, (x, z) => {
      const rot = rand() < .5, c = new THREE.Group(); c.position.set(x, 0, z); if (rot) c.rotation.y = Math.PI / 2;
      const cm = mat(cols[i % cols.length], {metal: .4, rough: .55}); c.add(M(bx(6, 2.6, 2.4), cm, 0, 1.3, 0));
      for (let k = -2.7; k <= 2.7; k += .45) c.add(M(bx(.08, 2.4, 2.5), cm, k, 1.3, 0));
      c.children.forEach(m => m.receiveShadow = true); g.add(c);
      obs.push(rot ? {x, z, hw: 1.25, hd: 3.05} : {x, z, hw: 3.05, hd: 1.25});
    });
    for (let i = 0; i < 7; i++) place(.8, (x, z) => { const c = M(bx(1.4, 1.4, 1.4), mat(0x8a6a3a), x, .7, z); c.rotation.y = rand(); g.add(c); obs.push({x, z, r: .9}); });
    for (let i = 0; i < 4; i++) place(.4, (x, z) => { g.add(M(cy(.12, .15, 4), mat(0x333), x, 2, z)); g.add(M(sp(.3), mat(0xffd27a, {em: 3}), x, 4.1, z, false)); obs.push({x, z, r: .35}); });
  } else if (themeId === 'neon') {
    const nc = [0xff4fd8, 0x3dfcff, 0xffe14d, 0x8a5cff];
    for (let i = 0; i < 6; i++) place(1, (x, z) => { g.add(M(cy(.8, .9, 4.5, 12), mat(0x1d1830, {metal: .5}), x, 2.25, z)); for (let k = 0; k < 3; k++) g.add(M(cy(.82, .82, .12, 12), mat(nc[i % 4], {em: 2.5}), x, 1 + k * 1.3, z, false)); obs.push({x, z, r: .95}); });
    for (let i = 0; i < 4; i++) place(2.4, (x, z) => {
      const car = new THREE.Group(); car.position.set(x, 0, z); const rot = rand() < .5; if (rot) car.rotation.y = Math.PI / 2;
      const col = [0x8a1f2f, 0x1f3a8a, 0x2a2a2a, 0xcfcfcf][i % 4]; car.add(M(bx(4, .8, 1.9), mat(col, {metal: .6, rough: .3}), 0, .6, 0)); car.add(M(bx(2.2, .7, 1.7), mat(0x111822, {metal: .8, rough: .15}), -.2, 1.3, 0));
      for (const sx of [-1.4, 1.4]) for (const sz of [-.95, .95]) car.add(M(cy(.35, .35, .25, 10), mat(0x111), sx, .35, sz).rotateX(Math.PI / 2));
      car.add(M(bx(.05, .2, 1.5), mat(0xfff2c0, {em: 3}), 2.01, .7, 0, false)); car.add(M(bx(.05, .15, 1.5), mat(0xff2020, {em: 3}), -2.01, .7, 0, false));
      g.add(car); obs.push(rot ? {x, z, hw: 1, hd: 2.05} : {x, z, hw: 2.05, hd: 1});
    });
    for (let i = 0; i < 4; i++) place(.7, (x, z) => { g.add(M(bx(1.1, 2, .8), mat(0x2a2a3a), x, 1, z)); g.add(M(bx(.9, 1.2, .05), mat(nc[(i + 1) % 4], {em: 1.8}), x, 1.2, z + .42, false)); obs.push({x, z, hw: .6, hd: .45}); });
  } else if (themeId === 'hive') {
    for (let i = 0; i < 7; i++) place(1.2, (x, z) => { const h = 2 + rand() * 3; g.add(M(cone(1.1, h, 7), mat(0x3a2440, {rough: .9}), x, h / 2, z)); obs.push({x, z, r: 1.05}); });
    for (let i = 0; i < 6; i++) place(.9, (x, z) => { for (let k = 0; k < 4; k++) { const e = M(sp(.35, 10, 8), mat(0x9dff5a, {em: .8, op: .85}), x + Math.cos(k * 1.7) * .4, .35, z + Math.sin(k * 1.7) * .4); e.scale.y = 1.3; g.add(e); } obs.push({x, z, r: .85}); });
    for (let i = 0; i < 5; i++) { const x = (rand() * 2 - 1) * (half - 3), z = (rand() * 2 - 1) * (half - 3); const p = M(new THREE.CircleGeometry(1.2 + rand(), 18), mat(0x6aff3a, {em: .8, op: .6}), x, .02, z, false); p.rotation.x = -Math.PI / 2; g.add(p); }
  } else {
    for (let i = 0; i < 8; i++) place(.9, (x, z) => { g.add(M(bx(1.6, 1.1, 1.6), mat(0x3a444c, {metal: .6, rough: .35}), x, .55, z)); g.add(M(bx(1.62, .08, 1.62), mat(0x3dfcff, {em: 2}), x, 1.1, z, false)); obs.push({x, z, hw: .8, hd: .8}); });
    for (let i = 0; i < 4; i++) place(1, (x, z) => { g.add(M(cy(.7, .7, 3.4, 12), mat(0x9ad9ff, {op: .35, rough: .1}), x, 1.7, z)); g.add(M(sp(.4), mat(0x7dff5a, {em: 1.2}), x, 1.6, z, false)); obs.push({x, z, r: .75}); });
  }
  for (let i = 0; i < 5; i++) place(.6, (x, z) => {
    const b = new THREE.Group(); b.position.set(x, 0, z);
    b.add(M(cy(.45, .45, 1.1, 12), mat(0xc0392b, {metal: .4, rough: .45}), 0, .55, 0)); b.add(M(cy(.46, .46, .14, 12), mat(0xffd23f, {em: .4}), 0, .7, 0));
    g.add(b); const bo = {x, z, r: .5, barrel: true, hp: 25, mesh: b}; obs.push(bo); barrels.push(bo);
  });
  g.traverse(c => { if (c.isMesh && c !== floor) c.receiveShadow = true; });
  return {group: g, obstacles: obs, barrels, half, theme: t};
}
