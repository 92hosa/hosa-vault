'use strict';
/* =========================================================
   LOADOUT CONTENT: grenades, abilities, skill tree.
   Loadout = primary gun, secondary gun, 1 grenade, 2 abilities,
   armour, 2 mods. Save up to 3 loadout presets per hero.
   ========================================================= */

/* Grenades: one per loadout. lvl = player level to unlock. */
const GRENADES = {
  frag:    {name: 'Frag',        lvl: 1,  cd: 7,  dmg: 55, r: 3.6, col: 0xffa23a, icon: 'frag',    desc: 'Classic boom. Big damage in a circle.'},
  cryo:    {name: 'Cryo',        lvl: 6,  cd: 8,  dmg: 25, r: 4.2, col: 0x9ad9ff, icon: 'cryo',    freeze: 3, desc: 'Freezes enemies almost solid for 3 seconds.'},
  shock:   {name: 'Shock',       lvl: 12, cd: 8,  dmg: 35, r: 4,   col: 0x8fb4ff, icon: 'shock',   stun: 1.6, desc: 'Stuns everything caught in the blast.'},
  cluster: {name: 'Cluster',     lvl: 18, cd: 9,  dmg: 30, r: 2.6, col: 0xff6b5a, icon: 'cluster', split: 5, desc: 'Bursts into 5 more bombs.'},
  toxic:   {name: 'Toxic Cloud', lvl: 24, cd: 10, dmg: 14, r: 4.5, col: 0x9dff5a, icon: 'toxic',   cloud: 5, desc: 'Poison cloud that eats enemies for 5 seconds.'},
  singular:{name: 'Singularity', lvl: 32, cd: 12, dmg: 90, r: 4.5, col: 0xc77dff, icon: 'void',    pull: 1.4, desc: 'Sucks enemies into one spot, then pops.'},
};

/* Abilities: two per loadout. cd = cooldown in seconds. */
const ABILITIES = {
  medkit:    {name: 'Heal Burst',    lvl: 1,  cd: 20, icon: 'heal',    desc: 'Heals you and your partner for 35%.'},
  turret:    {name: 'Sentry Turret', lvl: 3,  cd: 22, icon: 'turret',  desc: 'Drops a turret that shoots for 12 seconds.'},
  shield:    {name: 'Bubble Shield', lvl: 5,  cd: 18, icon: 'shield',  desc: 'A dome that blocks enemy shots for 5 seconds.'},
  shockwave: {name: 'Shockwave',     lvl: 8,  cd: 12, icon: 'wave',    desc: 'Blasts nearby enemies away and stuns them.'},
  roll:      {name: 'Combat Roll',   lvl: 10, cd: 3,  icon: 'roll',    desc: 'Quick dodge. You can\'t be hit while rolling.'},
  decoy:     {name: 'Hologram',      lvl: 14, cd: 20, icon: 'decoy',   desc: 'A fake you that enemies chase for 6 seconds.'},
  timewarp:  {name: 'Time Warp',     lvl: 20, cd: 30, icon: 'time',    desc: 'Slows every enemy by 60% for 5 seconds.'},
  airstrike: {name: 'Airstrike',     lvl: 26, cd: 25, icon: 'strike',  desc: 'Calls a line of 7 explosions where you aim.'},
  drone:     {name: 'Attack Drone',  lvl: 34, cd: 30, icon: 'drone',   desc: 'A drone fights beside you for 15 seconds.'},
  berserk:   {name: 'Rampage',       lvl: 40, cd: 28, icon: 'rage',    desc: '+50% damage and speed for 6 seconds.'},
};

/* Skill tree: 3 branches x 10 tiers. 1 point per player level (59 max).
   - Tiers unlock with player level AND points spent in that branch (path progressive).
   - You need at least 1 point in the tier above to go deeper.
   - "Pick one" tiers: choose one of two skills; the other locks until you reset.
   - Normal skills have 3 ranks; big skills have 1 rank. */
