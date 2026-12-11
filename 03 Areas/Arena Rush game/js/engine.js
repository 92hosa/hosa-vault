'use strict';
/* =========================================================
   ENGINE: rendering, combat, enemies, bosses, game modes.
   ========================================================= */
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dst = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

let HEROLIGHT = null;
let R, SCN, CAM, SUN, HEMI, HUD, HX, W = 0, H = 0, DPR = 1, SAFE = {t: 0, l: 0, r: 0, b: 0};
let ARENA = null, G = null, ACTORS = null, FXG = null, PARTS = null, SMOKE = null;
const FLASHES = [];
const camPos = {x: 0, z: 0}, camShake = {v: 0};

/* ---------------- sound (all made in code) ---------------- */
let AC = null, MASTER = null, lastHitSnd = 0;
function unlockAudio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createGain(); MASTER.gain.value = .8; MASTER.connect(AC.destination); } catch (e) {} }
  if (AC && AC.state === 'suspended') AC.resume();
}
function tone(f, d = .08, type = 'square', v = .05, slide = 0, delay = 0) {
  if (!AC || !S.settings.sound) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + d + .02);
}
let NOISE = null;
function noise(d = .2, v = .08, lp = 3000, delay = 0) {
  if (!AC || !S.settings.sound) return;
  if (!NOISE) { const len = AC.sampleRate; NOISE = AC.createBuffer(1, len, AC.sampleRate); const ch = NOISE.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + delay, s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter();
  s.buffer = NOISE; f.type = 'lowpass'; f.frequency.value = lp;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f); f.connect(g); g.connect(MASTER); s.start(t, Math.random() * .5); s.stop(t + d + .02);
}
const SND = {
  shot(w) {
    if (w.beam) return; if (w.flame) { if (Math.random() < .3) noise(.12, .03, 900); return; }
    if (w.n) { noise(.18, .1, 1800); tone(90, .15, 'sine', .08, -40); return; }
    if (w.boom || w.orb) { tone(160, .25, 'sawtooth', .05, -100); noise(.2, .05, 1200); return; }
    if (w.pierce) { tone(1800, .2, 'sawtooth', .04, -1500); return; }
    if (w.chain) { tone(1200, .12, 'square', .03, 600); noise(.08, .03, 6000); return; }
    tone(700 + Math.random() * 120, .05, 'square', .022, -380); noise(.04, .03, 4000);
  },
  hit() { const n = performance.now(); if (n - lastHitSnd < 35) return; lastHitSnd = n; tone(420 + Math.random() * 80, .03, 'square', .015, -100); },
  kill() { noise(.12, .05, 1400); tone(180, .1, 'sine', .05, -100); },
  boom(big) { noise(big ? .9 : .5, big ? .22 : .14, 900); tone(70, big ? .7 : .4, 'sine', .18, -40); },
  coin(c) { tone(1100 + Math.min(c, 20) * 40, .05, 'triangle', .025, 300); },
  hurt() { tone(140, .2, 'sawtooth', .06, -60); },
  ui() { tone(660, .05, 'triangle', .04, 200); },
  levelUp() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .18, 'triangle', .06, 0, i * .09)); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .25, 'triangle', .06, 0, i * .12)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, .3, 'sawtooth', .04, 0, i * .18)); },
  roar() { tone(90, .9, 'sawtooth', .09, -50); noise(.9, .08, 500); },
  rarity(r) { const base = {C: 440, R: 523, E: 659, L: 784}[r]; [0, 4, 7, 12].forEach((s, i) => tone(base * Math.pow(2, s / 12), .25, 'triangle', .06, 0, i * .08)); },
};
/* simple background music made in code */
const MUSIC = {on: false, step: 0, next: 0, timer: null, intensity: 0};
function musicStart() {
  if (!AC || !S.settings.music || MUSIC.on) return;
  MUSIC.on = true; MUSIC.next = AC.currentTime + .1; MUSIC.step = 0;
  MUSIC.timer = setInterval(musicTick, 50);
}
function musicStop() { MUSIC.on = false; clearInterval(MUSIC.timer); }
const BASS = [55, 55, 65.4, 55, 73.4, 55, 65.4, 49];
function musicTick() {
  if (!AC || !S.settings.music) return;
  const spb = 60 / 128 / 2;
  while (MUSIC.next < AC.currentTime + .2) {
    const t = MUSIC.next, s = MUSIC.step % 32, inGame = G && !G.over;
    const v = inGame ? .055 : .03;
    if (s % 4 === 0) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .12); g.gain.setValueAtTime(v * 2.2, t); g.gain.exponentialRampToValueAtTime(.001, t + .15); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + .16); }
    if (inGame && s % 2 === 1) { const src = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); if (!NOISE) noise(.01, 0); src.buffer = NOISE; f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(v * .5, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); src.connect(f); f.connect(g); g.connect(MASTER); src.start(t, Math.random()); src.stop(t + .06); }
    if (s % 2 === 0) { const n = BASS[(s / 4 | 0) % 8], o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = n * (s % 8 === 6 ? 2 : 1); f.type = 'lowpass'; f.frequency.value = inGame ? 700 : 400; g.gain.setValueAtTime(v * .9, t); g.gain.exponentialRampToValueAtTime(.001, t + spb * 1.8); o.connect(f); f.connect(g); g.connect(MASTER); o.start(t); o.stop(t + spb * 2); }
    if (inGame && (s === 0 || s === 16) && MUSIC.step % 64 < 32) { [0, 3, 7].forEach(k => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = 220 * Math.pow(2, k / 12); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .35, t + .3); g.gain.exponentialRampToValueAtTime(.001, t + spb * 14); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + spb * 15); }); }
    MUSIC.next += spb; MUSIC.step++;
  }
}

/* ---------------- graphics setup ---------------- */
let COMPOSER = null, BLOOM = null, GRADE = null;
function initGfx() {
  const q = S.settings.quality;
  R = new THREE.WebGLRenderer({canvas: $('gl'), antialias: q !== 'low', powerPreference: 'high-performance'});
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.3;
  R.shadowMap.enabled = q !== 'low'; R.shadowMap.type = THREE.PCFSoftShadowMap;
  SCN = new THREE.Scene();
  CAM = new THREE.PerspectiveCamera(40, 1, .5, 220);
  HEMI = new THREE.HemisphereLight(0xffffff, 0x222222, 1); SCN.add(HEMI);
  SUN = new THREE.DirectionalLight(0xffffff, 2); SUN.castShadow = true;
  const sz = q === 'high' ? 2048 : 1024; SUN.shadow.mapSize.set(sz, sz);
  const sc = SUN.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 90;
  SUN.shadow.bias = -.0006; SUN.shadow.normalBias = .03; SCN.add(SUN); SCN.add(SUN.target);
  for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0xffaa55, 0, 12, 2); l.position.y = 1.5; SCN.add(l); FLASHES.push({l, t: 0, dur: 1, i: 0}); }
  HEROLIGHT = new THREE.PointLight(0xfff2dd, 60, 16, 1.6); SCN.add(HEROLIGHT);
  FXG = new THREE.Group(); SCN.add(FXG);
  ACTORS = new THREE.Group(); SCN.add(ACTORS);
  PARTS = new Particles(2500, true); SMOKE = new Particles(900, false);
  SCN.add(PARTS.points); SCN.add(SMOKE.points);
  HUD = $('hud'); HX = HUD.getContext('2d');
  if (q !== 'low' && THREE.EffectComposer) {
    // glow: bright parts (muzzle flashes, energy, crystals) bleed light like a real game
    COMPOSER = new THREE.EffectComposer(R);
    COMPOSER.addPass(new THREE.RenderPass(SCN, CAM));
    BLOOM = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), q === 'high' ? .55 : .4, .4, .96);
    COMPOSER.addPass(BLOOM);
    // arcade colour grade: richer colours, more punch, warm highlights / cool shadows
    GRADE = new THREE.ShaderPass({
      uniforms: {tDiffuse: {value: null}, sat: {value: 1.32}, con: {value: 1.12}, pop: {value: 0}},
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, con, pop; varying vec2 vUv;\n' +
        'void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.2126,.7152,.0722));\n' +
        ' vec3 g = mix(vec3(l), c.rgb, sat); g = (g - .18) * con + .18; g = max(g, 0.);\n' +
        ' g *= mix(vec3(.92,.98,1.1), vec3(1.08,1.0,.9), smoothstep(.05,.6,l));\n' +
        ' g += pop * vec3(1.,.85,.5) * .35; gl_FragColor = vec4(g, c.a); }'
    });
    COMPOSER.addPass(GRADE); COMPOSER.addPass(new THREE.OutputPass());
  }
  resize(); addEventListener('resize', resize);
  setupInput();
}
function resize() {
  W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
  const q = S.settings.quality, pr = Math.min(devicePixelRatio || 1, q === 'low' ? 1 : q === 'med' ? 1.5 : 2);
  R.setPixelRatio(pr); R.setSize(W, H, false);
  if (COMPOSER) { COMPOSER.setPixelRatio(pr); COMPOSER.setSize(W, H); if (BLOOM && S.settings.quality !== 'high') BLOOM.resolution.set(W / 2, H / 2); }
  CAM.aspect = W / H; CAM.updateProjectionMatrix();
  HUD.width = W * DPR; HUD.height = H * DPR;
  const cs = getComputedStyle($('safe'));
  SAFE = {t: parseFloat(cs.paddingTop) || 0, l: parseFloat(cs.paddingLeft) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0};
  const scale = pr * H / (2 * Math.tan(CAM.fov * Math.PI / 360));
  if (PARTS) { PARTS.mat.uniforms.scale.value = scale; SMOKE.mat.uniforms.scale.value = scale; }
}
function setTheme(t) {
  SCN.background = new THREE.Color(t.sky); SCN.fog = new THREE.Fog(t.fog, 34, 80);
  HEMI.color.set(t.hemi[0]); HEMI.groundColor.set(t.hemi[1]); HEMI.intensity = t.hemiI;
  SUN.color.set(t.sun); SUN.intensity = t.sunI;
  if (typeof moodTheme === 'function') moodTheme(t);
}
function flashLight(x, z, col, intensity, dur, y = 1.5) {
  let f = FLASHES[0]; for (const c of FLASHES) if (c.t <= 0) { f = c; break; }
  f.l.position.set(x, y, z); f.l.color.set(col); f.t = dur; f.dur = dur; f.i = intensity;
}

/* ---------------- particles (GPU points) ---------------- */
class Particles {
  constructor(max, additive) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.size = new Float32Array(max);
    this.vel = new Float32Array(max * 3); this.life = new Float32Array(max); this.maxLife = new Float32Array(max);
    this.s0 = new Float32Array(max); this.s1 = new Float32Array(max); this.a0 = new Float32Array(max); this.grav = new Float32Array(max); this.drag = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('rgba', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: {scale: {value: 400}},
      vertexShader: 'attribute float size; attribute vec4 rgba; varying vec4 vC; uniform float scale; void main(){ vC=rgba; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*scale/-mv.z; gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying vec4 vC; void main(){ vec2 c=gl_PointCoord-.5; float d=length(c); if(d>.5) discard; float a=smoothstep(.5,.05,d); gl_FragColor=vec4(vC.rgb, vC.a*a); }',
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false;
  }
  add(x, y, z, vx, vy, vz, life, s0, s1, c, a = 1, grav = 0, drag = 2) {
    if (this.n >= this.max) return; const i = this.n++;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.life[i] = this.maxLife[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.a0[i] = a; this.grav[i] = grav; this.drag[i] = drag;
    this.col[i * 4] = c.r; this.col[i * 4 + 1] = c.g; this.col[i * 4 + 2] = c.b; this.col[i * 4 + 3] = a; this.size[i] = s0;
  }
  copy(a, b) {
    for (let k = 0; k < 3; k++) { this.pos[a * 3 + k] = this.pos[b * 3 + k]; this.vel[a * 3 + k] = this.vel[b * 3 + k]; }
    for (let k = 0; k < 4; k++) this.col[a * 4 + k] = this.col[b * 4 + k];
    this.life[a] = this.life[b]; this.maxLife[a] = this.maxLife[b]; this.s0[a] = this.s0[b]; this.s1[a] = this.s1[b]; this.a0[a] = this.a0[b]; this.grav[a] = this.grav[b]; this.drag[a] = this.drag[b]; this.size[a] = this.size[b];
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) { this.n--; if (i < this.n) { this.copy(i, this.n); i--; } continue; }
      const k = this.life[i] / this.maxLife[i], dr = Math.exp(-this.drag[i] * dt);
      this.vel[i * 3] *= dr; this.vel[i * 3 + 2] *= dr; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * dr - this.grav[i] * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      if (this.pos[i * 3 + 1] < .05) { this.pos[i * 3 + 1] = .05; this.vel[i * 3 + 1] *= -.3; }
      this.size[i] = this.s1[i] + (this.s0[i] - this.s1[i]) * k;
      this.col[i * 4 + 3] = this.a0[i] * Math.min(1, k * 1.6);
    }
    this.geo.setDrawRange(0, this.n);
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.rgba.needsUpdate = true; this.geo.attributes.size.needsUpdate = true;
  }
  clear() { this.n = 0; this.geo.setDrawRange(0, 0); }
}
const C3 = h => new THREE.Color(h);
const COL = {fire: C3(0xffa23a), fire2: C3(0xffe27a), smoke: C3(0x2a2a30), white: C3(0xffffff), goo: C3(0x7dff5a), spark: C3(0xfff0b0), heal: C3(0x4cd97b), gold: C3(0xffd23f), purple: C3(0xc77dff), red: C3(0xff3d3d), dust: C3(0x8a8270)};
const WHITE_C = new THREE.Color(0xffffff), BRASS_C = new THREE.Color(0xe8b64a);
function burst(x, y, z, col, n, spd, life = .5, size = .25, up = 2, grav = 6, sys = PARTS) {
  const c = col.isColor ? col : C3(col);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = Math.random() * spd; sys.add(x, y, z, Math.cos(a) * s, Math.random() * up + up * .3, Math.sin(a) * s, life * rnd(.6, 1.2), size * rnd(.7, 1.3), size * .2, c, 1, grav, 2.5); }
}

/* ---------------- mesh pools for effects ---------------- */
const POOL = {};
function take(key, make) {
  const p = POOL[key] || (POOL[key] = []); let m = p.pop();
  if (!m) { m = make(); m.userData.pk = key; FXG.add(m); }
  m.visible = true; m.scale.set(1, 1, 1); m.rotation.set(0, 0, 0); return m;
}
function give(m) { if (!m || !m.visible) return; m.visible = false; if (m.userData.pk && POOL[m.userData.pk]) POOL[m.userData.pk].push(m); else if (m.parent) m.parent.remove(m); }
const ANIMS = [];
function anim(m, dur, fn) { ANIMS.push({m, t: 0, dur, fn}); }
function updateAnims(dt) {
  for (let i = ANIMS.length - 1; i >= 0; i--) {
    const a = ANIMS[i]; a.t += dt; const k = Math.min(1, a.t / a.dur);
    a.fn(a.m, k);
    if (k >= 1) { give(a.m); ANIMS.splice(i, 1); }
  }
}
const ringGeo = new THREE.RingGeometry(.86, 1, 48), discGeo = new THREE.CircleGeometry(1, 32), unitBox = new THREE.BoxGeometry(1, 1, 1), unitSphere = new THREE.SphereGeometry(1, 16, 12);
const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true);
function basicMat(col, op = 1, add = true) { return new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide}); }
function ring(x, z, r0, r1, col, dur, y = .08) {
  const m = take('ring', () => new THREE.Mesh(ringGeo, basicMat(0xffffff))); m.material.color.set(col); m.position.set(x, y, z); m.rotation.x = -Math.PI / 2;
  anim(m, dur, (o, k) => { const r = r0 + (r1 - r0) * k; o.scale.set(r, r, r); o.material.opacity = 1 - k; });
}
function flashSphere(x, y, z, r, col, dur) {
  const m = take('fsph', () => new THREE.Mesh(unitSphere, basicMat(0xffffff))); m.material.color.set(col); m.position.set(x, y, z);
  anim(m, dur, (o, k) => { const s = r * (.4 + k * .8); o.scale.set(s, s, s); o.material.opacity = (1 - k) * .9; });
}
function splat(x, z, col, r) {
  const m = take('splat', () => { const o = new THREE.Mesh(discGeo, new THREE.MeshBasicMaterial({color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false})); o.rotation.x = -Math.PI / 2; return o; });
  m.material.color.set(col); m.position.set(x, .03 + Math.random() * .01, z); m.rotation.x = -Math.PI / 2; const s = r * rnd(.8, 1.3); m.scale.set(s, s * rnd(.7, 1.1), s);
  anim(m, 9, (o, k) => { o.material.opacity = k < .8 ? .75 : .75 * (1 - (k - .8) / .2); });
}
function beamMesh() { return take('beam', () => new THREE.Mesh(unitBox, basicMat(0xffffff))); }
function zap(x1, z1, x2, z2, col) {
  let px = x1, pz = z1; const n = 4;
  for (let i = 1; i <= n; i++) {
    const k = i / n, nx = x1 + (x2 - x1) * k + (i < n ? rnd(-.5, .5) : 0), nz = z1 + (z2 - z1) * k + (i < n ? rnd(-.5, .5) : 0);
    const m = beamMesh(); m.material.color.set(col); const len = dst(px, pz, nx, nz);
    m.position.set((px + nx) / 2, 1.2, (pz + nz) / 2); m.scale.set(.07, .07, len); m.rotation.y = Math.atan2(nx - px, nz - pz);
    anim(m, .14, (o, k2) => { o.material.opacity = 1 - k2; });
    px = nx; pz = nz;
  }
}

