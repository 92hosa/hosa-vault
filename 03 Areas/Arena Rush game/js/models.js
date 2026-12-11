'use strict';
/* =========================================================
   3D MODELS (v3): cel-shaded cartoon style with ink outlines.
   Everything is built from shapes in code: no model files.
   ========================================================= */
const TAU = Math.PI * 2;
const MATS = {}, GEOS = {};

/* ---------- toon shading + outline ---------- */
const TOON_RAMP = (() => {
  const d = new Uint8Array([70, 150, 215, 255]);
  const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
function mat(col, o) {
  o = o || {};
  const key = String(col) + '|' + (o.em || 0) + '|' + (o.op || 1) + '|' + (o.flat ? 1 : 0) + '|' + (o.metal ? 1 : 0);
  if (!MATS[key]) {
    const m = new THREE.MeshToonMaterial({color: new THREE.Color(col), gradientMap: TOON_RAMP});
    if (o.em) { m.emissive = new THREE.Color(col); m.emissiveIntensity = o.em; }
    if (o.op && o.op < 1) { m.transparent = true; m.opacity = o.op; m.depthWrite = false; }
    if (o.flat) m.flatShading = true;
    MATS[key] = m;
  }
  return MATS[key];
}
function glow(col, op) {
  const key = 'glow' + col + '|' + (op || 1);
  if (!MATS[key]) MATS[key] = new THREE.MeshBasicMaterial({color: new THREE.Color(col), transparent: true, opacity: op || 1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false});
  return MATS[key];
}
const OUTLINE_MAT = new THREE.ShaderMaterial({
  uniforms: {t: {value: .022}, c: {value: new THREE.Color(0x07080d)}},
  vertexShader: 'uniform float t; void main(){ vec3 p = position + normal * t; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
  fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }',
  side: THREE.BackSide,
});
const OUTLINE_THICK = {};
function outlineMat(t) { if (!OUTLINE_THICK[t]) { const m = OUTLINE_MAT.clone(); m.uniforms.t.value = t; OUTLINE_THICK[t] = m; } return OUTLINE_THICK[t]; }
/* Adds a black ink outline to every solid mesh in a group. */
function inkify(group, t = .022) {
  const list = [];
  group.traverse(o => { if (o.isMesh && !o.userData.noInk && !o.userData.isInk && !(o.material.transparent) && !o.material.isMeshBasicMaterial) list.push(o); });
  for (const o of list) { const s = Math.max(Math.abs(o.scale.x), Math.abs(o.scale.y), Math.abs(o.scale.z)) || 1; const ol = new THREE.Mesh(o.geometry, outlineMat(+(t / s).toFixed(4))); ol.userData.isInk = true; ol.castShadow = false; o.add(ol); }
  return group;
}

/* ---------- geometry helpers ---------- */
const bx = (w, h, d) => GEOS['b' + w + '|' + h + '|' + d] || (GEOS['b' + w + '|' + h + '|' + d] = new THREE.BoxGeometry(w, h, d));
const sp = (r, a = 18, b = 12) => GEOS['s' + r + '|' + a + '|' + b] || (GEOS['s' + r + '|' + a + '|' + b] = new THREE.SphereGeometry(r, a, b));
const cy = (t, b, h, s = 14) => GEOS['c' + t + '|' + b + '|' + h + '|' + s] || (GEOS['c' + t + '|' + b + '|' + h + '|' + s] = new THREE.CylinderGeometry(t, b, h, s));
const cone = (r, h, s = 10) => GEOS['k' + r + '|' + h + '|' + s] || (GEOS['k' + r + '|' + h + '|' + s] = new THREE.ConeGeometry(r, h, s));
const cap = (r, l, s = 12) => GEOS['p' + r + '|' + l + '|' + s] || (GEOS['p' + r + '|' + l + '|' + s] = new THREE.CapsuleGeometry(r, l, 6, s));
const tor = (r, t, a = TAU) => GEOS['t' + r + '|' + t + '|' + a] || (GEOS['t' + r + '|' + t + '|' + a] = new THREE.TorusGeometry(r, t, 8, 24, a));
const ico = (r, d) => GEOS['i' + r + '|' + d] || (GEOS['i' + r + '|' + d] = new THREE.IcosahedronGeometry(r, d));
function M(geo, m, x = 0, y = 0, z = 0, shadow = true) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow; return o; }
function P(geo, m, pos, scl, rot) { const o = new THREE.Mesh(geo, m); if (pos) o.position.set(pos[0], pos[1], pos[2]); if (scl) o.scale.set(scl[0], scl[1], scl[2]); if (rot) o.rotation.set(rot[0], rot[1], rot[2]); o.castShadow = true; return o; }
// a capsule from point a to point b
function limb(r, a, b, m) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), len = va.distanceTo(vb);
  const o = new THREE.Mesh(cap(r, Math.max(.001, len), 10), m); o.position.copy(va).add(vb).multiplyScalar(.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()); o.castShadow = true; return o;
}
const rodGeo = (r, len) => { const k = 'rod' + r + '|' + len; if (!GEOS[k]) { const g = new THREE.CapsuleGeometry(r, len, 4, 8); g.rotateX(Math.PI / 2); g.translate(0, 0, len / 2); GEOS[k] = g; } return GEOS[k]; };
function rod(r, len, m, x, y, z, tx, ty, tz) { const o = M(rodGeo(r, len), m, x, y, z); o.lookAt(tx, ty, tz); return o; }
function canvasTex(w, h, fn, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; }
function texMat(tex, o = {}) { const m = new THREE.MeshToonMaterial({map: tex, gradientMap: TOON_RAMP, color: o.col !== undefined ? new THREE.Color(o.col) : new THREE.Color(0xffffff)}); if (o.em) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = o.emMap || tex; m.emissiveIntensity = o.em; } return m; }

