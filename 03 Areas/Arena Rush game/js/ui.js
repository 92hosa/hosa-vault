'use strict';
/* =========================================================
   MENUS: home, campaign, endless, loadout, store, boxes,
   heroes (character creator), achievements, settings.
   ========================================================= */
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'k' : Math.round(n).toLocaleString();
const IC = {coin: icon('coin'), shard: icon('shard'), rev: '<i class="ic rev"></i>', cp: '<i class="ic cp"></i>', star: '<i class="ic star"></i>', star0: '<i class="ic star off"></i>'};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const hexStr = n => '#' + n.toString(16).padStart(6, '0');

const UI = {
  cur: 'home', arg: null, heroTab: 'him', storeTab: 'weapons', chapter: 0, picker: null, boxQueue: [], lastMode: null,
  el: null,
  init() {
    this.el = $('ui');
    this.el.addEventListener('click', e => this.click(e));
    this.el.addEventListener('input', e => this.input(e));
    $('pauseBtn').onclick = () => this.togglePause();
    document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); if (G && !G.over && !paused) this.togglePause(); } });
    this.toMenuScene();
    if (!S.named) { this.heroTab = 'him'; this.show('heroes', {intro: true}); }
    else this.show('home');
    const lg = loginCheck(); if (lg) setTimeout(() => this.popup('Daily reward: day ' + (lg.day + 1), this.rewardLine(lg.reward) + '<p class="small">Come back tomorrow for day ' + ((lg.day + 1) % 7 + 1) + '. Miss a day and the streak resets.</p>'), 600);
  },
  rewardLine(r) {
    const a = []; if (r.coins) a.push(IC.coin + ' ' + fmt(r.coins) + ' coins'); if (r.shards) a.push(IC.shard + ' ' + r.shards + ' shards'); if (r.box) a.push('<span style="color:' + BOXES[r.box].col + '">1 ' + BOXES[r.box].name + '</span>');
    return '<div class="rewards">' + a.map(s => '<div>' + s + '</div>').join('') + '</div>';
  },
  toMenuScene() { paused = false; buildMenuScene(); $('pauseBtn').style.display = 'none'; },
  topbar(back) {
    const need = xpNeed(S.level), k = S.level >= MAX_LEVEL ? 1 : S.xp / need;
    return `<div class="topbar">${back ? `<button class="back" data-a="go" data-v="${back}">‹ Back</button>` : ''}
      <div class="lvl"><b>${S.level}</b><div><small>LEVEL</small><div class="xpbar"><div style="width:${k * 100}%"></div></div></div></div>
      <div class="pill cp">${IC.cp} ${fmt(totalCP())} <small>POWER</small></div>
      <div class="pill">${IC.coin} ${fmt(S.coins)}</div><div class="pill">${IC.shard} ${fmt(S.shards)}</div><div class="pill">${IC.rev} ${S.revives}</div></div>`;
  },
  show(name, arg) {
    this.cur = name; this.arg = arg; this.picker = null;
    const fn = this['s_' + name]; this.el.className = 'ui on ' + name; this.el.innerHTML = fn.call(this, arg); this.el.scrollTop = 0;
    $('pauseBtn').style.display = 'none';
  },
  refresh() { const st = this.el.querySelector('.scroll'), y = st ? st.scrollTop : 0; this.show(this.cur, this.arg); const s2 = this.el.querySelector('.scroll'); if (s2) s2.scrollTop = y; },
  hide() { this.el.className = 'ui'; this.el.innerHTML = ''; },
  toast(msg, col) { const t = $('toast'); t.innerHTML = msg; t.style.borderColor = col || '#3dfcff'; t.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => t.classList.remove('on'), 2200); },
  popup(title, html, buttons) {
    const p = document.createElement('div'); p.className = 'popup';
    p.innerHTML = `<div class="card"><h2>${title}</h2>${html}<div class="row">${buttons || '<button class="btn main" data-close>Nice!</button>'}</div></div>`;
    document.body.appendChild(p);
    p.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; SND.ui(); if (b.dataset.cb) this[b.dataset.cb](b.dataset.v); p.remove(); this.refreshTop(); });
  },
  refreshTop() { if (this.el.classList.contains('on') && !G) this.refresh(); },

  /* ---------------- screens ---------------- */
  s_home() {
    const ach = achClaimable(), boxes = S.boxes.supply + S.boxes.elite + S.boxes.mythic, dailyNew = S.dailyDone !== today();
    const nextM = (() => { for (let c = 0; c < CHAPTERS.length; c++) for (let m = 0; m < 6; m++) if (!S.campaign[mKey(c, m)]) return {c, m}; return null; })();
    const TI = {'go:campaign': 'play', 'go:endless': 'skull', bossrush: 'skull', daily: 'star', 'go:loadout': 'gun', 'go:store': 'coin', 'go:boxes': 'box', 'go:skills': 'tree', 'go:heroes': 'decoy', 'go:ach': 'trophy', 'go:quests': 'star', 'go:pets': 'drone', 'go:road': 'orbital', 'go:settings': 'gear'};
    const b = (a, label, sub, badge, cls = '', lock) => `<button class="tile ${cls} ${lock ? 'locked' : ''}" data-a="${a}">${badge ? `<span class="badge">${badge}</span>` : ''}<img class="ti" src="${iconURL(lock ? 'lock' : TI[a] || 'star', 48)}" alt=""><div><b>${label}</b><small>${sub}</small></div></button>`;

    return this.topbar() + `<div class="home">
      <div class="left">
        <h1 class="logo">ARENA<span>RUSH</span></h1>
        <div class="tag">${esc(S.heroes.him.name)} &amp; ${esc(S.heroes.her.name)} vs the Invasion</div>
        <button class="btn play" data-a="playNext">${nextM ? 'PLAY<small>Chapter ' + (nextM.c + 1) + ' · ' + esc(CHAPTERS[nextM.c].missions[nextM.m].name) + '</small>' : 'CAMPAIGN CLEARED<small>Replay for stars</small>'}</button>
        <div class="tiles">
          ${b('go:campaign', 'Campaign', CHAPTERS.length * 6 + ' missions · 4 bosses')}
          ${b('go:endless', 'Endless', 'Normal · Hard · Hell')}
          ${b('bossrush', 'Boss Rush', S.level < 8 ? 'Unlocks at level 8' : 'Best: ' + S.bossRush + ' bosses', '', '', S.level < 8)}
          ${b('daily', 'Daily Challenge', dailyNew ? todaysTwist().name : 'Done for today', dailyNew ? 'NEW' : '', 'gold', !dailyNew)}
        </div>
      </div>
      <div class="dock">
        ${b('go:loadout', 'Loadout', 'Gear up')}
        ${b('go:store', 'Store', 'Guns & boxes', dailyDeal().item && !S.deal.bought ? 'DEAL' : '')}
        ${b('go:boxes', 'Boxes', 'Open rewards', boxes || '')}
        ${b('go:skills', 'Skill Tree', treeFree() ? treeFree() + ' points to spend' : 'Plan your build', treeFree() || '')}
        ${b('go:heroes', 'Heroes', 'Look & names')}

        ${b('go:road', 'Rank Road', 'A prize every level', roadClaimable() || '')}
        ${b('go:pets', 'Pets', petsSave().active ? PETS[petsSave().active].name + ' Lv ' + petLevel(petsSave().active) : S.level < 3 ? 'Unlocks at level 3' : 'Get your first pet', !petsSave().active && S.level >= 3 ? 'NEW' : '')}
        ${b('go:quests', 'Daily Quests', questsToday().list.filter(q => q.claimed).length + '/3 done today', questClaimable() || '')}
        ${b('go:ach', 'Trophies', 'Achievements', ach || '')}
        ${b('go:settings', 'Settings', 'Sound & controls')}
      </div></div>`;
  },
  s_campaign() {
    const c = this.chapter, ch = CHAPTERS[c], stars = chapterStars(c), cp = totalCP();
    const tabs = CHAPTERS.map((h, i) => { const lock = !missionUnlocked(i, 0); return `<button class="tab ${i === c ? 'on' : ''} ${lock ? 'locked' : ''}" data-a="chapter" data-v="${i}">${i + 1}. ${h.name}</button>`; }).join('');
    const TYPE = {waves: 'Clear the waves', survive: 'Survive the timer', defend: 'Protect the core', boss: 'Boss fight', elite: 'Hunt elites', collect: 'Collect cores'};
    const ms = ch.missions.map((md, m) => {
      const lock = !missionUnlocked(c, m), st = S.campaign[mKey(c, m)] || 0, under = cp < md.cp;
      return `<div class="mission ${lock ? 'locked' : ''} ${md.type === 'boss' ? 'boss' : ''}">
        <div class="mnum">${c + 1}-${m + 1}</div>
        <div class="minfo"><b>${esc(md.name)}</b><small>${TYPE[md.type]}${md.waves ? ' · ' + md.waves + ' waves' : ''}${md.time ? ' · ' + md.time + 's' : ''}${md.need ? ' · ' + md.need : ''}</small>
        <div class="stars">${[1, 2, 3].map(i => i <= st ? IC.star : IC.star0).join('')}</div></div>
        <div class="mcp ${under ? 'bad' : 'good'}">${IC.cp} ${md.cp}<small>${under ? 'Under-powered' : 'Ready'}</small></div>
        <button class="btn ${lock ? '' : 'main'}" data-a="mission" data-v="${m}" ${lock ? 'disabled' : ''}>${lock ? 'Locked' : st ? 'Replay' : 'Play'}</button></div>`;
    }).join('');
    const chests = STAR_CHESTS.map((n, i) => { const k = mKey(c, 'chest' + i), got = S.chests[k], ready = stars >= n && !got; return `<button class="chest ${got ? 'got' : ready ? 'ready' : ''}" data-a="chest" data-v="${i}" ${ready ? '' : 'disabled'}>${IC.star} ${n}<small>${got ? 'Claimed' : i === 2 ? 'Mythic Box' : 'Elite Box'}</small></button>`; }).join('');
    return this.topbar('home') + `<div class="panel scroll"><h2>Campaign</h2><div class="tabs">${tabs}</div>
      <div class="chests"><span>Chapter stars: <b>${stars}/18</b></span>${chests}</div>
      ${this.worldMap(c)}
      <p class="small">Stars: 1 for finishing, 1 for ending above half health, 1 if your partner never goes down. Your power ${IC.cp} ${cp}.</p>
      ${ms}</div>`;
  },
  /* illustrated chapter map: a glowing route through the six missions */
  worldMap(c) {
    const ch = CHAPTERS[c], th = {docks: ['#0b2a3a', '#1f5a6a', '#ffb020', 'DUBLIN DOCKS'], neon: ['#1a0b2e', '#4a1a6a', '#ff4fd8', 'NEON DISTRICT'], hive: ['#10240e', '#2f5a1f', '#9dff5a', 'THE HIVE'], lab: ['#0a1a2a', '#1a3f5a', '#3dfcff', 'BLACK LAB']}[ch.theme] || ['#121831', '#2a3a6a', '#ffd23f', ''];
    const P = [[10, 78], [28, 52], [46, 72], [62, 40], [78, 62], [90, 24]];
    const path = 'M' + P.map(p => p.join(' ')).join(' L');
    let done = -1; ch.missions.forEach((md, m) => { if (S.campaign[mKey(c, m)]) done = m; });
    const nodes = ch.missions.map((md, m) => {
      const lock = !missionUnlocked(c, m), st = S.campaign[mKey(c, m)] || 0, boss = md.type === 'boss', cur = !lock && !st;
      return `<button class="mnode ${lock ? 'locked' : ''} ${boss ? 'boss' : ''} ${cur ? 'cur' : ''}" style="left:${P[m][0]}%;top:${P[m][1]}%" data-a="mission" data-v="${m}" ${lock ? 'disabled' : ''} title="${esc(md.name)}">
        <span class="nn">${boss ? '☠' : c + 1 + '-' + (m + 1)}</span><span class="ns">${[1, 2, 3].map(i => i <= st ? '★' : '☆').join('')}</span><span class="nl">${esc(md.name)}</span></button>`;
    }).join('');
    const prog = done >= 0 ? 'M' + P.slice(0, done + 2).map(p => p.join(' ')).join(' L') : '';
    return `<div class="wmap" style="--a:${th[0]};--b:${th[1]};--g:${th[2]}"><div class="wmt">${th[3]}</div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${path}" class="route"/>${prog ? `<path d="${prog}" class="route done"/>` : ''}</svg>${nodes}</div>`;
  },
  s_endless() {
    const cp = totalCP();
    const cards = Object.keys(DIFFS).map(k => {
      const d = DIFFS[k], lock = cp < d.cp;
      return `<div class="diff ${lock ? 'locked' : ''}" style="--c:${d.col}"><h3>${d.name}</h3><div class="mult">x${d.mult} rewards</div>
        <p>Enemies ${Math.round(d.hp * 100)}% health, ${Math.round(d.dmg * 100)}% damage.<br>${BOXES[d.box].name} every 5 waves.${k === 'hell' ? '<br>+3 shards every 3 waves.' : ''}</p>
        <div class="best">Best wave: <b>${S.endless[k]}</b></div>
        <div class="req ${lock ? 'bad' : 'good'}">${IC.cp} ${d.cp ? 'Needs ' + d.cp + ' power' : 'No requirement'}</div>
        <button class="btn main" data-a="endless" data-v="${k}" ${lock ? 'disabled' : ''}>${lock ? 'Locked' : 'Start'}</button></div>`;
    }).join('');
    return this.topbar('home') + `<div class="panel scroll"><h2>Endless Waves</h2><p class="small">Waves never stop. Every 10th wave is a boss. Coins and XP are multiplied by the difficulty. Your power: ${IC.cp} ${cp}</p><div class="diffs">${cards}</div></div>`;
  },
  statLine(id) {
    const st = heroStats(id), h = S.heroes[id], dps = weaponDps(st, h.weapon);
    return `<div class="stats"><div><small>HEALTH</small><b>${Math.round(st.hp)}</b></div><div><small>DPS</small><b>${fmt(dps)}</b></div><div><small>ARMOUR</small><b>${Math.round(st.def * 100)}%</b></div><div><small>SPEED</small><b>${Math.round(st.spd * 100)}%</b></div><div><small>CRIT</small><b>${Math.round(st.crit * 100)}%</b></div><div><small>POWER</small><b>${heroCP(id)}</b></div></div>`;
  },
  itemDesc(id) {
    const b = this.itemDesc0(id), lv = (S.itemLv && S.itemLv[id]) || 0, pk = typeof perkText === 'function' ? perkText(id) : '';
    return b + (lv ? ' · <b style="color:#ffd23f">FUSED +' + lv + '</b>' : '') + (pk ? '<br><span style="color:#7dffb0">✦ ' + pk + '</span>' : '');
  },
  itemDesc0(id) {
    const d = itemDef(id); if (!d) return '';
    if (d.desc && !ARMORS[id]) return d.desc;
    const a = []; if (d.hp) a.push('+' + d.hp + ' HP'); if (d.def) a.push((d.def > 0 ? '+' : '') + Math.round(d.def * 100) + '% armour'); if (d.spd) a.push((d.spd > 0 ? '+' : '') + Math.round(d.spd * 100) + '% speed'); if (d.regen) a.push('+' + d.regen + ' HP/s'); if (d.coin) a.push('+' + Math.round(d.coin * 100) + '% coins');
    return a.join(', ');
  },
  s_loadout() {
    const id = this.heroTab, h = S.heroes[id], other = id === 'him' ? 'her' : 'him', w = WEAPONS[h.weapon], wl = S.weapons[h.weapon] || 1;
    const w2 = h.secondary ? WEAPONS[h.secondary] : null, gd = GRENADES[h.grenade] || GRENADES.frag;
    const slot = (key, label, ic, val, desc, r, col) => `<button class="slot ${this.picker === key ? 'sel' : ''}" data-a="pick" data-v="${key}" style="${r ? '--rc:' + RARITY[r].col : col ? '--rc:' + col : ''}"><img class="sic" src="${iconURL(ic, 48, col)}" alt=""><div><small>${label}</small><b>${val}</b><span>${desc}</span></div></button>`;
    const wCost = wUpCost(h.weapon), hCost = heroUpCost(id);
    const ar = h.armor ? ARMORS[h.armor] : null;
    const abSlot = i => { const a = h.abilities[i] && ABILITIES[h.abilities[i]]; return slot('ab' + i, 'ABILITY ' + (i + 1), a ? a.icon : 'lock', a ? a.name : 'Empty', a ? a.desc + ' (' + a.cd + 's)' : 'Tap to pick', null, a ? ICON_COL[a.icon] : '#9aa3b8'); };
    let picker = '';
    if (this.picker !== null && this.picker !== undefined) {
      const p = this.picker; let rows = '', title = '';
      const row = (on, ic, col, name, sub, desc, act, v, lock) => `<div class="prow ${on ? 'on' : ''} ${lock ? 'locked' : ''}"><img class="pic" src="${iconURL(ic, 48, col)}" alt=""><div><b style="color:${col}">${name}</b> <small>${sub}</small><br><small>${desc}</small></div><button class="btn sm ${on ? '' : 'main'}" data-a="${act}" data-v="${v}" ${lock ? 'disabled' : ''}>${lock ? lock : on ? 'Equipped' : 'Equip'}</button></div>`;
      if (p === 'weapon' || p === 'secondary') {
        title = p === 'weapon' ? 'Primary gun' : 'Secondary gun (swap in battle)';
        if (p === 'secondary') rows += `<div class="prow"><div><b>No secondary</b></div><button class="btn sm" data-a="equipW" data-v="">Remove</button></div>`;
        rows += Object.keys(S.weapons).map(k => row((p === 'weapon' ? h.weapon : h.secondary) === k, 'gun', hexStr(WEAPONS[k].col), WEAPONS[k].name, 'Lv ' + S.weapons[k] + (starStr(k) ? ' <span class="stars">' + starStr(k) + '</span>' : '') + ' · <span class="mstar">' + masteryStars(k) + '</span>', WEAPONS[k].desc + ' · Mastery: ' + MASTERY_NAMES[masteryRank(k)] + (masteryNext(k) ? ' (' + masteryKills(k) + '/' + masteryNext(k) + ' kills)' : ' (max, golden gun)'), 'equipW', k)).join('');
        rows += '<p class="small">Buy more guns in the Store.</p>';
      } else if (p === 'grenade') {
        title = 'Grenade';
        rows = Object.keys(GRENADES).map(k => { const g = GRENADES[k]; return row(h.grenade === k, g.icon, hexStr(g.col), g.name, g.cd + 's recharge', g.desc, 'equipG', k, S.level < g.lvl ? 'Level ' + g.lvl : ''); }).join('');
      } else if (p === 'ab0' || p === 'ab1') {
        title = 'Ability ' + (p === 'ab0' ? 1 : 2); const i = +p[2];
        rows = `<div class="prow"><div><b>Nothing</b></div><button class="btn sm" data-a="equipA" data-v="">Remove</button></div>` + Object.keys(ABILITIES).map(k => { const a = ABILITIES[k], inOther = h.abilities[1 - i] === k; return row(h.abilities[i] === k, a.icon, ICON_COL[a.icon], a.name, a.cd + 's cooldown' + (inOther ? ' · in other slot' : ''), a.desc, 'equipA', k, S.level < a.lvl ? 'Level ' + a.lvl : ''); }).join('');
      } else {
        title = p === 'armor' ? 'Armour' : 'Mod ' + (p + 1);
        const list = Object.keys(S.items).filter(k => p === 'armor' ? isArmor(k) : !isArmor(k)).sort((a, b) => 'LERC'.indexOf(itemDef(a).r) - 'LERC'.indexOf(itemDef(b).r));
        rows = `<div class="prow"><div><b>Nothing</b></div><button class="btn sm" data-a="equipI" data-v="">Remove</button></div>` + list.map(k => {
          const d = itemDef(k), on = p === 'armor' ? h.armor === k : h.mods[p] === k, worn = S.heroes[other].armor === k || S.heroes[other].mods.includes(k) ? ' · on ' + esc(S.heroes[other].name) : h.mods.includes(k) && !on ? ' · other slot' : '';
          return row(on, p === 'armor' ? 'armor' : 'mod', RARITY[d.r].col, d.name, RARITY[d.r].name + worn, this.itemDesc(k), 'equipI', k);
        }).join('') + (list.length ? '' : '<p class="small">No items yet. Open reward boxes to find armour and mods.</p>');
      }
      picker = `<div class="picker"><div class="ph"><b>${title}</b><button class="btn sm" data-a="closePick">Done</button></div>${rows}</div>`;
    }
    const brain = BRAIN[S.brain - 1], nextB = BRAIN[S.brain];
    const presets = h.presets.map((p, i) => `<div class="preset ${p ? '' : 'empty'}"><b>${p ? esc(p.name) : 'Empty slot ' + (i + 1)}</b>${p ? `<div class="pico">${[p.weapon, p.secondary].filter(Boolean).map(k => `<img src="${iconURL('gun', 32, hexStr(WEAPONS[k].col))}">`).join('')}<img src="${iconURL(GRENADES[p.grenade] ? GRENADES[p.grenade].icon : 'frag', 32)}">${p.abilities.filter(Boolean).map(k => `<img src="${iconURL(ABILITIES[k].icon, 32)}">`).join('')}</div>` : ''}<div class="row">${p ? `<button class="btn sm main" data-a="loadP" data-v="${i}">Use</button>` : ''}<button class="btn sm" data-a="saveP" data-v="${i}">${p ? 'Overwrite' : 'Save current'}</button></div></div>`).join('');
    return this.topbar('home') + `<div class="panel scroll"><h2>Loadout</h2>
      <div class="tabs"><button class="tab ${id === 'him' ? 'on' : ''}" data-a="heroTab" data-v="him">${esc(S.heroes.him.name)}</button><button class="tab ${id === 'her' ? 'on' : ''}" data-a="heroTab" data-v="her">${esc(S.heroes.her.name)}</button></div>
      <div class="playas">${S.hero === id ? '<b>You play as ' + esc(h.name) + '</b>. ' + esc(S.heroes[other].name) + ' is your AI partner and uses the gear you give them.' : esc(h.name) + ' is your <b>AI partner</b>. <button class="btn sm" data-a="playAs" data-v="' + id + '">Play as ' + esc(h.name) + ' instead</button>'}<br><small>Ultimate: <b>${HERO_KITS[id].ult}</b>. ${HERO_KITS[id].ultDesc}</small></div>
      ${this.statLine(id)}
      <h3 class="sub">Weapons</h3><div class="slots">
        ${slot('weapon', 'PRIMARY', 'gun', `<span style="color:${hexStr(w.col)}">${w.name}</span> Lv ${wl} <span class="mstar">${masteryStars(h.weapon)}</span>`, MASTERY_NAMES[masteryRank(h.weapon)] + " mastery: +" + masteryRank(h.weapon) * 5 + "% damage", null, hexStr(w.col))}
        ${slot('secondary', 'SECONDARY', w2 ? 'gun' : 'lock', w2 ? `<span style="color:${hexStr(w2.col)}">${w2.name}</span> Lv ${S.weapons[h.secondary]}` : 'Empty', w2 ? 'Tap the swap button in battle' : 'Tap to pick a second gun', null, w2 ? hexStr(w2.col) : '#9aa3b8')}
      </div>
      <h3 class="sub">Grenade &amp; abilities</h3><div class="slots three">
        ${slot('grenade', 'GRENADE', gd.icon, gd.name, gd.desc, null, hexStr(gd.col))}
        ${abSlot(0)}${abSlot(1)}
      </div>
      <h3 class="sub">Gear</h3><div class="slots three">
        ${slot('armor', 'ARMOUR', 'armor', ar ? ar.name : 'Empty', ar ? this.itemDesc(h.armor) : 'Tap to equip', ar ? ar.r : null)}
        ${slot(0, 'MOD 1', 'mod', h.mods[0] ? MODS[h.mods[0]].name : 'Empty', h.mods[0] ? MODS[h.mods[0]].desc : 'Tap to equip', h.mods[0] ? MODS[h.mods[0]].r : null)}
        ${slot(1, 'MOD 2', 'mod', h.mods[1] ? MODS[h.mods[1]].name : 'Empty', h.mods[1] ? MODS[h.mods[1]].desc : 'Tap to equip', h.mods[1] ? MODS[h.mods[1]].r : null)}
      </div>
      ${picker}
      <h3 class="sub">Saved loadouts</h3><div class="presets">${presets}</div>
      <h3 class="sub">Upgrades</h3><div class="ups">
        ${wl < WEAPON_MAXLV ? `<div class="up"><div><b>Upgrade ${w.name}</b><small>Lv ${wl}/${WEAPON_MAXLV} · +12% damage per level · at Lv ${WEAPON_MAXLV} it can be FUSED</small></div><button class="btn main" data-a="upW" ${S.coins < wCost ? 'disabled' : ''}>${IC.coin + ' ' + fmt(wCost)}</button></div>`
          : (() => { const s = S.wStar[h.weapon] || 0, c = starCost(h.weapon); return `<div class="up fuse"><div><b>Fuse ${w.name} <span class="stars">${'★'.repeat(s)}${'☆'.repeat(STAR_MAX - s)}</span></b><small>Overcharge the core: +18% damage per star</small></div><button class="btn main" data-a="fuseW" ${s >= STAR_MAX || S.shards < c.shards || S.coins < c.coins ? 'disabled' : ''}>${s >= STAR_MAX ? 'MAXED' : IC.shard + ' ' + c.shards + ' ' + IC.coin + ' ' + fmt(c.coins)}</button></div>`; })()}
        ${(() => { const sb = setBonusOf(h); return sb ? `<div class="up set on"><div><b>SET BONUS: ${sb.name}</b><small>${sb.txt}</small></div></div>` : `<div class="up set"><div><b>Set bonuses</b><small>${SETS.map(s => `<b>${s.name}</b>: ${s.armor.map(k => ARMORS[k] ? ARMORS[k].name : k).join(' / ')} + ${s.guns.map(k => WEAPONS[k].name).join(' / ')} → ${s.txt}`).join('<br>')}</small></div></div>`; })()}
        <div class="up"><div><b>Train ${esc(h.name)}</b><small>Rank ${h.lv}/${HERO_MAXLV} · +9 HP and +4.5% damage per rank</small></div><button class="btn main" data-a="upH" ${h.lv >= HERO_MAXLV || S.coins < hCost ? 'disabled' : ''}>${h.lv >= HERO_MAXLV ? 'MAX' : IC.coin + ' ' + fmt(hCost)}</button></div>
        <div class="up"><div><b>Partner Brain Lv ${S.brain}/5</b><small>${brain.desc}${nextB ? '<br>Next: ' + nextB.desc : ''}</small></div><button class="btn main" data-a="upB" ${!nextB || S.shards < nextB.cost ? 'disabled' : ''}>${nextB ? IC.shard + ' ' + nextB.cost : 'MAX'}</button></div>
      </div></div>`;
  },
  s_skills() {
    const free = treeFree(), rc = respecCost(), b = this.branch || 'gunner', br = TREE[b], spent = branchSpent(b);
    const tabs = Object.keys(TREE).map(k => `<button class="tab btab ${k === b ? 'on' : ''}" style="--bc:${TREE[k].col}" data-a="branch" data-v="${k}"><img src="${iconURL(TREE[k].icon, 32, TREE[k].col)}" alt="">${TREE[k].name}<small>${branchSpent(k)} pts</small></button>`).join('');
    const nodeHtml = n => {
      const r = S.tree[n.id] || 0, why = nodeBlock(n.id), can = why === '', picked = r > 0;
      const locked = !can && !picked && why !== 'No points left';
      const pips = Array.from({length: n.max}, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('');
      return `<button class="node ${picked ? 'has' : ''} ${r >= n.max ? 'full' : ''} ${locked ? 'locked' : ''} ${n.cap ? 'cap' : ''}" style="--bc:${br.col}" data-a="buyNode" data-v="${n.id}" ${can ? '' : 'disabled'}>
        <div class="nr">${locked ? icon('lock', 'ni') : n.max > 1 ? r + '/' + n.max : r ? '✓' : '1'}</div>
        <b>${n.name}</b><small>${n.txt}${n.max > 1 ? ' per rank' : ''}</small><div class="pips">${pips}</div>${!can && !picked && why !== 'Maxed' ? `<small class="req">${why}</small>` : ''}</button>`;
    };
    const rows = br.rows.map((row, ri) => {
      const t = TREE_TIERS[ri], open = S.level >= t.lvl && spent >= t.req, cap = ri === br.rows.length - 1;
      return `<div class="trow ${open ? 'open' : ''} ${cap ? 'caprow' : ''}" style="--bc:${br.col}">
        <div class="tlabel"><b>TIER ${ri + 1}</b><small>Lv ${t.lvl}${t.req ? ' · ' + t.req + ' pts' : ''}</small>${row.length > 1 ? '<span class="pick">PICK ONE</span>' : ''}</div>
        <div class="tnodes ${row.length > 1 ? 'two' : ''}">${row.map(nodeHtml).join('<div class="or">OR</div>')}</div></div>`;
    }).join('<div class="tlink" style="--bc:' + br.col + '"></div>');
    return this.topbar('home') + `<div class="panel scroll"><h2>${icon('tree', 'hic')} Skill Tree</h2>
      <div class="treehead"><div class="pts"><b>${free}</b><small>POINTS</small></div>
      <p class="small">1 point every level (${MAX_LEVEL - 1} max). One full path costs about ${branchPathCost('gunner')} points, so you can finish 2 branches at most. Each tier opens at a level and needs points in that branch. <b>Pick-one</b> tiers lock the other skill until you reset. Skills work for both heroes.</p>
      <button class="btn" data-a="respec" ${treeSpent() ? '' : 'disabled'}>Reset tree<small>${rc ? IC.coin + ' ' + fmt(rc) : 'First reset free'}</small></button></div>
      <div class="tabs">${tabs}</div>
      <div class="bdesc" style="--bc:${br.col}"><b>${br.name}</b> · ${br.desc} · ${spent} points spent</div>
      <div class="tree2">${rows}</div></div>`;
  },
  s_store() {
    const t = this.storeTab;
    const tabs = [['weapons', 'Weapons'], ['boxes', 'Boxes'], ['special', 'Specials'], ['deal', 'Daily Deal']].map(([k, n]) => `<button class="tab ${t === k ? 'on' : ''}" data-a="storeTab" data-v="${k}">${n}</button>`).join('');
    let body = '';
    if (t === 'weapons') body = Object.keys(WEAPONS).map(k => {
      const w = WEAPONS[k], own = S.weapons[k], lock = S.level < w.lvl, afford = S.coins >= w.coins && S.shards >= w.shards;
      const price = [w.coins ? IC.coin + ' ' + fmt(w.coins) : '', w.shards ? IC.shard + ' ' + w.shards : ''].filter(Boolean).join(' + ') || 'Free';
      const dps = w.dmg * (w.n || 1) * w.rate;
      return `<div class="shopitem ${own ? 'owned' : ''} ${lock ? 'locked' : ''}"><div class="gun" style="--g:${hexStr(w.col)}"></div><div class="si"><b style="color:${hexStr(w.col)}">${w.name}</b><small>${w.desc}</small><small class="dim">Damage ${w.dmg}${w.n ? ' x' + w.n : ''} · ${w.rate}/s${w.boom ? ' · explosive' : ''}${w.pierce && w.pierce < 50 ? ' · pierces' : ''}${w.chain ? ' · chains' : ''} · base DPS ${Math.round(dps)}</small></div>
        <button class="btn ${own ? '' : 'main'}" data-a="buyW" data-v="${k}" ${own || lock || !afford ? 'disabled' : ''}>${own ? 'Owned' : lock ? 'Level ' + w.lvl : price}</button></div>`;
    }).join('');
    if (t === 'boxes') body = Object.keys(BOXES).map(k => {
      const b = BOXES[k], o = b.odds;
      const buys = [b.coins ? `<button class="btn main" data-a="buyBox" data-v="${k}:c" ${S.coins < b.coins ? 'disabled' : ''}>${IC.coin} ${fmt(b.coins)}</button>` : '', b.shards ? `<button class="btn main" data-a="buyBox" data-v="${k}:s" ${S.shards < b.shards ? 'disabled' : ''}>${IC.shard} ${b.shards}</button>` : ''].join('');
      return `<div class="shopitem"><div class="boxicon" style="--b:${b.col}"></div><div class="si"><b style="color:${b.col}">${b.name}</b><small>${['C', 'R', 'E', 'L'].filter(r => o[r]).map(r => `<span style="color:${RARITY[r].col}">${RARITY[r].name} ${Math.round(o[r] * 100)}%</span>`).join(' · ')}</small><small class="dim">You own ${S.boxes[k]}. Duplicates turn into coins or a bonus box.</small></div><div class="col">${buys}</div></div>`;
    }).join('');
    if (t === 'special') {
      const sp = [
        ['rev', 'Revive Token', 'Get you and your partner back up when you both go down. You have ' + S.revives + '.', IC.shard + ' 25', S.shards >= 25],
        ['xpb', 'XP Booster', 'Double XP for your next 3 games. ' + (S.boost.xp ? S.boost.xp + ' left.' : ''), IC.shard + ' 30', S.shards >= 30],
        ['cb', 'Coin Booster', 'Double coins for your next 3 games. ' + (S.boost.coins ? S.boost.coins + ' left.' : ''), IC.shard + ' 30', S.shards >= 30],
        ['s2c', 'Shard Exchange', 'Turn 20 shards into 2,500 coins.', IC.shard + ' 20', S.shards >= 20],
        ['c2s', 'Coin Exchange', 'Turn 6,000 coins into 10 shards.', IC.coin + ' 6,000', S.coins >= 6000],
      ];
      body = sp.map(([k, n, d, p, ok]) => `<div class="shopitem"><div class="boxicon" style="--b:#3dfcff"></div><div class="si"><b>${n}</b><small>${d}</small></div><button class="btn main" data-a="buySp" data-v="${k}" ${ok ? '' : 'disabled'}>${p}</button></div>`).join('');
    }
    if (t === 'deal') {
      const dl = dailyDeal();
      if (!dl.item) body = '<p>You own every item. Legend.</p>';
      else { const d = itemDef(dl.item), price = DEAL_PRICE[d.r]; body = `<div class="deal" style="--rc:${RARITY[d.r].col}"><small>TODAY ONLY</small><h3 style="color:${RARITY[d.r].col}">${d.name}</h3><div>${RARITY[d.r].name} ${isArmor(dl.item) ? 'armour' : 'mod'}</div><p>${this.itemDesc(dl.item)}</p><button class="btn main" data-a="buyDeal" ${dl.bought || S.coins < price || S.items[dl.item] ? 'disabled' : ''}>${dl.bought || S.items[dl.item] ? 'Owned' : IC.coin + ' ' + fmt(price)}</button><p class="small">A new deal appears every day.</p></div>`; }
    }
    return this.topbar('home') + `<div class="panel scroll"><h2>Store</h2><div class="tabs">${tabs}</div>${body}</div>`;
  },
  s_boxes() {
    const all = Object.keys(ARMORS).concat(Object.keys(MODS)), owned = all.filter(k => S.items[k]).length;
    const boxes = Object.keys(BOXES).map(k => `<div class="boxcard" style="--b:${BOXES[k].col}"><div class="boxicon big"></div><b>${BOXES[k].name}</b><div class="cnt">x${S.boxes[k]}</div><button class="btn main" data-a="openBox" data-v="${k}" ${S.boxes[k] ? '' : 'disabled'}>Open</button>${S.boxes[k] > 1 ? `<button class="btn sm" data-a="openAll" data-v="${k}">Open all</button>` : ''}</div>`).join('');
    const grid = all.map(k => { const d = itemDef(k), has = S.items[k]; return `<div class="coll ${has ? '' : 'no'}" style="--rc:${RARITY[d.r].col}" title="${esc(d.name)}"><small>${isArmor(k) ? 'ARMOUR' : 'MOD'}</small><b>${has ? d.name : '???'}</b></div>`; }).join('');
    return this.topbar('home') + `<div class="panel scroll"><h2>Reward Boxes</h2><div class="boxrow">${boxes}</div>
      <h3>Collection ${owned}/${all.length}</h3><p class="small">Find armour and mods in boxes. Get one you already own and it turns into coins, or sometimes a free bonus box.</p><div class="collgrid">${grid}</div></div>`;
  },
  s_heroes(arg) {
    const id = this.heroTab, h = S.heroes[id];
    const sw = (key, list, cur) => `<div class="swatches">${list.map(c => `<button class="sw ${c === cur ? 'on' : ''}" style="background:${c}" data-a="look" data-v="${key}|${c}"></button>`).join('')}</div>`;
    const opts = (key, list, names, cur) => `<div class="opts">${list.map(o => `<button class="opt ${o === cur ? 'on' : ''}" data-a="look" data-v="${key}|${o}">${names ? names[o] : o[0].toUpperCase() + o.slice(1)}</button>`).join('')}</div>`;
    return `<div class="heroes">${arg && arg.intro ? '' : `<div class="topmini"><button class="back" data-a="go" data-v="home">‹ Back</button></div>`}
      <div class="hpanel scroll">
        ${arg && arg.intro ? '<h2>Create your heroes</h2><p class="small">Name them and make them look how you want. You can change this any time.</p>' : '<h2>Heroes</h2>'}
        <div class="tabs"><button class="tab ${id === 'him' ? 'on' : ''}" data-a="heroTabH" data-v="him">Him</button><button class="tab ${id === 'her' ? 'on' : ''}" data-a="heroTabH" data-v="her">Her</button></div>
        <label>Name<input id="heroName" maxlength="14" value="${esc(h.name)}"></label>
        <label>Skin tone</label>${sw('skin', SKIN_TONES, h.skin)}
        ${typeof HUMAN_BODIES !== "undefined" ? `<label>Outfit style</label>${opts("body", HUMAN_BODY_LIST(id === "her"), Object.fromEntries(Object.entries(HUMAN_BODIES).map(([k, v]) => [k, v.name])), h.body || (id === "her" ? "tank" : "hoodie"))}` : ""}
        <label>Hair</label>${opts('hair', HAIR_STYLES, HAIR_NAMES, h.hair)}
        <label>Hair colour</label>${sw('hairCol', HAIR_COLORS, h.hairCol)}
        <label>Facial hair</label>${opts('beard', BEARDS, null, h.beard)}
        <label>Outfit</label>${sw('outfit', OUTFIT_COLORS, h.outfit)}
        <label>Trim colour</label>${sw('outfit2', OUTFIT_COLORS, h.outfit2)}
        ${arg && arg.intro ? '<button class="btn main wide" data-a="doneIntro">Let\'s go!</button>' : ''}
      </div></div>`;
  },
  s_road() {
    const rows = []; for (let L = 2; L <= MAX_LEVEL; L++) { const r = roadReward(L), got = roadSave()[L], ready = !got && L <= S.level;
      rows.push(`<div class="ach road ${got ? 'done' : ''} ${r.big ? 'big' : ''} ${L > S.level ? 'locked' : ''}" ${L === Math.min(S.level + 1, MAX_LEVEL) ? 'id="roadNow"' : ''}><div class="lvl">${L}</div><img class="qi" src="${iconURL(L > S.level ? 'lock' : r.icon, 40)}" alt=""><div><b>${r.label}</b><small>${L > S.level ? 'Reach level ' + L : got ? 'Claimed' : 'Ready to claim'}</small></div><button class="btn ${ready ? 'main' : ''}" data-a="roadClaim" data-v="${L}" ${ready ? '' : 'disabled'}>${got ? 'Done' : 'Claim'}</button></div>`); }
    const n = roadClaimable();
    setTimeout(() => { const el = document.getElementById("roadNow"); if (el) el.scrollIntoView({block: "center"}); }, 30);
    return this.topbar('home') + `<div class="panel scroll"><h2>Rank Road</h2><p class="bdesc">Every level you reach has a prize. Level 60 unlocks the Champion Regalia, armour you can't get anywhere else.</p>${n > 1 ? `<button class="btn main" data-a="roadAll">Claim all ${n}</button>` : ''}${rows.join('')}</div>`;
  },
  s_pets() {
    const Pv = petsSave(), PI = {sparky: 'drone', medi: 'heal', goldie: 'coin', frosty: 'cryo', blaze: 'frag'};
    const cards = Object.keys(PETS).map(id => { const p = PETS[id], L = petLevel(id), blk = petBlock(id), on = Pv.active === id;
      const btn = !L ? `<button class="btn ${blk ? '' : 'main'}" data-a="petUnlock" data-v="${id}" ${blk ? 'disabled' : ''}>${blk || (p.cost ? 'Unlock ' + p.cost + ' ' + IC.shard : 'Unlock free')}</button>`
        : `<button class="btn ${on ? 'main' : ''}" data-a="petEquip" data-v="${id}">${on ? 'With you' : 'Take along'}</button>` + (L < PET_MAX ? `<button class="btn" data-a="petUp" data-v="${id}" ${S.shards < petUpCost(id) ? 'disabled' : ''}>Upgrade ${petUpCost(id)} ${IC.shard}</button>` : '<button class="btn" disabled>Max level</button>');
      return `<div class="ach ${on ? 'petOn' : ''}"><img class="qi" src="${iconURL(PI[id], 40, hexStr(p.col))}" alt=""><div><b>${p.name} <small>${p.role}${L ? ' · Lv ' + L + '/' + PET_MAX : ''}</small></b><small>${p.desc(Math.max(1, L))}</small></div><div class="col">${btn}</div></div>`; }).join('');
    return this.topbar('home') + `<div class="panel scroll"><h2>Pets</h2><p class="bdesc">A pet floats beside you in battle and helps out. Take one along at a time and upgrade it with shards.</p>${cards}</div>`;
  },
  s_quests() {
    const Q = questsToday();
    const rows = Q.list.map((q, i) => { const t = QUEST_TYPES[q.type], p = Math.min(q.have, q.need), ready = questReady(q);
      const rw = (q.reward.coins ? `+${fmt(q.reward.coins)} ${IC.coin} ` : '') + (q.reward.shards ? `+${q.reward.shards} ${IC.shard}` : '');
      return `<div class="ach ${q.claimed ? 'done' : ''}"><img class="qi" src="${iconURL(t.icon, 40)}" alt=""><div><b>${t.name(q.need)}</b><div class="xpbar"><div style="width:${p / q.need * 100}%"></div></div><small>${fmt(p)} / ${fmt(q.need)} · ${rw}</small></div><button class="btn ${ready ? 'main' : ''}" data-a="claimQ" data-v="${i}" ${ready ? '' : 'disabled'}>${q.claimed ? 'Done' : ready ? 'Claim' : 'Go'}</button></div>`; }).join('');
    const all = Q.list.every(q => q.claimed);
    return this.topbar('home') + `<div class="panel scroll"><h2>Daily Quests</h2><p class="bdesc">New quests every day. Finish all three for a bonus Elite Box.</p>${rows}
      <div class="ach ${Q.bonus ? 'done' : ''}"><img class="qi" src="${iconURL('box', 40)}" alt=""><div><b>Bonus: finish all 3</b><small>Elite Box</small></div><button class="btn ${all && !Q.bonus ? 'main' : ''}" data-a="claimQB" ${all && !Q.bonus ? '' : 'disabled'}>${Q.bonus ? 'Done' : 'Claim'}</button></div></div>`;
  },
  s_ach() {
    const rows = ACHIEVEMENTS.map(a => { const p = achProgress(a), done = S.ach[a.id], ready = !done && p >= a.goal; return `<div class="ach ${done ? 'done' : ''}"><div><b>${a.name}</b><small>${a.desc}</small><div class="xpbar"><div style="width:${p / a.goal * 100}%"></div></div><small>${fmt(p)} / ${fmt(a.goal)}</small></div><button class="btn ${ready ? 'main' : ''}" data-a="claimAch" data-v="${a.id}" ${ready ? '' : 'disabled'}>${done ? 'Claimed' : IC.shard + ' ' + a.shards}</button></div>`; }).join('');
    return this.topbar('home') + `<div class="panel scroll"><h2>Trophies</h2>
      <div class="stats"><div><small>ENEMIES</small><b>${fmt(S.stats.kills)}</b></div><div><small>BOSSES</small><b>${S.stats.bosses}</b></div><div><small>MISSIONS</small><b>${S.stats.missions}</b></div><div><small>BOXES</small><b>${S.stats.boxes}</b></div><div><small>BEST WAVE</small><b>${S.stats.bestWave}</b></div></div>${rows}</div>`;
  },
  s_settings() {
    const t = (k, n, d) => `<div class="up"><div><b>${n}</b><small>${d}</small></div><button class="btn ${S.settings[k] ? 'main' : ''}" data-a="set" data-v="${k}">${S.settings[k] ? 'On' : 'Off'}</button></div>`;
    return this.topbar('home') + `<div class="panel scroll"><h2>Settings</h2>
      ${t('sound', 'Sound effects', '')}${t('music', 'Music', '')}${t('shake', 'Screen shake', '')}
      ${t('assist', 'Aim assist', 'Nudges your aim towards enemies')}${t('autoFire', 'Auto-fire', 'Shoots the nearest enemy when you are not aiming')}
      <div class="up"><div><b>Graphics</b><small>Lower this if the game feels slow. Reloads the game.</small></div><div class="col">${['low', 'med', 'high'].map(q => `<button class="btn sm ${S.settings.quality === q ? 'main' : ''}" data-a="quality" data-v="${q}">${q}</button>`).join('')}</div></div>
      <div class="up"><div><b>Add to Home Screen</b><small>On iPhone: open this page in Safari, tap Share, then Add to Home Screen. It then works offline and full-screen. Your progress is saved on the phone.</small></div></div>
      <div class="up"><div><b>Reset progress</b><small>Deletes everything. Can't be undone.</small></div><button class="btn danger" data-a="reset">Reset</button></div></div>`;
  },
  s_result(r) {
    const title = r.win ? (r.mode === 'endless' ? 'RUN OVER' : 'VICTORY!') : (r.mode === 'endless' || r.mode === 'bossrush' ? 'RUN OVER' : 'DEFEATED');
    const stars = r.mode === 'campaign' && r.win ? `<div class="bigstars">${[1, 2, 3].map(i => `<span class="${i <= r.stars ? 'on' : ''}" style="animation-delay:${i * .25}s">★</span>`).join('')}</div><div class="starinfo">${r.starInfo.map((s, i) => `<div class="${i < r.stars ? 'ok' : ''}">${i < r.stars ? '✓' : '✗'} ${s}</div>`).join('')}</div>` : '';
    const lines = [];
    if (r.mode === 'endless') lines.push(`<div>Reached wave <b>${r.wave}</b>${r.newBest ? ' <span class="new">NEW BEST!</span>' : ''}</div>`);
    if (r.mode === 'bossrush') lines.push(`<div>Bosses defeated: <b>${r.wave}</b>${r.newBest ? ' <span class="new">NEW BEST!</span>' : ''}</div>`);
    lines.push(`<div>Enemies defeated: <b>${r.kills}</b> · Best combo: <b>${r.combo}x</b></div>`);
    const rew = [`${IC.coin} ${fmt(r.coins)}`, r.shards ? `${IC.shard} ${r.shards}` : '', `<span class="xp">XP +${fmt(r.xp)}</span>`].concat(r.boxes.map(b => `<span style="color:${BOXES[b].col}">${BOXES[b].name}</span>`)).filter(Boolean);
    const ups = (r.levelUps || []).map(u => `<div class="lvup">LEVEL UP! Level ${u.level}: ${IC.coin} ${fmt(u.coins)} + ${IC.shard} ${u.shards} + <span style="color:${BOXES[u.box].col}">${BOXES[u.box].name}</span></div>`).join('');
    const boxCount = S.boxes.supply + S.boxes.elite + S.boxes.mythic;
    return `<div class="result ${r.win ? 'win' : 'lose'}"><div class="card"><h1>${title}</h1>${stars}${lines.join('')}<h3>Rewards</h3><div class="rewards">${rew.map(s => '<div>' + s + '</div>').join('')}</div>${ups}
      <div class="row"><button class="btn main" data-a="resultContinue">Continue</button><button class="btn" data-a="retry">${r.win && r.mode === 'campaign' ? 'Play again' : 'Try again'}</button>${boxCount ? `<button class="btn gold" data-a="go" data-v="boxes">Open boxes (${boxCount})</button>` : ''}</div></div></div>`;
  },
  s_pause() {
    return `<div class="result"><div class="card"><h1>PAUSED</h1>
      <div class="row"><button class="btn main" data-a="resume">Resume</button></div>
      <div class="row"><button class="btn ${S.settings.sound ? 'main' : ''}" data-a="setP" data-v="sound">Sound ${S.settings.sound ? 'on' : 'off'}</button><button class="btn ${S.settings.music ? 'main' : ''}" data-a="setP" data-v="music">Music ${S.settings.music ? 'on' : 'off'}</button><button class="btn ${S.settings.autoFire ? 'main' : ''}" data-a="setP" data-v="autoFire">Auto-fire ${S.settings.autoFire ? 'on' : 'off'}</button></div>
      <p class="small">Controls: left thumb moves, right thumb aims and fires. ROLL dodges (you can't be hit while rolling). NADE throws a grenade. ULT charges as you fight.<br>Keyboard: WASD, mouse, Space roll, Q grenade, E ultimate.</p>
      <div class="row"><button class="btn danger" data-a="quit">Quit mission</button></div></div></div>`;
  },
  s_wiped() {
    return `<div class="result lose"><div class="card"><h1>YOU'RE BOTH DOWN!</h1><p>Use a Revive Token to get back up at full health with a shockwave.</p>
      <div class="row"><button class="btn main" data-a="useRevive" ${S.revives ? '' : 'disabled'}>${IC.rev} Use token (${S.revives})</button><button class="btn gold" data-a="buyRevive" ${S.shards >= 25 ? '' : 'disabled'}>${IC.shard} 25: buy and use</button></div>
      <div class="row"><button class="btn danger" data-a="giveUp">Give up</button></div></div></div>`;
  },

  /* ---------------- actions ---------------- */
  click(e) {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    unlockAudio(); SND.ui();
    let a = b.dataset.a, v = b.dataset.v;
    if (a.startsWith('go:')) { v = a.slice(3); a = 'go'; }
    const A = this.actions[a]; if (A) A.call(this, v, b);
  },
  input(e) {
    if (e.target.id === 'heroName') { const n = e.target.value.trim() || (this.heroTab === 'him' ? 'Hosa' : 'Nova'); S.heroes[this.heroTab].name = n.slice(0, 14); save(); }
  },
  actions: {
    go(v) { if (v === 'campaign') { for (let c = CHAPTERS.length - 1; c >= 0; c--) if (missionUnlocked(c, 0)) { this.chapter = c; break; } } this.show(v); },
    playNext() { for (let c = 0; c < CHAPTERS.length; c++) for (let m = 0; m < 6; m++) if (!S.campaign[mKey(c, m)]) return this.startMission(c, m); this.show('campaign'); },
    chapter(v) { if (!missionUnlocked(+v, 0)) return this.toast('Finish the chapter before it first'); this.chapter = +v; this.refresh(); },
    mission(v) { this.startMission(this.chapter, +v); },
    chest(v) { const k = mKey(this.chapter, 'chest' + v); if (S.chests[k]) return; S.chests[k] = 1; const box = +v === 2 ? 'mythic' : 'elite'; S.boxes[box]++; save(); this.toast('You got a ' + BOXES[box].name + '!', BOXES[box].col); SND.levelUp(); this.refresh(); },
    endless(v) { this.lastMode = {mode: 'endless', diff: v}; this.hide(); startGame(this.lastMode); },
    bossrush() { if (S.level < 8) return this.toast('Boss Rush unlocks at level 8'); this.lastMode = {mode: 'bossrush'}; this.hide(); startGame(this.lastMode); },
    daily() { if (S.dailyDone === today()) return this.toast('Come back tomorrow for a new challenge'); const t = todaysTwist(); this.popup('Daily: ' + t.name, `<p>${t.desc}</p><p class="small">Clear 8 waves. Reward: ${IC.shard} 40 + Elite Box.</p>`, '<button class="btn main" data-cb="startDaily">Start</button><button class="btn">Not now</button>'); },
    heroTab(v) { this.heroTab = v; this.picker = null; this.refresh(); },
    heroTabH(v) { this.heroTab = v; this.refresh(); },
    playAs(v) { S.hero = v; save(); buildMenuScene(); this.refresh(); this.toast('You now play as ' + esc(S.heroes[v].name)); },
    pick(v) { const nv = /^\d$/.test(v) ? +v : v; this.picker = this.picker === nv ? null : nv; this.refreshKeepPicker(); },
    equipG(v) { if (S.level < GRENADES[v].lvl) return; S.heroes[this.heroTab].grenade = v; save(); this.refreshKeepPicker(); },
    equipA(v) { const h = S.heroes[this.heroTab], i = +String(this.picker)[2]; if (v && S.level < ABILITIES[v].lvl) return; if (v && h.abilities[1 - i] === v) h.abilities[1 - i] = h.abilities[i]; h.abilities[i] = v || null; save(); this.refreshKeepPicker(); },
    saveP(v) { const h = S.heroes[this.heroTab], i = +v, def = h.presets[i] ? h.presets[i].name : ['Boss Killer', 'Crowd Control', 'Speed Run'][i]; const name = (prompt('Name this loadout:', def) || def).slice(0, 18); savePreset(this.heroTab, i, name); this.toast('Saved "' + esc(name) + '"'); this.refresh(); },
    loadP(v) { if (loadPreset(this.heroTab, +v)) { buildMenuScene(); this.toast('Loadout "' + esc(S.heroes[this.heroTab].presets[+v].name) + '" equipped'); } this.refresh(); },
    branch(v) { this.branch = v; this.refresh(); },
    buyNode(v) { if (buyNode(v)) { SND.levelUp(); this.refresh(); } },
    respec() { const c = respecCost(); this.popup('Reset skill tree?', `<p>All your points come back so you can try a new build.</p><p>${c ? 'Cost: ' + IC.coin + ' ' + fmt(c) + ' (goes up each time)' : 'Your first reset is free.'}</p>`, `<button class="btn main" data-cb="doRespec">Reset</button><button class="btn">Cancel</button>`); },
    closePick() { this.picker = null; this.refreshKeepPicker(); },
    equipW(v) {
      const h = S.heroes[this.heroTab];
      if (this.picker === 'secondary') { if (v === h.weapon) { h.weapon = h.secondary || h.weapon; } h.secondary = v || null; if (h.secondary === h.weapon) h.secondary = null; }
      else { if (v === h.secondary) h.secondary = h.weapon; h.weapon = v; }
      save(); buildMenuScene(); this.refreshKeepPicker();
    },
    equipI(v) { equip(this.heroTab, this.picker, v || null); buildMenuScene(); this.refreshKeepPicker(); },
    fuseW() { const h = S.heroes[this.heroTab]; if (!fuseWeapon(h.weapon)) return; SND.levelUp(); this.toast(WEAPONS[h.weapon].name + ' fused to ' + starStr(h.weapon) + '!'); this.refreshKeepPicker(); },
    upW() { const h = S.heroes[this.heroTab], c = wUpCost(h.weapon); if (S.coins < c) return; S.coins -= c; S.weapons[h.weapon]++; save(); SND.levelUp(); this.toast(WEAPONS[h.weapon].name + ' is now level ' + S.weapons[h.weapon]); this.refreshKeepPicker(); },
    upH() { const id = this.heroTab, c = heroUpCost(id); if (S.coins < c) return; S.coins -= c; S.heroes[id].lv++; save(); SND.levelUp(); this.refreshKeepPicker(); },
    upB() { const n = BRAIN[S.brain]; if (!n || S.shards < n.cost) return; S.shards -= n.cost; S.brain++; save(); SND.levelUp(); this.toast('Partner Brain level ' + S.brain + '!'); this.refreshKeepPicker(); },
    storeTab(v) { this.storeTab = v; this.refresh(); },
    buyW(v) { const w = WEAPONS[v]; if (S.weapons[v] || S.coins < w.coins || S.shards < w.shards || S.level < w.lvl) return; S.coins -= w.coins; S.shards -= w.shards; S.weapons[v] = 1; save(); SND.levelUp(); this.popup('New weapon!', `<p><b style="color:${hexStr(w.col)}">${w.name}</b></p><p>${w.desc}</p>`, `<button class="btn main" data-cb="equipBought" data-v="${v}">Equip on ${esc(S.heroes[S.hero].name)}</button><button class="btn">Later</button>`); this.refresh(); },
    buyBox(v) { const [k, cur] = v.split(':'), b = BOXES[k]; if (cur === 'c') { if (S.coins < b.coins) return; S.coins -= b.coins; } else { if (S.shards < b.shards) return; S.shards -= b.shards; } S.boxes[k]++; save(); this.boxQueue = [k]; this.runBoxes(); },
    buySp(v) {
      if (v === 'rev' && S.shards >= 25) { S.shards -= 25; S.revives++; }
      if (v === 'xpb' && S.shards >= 30) { S.shards -= 30; S.boost.xp += 3; }
      if (v === 'cb' && S.shards >= 30) { S.shards -= 30; S.boost.coins += 3; }
      if (v === 's2c' && S.shards >= 20) { S.shards -= 20; S.coins += 2500; }
      if (v === 'c2s' && S.coins >= 6000) { S.coins -= 6000; S.shards += 10; }
      save(); SND.levelUp(); this.refresh();
    },
    buyDeal() { const dl = dailyDeal(), d = itemDef(dl.item), p = DEAL_PRICE[d.r]; if (S.coins < p || dl.bought) return; S.coins -= p; S.items[dl.item] = 1; S.deal.bought = true; if (d.r === 'L') S.stats.legends++; save(); SND.rarity(d.r); this.toast('You got ' + d.name + '!', RARITY[d.r].col); this.refresh(); },
    openBox(v) { this.boxQueue = [v]; this.runBoxes(); },
    openAll(v) { this.boxQueue = Array(S.boxes[v]).fill(v); this.runBoxes(); },
    look(v) { const [k, val] = v.split('|'); S.heroes[this.heroTab][k] = val; save(); buildMenuScene(); this.refresh(); },
    doneIntro() { S.named = true; save(); this.show('home'); },
    roadClaim(v) { const r = claimRoad(+v); if (!r) return; SND.levelUp(); this.toast('Level ' + v + ': ' + r.label, r.big ? '#ffd23f' : '#3dfcff'); this.refresh(); },
    roadAll() { let n = 0; for (let L = 2; L <= S.level; L++) if (claimRoad(L)) n++; if (!n) return; SND.levelUp(); this.toast(n + ' prizes claimed!', '#ffd23f'); this.refresh(); },
    petUnlock(v) { if (!unlockPet(v)) return; SND.levelUp(); this.toast(PETS[v].name + ' joined you!', hexStr(PETS[v].col)); buildMenuScene(); this.refresh(); },
    petEquip(v) { petsSave().active = v; save(); buildMenuScene(); this.refresh(); },
    petUp(v) { if (!upgradePet(v)) return; SND.levelUp(); this.toast(PETS[v].name + ' is now level ' + petLevel(v), hexStr(PETS[v].col)); this.refresh(); },
    claimQ(v) { const r = claimQuest(+v); if (!r) return; SND.levelUp(); this.toast('Quest done: ' + (r.coins ? '+' + fmt(r.coins) + ' coins ' : '') + (r.shards ? '+' + r.shards + ' shards' : ''), '#ffd23f'); this.refresh(); },
    claimQB() { if (!claimQuestBonus()) return; SND.levelUp(); this.toast('Bonus: Elite Box added!', '#c77dff'); this.refresh(); },
    claimAch(v) { const a = ACHIEVEMENTS.find(x => x.id === v); if (!a || S.ach[v] || achProgress(a) < a.goal) return; S.ach[v] = 1; S.shards += a.shards; save(); SND.levelUp(); this.toast(a.name + ': +' + a.shards + ' shards', '#c77dff'); this.refresh(); },
    set(v) { S.settings[v] = !S.settings[v]; save(); if (v === 'music') { if (S.settings.music) musicStart(); else musicStop(); } this.refresh(); },
    setP(v) { this.actions.set.call(this, v); this.show('pause'); },
    quality(v) { S.settings.quality = v; save(); location.reload(); },
    reset() { this.popup('Reset everything?', '<p>All your levels, coins, weapons and items will be deleted. This cannot be undone.</p>', '<button class="btn danger" data-cb="doReset">Delete my progress</button><button class="btn main">Keep it</button>'); },
    resultContinue() { const m = G && G.mode; quitGame(); this.show(m === 'campaign' ? 'campaign' : m === 'endless' ? 'endless' : 'home'); },
    retry() { const c = G.cfg; this.hide(); startGame(c); },
    resume() { this.togglePause(); },
    quit() { paused = false; if (G) finishGame(false); },
    useRevive() { if (!S.revives) return; paused = false; this.hide(); $('pauseBtn').style.display = 'block'; useReviveToken(); },
    buyRevive() { if (S.shards < 25) return; S.shards -= 25; S.revives++; this.actions.useRevive.call(this); },
    giveUp() { paused = false; this.hide(); finishGame(false); },
  },
  refreshKeepPicker() { const p = this.picker; const st = this.el.querySelector('.scroll'), y = st ? st.scrollTop : 0; this.show(this.cur, this.arg); this.picker = p; this.el.innerHTML = this.s_loadout(); const s2 = this.el.querySelector('.scroll'); if (s2) s2.scrollTop = y; },
  doRespec() { if (respecTree()) { this.toast("Skill tree reset. Spend your points again!"); this.refresh(); } else this.toast("Not enough coins"); },
  startDaily() { this.lastMode = {mode: 'daily'}; this.hide(); startGame(this.lastMode); },
  equipBought(v) { S.heroes[S.hero].weapon = v; save(); buildMenuScene(); this.refresh(); },
  doReset() { localStorage.removeItem(SAVE_KEY); location.reload(); },
  startMission(c, m) {
    const md = CHAPTERS[c].missions[m], cp = totalCP();
    const go = () => { this.lastMode = {mode: 'campaign', c, m}; this.hide(); startGame(this.lastMode); };
    if (cp < md.cp * .8) { this._go = go; this.popup('You might be too weak', `<p>This mission recommends ${IC.cp} <b>${md.cp}</b> power. You have <b>${cp}</b>.</p><p class="small">Upgrade your weapon or hero in Loadout, or open reward boxes for better gear.</p>`, '<button class="btn danger" data-cb="goAnyway">Play anyway</button><button class="btn main">Gear up first</button>'); return; }
    go();
  },
  goAnyway() { if (this._go) this._go(); },

  /* ---------------- box opening ---------------- */
  runBoxes() {
    if (!this.boxQueue.length) { this.refresh(); return; }
    const type = this.boxQueue.shift(); if (!S.boxes[type]) { this.runBoxes(); return; }
    const res = openBox(type); if (!res) { this.runBoxes(); return; }
    if (res.bonusBox) this.boxQueue.unshift(res.bonusBox);
    const d = itemDef(res.id), rc = RARITY[res.r].col;
    const o = document.createElement('div'); o.className = 'boxopen';
    o.innerHTML = `<div class="stage"><div class="crate" style="--b:${BOXES[type].col}"><div class="lid"></div><div class="body"></div></div>
      <div class="reveal" style="--rc:${rc}"><div class="rays"></div><div class="rcard"><small>${RARITY[res.r].name.toUpperCase()} ${isArmor(res.id) ? 'ARMOUR' : 'MOD'}</small><h2>${d.name}</h2><p>${this.itemDesc(res.id)}</p>
      ${res.fused ? `<div class="new" style="background:#ffd23f;color:#140a1e">FUSED +${res.fused}!</div>` : res.isNew ? '<div class="new">NEW!</div>' : res.bonusBox ? `<div class="dup">Duplicate → <b style="color:${BOXES[res.bonusBox].col}">BONUS BOX!</b></div>` : `<div class="dup">Duplicate → ${IC.coin} ${fmt(res.coins)}</div>`}
      ${res.extraShards ? `<div class="dup">+ ${IC.shard} ${res.extraShards}</div>` : ''}</div></div>
      <div class="tap">Tap to ${this.boxQueue.length ? 'open next (' + this.boxQueue.length + ' left)' : 'continue'}</div></div>`;
    document.body.appendChild(o);
    tone(200, .5, 'sawtooth', .03, 300);
    setTimeout(() => { o.classList.add('open'); SND.rarity(res.r); if (res.r === 'L') shake(0); }, 900);
    let ready = false; setTimeout(() => ready = true, 1300);
    o.addEventListener('click', () => { if (!ready) return; o.remove(); this.runBoxes(); });
  },

  /* ---------------- in-game hooks ---------------- */
  gameStarted() { paused = false; this.hide(); $('pauseBtn').style.display = 'block'; },
  togglePause() {
    if (!G || G.over) return;
    paused = !paused;
    if (paused) { save(); this.show('pause'); } else { this.hide(); $('pauseBtn').style.display = 'block'; }
  },
  wiped() { paused = true; this.show('wiped'); },
  showResult(r) { $('pauseBtn').style.display = 'none'; this.show('result', r); if (r.levelUps && r.levelUps.length) SND.levelUp(); },
};

/* ---------------- boot ---------------- */
window.startArenaRush = () => {
  initGfx();
  UI.init();
  requestAnimationFrame(loop);
  document.addEventListener('pointerdown', () => { unlockAudio(); if (S.settings.music) musicStart(); }, {once: false});
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
};