/* ---------------- input ---------------- */
const IN = {move: null, aim: null, keys: {}, mouse: {x: 0, y: 0, down: false, used: false}, press: {ab1: 0, ab2: 0, nade: 0, ult: 0, swap: 0}, btnTouch: {}};
function layout() {
  const u = clamp(Math.min(W, H) / 400, .72, 1.15);
  const aim = {x: W - 110 * u - SAFE.r, y: H - 105 * u - SAFE.b};
  return {u, move: {x: 105 * u + SAFE.l, y: H - 105 * u - SAFE.b}, aim, R: 58 * u,
    btn: {ab1: {x: aim.x - 140 * u, y: aim.y + 28 * u, r: 31 * u}, ab2: {x: aim.x - 128 * u, y: aim.y - 58 * u, r: 31 * u}, nade: {x: aim.x - 78 * u, y: aim.y - 122 * u, r: 29 * u}, ult: {x: aim.x + 2 * u, y: aim.y - 150 * u, r: 36 * u},
      swap: {x: W / 2 + Math.min(260, W * .3) / 2 + 34 * u, y: H - SAFE.b - 26 * u, r: 24 * u}}};
}
function setupInput() {
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase(); IN.keys[k] = true;
    if (k === ' ' || k === '1') IN.press.ab1 = 1; if (k === 'f' || k === '2') IN.press.ab2 = 1; if (k === 'q') IN.press.nade = 1; if (k === 'e') IN.press.ult = 1; if (k === 'r' || k === 'tab') { IN.press.swap = 1; e.preventDefault(); }
    if (k === 'escape' || k === 'p') { if (G && !G.over) UI.togglePause(); }
  });
  addEventListener('keyup', e => { IN.keys[e.key.toLowerCase()] = false; });
  HUD.addEventListener('mousemove', e => { IN.mouse.x = e.clientX; IN.mouse.y = e.clientY; IN.mouse.used = true; });
  HUD.addEventListener('mousedown', e => { unlockAudio(); IN.mouse.down = true; IN.mouse.used = true; IN.mouse.x = e.clientX; IN.mouse.y = e.clientY; });
  addEventListener('mouseup', () => { IN.mouse.down = false; });
  const start = e => {
    e.preventDefault(); unlockAudio(); IN.mouse.used = false;
    const L = layout();
    for (const t of e.changedTouches) {
      const x = t.clientX, y = t.clientY;
      if (x < W * .45) { if (!IN.move) IN.move = {id: t.identifier, ox: x, oy: y, x, y}; continue; }
      let hitBtn = null; for (const k in L.btn) { const b = L.btn[k]; if (Math.hypot(x - b.x, y - b.y) < b.r + 12 * L.u) hitBtn = k; }
      if (hitBtn) { IN.press[hitBtn] = 1; IN.btnTouch[t.identifier] = hitBtn; continue; }
      if (!IN.aim) IN.aim = {id: t.identifier, ox: x, oy: y, x, y};
    }
  };
  const move = e => { e.preventDefault(); for (const t of e.changedTouches) for (const k of ['move', 'aim']) { const s = IN[k]; if (s && s.id === t.identifier) { s.x = t.clientX; s.y = t.clientY; } } };
  const end = e => { for (const t of e.changedTouches) { for (const k of ['move', 'aim']) { const s = IN[k]; if (s && s.id === t.identifier) IN[k] = null; } delete IN.btnTouch[t.identifier]; } };
  HUD.addEventListener('touchstart', start, {passive: false}); HUD.addEventListener('touchmove', move, {passive: false});
  HUD.addEventListener('touchend', end); HUD.addEventListener('touchcancel', end);
}
const ray = new THREE.Raycaster(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector2();
function readPlayerInput(f) {
  const L = layout(); let mx = 0, mz = 0, firing = false, ang = null;
  const m = IN.move;
  if (m) {
    let dx = m.x - m.ox, dy = m.y - m.oy, d = Math.hypot(dx, dy);
    if (d > L.R) { m.ox = m.x - dx / d * L.R; m.oy = m.y - dy / d * L.R; dx = dx / d * L.R; dy = dy / d * L.R; d = L.R; }
    if (d > 6) { mx = dx / L.R; mz = dy / L.R; }
  }
  const k = IN.keys;
  if (k.w || k.arrowup) mz -= 1; if (k.s || k.arrowdown) mz += 1; if (k.a || k.arrowleft) mx -= 1; if (k.d || k.arrowright) mx += 1;
  const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
  const a = IN.aim;
  if (a) {
    const dx = a.x - a.ox, dy = a.y - a.oy, d = Math.hypot(dx, dy);
    if (d > L.R) { a.ox = a.x - dx / d * L.R; a.oy = a.y - dy / d * L.R; }
    if (d > 12) { ang = Math.atan2(dy, dx); if (S.settings.assist) ang = aimAssist(f, ang); firing = true; }
  } else if (IN.mouse.used) {
    tmpV2.set(IN.mouse.x / W * 2 - 1, -(IN.mouse.y / H) * 2 + 1); ray.setFromCamera(tmpV2, CAM);
    if (ray.ray.intersectPlane(groundPlane, tmpV)) ang = Math.atan2(tmpV.z - f.z, tmpV.x - f.x);
    firing = IN.mouse.down;
  } else if (S.settings.autoFire) {
    const e = nearestEnemy(f.x, f.z, weaponRange(f.w));
    if (e) { ang = Math.atan2(e.z - f.z, e.x - f.x); firing = true; }
  }
  if (ang === null && l > .1) ang = Math.atan2(mz, mx);
  const out = {mx, mz, firing, ang, ab1: IN.press.ab1, ab2: IN.press.ab2, nade: IN.press.nade, ult: IN.press.ult, swap: IN.press.swap};
  IN.press.ab1 = IN.press.ab2 = IN.press.nade = IN.press.ult = IN.press.swap = 0;
  return out;
}
function aimAssist(f, a) {
  let best = null, bd = .3; const range = weaponRange(f.w) + 2;
  for (const e of G.enemies) {
    if (e.spawnT > 0 || dst(e.x, e.z, f.x, f.z) > range) continue;
    const da = angDiff(Math.atan2(e.z - f.z, e.x - f.x), a);
    if (Math.abs(da) < bd) { bd = Math.abs(da); best = a + da; }
  }
  return best === null ? a : best;
}
const weaponRange = w => w.beam ? w.beam : w.orb ? 14 : Math.max(5, w.spd * w.life);

/* ---------------- world helpers ---------------- */
function collide(o, r) {
  const h = ARENA.half; o.x = clamp(o.x, -h + r, h - r); o.z = clamp(o.z, -h + r, h - r);
  for (const b of ARENA.obstacles) {
    if (b.dead) continue;
    if (b.r) {
      const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz), m = b.r + r;
      if (d < m && d > 0) { o.x = b.x + dx / d * m; o.z = b.z + dz / d * m; }
    } else {
      const px = clamp(o.x, b.x - b.hw, b.x + b.hw), pz = clamp(o.z, b.z - b.hd, b.z + b.hd), dx = o.x - px, dz = o.z - pz, d = Math.hypot(dx, dz);
      if (d < r) {
        if (d > 0) { o.x = px + dx / d * r; o.z = pz + dz / d * r; }
        else { const ox = b.hw - Math.abs(o.x - b.x), oz = b.hd - Math.abs(o.z - b.z); if (ox < oz) o.x = b.x + Math.sign(o.x - b.x || 1) * (b.hw + r); else o.z = b.z + Math.sign(o.z - b.z || 1) * (b.hd + r); }
      }
    }
  }
}
function solidAt(x, z) {
  const h = ARENA.half; if (Math.abs(x) > h || Math.abs(z) > h) return {wall: true};
  for (const b of ARENA.obstacles) {
    if (b.dead) continue;
    if (b.r ? dst(x, z, b.x, b.z) < b.r : Math.abs(x - b.x) < b.hw && Math.abs(z - b.z) < b.hd) return b;
  }
  return null;
}
function nearestEnemy(x, z, max) {
  let best = null, bd = max;
  for (const e of G.enemies) { if (e.spawnT > 0 || e.dead) continue; const d = dst(e.x, e.z, x, z); if (d < bd) { bd = d; best = e; } }
  return best;
}
const alive = () => G.fighters.filter(f => !f.down);
function project(x, y, z) { tmpV.set(x, y, z).project(CAM); return {x: (tmpV.x + 1) / 2 * W, y: (1 - tmpV.y) / 2 * H, vis: tmpV.z < 1}; }
/* big centre-screen callout (multi-kills, streaks, boss down) */
function callout(txt, col, sub, big) {
  if (!G) return;
  G.callout = {txt, col, sub: sub || '', t: 0, life: big ? 2 : 1.5, big: !!big};
  G.pop = Math.min(1, (G.pop || 0) + (big ? .6 : .3)); shake(big ? 7 : 4);
}
function drawBanner(x, u) {
  const b = G.callout; if (!b) return;
  u = isFinite(u) && u > 0 ? u : 1; if (!isFinite(b.t)) b.t = 0;
  try { drawCallout(x, u, b); } catch (err) { G.callout = null; } x.restore(); x.textBaseline = 'alphabetic';
}
function drawCallout(x, u, b) {
  x.save();
  const t = b.t, k = t < .14 ? 2.4 - t / .14 * 1.4 : 1, a = Math.min(1, (b.life - t) / .3);
  const cy = H * .3, sz = Math.round((b.big ? 46 : 38) * u * k);
  x.globalAlpha = Math.max(0, a); x.translate(W / 2, cy); x.transform(1, 0, -.12, 1, 0, 0);
  // slanted ribbon
  const rw = Math.min(W * .9, 560 * u) * Math.min(1, t / .12), rh = sz * 1.5;
  const gr = x.createLinearGradient(-rw / 2, 0, rw / 2, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.2, 'rgba(10,6,20,.78)'); gr.addColorStop(.8, 'rgba(10,6,20,.78)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(-rw / 2, -rh * .62, rw, rh);
  x.fillStyle = b.col; x.fillRect(-rw * .4, -rh * .62, rw * .8, 3 * u); x.fillRect(-rw * .4, rh * .38, rw * .8, 3 * u);
  // title: thick outline, colour-to-white gradient, glow
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 italic ' + sz + 'px system-ui';
  x.lineJoin = 'round'; x.lineWidth = 8 * u; x.strokeStyle = '#140a1e'; x.strokeText(b.txt, 0, -sz * .08);
  const tg = x.createLinearGradient(0, -sz * .6, 0, sz * .4); tg.addColorStop(0, '#ffffff'); tg.addColorStop(.55, b.col); tg.addColorStop(1, b.col);
  x.shadowColor = b.col; x.shadowBlur = 22 * u; x.fillStyle = tg; x.fillText(b.txt, 0, -sz * .08); x.shadowBlur = 0;
  if (b.sub) { x.font = '800 ' + Math.round(13 * u) + 'px system-ui'; x.lineWidth = 4 * u; x.strokeText(b.sub, 0, sz * .62); x.fillStyle = '#fff'; x.fillText(b.sub, 0, sz * .62); }
}
function popText(x, z, txt, col, size = 16, y = 2.2) { if (G.texts.length < 90) G.texts.push({x, y, z, txt, col, size, life: .8, vy: 1.8}); }
function banner(txt, col = '#ffd23f', sub = '') { G.banner = {txt, col, sub, life: 2.4}; }
function shake(v) { if (S.settings.shake) camShake.v = Math.max(camShake.v, v); }

/* ---------------- fighters ---------------- */
function makeFighter(id, ai) {
  const h = S.heroes[id], st = heroStats(id), m = heroModel(id);
  ACTORS.add(m.root);
  const tw = G && G.twist;
  return {id, ai, h, st, wid: h.weapon, w: WEAPONS[h.weapon], m, x: 0, z: 0, r: .5, hp: st.hp, maxhp: st.hp, ang: -Math.PI / 2, cd: 0, spin: 0, inv: 1.5,
    rollT: 0, rollCd: 0, rdx: 0, rdz: 0, nadeCd: 2, ult: 0, overT: 0, down: false, reviveP: 0, phoenix: st.phoenix, walk: 0, recoil: 0, beamT: 0, alt: 0,
    name: h.name, hitFlash: 0, dodgeCd: 0, downs: 0, pSpd: tw && tw.pSpd || 1, beam: null, mx: 0, mz: 0, y: 0};
}
function makeFighterFull(id, ai) { const f = makeFighter(id, ai); setupLoadout(f); return f; }
const HIT_MAT = new THREE.MeshBasicMaterial({color: 0xffffff});
function updateFighter(f, dt) {
  const m = f.m;
  f.throwT = (f.throwT || 0) - dt; f.castT = (f.castT || 0) - dt;
  if (m.rig && (f.down || f.jump)) animRig(f, m, dt, false, 0, 0);
  if (f.down) {
    if (!m.rig) { m.body.rotation.x = -Math.PI / 2 * .95; m.body.position.y = .3; } m.root.position.set(f.x, 0, f.z);
    const helper = G.fighters.find(o => o !== f && !o.down && dst(o.x, o.z, f.x, f.z) < 1.8);
    if (helper) { f.reviveP += dt * (1 + (helper.st.reviveSpd || 0)) / (helper.ai ? (S.brain >= 3 ? 1.5 : 3) : 2); if (f.reviveP >= 1) reviveFighter(f, .5); }
    else f.reviveP = Math.max(0, f.reviveP - dt * .3);
    // pulsing revive zone so your buddy knows where to stand
    f.rzT = (f.rzT || 0) - dt; if (f.rzT <= 0) { f.rzT = helper ? .25 : .6; ring(f.x, f.z, 1.8, .4, helper ? 0x7dffb0 : 0x4cd97b, .5); }
    if (helper && Math.random() < .5) PARTS.add(f.x + rnd(-1, 1), .2, f.z + rnd(-1, 1), 0, rnd(1.5, 3), 0, .5, .18, .05, COL.heal, 1, 0, 0);
    if (f.beam) f.beam.visible = false;
    return;
  }
  const inp = f.ai ? aiInput(f, dt) : readPlayerInput(f);
  if (f.st.regen) f.hp = Math.min(f.maxhp, f.hp + f.st.regen * dt);
  f.inv = Math.max(0, f.inv - dt); f.hitFlash -= dt; f.overT -= dt; f.dodgeCd -= dt;
  tickAbilities(f, dt);
  if (f.jump) { updateJump(f, dt); if (inp.ang !== null) f.ang = inp.ang; f.m.root.rotation.y = Math.PI / 2 - f.ang; if (m.rig) return; f.m.legL.rotation.x = .6; f.m.legR.rotation.x = -.3; return; }
  f.mx = inp.mx; f.mz = inp.mz;
  if (inp.swap) swapWeapon(f);
  if (inp.ab1) useAbility(f, 0); if (inp.ab2) useAbility(f, 1);
  if (f.ai) aiAbilities(f);
  fighterZones(f, dt); if (f.jump) return;
  const spd = 7 * f.st.spd * f.pSpd * f.zoneSlow * (f.rageT > 0 ? 1.35 : 1);
  if (f.rollT > 0) { f.rollT -= dt; f.x += f.rdx * 17 * dt; f.z += f.rdz * 17 * dt; }
  else { f.x += inp.mx * spd * dt; f.z += inp.mz * spd * dt; }
  collide(f, f.r);
  if (G.gen) { const d = dst(f.x, f.z, G.gen.x, G.gen.z), mm = G.gen.r + f.r; if (d < mm) { f.x = G.gen.x + (f.x - G.gen.x) / d * mm; f.z = G.gen.z + (f.z - G.gen.z) / d * mm; } }
  const moving = Math.hypot(inp.mx, inp.mz) > .1;
  if (inp.ang !== null) f.ang = inp.ang;
  // shooting
  f.cd -= dt;
  const w = f.w;
  if (w.spin) f.spin = inp.firing ? Math.min(1, f.spin + dt * 1.2) : Math.max(0, f.spin - dt * 2);
  if (inp.firing && f.rollT <= 0) {
    if (w.beam) fireBeam(f, dt);
    else if (f.cd <= 0) fireWeapon(f);
  } else if (f.beam) f.beam.visible = false;
  // grenade & ultimate
  if (inp.nade && f.nadeCharges > 0) throwNade(f, inp.nadeTarget);
  if (inp.ult && f.ult >= 100) useUlt(f);
  // animate
  f.walk += dt * (moving ? 11 : 0);
  const sw = moving ? Math.sin(f.walk) * .7 : 0;
  m.legL.rotation.x = sw; m.legR.rotation.x = -sw; m.legL.userData.knee.rotation.x = Math.max(0, -sw) * .9; m.legR.userData.knee.rotation.x = Math.max(0, sw) * .9;
  m.body.position.y = moving ? Math.abs(Math.cos(f.walk)) * .06 : Math.sin(G.t * 2) * .015;
  m.body.rotation.x = f.rollT > 0 && !m.rig ? (1 - f.rollT / .32) * TAU : 0;
  if (m.rig) { m.body.position.y = 0; animRig(f, m, dt, moving, inp.mx, inp.mz); }
  m.root.position.set(f.x, 0, f.z);
  m.root.rotation.y = Math.PI / 2 - f.ang;
  animArmor(m, G.t, dt, moving);
  f.recoil = Math.max(0, f.recoil - dt * 6);
  if (m.rig) m.gun.position.z = -f.recoil * .12; else m.gun.position.z = .48 - f.recoil * .15; m.armR.rotation.x = (m.armR.userData.bx || -1.25) + f.recoil * .2; m.root.position.y = 0;
  if (m.gunMesh.userData.spinner) m.gunMesh.userData.spinner.rotation.z += dt * (5 + f.spin * 40);
  if (f.overT > 0 && Math.random() < .5) PARTS.add(f.x + rnd(-.4, .4), rnd(.3, 2), f.z + rnd(-.4, .4), 0, 2, 0, .5, .3, .05, COL.gold, 1, 0, 1);
  if (!f.skins || f.skinsFor !== m.gunMesh) { f.skins = []; f.skinsFor = m.gunMesh; m.root.traverse(o => { if (o.isMesh && o.material.isMeshToonMaterial && !o.userData.isInk) f.skins.push(o); }); f.flashing = false; }
  const fl = f.hitFlash > 0; if (fl !== f.flashing) { f.flashing = fl; for (const o of f.skins) { if (fl) { o.userData.mat0 = o.material; o.material = HIT_MAT; } else if (o.userData.mat0) o.material = o.userData.mat0; } }
}
function fireWeapon(f) {
  const w = f.w, st = f.st;
  let rate = w.rate * st.rate * (f.overT > 0 ? 2 : 1);
  if (w.spin) rate *= .2 + .8 * f.spin;
  f.cd = 1 / rate;
  const dmg = st.weaponDmg * (f.overT > 0 ? 1.3 : 1) * (f.rageT > 0 ? 1.5 : 1);
  const n = (w.n || 1) + (st.extraShot || 0);
  let side = 0; if (f.wid === 'twins') { f.alt = 1 - f.alt; side = f.alt ? -.38 : .12; }
  const ca = Math.cos(f.ang), sa = Math.sin(f.ang), px = -sa, pz = ca;
  const mz = f.m.gunMesh.userData.muzzle + .55;
  const ox = f.x + ca * mz + px * (side || .1), oz = f.z + sa * mz + pz * (side || .1);
  for (let i = 0; i < n; i++) {
    const a = f.ang + (n > 1 ? (i / (n - 1) - .5) * Math.max(w.spread, .12) + rnd(-.05, .05) : rnd(-w.spread, w.spread));
    const sp = w.spd * (n > 1 ? rnd(.85, 1.1) : 1);
    spawnBullet(f, ox, oz, a, sp, dmg, w);
  }
  f.recoil = Math.min(1, f.recoil + (w.n || w.boom || w.pierce ? 1 : .35));
  if (!w.flame) { flashLight(ox, oz, w.col, w.n || w.boom ? 40 : 18, .06, 1.3); PARTS.add(ox, 1.3, oz, ca * 2, 0, sa * 2, .06, w.n ? 1.1 : .7, .3, C3(w.col), 1, 0, 0); }
  if (w.n || w.boom || w.pierce) shake(w.boom ? 3 : 2.2);
  // gun feel: hot white core flash, ejected shell / spent energy cell
  if (!w.flame) {
    PARTS.add(ox, 1.3, oz, 0, 0, 0, .05, w.n || w.boom ? 1.5 : 1, .2, WHITE_C, 1, 0, 0);
    if (!f.ai || Math.random() < .3) {
      const kin = w.n || w.spin || w.rate >= 6, cc = kin ? BRASS_C : (w.c3 || (w.c3 = C3(w.col)));
      PARTS.add(f.x + ca * .35, 1.35, f.z + sa * .35, px * rnd(2, 3.4) - ca * rnd(.2, .8), rnd(2.8, 4.2), pz * rnd(2, 3.4) - sa * rnd(.2, .8), rnd(.55, .8), kin ? .1 : .13, .08, cc, 1, 15, .4);
    }
  }
  if (!f.ai && !w.n && !w.boom && !w.pierce) shake(.5);
  if (!f.ai || Math.random() < .5) SND.shot(w);
}
function spawnBullet(f, x, z, a, sp, dmg, w) {
  const b = {src: f, x, z, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, life: w.life, dmg, pierce: (w.pierce || 0) + (f.st && f.st.pierce || 0), boom: w.boom || 0, chain: w.chain || 0, orb: w.orb || 0, flame: w.flame || 0, slow: w.slow || 0, kb: w.kb || 1, hits: null, col: w.col, tick: 0, r: w.orb ? w.orb : w.flame ? .4 : w.thick ? .35 : .22, y: 1.3};
  if (w.flame) b.mesh = null;
  else if (w.orb) { b.mesh = take('orb', () => { const g = new THREE.Group(); g.add(new THREE.Mesh(unitSphere, new THREE.MeshBasicMaterial({color: 0x0a0010}))); const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.25, .12, 8, 30), basicMat(0xc77dff)); r2.rotation.x = Math.PI / 2; g.add(r2); g.userData.r2 = r2; return g; }); b.mesh.scale.set(.45, .45, .45); }
  else if (w.boom && !w.n) { b.mesh = take('rocket', () => new THREE.Mesh(unitSphere, basicMat(0xffffff))); b.mesh.material.color.set(w.col); b.mesh.scale.set(.22, .22, .45); }
  else { b.mesh = take('bolt' + w.col, () => new THREE.Mesh(unitBox, basicMat(w.col))); const th = w.thick ? .22 : f.ai ? .09 : .11; b.mesh.scale.set(th, th, w.thick ? 2.2 : w.n ? .5 : .95); }
  if (b.mesh) { b.mesh.position.set(x, b.y, z); b.mesh.rotation.y = Math.atan2(b.vx, b.vz); }
  G.bullets.push(b);
}
function fireBeam(f, dt) {
  const w = f.w, st = f.st;
  if (!f.beam) { f.beam = new THREE.Group(); const core = new THREE.Mesh(unitBox, basicMat(0xffffff)); const outer = new THREE.Mesh(unitBox, basicMat(w.col, .55)); f.beam.add(core, outer); f.beam.userData = {core, outer}; ACTORS.add(f.beam); }
  const ca = Math.cos(f.ang), sa = Math.sin(f.ang), mz = f.m.gunMesh.userData.muzzle + .5;
  const sx = f.x + ca * mz, sz = f.z + sa * mz;
  let len = w.beam;
  for (let d = 0; d < w.beam; d += .4) { const hit = solidAt(sx + ca * d, sz + sa * d); if (hit && !hit.barrel) { len = d; break; } }
  f.beam.visible = true; f.beam.position.set(sx + ca * len / 2, 1.3, sz + sa * len / 2); f.beam.rotation.y = Math.atan2(ca, sa);
  const wob = 1 + Math.sin(G.t * 60) * .15;
  f.beam.userData.core.scale.set(.12 * wob, .12 * wob, len); f.beam.userData.outer.scale.set(.45 * wob, .45 * wob, len);
  f.beamT -= dt;
  if (f.beamT > 0) return;
  f.beamT = 1 / (w.rate * st.rate * (f.overT > 0 ? 2 : 1));
  const dmg = st.weaponDmg * (f.overT > 0 ? 1.3 : 1) * (f.rageT > 0 ? 1.5 : 1);
  for (const e of G.enemies) {
    if (e.spawnT > 0 || e.dead) continue;
    const rx = e.x - sx, rz = e.z - sz, t = rx * ca + rz * sa;
    if (t < 0 || t > len) continue;
    if (Math.abs(rx * -sa + rz * ca) < e.r + .35) { hitEnemy(e, dmg, f, ca, sa, {kb: .15, quiet: 1}); if (Math.random() < .3) burst(e.x, 1.2, e.z, C3(w.col), 2, 3, .3, .25); }
  }
  for (const b of ARENA.barrels) if (!b.dead) { const rx = b.x - sx, rz = b.z - sz, t = rx * ca + rz * sa; if (t > 0 && t < len && Math.abs(rx * -sa + rz * ca) < .6) damageBarrel(b, dmg); }
  PARTS.add(sx + ca * len, 1.3, sz + sa * len, rnd(-2, 2), rnd(0, 3), rnd(-2, 2), .25, .5, .1, C3(w.col), 1, 3, 2);
  flashLight(sx, sz, w.col, 15, .08, 1.3);
  if (Math.random() < .3) tone(900 + Math.random() * 200, .05, 'sawtooth', .012);
}
function throwGrenade(f, target) {
  const st = f.st; f.nadeCd = 7 * (1 - Math.min(.5, st.nade * .5));
  let tx, tz;
  if (target) { tx = target.x; tz = target.z; } else { const d = 8; tx = f.x + Math.cos(f.ang) * d; tz = f.z + Math.sin(f.ang) * d; }
  const m = take('nade', () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), new THREE.MeshStandardMaterial({color: 0x2a3a2a, roughness: .5}))); g.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 4), basicMat(0xff3d3d))); g.children[1].position.y = .17; return g; });
  const dmg = 55 * (1 + st.nade) * (1 + (f.h.lv - 1) * .06) * (1 + (S.level - 1) * .02);
  G.nades.push({src: f, x0: f.x, z0: f.z, tx, tz, t: 0, dur: .6, m, dmg});
  tone(500, .1, 'triangle', .03, -200);
}
function useUlt(f) {
  f.ult = 0; shake(8); SND.roar();
  if (f.st.ultReset) { f.abil.forEach(a => a && (a.cd = 0)); f.nadeCharges = f.nadeMax; }
  if (f.id === 'him') { f.overT = 6; banner('OVERDRIVE!', '#ffd23f'); ring(f.x, f.z, .5, 6, 0xffd23f, .5); flashLight(f.x, f.z, 0xffd23f, 80, .4); }
  else {
    banner('ORBITAL STRIKE!', '#6ff7ff');
    const targets = G.enemies.filter(e => !e.dead && e.spawnT <= 0).sort((a, b) => dst(a.x, a.z, f.x, f.z) - dst(b.x, b.z, f.x, f.z));
    for (let i = 0; i < 6; i++) {
      const e = targets[i % Math.max(1, targets.length)];
      const x = e ? e.x + rnd(-1, 1) : f.x + rnd(-6, 6), z = e ? e.z + rnd(-1, 1) : f.z + rnd(-6, 6);
      const dmg = 140 * f.st.dmg;
      telegraphCircle(x, z, 3.2, .55 + i * .22, 0x6ff7ff, () => {
        const pillar = take('pillar', () => new THREE.Mesh(unitCyl, basicMat(0xffffff))); pillar.material.color.set(0x6ff7ff); pillar.position.set(x, 15, z);
        anim(pillar, .35, (o, k) => { o.scale.set(1.4 * (1 - k), 30, 1.4 * (1 - k)); o.material.opacity = 1 - k; });
        explode(x, z, 3.4, dmg, f, {col: 0x6ff7ff});
      });
    }
  }
}
function reviveFighter(f, frac) {
  f.down = false; f.hp = f.maxhp * frac; f.inv = 2; f.reviveP = 0; f.m.body.rotation.x = 0;
  ring(f.x, f.z, .5, 3, 0x4cd97b, .6); burst(f.x, 1, f.z, COL.heal, 30, 4, .7, .35);
  popText(f.x, f.z, 'BACK UP!', '#4cd97b', 20); tone(523, .2, 'triangle', .05, 300);
  // buddy save: both heroes get a short damage + speed surge
  if (G && !G.over && frac <= .5) { for (const o of G.fighters) if (!o.down) o.rageT = Math.max(o.rageT || 0, 4); callout('BUDDY SAVE', '#4cd97b', 'BOTH HEROES SURGE FOR 4 SECONDS'); }
}
function hurtFighter(f, dmg, sx, sz) {
  if (f.down || f.inv > 0 || f.rollT > 0 || f.jump || G.over) return;
  dmg *= (1 - f.st.def) * G.eDmg;
  if (f.st.lastStand && f.hp / f.maxhp < .3) dmg *= .7;
  if (f.cheat && f.hp - dmg <= 0) { f.cheat = 0; f.hp = 1; f.inv = 2; popText(f.x, f.z, 'UNKILLABLE!', '#4cd97b', 22); ring(f.x, f.z, .5, 4, 0x4cd97b, .6); return; }
  f.hp -= dmg; f.inv = .28; f.hitFlash = .12;
  popText(f.x, f.z, '-' + Math.round(dmg), '#ff6b6b', 15);
  if (sx !== undefined) { const d = dst(f.x, f.z, sx, sz) || 1; f.x += (f.x - sx) / d * .35; f.z += (f.z - sz) / d * .35; collide(f, f.r); }
  if (!f.ai) { shake(5); SND.hurt(); G.hurtT = .35; }
  burst(f.x, 1.2, f.z, COL.red, 6, 3, .4, .2);
  if (f.hp <= 0) downFighter(f);
}
function downFighter(f) {
  if (f.phoenix) { f.phoenix = 0; f.hp = f.maxhp * .6; f.inv = 2.5; popText(f.x, f.z, 'PHOENIX!', '#ffb020', 24); ring(f.x, f.z, .5, 5, 0xff8f2a, .6); burst(f.x, 1, f.z, COL.fire, 50, 6, .8, .45); return; }
  f.down = true; f.hp = 0; f.reviveP = 0; f.downs++; f.overT = 0;
  popText(f.x, f.z, 'DOWN!', '#ff3d3d', 22); tone(200, .5, 'sawtooth', .06, -150);
  if (f.beam) f.beam.visible = false;
  if (!alive().length) { G.wipeT = 1.3; }
}