/* ---------------- heroes ---------------- */
function goldenDirs(n, maxTheta) { const out = []; for (let i = 0; i < n; i++) { const t = (i + .5) / n, th = Math.acos(1 - t * (1 - Math.cos(maxTheta))), ph = i * 2.39996; out.push(new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph))); } return out; }
function buildHair(head, style, hm, hairHex) {
  const capGeo = GEOS.hcap || (GEOS.hcap = new THREE.SphereGeometry(.292, 28, 16, 0, TAU, 0, Math.PI * .56));
  const capM = P(capGeo, hm, [0, .03, -.02], [1, 1, 1]); head.add(capM);
  const bump = (r, d) => { const g = ico(r, d); return g; };
  if (style === 'fade') { capM.scale.set(1, .8, 1); head.add(P(capGeo, mat(hairHex, {op: .45}), [0, .0, -.02], [1.005, .95, 1.005])); }
  if (style === 'buzz') capM.scale.set(.98, .72, .98);
  if (style === 'waves') { capM.scale.set(1, .82, 1); for (let i = 0; i < 4; i++) head.add(P(tor(.08 + i * .055, .012), mat(new THREE.Color(hairHex).offsetHSL(0, 0, .08).getHex()), [0, .265 - i * .018, -.03], [1, 1, 1], [Math.PI / 2, 0, 0])); }
  if (style === 'twists') {
    capM.scale.set(1, .9, 1);
    goldenDirs(34, 1.35).forEach((d, i) => { const p = d.clone().multiplyScalar(.27); const tw = rod(.048, .07 + (i % 3) * .025, hm, p.x, p.y + .02, p.z - .02, p.x + d.x, p.y + d.y + .02, p.z + d.z - .02); head.add(tw); });
  }
  if (style === 'locs') {
    capM.scale.set(1.02, .95, 1.02);
    for (let i = 0; i < 20; i++) { const ph = Math.PI * .3 + i / 19 * Math.PI * 1.4, x = Math.sin(ph) * .27, z = Math.cos(ph) * .27 - .02; head.add(limb(.042, [x, .12, z], [x * 1.45, -.42 - (i % 3) * .06, z * 1.45 - .05], hm)); }
    goldenDirs(10, .9).forEach(d => { const p = d.clone().multiplyScalar(.28); head.add(rod(.045, .06, hm, p.x, p.y + .02, p.z, p.x + d.x, p.y + d.y, p.z + d.z)); });
  }
  if (style === 'afro') { const a = P(bump(.43, 2), mat(hairHex, {flat: 1}), [0, .13, -.05], [1, .92, 1]); head.add(a); }
  if (style === 'puffs') { for (const s of [-1, 1]) head.add(P(bump(.17, 2), mat(hairHex, {flat: 1}), [s * .22, .22, -.04])); capM.scale.set(1, .85, 1); }
  if (style === 'bun') { head.add(P(bump(.15, 2), mat(hairHex, {flat: 1}), [0, .32, -.1])); capM.scale.set(1, .88, 1); }
  if (style === 'braids') {
    capM.scale.set(1, .86, 1);
    for (let k = 0; k < 6; k++) {
      const x0 = (k - 2.5) * .075;
      head.add(limb(.03, [x0, .27, .08], [x0 * 1.1, .2, -.22], hm));
      for (let j = 0; j < 6; j++) head.add(P(sp(.042 - j * .003, 10, 8), hm, [x0 * (1.15 + j * .08), .1 - j * .11, -.27 - j * .035]));
      head.add(P(sp(.03, 8, 6), mat(0xe2b13c, {em: .2}), [x0 * 1.6, -.56, -.48]));
    }
  }
}
function buildBeard(head, style, hairHex) {
  if (style === 'none') return;
  const hm = mat(hairHex);
  const jaw = GEOS.jaw || (GEOS.jaw = new THREE.SphereGeometry(.235, 24, 12, Math.PI * 1.08, Math.PI * .84, Math.PI * .5, Math.PI * .42));
  if (style === 'stubble') { head.add(P(jaw, mat(hairHex, {op: .5}), [0, -.04, -.005], [1.04, 1.05, 1.06])); return; }
  head.add(P(cap(.018, .09), hm, [0, -.085, .262], [1, 1, 1], [0, 0, Math.PI / 2]));
  if (style === 'goatee') head.add(P(sp(.06, 12, 8), hm, [0, -.2, .215], [1, 1.2, .7]));
  if (style === 'full') head.add(P(jaw, hm, [0, -.05, -.01], [1.08, 1.12, 1.12]));
}
const GUN_DARK = 0x23262e, GUN_MID = 0x4b5160, GUN_LIGHT = 0x8a93a6;
function buildGun(wid) {
  const w = WEAPONS[wid], g = new THREE.Group(), dark = mat(GUN_DARK), mid = mat(GUN_MID), light = mat(GUN_LIGHT), gl = mat(w.col, {em: 1.8});
  const rifle = (len, h = .14, wd = .1) => {
    g.add(P(bx(wd, h, len * .62), dark, [0, 0, len * .18]));
    g.add(P(bx(wd * .7, h * .35, len * .5), mid, [0, h * .62, len * .2]));               // top rail
    g.add(P(bx(wd * 1.05, .03, len * .4), gl, [0, h * .1, len * .22]));                 // glow strip
    g.add(P(cy(.032, .032, len * .38, 10), mid, [0, .015, len * .62], null, [Math.PI / 2, 0, 0])); // barrel
    g.add(P(cy(.045, .045, .05, 12), gl, [0, .015, len * .8], null, [Math.PI / 2, 0, 0])); // muzzle ring
    g.add(P(bx(.06, .17, .08), mid, [0, -.13, .05], null, [.35, 0, 0]));                // grip
    g.add(P(bx(.07, .16, .09), light, [0, -.12, len * .26], null, [-.2, 0, 0]));          // mag
    g.add(P(bx(.08, .12, .2), dark, [0, -.01, -.2]));                                     // stock
  };
  let len = .8;
  switch (wid) {
    case 'pulse': rifle(.8); g.add(P(cy(.035, .035, .16, 10), dark, [0, .14, .15], null, [Math.PI / 2, 0, 0])); g.add(P(cy(.03, .03, .01, 10), gl, [0, .14, .235], null, [Math.PI / 2, 0, 0])); break;
    case 'twins': g.add(P(bx(.08, .12, .36), dark, [0, 0, .12])); g.add(P(bx(.085, .03, .3), gl, [0, .04, .12])); g.add(P(bx(.06, .16, .07), mid, [0, -.12, 0], null, [.3, 0, 0])); g.add(P(cy(.025, .025, .14, 8), mid, [0, .01, .34], null, [Math.PI / 2, 0, 0])); len = .45; break;
    case 'storm': rifle(.62, .15, .11); g.add(P(bx(.07, .28, .09), light, [0, -.2, .16], null, [-.15, 0, 0])); len = .62; break;
    case 'breaker': rifle(.85, .17, .13); g.add(P(cy(.05, .05, .5, 10), mid, [-.035, .03, .5], null, [Math.PI / 2, 0, 0])); g.add(P(cy(.05, .05, .5, 10), mid, [.035, .03, .5], null, [Math.PI / 2, 0, 0])); g.add(P(bx(.11, .07, .18), light, [0, -.08, .4])); len = .85; break;
    case 'ion': rifle(1.05, .12, .1); g.add(P(bx(.16, .05, .7), gl, [0, 0, .5])); g.add(P(cy(.05, .05, .25, 12), dark, [0, .16, .2], null, [Math.PI / 2, 0, 0])); g.add(P(cy(.045, .045, .01, 12), gl, [0, .16, .33], null, [Math.PI / 2, 0, 0])); len = 1.1; break;
    case 'flak': rifle(.75, .2, .16); g.add(P(cy(.12, .13, .32, 14), mid, [0, 0, .7], null, [Math.PI / 2, 0, 0])); g.add(P(tor(.1, .025), gl, [0, 0, .86])); len = .9; break;
    case 'minigun': {
      g.add(P(bx(.24, .24, .42), dark, [0, 0, .05])); g.add(P(bx(.26, .06, .3), gl, [0, .12, .05])); g.add(P(cy(.14, .14, .1, 14), mid, [0, 0, .3], null, [Math.PI / 2, 0, 0]));
      const barrels = new THREE.Group(); barrels.position.z = .35; g.add(barrels); g.userData.spinner = barrels;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; barrels.add(P(cy(.028, .028, .65, 8), light, [Math.cos(a) * .075, Math.sin(a) * .075, .33], null, [Math.PI / 2, 0, 0])); }
      g.add(P(tor(.11, .025), gl, [0, 0, .68])); g.add(P(bx(.06, .2, .07), mid, [0, -.18, -.05])); len = .75; break;
    }
    case 'inferno': rifle(.65, .16, .13); g.add(P(cap(.1, .25), mat(0xc0392b), [0, .2, -.05], null, [Math.PI / 2, 0, 0])); g.add(P(cy(.06, .11, .2, 12), dark, [0, 0, .62], null, [Math.PI / 2, 0, 0])); g.add(P(tor(.08, .02), gl, [0, 0, .72])); len = .78; break;
    case 'nova': g.add(P(cy(.17, .17, 1.0, 16), dark, [0, .05, .3], null, [Math.PI / 2, 0, 0])); g.add(P(tor(.17, .035), gl, [0, .05, .8])); g.add(P(tor(.17, .03), mid, [0, .05, -.15])); g.add(P(bx(.07, .2, .1), mid, [0, -.18, .1])); g.add(P(bx(.05, .1, .2), light, [.18, .05, .25])); len = .85; break;
    case 'arc': rifle(.7); for (let i = 0; i < 3; i++) g.add(P(tor(.075, .02), gl, [0, .015, .42 + i * .1])); len = .78; break;
    case 'ripper': rifle(.6, .18, .14); g.add(P(sp(.15), mat(0x150626), [0, .05, .68])); g.add(P(tor(.2, .028), gl, [0, .05, .68])); g.add(P(tor(.2, .02), gl, [0, .05, .68], null, [0, Math.PI / 2, 0])); len = .82; break;
    case 'solar': rifle(.72, .16, .12); g.add(P(tor(.15, .04), gl, [0, .015, .78])); g.add(P(sp(.07), glow(w.col), [0, .015, .78])); len = .82; break;
    case 'frost': rifle(.75); for (let i = 0; i < 3; i++) g.add(P(new THREE.OctahedronGeometry(.06 + i * .015), gl, [(i - 1) * .05, .17, .18 + i * .12])); len = .78; break;
    case 'tempest': rifle(.8, .17, .14); for (let i = 0; i < 2; i++) g.add(P(tor(.1, .025), gl, [0, .015, .5 + i * .14])); len = .85; break;
    case 'hydra': for (let i = -1; i <= 1; i++) { g.add(P(cy(.085, .085, .85, 12), dark, [i * .16, .05, .3], null, [Math.PI / 2, 0, 0])); g.add(P(tor(.085, .022), gl, [i * .16, .05, .72])); } g.add(P(bx(.07, .2, .1), mid, [0, -.15, 0])); len = .78; break;
    default: rifle(.8);
  }
  inkify(g, .012);
  g.userData.muzzle = len;
  return g;
}
function buildHero(o) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const f = o.female, skin = mat(o.skin), out = mat(o.outfit), out2 = mat(o.outfit2), dark = mat(0x17181f), boot = mat(0x22242c), sole = mat(0x0c0c10);
  const armC = o.armorCol !== undefined ? o.armorCol : 0x4a5468, arm = mat(armC), trim = mat(o.outfit2, {em: .9});
  // legs (hip -> knee -> foot)
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * (f ? .14 : .13), .92, 0); body.add(hip);
    hip.add(P(cap(f ? .12 : .115, .24), out2, [0, -.2, 0]));
    const knee = new THREE.Group(); knee.position.set(0, -.42, 0); hip.add(knee);
    knee.add(P(cap(.1, .22), out2, [0, -.19, 0]));
    knee.add(P(sp(.085, 12, 8), arm, [0, 0, .07], [1.1, 1, .7]));
    knee.add(P(cap(.11, .16), boot, [0, -.42, .06], null, [Math.PI / 2, 0, 0]));
    knee.add(P(bx(.2, .04, .34), sole, [0, -.5, .06]));
    hip.userData.knee = knee; legs.push(hip);
  }
  body.add(P(sp(.2, 18, 12), out2, [0, .96, 0], [f ? 1.3 : 1.2, .75, .9]));
  // torso
  body.add(P(cap(.2, .12), out, [0, 1.12, 0], [f ? 1.05 : 1.15, 1, .78]));
  body.add(P(cap(.25, .2), out, [0, 1.34, 0], [f ? 1.08 : 1.2, 1, .8]));
  body.add(P(cap(.255, .14), arm, [0, 1.37, .015], [f ? 1.1 : 1.22, .9, .86]));           // chest armour
  body.add(P(bx(.3, .035, .03), trim, [0, 1.36, .222]));                                  // glowing chest line
  body.add(P(sp(.035, 10, 8), mat(o.outfit2, {em: 1.6}), [0, 1.43, .23]));                 // badge light
  body.add(P(tor(.215, .035), dark, [0, 1.0, 0], [f ? 1.15 : 1.1, .82, 1], [Math.PI / 2, 0, 0])); // belt
  body.add(P(bx(.08, .06, .03), mat(0xe2b13c), [0, 1.0, .19]));                           // buckle
  for (const s of [-1, 1]) body.add(P(bx(.1, .12, .08), dark, [s * .2, .98, .1]));          // pouches
  body.add(P(cap(.15, .18), dark, [0, 1.32, -.24], [1.35, 1, .7]));                         // backpack
  body.add(P(bx(.2, .04, .03), trim, [0, 1.4, -.35]));
  for (const s of [-1, 1]) body.add(P(sp(.15, 16, 10), arm, [s * (f ? .32 : .37), 1.5, 0], [1.15, .72, 1.1]));  // shoulder pads
  // head
  body.add(P(cy(.075, .085, .14, 12), skin, [0, 1.6, 0]));
  const head = new THREE.Group(); head.position.set(0, 1.81, .01); body.add(head);
  head.add(P(sp(.27, 28, 18), skin, [0, 0, 0], [1, 1.07, 1.03]));
  head.add(P(sp(.2, 20, 12), skin, [0, -.12, .045], [f ? .95 : 1.08, .72, 1]));
  for (const s of [-1, 1]) {
    head.add(P(sp(.06, 10, 8), skin, [s * .262, 0, 0], [.55, 1, .9]));
    head.add(P(sp(.058, 14, 10), mat(0xf6f3ec), [s * .098, .03, .232], [1.15, .82, .55]));
    head.add(P(sp(.036, 12, 8), mat(0x24140c), [s * .098, .025, .258], [1, 1.05, .45]));
    const hl = P(sp(.012, 6, 4), new THREE.MeshBasicMaterial({color: 0xffffff}), [s * .088, .043, .273]); hl.castShadow = false; head.add(hl);
    head.add(P(cap(.017, .07), mat(o.hairCol), [s * .1, .105, .25], null, [0, 0, Math.PI / 2 + s * (f ? -.12 : .08)]));
    if (f) { head.add(P(cap(.008, .05), dark, [s * .13, .065, .245], null, [0, 0, Math.PI / 2 + s * .5])); head.add(P(tor(.035, .008), mat(0xe2b13c, {em: .3}), [s * .27, -.1, .01], null, [0, Math.PI / 2, 0])); }
  }
  head.add(P(sp(.048, 12, 8), skin, [0, -.035, .27], [1.05, 1, 1]));
  head.add(P(cap(f ? .024 : .018, .07), mat(f ? 0x6a2a3a : 0x3a221a), [0, -.13, .243], null, [0, 0, Math.PI / 2]));
  buildHair(head, o.hair, mat(o.hairCol), o.hairCol);
  buildBeard(head, o.beard, o.hairCol);
  // arms (shoulder -> elbow -> glove)
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * (f ? .33 : .38), 1.47, 0); body.add(sh);
    sh.add(P(cap(f ? .075 : .085, .18), out, [0, -.15, 0]));
    sh.add(P(cy(.095, .095, .08, 12), arm, [0, -.22, 0]));
    const el = new THREE.Group(); el.position.set(0, -.3, 0); sh.add(el);
    el.add(P(cap(f ? .068 : .075, .17), skin, [0, -.13, 0]));
    el.add(P(sp(.085, 12, 10), dark, [0, -.29, 0], [1, 1.1, 1]));
    sh.userData.elbow = el; arms.push(sh);
  }
  const gun = new THREE.Group(); gun.position.set(.08, 1.25, .48); body.add(gun);
  const gun2 = new THREE.Group(); gun2.position.set(-.3, 1.25, .43); body.add(gun2);
  const parts = {root, body, head, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1]};
  if (o.armor && typeof dressArmor === "function") dressArmor(parts, o.armor, f);
  inkify(body, .02);
  root.traverse(c => { if (c.isMesh && !c.userData.isInk) c.castShadow = true; });
  return Object.assign(parts, {gun, gun2});
}
function heroModel(id) {
  const h = S.heroes[id], a = h.armor ? ARMORS[h.armor].col : undefined;
  const cfg = {female: id === 'her', skin: h.skin, hair: h.hair, hairCol: h.hairCol, beard: h.beard, body: h.body, outfit: h.outfit, outfit2: h.outfit2, armorCol: a, armor: h.armor};
  const m = (typeof ASSETS !== 'undefined' && ASSETS.ready && rigHero(cfg)) || buildHero(cfg);
  setHeroGun(m, h.weapon);
  return m;
}
function poseArms(m, wid) {
  if (m.rig) return;
  // aim pose: both hands meet at the gun
  m.armR.rotation.set(-1.25, -.1, 0); m.armR.userData.elbow.rotation.set(-.45, 0, 0);
  m.armL.rotation.set(-1.15, .55, 0); m.armL.userData.elbow.rotation.set(-.7, 0, 0);
  if (wid === 'twins') { m.armL.rotation.set(-1.4, .12, 0); m.armL.userData.elbow.rotation.set(-.2, 0, 0); }
  if (wid === 'nova' || wid === 'minigun' || wid === 'hydra') { m.armL.rotation.set(-1.0, .5, 0); m.armR.rotation.set(-1.0, -.1, 0); }
  m.armR.userData.bx = m.armR.rotation.x;
}
function setHeroGun(m, wid) {
  m.gun.clear(); m.gun2.clear();
  const g = buildGun(wid); goldenGun(g, wid); m.gun.add(g); m.gunMesh = g;
  if (wid === 'twins') { const g2 = buildGun(wid); m.gun2.add(g2); m.gun2Mesh = g2; } else m.gun2Mesh = null;
  poseArms(m, wid);
}

