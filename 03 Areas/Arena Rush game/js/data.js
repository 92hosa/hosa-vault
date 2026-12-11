'use strict';
/* =========================================================
   ARENA RUSH: all game content lives here.
   Change numbers here to rebalance the game.
   ========================================================= */

const RARITY = {
  C: {name: 'Common',    col: '#c3cbe0', cp: 1,   dupCoins: 80},
  R: {name: 'Rare',      col: '#4aa8ff', cp: 2,   dupCoins: 220},
  E: {name: 'Epic',      col: '#b874ff', cp: 3.5, dupCoins: 600},
  L: {name: 'Legendary', col: '#ffb020', cp: 6,   dupCoins: 1600},
};

/* Weapons. lvl = player level needed to buy. coins/shards = price (some need both). */
const WEAPONS = {
  pulse:   {name: 'Pulse Rifle',     dmg: 10, rate: 7,   spd: 45,  spread: .04, life: .7,  col: 0x6ff7ff, lvl: 1,  coins: 0,     shards: 0,   desc: 'Steady auto rifle. Never lets you down.'},
  twins:   {name: 'Twin Pistols',    dmg: 8,  rate: 10,  spd: 48,  spread: .07, life: .6,  col: 0xffe066, lvl: 2,  coins: 300,   shards: 0,   desc: 'Left, right, left, right. Fast and flashy.'},
  storm:   {name: 'Storm SMG',       dmg: 6,  rate: 16,  spd: 50,  spread: .14, life: .55, col: 0x9bf6ff, lvl: 4,  coins: 900,   shards: 0,   desc: 'Bullet hose. Shreds anything up close.'},
  breaker: {name: 'Breaker Shotgun', dmg: 9,  rate: 2.2, spd: 40,  spread: .6,  life: .32, col: 0xffadad, lvl: 6,  coins: 1500,  shards: 0,   n: 7, kb: 2, desc: 'Seven pellets of pure respect.'},
  ion:     {name: 'Ion Lance',       dmg: 60, rate: 1.5, spd: 110, spread: 0,   life: .45, col: 0xb6ff9a, lvl: 9,  coins: 2500,  shards: 20,  pierce: 8, thick: 1, desc: 'Rail shot that goes through whole lines.'},
  flak:    {name: 'Flak Cannon',     dmg: 12, rate: 1.6, spd: 34,  spread: .45, life: .45, col: 0xffc078, lvl: 12, coins: 4000,  shards: 0,   n: 5, boom: 2.2, desc: 'Shotgun pellets that explode.'},
  minigun: {name: 'Bolt Minigun',    dmg: 7,  rate: 24,  spd: 55,  spread: .12, life: .6,  col: 0xfff3a0, lvl: 15, coins: 6000,  shards: 40,  spin: 1, desc: 'Needs a second to spin up. Then: chaos.'},
  inferno: {name: 'Inferno Thrower', dmg: 4,  rate: 30,  spd: 15,  spread: .28, life: .42, col: 0xff7a1a, lvl: 18, coins: 8000,  shards: 0,   flame: 1, pierce: 99, desc: 'Short range. Sets the whole crowd alight.'},
  nova:    {name: 'Nova Launcher',   dmg: 48, rate: 1.2, spd: 26,  spread: .02, life: 1.3, col: 0xff8f5a, lvl: 22, coins: 12000, shards: 60,  boom: 4.5, desc: 'Big rockets. Bigger explosions.'},
  arc:     {name: 'Arc Caster',      dmg: 18, rate: 4,   spd: 60,  spread: .03, life: .6,  col: 0x8fb4ff, lvl: 26, coins: 15000, shards: 80,  chain: 4, desc: 'Lightning that jumps between 4 enemies.'},
  ripper:  {name: 'Void Ripper',     dmg: 16, rate: .9,  spd: 9,   spread: 0,   life: 2.6, col: 0xc77dff, lvl: 32, coins: 0,     shards: 150, orb: 2.8, desc: 'Fires a black hole that drags enemies in.'},
  frost:   {name: 'Frost Repeater',  dmg: 9,  rate: 8,   spd: 46,  spread: .05, life: .7,  col: 0x9ad9ff, lvl: 7,  coins: 2000,  shards: 0,   slow: .4, desc: 'Ice rounds that slow everything they hit.'},
  tempest: {name: 'Tempest Shotgun', dmg: 8,  rate: 2,   spd: 42,  spread: .5,  life: .35, col: 0x8fb4ff, lvl: 20, coins: 10000, shards: 30,  n: 5, chain: 2, desc: 'Every pellet sparks lightning to 2 more.'},
  hydra:   {name: 'Hydra Launcher',  dmg: 26, rate: 1.4, spd: 24,  spread: .35, life: 1.1, col: 0xff6fa3, lvl: 29, coins: 18000, shards: 90,  n: 3, boom: 2.8, desc: 'Three rockets at once. Total carnage.'},
  solar:   {name: 'Solar Judgement', dmg: 6,  rate: 20,  spd: 0,   spread: 0,   life: 0,   col: 0xffe14d, lvl: 40, coins: 25000, shards: 200, beam: 20, desc: 'A sun beam that melts everything it touches.'},
};
const WEAPON_MAXLV = 10;

