'use strict';
/* =========================================================
   ARMOUR LOOKS: every armour is a visible 3D set on the hero.
   Pieces: helmet, shoulders, chest, back, gauntlets, greaves, aura.
   All original designs built from shapes.
   ========================================================= */
const ARMOR_LOOK = {
  hoodie:     {main: 0x3d4a66, glow: 0x9fb3ff, helm: 'hood', chest: 'pocket'},
  vest:       {main: 0x4f5b3a, glow: 0xffd23f, chest: 'vest', shoulders: 'pads'},
  tracksuit:  {main: 0x223a7a, glow: 0xffffff, chest: 'stripes', boots: 'glow'},
  riot:       {main: 0x2a2f3d, glow: 0x3dfcff, helm: 'visor', shoulders: 'plate', gaunt: 'plate', chest: 'plate'},
  runner:     {main: 0x1f8a7a, glow: 0x7dffea, helm: 'band', back: 'fins', boots: 'glow'},
  hazmat:     {main: 0xd9b829, glow: 0x9dff5a, helm: 'dome', back: 'tanks', gaunt: 'plate'},
  bomber:     {main: 0x5a3a22, glow: 0xffa23a, chest: 'collar', shoulders: 'pads', back: 'bombs'},
  phantom:    {main: 0x2b1d4a, glow: 0xc77dff, helm: 'hood', back: 'cape', aura: 'wisps'},
  juggernaut: {main: 0x6b6f7a, glow: 0xff6b3d, helm: 'heavy', shoulders: 'big', chest: 'plate', gaunt: 'big', boots: 'greaves'},
  medic:      {main: 0xe8eef7, glow: 0x4cd97b, helm: 'visor', back: 'medpack', shoulders: 'cross', aura: 'halo'},
  ninja:      {main: 0x161616, glow: 0xff3d3d, helm: 'mask', back: 'blades', gaunt: 'wraps'},
  dragon:     {main: 0x8a1f2f, glow: 0xffa23a, helm: 'horns', shoulders: 'spikes', chest: 'scales', back: 'dragonwings', gaunt: 'claws', boots: 'greaves'},
  titan:      {main: 0x8a6a1f, glow: 0xffe14d, helm: 'crown', shoulders: 'big', chest: 'core', back: 'halo', gaunt: 'big', boots: 'greaves'},
  aurora:     {main: 0x3fd0c9, glow: 0x9dfff5, helm: 'visor', shoulders: 'crystal', back: 'energywings', aura: 'crystals', chest: 'core'},
  couture:    {main: 0x111111, glow: 0xffd23f, helm: 'shades', chest: 'chains', back: 'cape', shoulders: 'fur'},
  crystal:    {main: 0x6fd8ff, glow: 0xbff4ff, helm: 'crystalcrown', shoulders: 'crystal', chest: 'core', back: 'crystalfins', gaunt: 'crystal', aura: 'crystals', boots: 'greaves'},
  void:       {main: 0x1c0b2e, glow: 0xc23dff, helm: 'horns', shoulders: 'spikes', chest: 'core', back: 'tendrils', gaunt: 'claws', aura: 'wisps'},
  xeno:       {main: 0x2f5a2a, glow: 0x9dff5a, helm: 'xeno', shoulders: 'bio', chest: 'ribs', back: 'spines', gaunt: 'bio'},
  prism:      {main: 0xb8a6ff, glow: 0xffffff, helm: 'crystalcrown', shoulders: 'crystal', back: 'energywings', chest: 'core', aura: 'prisms'},
  champion:   {main: 0xc8962a, glow: 0xfff0a0, helm: 'crown', shoulders: 'big', chest: 'core', back: 'starwings', gaunt: 'big', boots: 'greaves', aura: 'halo'},
  starforged: {main: 0x1a2a5a, glow: 0x7fb4ff, helm: 'visor', shoulders: 'big', chest: 'core', back: 'starwings', gaunt: 'plate', boots: 'greaves', aura: 'crystals'},
};
function dressArmor(P, id, female) {
  const L = ARMOR_LOOK[id]; if (!L) return;
  const main = mat(L.main), dark = mat(new THREE.Color(L.main).multiplyScalar(.55).getHex()), gl = mat(L.glow, {em: 2}), light = mat(new THREE.Color(L.main).lerp(new THREE.Color(0xffffff), .35).getHex());
  const cry = new THREE.MeshStandardMaterial({color: new THREE.Color(L.main).multiplyScalar(.75), metalness: .2, roughness: .08, emissive: new THREE.Color(L.glow), emissiveIntensity: .22, flatShading: true, transparent: true, opacity: .9});
  const oct = (r) => new THREE.OctahedronGeometry(r, 0), head = P.head, body = P.body, sx = female ? .33 : .38;
  const shard = (parent, x, y, z, h, w, rx, rz, m = cry) => { const o = P_(oct(1), m, [x, y, z], [w, h, w], [rx, 0, rz]); parent.add(o); return o; };
  function P_(g, m, p, s, r) { const o = new THREE.Mesh(g, m); o.position.set(...p); if (s) o.scale.set(...s); if (r) o.rotation.set(...r); o.castShadow = true; return o; }
  /* helmets */
  switch (L.helm) {
    case 'hood': head.add(P_(new THREE.SphereGeometry(.34, 20, 14, 0, TAU, 0, Math.PI * .62), main, [0, .02, -.05], [1, 1.05, 1.05], [-.35, 0, 0])); break;
    case 'visor': head.add(P_(new THREE.SphereGeometry(.3, 20, 12, 0, TAU, 0, Math.PI * .5), main, [0, .04, -.02])); head.add(P_(new THREE.TorusGeometry(.24, .045, 8, 20, Math.PI * .9), gl, [0, .04, .06], null, [0, 0, Math.PI * 1.05])); break;
    case 'band': head.add(P_(new THREE.TorusGeometry(.28, .035, 8, 24), gl, [0, .12, -.01], [1, 1, 1], [Math.PI / 2 - .15, 0, 0])); break;
    case 'dome': head.add(P_(new THREE.SphereGeometry(.42, 20, 14), mat(0xbfe8ff, {op: .35}), [0, .02, 0])); head.add(P_(new THREE.TorusGeometry(.4, .05, 8, 24), main, [0, -.2, 0], null, [Math.PI / 2, 0, 0])); break;
    case 'heavy': head.add(P_(new THREE.SphereGeometry(.33, 18, 12, 0, TAU, 0, Math.PI * .58), main, [0, .03, -.02], [1.1, 1, 1.1])); head.add(P_(bx(.42, .07, .1), gl, [0, .02, .26])); head.add(P_(bx(.12, .2, .12), dark, [0, .3, 0])); break;
    case 'horns': for (const s of [-1, 1]) { head.add(P_(new THREE.ConeGeometry(.06, .45, 8), dark, [s * .2, .3, -.05], null, [-.4, 0, -s * .6])); head.add(P_(new THREE.ConeGeometry(.04, .22, 8), gl, [s * .33, .52, -.15], null, [-.6, 0, -s * .9])); } head.add(P_(new THREE.SphereGeometry(.3, 18, 10, 0, TAU, 0, Math.PI * .45), main, [0, .06, -.03])); break;
    case 'crown': for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.4; head.add(P_(new THREE.ConeGeometry(.04, .2 + (i === 3 ? .12 : 0), 6), gl, [Math.sin(a) * .26, .32, Math.cos(a) * .2 - .03], null, [Math.cos(a) * .2, 0, -Math.sin(a) * .3])); } head.add(P_(new THREE.TorusGeometry(.27, .03, 6, 24), main, [0, .24, -.02], null, [Math.PI / 2, 0, 0])); break;
    case 'crystalcrown': for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 3, h = .18 + (1 - Math.abs(i / 8 - .5) * 2) * .3; shard(head, Math.sin(a) * .25, .3 + h * .4, Math.cos(a) * .18 - .05, h, .06, Math.cos(a) * .25, -Math.sin(a) * .5); } head.add(P_(new THREE.TorusGeometry(.28, .025, 6, 24), gl, [0, .2, -.02], null, [Math.PI / 2 - .1, 0, 0])); break;
    case 'mask': head.add(P_(new THREE.SphereGeometry(.285, 20, 12, Math.PI * 1.1, Math.PI * .8, Math.PI * .5, Math.PI * .35), main, [0, 0, 0])); head.add(P_(new THREE.TorusGeometry(.28, .03, 6, 24), gl, [0, .14, 0], null, [Math.PI / 2, 0, 0])); for (const s of [-1, 1]) head.add(P_(bx(.04, .25, .02), gl, [s * .1, .14, -.3], null, [.5, 0, s * .4])); break;
    case 'shades': head.add(P_(bx(.4, .07, .04), mat(0x050505), [0, .03, .26])); head.add(P_(bx(.42, .015, .045), gl, [0, .07, .265])); break;
    case 'xeno': head.add(P_(new THREE.SphereGeometry(.32, 18, 12, 0, TAU, 0, Math.PI * .55), main, [0, .05, -.1], [1, 1, 1.5])); for (let i = 0; i < 4; i++) head.add(P_(new THREE.ConeGeometry(.04, .18, 6), gl, [0, .3 - i * .05, -.2 - i * .1], null, [-1, 0, 0])); break;
  }
  /* shoulders */
  for (const s of [-1, 1]) {
    const x = s * sx, y = 1.52;
    switch (L.shoulders) {
      case 'pads': body.add(P_(new THREE.SphereGeometry(.17, 14, 10), main, [x, y, 0], [1.2, .7, 1.1])); break;
      case 'plate': body.add(P_(new THREE.SphereGeometry(.2, 16, 10, 0, TAU, 0, Math.PI / 2), main, [x, y - .02, 0], [1.3, .9, 1.2], [0, 0, -s * .3])); body.add(P_(bx(.05, .04, .3), gl, [x + s * .08, y + .1, 0], null, [0, 0, -s * .3])); break;
      case 'big': body.add(P_(new THREE.SphereGeometry(.26, 16, 10, 0, TAU, 0, Math.PI / 2), main, [x + s * .05, y, 0], [1.3, 1, 1.25], [0, 0, -s * .35])); body.add(P_(new THREE.SphereGeometry(.2, 14, 8, 0, TAU, 0, Math.PI / 2), dark, [x + s * .1, y + .1, 0], [1.2, .7, 1.1], [0, 0, -s * .35])); body.add(P_(new THREE.SphereGeometry(.05, 8, 6), gl, [x + s * .2, y + .14, .18])); break;
      case 'spikes': body.add(P_(new THREE.SphereGeometry(.18, 14, 10), main, [x, y, 0], [1.2, .8, 1.1])); for (let i = 0; i < 3; i++) body.add(P_(new THREE.ConeGeometry(.045, .3, 6), dark, [x + s * .05, y + .15, (i - 1) * .11], null, [0, 0, -s * .5])); break;
      case 'crystal': body.add(P_(new THREE.SphereGeometry(.17, 14, 10), main, [x, y, 0], [1.2, .75, 1.1])); for (let i = 0; i < 4; i++) shard(body, x + s * (.06 + i * .03), y + .12 + (i % 2) * .06, (i - 1.5) * .09, .18 + (i % 2) * .1, .055, 0, -s * (.5 + i * .12)); break;
      case 'cross': body.add(P_(new THREE.SphereGeometry(.16, 14, 10), main, [x, y, 0], [1.2, .7, 1.1])); body.add(P_(bx(.03, .1, .03), mat(0xff3d3d, {em: .8}), [x + s * .16, y, .03])); body.add(P_(bx(.03, .03, .1), mat(0xff3d3d, {em: .8}), [x + s * .16, y, .03])); break;
      case 'fur': body.add(P_(new THREE.IcosahedronGeometry(.17, 1), mat(0xe8dcc6, {flat: 1}), [x * .8, y + .02, -.04], [1.4, .8, 1.2])); break;
      case 'bio': for (let i = 0; i < 3; i++) body.add(P_(new THREE.SphereGeometry(.1 - i * .015, 10, 8), i ? gl : main, [x + s * i * .06, y + i * .05, (i - 1) * .06], [1.3, .7, 1])); break;
    }
  }
  /* chest */
  const cz = .2;
  switch (L.chest) {
    case 'pocket': body.add(P_(bx(.26, .1, .04), dark, [0, 1.12, cz])); break;
    case 'vest': body.add(P_(new THREE.CapsuleGeometry(.24, .2, 4, 12), main, [0, 1.25, 0], [female ? 1.1 : 1.24, 1, .84])); for (let i = 0; i < 3; i++) body.add(P_(bx(.08, .1, .03), dark, [(i - 1) * .1, 1.15, .22])); break;
    case 'stripes': for (const s of [-1, 1]) body.add(P_(bx(.03, .45, .03), gl, [s * .12, 1.25, .21])); break;
    case 'plate': body.add(P_(bx(.4, .3, .06), main, [0, 1.32, .2])); body.add(P_(bx(.3, .04, .065), gl, [0, 1.25, .21])); break;
    case 'collar': body.add(P_(new THREE.TorusGeometry(.2, .07, 8, 20), mat(0xe8dcc6, {flat: 1}), [0, 1.55, 0], [1.1, 1, 1], [Math.PI / 2, 0, 0])); break;
    case 'scales': for (let r = 0; r < 3; r++) for (let c = -2; c <= 2; c++) body.add(P_(new THREE.SphereGeometry(.05, 8, 6, 0, TAU, 0, Math.PI / 2), main, [c * .07 + (r % 2) * .035, 1.42 - r * .09, .22], [1, 1, .5], [Math.PI / 2 + .3, 0, 0])); break;
    case 'core': body.add(P_(new THREE.TorusGeometry(.09, .025, 8, 20), main, [0, 1.37, .23])); body.add(P_(oct(.07), cry, [0, 1.37, .25])); body.add(P_(new THREE.SphereGeometry(.05, 8, 6), glow(L.glow, .8), [0, 1.37, .27])); break;
    case 'chains': for (let i = 0; i < 2; i++) body.add(P_(new THREE.TorusGeometry(.14 + i * .05, .013, 6, 24, Math.PI), mat(0xffd23f, {em: .4}), [0, 1.5 - i * .05, .17], null, [0, 0, Math.PI])); body.add(P_(new THREE.CylinderGeometry(.04, .04, .015, 12), mat(0xffd23f, {em: .6}), [0, 1.28, .24], null, [Math.PI / 2, 0, 0])); break;
    case 'ribs': for (let i = 0; i < 4; i++) body.add(P_(new THREE.TorusGeometry(.16, .022, 6, 16, Math.PI), i % 2 ? gl : main, [0, 1.45 - i * .08, .12], [1, .8, 1], [0, 0, Math.PI])); break;
  }
  /* back */
  const back = new THREE.Group(); back.position.set(0, 1.35, -.3); body.add(back); P.back = back;
  switch (L.back) {
    case 'fins': for (const s of [-1, 1]) back.add(P_(bx(.03, .4, .2), gl, [s * .12, .1, -.05], null, [.3, 0, s * .3])); break;
    case 'tanks': for (const s of [-1, 1]) { back.add(P_(new THREE.CapsuleGeometry(.08, .3, 4, 10), main, [s * .1, 0, 0])); back.add(P_(new THREE.SphereGeometry(.04, 8, 6), gl, [s * .1, .25, 0])); } break;
    case 'bombs': for (let i = 0; i < 3; i++) back.add(P_(new THREE.SphereGeometry(.07, 10, 8), mat(0x3a3f2a), [(i - 1) * .13, -.15, .02])); break;
    case 'cape': { const c = P_(new THREE.PlaneGeometry(.6, 1.1, 1, 4), new THREE.MeshToonMaterial({color: L.main, gradientMap: TOON_RAMP, side: THREE.DoubleSide}), [0, -.45, -.02], null, [.12, 0, 0]); back.add(c); back.add(P_(bx(.6, .04, .04), gl, [0, .1, 0])); P.cape = c; break; }
    case 'medpack': back.add(P_(bx(.32, .3, .14), main, [0, 0, 0])); back.add(P_(bx(.04, .16, .02), mat(0xff3d3d, {em: 1}), [0, 0, -.08])); back.add(P_(bx(.16, .04, .02), mat(0xff3d3d, {em: 1}), [0, 0, -.08])); break;
    case 'blades': for (const s of [-1, 1]) back.add(P_(bx(.04, .9, .015), mat(0xcfd6e6), [s * .06, .05, -.02], null, [0, 0, s * .5])); back.add(P_(bx(.04, .04, .4), gl, [0, .05, 0])); break;
    case 'dragonwings': case 'energywings': case 'starwings': {
      const energy = L.back !== 'dragonwings';
      const wm = energy ? new THREE.MeshBasicMaterial({color: L.glow, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false}) : new THREE.MeshToonMaterial({color: L.main, gradientMap: TOON_RAMP, side: THREE.DoubleSide});
      const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(.9, .55); shape.lineTo(.75, .1); shape.lineTo(1.0, -.15); shape.lineTo(.6, -.2); shape.lineTo(.7, -.5); shape.lineTo(.25, -.25); shape.lineTo(0, -.1);
      const wg = new THREE.ShapeGeometry(shape); P.wings = [];
      for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * .1, .05, 0); w.rotation.y = s * .5; const m2 = new THREE.Mesh(wg, wm); m2.scale.set(s, 1, 1); w.add(m2); if (!energy) for (let i = 0; i < 3; i++) w.add(P_(new THREE.CylinderGeometry(.02, .02, .8, 6), dark, [s * .4, .1 - i * .15, .01], null, [0, 0, s * (1.0 - i * .35)])); if (L.back === 'starwings') for (let i = 0; i < 5; i++) w.add(P_(oct(.04), glow(0xffffff), [s * (.3 + i * .15), .2 - i * .05, .02])); back.add(w); P.wings.push(w); }
      back.add(P_(oct(.09), cry, [0, .05, 0])); break;
    }
    case 'halo': { const h = P_(new THREE.TorusGeometry(.35, .03, 8, 32), gl, [0, .55, -.05]); back.add(h); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; back.add(P_(new THREE.ConeGeometry(.03, .14, 5), gl, [Math.cos(a) * .42, .55 + Math.sin(a) * .42, -.05], null, [0, 0, a - Math.PI / 2])); } break; }
    case 'crystalfins': for (let i = 0; i < 5; i++) { const s2 = i - 2; shard(back, s2 * .1, .15 + (2 - Math.abs(s2)) * .12, -.02, .25 + (2 - Math.abs(s2)) * .12, .07, -.3, s2 * .3); } break;
    case 'tendrils': for (let i = 0; i < 4; i++) { const t = new THREE.Group(); t.position.set((i - 1.5) * .1, 0, 0); for (let j = 0; j < 4; j++) t.add(P_(new THREE.SphereGeometry(.05 - j * .008, 8, 6), j === 3 ? gl : main, [(i - 1.5) * j * .07, j * .14, -j * .08])); back.add(t); } break;
    case 'spines': for (let i = 0; i < 5; i++) back.add(P_(new THREE.ConeGeometry(.04, .22, 6), i % 2 ? gl : main, [0, .25 - i * .12, -.04], null, [-1.1, 0, 0])); break;
  }
  /* gauntlets & boots */
  for (const arm of [P.armL, P.armR]) {
    const el = arm.userData.elbow; if (!el || !L.gaunt) continue;
    if (L.gaunt === 'plate' || L.gaunt === 'big') { el.add(P_(new THREE.CylinderGeometry(.1, .085, .2, 12), main, [0, -.17, 0], L.gaunt === 'big' ? [1.3, 1, 1.3] : null)); el.add(P_(bx(.03, .16, .03), gl, [0, -.17, .1])); }
    if (L.gaunt === 'wraps') for (let i = 0; i < 3; i++) el.add(P_(new THREE.TorusGeometry(.075, .015, 6, 14), main, [0, -.08 - i * .06, 0], null, [Math.PI / 2, 0, 0]));
    if (L.gaunt === 'claws') { el.add(P_(new THREE.CylinderGeometry(.09, .08, .18, 10), main, [0, -.15, 0])); for (let i = -1; i <= 1; i++) el.add(P_(new THREE.ConeGeometry(.02, .16, 5), gl, [i * .04, -.4, .05], null, [Math.PI + .3, 0, 0])); }
    if (L.gaunt === 'crystal') { el.add(P_(new THREE.CylinderGeometry(.09, .08, .18, 10), main, [0, -.15, 0])); shard(el, 0, -.12, -.1, .16, .05, -.6, 0); shard(el, .06, -.18, -.08, .1, .04, -.5, .3); }
    if (L.gaunt === 'bio') el.add(P_(new THREE.SphereGeometry(.1, 10, 8), main, [0, -.15, 0], [1, 1.5, 1]));
  }
  if (L.boots) for (const hip of [P.legL, P.legR]) { const k = hip.userData.knee; if (!k) continue; if (L.boots === 'glow') k.add(P_(new THREE.TorusGeometry(.115, .02, 6, 16), gl, [0, -.36, .04], null, [Math.PI / 2, 0, 0])); else { k.add(P_(new THREE.CylinderGeometry(.12, .11, .3, 12), main, [0, -.25, 0])); k.add(P_(new THREE.ConeGeometry(.08, .16, 6), dark, [0, .02, .1], null, [-.3, 0, 0])); } }
  /* floating aura */
  if (L.aura) {
    const aura = new THREE.Group(); aura.position.y = 1.2; P.root.add(aura); P.aura = aura;
    if (L.aura === 'crystals' || L.aura === 'prisms') for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; const c = P_(oct(.08), L.aura === 'prisms' ? mat([0xff6bd5, 0x6bd5ff, 0xffe14d, 0x7dff8a, 0xc77dff][i], {em: 1.2, flat: 1}) : cry, [Math.cos(a) * .75, Math.sin(i * 2) * .3, Math.sin(a) * .75], [1, 1.8, 1]); aura.add(c); }
    if (L.aura === 'wisps') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; aura.add(P_(new THREE.SphereGeometry(.05, 8, 6), glow(L.glow, .8), [Math.cos(a) * .6, Math.sin(i) * .4, Math.sin(a) * .6])); }
    if (L.aura === 'halo') { aura.position.y = 2.35; const h = P_(new THREE.TorusGeometry(.2, .025, 8, 28), glow(L.glow), [0, 0, 0], null, [Math.PI / 2, 0, 0]); aura.add(h); }
  }
}
function animArmor(m, t, dt, moving) {
  if (m.aura) { m.aura.rotation.y += dt * 1.4; m.aura.children.forEach((c, i) => { c.rotation.y += dt * 2; c.position.y = Math.sin(t * 2 + i) * .25; }); }
  if (m.wings) m.wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (.5 + Math.sin(t * (moving ? 9 : 2.5)) * .2); });
  if (m.cape) m.cape.rotation.x = .12 + (moving ? .5 + Math.sin(t * 10) * .08 : Math.sin(t * 2) * .04);
}