const TREE_TIERS = [
  {lvl: 1, req: 0}, {lvl: 3, req: 2}, {lvl: 6, req: 5}, {lvl: 9, req: 7}, {lvl: 13, req: 9},
  {lvl: 17, req: 10}, {lvl: 22, req: 13}, {lvl: 28, req: 15}, {lvl: 35, req: 18}, {lvl: 42, req: 20},
];
const N = (id, name, max, per, txt) => ({id, name, max, per, txt});
const TREE = {
  gunner: {name: 'Gunner', col: '#ff6b5a', icon: 'gun', desc: 'Damage and firepower', rows: [
    [N('g_dmg', 'Steady Hands', 3, {dmg: .05}, '+5% damage')],
    [N('g_rate', 'Quick Trigger', 3, {rate: .05}, '+5% fire rate'), N('g_crit', 'Weak Spots', 3, {crit: .04}, '+4% crit chance')],
    [N('g_critd', 'Brutal Crits', 3, {critDmg: .2}, '+20% crit damage')],
    [N('g_pierce', 'Punch Through', 1, {pierce: 1}, 'Bullets go through 1 extra enemy'), N('g_chain', 'Arc Rounds', 1, {chainChance: .15}, '15% chance hits chain lightning')],
    [N('g_boom', 'Death Pop', 3, {killBoom: .08}, '8% chance kills explode')],
    [N('g_ult', 'Overcharge', 3, {ultGain: .15}, 'Ultimate charges 15% faster'), N('g_leech', 'Vampire Rounds', 3, {leech: 1.5}, 'Heal 1.5 HP per kill')],
    [N('g_master', 'Weapon Master', 3, {dmg: .05, rate: .03}, '+5% damage, +3% fire rate')],
    [N('g_heavy', 'Heavy Calibre', 3, {dmg: .07}, '+7% damage'), N('g_spray', 'Spray and Pray', 3, {rate: .07}, '+7% fire rate')],
    [N('g_eye', 'Dead Eye', 1, {crit: .1, critDmg: .3}, '+10% crit chance, +30% crit damage')],
    [N('g_cap', 'BULLET STORM', 1, {extraShot: 1}, 'Every shot fires 1 extra bullet'), N('g_cap2', 'EXECUTIONER', 1, {critDmg: .8, crit: .08}, '+80% crit damage, +8% crit chance')],
  ]},
  survivor: {name: 'Survivor', col: '#4cd97b', icon: 'shield', desc: 'Health and staying alive', rows: [
    [N('s_hp', 'Tough Body', 3, {hp: 20}, '+20 max health')],
    [N('s_def', 'Plating', 3, {def: .03}, 'Block 3% more damage'), N('s_spd', 'Fleet Foot', 3, {spd: .04}, '+4% move speed')],
    [N('s_regen', 'Second Wind', 3, {regen: .5}, 'Heal 0.5 HP per second')],
    [N('s_med', 'Field Medic', 1, {healBonus: .5}, 'Health pickups heal 50% more'), N('s_rev', 'Quick Revive', 1, {reviveSpd: .6}, 'Revive your partner 60% faster')],
    [N('s_last', 'Last Stand', 1, {lastStand: 1}, 'Under 30% health: take 30% less damage')],
    [N('s_giant', 'Giant', 3, {hp: 35}, '+35 max health'), N('s_jugg', 'Juggernaut', 3, {def: .03, hp: 10}, 'Block 3% more, +10 health')],
    [N('s_nano', 'Nanites', 3, {regen: .8}, 'Heal 0.8 HP per second')],
    [N('s_blood', 'Blood Pact', 3, {leech: 1}, 'Heal 1 HP per kill'), N('s_react', 'Reactive Armour', 3, {def: .025, spd: .02}, 'Block 2.5% more, +2% speed')],
    [N('s_iron', 'Iron Will', 1, {hp: 60, def: .05}, '+60 health, block 5% more')],
    [N('s_cap', 'UNKILLABLE', 1, {cheatDeath: 1}, 'Once a mission, survive a killing hit'), N('s_cap2', 'PHOENIX', 1, {phoenix: 1}, 'Once a mission, rise from the dead in flames')],
  ]},
  tactician: {name: 'Tactician', col: '#3dfcff', icon: 'turret', desc: 'Grenades, abilities, loot', rows: [
    [N('t_nade', 'Demolition', 3, {nade: .12}, '+12% grenade damage')],
    [N('t_cd', 'Fast Hands', 3, {cdr: .06}, 'Abilities recharge 6% faster'), N('t_coin', 'Scavenger', 3, {coin: .08}, '+8% coins')],
    [N('t_mag', 'Magnet Hands', 3, {magnet: .25}, '+25% pickup range')],
    [N('t_charge', 'Extra Grenade', 1, {nadeCharges: 1}, 'Carry 2 grenades'), N('t_chill', 'Cryo Rounds', 1, {slow: .3}, 'Your bullets slow enemies by 30%')],
    [N('t_link', 'Partner Link', 3, {partner: .08}, 'Partner gets +8% damage and health')],
    [N('t_free', 'Lucky Reload', 3, {freeCast: .07}, '7% chance abilities skip cooldown'), N('t_focus', 'Battle Focus', 3, {ultGain: .12}, 'Ultimate charges 12% faster')],
    [N('t_over', 'Overclock', 3, {cdr: .04, nade: .06}, 'Abilities 4% faster, +6% grenade damage')],
    [N('t_loot', 'Treasure Hunter', 3, {coin: .1}, '+10% coins'), N('t_bomb', 'Bombardier', 3, {nade: .15}, '+15% grenade damage')],
    [N('t_storm', 'Storm Core', 1, {chainChance: .1, cdr: .05}, '10% chain lightning, abilities 5% faster')],
    [N('t_cap', 'MASTERMIND', 1, {ultReset: 1}, 'Your ultimate also resets abilities and grenades'), N('t_cap2', 'COMMANDER', 1, {partner: .4}, 'Partner gets +40% damage and health')],
  ]},
};
const TREE_NODES = {};
for (const b in TREE) TREE[b].rows.forEach((row, ri) => row.forEach(n => { n.branch = b; n.row = ri; n.choice = row.length > 1; n.cap = ri === TREE_TIERS.length - 1; TREE_NODES[n.id] = n; }));
// most points one full path through a branch can take (choices count once)
const branchPathCost = b => TREE[b].rows.reduce((s, row) => s + Math.max(...row.map(n => n.max)), 0);
const treeTotalCost = () => Object.keys(TREE).reduce((s, b) => s + branchPathCost(b), 0);