/* ---------------- AI partner ---------------- */
function aiInput(f, dt) {
  const pl = G.fighters[0], out = {mx: 0, mz: 0, firing: false, ang: null, nade: 0, ult: 0};
  let tx, tz;
  const ne = nearestEnemy(f.x, f.z, 18), range = weaponRange(f.w);
  if (pl.down) { tx = pl.x; tz = pl.z; }
  else {
    const off = Math.atan2(f.z - pl.z, f.x - pl.x);
    tx = pl.x + Math.cos(off) * 3.2; tz = pl.z + Math.sin(off) * 3.2;
    if (dst(f.x, f.z, pl.x, pl.z) > 7) { tx = pl.x; tz = pl.z; }
    if (ne) { const d = dst(ne.x, ne.z, f.x, f.z); if (d < 3.5) { tx = f.x + (f.x - ne.x) / d * 3; tz = f.z + (f.z - ne.z) / d * 3; } }
    if (G.gen && !ne) { tx = G.gen.x + Math.cos(G.t * .3) * 4; tz = G.gen.z + Math.sin(G.t * .3) * 4; }
  }
  const dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz);
  if (d > .6) { out.mx = dx / d * Math.min(1, d / 2); out.mz = dz / d * Math.min(1, d / 2); }
  if (ne && dst(ne.x, ne.z, f.x, f.z) < range + 1) {
    const lead = dst(ne.x, ne.z, f.x, f.z) / Math.max(10, f.w.spd || 40);
    out.ang = Math.atan2(ne.z + (ne.vz || 0) * lead - f.z, ne.x + (ne.vx || 0) * lead - f.x) + rnd(-.04, .04); out.firing = true;
  }
  if (f.weps.length > 1 && ne && f.swapCd <= -6) { const d2 = dst(ne.x, ne.z, f.x, f.z), r0 = weaponRange(f.w), r1 = weaponRange(WEAPONS[f.weps[1 - f.wi]]); if ((d2 > r0 && r1 > r0) || (d2 < r0 * .5 && r1 < r0)) out.swap = 1; }
  if (S.brain >= 2 && f.nadeCharges > 0 && ne) {
    let cnt = 0; for (const e of G.enemies) if (dst(e.x, e.z, ne.x, ne.z) < 3.5) cnt++;
    if (cnt >= 4 && dst(ne.x, ne.z, f.x, f.z) < 10) { out.nade = 1; out.nadeTarget = {x: ne.x, z: ne.z}; }
  }
  if (S.brain >= 4 && f.ult >= 100) { let cnt = 0; for (const e of G.enemies) if (dst(e.x, e.z, f.x, f.z) < 9) cnt++; if (cnt >= 5 || G.enemies.some(e => e.boss)) out.ult = 1; }
  if (S.brain >= 5 && f.dodgeCd <= 0) {
    for (const b of G.ebullets) { if (dst(b.x, b.z, f.x, f.z) < 2.2) { const dd = Math.atan2(b.vz, b.vx) + Math.PI / 2; out.mx = Math.cos(dd); out.mz = Math.sin(dd); f.dodgeCd = .6; break; } }
  }
  return out;
}

