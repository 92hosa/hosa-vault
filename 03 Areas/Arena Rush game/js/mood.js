'use strict';
/* =========================================================
   MOOD: makes battles feel like a night-time outbreak.
   Dimmer light, flashlights on the heroes that point where
   they aim, ground mist, thicker fog at the edges, lightning
   outdoors and flickering power indoors, a dark vignette.
   Menus keep the normal bright lighting.
   ========================================================= */
const MOOD = {theme: null, ready: false, spots: [], mist: [], flash: 0, nextFx: 8, flick: 0, vig: null, battle: false};
function moodTheme(t) { MOOD.theme = t; if (MOOD.ready) MOOD.mist.forEach(m => m.material.color.set(new THREE.Color(t.fog).lerp(new THREE.Color(0xc8d4e0), .25))); }
function moodInit() {
  if (MOOD.ready || !SCN) return; MOOD.ready = true;
  // flashlights, one per hero
  for (let i = 0; i < 2; i++) {
    const s = new THREE.SpotLight(i ? 0xdff4ff : 0xfff1d6, 0, 24, .48, .55, 1.1);
    s.castShadow = false; SCN.add(s); SCN.add(s.target); MOOD.spots.push(s);
  }
  // soft cloudy texture for the ground mist
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  for (let i = 0; i < 26; i++) { const px = 20 + Math.random() * 88, py = 20 + Math.random() * 88, r = 14 + Math.random() * 30;
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const tex = new THREE.CanvasTexture(c);
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map: tex, transparent: true, opacity: .16, depthWrite: false, fog: false}));
    const sz = 11 + Math.random() * 9; m.scale.set(sz, 1, sz); m.position.set(rnd(-25, 25), .35 + i * .05, rnd(-25, 25)); m.rotation.y = Math.random() * TAU;
    m.userData.v = rnd(.25, .6) * (Math.random() < .5 ? -1 : 1); m.renderOrder = 2; m.visible = false; SCN.add(m); MOOD.mist.push(m);
  }
  // dark edges of the screen
  const v = document.createElement('div'); v.id = 'vig';
  v.style.cssText = 'position:fixed;inset:0;pointer-events:none;display:none;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 52%,rgba(0,0,0,.5) 100%)';
  const gl = document.getElementById('gl'); if (gl && gl.parentNode) gl.parentNode.insertBefore(v, gl.nextSibling); MOOD.vig = v;
  if (MOOD.theme) moodTheme(MOOD.theme);
}
function updateMood(dt, battle) {
  if (!MOOD.ready) moodInit(); if (!MOOD.ready || !MOOD.theme) return;
  const t = MOOD.theme, on = battle && G && S.settings.quality !== 'low', indoor = t === THEMES.hive || t === THEMES.lab;
  if (MOOD.battle !== on) { MOOD.battle = on; MOOD.vig.style.display = on ? 'block' : 'none'; MOOD.mist.forEach(m => m.visible = on); if (!on) MOOD.spots.forEach(s => s.intensity = 0); }
  if (!on) { HEROLIGHT.distance = 16; HEMI.intensity = t.hemiI; SUN.intensity = t.sunI; if (SCN.fog) { SCN.fog.near = 34; SCN.fog.far = 80; } return; }
  // night: lightning flashes outside, power flickers inside
  MOOD.nextFx -= dt;
  if (MOOD.nextFx <= 0) { MOOD.nextFx = rnd(11, 24); if (indoor) MOOD.flick = rnd(.6, 1.2); else { MOOD.flash = 1; MOOD.flash2 = .22; } }
  let k = 1;
  if (MOOD.flash > 0) { MOOD.flash -= dt * 2.2; if (MOOD.flash2 > 0) { MOOD.flash2 -= dt; if (MOOD.flash2 <= 0) MOOD.flash = Math.max(MOOD.flash, .8); } }
  if (MOOD.flick > 0) { MOOD.flick -= dt; k = Math.random() < .5 ? .25 : 1; }
  const fl = Math.max(0, MOOD.flash);
  HEMI.intensity = t.hemiI * .9 * k + fl * 3.5; SUN.intensity = t.sunI * .85 * k + fl * 2;
  if (SCN.fog) { SCN.fog.near = 30; SCN.fog.far = 72; }
  // hang the hero light higher so giant bosses don't walk into it and glare white
  HEROLIGHT.position.y = 9.5; HEROLIGHT.distance = 26; HEROLIGHT.intensity = 120;
  // flashlights follow each hero's aim
  G.fighters.forEach((f, i) => { const s = MOOD.spots[i]; if (!s) return;
    s.intensity = f.down ? 0 : 120 * (k < 1 ? .7 : 1); s.position.set(f.x, 2.3, f.z);
    s.target.position.set(f.x + Math.cos(f.ang) * 9, 0, f.z + Math.sin(f.ang) * 9); });
  // mist drifts and wraps around the camera
  for (const m of MOOD.mist) { m.position.x += m.userData.v * dt; m.rotation.y += m.userData.v * .02 * dt;
    if (m.position.x - camPos.x > 26) m.position.x -= 52; if (m.position.x - camPos.x < -26) m.position.x += 52;
    if (m.position.z - camPos.z > 22) m.position.z -= 44; if (m.position.z - camPos.z < -22) m.position.z += 44;
    m.material.opacity = .16 + fl * .12; }
}