/* ---------------- enemies ---------------- */
const RAGS = [0x5a4632, 0x34485c, 0x6a3232, 0x45454a, 0x5c5530, 0x33584a, 0x4a3a5e];
function enemyModel(type, elite) {
  const rigged = typeof rigEnemy === 'function' && rigEnemy(type, elite); if (rigged) return rigged;
  const d = ENEMIES[type], root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skinMat = new THREE.MeshToonMaterial({color: new THREE.Color(d.col), gradientMap: TOON_RAMP, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0});
  const eye = mat(0xeaff4a, {em: 3}), dark = mat(0x111116), bone = mat(0xe6dcc6), mouth = mat(0x2a0808);
  const Pp = {root, body, skin: skinMat, legs: [], arms: []};
  const zombieBody = (sc, rag, lean, extra = {}) => {
    const rm = mat(rag);
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * .14 * sc, .86 * sc, 0); body.add(hip);
      hip.add(P(cap(.11 * sc, .3 * sc), s < 0 ? rm : skinMat, [0, -.22 * sc, 0]));
      hip.add(P(cap(.095 * sc, .28 * sc), skinMat, [0, -.58 * sc, 0]));
      hip.add(P(cap(.1 * sc, .12 * sc), dark, [0, -.8 * sc, .06 * sc], null, [Math.PI / 2, 0, 0]));
      Pp.legs.push(hip);
    }
    const torso = new THREE.Group(); torso.position.y = .95 * sc; torso.rotation.x = lean; body.add(torso);
    torso.add(P(cap(.24 * sc, .3 * sc), rm, [0, .3 * sc, 0], [1.15, 1, .8]));
    torso.add(P(sp(.16 * sc, 14, 10), skinMat, [.08 * sc, .32 * sc, .13 * sc], [1, 1.2, .5]));
    for (let i = 0; i < 3; i++) torso.add(P(tor(.1 * sc, .016 * sc, Math.PI), bone, [.08 * sc, (.24 + i * .07) * sc, .18 * sc], [1, 1, 1], [0, 0, Math.PI]));
    const head = new THREE.Group(); head.position.set(0, .7 * sc, .06 * sc); torso.add(head);
    head.add(P(sp(.22 * sc, 18, 12), skinMat, [0, 0, 0], [1, 1.05, 1]));
    head.add(P(sp(.15 * sc, 14, 10), skinMat, [0, -.15 * sc, .07 * sc], [1, .6, 1]));
    head.add(P(sp(.07 * sc, 10, 8), mouth, [0, -.13 * sc, .17 * sc], [1.3, .9, .6]));
    for (let i = -1; i <= 1; i += 2) head.add(P(cone(.018 * sc, .05 * sc, 5), bone, [i * .04 * sc, -.1 * sc, .2 * sc], null, [Math.PI, 0, 0]));
    for (const s of [-1, 1]) { head.add(P(sp(.045 * sc, 10, 8), eye, [s * .085 * sc, .04 * sc, .19 * sc])); head.add(P(cap(.016 * sc, .07 * sc), dark, [s * .09 * sc, .11 * sc, .2 * sc], null, [0, 0, Math.PI / 2 - s * .4])); }
    if (extra.hair) for (let i = 0; i < 5; i++) head.add(rod(.025 * sc, .08 * sc, dark, (i - 2) * .06 * sc, .2 * sc, -.02 * sc, (i - 2) * .2 * sc, .6 * sc, -.1 * sc));
    for (const s of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(s * .3 * sc, .5 * sc, 0); torso.add(sh);
      sh.add(P(cap(.075 * sc, .28 * sc), s > 0 ? skinMat : rm, [0, -.2 * sc, 0]));
      sh.add(P(cap(.065 * sc, .26 * sc), skinMat, [0, -.52 * sc, 0]));
      sh.add(P(sp(.07 * sc, 10, 8), skinMat, [0, -.72 * sc, 0]));
      sh.rotation.x = -1.4; Pp.arms.push(sh);
    }
    Pp.head = head; Pp.torso = torso;
    return torso;
  };
  switch (d.model) {
    case 'zombie': zombieBody(1, RAGS[Math.random() * RAGS.length | 0], d.lean ? .55 : .25, {hair: Math.random() < .5}); break;
    case 'spitter': {
      const t = zombieBody(.95, RAGS[Math.random() * RAGS.length | 0], .15);
      const sac = P(sp(.3, 18, 12), mat(0x8dff5a, {em: .9}), [0, .62, .14], [1, .9, 1]); t.add(sac); Pp.sac = sac;
      for (let i = 0; i < 5; i++) t.add(P(sp(.05, 8, 6), mat(0xd8ff7a, {em: 2}), [Math.cos(i * 1.3) * .25, .62 + Math.sin(i * 2) * .15, .25]));
      break;
    }
    case 'brute': {
      const t = zombieBody(1.65, 0x2a2233, .3);
      Pp.arms.forEach(a => { a.scale.set(1.9, 1.15, 1.9); a.rotation.x = -.8; });
      t.add(P(sp(.35, 16, 10), mat(0x4a4f5c), [-.35, .78, 0], [1.2, .7, 1.1]));
      t.add(P(sp(.35, 16, 10), mat(0x4a4f5c), [.35, .78, 0], [1.2, .7, 1.1]));
      for (let i = 0; i < 4; i++) t.add(rod(.07, .4, bone, (i - 1.5) * .2, .9, -.3, (i - 1.5) * .45, 1.8, -1.0));
      for (const s of [-1, 1]) Pp.head.add(rod(.05, .22, bone, s * .15, .15, .05, s * .6, .6, .2));
      for (let i = 0; i < 6; i++) t.add(P(cap(.02, .2), mat(0xff4fd8, {em: 2}), [Math.cos(i) * .3, .2 + i * .1, .25], null, [0, 0, i]));
      break;
    }
    case 'crawler': {
      body.add(P(sp(.34, 18, 12), skinMat, [0, .5, .15], [1, .7, 1.1]));
      body.add(P(sp(.4, 18, 12), mat(0x2b1a5e), [0, .55, -.45], [1, .75, 1.25]));
      for (let i = 0; i < 3; i++) body.add(P(tor(.32 - i * .04, .025), mat(0xff3df0, {em: 1.4}), [0, .55, -.3 - i * .2], [1, 1, .9], [Math.PI / 2 - .3, 0, 0]));
      body.add(P(sp(.22, 16, 10), skinMat, [0, .5, .55], [1, .8, 1]));
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const g = new THREE.Group(); g.position.set(s * .25, .5, .25 - i * .3); body.add(g);
          g.add(limb(.045, [0, 0, 0], [s * .45, .25, 0], skinMat)); g.add(limb(.035, [s * .45, .25, 0], [s * .7, -.5, .05], skinMat));
          Pp.legs.push(g);
        }
        body.add(P(sp(.045, 8, 6), mat(0xff3df0, {em: 3}), [s * .08, .6, .72])); body.add(P(sp(.03, 8, 6), mat(0xff3df0, {em: 3}), [s * .15, .55, .7]));
        body.add(limb(.025, [s * .08, .42, .7], [s * .04, .38, .92], bone));
      }
      break;
    }
    case 'bloater': {
      const b = P(sp(.8, 24, 16), skinMat, [0, 1.05, 0], [1, .95, 1]); body.add(b); Pp.belly = b;
      for (let i = 0; i < 12; i++) { const th = i * 2.4, y = .6 + (i % 4) * .2; body.add(P(sp(.1 + (i % 3) * .04, 10, 8), mat(0xf6ff6a, {em: 1.8}), [Math.cos(th) * .74, y, Math.sin(th) * .74])); }
      for (let i = 0; i < 4; i++) body.add(P(bx(.02, .25, .02), dark, [.3, 1.2 - i * .04, .72], null, [0, 0, Math.PI / 2]));
      for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * .32, .4, 0); g.add(P(cap(.1, .2), skinMat, [0, -.15, 0])); body.add(g); Pp.legs.push(g); }
      body.add(P(sp(.2, 14, 10), skinMat, [0, 1.95, .18]));
      for (const s of [-1, 1]) body.add(P(sp(.04, 8, 6), eye, [s * .07, 2.0, .36]));
      break;
    }
    case 'drone': {
      const prof = [[0, -.12], [.35, -.15], [.7, -.02], [.72, .02], [.5, .1], [.25, .14], [0, .15]].map(p => new THREE.Vector2(p[0], p[1]));
      const hull = new THREE.Mesh(GEOS.saucer || (GEOS.saucer = new THREE.LatheGeometry(prof, 24)), skinMat); hull.castShadow = true; body.add(hull);
      body.add(P(sp(.28, 18, 12), mat(0x7fe8ff, {em: 1.2}), [0, .18, 0], [1, .8, 1]));
      body.add(P(sp(.1, 12, 8), mat(0x0a2030), [0, .24, .18]));
      const ring = new THREE.Group(); body.add(ring); Pp.ring2 = ring;
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ring.add(P(sp(.05, 8, 6), mat(i % 2 ? 0xff4f4f : 0x52d6ff, {em: 3}), [Math.cos(a) * .66, 0, Math.sin(a) * .66])); }
      body.add(P(cy(.3, .1, .06, 16), glow(0x52d6ff, .7), [0, -.15, 0]));
      body.position.y = 1.7; break;
    }
    case 'abom': {
      const t = zombieBody(2.9, 0x3b2a2a, .25);
      for (let i = 0; i < 9; i++) t.add(rod(.13, .9, bone, Math.cos(i) * .7, 1.6 + Math.sin(i * 3) * .4, -.6, Math.cos(i) * 2, 3.6, -2.2));
      for (let i = 0; i < 14; i++) { const a = i * 2.1; t.add(P(sp(.16 + (i % 3) * .07, 10, 8), mat(0xc9ff4a, {em: 1.6}), [Math.cos(a) * .8, .4 + (i % 5) * .25, Math.sin(a) * .5 + .2])); }
      const extra = new THREE.Group(); extra.position.set(.9, 1.3, .3); extra.add(P(cap(.2, 1.3), skinMat, [0, -.75, 0])); extra.add(P(sp(.25, 10, 8), skinMat, [0, -1.5, 0])); extra.rotation.set(-1.0, 0, -.6); t.add(extra); Pp.arms.push(extra);
      const h2 = P(sp(.4, 14, 10), skinMat, [-.6, 2.0, .2]); t.add(h2); t.add(P(sp(.09, 8, 6), eye, [-.65, 2.05, .55]));
      break;
    }
    case 'queen': {
      body.add(P(sp(1.1, 22, 14), skinMat, [0, 1.25, .3], [1.1, .72, 1.4]));
      const abd = P(sp(1.2, 22, 14), mat(0x9b6bff, {em: .8}), [0, 1.5, -1.7], [1, .8, 1.3]); body.add(abd); Pp.belly = abd;
      for (let i = 0; i < 4; i++) body.add(P(tor(1.0 - i * .15, .06), mat(0x2b1a5e), [0, 1.5, -1.3 - i * .35], [1, .8, 1], [Math.PI / 2 - .2, 0, 0]));
      const hq = P(sp(.7, 18, 12), mat(0x2b1a5e), [0, 1.65, 1.85]); body.add(hq);
      for (let i = 0; i < 7; i++) body.add(rod(.1, 1.4, mat(0x3d2a7a), (i - 3) * .25, 2.0, 1.7, (i - 3) * .8, 4.2, .6));
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(s * .9, 1.15, (i - 1) * .9 + .3); g.add(limb(.12, [0, 0, 0], [s * 1.3, .7, 0], skinMat)); g.add(limb(.09, [s * 1.3, .7, 0], [s * 2.0, -1.1, .1], skinMat)); body.add(g); Pp.legs.push(g); }
        body.add(P(sp(.13, 10, 8), mat(0xff3df0, {em: 3}), [s * .3, 1.8, 2.45]));
        body.add(limb(.08, [s * .25, 1.35, 2.4], [s * .15, 1.2, 3.0], bone));
      }
      break;
    }
    case 'overmind': {
      const brain = P(ico(1.7, 4), skinMat, [0, 0, 0]); body.add(brain); Pp.belly = brain;
      for (let i = 0; i < 9; i++) body.add(P(tor(1.25 + Math.sin(i) * .3, .07, Math.PI * 1.3), mat(0xc23d7a), [0, .2, 0], null, [i * .7, i * 1.3, 0]));
      const eb = P(sp(.62, 22, 16), mat(0xffffff), [0, -.2, 1.42]); body.add(eb);
      body.add(P(sp(.32, 16, 12), mat(0xff2d6a, {em: 1.2}), [0, -.2, 1.9])); body.add(P(sp(.15, 10, 8), mat(0x05000a), [0, -.2, 2.12]));
      Pp.eye = eb; Pp.tents = [];
      for (let i = 0; i < 6; i++) {
        const t = new THREE.Group(), a = i / 6 * TAU; t.position.set(Math.cos(a) * 1.1, -1.2, Math.sin(a) * 1.1);
        let prev = t; for (let j = 0; j < 4; j++) { const seg = new THREE.Group(); seg.position.y = j ? -.6 : 0; seg.add(P(cap(.17 - j * .03, .45, 8), skinMat, [0, -.3, 0])); prev.add(seg); prev = seg; }
        body.add(t); Pp.tents.push(t);
      }
      body.position.y = 3.2; break;
    }
  }
  if (elite) {
    const ring = M(tor(d.r * 1.25, .06), glow(0xffb020, .9), 0, .08, 0, false); ring.rotation.x = Math.PI / 2; root.add(ring); Pp.ring = ring;
    const crown = new THREE.Group(); crown.position.y = d.model === 'crawler' ? 1 : d.model === 'drone' ? 2.3 : 2.25; root.add(crown);
    for (let i = 0; i < 5; i++) crown.add(P(cone(.06, .22, 5), mat(0xffc830, {em: 1.2}), [Math.cos(i / 5 * TAU) * .14, 0, Math.sin(i / 5 * TAU) * .14]));
    Pp.crown = crown;
  }
  inkify(body, d.boss ? .05 : .022);
  root.traverse(c => { if (c.isMesh && !c.userData.isInk) c.castShadow = true; });
  return Pp;
}