/* ---------------- enemies ---------------- */
function spawnEnemy(type, o = {}) {
  const d = ENEMIES[type], tw = G.twist || {};
  let elite = o.elite || false; if (tw.elite && !d.boss) { G.eliteCount = (G.eliteCount || 0) + 1; if (G.eliteCount % tw.elite === 0) elite = true; }
  let x = o.x, z = o.z;
  if (x === undefined) {
    const h = ARENA.half - 2;
    for (let i = 0; i < 20; i++) {
      const side = Math.random() * 4 | 0, u = rnd(-h, h);
      [x, z] = side === 0 ? [u, -h] : side === 1 ? [u, h] : side === 2 ? [-h, u] : [h, u];
      if (Math.random() < .4) { const a = Math.random() * TAU, rr = rnd(11, 17), c = G.fighters[0]; x = clamp(c.x + Math.cos(a) * rr, -h, h); z = clamp(c.z + Math.sin(a) * rr, -h, h); }
      if (!solidAt(x, z) && G.fighters.every(f => dst(f.x, f.z, x, z) > 9)) break;
    }
  }
  const P = enemyModel(type, elite);
  const scale = (elite ? 1.25 : 1) * (tw.big || 1);
  P.root.scale.setScalar(scale);
  ACTORS.add(P.root);
  const hp = d.hp * G.hpMul * (elite ? 3.2 : 1) * (tw.eHp || 1) * (d.boss ? G.bossHpMul || 1 : 1);
  const e = {type, d, P, x, z, r: d.r * scale, hp, maxhp: hp, spd: d.spd * G.spdMul * (tw.eSpd || 1) * rnd(.92, 1.08) * (elite ? 1.05 : 1), dmg: d.dmg * (elite ? 1.4 : 1),
    elite, boss: !!d.boss, atkCd: rnd(.6, 1.6), wind: 0, kx: 0, kz: 0, flash: 0, slowT: 0, slowAmt: 0, spawnT: d.boss ? 1.4 : .7, ang: 0, walk: rnd(0, 6), vx: 0, vz: 0,
    targetGen: !!G.gen && Math.random() < .55, act: null, actT: d.boss ? 3 : 0, step: 0, strafe: Math.random() < .5 ? 1 : -1, fuse: 0, fly: !!d.fly, scale};
  P.root.position.set(x, 0, z);
  ring(x, z, .3, 1.6 * scale, elite ? 0xffb020 : d.boss ? 0xff3d81 : 0x7dff5a, .7);
  burst(x, .2, z, elite ? COL.gold : COL.goo, d.boss ? 40 : 10, 2, .8, .35, 3, 1);
  if (d.boss) { G.boss = e; SND.roar(); shake(12); G.bossCamT = 2.2; banner(d.name.toUpperCase(), '#ff3d81', 'BOSS'); }
  G.enemies.push(e);
  return e;
}
function enemyTarget(e) {
  if (G.decoy && dst(G.decoy.x, G.decoy.z, e.x, e.z) < 18) return G.decoy;
  if (e.targetGen && G.gen && G.gen.hp > 0) return G.gen;
  let best = null, bd = 1e9;
  for (const f of G.fighters) { if (f.down) continue; const d = dst(f.x, f.z, e.x, e.z); if (d < bd) { bd = d; best = f; } }
  return best || (G.gen && G.gen.hp > 0 ? G.gen : null);
}
function damageTarget(t, dmg, sx, sz) {
  if (!t) return;
  if (t.kind === 'decoy') { burst(t.x, 1, t.z, COL.purple, 4, 3, .4, .2); return; }
  if (t.isGen) { t.hp -= dmg * G.eDmg * .6; t.flash = .1; burst(t.x, 1.5, t.z, C3(0x3dfcff), 4, 3, .4, .25); if (t.hp <= 0 && !G.over) { G.wipeT = .01; G.genDead = true; } }
  else hurtFighter(t, dmg, sx, sz);
}
function enemyShoot(e, a, spd, dmg, col = 0x7dff5a, big = .22) {
  const m = take('eb' + col, () => { const g = new THREE.Group(); g.add(new THREE.Mesh(unitSphere, basicMat(col))); const core = new THREE.Mesh(unitSphere, basicMat(0xffffff)); core.scale.setScalar(.5); g.add(core); return g; });
  m.scale.setScalar(big); const y = e.fly ? 1.6 : 1.2;
  m.position.set(e.x, y, e.z);
  G.ebullets.push({x: e.x + Math.cos(a) * e.r, z: e.z + Math.sin(a) * e.r, vx: Math.cos(a) * spd, vz: Math.sin(a) * spd, life: 5, dmg: dmg, r: big * 1.2, m, y});
}
/* alien plasma: a stretched glowing bolt with a soft halo, a spark trail and a splash when it lands */
function plasmaShot(e, a, spd, dmg, col, big = .2) {
  const m = take('pl' + col, () => { const g = new THREE.Group(); const halo = new THREE.Mesh(unitSphere, basicMat(col, .35)); halo.scale.set(2.8, 1.6, 1.6); g.add(halo); const body = new THREE.Mesh(unitSphere, basicMat(col)); body.scale.set(2, .8, .8); g.add(body); const core = new THREE.Mesh(unitSphere, basicMat(0xffffff)); core.scale.set(1.3, .45, .45); g.add(core); return g; });
  m.scale.setScalar(big); m.rotation.y = -a;
  const y = e.fly ? 1.6 : 1.3, x = e.x + Math.cos(a) * e.r, z = e.z + Math.sin(a) * e.r;
  m.position.set(x, y, z); flashSphere(x, y, z, big * 3.5, col, .12);
  G.ebullets.push({x, z, vx: Math.cos(a) * spd, vz: Math.sin(a) * spd, life: 4, dmg, r: big * 1.4, m, y, plasma: 1, col, cc: C3(col)});
}
function plasmaPop(b) {
  flashSphere(b.x, b.y, b.z, .8, b.col, .18); ring(b.x, b.z, .2, 1.4, b.col, .3, b.y * .2);
  burst(b.x, b.y, b.z, b.cc, 10, 4, .3, .16, 2, 6);
}
function updateEnemies(dt) {
  const list = G.enemies;
  updateCorpses(dt);
  for (const e of list) {
    if (e.dead) continue;
    const P = e.P;
    if (e.spawnT > 0) {
      e.spawnT -= dt; const k = 1 - Math.max(0, e.spawnT) / (e.boss ? 1.4 : .7);
      if (P.rig) { P.rig.mixer.update(dt); P.root.position.set(e.x, 0, e.z); P.root.scale.setScalar(e.scale); }
      else { P.root.position.set(e.x, e.fly ? 0 : -2 * (1 - k), e.z); P.root.scale.setScalar(e.scale * (.4 + .6 * k)); }
      if (Math.random() < .5) SMOKE.add(e.x + rnd(-.5, .5), .2, e.z + rnd(-.5, .5), 0, 1.5, 0, .6, .5, 1, COL.dust, .6, 0, 1);
      continue;
    }
    e.flash -= dt; e.slowT -= dt; e.atkCd -= dt; e.frozen = (e.frozen || 0) - dt;
    if (e.stunT > 0) { e.stunT -= dt; P.skin.emissive.setHex(0x8fb4ff); P.skin.emissiveIntensity = .4 + Math.random() * .3; e.x += e.kx * dt; e.z += e.kz * dt; e.kx *= .9; e.kz *= .9; if (!e.fly) collide(e, e.r * .9); P.root.position.set(e.x, 0, e.z); if (Math.random() < .1) zap(e.x - .5, e.z, e.x + .5, e.z + rnd(-.5, .5), 0x8fb4ff); continue; }
    if (e.frozen > 0) { P.skin.emissive.setHex(0x9ad9ff); P.skin.emissiveIntensity = .5; }
    P.skin.emissiveIntensity = e.flash > 0 ? .9 : (e.wind > 0 || e.fuse > 0 ? .35 + Math.sin(G.t * 30) * .3 : 0);
    if (e.wind > 0 || e.fuse > 0) P.skin.emissive.setHex(0xff3030); else P.skin.emissive.setHex(0xffffff);
    const t = enemyTarget(e);
    const tx = t ? t.x : e.x + Math.cos(G.t + e.walk), tz = t ? t.z : e.z + Math.sin(G.t + e.walk);
    const dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz) || 1, tr = t ? t.r : 0;
    const sl = (e.slowT > 0 ? 1 - e.slowAmt : 1) * (G.warpT > 0 ? .4 : 1) * enemyZoneMul(e, dt);
    if (G.warpT > 0) e.atkCd += dt * .6;

    let vx = dx / d, vz = dz / d, speed = e.spd * sl;
    if (e.boss) { const r = bossUpdate(e, dt, t, dx, dz, d); vx = r.vx; vz = r.vz; speed = r.speed * sl; }
    else if (e.d.ranged) {
      const near = e.type === 'drone' ? 8 : e.d.snipe ? 11 : 7, far = e.type === 'drone' ? 11 : e.d.snipe ? 15 : 9.5;
      if (e.d.snipe && e.aimT > 0) {
        // sniper: holds still, shows a red aim line, then fires one fast shot
        e.aimT -= dt; speed = 0; if (t) e.ang = Math.atan2(dz, dx);
        if (!e.laser) { e.laser = new THREE.Mesh(new THREE.BoxGeometry(1, .05, .05), new THREE.MeshBasicMaterial({color: 0xff3030, transparent: true, opacity: .7})); FXG.add(e.laser); }
        const L = 16; e.laser.scale.x = L; e.laser.position.set(e.x + Math.cos(e.ang) * L / 2, 1.3, e.z + Math.sin(e.ang) * L / 2); e.laser.rotation.y = -e.ang; e.laser.material.opacity = .25 + (1 - e.aimT) * .6 + Math.sin(G.t * 40) * .1;
        if (e.aimT <= 0) { FXG.remove(e.laser); e.laser = null; enemyShoot(e, e.ang, 26, e.dmg * G.dmgMul, 0xffe07a, .22); e.atkCd = 3.2; tone(1200, .08, 'square', .03, -900); }
      } else if (e.atkCd <= 0 && d < 17 && t && e.d.snipe) { e.aimT = 1; tone(1800, .3, 'sine', .015, 200); }
      else if (e.atkCd <= 0 && d < 15 && t && e.d.summon) {
        // necromancer: raises two skeletons beside it
        e.castT = .8; e.atkCd = 7;
        if (G.enemies.length < 38) for (let i = 0; i < 2; i++) { const a2 = Math.random() * TAU, sx = e.x + Math.cos(a2) * 1.8, sz = e.z + Math.sin(a2) * 1.8; if (solidAt(sx, sz)) continue; const m2 = spawnEnemy('walker', {}); m2.x = sx; m2.z = sz; m2.P.root.position.set(sx, 0, sz); m2.summoned = true; ring(sx, sz, .2, 1.4, 0xa36bff, .5); }
        burst(e.x, 2, e.z, C3(0xa36bff), 14, 3, .6, .3); tone(160, .5, 'sawtooth', .03, 120);
        if (d < 9) enemyShoot(e, Math.atan2(dz, dx), 9, e.dmg * G.dmgMul, 0xa36bff, .3);
      }
      if (e.d.snipe || e.d.summon) { if (d > far) {} else if (d < near) { vx = -vx; vz = -vz; } else { const tvx = vx; vx = -vz * e.strafe; vz = tvx * e.strafe; } }
      else {
      if (d > far) {} else if (d < near) { vx = -vx; vz = -vz; } else { const tvx = vx; vx = -vz * e.strafe; vz = tvx * e.strafe; if (Math.random() < .005) e.strafe *= -1; }
      if (e.atkCd <= 0 && d < 15 && t) {
        const a = Math.atan2(dz, dx);
        if (e.type === 'drone' || e.type === 'sentry') { const pc = e.type === 'drone' ? 0x52d6ff : 0xff4fa3; for (let i = 0; i < 3; i++) G.timers.push({t: i * .14, fn: () => { if (!e.dead && !G.over) plasmaShot(e, a + rnd(-.08, .08), 14, e.dmg * G.dmgMul, pc, .16); }}); e.atkCd = 2.6; tone(900, .06, 'square', .015, -300); }
        else if (e.type === 'xgun') {
          // xeno gunner: charges a purple glow at its arm, then fires a two-bolt plasma volley
          flashSphere(e.x + Math.cos(a) * .6, 1.3, e.z + Math.sin(a) * .6, 1, 0xd06bff, .38); e.atkCd = 2.6; tone(300, .35, 'sine', .02, 500);
          for (let i = 0; i < 2; i++) G.timers.push({t: .38 + i * .16, fn: () => { if (e.dead || G.over) return; const tt = enemyTarget(e), aa = tt ? Math.atan2(tt.z - e.z, tt.x - e.x) : a; plasmaShot(e, aa + (i ? .06 : -.06), 15, e.dmg * G.dmgMul, 0xd06bff, .22); tone(700, .08, 'square', .02, -400); }});
        }
        else { enemyShoot(e, a, 10, e.dmg * G.dmgMul, 0x9dff5a, .3); e.atkCd = 2.2; if (P.sac) P.sac.scale.setScalar(1.4); tone(220, .12, 'sawtooth', .025, -80); }
      }
      }
      if (P.sac) P.sac.scale.lerp(new THREE.Vector3(1, 1, 1), dt * 5);
    } else if (e.d.explode) {
      if (e.fuse > 0) { e.fuse -= dt; speed *= .3; P.root.scale.setScalar(e.scale * (1 + (.8 - e.fuse) * .4)); if (e.fuse <= 0) { killEnemy(e, null, true); continue; } }
      else if (d < e.r + tr + 1.1) { e.fuse = .8; tone(400, .7, 'square', .03, 500); }
    } else {
      const reach = e.r + tr + .35;
      if (e.wind > 0) {
        e.wind -= dt; speed *= .15;
        if (e.wind <= 0) {
          e.atkCd = e.type === 'brute' ? 1.7 : e.type === 'crawler' ? .8 : 1.1;
          if (d < reach + .8) damageTarget(t, e.dmg * G.dmgMul, e.x, e.z);
          if (e.type === 'brute') { ring(e.x + vx * 1.2, e.z + vz * 1.2, .3, 2.5, 0xffa23a, .35); shake(4); burst(e.x + vx, .2, e.z + vz, COL.dust, 12, 4, .5, .4, 1, 2, SMOKE); }
          e.lunge = .15;
        }
      } else if (d < reach && e.atkCd <= 0 && t) { e.wind = e.type === 'brute' ? .55 : e.type === 'crawler' ? .25 : .38; }
      if (d < reach * .8) speed *= .2;
    }
    // separation
    for (const o of list) {
      if (o === e || o.dead) continue;
      const sx = e.x - o.x, sz = e.z - o.z, m = e.r + o.r;
      if (Math.abs(sx) > m || Math.abs(sz) > m) continue;
      const sd = Math.hypot(sx, sz); if (sd < m && sd > 0) { const pf = o.boss ? 2 : .9; vx += sx / sd * pf; vz += sz / sd * pf; }
    }
    const vl = Math.hypot(vx, vz) || 1;
    e.vx = vx / vl * speed; e.vz = vz / vl * speed;
    if (e.lunge > 0) { e.lunge -= dt; e.x += Math.cos(e.ang) * 6 * dt; e.z += Math.sin(e.ang) * 6 * dt; }
    e.x += (e.vx + e.kx) * dt; e.z += (e.vz + e.kz) * dt;
    const kd = Math.exp(-9 * dt); e.kx *= kd; e.kz *= kd;
    if (!e.fly) collide(e, e.r * .9); else { const h = ARENA.half - 1; e.x = clamp(e.x, -h, h); e.z = clamp(e.z, -h, h); }
    if (G.gen && !e.fly) { const gd = dst(e.x, e.z, G.gen.x, G.gen.z), mm = G.gen.r + e.r; if (gd < mm) { e.x = G.gen.x + (e.x - G.gen.x) / gd * mm; e.z = G.gen.z + (e.z - G.gen.z) / gd * mm; } }
    // face & animate
    const want = Math.atan2(dz, dx); e.ang += angDiff(want, e.ang) * Math.min(1, dt * 8);
    P.root.position.set(e.x, 0, e.z); P.root.rotation.y = Math.PI / 2 - e.ang;
    const mv = Math.hypot(e.vx, e.vz);
    e.walk += dt * mv * 2.2;
    if (P.rig) animEnemyRig(e, P, dt, mv);
    const sw = Math.sin(e.walk) * Math.min(.8, mv * .2);
    P.legs.forEach((l, i) => l.rotation.x = (i % 2 ? sw : -sw));
    if (P.arms.length && e.d.model !== 'crawler') { const base = e.wind > 0 ? -2.6 : e.type === 'brute' ? -.9 : -1.45; P.arms.forEach((a, i) => a.rotation.x = base + Math.sin(e.walk + i) * .15); }
    if (e.d.model === 'crawler' || e.d.model === 'queen') P.legs.forEach((l, i) => l.rotation.y = Math.sin(e.walk * 2 + i) * .4);
    if (e.fly) P.body.position.y = (e.d.model === 'overmind' ? 3.2 : 1.7) + Math.sin(G.t * 3 + e.walk) * .2;
    else P.body.position.y = Math.abs(Math.sin(e.walk)) * .08;
    if (P.belly) P.belly.scale.setScalar(1 + Math.sin(G.t * 4 + e.walk) * .04);
    if (P.tents) P.tents.forEach((t2, i) => { t2.rotation.x = Math.sin(G.t * 2 + i) * .4; t2.rotation.z = Math.cos(G.t * 1.7 + i) * .4; });
    if (P.ring) P.ring.rotation.z += dt * 2;
  }
  G.enemies = list.filter(e => !e.dead);
}
function hitEnemy(e, dmg, src, kx, kz, o = {}) {
  if (e.dead || e.spawnT > 0) return;
  const tw = G.twist || {};
  let crit = false;
  if (e.d.block && (kx || kz) && !o.boom) {
    // shield in front: shots from the front do a quarter damage; flank it or use explosives
    const kl = Math.hypot(kx, kz) || 1;
    if ((kx / kl) * Math.cos(e.ang) + (kz / kl) * Math.sin(e.ang) < -.35) { dmg *= .25; e.blockFx = (e.blockFx || 0) - 1;
      if (e.blockFx <= 0) { e.blockFx = 6; burst(e.x + Math.cos(e.ang) * .7, 1.2, e.z + Math.sin(e.ang) * .7, C3(0x9fd0ff), 4, 4, .25, .15); popText(e.x, e.z, 'BLOCK', '#9fd0ff', 13); tone(1400, .04, 'square', .012, -400); } }
  }
  if (src && Math.random() < src.st.crit) { crit = true; dmg *= 1 + src.st.critDmg; }
  dmg *= tw.pDmg || 1;
  e.hp -= dmg; e.flash = .08;
  if (!e.boss && kx !== undefined) { const kb = (o.kb || 1) * (e.type === 'brute' ? .25 : e.elite ? .5 : 1) * 3.5; e.kx += kx * kb; e.kz += kz * kb; }
  const slw = Math.max(src ? src.st.slow : 0, o.slow || 0); if (slw) { e.slowT = 1.5; e.slowAmt = slw; if (o.slow) burst(e.x, 1, e.z, C3(0x9ad9ff), 2, 2, .4, .2); }
  if (!o.quiet || crit || Math.random() < .2) popText(e.x + rnd(-.3, .3), e.z, (crit ? '' : '') + Math.round(dmg), crit ? '#ffd23f' : '#ffffff', crit ? 22 : 14, (e.boss ? 4 : 2) * e.scale);
  if (src) { src.ult = Math.min(100, src.ult + (o.quiet ? .06 : .3) * (1 + (src.st.ultGain || 0))); G.dmgDealt += dmg; }
  if (src && src.st.chainChance && !o.chained && Math.random() < src.st.chainChance) chainLightning(e, dmg * .6, src, 3, 0x8fb4ff);
  if (!o.quiet) SND.hit();
  if (e.hp <= 0) { e.lastCrit = crit; killEnemy(e, src); }
}
function chainLightning(from, dmg, src, n, col) {
  let cur = from; const hit = new Set([from]);
  for (let i = 0; i < n; i++) {
    let best = null, bd = 6.5;
    for (const e of G.enemies) { if (hit.has(e) || e.dead || e.spawnT > 0) continue; const d = dst(e.x, e.z, cur.x, cur.z); if (d < bd) { bd = d; best = e; } }
    if (!best) break;
    zap(cur.x, cur.z, best.x, best.z, col); hit.add(best);
    hitEnemy(best, dmg, src, undefined, undefined, {chained: 1});
    cur = best;
  }
}
function killEnemy(e, src, exploded) {
  if (e.dead) return; e.dead = true;
  const d = e.d, tw = G.twist || {};
  if (e.laser) { FXG.remove(e.laser); e.laser = null; }
  // multi-kill callouts
  if (G.t - (G.mkLast || -9) < .5) G.mkN = (G.mkN || 1) + 1; else G.mkN = 1; G.mkLast = G.t;
  if (src && !src.ai) {
    const mk = {2: ['DOUBLE KILL', '#3dfcff'], 3: ['TRIPLE KILL', '#ffd23f'], 5: ['MEGA KILL', '#ff8a3d'], 8: ['UNSTOPPABLE', '#ff3d81'], 12: ['MONSTER KILL', '#c77dff']}[G.mkN];
    if (mk) { callout(mk[0], mk[1], G.mkN + ' IN A ROW'); tone(500 + G.mkN * 80, .25, 'square', .05); }
    const st = {10: 'KILLING SPREE', 25: 'RAMPAGE', 50: 'DOMINATING', 100: 'GODLIKE', 200: 'LEGENDARY'}[G.combo + 1];
    if (st) callout(st, G.combo + 1 >= 100 ? '#ff3d81' : '#ffb020', (G.combo + 1) + ' KILL STREAK', true);
  }
  if (!rigCorpse(e)) ACTORS.remove(e.P.root);
  G.kills++; G.combo++; G.comboT = 2.2; G.bestCombo = Math.max(G.bestCombo, G.combo);
  const alienC = {xeno: 0x3dfcff, xgun: 0xd06bff, drone: 0x52d6ff, sentry: 0xff4fa3}[d.model];
  const gooCol = alienC || (d.model === 'crawler' || d.model === 'queen' ? 0xb07dff : d.model === 'overmind' ? 0xff4fa3 : 0x7dff5a);
  if (alienC) {
    // alien death: neon flash, a double shockwave and energy rising out of the body; flyers blow apart
    const ac = C3(alienC), sc = e.scale || 1;
    flashSphere(e.x, 1.2, e.z, 2.2 * sc, alienC, .25); ring(e.x, e.z, .3, 3.2 * sc, alienC, .45); ring(e.x, e.z, .2, 1.8 * sc, 0xffffff, .25);
    for (let i = 0; i < 16; i++) PARTS.add(e.x + rnd(-.4, .4), rnd(.3, 1.6), e.z + rnd(-.4, .4), rnd(-.4, .4), rnd(2, 4.5), rnd(-.4, .4), rnd(.5, .9), .22, .03, ac, 1, -1, 1.5);
    if (d.fly) { burst(e.x, 1.6, e.z, COL.fire, 20, 7, .45, .25); burst(e.x, 1.6, e.z, COL.spark, 14, 9, .35, .12, 4, 12); burst(e.x, 1.6, e.z, COL.smoke, 10, 2, .9, .6, 2, -1, SMOKE); }
  }

  burst(e.x, 1, e.z, C3(gooCol), e.boss ? 120 : 16, e.boss ? 9 : 5, .7, e.boss ? .6 : .3, 4, 9);
  burst(e.x, 1, e.z, C3(0x223a1a), 8, 3, .8, .4, 3, 9, SMOKE);
  splat(e.x, e.z, gooCol === 0x7dff5a ? 0x2f6a1f : gooCol === 0xb07dff ? 0x3d2a6a : 0x1f4a6a, e.r * 1.6);
  // arcade kill pop: a bright flash, gold sparks and a coin count
  flashSphere(e.x, 1.1, e.z, e.boss ? 5 : 1.4 * (e.scale || 1), 0xfff0b0, .14);
  burst(e.x, 1.2, e.z, C3(0xffd23f), e.boss ? 40 : 7, 6, .45, .16, 7, 14);
  G.pop = Math.min(1, (G.pop || 0) + (e.boss ? 1 : e.elite ? .45 : .06));
  if (d.explode || exploded) explode(e.x, e.z, d.explode || 3, e.dmg * G.dmgMul, 'enemy', {col: 0xc9e34a, hurtsEnemies: true});
  else if (tw.boomDeath && !e.boss) explode(e.x, e.z, 2.2, 25, 'enemy', {col: 0xff8f2a, hurtsEnemies: true, weak: 1});
  // drops
  const coinMul = (1 + (G.fighters[0].st.coin || 0)) * G.coinMul * (tw.coins || 1) * (1 + Math.min(.5, G.combo * .01));
  const total = Math.max(1, Math.round(d.coin * coinMul * (e.elite ? 3 : 1)));
  const n = Math.min(e.boss ? 25 : 6, Math.ceil(total / 4));
  for (let i = 0; i < n; i++) dropPickup('coin', e.x, e.z, Math.max(1, Math.round(total / n)));
  G.xp += d.xp * (e.elite ? 3 : 1) * G.xpMul;
  if (Math.random() < (e.boss ? 1 : e.elite ? .5 : d.model === 'brute' ? .3 : .045)) dropPickup('hp', e.x, e.z, 1);
  if (Math.random() < (e.boss ? 1 : e.elite ? .3 : .006)) dropPickup('shard', e.x, e.z, e.boss ? 10 : e.elite ? 3 : 1);
  if (G.obj && G.obj.type === 'collect' && (e.elite || Math.random() < .13)) dropPickup('core', e.x, e.z, 1);
  if (e.elite) { G.elitesKilled++; G.hitStop = .05; shake(6); }
  if (d.model === 'brute') { G.hitStop = Math.max(G.hitStop, .04); shake(5); }
  if (src && src.wid) masteryKill(src.wid);
  if (src && !src.ai) { questAdd('kills'); if (e.elite) questAdd('elites'); if (e.boss) questAdd('bosses'); }
  if (src && src.st.leech) src.hp = Math.min(src.maxhp, src.hp + src.st.leech);
  if (src) src.ult = Math.min(100, src.ult + (e.elite ? 12 : 3.5) * (1 + (src.st.ultGain || 0)));
  if (src && src.st && src.st.killBoom && !e.boss && !exploded && Math.random() < src.st.killBoom) explode(e.x, e.z, 2.4, 30 * src.st.dmg, src, {col: 0xff6b5a, weak: 1});
  if (e.boss) {
    G.bossesKilled++; callout('BOSS DOWN', '#ff3d81', e.d.name.toUpperCase(), true); G.boss = G.enemies.find(o => o.boss && !o.dead) || null; G.slowmo = 1.2; shake(25); SND.boom(true);
    for (let i = 0; i < 6; i++) G.timers.push({t: i * .12, fn: () => { const x = e.x + rnd(-2, 2), z = e.z + rnd(-2, 2); flashSphere(x, 1.5, z, 4, 0xffa23a, .5); burst(x, 1.5, z, COL.fire, 30, 8, .7, .6); SND.boom(); }});
    banner(d.name.toUpperCase() + ' DEFEATED!', '#ffd23f');
    G.boxesWon.push(G.mode === 'campaign' && G.c >= 1 ? 'elite' : G.mode === 'endless' && G.diff !== 'normal' ? DIFFS[G.diff].box : 'supply');
  } else SND.kill();
}
function dropPickup(kind, x, z, v) {
  const key = 'pk_' + kind;
  const m = take(key, () => {
    if (kind === 'coin') { const o = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .06, 14), new THREE.MeshStandardMaterial({color: 0xffc830, metalness: .9, roughness: .25, emissive: 0x8a5a00, emissiveIntensity: .4})); return o; }
    if (kind === 'hp') { const g = new THREE.Group(); g.add(new THREE.Mesh(unitSphere, basicMat(0x4cd97b, .35))); const c1 = new THREE.Mesh(new THREE.BoxGeometry(.5, .16, .16), new THREE.MeshBasicMaterial({color: 0xffffff})); const c2 = c1.clone(); c2.rotation.z = Math.PI / 2; g.add(c1, c2); g.children[0].scale.setScalar(.42); return g; }
    if (kind === 'shard') return new THREE.Mesh(new THREE.OctahedronGeometry(.28), new THREE.MeshStandardMaterial({color: 0xc77dff, emissive: 0x9b3dff, emissiveIntensity: 1.2, metalness: .3, roughness: .2}));
    return new THREE.Mesh(new THREE.DodecahedronGeometry(.3), new THREE.MeshStandardMaterial({color: 0x3dfcff, emissive: 0x3dfcff, emissiveIntensity: 1.3}));
  });
  const a = Math.random() * TAU, s = rnd(1, 4);
  G.pickups.push({kind, x, z, y: 1, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rnd(4, 7), v, m, life: 20, magnet: false});
}
function explode(x, z, radius, dmg, src, o = {}) {
  const col = o.col || 0xffa23a;
  flashSphere(x, 1, z, radius * .9, col, .35); flashSphere(x, 1, z, radius * .5, 0xffffff, .18);
  ring(x, z, .3, radius * 1.1, col, .4);
  burst(x, .8, z, C3(col), o.weak ? 12 : 30, radius * 2.5, .55, .6, 5, 6);
  burst(x, .8, z, COL.fire2, o.weak ? 6 : 14, radius * 1.5, .35, .5, 4, 4);
  for (let i = 0; i < (o.weak ? 4 : 10); i++) SMOKE.add(x + rnd(-1, 1), rnd(.5, 1.5), z + rnd(-1, 1), rnd(-1.5, 1.5), rnd(1, 2.5), rnd(-1.5, 1.5), rnd(1, 1.8), .8, 2.2, COL.smoke, .55, -.3, 1.5);
  splat(x, z, 0x111111, radius * .6);
  flashLight(x, z, col, 60 + radius * 15, .25, 2);
  shake(Math.min(12, radius * 1.8)); SND.boom(radius > 4);
  if (src !== 'enemy') {
    for (const e of G.enemies) { if (e.dead || e.spawnT > 0) continue; const d = dst(e.x, e.z, x, z); if (d < radius + e.r) hitEnemy(e, dmg * (d < radius * .5 ? 1 : .65), src, (e.x - x) / (d || 1), (e.z - z) / (d || 1), {boom: 1, kb: 2.5}); }
  } else {
    for (const f of G.fighters) { const d = dst(f.x, f.z, x, z); if (d < radius + .4) hurtFighter(f, dmg * (o.weak ? .5 : 1), x, z); }
    if (G.gen && dst(G.gen.x, G.gen.z, x, z) < radius + G.gen.r) damageTarget(G.gen, dmg, x, z);
    if (o.hurtsEnemies) for (const e of G.enemies) { if (e.dead) continue; const d = dst(e.x, e.z, x, z); if (d < radius + e.r && d > .01) hitEnemy(e, dmg * 1.5, null, (e.x - x) / d, (e.z - z) / d, {kb: 2}); }
  }
  for (const b of ARENA.barrels) if (!b.dead && dst(b.x, b.z, x, z) < radius + .5) G.timers.push({t: .09, fn: () => damageBarrel(b, 999)});
}
function damageBarrel(b, dmg) {
  if (b.dead || !G) return; b.hp -= dmg;
  if (b.hp <= 0) { b.dead = true; b.mesh.visible = false; explode(b.x, b.z, 3.8, 90 * G.hpMul * .5 + 40, G.fighters[0], {col: 0xff5a2a}); for (const f of G.fighters) if (dst(f.x, f.z, b.x, b.z) < 3) hurtFighter(f, 12, b.x, b.z); }
}

