'use strict';
/* =========================================================
   Save data, stats, power level (CP), loot and rewards.
   ========================================================= */
const SAVE_KEY = 'arenarush2';
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const yesterday = () => { const d = new Date(Date.now() - 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

function defaultSave() {
  return {
    v: 2, coins: 300, shards: 15, revives: 1, xp: 0, level: 1,
    hero: 'him', named: false,
    heroes: {
      him: {name: 'Hosa', body: 'hosahd', skin: SKIN_TONES[2], hair: 'twists', hairCol: '#0d0a08', beard: 'stubble', outfit: '#2a2b31', outfit2: '#ff7a1a', weapon: "pulse", secondary: null, grenade: "frag", abilities: ["medkit", null], presets: [null, null, null], armor: null, mods: [null, null], lv: 1},
      her: {name: 'Nova', skin: SKIN_TONES[3], hair: 'puffs', hairCol: '#0d0a08', beard: 'none', outfit: '#2ec4b6', outfit2: '#1b1f2a', weapon: "pulse", secondary: null, grenade: "frag", abilities: ["medkit", null], presets: [null, null, null], armor: null, mods: [null, null], lv: 1},
    },
    brain: 1, tree: {}, respecs: 0,
    weapons: {pulse: 1}, wStar: {}, itemLv: {}, itemRoll: {},
    items: {},
    boxes: {supply: 1, elite: 0, mythic: 0},
    campaign: {}, chests: {},
    endless: {normal: 0, hard: 0, hell: 0},
    bossRush: 0,
    stats: {kills: 0, bosses: 0, boxes: 0, legends: 0, dailies: 0, ch1: 0, ch3: 0, bestWave: 0, hellWave: 0, level: 1, missions: 0},
    ach: {},
    login: {last: '', day: 0},
    dailyDone: '',
    deal: {date: '', item: null, bought: false},
    boost: {xp: 0, coins: 0},
    settings: {sound: true, music: true, quality: 'high', assist: true, shake: true, autoFire: false},
  };
}
let S;
function loadSave() {
  const d = defaultSave();
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (raw) {
      S = Object.assign(d, raw);
      for (const k of ['heroes', 'stats', 'boxes', 'endless', 'settings', 'boost', 'login', 'deal']) S[k] = Object.assign(defaultSave()[k], raw[k] || {});
      for (const h of ['him', 'her']) S.heroes[h] = Object.assign(defaultSave().heroes[h], (raw.heroes || {})[h] || {});
      return;
    }
  } catch (e) {}
  S = d;
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
loadSave();

const partnerId = () => S.hero === 'him' ? 'her' : 'him';
const itemDef = id => ARMORS[id] || MODS[id];
const isArmor = id => !!ARMORS[id];

/* ---------- stats ---------- */
function heroStats(id) {
  const h = S.heroes[id];
  const st = {hp: 100, def: 0, spd: 1, dmg: 1, rate: 1, crit: .05, critDmg: 1, coin: 0, regen: 0, leech: 0, slow: 0, chainChance: 0, phoenix: 0, magnet: 0, nade: 0, pierce: 0, killBoom: 0, ultGain: 0, extraShot: 0, healBonus: 0, lastStand: 0, reviveSpd: 0, cheatDeath: 0, cdr: 0, nadeCharges: 1, freeCast: 0, ultReset: 0, partner: 0};
  st.hp += (h.lv - 1) * 9; st.dmg += (h.lv - 1) * .045 + (S.level - 1) * .01;
  const add = d => {
    if (!d) return;
    if (d.hp) st.hp += d.hp; if (d.def) st.def += d.def; if (d.spd) st.spd += d.spd; if (d.dmg) st.dmg += d.dmg;
    if (d.rate) st.rate += d.rate; if (d.crit) st.crit += d.crit; if (d.critDmg) st.critDmg += d.critDmg; if (d.coin) st.coin += d.coin;
    if (d.regen) st.regen += d.regen; if (d.leech) st.leech += d.leech; if (d.slow) st.slow = Math.max(st.slow, d.slow);
    if (d.chainChance) st.chainChance += d.chainChance; if (d.phoenix) st.phoenix = 1; if (d.magnet) st.magnet += d.magnet; if (d.nade) st.nade += d.nade;
  };
  add(gearStats(h.armor, ARMORS[h.armor])); for (const m of h.mods) add(gearStats(m, MODS[m]));
  { const sb = setBonusOf(h); if (sb) add(sb.st); }
  const ts = treeStats(); add(ts);
  for (const k of ["pierce", "killBoom", "ultGain", "extraShot", "healBonus", "lastStand", "reviveSpd", "cheatDeath", "cdr", "freeCast", "ultReset", "partner"]) if (ts[k]) st[k] = (st[k] || 0) + ts[k];
  if (ts.nadeCharges) st.nadeCharges += ts.nadeCharges;
  if (id !== S.hero && ts.partner) { st.hp *= 1 + ts.partner; st.dmg += ts.partner; }
  st.def = Math.min(.6, Math.max(-.2, st.def));
  const w = WEAPONS[h.weapon], wl = S.weapons[h.weapon] || 1;
  st.weaponDmg = w.dmg * (1 + .12 * (wl - 1)) * st.dmg * starMul(h.weapon);
  return st;
}
/* ---------- fusion, stars and perk rolls ---------- */
const PERKS = [
  {k: 'crit', v: .03, t: v => '+' + Math.round(v * 100) + '% crit chance'},
  {k: 'critDmg', v: .12, t: v => '+' + Math.round(v * 100) + '% crit damage'},
  {k: 'dmg', v: .04, t: v => '+' + Math.round(v * 100) + '% damage'},
  {k: 'rate', v: .04, t: v => '+' + Math.round(v * 100) + '% fire rate'},
  {k: 'hp', v: 15, t: v => '+' + Math.round(v) + ' health'},
  {k: 'spd', v: .03, t: v => '+' + Math.round(v * 100) + '% move speed'},
  {k: 'coin', v: .06, t: v => '+' + Math.round(v * 100) + '% coins'},
  {k: 'regen', v: .6, t: v => '+' + v.toFixed(1) + ' health/sec'},
  {k: 'leech', v: .6, t: v => '+' + v.toFixed(1) + ' health per kill'},
];
const PERK_MUL = {C: 1, R: 1.5, E: 2.2, L: 3.2};
const FUSE_MAX = 5, STAR_MAX = 5;
function rollPerk(id) {
  const d = itemDef(id); if (!d) return null;
  const p = PERKS[Math.random() * PERKS.length | 0], v = p.v * PERK_MUL[d.r] * (.8 + Math.random() * .4);
  return (S.itemRoll[id] = {k: p.k, v: +v.toFixed(3)});
}
function perkText(id) { const r = S.itemRoll && S.itemRoll[id]; if (!r) return ''; const p = PERKS.find(q => q.k === r.k); return p ? p.t(r.v) : ''; }
/* an item's stats with its fusion level (+12% each) and its rolled perk */
function gearStats(id, d) {
  if (!id || !d) return null;
  if (!S.itemRoll[id] && S.items[id]) rollPerk(id);
  const m = 1 + .12 * (S.itemLv[id] || 0), o = {};
  for (const k in d) o[k] = typeof d[k] === 'number' && k !== 'r' ? d[k] * m : d[k];
  const r = S.itemRoll[id]; if (r) o[r.k] = (o[r.k] || 0) + r.v;
  return o;
}
function starMul(wid) { return 1 + .18 * ((S.wStar && S.wStar[wid]) || 0); }
function starCost(wid) { const s = S.wStar[wid] || 0, w = WEAPONS[wid]; return {shards: 15 + s * 20 + Math.round(w.lvl / 2), coins: 2000 + s * 2500 + w.coins * .3 | 0}; }
function fuseWeapon(wid) {
  const s = S.wStar[wid] || 0, c = starCost(wid);
  if ((S.weapons[wid] || 0) < WEAPON_MAXLV || s >= STAR_MAX || S.shards < c.shards || S.coins < c.coins) return false;
  S.shards -= c.shards; S.coins -= c.coins; S.wStar[wid] = s + 1; save(); return true;
}
function starStr(wid) { const s = (S.wStar && S.wStar[wid]) || 0; return s ? '★'.repeat(s) : ''; }
/* armour + weapon synergy sets: wear the armour with a matching gun for a bonus */
const SETS = [
  {name: 'Hazard Squad', armor: ['hazmat', 'medic'], guns: ['inferno', 'frost', 'flak'], st: {dmg: .15, regen: 1}, txt: '+15% damage, +1 health/sec'},
  {name: 'Vanguard', armor: ['riot', 'juggernaut', 'titan', 'vest'], guns: ['breaker', 'tempest', 'flak'], st: {def: .08, hp: 40}, txt: '+8% armour, +40 health'},
  {name: 'Ghost Ops', armor: ['phantom', 'ninja', 'runner'], guns: ['ion', 'twins', 'storm'], st: {crit: .1, critDmg: .3}, txt: '+10% crit, +30% crit damage'},
  {name: 'Star Forged', armor: ['dragon', 'aurora', 'couture'], guns: ['nova', 'hydra', 'arc', 'ripper', 'solar'], st: {dmg: .2, rate: .1}, txt: '+20% damage, +10% fire rate'},
  {name: 'Street Kings', armor: ['hoodie', 'tracksuit', 'bomber'], guns: ['pulse', 'minigun', 'storm'], st: {rate: .12, spd: .06}, txt: '+12% fire rate, +6% speed'},
];
function setBonusOf(h) { if (!h || !h.armor) return null; return SETS.find(s => s.armor.includes(h.armor) && (s.guns.includes(h.weapon) || s.guns.includes(h.secondary))) || null; }
function weaponDps(st, wid) {
  const w = WEAPONS[wid];
  let d = st.weaponDmg * (w.n || 1) * w.rate * st.rate;
  if (w.n) d *= .65;
  if (w.boom) d *= 1 + w.boom * .35;
  if (w.pierce && w.pierce < 50) d *= 1.6;
  if (w.flame) d *= 1.3;
  if (w.chain) d *= 2;
  if (w.orb) d *= 9;
  if (w.beam) d *= 1.7;
  if (w.spin) d *= .8;
  return d * (1 + st.crit * st.critDmg);
}
function heroCP(id) {
  const st = heroStats(id), h = S.heroes[id];
  let cp = weaponDps(st, h.weapon) * 1.2 + st.hp * .8 + st.def * 500 + (st.spd - 1) * 300 + st.regen * 20;
  for (const m of h.mods) if (m) cp += RARITY[MODS[m].r].cp * 22;
  if (h.armor) cp += RARITY[ARMORS[h.armor].r].cp * 15;
  return Math.round(cp);
}
function totalCP() { return heroCP(S.hero) + Math.round(heroCP(partnerId()) * .5) + (S.brain - 1) * 25; }

/* ---------- costs ---------- */
const wUpCost = id => { const w = WEAPONS[id], tier = w.coins + w.shards * 60; return Math.round((150 + tier * .22) * Math.pow(1.55, (S.weapons[id] || 1) - 1)); };
const heroUpCost = id => Math.round(120 * Math.pow(1.33, S.heroes[id].lv - 1));
const HERO_MAXLV = 30;
const BRAIN = [
  {lv: 1, cost: 0,   desc: 'Follows you, shoots the closest enemy, picks you up when you go down.'},
  {lv: 2, cost: 20,  desc: 'Throws grenades into big groups.'},
  {lv: 3, cost: 45,  desc: 'Revives you twice as fast.'},
  {lv: 4, cost: 80,  desc: 'Uses their ultimate when it counts.'},
  {lv: 5, cost: 130, desc: 'Dodge-rolls away from incoming shots.'},
];
const xpNeed = l => Math.round(80 * Math.pow(l, 1.45));
const MAX_LEVEL = 60;

/* ---------- currency helpers ---------- */
function addXP(n) {
  const ups = [];
  if (S.boost.xp > 0) n *= 2;
  S.xp += Math.round(n);
  while (S.level < MAX_LEVEL && S.xp >= xpNeed(S.level)) {
    S.xp -= xpNeed(S.level); S.level++; S.stats.level = S.level;
    const r = {level: S.level, coins: 80 * S.level, box: S.level % 5 === 0 ? 'elite' : 'supply', shards: S.level % 5 === 0 ? 25 : 5};
    if (S.level % 10 === 0) r.box = 'mythic';
    S.coins += r.coins; S.shards += r.shards; S.boxes[r.box]++;
    ups.push(r);
  }
  return ups;
}
function itemsOf(r) { return Object.keys(ARMORS).filter(k => ARMORS[k].r === r && !ARMORS[k].road).concat(Object.keys(MODS).filter(k => MODS[k].r === r)); }

/* Open a reward box. Duplicates turn into coins or a bonus box. */
function openBox(type) {
  if (!S.boxes[type]) return null;
  S.boxes[type]--; S.stats.boxes++;
  const odds = BOXES[type].odds; let roll = Math.random(), r = 'C';
  for (const k of ['L', 'E', 'R', 'C']) { if (roll < odds[k]) { r = k; break; } roll -= odds[k]; }
  const pool = itemsOf(r), id = pool[Math.random() * pool.length | 0];
  const res = {type, id, r, isNew: !S.items[id], coins: 0, bonusBox: null, extraShards: 0};
  if (res.isNew) { S.items[id] = 1; rollPerk(id); if (r === 'L') S.stats.legends++; }
  else if ((S.itemLv[id] || 0) < FUSE_MAX) { S.itemLv[id] = (S.itemLv[id] || 0) + 1; res.fused = S.itemLv[id]; }
  else if (Math.random() < .35) { res.bonusBox = type; S.boxes[type]++; }
  else { res.coins = RARITY[r].dupCoins; S.coins += res.coins; }
  if (Math.random() < .25) { res.extraShards = type === 'mythic' ? 20 : type === 'elite' ? 8 : 3; S.shards += res.extraShards; }
  save();
  return res;
}

/* Equip gear on a hero. An item can only be worn by one hero at a time. */
function equip(heroId, slot, id) {
  const other = S.heroes[heroId === 'him' ? 'her' : 'him'], h = S.heroes[heroId];
  if (id) {
    if (other.armor === id) other.armor = null;
    other.mods = other.mods.map(m => m === id ? null : m);
    h.mods = h.mods.map(m => m === id ? null : m);
  }
  if (slot === 'armor') h.armor = id; else h.mods[slot] = id;
  save();
}

/* ---------- daily systems ---------- */
function loginCheck() {
  const t = today();
  if (S.login.last === t) return null;
  S.login.day = S.login.last === yesterday() ? (S.login.day + 1) % 7 : 0;
  S.login.last = t;
  const r = DAILY_LOGIN[S.login.day];
  if (r.coins) S.coins += r.coins; if (r.shards) S.shards += r.shards; if (r.box) S.boxes[r.box]++;
  save();
  return {day: S.login.day, reward: r};
}
function todaysTwist() { return TWISTS[hashStr(today()) % TWISTS.length]; }
function dailyDeal() {
  if (S.deal.date !== today()) {
    const pool = Object.keys(ARMORS).filter(k => !ARMORS[k].road).concat(Object.keys(MODS)).filter(k => !S.items[k]);
    const rng = hashStr(today() + 'deal');
    S.deal = {date: today(), item: pool.length ? pool[rng % pool.length] : null, bought: false};
    save();
  }
  return S.deal;
}
const DEAL_PRICE = {C: 1200, R: 3000, E: 7500, L: 18000};

/* ---------- achievements ---------- */
function achProgress(a) { return Math.min(a.goal, S.stats[a.stat] || 0); }
function achClaimable() { return ACHIEVEMENTS.filter(a => !S.ach[a.id] && achProgress(a) >= a.goal).length; }

/* ---------- campaign helpers ---------- */
const mKey = (c, m) => c + '-' + m;
function missionUnlocked(c, m) {
  if (c === 0 && m === 0) return true;
  if (m > 0) return S.campaign[mKey(c, m - 1)] > 0;
  return S.campaign[mKey(c - 1, CHAPTERS[c - 1].missions.length - 1)] > 0;
}
function chapterStars(c) { let s = 0; CHAPTERS[c].missions.forEach((_, m) => s += S.campaign[mKey(c, m)] || 0); return s; }

/* ---------- skill tree ---------- */
const treePoints = () => S.level - 1;
const treeSpent = () => Object.keys(S.tree).reduce((s, k) => s + (TREE_NODES[k] ? S.tree[k] || 0 : 0), 0);
const treeFree = () => treePoints() - treeSpent();
const branchSpent = b => TREE[b].rows.flat().reduce((s, n) => s + (S.tree[n.id] || 0), 0);
const rowSpent = (b, ri) => TREE[b].rows[ri].reduce((s, n) => s + (S.tree[n.id] || 0), 0);
/* why a skill can't be bought right now ('' = it can) */
function nodeBlock(id) {
  const n = TREE_NODES[id]; if (!n) return 'Unknown';
  const r = S.tree[id] || 0, tier = TREE_TIERS[n.row];
  if (r >= n.max) return 'Maxed';
  if (n.choice) { const other = TREE[n.branch].rows[n.row].find(o => o !== n); if (S.tree[other.id]) return 'You picked ' + other.name; }
  if (S.level < tier.lvl) return 'Reach level ' + tier.lvl;
  if (branchSpent(n.branch) < tier.req) return 'Spend ' + tier.req + ' points in ' + TREE[n.branch].name;
  if (n.row > 0 && !rowSpent(n.branch, n.row - 1)) return 'Learn a skill in the tier above first';
  if (treeFree() <= 0) return 'No points left';
  return '';
}
function treeStats() {
  const t = {};
  for (const id in S.tree) { const n = TREE_NODES[id], r = S.tree[id]; if (!n || !r) continue; for (const k in n.per) t[k] = (t[k] || 0) + n.per[k] * r; }
  return t;
}
function canBuyNode(id) { return nodeBlock(id) === ''; }

function buyNode(id) { if (!canBuyNode(id)) return false; S.tree[id] = (S.tree[id] || 0) + 1; save(); return true; }
const respecCost = () => S.respecs === 0 ? 0 : Math.min(5000, 500 * S.respecs);
function respecTree() { const c = respecCost(); if (S.coins < c) return false; S.coins -= c; S.tree = {}; S.respecs++; save(); return true; }

/* ---------- loadout presets (3 per hero) ---------- */
const LOADOUT_KEYS = ['weapon', 'secondary', 'grenade', 'abilities', 'armor', 'mods'];
function savePreset(heroId, i, name) {
  const h = S.heroes[heroId], p = {name: name || ('Loadout ' + (i + 1))};
  for (const k of LOADOUT_KEYS) p[k] = JSON.parse(JSON.stringify(h[k]));
  h.presets[i] = p; save();
}
function loadPreset(heroId, i) {
  const h = S.heroes[heroId], p = h.presets[i]; if (!p) return false;
  const other = S.heroes[heroId === 'him' ? 'her' : 'him'];
  h.weapon = S.weapons[p.weapon] ? p.weapon : h.weapon;
  h.secondary = p.secondary && S.weapons[p.secondary] && p.secondary !== h.weapon ? p.secondary : null;
  h.grenade = GRENADES[p.grenade] && S.level >= GRENADES[p.grenade].lvl ? p.grenade : 'frag';
  h.abilities = p.abilities.map(a => a && ABILITIES[a] && S.level >= ABILITIES[a].lvl ? a : null);
  const take = id => { if (!id || !S.items[id]) return null; if (other.armor === id) other.armor = null; other.mods = other.mods.map(m => m === id ? null : m); return id; };
  h.armor = take(p.armor); h.mods = p.mods.map(take);
  save(); return true;
}