/* Armour (from reward boxes). hp = extra health, def = damage blocked, spd = move speed, regen = hp per second */
const ARMORS = {
  hoodie:     {name: 'Street Hoodie',      r: 'C', hp: 20,  def: 0,    col: 0x3d4a66},
  vest:       {name: 'Kevlar Vest',        r: 'C', hp: 30,  def: .05,  col: 0x4f5b3a},
  tracksuit:  {name: 'Track Armour',       r: 'C', hp: 25,  def: .03,  spd: .04, col: 0x223a7a},
  riot:       {name: 'Riot Plate',         r: 'R', hp: 50,  def: .10,  col: 0x2a2f3d},
  runner:     {name: 'Runner Weave',       r: 'R', hp: 35,  def: .06,  spd: .09, col: 0x1f8a7a},
  hazmat:     {name: 'Hazmat Shell',       r: 'R', hp: 60,  def: .08,  col: 0xd9b829},
  phantom:    {name: 'Phantom Cloak',      r: 'E', hp: 60,  def: .12,  spd: .10, col: 0x2b1d4a},
  juggernaut: {name: 'Juggernaut Frame',   r: 'E', hp: 120, def: .18,  spd: -.06, col: 0x6b6f7a},
  medic:      {name: 'Medic Rig',          r: 'E', hp: 70,  def: .10,  regen: 2, col: 0xe8eef7},
  bomber:     {name: 'Bomber Jacket',      r: 'R', hp: 45,  def: .10,  col: 0x5a3a22},
  ninja:      {name: 'Shadow Gi',          r: 'E', hp: 40,  def: .08,  spd: .15, col: 0x161616},
  dragon:     {name: 'Dragonscale Mail',   r: 'L', hp: 160, def: .22,  regen: 2, col: 0x8a1f2f},
  titan:      {name: 'Titan Shell',        r: 'L', hp: 180, def: .25,  col: 0x8a6a1f},
  aurora:     {name: 'Aurora Suit',        r: 'L', hp: 120, def: .18,  regen: 4, spd: .08, col: 0x3fd0c9},
  couture:    {name: 'Hosa Couture Armour', r: 'L', hp: 150, def: .20,  spd: .10, coin: .25, col: 0x111111, desc: 'Designer drip. +25% coins.'},
  champion:   {name: 'Champion Regalia',   r: 'L', hp: 230, def: .27,  regen: 3, spd: .05, col: 0xffc83a, road: 1},
  xeno:       {name: 'Xeno Bio-Plate',     r: 'E', hp: 90,  def: .14,  regen: 1.5, col: 0x2f5a2a},
  crystal:    {name: 'Crystal Warden',     r: 'L', hp: 170, def: .22,  regen: 2, col: 0x6fd8ff},
  void:       {name: 'Void Carapace',      r: 'L', hp: 140, def: .2,   spd: .08, col: 0x1c0b2e},
  prism:      {name: 'Prism Knight',       r: 'L', hp: 130, def: .18,  regen: 3, col: 0xb8a6ff},
  starforged: {name: 'Starforged Exo',     r: 'L', hp: 200, def: .24,  spd: .05, col: 0x1a2a5a},
};