/* ---------------- bosses ---------------- */
function telegraphCircle(x, z, r, delay, col, done) {
  const m = take('tcircle', () => { const g = new THREE.Group(); const fill = new THREE.Mesh(discGeo, basicMat(0xffffff, .2)); const edge = new THREE.Mesh(ringGeo, basicMat(0xffffff, .8)); fill.rotation.x = edge.rotation.x = -Math.PI / 2; g.add(fill, edge); g.userData = {fill, edge}; return g; });
  m.userData.fill.material.color.set(col); m.userData.edge.material.color.set(col); m.position.set(x, .06, z); m.scale.set(r, 1, r);
  anim(m, delay, (o, k) => { o.userData.fill.scale.setScalar(k); o.userData.fill.material.opacity = .15 + k * .25; o.userData.edge.material.opacity = .5 + Math.sin(k * 30) * .3; });
  G.timers.push({t: delay, fn: done});
}
function telegraphLine(x, z, a, len, w, delay, col) {
  const m = take('tline', () => { const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basicMat(0xffffff, .3)); o.rotation.x = -Math.PI / 2; return o; });
  const g = new THREE.Group(); // wrapper not pooled: orient via rotation.z on plane
  m.material.color.set(col); m.position.set(x + Math.cos(a) * len / 2, .07, z + Math.sin(a) * len / 2); m.rotation.set(-Math.PI / 2, 0, -a); m.scale.set(len, w, 1);
  anim(m, delay, (o, k) => { o.material.opacity = .15 + k * .35 + Math.sin(k * 25) * .1; });
}
const BOSS_ACTS = {abom: ['slam', 'charge', 'summon', 'throw'], queen: ['fan', 'brood', 'rain', 'leap'], overmind: ['spiral', 'laser', 'teleport', 'drones']};
function bossUpdate(e, dt, t, dx, dz, d) {
  const enr = e.hp < e.maxhp * .5, out = {vx: dx / d, vz: dz / d, speed: e.spd * (enr ? 1.25 : 1)};
  if (enr && !e.enraged) { e.enraged = true; banner('ENRAGED!', '#ff3d3d'); SND.roar(); shake(10); e.P.skin.color.offsetHSL(0, .1, .05); }
  if (!e.act) {
    e.actT -= dt;
    if (e.d.model === 'overmind' && d < 8) { out.vx = -out.vx; out.vz = -out.vz; }
    if (e.actT <= 0 && t) {
      const acts = BOSS_ACTS[e.d.model]; let a = acts[Math.random() * acts.length | 0]; if (a === e.lastAct) a = acts[(acts.indexOf(a) + 1) % acts.length];
      e.act = a; e.lastAct = a; e.step = 0; e.at = 0; e.tx = t.x; e.tz = t.z;
    }
    return out;
  }
  e.at += dt; out.speed = 0;
  const ta = Math.atan2(e.tz - e.z, e.tx - e.x), done = (wait) => { e.act = null; e.actT = (enr ? 1.4 : 2.3) + (wait || 0); };
  const dmg = e.dmg * G.dmgMul;
  switch (e.act) {
    case 'slam':
      if (e.step === 0) { e.step = 1; telegraphCircle(e.x, e.z, 5.2, 1.0, 0xff3d3d, () => {}); e.wind = 1; tone(120, 1, 'sawtooth', .04, -60); }
      if (e.at > 1.0) { for (const f of G.fighters) if (dst(f.x, f.z, e.x, e.z) < 5.4) hurtFighter(f, dmg * 1.2, e.x, e.z); for (let i = 0; i < 22; i++) enemyShoot(e, i / 22 * TAU, 8, dmg * .6, 0xff8f2a, .3); ring(e.x, e.z, 1, 6, 0xff8f2a, .5); shake(14); SND.boom(true); burst(e.x, .3, e.z, COL.dust, 40, 9, .8, .6, 2, 4, SMOKE); e.wind = 0; done(); }
      break;
    case 'charge':
      if (e.step === 0) { e.step = 1; e.ca = ta; telegraphLine(e.x, e.z, ta, 16, 2.6, .8, 0xff3d3d); }
      if (e.at > .8 && e.at < 1.9) {
        e.x += Math.cos(e.ca) * 17 * dt; e.z += Math.sin(e.ca) * 17 * dt; e.ang = e.ca;
        if (Math.random() < .6) SMOKE.add(e.x, .3, e.z, 0, 1, 0, .6, .8, 1.5, COL.dust, .6, 0, 1);
        for (const f of G.fighters) if (dst(f.x, f.z, e.x, e.z) < e.r + .7) hurtFighter(f, dmg * 1.3, e.x, e.z);
        const h = solidAt(e.x + Math.cos(e.ca) * e.r, e.z + Math.sin(e.ca) * e.r);
        if (h) { shake(12); SND.boom(); if (h.barrel) damageBarrel(h, 999); e.at = 1.9; e.stun = 1.2; }
      }
      if (e.at >= 1.9) { if (e.stun) { e.stun -= dt; if (e.stun > 0) break; e.stun = 0; } done(); }
      break;
    case 'summon':
      if (e.step === 0) { e.step = 1; SND.roar(); shake(6); const ty = enr ? 'runner' : 'walker'; for (let i = 0; i < (enr ? 6 : 4); i++) { const a = i / 4 * TAU; spawnEnemy(ty, {x: clamp(e.x + Math.cos(a) * 4, -24, 24), z: clamp(e.z + Math.sin(a) * 4, -24, 24)}); } }
      if (e.at > 1) done();
      break;
    case 'throw':
      if (e.step < 3 && e.at > e.step * .35) {
        e.step++; const f = G.fighters[Math.random() * G.fighters.length | 0], x = (f.down ? e.tx : f.x) + rnd(-1.5, 1.5), z = (f.down ? e.tz : f.z) + rnd(-1.5, 1.5);
        telegraphCircle(x, z, 2.4, 1.1, 0xc9ff4a, () => { explode(x, z, 2.4, dmg * .9, 'enemy', {col: 0xc9ff4a}); splat(x, z, 0x3a6a1f, 2); });
      }
      if (e.at > 1.6) done();
      break;
    case 'fan':
      if (e.step < 3 && e.at > e.step * .4) { e.step++; for (let i = 0; i < 9; i++) enemyShoot(e, ta + (i - 4) * .12, 11, dmg * .5, 0xb07dff, .28); tone(300, .1, 'sawtooth', .04, -120); }
      if (e.at > 1.4) done();
      break;
    case 'brood':
      if (e.step === 0) { e.step = 1; tone(150, .5, 'sawtooth', .05, 100); for (let i = 0; i < (enr ? 7 : 5); i++) spawnEnemy('crawler', {x: clamp(e.x + rnd(-3, 3), -24, 24), z: clamp(e.z + rnd(-3, 3), -24, 24)}); }
      if (e.at > 1) done();
      break;
    case 'rain':
      if (e.step === 0) { e.step = 1; for (let i = 0; i < (enr ? 12 : 8); i++) { const f = G.fighters[i % 2], x = clamp((f.down ? e.x : f.x) + rnd(-5, 5), -24, 24), z = clamp((f.down ? e.z : f.z) + rnd(-5, 5), -24, 24); telegraphCircle(x, z, 1.8, 1.1 + i * .08, 0xb07dff, () => explode(x, z, 1.8, dmg * .7, 'enemy', {col: 0xb07dff, weak: 1})); } }
      if (e.at > 2) done();
      break;
    case 'leap':
      if (e.step === 0) { e.step = 1; e.lx = e.x; e.lz = e.z; telegraphCircle(e.tx, e.tz, 3.8, 1.0, 0xff3d3d, () => {}); }
      if (e.at < 1.0) { const k = e.at; e.x = e.lx + (e.tx - e.lx) * k; e.z = e.lz + (e.tz - e.lz) * k; e.P.body.position.y = Math.sin(k * Math.PI) * 6; }
      else if (e.step === 1) { e.step = 2; e.P.body.position.y = 0; for (const f of G.fighters) if (dst(f.x, f.z, e.x, e.z) < 3.9) hurtFighter(f, dmg * 1.2, e.x, e.z); for (let i = 0; i < 16; i++) enemyShoot(e, i / 16 * TAU, 9, dmg * .5, 0xb07dff, .26); shake(14); SND.boom(true); ring(e.x, e.z, 1, 5, 0xb07dff, .5); }
      if (e.at > 1.6) done();
      break;
    case 'spiral':
      if (e.at < 3) { e.sp = (e.sp || 0) - dt; if (e.sp <= 0) { e.sp = enr ? .06 : .09; const base = e.at * 2.2; for (let k = 0; k < (enr ? 3 : 2); k++) enemyShoot(e, base + k * TAU / (enr ? 3 : 2), 8, dmg * .4, 0xff4fa3, .25); } }
      else done();
      break;
    case 'laser':
      if (e.step === 0) { e.step = 1; e.la = ta; for (let k = 0; k < 3; k++) telegraphLine(e.x, e.z, ta + k * TAU / 3, 30, .5, 1.0, 0xff4fa3); tone(200, 1, 'sine', .04, 600); }
      if (e.at > 1 && e.at < 3.6) {
        e.la += dt * (enr ? .9 : .6);
        if (!e.lasers) { e.lasers = []; for (let k = 0; k < 3; k++) { const m = beamMesh(); m.material.color.set(0xff4fa3); e.lasers.push(m); } }
        e.lasers.forEach((m, k) => {
          const a = e.la + k * TAU / 3, len = 30; m.position.set(e.x + Math.cos(a) * len / 2, 1.2, e.z + Math.sin(a) * len / 2); m.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); m.scale.set(.5, .5, len); m.material.opacity = .9;
          for (const f of G.fighters) { const rx = f.x - e.x, rz = f.z - e.z, tt = rx * Math.cos(a) + rz * Math.sin(a); if (tt > 0 && Math.abs(-rx * Math.sin(a) + rz * Math.cos(a)) < .7) hurtFighter(f, dmg * .7, e.x, e.z); }
        });
        if (Math.random() < .3) tone(1200, .04, 'sawtooth', .015);
      }
      if (e.at >= 3.6) { if (e.lasers) { e.lasers.forEach(give); e.lasers = null; } done(); }
      break;
    case 'teleport':
      if (e.step === 0) { e.step = 1; burst(e.x, 3, e.z, C3(0xff4fa3), 40, 6, .6, .5); flashSphere(e.x, 3, e.z, 3, 0xff4fa3, .4); }
      if (e.at > .5 && e.step === 1) { e.step = 2; const f = G.fighters[0], a = Math.random() * TAU; e.x = clamp(f.x + Math.cos(a) * 10, -23, 23); e.z = clamp(f.z + Math.sin(a) * 10, -23, 23); flashSphere(e.x, 3, e.z, 3, 0xff4fa3, .4); for (let i = 0; i < 24; i++) enemyShoot(e, i / 24 * TAU, 7, dmg * .4, 0xff4fa3, .25); }
      if (e.at > 1.2) done();
      break;
    case 'drones':
      if (e.step === 0) { e.step = 1; for (let i = 0; i < (enr ? 4 : 3); i++) spawnEnemy('drone', {x: clamp(e.x + rnd(-3, 3), -24, 24), z: clamp(e.z + rnd(-3, 3), -24, 24)}); }
      if (e.at > 1) done();
      break;
  }
  if (e.act !== 'leap' && e.act !== 'charge') e.ang += angDiff(ta, e.ang) * Math.min(1, dt * 3);
  return out;
}