/* ---------------- arenas ---------------- */
const THEMES = {
  docks: {name: 'Dublin Docks', sky: 0x16243a, fog: 0x1a2a40, hemi: [0xbfd8ff, 0x3a3020], hemiI: 1.8, sun: 0xffe2c0, sunI: 3.0, base: '#4a5058', base2: '#40464e', line: '#f2c230', wall: 0x3a4556, strip: 0xffb020, accent: 0xffb020},
  neon: {name: 'Neon District', sky: 0x1a0c33, fog: 0x200e3a, hemi: [0xe0a8ff, 0x18283a], hemiI: 1.7, sun: 0xe0c8ff, sunI: 2.5, base: '#2a2438', base2: '#241f31', line: '#ff4fd8', wall: 0x2a2244, strip: 0x3dfcff, accent: 0xff4fd8},
  hive: {name: 'The Hive', sky: 0x101a0e, fog: 0x15200f, hemi: [0xb8ff9a, 0x3a1840], hemiI: 1.6, sun: 0xe0ffc8, sunI: 2.4, base: '#3a2a40', base2: '#33253a', line: '#7dff5a', wall: 0x3a2844, strip: 0x9dff5a, accent: 0x9dff5a},
  lab: {name: 'Black Lab', sky: 0x0c161c, fog: 0x101c24, hemi: [0xd0f4ff, 0x1a2630], hemiI: 1.8, sun: 0xffffff, sunI: 2.9, base: '#3c464c', base2: '#363f45', line: '#3dfcff', wall: 0x2e3a42, strip: 0xff4f4f, accent: 0x3dfcff},
};
function floorTexture(t, theme) {
  return canvasTex(512, 512, (x, W) => {
    const T = W / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const px = i * T, py = j * T;
      x.fillStyle = (i + j) % 2 ? t.base : t.base2; x.fillRect(px, py, T, T);
      const g = x.createLinearGradient(px, py, px + T, py + T); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(px, py, T, T);
      x.fillStyle = 'rgba(255,255,255,.13)'; x.fillRect(px + 3, py + 3, T - 6, 3); x.fillRect(px + 3, py + 3, 3, T - 6);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(px + 3, py + T - 6, T - 6, 3); x.fillRect(px + T - 6, py + 3, 3, T - 6);
      x.fillStyle = 'rgba(0,0,0,.4)'; for (const [bx2, by2] of [[14, 14], [T - 14, 14], [14, T - 14], [T - 14, T - 14]]) { x.beginPath(); x.arc(px + bx2, py + by2, 4, 0, TAU); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.18)'; for (const [bx2, by2] of [[13, 13], [T - 15, 13], [13, T - 15], [T - 15, T - 15]]) { x.beginPath(); x.arc(px + bx2, py + by2, 1.6, 0, TAU); x.fill(); }
    }
    for (let i = 0; i < 1400; i++) { x.fillStyle = 'rgba(' + (Math.random() < .5 ? '0,0,0' : '255,255,255') + ',' + Math.random() * .05 + ')'; const s = Math.random() * 3 + 1; x.fillRect(Math.random() * W, Math.random() * W, s, s); }
    for (let i = 0; i < 6; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 60); const cx = Math.random() * W, cy2 = Math.random() * W; x.save(); x.translate(cx, cy2); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-60, -60, 120, 120); x.restore(); }
    if (theme === 'docks') { x.fillStyle = t.line; x.globalAlpha = .55; for (let k = 0; k < 8; k++) { x.save(); x.translate(T, T); x.rotate(Math.PI / 4); x.fillRect(-T + k * 64, -6, 30, 12); x.restore(); } x.globalAlpha = 1; }
    if (theme === 'neon') { x.strokeStyle = t.line; x.globalAlpha = .45; x.lineWidth = 2; x.strokeRect(T - 40, T - 40, 80, 80); x.globalAlpha = 1; }
    if (theme === 'hive') { for (let i = 0; i < 30; i++) { x.strokeStyle = 'rgba(160,255,120,' + Math.random() * .15 + ')'; x.lineWidth = 2; x.beginPath(); let cx = Math.random() * W, cy2 = Math.random() * W; x.moveTo(cx, cy2); for (let k = 0; k < 5; k++) { cx += (Math.random() - .5) * 60; cy2 += (Math.random() - .5) * 60; x.lineTo(cx, cy2); } x.stroke(); } }
    if (theme === 'lab') { x.fillStyle = 'rgba(61,252,255,.2)'; x.fillRect(T - 2, 0, 4, W); x.fillRect(0, T - 2, W, 4); }
  }, true);
}
function windowsTex(col, density) {
  return canvasTex(128, 256, (x, w, h) => {
    x.fillStyle = '#0b0e16'; x.fillRect(0, 0, w, h);
    for (let yy = 8; yy < h - 8; yy += 14) for (let xx = 8; xx < w - 8; xx += 14) if (Math.random() < density) { x.fillStyle = col; x.globalAlpha = .4 + Math.random() * .6; x.fillRect(xx, yy, 8, 8); }
    x.globalAlpha = 1;
  });
}
function containerTex(col) {
  return canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = col; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 10) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(i, 0, 4, h); x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(i + 5, 0, 2, h); }
    x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6);
    x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '900 22px sans-serif'; x.fillText('HOSA', 18, 40); x.font = '700 12px sans-serif'; x.fillText('LOGISTICS · DUBLIN', 18, 58);
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(90,50,20,' + Math.random() * .3 + ')'; x.fillRect(Math.random() * w, Math.random() * h, Math.random() * 12, Math.random() * 4); }
  });
}
const crateTex = () => GEOS.crateTex || (GEOS.crateTex = canvasTex(128, 128, (x, w) => {
  x.fillStyle = '#9a7240'; x.fillRect(0, 0, w, w);
  for (let i = 0; i < w; i += 21) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, i, w, 2); }
  x.strokeStyle = '#5e4322'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, w - 10); x.beginPath(); x.moveTo(8, 8); x.lineTo(w - 8, w - 8); x.stroke();
}));
const hazardTex = () => GEOS.hazTex || (GEOS.hazTex = canvasTex(128, 32, (x, w, h) => { x.fillStyle = '#f2c230'; x.fillRect(0, 0, w, h); x.fillStyle = '#16161c'; for (let i = -h; i < w; i += 24) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + 12, h); x.lineTo(i + 12 + h, 0); x.lineTo(i + h, 0); x.fill(); } }, true));
function padTex(col) {
  return canvasTex(128, 128, (x, w) => {
    const c = w / 2; x.clearRect(0, 0, w, w);
    x.strokeStyle = col; x.lineWidth = 6; x.beginPath(); x.arc(c, c, 58, 0, TAU); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.arc(c, c, 44, 0, TAU); x.stroke();
    x.fillStyle = col; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(c - 16, c + 14 - k * 16); x.lineTo(c, c - 2 - k * 16); x.lineTo(c + 16, c + 14 - k * 16); x.lineTo(c + 16, c + 20 - k * 16); x.lineTo(c, c + 4 - k * 16); x.lineTo(c - 16, c + 20 - k * 16); x.fill(); }
  });
}
function chevronTex(col) { return canvasTex(64, 64, (x, w) => { x.clearRect(0, 0, w, w); x.fillStyle = col; x.globalAlpha = .9; x.beginPath(); x.moveTo(8, 14); x.lineTo(32, 32); x.lineTo(8, 50); x.lineTo(20, 50); x.lineTo(44, 32); x.lineTo(20, 14); x.fill(); }, true); }
function gridTex(col) { return canvasTex(64, 64, (x, w) => { x.clearRect(0, 0, w, w); x.strokeStyle = col; x.lineWidth = 3; x.strokeRect(2, 2, w - 4, w - 4); x.beginPath(); x.moveTo(0, w / 2); x.lineTo(w, w / 2); x.moveTo(w / 2, 0); x.lineTo(w / 2, w); x.stroke(); }, true); }