/* Weapon mods (from reward boxes). Two mod slots per fighter. */
const MODS = {
  hollow:    {name: 'Hollow Points',  r: 'C', dmg: .08,  desc: '+8% damage'},
  trigger:   {name: 'Hair Trigger',   r: 'C', rate: .08, desc: '+8% fire rate'},
  soles:     {name: 'Spring Soles',   r: 'C', spd: .07,  desc: '+7% move speed'},
  magnet:    {name: 'Magnet Coil',    r: 'C', magnet: 1, coin: .05, desc: 'Bigger pickup range, +5% coins'},
  lucky:     {name: 'Lucky Chain',    r: 'R', crit: .08, desc: '+8% crit chance'},
  heavy:     {name: 'Heavy Rounds',   r: 'R', dmg: .16, rate: -.04, desc: '+16% damage, -4% fire rate'},
  plating:   {name: 'Nano Plating',   r: 'R', hp: 40,    desc: '+40 health'},
  grenadier: {name: 'Grenadier Kit',  r: 'R', nade: .4,  desc: '+40% grenade damage, faster cooldown'},
  vamp:      {name: 'Vampire Chip',   r: 'E', leech: 2,  desc: 'Heal 2 HP per kill'},
  overclock: {name: 'Overclock',      r: 'E', rate: .18, desc: '+18% fire rate'},
  deadeye:   {name: 'Deadeye Scope',  r: 'E', crit: .12, critDmg: .5, desc: '+12% crit chance, +50% crit damage'},
  cryo:      {name: 'Cryo Core',      r: 'E', slow: .35, desc: 'Hits slow enemies by 35%'},
  shock:     {name: 'Shock Rounds',   r: 'L', chainChance: .18, desc: '18% chance hits chain lightning'},
  phoenix:   {name: 'Phoenix Heart',  r: 'L', phoenix: 1, desc: 'Once per mission, get back up instantly'},
  midas:     {name: 'Midas Touch',    r: 'L', coin: .4, crit: .05, desc: '+40% coins, +5% crit'},
  berserk:   {name: 'Berserker Chip', r: 'L', dmg: .3, def: -.05, desc: '+30% damage, take a bit more'},
  goldtooth: {name: 'Gold Tooth',     r: 'C', coin: .15, desc: '+15% coins'},
  thick:     {name: 'Thick Skin',     r: 'C', def: .06,  desc: 'Block 6% of damage'},
  adren:     {name: 'Adrenaline',     r: 'R', rate: .1, spd: .05, desc: '+10% fire rate, +5% speed'},
  glass:     {name: 'Glass Cannon',   r: 'E', dmg: .4, def: -.15, desc: '+40% damage, take 15% more'},
  storm:     {name: 'Storm Core',     r: 'E', chainChance: .1, rate: .06, desc: '10% chain lightning, +6% fire rate'},
  titanheart:{name: 'Titan Heart',    r: 'L', hp: 100, regen: 1.5, desc: '+100 health, heal 1.5 HP/s'},
};

/* Reward boxes. odds = chance for each rarity. */
const BOXES = {
  supply: {name: 'Supply Box', col: '#7fa0c9', odds: {C: .70, R: .25, E: .05, L: 0},   coins: 600,  shards: 0},
  elite:  {name: 'Elite Box',  col: '#b874ff', odds: {C: .15, R: .50, E: .30, L: .05}, coins: 3500, shards: 45},
  mythic: {name: 'Mythic Box', col: '#ffb020', odds: {C: 0,   R: .20, E: .50, L: .30}, coins: 0,    shards: 130},
};