/* ---------------- projectiles, pickups ---------------- */
function updateBullets(dt) {
  for (const b of G.bullets) {
    b.life -= dt;
    b.x += b.vx * dt; b.z += b.vz * dt;
    if (b.flame) {
      const k = 1 - b.life / .42; b.r = .4 + k * 1.1;
      if (Math.random() < .7) PARTS.add(b.x, 1.2 + k * .3, b.z, b.vx * .1, rnd(.5, 2), b.vz * .1, .25, .5 + k * 1.2, .8 + k, k < .4 ? COL.fire2 : COL.fire, .9, -1, 1);
      b.vx *= Math.exp(-2 * dt); b.vz *= Math.exp(-2 * dt);
    }
    if (b.boom && !b.flame && b.mesh && Math.random() < .8) SMOKE.add(b.x, b.y, b.z, rnd(-.3, .3), .5, rnd(-.3, .3), .5, .3, .8, COL.smoke, .5, 0, 1);
    if (b.orb) {
      b.vx *= Math.exp(-.4 * dt); b.vz *= Math.exp(-.4 * dt); b.tick -= dt;
      b.mesh.rotation.y += dt * 4; b.mesh.userData.r2.rotation.z += dt * 6;
      for (const e of G.enemies) { if (e.dead || e.spawnT > 0 || e.boss) continue; const d = dst(e.x, e.z, b.x, b.z); if (d < b.r + 2.5 && d > .3) { e.kx += (b.x - e.x) / d * 30 * dt; e.kz += (b.z - e.z) / d * 30 * dt; } }
      if (b.tick <= 0) { b.tick = .15; for (const e of G.enemies) if (!e.dead && dst(e.x, e.z, b.x, b.z) < b.r + e.r) hitEnemy(e, b.dmg, b.src, undefined, undefined, {quiet: 1}); }
      if (Math.random() < .8) PARTS.add(b.x + rnd(-2, 2), 1.2, b.z + rnd(-2, 2), 0, 0, 0, .3, .3, .05, COL.purple, 1, 0, 0);
      if (b.life <= 0) { explode(b.x, b.z, 3.5, b.dmg * 3, b.src, {col: 0xc77dff}); }
    }
    if (b.mesh) b.mesh.position.set(b.x, b.y, b.z);
    // glowing trail behind every round
    if (b.mesh && !b.orb && (!b.src || !b.src.ai || (b.tr = (b.tr || 0) + 1) % 3 === 0)) PARTS.add(b.x - b.vx * .012, b.y, b.z - b.vz * .012, 0, 0, 0, b.boom ? .22 : .11, b.boom ? .42 : b.pierce > 3 ? .34 : .2, 0, b.c3 || (b.c3 = C3(b.col)), .9, 0, 0);
    if (b.life <= 0) { if (b.boom && !b.orb) explode(b.x, b.z, b.boom, b.dmg, b.src, {col: b.col, weak: b.boom < 3}); continue; }
    if (!b.orb) {
      const s = solidAt(b.x, b.z);
      if (s) {
        if (s.barrel) damageBarrel(s, b.dmg);
        if (!b.flame || !s.barrel) { b.life = 0; burst(b.x, b.y, b.z, COL.spark, 4, 4, .25, .15, 2, 8); if (b.boom) explode(b.x - b.vx * .02, b.z - b.vz * .02, b.boom, b.dmg, b.src, {col: b.col, weak: b.boom < 3}); continue; }
      }
    }
    if (b.orb) continue;
    for (const e of G.enemies) {
      if (e.dead || e.spawnT > 0) continue;
      const rr = e.r + b.r, dx = e.x - b.x, dz = e.z - b.z;
      if (Math.abs(dx) > rr || Math.abs(dz) > rr) continue;
      if (b.hits && b.hits.has(e)) continue;
      if (dx * dx + dz * dz < rr * rr) {
        if (b.boom) { explode(b.x, b.z, b.boom, b.dmg, b.src, {col: b.col, weak: b.boom < 3}); b.life = 0; break; }
        const sp = Math.hypot(b.vx, b.vz) || 1;
        hitEnemy(e, b.dmg, b.src, b.vx / sp, b.vz / sp, {kb: b.kb, quiet: b.flame, slow: b.slow});
        burst(b.x, b.y, b.z, b.flame ? COL.fire : C3(b.col), b.flame ? 1 : 3, 4, .25, .18, 2, 8);
        if (b.chain) chainLightning(e, b.dmg * .7, b.src, b.chain, b.col);
        if (b.pierce > 0) { b.pierce--; (b.hits || (b.hits = new Set())).add(e); }
        else { b.life = 0; break; }
      }
    }
  }
  for (const b of G.bullets) if (b.life <= 0 && b.mesh) { give(b.mesh); b.mesh = null; }
  G.bullets = G.bullets.filter(b => b.life > 0);
  // enemy shots
  for (const b of G.ebullets) {
    const wk = G.warpT > 0 ? .4 : 1; b.life -= dt * wk; b.x += b.vx * dt * wk; b.z += b.vz * dt * wk; b.m.position.set(b.x, b.y, b.z);
    const s = solidAt(b.x, b.z);
    if (b.plasma && Math.random() < .8) PARTS.add(b.x, b.y, b.z, rnd(-.5, .5), rnd(-.2, .5), rnd(-.5, .5), .28, .15, .02, b.cc, 1, 0, 2);
    if (s && !s.barrel) { b.life = 0; if (b.plasma) plasmaPop(b); else burst(b.x, b.y, b.z, C3(0x9dff5a), 4, 3, .3, .2); continue; }
    for (const f of G.fighters) if (!f.down && dst(f.x, f.z, b.x, b.z) < f.r + b.r) { hurtFighter(f, b.dmg, b.x - b.vx, b.z - b.vz); b.life = 0; if (b.plasma) plasmaPop(b); break; }
    if (b.life > 0 && G.gen && dst(G.gen.x, G.gen.z, b.x, b.z) < G.gen.r) { damageTarget(G.gen, b.dmg, b.x, b.z); b.life = 0; }
  }
  for (const b of G.ebullets) if (b.life <= 0) give(b.m);
  G.ebullets = G.ebullets.filter(b => b.life > 0);
  // grenades
  for (const n of G.nades) {
    n.t += dt; const k = Math.min(1, n.t / n.dur);
    n.m.position.set(n.x0 + (n.tx - n.x0) * k, 1.3 + Math.sin(k * Math.PI) * 3, n.z0 + (n.tz - n.z0) * k); n.m.rotation.x += dt * 10;
    if (k >= 1) { n.done = true; give(n.m); nadeLand(n); }
  }
  G.nades = G.nades.filter(n => !n.done);
}
function updatePickups(dt) {
  for (const p of G.pickups) {
    p.life -= dt;
    if (!p.magnet) {
      p.vy -= 22 * dt; p.y += p.vy * dt; p.x += p.vx * dt; p.z += p.vz * dt;
      if (p.y < .35) { p.y = .35; p.vy = Math.abs(p.vy) * .35; p.vx *= .6; p.vz *= .6; }
      for (const f of G.fighters) { if (f.down) continue; const mr = 4 * (1 + f.st.magnet); if (dst(f.x, f.z, p.x, p.z) < mr && p.life < 19.6) { p.magnet = f; break; } }
    } else {
      const f = p.magnet, d = dst(f.x, f.z, p.x, p.z) || .01, sp = 14 + (3.2 - Math.min(3.2, d)) * 6;
      p.x += (f.x - p.x) / d * sp * dt; p.z += (f.z - p.z) / d * sp * dt; p.y += (1 - p.y) * dt * 8;
      if (d < .6) collectPickup(p, f);
    }
    p.m.position.set(p.x, p.y + Math.sin(G.t * 4 + p.x) * .08, p.z);
    p.m.rotation.y += dt * 4; if (p.kind === 'coin') p.m.rotation.x = Math.PI / 2 * .9;
    p.m.visible = !(p.life < 3 && (G.t * 8 | 0) % 2);
  }
  for (const p of G.pickups) if (p.life <= 0 || p.done) { p.m.visible = true; give(p.m); }
  G.pickups = G.pickups.filter(p => p.life > 0 && !p.done);
}
function collectPickup(p, f) {
  p.done = true;
  if (p.kind === 'coin') { G.coins += p.v; G.coinSnd = (G.coinSnd || 0) + 1; if (G.coinSnd < 4) SND.coin(G.combo); PARTS.add(p.x, 1, p.z, 0, 2, 0, .2, .4, .1, COL.gold, 1, 0, 0); }
  else if (p.kind === 'hp') { const tgt = G.fighters.filter(o => !o.down).sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0] || f; tgt.hp = Math.min(tgt.maxhp, tgt.hp + tgt.maxhp * .3 * (1 + (f.st.healBonus || 0))); popText(tgt.x, tgt.z, '+HEAL', '#4cd97b', 18); burst(tgt.x, 1, tgt.z, COL.heal, 14, 2, .6, .3); tone(600, .18, 'sine', .05, 300); }
  else if (p.kind === 'shard') { G.shards += p.v; popText(f.x, f.z, '+' + p.v + ' SHARD', '#c77dff', 18); tone(1500, .2, 'sine', .04, 500); }
  else { G.cores++; popText(f.x, f.z, 'CORE ' + G.cores + '/' + G.obj.need, '#3dfcff', 18); tone(880, .15, 'triangle', .05, 400); }
}

