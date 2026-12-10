'use strict';
/* =========================================================
   WEAPON MASTERY: every gun levels up from kills.
   Ranks give +5% damage each; rank 5 turns the gun gold.
   ========================================================= */
const MASTERY_REQ = [40, 150, 400, 1000, 2500];
const MASTERY_NAMES = ['Rookie', 'Bronze', 'Silver', 'Gold', 'Diamond', 'Master'];
function masteryKills(wid) { return (S.mastery || {})[wid] || 0; }
function masteryRank(wid) { const k = masteryKills(wid); let r = 0; while (r < MASTERY_REQ.length && k >= MASTERY_REQ[r]) r++; return r; }
function masteryNext(wid) { const r = masteryRank(wid); return r >= MASTERY_REQ.length ? null : MASTERY_REQ[r]; }
function masteryStars(wid) { const r = masteryRank(wid); return '★'.repeat(r) + '☆'.repeat(MASTERY_REQ.length - r); }
function masteryKill(wid) {
  if (!wid || !WEAPONS[wid]) return;
  S.mastery = S.mastery || {};
  const before = masteryRank(wid); S.mastery[wid] = (S.mastery[wid] || 0) + 1; const after = masteryRank(wid);
  if (after > before) {
    const sh = 10 * after; S.shards += sh;
    if (typeof banner === 'function') banner(WEAPONS[wid].name.toUpperCase() + ' ' + MASTERY_NAMES[after].toUpperCase(), '#ffd23f', 'MASTERY +' + sh + ' SHARDS');
    if (typeof SND !== 'undefined' && SND.levelUp) SND.levelUp();
    if (after === 5 && G && G.fighters) for (const f of G.fighters) if (f.wid === wid) setHeroGun(f.m, wid);
  }
}
/* gold trim for mastered guns */
function goldenGun(g, wid) {
  if (masteryRank(wid) < 5) return;
  const gold = new THREE.MeshStandardMaterial({color: 0xffc83a, metalness: .9, roughness: .25, emissive: 0x4a3000, emissiveIntensity: .4});
  g.traverse(m => { if (m.isMesh && !m.userData.isInk && m.material && m.material.emissiveIntensity < 1) m.material = gold; });
}

/* =========================================================
   DAILY QUESTS: 3 fresh jobs each day, plus a bonus box
   for finishing all three.
   ========================================================= */
const QUEST_TYPES = {
  kills:     {name: n => `Defeat ${n} enemies`, base: 80, step: 6, icon: 'skull'},
  elites:    {name: n => `Defeat ${n} elite enemies`, base: 3, step: .15, icon: 'star'},
  nades:     {name: n => `Throw ${n} grenades`, base: 10, step: .4, icon: 'frag'},
  abilities: {name: n => `Use abilities ${n} times`, base: 8, step: .3, icon: 'heal'},
  games:     {name: n => `Play ${n} battles`, base: 3, step: 0, icon: 'play'},
  missions:  {name: n => `Win ${n} campaign missions`, base: 2, step: 0, icon: 'trophy'},
  wave:      {name: n => `Reach wave ${n} in Endless`, base: 6, step: .25, icon: 'skull', max: 1},
  coins:     {name: n => `Earn ${fmt(n)} coins in battle`, base: 1500, step: 120, icon: 'coin'},
  bosses:    {name: n => `Defeat ${n} boss${n > 1 ? 'es' : ''}`, base: 1, step: .05, icon: 'skull'},
};
function rollQuests() {
  const rng = (() => { let s = hashStr(today() + 'q'); return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); })();
  const pool = Object.keys(QUEST_TYPES).filter(k => !(k === 'bosses' && S.level < 6) && !(k === 'missions' && S.level > 40));
  const list = [];
  while (list.length < 3) {
    const k = pool[rng() * pool.length | 0]; if (list.some(q => q.type === k)) continue;
    const t = QUEST_TYPES[k], need = Math.max(1, Math.round(t.base + t.step * S.level));
    const reward = list.length === 0 ? {coins: 400 + S.level * 40} : list.length === 1 ? {shards: 15 + (S.level >> 2)} : {coins: 250 + S.level * 30, shards: 8};
    list.push({type: k, need, have: 0, reward, claimed: false});
  }
  S.quests = {day: today(), list, bonus: false};
}
function questsToday() { if (!S.quests || S.quests.day !== today()) rollQuests(); return S.quests; }
function questAdd(type, n = 1) {
  const Q = questsToday();
  for (const q of Q.list) if (q.type === type && !q.claimed) q.have = QUEST_TYPES[type].max ? Math.max(q.have, n) : q.have + n;
}
function questReady(q) { return !q.claimed && q.have >= q.need; }
function questClaimable() { const Q = questsToday(); return Q.list.filter(questReady).length + (Q.list.every(q => q.claimed) && !Q.bonus ? 1 : 0); }
function claimQuest(i) {
  const Q = questsToday(), q = Q.list[i]; if (!q || !questReady(q)) return null;
  q.claimed = true; if (q.reward.coins) S.coins += q.reward.coins; if (q.reward.shards) S.shards += q.reward.shards; save(); return q.reward;
}
function claimQuestBonus() { const Q = questsToday(); if (Q.bonus || !Q.list.every(q => q.claimed)) return false; Q.bonus = true; S.boxes.elite++; save(); return true; }

/* =========================================================
   RANK ROAD: a prize for every level you reach, 2 to 60.
   Level 60 unlocks armour you can't get anywhere else.
   ========================================================= */
function roadReward(L) {
  if (L === 60) return {box: 'mythic', n: 2, item: 'champion', label: 'Champion Regalia + 2 Mythic Boxes', icon: 'armor', big: 1};
  if (L % 10 === 0) return L >= 30 ? {box: 'mythic', n: 1, shards: L, label: 'Mythic Box + ' + L + ' shards', icon: 'box', big: 1} : {box: 'elite', n: 1, shards: L, label: 'Elite Box + ' + L + ' shards', icon: 'box', big: 1};
  if (L % 5 === 0) return {box: 'supply', n: 1, shards: 20 + Math.round(L / 2), label: "Supply Box + " + (20 + Math.round(L / 2)) + ' shards', icon: 'box'};
  return {coins: 150 + L * 25, label: fmt(150 + L * 25) + ' coins', icon: 'coin'};
}
function roadSave() { return S.road || (S.road = {}); }
function roadClaimable() { let n = 0; for (let L = 2; L <= S.level; L++) if (!roadSave()[L]) n++; return n; }
function claimRoad(L) {
  if (L < 2 || L > S.level || roadSave()[L]) return null;
  const r = roadReward(L); roadSave()[L] = 1;
  if (r.coins) S.coins += r.coins; if (r.shards) S.shards += r.shards; if (r.box) S.boxes[r.box] = (S.boxes[r.box] || 0) + (r.n || 1);
  if (r.item) S.items[r.item] = 1;
  save(); return r;
}