/* Enemies. Sizes and speeds are in metres. */
const ENEMIES = {
  walker:  {name: 'Shambler', hp: 30,   spd: 2.6, dmg: 10, r: .55, coin: 3,   xp: 2,   model: 'zombie',  col: 0x6fa36a},
  runner:  {name: 'Sprinter', hp: 18,   spd: 5.6, dmg: 8,  r: .5,  coin: 3,   xp: 2,   model: 'zombie',  col: 0x9cc46a, lean: 1},
  crawler: {name: 'Skitter',  hp: 14,   spd: 6.4, dmg: 6,  r: .5,  coin: 2,   xp: 2,   model: 'crawler', col: 0x7a5cff},
  spitter: {name: 'Spitter',  hp: 35,   spd: 2.4, dmg: 10, r: .55, coin: 5,   xp: 4,   model: 'spitter', col: 0x5be37a, ranged: 1},
  bloater: {name: 'Bloater',  hp: 45,   spd: 2.1, dmg: 28, r: .75, coin: 5,   xp: 4,   model: 'bloater', col: 0xc9e34a, explode: 3.2},
  drone:   {name: 'Saucer',   hp: 30,   spd: 4,   dmg: 9,  r: .6,  coin: 6,   xp: 5,   model: 'drone',   col: 0x52d6ff, ranged: 1, fly: 1},
  shield:  {name: 'Shieldbearer', hp: 95, spd: 2.3, dmg: 16, r: .7, coin: 9, xp: 7, model: 'shield', col: 0x6f8fb0, block: 1},
  necro:   {name: 'Necromancer', hp: 70, spd: 2, dmg: 9, r: .55, coin: 12, xp: 9, model: 'necro', col: 0xa36bff, ranged: 1, summon: 1},
  sniper:  {name: 'Bone Sniper', hp: 40, spd: 2.7, dmg: 24, r: .5, coin: 8, xp: 6, model: 'sniper', col: 0xe0c070, ranged: 1, snipe: 1},
  xeno:    {name: 'Xeno Stalker', hp: 42, spd: 5.2, dmg: 12, r: .55, coin: 5, xp: 4, model: 'xeno', col: 0x3dfcff, lean: 1},
  xgun:    {name: 'Xeno Gunner',  hp: 50, spd: 2.6, dmg: 12, r: .6,  coin: 7, xp: 6, model: 'xgun', col: 0xc77dff, ranged: 1},
  sentry:  {name: 'Sentry Drone', hp: 38, spd: 3.6, dmg: 10, r: .6,  coin: 7, xp: 6, model: 'sentry', col: 0xff4fa3, ranged: 1, fly: 1},
  brute:   {name: 'Brute',    hp: 200,  spd: 2.1, dmg: 25, r: 1.1, coin: 14,  xp: 12,  model: 'brute',   col: 0x8a5a9a},
  abom:    {name: 'The Abomination', hp: 2600, spd: 2.3, dmg: 30, r: 2.2, coin: 220, xp: 150, model: 'abom',  col: 0x7d9a4f, boss: 1},
  queen:   {name: 'Hive Queen',      hp: 3800, spd: 2.6, dmg: 30, r: 2.2, coin: 300, xp: 220, model: 'queen', col: 0x6a3df0, boss: 1},
  overmind:{name: 'The Overmind',    hp: 5200, spd: 1.8, dmg: 35, r: 2.4, coin: 420, xp: 320, model: 'overmind', col: 0xff4fa3, boss: 1, fly: 1},
};