/* ---------------- modes / director ---------------- */
const pick = arr => arr[Math.random() * arr.length | 0];
function startGame(cfg) {
  endGameCleanup();
  const twist = cfg.mode === 'daily' ? todaysTwist() : null;
  let theme = 'docks';
  if (cfg.mode === 'campaign') theme = CHAPTERS[cfg.c].theme;
  if (cfg.mode === 'endless') theme = cfg.diff === 'normal' ? 'docks' : cfg.diff === 'hard' ? 'neon' : 'hive';
  if (cfg.mode === 'bossrush') theme = 'lab';
  if (cfg.mode === 'daily') theme = ['docks', 'neon', 'hive', 'lab'][hashStr(today()) % 4];
  ARENA = buildArena(theme, (cfg.c || 0) * 100 + (cfg.m || 0) * 7 + (cfg.mode === 'endless' ? 999 : 1) + 3);
  SCN.add(ARENA.group); setTheme(ARENA.theme);
  G = {cfg, mode: cfg.mode, c: cfg.c, m: cfg.m, diff: cfg.diff || 'normal', twist, t: 0, over: false, enemies: [], bullets: [], ebullets: [], nades: [], pickups: [], texts: [], timers: [],
    fighters: [], coins: 0, shards: 0, xp: 0, kills: 0, elitesKilled: 0, bossesKilled: 0, cores: 0, combo: 0, comboT: 0, bestCombo: 0, dmgDealt: 0, boxesWon: [],
    clouds: [], pulls: [], helpers: [], decoy: null, warpT: 0, queue: [], spawnT: 1.5, wave: 0, waveTotal: 0, between: 0, hpMul: 1, dmgMul: 1, spdMul: 1, eDmg: 1, coinMul: 1, xpMul: 1, hitStop: 0, slowmo: 0, banner: null, hurtT: 0, wipeT: 0, gen: null, boss: null, obj: null, cap: 14, contRate: 0};
  if (twist) { G.eDmg = twist.eDmg || 1; }
  const p = makeFighterFull(S.hero, false), a = makeFighterFull(partnerId(), true);
  p.x = -1.3; p.z = 2; a.x = 1.3; a.z = 2;
  G.fighters = [p, a];
  camPos.x = 0; camPos.z = 2;
  if (cfg.mode === 'campaign') {
    const md = CHAPTERS[cfg.c].missions[cfg.m]; G.md = md; G.obj = {type: md.type, need: md.need || 0};
    G.hpMul = 1 + cfg.c * 1.15 + cfg.m * .2; G.dmgMul = 1 + cfg.c * .55 + cfg.m * .08; G.spdMul = 1 + cfg.c * .06;
    G.coinMul = 1 + cfg.c * .5; G.xpMul = 1 + cfg.c * .4; G.cap = 12 + cfg.c * 4 + cfg.m;
    if (md.type === 'waves') { G.waveTotal = md.waves; nextWave(); }
    else if (md.type === 'survive' || md.type === 'defend') { G.timeLeft = md.time; G.contRate = 1.3 - cfg.c * .2; banner(md.type === 'defend' ? 'PROTECT THE CORE' : 'SURVIVE!', '#ffd23f', md.time + ' SECONDS'); }
    else if (md.type === 'boss') { G.bossT = 4; G.contRate = 3; banner('BOSS INCOMING', '#ff3d81'); }
    else { G.contRate = 1.1 - cfg.c * .15; banner(md.type === 'elite' ? 'HUNT ' + md.need + ' ELITES' : 'COLLECT ' + md.need + ' CORES', '#ffd23f'); }
    if (md.type === 'defend') makeGenerator();
  } else if (cfg.mode === 'endless' || cfg.mode === 'daily') {
    const df = DIFFS[G.diff]; G.coinMul = df.mult; G.xpMul = df.mult; G.waveTotal = cfg.mode === 'daily' ? 8 : 0; nextWave();
  } else if (cfg.mode === 'bossrush') { G.bossIdx = 0; G.bossT = 3; G.contRate = 4; banner('BOSS RUSH', '#ff3d81', 'GOOD LUCK'); }
  if (S.boost.coins > 0) G.coinMul *= 2;
  UI.gameStarted();
  musicStart();
}
function makeGenerator() {
  const g = new THREE.Group();
  g.add(M(cy(1.2, 1.4, .6, 16), mat(0x2a3240, {metal: .5}), 0, .3, 0));
  const core = M(new THREE.IcosahedronGeometry(.7, 1), mat(0x3dfcff, {em: 2}), 0, 1.6, 0); g.add(core);
  for (let i = 0; i < 4; i++) g.add(M(bx(.15, 2.2, .15), mat(0x4b5160, {metal: .6}), Math.cos(i * Math.PI / 2) * .9, 1.1, Math.sin(i * Math.PI / 2) * .9));
  ACTORS.add(g); g.position.set(0, 0, -2);
  G.gen = {isGen: true, x: 0, z: -2, r: 1.3, hp: 900, maxhp: 900, mesh: g, core, flash: 0};
}
function nextWave() {
  G.wave++; G.waveDone = false;
  const w = G.wave, mode = G.mode;
  let pool, count, eliteChance = 0, bossType = null;
  if (mode === 'campaign') {
    const md = G.md; pool = md.pool; count = 8 + w * 4 + G.m * 2 + G.c * 4; eliteChance = G.c * .04 + (w === G.waveTotal ? .08 : 0);
    if (w === G.waveTotal && pool.includes('brute')) count += 2;
  } else {
    const all = ['walker', 'walker', 'runner', 'xeno', 'crawler', 'spitter', 'xgun', 'bloater', 'drone', 'sentry', 'brute', 'shield', 'sniper', 'necro'];
    const unlocked = w < 2 ? 1 : w < 3 ? 3 : w < 4 ? 4 : w < 5 ? 5 : w < 6 ? 6 : w < 7 ? 7 : w < 9 ? 8 : w < 10 ? 9 : w < 12 ? 10 : w < 14 ? 11 : w < 16 ? 12 : w < 18 ? 13 : 14;
    pool = all.slice(0, unlocked); count = 6 + Math.floor(w * 3.4); eliteChance = Math.min(.25, (w - 4) * .015);
    const df = DIFFS[G.diff];
    G.hpMul = df.hp * (1 + (w - 1) * .14 + Math.max(0, w - 15) * .06); G.dmgMul = df.dmg * (1 + (w - 1) * .045); G.spdMul = 1 + Math.min(.35, w * .012);
    G.cap = 12 + Math.min(30, w * 2);
    if (w % 10 === 0) { bossType = ['abom', 'queen', 'overmind'][(w / 10 - 1) % 3]; G.bossHpMul = .55 + w * .03; count = Math.round(count * .4); }
    if (G.twist && G.twist.count) count = Math.round(count * G.twist.count);
  }
  G.queue = [];
  for (let i = 0; i < count; i++) G.queue.push({type: pick(pool), elite: Math.random() < eliteChance});
  if (bossType) G.queue.splice(3, 0, {type: bossType});
  G.spawnT = 1.4;
  banner(bossType ? 'BOSS WAVE ' + w : 'WAVE ' + w + (G.waveTotal ? ' / ' + G.waveTotal : ''), bossType ? '#ff3d81' : '#ffd23f', bossType ? ENEMIES[bossType].name.toUpperCase() : (G.mode === 'endless' ? DIFFS[G.diff].name.toUpperCase() + ' x' + DIFFS[G.diff].mult : ''));
  tone(330, .2, 'triangle', .05, 330);
}
function waveCleared() {
  const w = G.wave;
  if (G.mode === 'endless' || G.mode === 'daily') {
    const df = DIFFS[G.diff], c = Math.round(20 * w * df.mult);
    G.coins += c; G.xp += 12 * w * df.mult;
    let extra = '';
    if (w % 5 === 0 && G.mode === 'endless') { G.boxesWon.push(df.box); extra = ' + ' + BOXES[df.box].name.toUpperCase(); }
    if (G.diff === 'hell' && w % 3 === 0) { G.shards += 3; extra += ' + 3 SHARDS'; }
    banner('WAVE ' + w + ' CLEAR', '#4cd97b', '+' + c + ' COINS' + extra);
  } else banner('WAVE ' + w + ' CLEAR', '#4cd97b');
  SND.win();
  for (const f of G.fighters) { if (f.down) reviveFighter(f, .4); else f.hp = Math.min(f.maxhp, f.hp + f.maxhp * .2); }
  if (G.waveTotal && w >= G.waveTotal) { G.winT = 1.5; return; }
  G.between = 3.2;
}
function director(dt) {
  // spawn from queue
  if (G.queue.length) {
    G.spawnT -= dt;
    if (G.spawnT <= 0 && G.enemies.length < G.cap) {
      G.spawnT = Math.max(.25, 1.15 - G.wave * .04);
      const k = Math.random() < .4 ? 3 : Math.random() < .5 ? 2 : 1;
      for (let i = 0; i < k && G.queue.length; i++) { const q = G.queue.shift(); spawnEnemy(q.type, {elite: q.elite}); }
    }
  }
  // continuous spawning modes
  if (G.contRate && !G.winT) {
    G.contT = (G.contT || 1) - dt;
    if (G.contT <= 0 && G.enemies.length < G.cap) {
      const pool = G.md ? G.md.pool : ['walker', 'runner', 'crawler', 'spitter'];
      const ramp = G.timeLeft !== undefined && G.md ? 1 - G.timeLeft / G.md.time : Math.min(1, G.t / 120);
      G.contT = Math.max(.35, G.contRate * (1 - ramp * .5));
      const k = 1 + (Math.random() < .3 + ramp * .4 ? 1 : 0) + (Math.random() < ramp * .3 ? 1 : 0);
      for (let i = 0; i < k; i++) {
        const eliteRate = G.obj && G.obj.type === 'elite' ? .14 : G.obj && G.obj.type === 'collect' ? .08 : .02 + G.c * .02;
        spawnEnemy(pick(pool), {elite: Math.random() < eliteRate});
      }
    }
  }
  // objectives
  if (G.between > 0) { G.between -= dt; if (G.between <= 0) nextWave(); }
  else if (G.waveTotal !== undefined && (G.mode === 'endless' || G.mode === 'daily' || (G.obj && G.obj.type === 'waves')) && !G.queue.length && !G.enemies.length && !G.winT && G.wave > 0 && !G.waveDone) {
    G.waveDone = true; waveCleared();
  }
  if (G.obj) {
    const o = G.obj;
    if ((o.type === 'survive' || o.type === 'defend') && !G.winT) { G.timeLeft -= dt; if (G.timeLeft <= 0) { G.timeLeft = 0; G.winT = 1.2; banner(o.type === 'defend' ? 'CORE SAVED!' : 'SURVIVED!', '#4cd97b'); SND.win(); } }
    if (o.type === 'elite' && G.elitesKilled >= o.need && !G.winT) { G.winT = 1.2; banner('HUNT COMPLETE!', '#4cd97b'); SND.win(); }
    if (o.type === 'collect' && G.cores >= o.need && !G.winT) { G.winT = 1.2; banner('ALL CORES FOUND!', '#4cd97b'); SND.win(); }
    if (o.type === 'boss') {
      if (G.bossT > 0) { G.bossT -= dt; if (G.bossT <= 0) { const bl = [].concat(G.md.boss); G.bossCount = bl.length; bl.forEach((b, i) => G.timers.push({t: i * 2, fn: () => spawnEnemy(b)})); G.bossSpawned = true; } }
      else if (G.bossSpawned && G.bossesKilled >= G.bossCount && !G.winT) { G.winT = 2.2; G.contRate = 0; }
    }
  }
  if (G.mode === 'bossrush') {
    if (G.bossT > 0) { G.bossT -= dt; if (G.bossT <= 0) { const types = ['abom', 'queen', 'overmind']; G.bossHpMul = .6 + G.bossIdx * .35; G.hpMul = 1 + G.bossIdx * .6; G.dmgMul = 1 + G.bossIdx * .25; spawnEnemy(types[G.bossIdx % 3]); G.bossSpawned = true; } }
    else if (G.bossSpawned && !G.boss) { G.bossSpawned = false; G.bossIdx++; G.shards += 5 + G.bossIdx * 2; G.coins += 300 * G.bossIdx; for (const f of G.fighters) { if (f.down) reviveFighter(f, .6); else f.hp = Math.min(f.maxhp, f.hp + f.maxhp * .5); } G.bossT = 5; banner('BOSS ' + G.bossIdx + ' DOWN!', '#4cd97b', 'NEXT ONE IN 5'); }
  }
  if (G.winT > 0) { G.winT -= dt; if (G.winT <= 0) finishGame(true); }
  if (G.wipeT > 0) { G.wipeT -= dt; if (G.wipeT <= 0) { G.wipeT = 0; if (G.genDead) finishGame(false); else UI.wiped(); } }
}
function useReviveToken() {
  S.revives--; save();
  for (const f of G.fighters) { reviveFighter(f, 1); f.inv = 3; }
  for (const e of G.enemies) { const d = dst(e.x, e.z, G.fighters[0].x, G.fighters[0].z) || 1; e.kx += (e.x - G.fighters[0].x) / d * 30; e.kz += (e.z - G.fighters[0].z) / d * 30; }
  explode(G.fighters[0].x, G.fighters[0].z, 6, 200, G.fighters[0], {col: 0x4cd97b});
  G.ebullets.forEach(b => b.life = 0);
}
function finishGame(win) {
  if (G.over) return; G.over = true;
  const r = {win, mode: G.mode, kills: G.kills, combo: G.bestCombo, coins: Math.round(G.coins), shards: G.shards, xp: Math.round(G.xp), boxes: G.boxesWon.slice(), stars: 0, first: false, wave: G.wave, newBest: false, bosses: G.bossesKilled};
  if (G.mode === 'campaign') {
    const key = mKey(G.c, G.m);
    if (win) {
      const p = G.fighters[0], partner = G.fighters[1];
      r.stars = 1 + (p.hp >= p.maxhp * .5 ? 1 : 0) + (partner.downs === 0 ? 1 : 0);
      r.starInfo = ['Mission complete', 'Finish above 50% health', 'Partner never went down'];
      r.first = !S.campaign[key];
      S.campaign[key] = Math.max(S.campaign[key] || 0, r.stars);
      r.coins += 150 + 70 * (G.c * 6 + G.m); r.xp += 60 + 35 * (G.c * 6 + G.m);
      if (r.first) { r.boxes.push(G.m === 5 ? (G.c >= 2 ? "mythic" : "elite") : G.c === 0 ? 'supply' : 'elite'); r.shards += 10; }
      if (G.m === 5 && G.c === 0) S.stats.ch1 = 1; if (G.m === 5 && G.c === 2) S.stats.ch3 = 1; if (G.m === 5 && G.c === 3) S.stats.ch4 = 1;
      S.stats.missions++; questAdd('missions');
    } else r.xp = Math.round(r.xp * .5);
  } else if (G.mode === 'endless') {
    const best = G.wave - (win ? 0 : 1);
    if (best > S.endless[G.diff]) { S.endless[G.diff] = best; r.newBest = true; }
    S.stats.bestWave = Math.max(S.stats.bestWave, best); if (G.diff === 'hell') S.stats.hellWave = Math.max(S.stats.hellWave, best);
    r.wave = best; questAdd('wave', best);
  } else if (G.mode === 'bossrush') { r.wave = G.bossIdx; if (G.bossIdx > S.bossRush) { S.bossRush = G.bossIdx; r.newBest = true; } }
  else if (G.mode === 'daily' && win) { r.shards += 40; r.boxes.push('elite'); S.dailyDone = today(); S.stats.dailies++; }
  if (petCoinBonus()) r.coins = Math.round(r.coins * (1 + petCoinBonus()));
  questAdd('games'); questAdd('coins', r.coins);
  S.coins += r.coins; S.shards += r.shards; S.stats.kills += G.kills; S.stats.bestCombo = Math.max(S.stats.bestCombo || 0, G.bestCombo); S.stats.bosses += G.bossesKilled;
  for (const b of r.boxes) S.boxes[b] = (S.boxes[b] || 0) + 1;
  if (S.boost.coins > 0) S.boost.coins--;
  r.levelUps = addXP(r.xp);
  if (S.boost.xp > 0) S.boost.xp--;
  save();
  (win ? SND.win : SND.lose)();
  setTimeout(() => UI.showResult(r), 900);
}
function endGameCleanup() {
  if (ARENA) { SCN.remove(ARENA.group); ARENA = null; }
  while (ACTORS.children.length) ACTORS.remove(ACTORS.children[0]);
  for (const a of ANIMS) give(a.m); ANIMS.length = 0;
  for (const k in POOL) {} FXG.children.forEach(c => { if (c.visible) give(c); });
  PARTS.clear(); SMOKE.clear();
  G = null;
}
function quitGame() { endGameCleanup(); UI.toMenuScene(); }

/* ---------------- menu showcase scene ---------------- */
let MENU = null;
function buildMenuScene() {
  endGameCleanup();
  ARENA = buildArena('docks', 42, {clear: [{x: 0, z: 0, r: 5}, {x: -6, z: 8, r: 6}, {x: 6, z: 8, r: 6}, {x: 0, z: 12, r: 6}]}); SCN.add(ARENA.group); setTheme(ARENA.theme);
  ARENA.obstacles.forEach(o => { if (Math.hypot(o.x, o.z) < 9) {} });
  const a = heroModel(S.hero), b = heroModel(partnerId());
  a.root.position.set(-1.1, 0, 0); b.root.position.set(1.1, 0, 0);
  a.root.rotation.y = .25; b.root.rotation.y = -.25;
  for (const m of [a, b]) if (!m.rig) { m.gun.rotation.set(1.15, -.35, 0); m.gun2.rotation.set(1.15, .35, 0); m.gun.position.set(.22, 1.1, .35); }
  ACTORS.add(a.root, b.root);
  const ped = M(cy(3.2, 3.4, .2, 32), mat(0x1b2030, {metal: .6, rough: .3}), 0, .1, 0); ped.receiveShadow = true; ACTORS.add(ped);
  const rim = M(new THREE.TorusGeometry(3.3, .06, 8, 48), glow(0x3dfcff), 0, .2, 0, false); rim.rotation.x = Math.PI / 2; ACTORS.add(rim);
  MENU = {a, b, t: 0};
  const pid = petsSave().active; if (pid && petLevel(pid)) { MENU.pet = petModel(pid); MENU.pet.position.set(-2.4, 2.4, -.6); ACTORS.add(MENU.pet); }
}
function updateMenuScene(dt) {
  if (!MENU) return;
  MENU.t += dt; const t = MENU.t;
  const k = W / H < 1 ? 1.7 : 1, scr = UI.cur;
  if (scr === 'heroes') {
    // close-up on the hero being edited, pushed to the left of the panel
    const hx = (UI.heroTab === S.hero ? -1.1 : 1.1), sx = W > 700 ? 1.35 : .9;
    CAM.position.set(hx + sx + Math.sin(t * .4) * .6, 2.1, 4.3 * (W / H < 1 ? 1.5 : 1));
    CAM.lookAt(hx + sx, 1.5, 0);
  } else {
    const side = W / H > 1.2 ? -.35 : 0; // heroes sit between the menu columns
    CAM.position.set(Math.sin(t * .15) * 4 * k + side * 4, 2.6 + .6 * k, 7.5 * k + Math.cos(t * .15) * 1.2);
    CAM.lookAt(side * 2, 1.3, 0);
  }
  HEROLIGHT.position.set(0, 4, 3); HEROLIGHT.intensity = 40;
  if (typeof updateMood === 'function') updateMood(dt, false);
  if (ARENA && ARENA.anim) for (const fn of ARENA.anim) fn(dt);

  SUN.position.set(8, 16, 10); SUN.target.position.set(0, 0, 0);
  if (MENU.pet) { const pm = MENU.pet; pm.position.y = 2.4 + Math.sin(t * 2.5) * .15; pm.rotation.y = .4 + Math.sin(t * .8) * .3; pm.userData.wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * Math.sin(t * 18) * .6); }
  for (const [m, ph] of [[MENU.a, 0], [MENU.b, 1.3]]) {
    animArmor(m, t + ph, dt, false);
    if (m.rig) { const mi = (m.rig.A || KAY_ANIMS).menu; if (m.rig.cur_full !== 'full:' + mi) rigPlay(m.rig, 'full', mi); m.rig.mixer.update(dt); continue; }
    m.body.position.y = Math.sin(t * 2 + ph) * .02; m.head.rotation.y = Math.sin(t * .7 + ph) * .3;
    m.armL.rotation.x = -1.0 + Math.sin(t * 1.5 + ph) * .05; m.armR.rotation.x = -1.0 + Math.sin(t * 1.5 + ph) * .05;
  }
}