/* Builds an arena with props, skyline and floor features.
   Returns {group, obstacles, barrels, zones, half, theme, anim} */
function buildArena(themeId, seed, opts) {
  const t = THEMES[themeId], g = new THREE.Group(), half = 26, obs = [], barrels = [], zones = [], animated = [];
  let s = seed || 1; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tex = floorTexture(t, themeId); tex.repeat.set(13, 13);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, half * 2), new THREE.MeshToonMaterial({map: tex, gradientMap: TOON_RAMP}));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshBasicMaterial({color: new THREE.Color(t.fog).multiplyScalar(.7)}));
  outer.rotation.x = -Math.PI / 2; outer.position.y = -.05; outer.receiveShadow = true; g.add(outer);
  // walls: barrier blocks with posts, hazard trim and a glowing strip
  const wm = mat(t.wall), sm = mat(t.strip, {em: 2.2}), post = mat(new THREE.Color(t.wall).offsetHSL(0, 0, .04).getHex());
  const haz = new THREE.MeshToonMaterial({map: hazardTex(), gradientMap: TOON_RAMP}); haz.map.repeat.set(20, 1);
  for (const [x, z, w, d] of [[0, -half - .6, half * 2 + 2.4, 1.2], [0, half + .6, half * 2 + 2.4, 1.2], [-half - .6, 0, 1.2, half * 2 + 2.4], [half + .6, 0, 1.2, half * 2 + 2.4]]) {
    const wall = M(bx(w, 1.6, d), wm, x, .8, z); wall.receiveShadow = true; g.add(wall);
    const hz = M(bx(w + .02, .22, d + .02), haz, x, .2, z, false); g.add(hz);
    g.add(M(bx(w + .04, .1, d + .04), sm, x, 1.35, z, false));
    const n = Math.round(Math.max(w, d) / 4);
    for (let i = 0; i <= n; i++) { const k = i / n - .5; g.add(M(bx(1.4, 2.2, 1.4), post, w > d ? x + k * w : x, 1.1, w > d ? z : z + k * d)); g.add(M(bx(1.45, .12, 1.45), sm, w > d ? x + k * w : x, 2.25, w > d ? z : z + k * d, false)); }
  }
  // skyline (outside the arena, gives depth)
  const winCol = {docks: '#ffd27a', neon: '#ff6fe0', hive: '#9dff5a', lab: '#7fe8ff'}[themeId];
  const wtex = [windowsTex(winCol, .35), windowsTex(winCol, .2)];
  for (let i = 0; i < 46; i++) {
    const a = i / 46 * TAU + rand() * .1, r = 40 + rand() * 22, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (z > 30 && Math.abs(x) < 30) continue; // keep the camera side open
    if (themeId === 'hive') { const h = 8 + rand() * 18; const sp2 = M(cone(2 + rand() * 2, h, 7), mat(0x3a2440, {flat: 1}), x, h / 2 - .5, z); g.add(sp2); if (rand() < .5) g.add(M(sp(.8 + rand(), 12, 8), mat(0x9dff5a, {em: 1.2}), x, h * .6, z, false)); continue; }
    const w = 4 + rand() * 6, h = 6 + rand() * (themeId === 'neon' ? 26 : 16), d = 4 + rand() * 6;
    const tx2 = wtex[i % 2].clone(); tx2.needsUpdate = true; tx2.wrapS = tx2.wrapT = THREE.RepeatWrapping; tx2.repeat.set(Math.max(1, w / 4), Math.max(1, h / 8));
    const bm = new THREE.MeshToonMaterial({color: new THREE.Color(t.wall).offsetHSL(0, 0, -.05), gradientMap: TOON_RAMP, emissive: new THREE.Color(0xffffff), emissiveMap: tx2, emissiveIntensity: .9});
    const b = M(bx(w, h, d), bm, x, h / 2, z, false); b.rotation.y = rand(); g.add(b);
    if (themeId === 'neon' && rand() < .4) g.add(M(bx(w * .8, 1.2, .2), mat([0xff4fd8, 0x3dfcff, 0xffe14d][i % 3], {em: 2.5}), x, h * .7, z + d / 2 + .1, false));
    if (themeId === 'docks' && i % 9 === 0) { const cr = new THREE.Group(); cr.position.set(x, 0, z); cr.add(M(bx(.8, 18, .8), mat(0xd08a2a), 0, 9, 0)); cr.add(M(bx(14, .8, .8), mat(0xd08a2a), 4, 18, 0)); cr.add(M(sp(.3), mat(0xff3d3d, {em: 3}), 11, 18.6, 0, false)); g.add(cr); }
  }
  const occupied = [];
  if (opts && opts.clear) occupied.push(...opts.clear);
  const free = (x, z, r) => Math.hypot(x, z) > 7 && occupied.every(o => Math.hypot(o.x - x, o.z - z) > o.r + r + 2.2) && Math.abs(x) < half - r - 2 && Math.abs(z) < half - r - 2;
  const place = (r, fn, tries = 80) => { for (let i = 0; i < tries; i++) { const x = (rand() * 2 - 1) * (half - 4), z = (rand() * 2 - 1) * (half - 4); if (free(x, z, r)) { occupied.push({x, z, r}); fn(x, z); return true; } } return false; };
  const addObs = o => obs.push(o);
  /* ---- floor features ---- */
  const addPadPair = () => {
    const pts = []; for (let k = 0; k < 2; k++) place(1.6, (x, z) => pts.push({x, z}));
    if (pts.length < 2 || Math.hypot(pts[0].x - pts[1].x, pts[0].z - pts[1].z) < 14) return;
    pts.forEach((p, k) => {
      const pg = new THREE.Group(); pg.position.set(p.x, 0, p.z); g.add(pg);
      pg.add(M(cy(1.3, 1.45, .2, 24), mat(0x2a2f3c), 0, .1, 0));
      const top = M(new THREE.CircleGeometry(1.2, 32), new THREE.MeshBasicMaterial({map: padTex('#3dfcff'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}), 0, .22, 0, false); top.rotation.x = -Math.PI / 2;
      top.rotation.z = Math.atan2(pts[1 - k].x - p.x, pts[1 - k].z - p.z) + Math.PI; pg.add(top);
      const ringM = M(tor(1.25, .05), glow(0x3dfcff), 0, .25, 0, false); ringM.rotation.x = Math.PI / 2; pg.add(ringM);
      animated.push(dt => { ringM.scale.setScalar(1 + (performance.now() / 600 % 1) * .3); ringM.material.opacity = 1 - (performance.now() / 600 % 1); });
      zones.push({type: 'jump', x: p.x, z: p.z, r: 1.1, to: pts[1 - k], mesh: pg});
    });
  };
  const addSlow = (col, label, amt) => place(2.4, (x, z) => {
    const r = 1.8 + rand() * 1.2;
    const m = M(new THREE.CircleGeometry(r, 28), mat(col, {em: .5, op: .8}), x, .03, z, false); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m);
    for (let k = 0; k < 5; k++) { const b = M(sp(.12 + rand() * .15, 10, 8), mat(new THREE.Color(col).offsetHSL(0, 0, .15).getHex(), {em: .6}), x + (rand() - .5) * r, .05, z + (rand() - .5) * r, false); b.scale.y = .4; g.add(b); }
    zones.push({type: 'slow', x, z, r, amt, label});
  });
  const addAcid = () => place(2.2, (x, z) => {
    const r = 1.6 + rand() * .8;
    const m = M(new THREE.CircleGeometry(r, 28), mat(0x9dff2a, {em: 1.2, op: .85}), x, .04, z, false); m.rotation.x = -Math.PI / 2; g.add(m);
    const bub = []; for (let k = 0; k < 4; k++) { const b = M(sp(.12, 8, 6), glow(0xc8ff6a, .8), x, .1, z, false); g.add(bub[k] = b); }
    animated.push(() => { const tt = performance.now() / 1000; bub.forEach((b, k) => { const ph = (tt * .7 + k * .25) % 1; b.position.set(x + Math.cos(k * 2 + tt * .3) * r * .5, .1 + ph * .5, z + Math.sin(k * 2) * r * .5); b.material.opacity = 1 - ph; }); });
    zones.push({type: 'acid', x, z, r, dps: 18});
  });
  const addBoost = () => place(2.6, (x, z) => {
    const ang = rand() < .5 ? 0 : Math.PI / 2, len = 6, wd = 1.6;
    const tx2 = chevronTex('#ffe14d'); tx2.repeat.set(len / 1.2, 1);
    const m = M(new THREE.PlaneGeometry(len, wd), new THREE.MeshBasicMaterial({map: tx2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}), x, .04, z, false);
    m.rotation.set(-Math.PI / 2, 0, -ang); g.add(m);
    const base = M(new THREE.PlaneGeometry(len + .2, wd + .2), mat(0x1a1a22), x, .02, z, false); base.rotation.set(-Math.PI / 2, 0, -ang); g.add(base);
    animated.push(dt => { tx2.offset.x -= dt * 1.5; });
    zones.push({type: 'boost', x, z, hw: ang ? wd / 2 : len / 2, hd: ang ? len / 2 : wd / 2, dx: Math.cos(ang), dz: Math.sin(ang)});
  });
  const addShock = () => place(2.4, (x, z) => {
    const sz2 = 3.6, tx2 = gridTex('#3dfcff'); tx2.repeat.set(3, 3);
    const m = M(new THREE.PlaneGeometry(sz2, sz2), new THREE.MeshBasicMaterial({map: tx2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: 0x3dfcff}), x, .04, z, false);
    m.rotation.x = -Math.PI / 2; g.add(m);
    const zn = {type: 'shock', x, z, hw: sz2 / 2, hd: sz2 / 2, on: false, t: rand() * 3, mesh: m, dps: 30};
    animated.push(dt => { zn.t += dt; zn.on = zn.t % 4 > 2.4; m.material.color.setHex(zn.on ? 0xffffff : 0x1a6a7a); m.material.opacity = zn.on ? .9 + Math.random() * .1 : .5; });
    zones.push(zn);
  });
  /* ---- designed layout from real street props (mirrored at random) ---- */
  let laid = 0;
  if (typeof arenaLayout === 'function' && ASSETS.gltf.pr_container) {
    const mx = rand() < .5 ? -1 : 1, stacks = {}, pre = occupied.slice();
    const okSpot = (x, z, r) => Math.hypot(x, z) > 6.5 + r && pre.every(o => Math.hypot(o.x - x, o.z - z) > o.r + r + 1.5);
    for (const [name, size, x0, z0, rot0, o = {}] of arenaLayout(themeId)) {
      const x = x0 * mx, z = z0, rot = mx < 0 ? Math.PI - rot0 : rot0;
      if (!o.stack && !okSpot(x, z, o.round || 1)) continue;   // keep mission zones clear
      const p = streetProp(name, size, o.h); if (!p) continue;
      p.obj.rotation.y = rot;
      if (o.stack) { const key = Math.round(x) + ',' + Math.round(z); if (!stacks[key]) continue; p.obj.position.set(x, stacks[key], z); p.obj.rotation.y = rot + (rand() - .5) * .1; g.add(p.obj); continue; }
      p.obj.position.set(x, 0, z); g.add(p.obj); laid++;
      stacks[Math.round(x) + ',' + Math.round(z)] = p.h;
      const swap = Math.abs(Math.sin(rot)) > .5, hw = (swap ? p.hd : p.hw) * .92, hd = (swap ? p.hw : p.hd) * .92;
      if (o.round) addObs({x, z, r: o.round}); else addObs({x, z, hw, hd});
      occupied.push({x, z, r: o.round || Math.max(hw, hd) * .8});
    }
  }
  const few = laid > 6;   // a designed layout is in: fewer random props
  addPadPair(); addPadPair();
  if (themeId === 'docks') { addSlow(0x1a1410, 'oil', .45); addSlow(0x1a1410, 'oil', .45); addBoost(); }
  if (themeId === 'neon') { addBoost(); addBoost(); addSlow(0x5a1a8a, 'goo', .45); }
  if (themeId === 'hive') { addSlow(0x5a8a2a, 'goo', .5); addSlow(0x5a8a2a, 'goo', .5); addAcid(); addAcid(); }
  if (themeId === 'lab') { addShock(); addShock(); addSlow(0x9ad9ff, 'cryo', .4); addBoost(); }
  /* ---- props ---- */
  if (themeId === 'docks') {
    const cols = ['#b8432f', '#2f6cb8', '#2f8a4f', '#d08a2a', '#6a6f7a'];
    for (let i = 0; i < (few ? 1 : 6); i++) place(3.3, (x, z) => {
      const rot = rand() < .5, c = new THREE.Group(); c.position.set(x, 0, z); if (rot) c.rotation.y = Math.PI / 2;
      const tx2 = containerTex(cols[i % cols.length]); const cm = new THREE.MeshToonMaterial({map: tx2, gradientMap: TOON_RAMP});
      c.add(M(bx(6, 2.6, 2.4), cm, 0, 1.3, 0)); c.add(M(bx(6.05, .12, 2.45), mat(0x22252c), 0, 2.62, 0));
      for (const ex of [-2.95, 2.95]) c.add(M(bx(.12, 2.6, 2.45), mat(0x22252c), ex, 1.3, 0));
      inkify(c, .03); c.traverse(m => m.isMesh && (m.receiveShadow = true)); g.add(c);
      addObs(rot ? {x, z, hw: 1.25, hd: 3.05} : {x, z, hw: 3.05, hd: 1.25});
    });
    for (let i = 0; i < (few ? 4 : 7); i++) place(.9, (x, z) => { const cm = new THREE.MeshToonMaterial({map: crateTex(), gradientMap: TOON_RAMP}); const c = M(bx(1.4, 1.4, 1.4), cm, x, .7, z); c.rotation.y = rand() * .5; inkify(c, .02); g.add(c); if (rand() < .5) { const c2 = M(bx(.9, .9, .9), cm, x + .1, 1.85, z); c2.rotation.y = rand(); g.add(c2); } addObs({x, z, r: .95}); });
    for (let i = 0; i < 4; i++) place(.4, (x, z) => { g.add(M(cy(.1, .14, 4.2, 10), mat(0x3a3f4a), x, 2.1, z)); g.add(M(bx(.9, .15, .3), mat(0x3a3f4a), x + .35, 4.2, z)); g.add(M(sp(.22, 12, 8), mat(0xffe2a0, {em: 3}), x + .7, 4.05, z, false)); const pl = M(new THREE.CircleGeometry(2.6, 24), glow(0xffd27a, .12), x + .7, .05, z, false); pl.rotation.x = -Math.PI / 2; g.add(pl); addObs({x, z, r: .35}); });
  } else if (themeId === 'neon') {
    const nc = [0xff4fd8, 0x3dfcff, 0xffe14d, 0x8a5cff];
    for (let i = 0; i < 6; i++) place(1, (x, z) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.add(M(cy(.8, .95, 4.5, 16), mat(0x2a2244), 0, 2.25, 0)); for (let k = 0; k < 3; k++) p.add(M(cy(.83, .83, .14, 16), mat(nc[i % 4], {em: 2.6}), 0, 1 + k * 1.3, 0, false)); inkify(p, .03); g.add(p); const pl = M(new THREE.CircleGeometry(2.4, 24), glow(nc[i % 4], .15), x, .05, z, false); pl.rotation.x = -Math.PI / 2; g.add(pl); addObs({x, z, r: .95}); });
    for (let i = 0; i < (few ? 1 : 4); i++) place(2.4, (x, z) => {
      const car = new THREE.Group(); car.position.set(x, 0, z); const rot = rand() < .5; if (rot) car.rotation.y = Math.PI / 2;
      const col = [0xb8243a, 0x2448b8, 0x2a2a2a, 0xd8d8d8][i % 4];
      car.add(P(cap(.55, 2.9, 12), mat(col), [0, .62, 0], [1, .55, 1.55], [0, 0, Math.PI / 2]));
      car.add(P(cap(.5, 1.2, 12), mat(0x1a2a3a), [-.2, 1.1, 0], [1, .6, 1.3], [0, 0, Math.PI / 2]));
      for (const sx of [-1.25, 1.25]) for (const sz of [-.8, .8]) car.add(P(cy(.33, .33, .26, 14), mat(0x111), [sx, .33, sz], null, [Math.PI / 2, 0, 0]));
      car.add(M(bx(.05, .14, 1.2), mat(0xfff2c0, {em: 3}), 2.02, .72, 0, false)); car.add(M(bx(.05, .12, 1.2), mat(0xff2020, {em: 3}), -2.02, .72, 0, false));
      inkify(car, .03); g.add(car); addObs(rot ? {x, z, hw: .95, hd: 2.05} : {x, z, hw: 2.05, hd: .95});
    });
    for (let i = 0; i < 4; i++) place(.7, (x, z) => { const v = new THREE.Group(); v.position.set(x, 0, z); v.add(M(bx(1.1, 2, .8), mat(0x2a2a3a), 0, 1, 0)); v.add(M(bx(.9, 1.2, .05), mat(nc[(i + 1) % 4], {em: 1.8}), 0, 1.2, .42, false)); inkify(v, .02); g.add(v); addObs({x, z, hw: .6, hd: .45}); });
  } else if (themeId === 'hive') {
    for (let i = 0; i < 7; i++) place(1.2, (x, z) => { const h = 2.5 + rand() * 3; const sp2 = M(cone(1.1, h, 7), mat(0x4a2e52, {flat: 1}), x, h / 2, z); inkify(sp2, .03); g.add(sp2); g.add(M(sp(.25, 10, 8), mat(0x9dff5a, {em: 2}), x, h * .55, z + .5, false)); addObs({x, z, r: 1.05}); });
    for (let i = 0; i < 6; i++) place(.9, (x, z) => { for (let k = 0; k < 4; k++) { const e = M(sp(.35, 14, 10), mat(0x9dff5a, {em: .9, op: .85}), x + Math.cos(k * 1.7) * .4, .4, z + Math.sin(k * 1.7) * .4); e.scale.y = 1.35; g.add(e); } addObs({x, z, r: .85}); });
    for (let i = 0; i < 5; i++) place(.9, (x, z) => { const r2 = M(ico(.9 + rand() * .4, 0), mat(0x5a4a5e, {flat: 1}), x, .5, z); r2.rotation.set(rand(), rand(), rand()); inkify(r2, .03); g.add(r2); addObs({x, z, r: .9}); });
  } else {
    for (let i = 0; i < 7; i++) place(.9, (x, z) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.add(M(bx(1.6, 1.1, 1.2), mat(0x45525a), 0, .55, 0)); c.add(M(bx(1.2, .6, .05), mat(0x3dfcff, {em: 1.6}), 0, 1.0, .62, false)); c.children[1].rotation.x = -.5; inkify(c, .02); g.add(c); addObs({x, z, hw: .8, hd: .6}); });
    for (let i = 0; i < 4; i++) place(1, (x, z) => { const tk = new THREE.Group(); tk.position.set(x, 0, z); tk.add(M(cy(.75, .75, .3, 16), mat(0x45525a), 0, .15, 0)); tk.add(M(cy(.7, .7, 2.8, 16), mat(0x9ad9ff, {op: .35}), 0, 1.7, 0)); const spec = M(cap(.3, .6, 10), mat(0x7dff5a, {em: 1.2}), 0, 1.6, 0); tk.add(spec); tk.add(M(cy(.75, .75, .3, 16), mat(0x45525a), 0, 3.2, 0)); g.add(tk); animated.push(() => spec.rotation.y += .01); addObs({x, z, r: .78}); });
  }
  /* ---- real sci-fi kit props ---- */
  if (typeof kitProp === 'function' && ASSETS.ready) {
    const KIT = {docks: [['cargo_A_stacked', 2.6, 3], ['spacetruck', 4, 1], ['cargo_B', 1.8, 2], ['lights', 1.6, 2]],
      neon: [['containers_A', 3, 2], ['lights', 1.6, 3], ['spacetruck', 4, 1], ['cargo_A', 1.8, 2]],
      hive: [['rocks_A', 3, 3], ['rocks_B', 2.6, 2], ['lander_A', 4, 1], ['rock_A', 1.6, 3]],
      lab: [['basemodule_A', 4.5, 1], ['drill_structure', 3, 1], ['solarpanel', 2.6, 2], ['cargodepot_A', 3.4, 1], ['lights', 1.6, 2]]}[themeId] || [];
    for (const [name, size, n] of KIT) for (let i = 0; i < (few ? Math.max(1, n - 1) : n); i++) place(size * .62, (x, z) => {
      const p = kitProp(name, size); if (!p) return;
      const rot = (rand() * 4 | 0) * Math.PI / 2; p.obj.position.set(x, 0, z); p.obj.rotation.y = rot; g.add(p.obj);
      const swap = Math.abs(Math.sin(rot)) > .5, hw = (swap ? p.hd : p.hw) * .9, hd = (swap ? p.hw : p.hd) * .9;
      if (name !== 'lights' && name !== 'solarpanel') addObs({x, z, hw, hd}); else addObs({x, z, r: .4});
    });
  }
  for (let i = 0; i < 5; i++) place(.6, (x, z) => {
    const b = new THREE.Group(); b.position.set(x, 0, z);
    const hz2 = hazardTex().clone(); hz2.needsUpdate = true; hz2.repeat.set(2, 1);
    b.add(M(cy(.45, .45, 1.1, 16), mat(0xc8322a), 0, .55, 0)); b.add(M(cy(.46, .46, .2, 16), new THREE.MeshToonMaterial({map: hz2, gradientMap: TOON_RAMP}), 0, .62, 0));
    b.add(M(cy(.47, .47, .05, 16), mat(0x7a1a14), 0, .2, 0)); b.add(M(cy(.47, .47, .05, 16), mat(0x7a1a14), 0, 1.0, 0));
    inkify(b, .02); g.add(b); const bo = {x, z, r: .5, barrel: true, hp: 25, mesh: b}; obs.push(bo); barrels.push(bo);
  });
  g.traverse(c => { if (c.isMesh && c !== floor && !c.userData.isInk) c.receiveShadow = true; });
  return {group: g, obstacles: obs, barrels, zones, half, theme: t, anim: animated};
}