/* Campaign. type: waves | survive | defend | boss | elite | collect */
const CHAPTERS = [
  {name: 'Dublin Docks Outbreak', theme: 'docks', missions: [
    {name: 'First Contact',        type: 'waves',   waves: 3, pool: ['walker'], cp: 0},
    {name: 'Container Maze',       type: 'waves',   waves: 4, pool: ['walker', 'runner'], cp: 230},
    {name: 'Hold the Generator',   type: 'defend',  time: 60, pool: ['walker', 'runner'], cp: 260},
    {name: 'Spit Storm',           type: 'waves',   waves: 5, pool: ['walker', 'runner', 'spitter'], cp: 300},
    {name: 'Night Shift',          type: 'survive', time: 90, pool: ['walker', 'runner', 'spitter', 'bloater'], cp: 340},
    {name: 'BOSS: The Abomination', type: 'boss',   boss: 'abom', pool: ['walker', 'runner'], cp: 400},
  ]},
  {name: 'Neon District', theme: 'neon', missions: [
    {name: 'Lights Out',           type: 'waves',   waves: 5, pool: ['walker', 'runner', 'crawler'], cp: 450},
    {name: 'Core Hunt',            type: 'collect', need: 8, pool: ['runner', 'crawler', 'spitter'], cp: 500},
    {name: 'Saucer Season',        type: 'waves',   waves: 6, pool: ['crawler', 'drone', 'spitter'], cp: 560},
    {name: 'Protect the Uplink',   type: 'defend',  time: 75, pool: ['walker', 'crawler', 'bloater', 'drone'], cp: 620},
    {name: 'Elite Hunt',           type: 'elite',   need: 5, pool: ['runner', 'crawler', 'brute'], cp: 700},
    {name: 'BOSS: Hive Queen',     type: 'boss',    boss: 'queen', pool: ['crawler', 'spitter'], cp: 780},
  ]},
  {name: 'The Hive', theme: 'hive', missions: [
    {name: 'Into the Nest',        type: 'waves',   waves: 6, pool: ['crawler', 'spitter', 'brute', 'shield'], cp: 860},
    {name: 'Brood Swarm',          type: 'survive', time: 120, pool: ['crawler', 'runner', 'bloater', 'drone'], cp: 950},
    {name: 'Egg Harvest',          type: 'collect', need: 12, pool: ['crawler', 'brute', 'drone', 'sniper'], cp: 1040},
    {name: 'Last Light',           type: 'defend',  time: 100, pool: ['walker', 'runner', 'brute', 'bloater', 'drone'], cp: 1140},
    {name: 'Champions of the Hive', type: 'elite',  need: 8, pool: ['brute', 'spitter', 'drone', 'shield', 'sniper'], cp: 1250},
    {name: 'BOSS: The Overmind',   type: 'boss',    boss: 'overmind', pool: ['crawler', 'drone', 'brute'], cp: 1400},
  ]},
  {name: 'Black Lab', theme: 'lab', missions: [
    {name: 'Containment Breach',   type: 'waves',   waves: 7, pool: ['runner', 'crawler', 'bloater', 'brute', 'necro'], cp: 1550},
    {name: 'Specimen Recovery',    type: 'collect', need: 15, pool: ['spitter', 'drone', 'brute', 'crawler', 'sniper', 'shield'], cp: 1700},
    {name: 'Reactor Defence',      type: 'defend',  time: 120, pool: ['walker', 'runner', 'brute', 'bloater', 'drone', 'spitter'], cp: 1850},
    {name: 'Elite Experiments',    type: 'elite',   need: 10, pool: ['brute', 'drone', 'crawler', 'spitter', 'necro', 'shield'], cp: 2000},
    {name: 'Total Lockdown',       type: 'survive', time: 150, pool: ['walker', 'runner', 'crawler', 'spitter', 'bloater', 'drone', 'brute', 'shield', 'necro', 'sniper'], cp: 2200},
    {name: 'BOSS: Twin Terror',    type: 'boss',    boss: ['abom', 'queen'], pool: ['runner', 'crawler'], cp: 2450},
  ]},
];
const STAR_CHESTS = [6, 12, 18]; // stars per chapter for a chest

/* Endless wave mode difficulties */
const DIFFS = {
  normal: {name: 'Normal', cp: 0,    mult: 1, hp: 1,   dmg: 1,   col: '#4cd97b', box: 'supply'},
  hard:   {name: 'Hard',   cp: 600,  mult: 2, hp: 1.9, dmg: 1.5, col: '#ffb020', box: 'elite'},
  hell:   {name: 'Hell',   cp: 1300, mult: 4, hp: 3.2, dmg: 2.2, col: '#ff3d3d', box: 'mythic'},
};

/* Daily challenge twists (one per day) */
const TWISTS = [
  {name: 'Glass Cannon', desc: 'You deal double damage, but so do they.', pDmg: 2, eDmg: 2},
  {name: 'The Horde',    desc: 'Twice as many enemies, but weaker.',      count: 2, eHp: .55},
  {name: 'Chain Reaction', desc: 'Every enemy explodes when it dies.',    boomDeath: 1},
  {name: 'Speed Demons', desc: 'Everything moves 40% faster.',            eSpd: 1.4, pSpd: 1.25},
  {name: 'Giants',       desc: 'Enemies are huge and tanky, but slow.',   eHp: 2.2, eSpd: .75, big: 1.4},
  {name: 'Elite Night',  desc: 'Every 3rd enemy is an elite.',            elite: 3},
  {name: 'Gold Rush',    desc: 'Triple coins, but enemies hit harder.',   coins: 3, eDmg: 1.5},
];

const DAILY_LOGIN = [
  {coins: 300}, {box: 'supply'}, {coins: 700}, {shards: 15}, {box: 'elite'}, {coins: 1500}, {shards: 40, box: 'elite'},
];