/* ---------------- main update & HUD ---------------- */
function update(dt) {
  if (G.hitStop > 0) { G.hitStop -= dt; dt *= .08; }
  if (G.slowmo > 0) { G.slowmo -= dt; dt *= .35; }
  G.t += dt;
  director(dt);
  for (const f of G.fighters) updateFighter(f, dt);
  updateEnemies(dt);
  updateBullets(dt);
  updatePickups(dt);
  updateCombatExtras(dt); updatePet(dt);
  for (let i = G.timers.length - 1; i >= 0; i--) { const t = G.timers[i]; t.t -= dt; if (t.t <= 0) { G.timers.splice(i, 1); t.fn(); } }
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
  G.coinSnd = 0;
  for (const t of G.texts) { t.life -= dt; t.y += t.vy * dt; t.vy *= .92; }
  if (G.callout) { G.callout.t += dt; if (G.callout.t > G.callout.life) G.callout = null; }
  G.pop = Math.max(0, (G.pop || 0) - dt * 2.2); if (GRADE) GRADE.uniforms.pop.value = G.pop * .5;
  G.texts = G.texts.filter(t => t.life > 0);
  if (G.banner) { G.banner.life -= dt; if (G.banner.life <= 0) G.banner = null; }
  G.hurtT -= dt;
  if (G.gen) { G.gen.core.rotation.y += dt * 2; G.gen.core.position.y = 1.6 + Math.sin(G.t * 3) * .1; G.gen.flash -= dt; }
  ARENA.barrels.forEach(b => { if (b.dead && b.mesh.visible) b.mesh.visible = false; });
  // camera
  const p = G.fighters[0], fx = p.down ? (G.fighters[1].x + p.x) / 2 : p.x, fz = p.down ? (G.fighters[1].z + p.z) / 2 : p.z;
  const lead = 1.6; let ax = fx + (p.down ? 0 : Math.cos(p.ang) * lead * (IN.aim || IN.mouse.down ? 1 : .3)), az = fz + (p.down ? 0 : Math.sin(p.ang) * lead * (IN.aim || IN.mouse.down ? 1 : .3));
  // boss intro: the camera swings over to show the boss arriving
  let zoom = 1; if (G.bossCamT > 0 && G.boss && !G.boss.dead) { G.bossCamT -= dt; const w = Math.min(1, G.bossCamT / .4, (2.2 - G.bossCamT) / .4); ax += (G.boss.x - ax) * w; az += (G.boss.z - az) * w; zoom = 1 - .35 * w; }
  camPos.x += (ax - camPos.x) * (1 - Math.exp(-5 * dt)); camPos.z += (az - camPos.z) * (1 - Math.exp(-5 * dt));
  const cl = ARENA.half - (W / H < 1 ? 5 : 9); camPos.x = clamp(camPos.x, -cl, cl); camPos.z = clamp(camPos.z, -ARENA.half + 7, ARENA.half - (W / H < 1 ? 7 : 5));
  const k = W / H < 1 ? 1.55 : W / H < 1.4 ? 1.2 : 1;
  camShake.v *= Math.exp(-9 * dt);
  const sh = camShake.v * .04;
  CAM.position.set(camPos.x + rnd(-sh, sh), 14.5 * k * zoom + rnd(-sh, sh), camPos.z + 12.5 * k * zoom);
  CAM.lookAt(camPos.x, .6, camPos.z + .3);
  SUN.position.set(camPos.x + 10, 22, camPos.z + 8); SUN.target.position.set(camPos.x, 0, camPos.z);
  HEROLIGHT.position.set(fx, 5, fz + 1.5); HEROLIGHT.intensity = 60;
  if (typeof updateMood === 'function') updateMood(dt, true);
}
function frameFx(dt) {
  PARTS.update(dt); SMOKE.update(dt); updateAnims(dt);
  for (const f of FLASHES) { if (f.t > 0) { f.t -= dt; f.l.intensity = f.i * Math.max(0, f.t / f.dur); } else f.l.intensity = 0; }
}
function drawHUD() {
  const x = HX; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H);
  if (!G) return;
  const L = layout(), u = L.u, p = G.fighters[0], pa = G.fighters[1], T = 10 + SAFE.t, Lx = 12 + SAFE.l;
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  // floating numbers
  for (const t of G.texts) {
    const s = project(t.x, t.y, t.z); if (!s.vis) continue;
    x.globalAlpha = Math.min(1, t.life * 2.5); x.font = '900 ' + t.size + 'px system-ui,-apple-system,sans-serif';
    x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,.75)'; x.strokeText(t.txt, s.x, s.y); x.fillStyle = t.col; x.fillText(t.txt, s.x, s.y);
  }
  x.globalAlpha = 1;
  // revive rings & partner marker
  for (const f of G.fighters) {
    if (!f.down) { if (f.ai) { const s = project(f.x, 2.6, f.z); x.font = '700 11px system-ui'; x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText(f.name, s.x, s.y); bar(x, s.x - 22, s.y + 4, 44, 5, f.hp / f.maxhp, '#4cd97b'); } continue; }
    const s = project(f.x, 1.5, f.z);
    x.beginPath(); x.arc(s.x, s.y, 22, 0, TAU); x.fillStyle = 'rgba(0,0,0,.5)'; x.fill();
    x.beginPath(); x.arc(s.x, s.y, 22, -Math.PI / 2, -Math.PI / 2 + TAU * f.reviveP); x.lineWidth = 5; x.strokeStyle = '#4cd97b'; x.stroke();
    x.font = '900 11px system-ui'; x.fillStyle = '#fff'; x.fillText(f.ai ? 'GO HELP!' : 'HELP!', s.x, s.y + 4);
  }
  // top: objective
  x.textAlign = 'left'; x.font = '900 ' + Math.round(15 * u) + 'px system-ui,-apple-system,sans-serif'; x.fillStyle = '#fff';
  let objTxt = '', objK = -1;
  if (G.mode === 'campaign') {
    const o = G.obj; x.fillStyle = '#9fb3ff'; x.font = '700 ' + Math.round(11 * u) + 'px system-ui'; x.fillText(G.md.name.toUpperCase(), Lx, T + 12 * u); x.fillStyle = '#fff'; x.font = '900 ' + Math.round(15 * u) + 'px system-ui';
    if (o.type === 'waves') objTxt = 'WAVE ' + G.wave + '/' + G.waveTotal + '  ·  ' + (G.queue.length + G.enemies.length) + ' LEFT';
    if (o.type === 'survive' || o.type === 'defend') { objTxt = (o.type === 'defend' ? 'PROTECT THE CORE  ' : 'SURVIVE  ') + Math.ceil(G.timeLeft) + 's'; objK = 1 - G.timeLeft / G.md.time; }
    if (o.type === 'elite') { objTxt = 'ELITES ' + G.elitesKilled + '/' + o.need; objK = G.elitesKilled / o.need; }
    if (o.type === 'collect') { objTxt = 'CORES ' + G.cores + '/' + o.need; objK = G.cores / o.need; }
    if (o.type === 'boss') objTxt = G.boss ? 'DEFEAT THE BOSS' : 'BOSS INCOMING...';
  } else if (G.mode === 'endless') { const df = DIFFS[G.diff]; x.fillStyle = df.col; x.font = '700 ' + Math.round(11 * u) + 'px system-ui'; x.fillText('ENDLESS · ' + df.name.toUpperCase() + ' x' + df.mult, Lx, T + 12 * u); x.fillStyle = '#fff'; x.font = '900 ' + Math.round(15 * u) + 'px system-ui'; objTxt = 'WAVE ' + G.wave + '  ·  ' + (G.queue.length + G.enemies.length) + ' LEFT'; }
  else if (G.mode === 'bossrush') objTxt = 'BOSS RUSH  ·  BOSSES DOWN: ' + G.bossIdx;
  else if (G.mode === 'daily') { x.fillStyle = '#ffb020'; x.font = '700 ' + Math.round(11 * u) + 'px system-ui'; x.fillText('DAILY · ' + G.twist.name.toUpperCase(), Lx, T + 12 * u); x.fillStyle = '#fff'; x.font = '900 ' + Math.round(15 * u) + 'px system-ui'; objTxt = 'WAVE ' + G.wave + '/8  ·  ' + (G.queue.length + G.enemies.length) + ' LEFT'; }
  x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,.6)'; x.strokeText(objTxt, Lx, T + 31 * u); x.fillText(objTxt, Lx, T + 31 * u);
  if (objK >= 0) bar(x, Lx, T + 38 * u, 170 * u, 6 * u, objK, '#ffd23f');
  if (G.gen) { x.font = '700 ' + Math.round(11 * u) + 'px system-ui'; x.fillStyle = '#3dfcff'; x.fillText('CORE', Lx, T + 60 * u); bar(x, Lx + 38 * u, T + 52 * u, 132 * u, 8 * u, G.gen.hp / G.gen.maxhp, G.gen.hp / G.gen.maxhp < .3 ? '#ff3d3d' : '#3dfcff'); }
  // coins (top right, left of pause)
  x.textAlign = 'right'; x.font = '900 ' + Math.round(16 * u) + 'px system-ui';
  const cx = W - SAFE.r - 64; x.fillStyle = '#ffd23f'; x.strokeText(Math.round(G.coins) + '', cx, T + 22); x.fillText(Math.round(G.coins) + '', cx, T + 22);
  x.beginPath(); x.arc(cx - x.measureText(Math.round(G.coins) + '').width - 12, T + 16, 7, 0, TAU); x.fill();
  if (G.shards) { x.fillStyle = '#c77dff'; x.strokeText('◆ ' + G.shards, cx, T + 42); x.fillText('◆ ' + G.shards, cx, T + 42); }
  // combo
  if (G.combo >= 5) { x.textAlign = 'right'; const s = 1 + Math.max(0, G.comboT - 1.9) * 2; x.font = '900 italic ' + Math.round(22 * u * s) + 'px system-ui'; x.fillStyle = G.combo >= 30 ? '#ff3d81' : G.combo >= 15 ? '#ffb020' : '#ffd23f'; x.strokeText(G.combo + 'x COMBO', W - SAFE.r - 16, T + 72 * u); x.fillText(G.combo + 'x COMBO', W - SAFE.r - 16, T + 72 * u); x.font = '700 ' + Math.round(11 * u) + 'px system-ui'; x.fillStyle = '#fff'; x.fillText('+' + Math.min(50, G.combo) + '% coins', W - SAFE.r - 16, T + 88 * u); bar(x, W - SAFE.r - 16 - 90 * u, T + 93 * u, 90 * u, 3, G.comboT / 2.2, '#fff'); }
  drawBanner(x, u);
  // boss bar
  if (G.boss && G.boss.spawnT <= 0) {
    const bw = Math.min(460, W * .5), bx2 = W / 2 - bw / 2, by = T + 8;
    x.textAlign = 'center'; x.font = '900 ' + Math.round(13 * u) + 'px system-ui'; x.fillStyle = '#ff9ac0'; x.strokeText(G.boss.d.name.toUpperCase(), W / 2, by + 10); x.fillText(G.boss.d.name.toUpperCase(), W / 2, by + 10);
    bar(x, bx2, by + 16, bw, 12, G.boss.hp / G.boss.maxhp, G.boss.enraged ? '#ff3d3d' : '#ff3d81');
  }
  // bottom center: health
  const hw = Math.min(260, W * .3), hx = W / 2 - hw / 2, hy = H - SAFE.b - 30 * u;
  x.textAlign = 'center'; x.font = '900 ' + Math.round(12 * u) + 'px system-ui'; x.fillStyle = '#fff';
  x.strokeText(p.name.toUpperCase() + '  ' + Math.ceil(p.hp) + '/' + Math.round(p.maxhp), W / 2, hy - 6); x.fillText(p.name.toUpperCase() + '  ' + Math.ceil(p.hp) + '/' + Math.round(p.maxhp), W / 2, hy - 6);
  bar(x, hx, hy, hw, 14 * u, p.hp / p.maxhp, p.hp / p.maxhp < .3 ? '#ff3d3d' : '#4cd97b');
  // sticks
  for (const k of ['move', 'aim']) {
    const s = IN[k], base = L[k], ox = s ? s.ox : base.x, oy = s ? s.oy : base.y;
    x.globalAlpha = s ? .9 : .35;
    x.beginPath(); x.arc(ox, oy, L.R, 0, TAU); x.fillStyle = 'rgba(255,255,255,.07)'; x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.3)'; x.stroke();
    let dx = s ? s.x - s.ox : 0, dy = s ? s.y - s.oy : 0; const d = Math.hypot(dx, dy); if (d > L.R) { dx = dx / d * L.R; dy = dy / d * L.R; }
    x.beginPath(); x.arc(ox + dx, oy + dy, 26 * u, 0, TAU); x.fillStyle = k === 'aim' ? 'rgba(255,93,93,.65)' : 'rgba(46,196,182,.65)'; x.fill();
    if (!s && ('ontouchstart' in window)) { x.fillStyle = '#fff'; x.font = '800 ' + Math.round(10 * u) + 'px system-ui'; x.fillText(k === 'aim' ? 'AIM + FIRE' : 'MOVE', ox, oy + 4); }
  }
  x.globalAlpha = 1;
  // ability buttons
  const btn = (b, ready, k, col, icon, txt) => {
    const g = x.createRadialGradient(b.x, b.y - b.r * .4, b.r * .1, b.x, b.y, b.r);
    g.addColorStop(0, ready ? 'rgba(60,68,96,.95)' : 'rgba(30,34,50,.8)'); g.addColorStop(1, ready ? 'rgba(18,22,36,.95)' : 'rgba(12,14,22,.8)');
    x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.fillStyle = g; x.fill();
    if (k < 1) { x.beginPath(); x.arc(b.x, b.y, b.r - 2, -Math.PI / 2, -Math.PI / 2 + TAU * k); x.lineWidth = 4; x.strokeStyle = col; x.globalAlpha = .7; x.stroke(); x.globalAlpha = 1; }
    else { x.beginPath(); x.arc(b.x, b.y, b.r - 1.5, 0, TAU); x.lineWidth = 3.5; x.strokeStyle = col; x.stroke(); }
    x.globalAlpha = ready ? 1 : .4; drawIcon(x, icon, b.x, b.y, b.r * 1.25, col); x.globalAlpha = 1;
    if (txt) { x.font = '900 ' + Math.round(b.r * .5) + 'px system-ui'; x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,.85)'; x.strokeText(txt, b.x, b.y + b.r * .18); x.fillStyle = '#fff'; x.fillText(txt, b.x, b.y + b.r * .18); }
  };
  for (let i = 0; i < 2; i++) {
    const a = p.abil[i], b = L.btn['ab' + (i + 1)];
    if (!a) { x.globalAlpha = .35; x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.fillStyle = 'rgba(20,24,36,.6)'; x.fill(); x.setLineDash([4, 4]); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 2; x.stroke(); x.setLineDash([]); x.globalAlpha = 1; continue; }
    const ad = ABILITIES[a.id]; btn(b, a.cd <= 0, 1 - Math.max(0, a.cd) / (a.max * cdMul(p)), ICON_COL[ad.icon], ad.icon, a.cd > 0 ? Math.ceil(a.cd) + '' : '');
  }
  const gd = GRENADES[p.nadeId], nb = L.btn.nade;
  btn(nb, p.nadeCharges > 0, p.nadeCharges > 0 ? 1 : 1 - Math.max(0, p.nadeCd) / nadeMaxCd(p), gd.col === undefined ? '#ffa23a' : '#' + gd.col.toString(16).padStart(6, '0'), gd.icon, p.nadeCharges > 0 ? '' : Math.ceil(p.nadeCd) + '');
  if (p.nadeMax > 1) { x.beginPath(); x.arc(nb.x + nb.r * .72, nb.y - nb.r * .72, 9 * u, 0, TAU); x.fillStyle = '#ffd23f'; x.fill(); x.fillStyle = '#111'; x.font = '900 ' + Math.round(11 * u) + 'px system-ui'; x.fillText(p.nadeCharges, nb.x + nb.r * .72, nb.y - nb.r * .72 + 4 * u); }
  const ub = L.btn.ult, uready = p.ult >= 100;
  btn(ub, uready, p.ult / 100, uready ? ((G.t * 4 | 0) % 2 ? '#ffd23f' : '#ff8f3f') : '#ffd23f', p.id === 'him' ? 'overdrive' : 'orbital', uready ? '' : Math.floor(p.ult) + '%');
  if (uready) { x.beginPath(); x.arc(ub.x, ub.y, ub.r + 5 + Math.sin(G.t * 8) * 3, 0, TAU); x.strokeStyle = 'rgba(255,210,63,.7)'; x.lineWidth = 3; x.stroke(); }
  if (p.weps.length > 1) {
    const sb = L.btn.swap, other = WEAPONS[p.weps[1 - p.wi]];
    btn(sb, p.swapCd <= 0, 1, '#9fb3ff', 'swap', '');
    x.textAlign = 'left'; x.font = '800 ' + Math.round(9 * u) + 'px system-ui'; x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText(other.name.toUpperCase(), sb.x + sb.r + 6, sb.y + 4); x.textAlign = 'center';
  }
  if (p.rageT > 0) { x.font = '900 12px system-ui'; x.fillStyle = '#ff3d3d'; x.fillText('RAMPAGE ' + p.rageT.toFixed(1), W / 2, hy - 38 * u); }
  if (G.warpT > 0) { x.fillStyle = 'rgba(154,217,255,' + (.08 + Math.sin(G.t * 5) * .03) + ')'; x.fillRect(0, 0, W, H); }
  if (p.overT > 0) { x.font = '900 12px system-ui'; x.fillStyle = '#ffd23f'; x.fillText('OVERDRIVE ' + p.overT.toFixed(1), W / 2, hy - 24 * u); }
  // banner
  if (G.banner) {
    const b = G.banner, a = Math.min(1, b.life * 2), s = 1 + Math.max(0, b.life - 2.1) * 1.5;
    x.globalAlpha = a; x.textAlign = 'center';
    if (b.sub) { x.font = '800 ' + Math.round(14 * u) + 'px system-ui'; x.fillStyle = '#fff'; x.strokeText(b.sub, W / 2, H * .3 - 34 * u); x.fillText(b.sub, W / 2, H * .3 - 34 * u); }
    x.font = '900 italic ' + Math.round(38 * u * s) + 'px system-ui,-apple-system,sans-serif'; x.lineWidth = 7; x.strokeStyle = 'rgba(0,0,0,.7)'; x.strokeText(b.txt, W / 2, H * .3); x.fillStyle = b.col; x.fillText(b.txt, W / 2, H * .3);
    x.globalAlpha = 1;
  }
  // hurt / low hp vignette
  const low = p.hp / p.maxhp < .3 && !p.down;
  if (G.hurtT > 0 || low) {
    const a = Math.max(G.hurtT > 0 ? G.hurtT : 0, low ? .25 + Math.sin(G.t * 6) * .1 : 0);
    const gr = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75);
    gr.addColorStop(0, 'rgba(255,0,0,0)'); gr.addColorStop(1, 'rgba(255,0,0,' + a + ')'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  }
  if (p.down && !G.over) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.font = '900 ' + Math.round(20 * u) + 'px system-ui'; x.fillStyle = '#fff'; x.fillText(pa.down ? '' : pa.name.toUpperCase() + ' IS COMING TO HELP YOU!', W / 2, H * .45); }
}
function bar(x, bx2, by, w, h, k, col) {
  x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(bx2 - 2, by - 2, w + 4, h + 4);
  x.fillStyle = col; x.fillRect(bx2, by, w * clamp(k, 0, 1), h);
  x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(bx2, by, w * clamp(k, 0, 1), h * .35);
}

/* ---------------- loop ---------------- */
let lastT = performance.now(), paused = false;
function loop(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  if (G && !paused && !G.over) update(dt);
  else if (G && G.over) { G.t += dt; }
  if (!G) updateMenuScene(dt);
  if (!paused) frameFx(dt);
  if (COMPOSER) COMPOSER.render(); else R.render(SCN, CAM);
  drawHUD();
  requestAnimationFrame(loop);
}