const ACHIEVEMENTS = [
  {id: 'k100',   name: 'Pest Control',    desc: 'Defeat 100 enemies',         stat: 'kills',  goal: 100,   shards: 10},
  {id: 'k1000',  name: 'Exterminator',    desc: 'Defeat 1,000 enemies',       stat: 'kills',  goal: 1000,  shards: 30},
  {id: 'k10000', name: 'Extinction Event', desc: 'Defeat 10,000 enemies',     stat: 'kills',  goal: 10000, shards: 100},
  {id: 'b1',     name: 'Giant Slayer',    desc: 'Defeat a boss',              stat: 'bosses', goal: 1,     shards: 15},
  {id: 'b10',    name: 'Boss Breaker',    desc: 'Defeat 10 bosses',           stat: 'bosses', goal: 10,    shards: 50},
  {id: 'ch1',    name: 'Docks Cleared',   desc: 'Finish chapter 1',           stat: 'ch1',    goal: 1,     shards: 25},
  {id: 'ch3',    name: 'Hive Breaker',    desc: 'Finish chapter 3',           stat: 'ch3',    goal: 1,     shards: 60},
  {id: 'ch4',    name: 'Lab Legend',      desc: 'Finish the whole campaign',  stat: 'ch4',    goal: 1,     shards: 150},
  {id: 'combo50', name: 'Combo King',     desc: 'Hit a 50x combo',            stat: 'bestCombo', goal: 50, shards: 30},
  {id: 'm30',    name: 'Mission Machine', desc: 'Win 30 missions',            stat: 'missions', goal: 30,  shards: 40},
  {id: 'w10',    name: 'Hold the Line',   desc: 'Reach wave 10 in Endless',   stat: 'bestWave', goal: 10,  shards: 15},
  {id: 'w30',    name: 'Unbreakable',     desc: 'Reach wave 30 in Endless',   stat: 'bestWave', goal: 30,  shards: 60},
  {id: 'hell10', name: 'Welcome to Hell', desc: 'Reach wave 10 on Hell',      stat: 'hellWave', goal: 10,  shards: 80},
  {id: 'box10',  name: 'Unboxer',         desc: 'Open 10 reward boxes',       stat: 'boxes',  goal: 10,    shards: 15},
  {id: 'box100', name: 'Box Addict',      desc: 'Open 100 reward boxes',      stat: 'boxes',  goal: 100,   shards: 80},
  {id: 'lv10',   name: 'Rising Star',     desc: 'Reach player level 10',      stat: 'level',  goal: 10,    shards: 20},
  {id: 'lv25',   name: 'Veteran',         desc: 'Reach player level 25',      stat: 'level',  goal: 25,    shards: 60},
  {id: 'leg',    name: 'Golden Touch',    desc: 'Find a Legendary item',      stat: 'legends', goal: 1,    shards: 20},
  {id: 'daily7', name: 'Daily Grind',     desc: 'Finish 7 daily challenges',  stat: 'dailies', goal: 7,    shards: 40},
];

/* Character creator options */
const SKIN_TONES = ['#3b2219', '#4a2c20', '#5c3a28', '#6e4630', '#80543a', '#94643f', '#a8774f'];
const HAIR_STYLES = ['fade', 'twists', 'locs', 'afro', 'puffs', 'braids', 'buzz', 'bun', 'waves'];
const HAIR_NAMES = {fade: 'Fade', twists: 'Twists', locs: 'Locs', afro: 'Afro', puffs: 'Puffs', braids: 'Braids', buzz: 'Buzz cut', bun: 'Bun', waves: '360 Waves'};
const HAIR_COLORS = ['#0d0a08', '#2a1a12', '#5a3a22', '#c9a26b', '#e8e2d6', '#d23c3c', '#3a6bd2'];
const BEARDS = ['none', 'stubble', 'goatee', 'full'];
const OUTFIT_COLORS = ['#1b1f2a', '#e8e8e8', '#c0392b', '#2ec4b6', '#f2b134', '#6c3fd1', '#2d6a4f', '#ff6fa3', '#3a6bd2'];

const HERO_KITS = {
  him: {ult: 'Overdrive', ultDesc: 'Double fire rate and +30% damage for 6 seconds.'},
  her: {ult: 'Orbital Strike', ultDesc: 'Calls down 6 huge explosions around her.'},
};

/* the invasion spreads: aliens join the later chapters */
CHAPTERS.forEach((ch, c) => ch.missions.forEach(md => {
  if (!md.pool) return;
  if (c >= 1) md.pool.push('xeno');
  if (c >= 1 && md.type !== 'boss') md.pool.push('xgun');
  if (c >= 2) md.pool.push('sentry');
}));
