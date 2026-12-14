// The rules: one day at Ember Cove. Cast, read the bobber, hook on the real
// bite, then fight a fish that surges and tires — reel when it rests, ease
// when it runs, follow it with the rod. Sell, upgrade, fill the ledger.
import { DAY_START, DAY_END, DAY_SECONDS, SPOTS, BAITS, GEAR, GOALS, phaseAt } from './config.js';
import { rollFish, BEHAVIOURS } from './fish.js';
import { makeRng } from './random.js';
import { sfx } from './audio.js';

export const WATER_Y = 408;          // surface line in scene coordinates
export const PIER_X = 150;           // angler stands here
export const ROD_TIP = { x: 238, y: 268 };

export function newGame(seed = 7) {
  const s = {
    seed, rng: makeRng(seed),
    mode: 'title',           // title | idle | charging | flying | waiting | bite | reeling | caught | dayend
    prevMode: null, paused: false, help: false,
    minutes: DAY_START, time: 0,
    spot: 0, bait: 'worm', ownedBaits: new Set(['worm']),
    gear: { rod: 0, line: 0, reel: 0 },
    coins: 25, earned: 0, caught: 0, casts: 0, lost: 0,
    log: {},                 // speciesId -> {count, bestKg, totalValue}
    best: null, bestRarity: 0, lastCatch: null, newSpecies: false,
    goalsDone: new Set(), score: 0,
    aim: 0.62,               // 0..1 across the water
    charge: 0, chargeDir: 1,
    lure: null,              // {x,y,vx,vy} while flying; {x} bobber after
    zone: 'mid',
    wait: null,              // {t, nibbleAt, biteAt, nibbles}
    fish: null,              // hooked fish + fight state
    message: '', messageT: 0, banner: '', bannerT: 0,
    particles: [], ripples: [], shadows: [],
    rodLean: 0,              // -1..1, where the player points the rod
    reeling: false, clickZones: [],
    flash: 0,
  };
  seedShadows(s);
  return s;
}

export function seedShadows(s) {
  s.shadows = [];
  for (let i = 0; i < 7; i++) {
    s.shadows.push({
      x: 320 + s.rng.range(0, 560), y: WATER_Y + 46 + s.rng.range(0, 190),
      dir: s.rng.chance(0.5) ? 1 : -1, speed: s.rng.range(14, 42),
      len: s.rng.range(38, 96), phase: s.rng.range(0, 9), speciesIdx: s.rng.int(0, 9),
    });
  }
}

const say = (s, text, secs = 3.2) => { s.message = text; s.messageT = secs; };
const banner = (s, text) => { s.banner = text; s.bannerT = 2.4; };

export function startDay(s) {
  const keep = { seed: s.seed };
  Object.assign(s, newGame(keep.seed));
  s.mode = 'idle';
  say(s, 'Dawn at Ember Cove. Hold SPACE or mouse to charge your cast — release to throw.', 5);
}

export function chooseSpot(s, i) {
  if (!['idle', 'title'].includes(s.mode) || i === s.spot) return;
  s.spot = i; seedShadows(s);
  say(s, `${SPOTS[i].name} — ${SPOTS[i].blurb}`);
}
export function chooseBait(s, id) {
  const bait = BAITS.find((b) => b.id === id);
  if (!s.ownedBaits.has(id)) { say(s, `${bait.name} costs ${bait.cost} coins — buy it in the shop (right panel).`); sfx.denied(); return; }
  s.bait = id; say(s, `Bait: ${bait.name}. ${bait.blurb}`);
}

export function buy(s, kind, id) {
  if (kind === 'bait') {
    const bait = BAITS.find((b) => b.id === id);
    if (s.ownedBaits.has(id)) { s.bait = id; return; }
    if (s.coins < bait.cost) { say(s, `Not enough coins for ${bait.name} (${bait.cost}). Land more fish!`); sfx.denied(); return; }
    s.coins -= bait.cost; s.ownedBaits.add(id); s.bait = id;
    say(s, `Bought ${bait.name}. ${bait.blurb}`); sfx.buy(); return;
  }
  const track = GEAR.find((g) => g.id === id);
  const tier = s.gear[id];
  if (tier >= 2) { say(s, `${track.tiers[2]} is the best there is.`); return; }
  const cost = track.costs[tier + 1];
  if (s.coins < cost) { say(s, `Not enough coins for ${track.tiers[tier + 1]} (${cost}).`); sfx.denied(); return; }
  s.coins -= cost; s.gear[id]++;
  say(s, `Upgraded: ${track.tiers[tier + 1]}. ${track.blurb}`); sfx.buy();
}

// --- Casting ---------------------------------------------------------------
export function pressAction(s) {
  if (s.mode === 'title') { startDay(s); return; }
  if (s.mode === 'caught') { s.mode = 'idle'; checkDayEnd(s); return; }
  if (s.mode === 'dayend') { startDay(s); return; }
  if (s.mode === 'idle') { s.mode = 'charging'; s.charge = 0; s.chargeDir = 1; return; }
  if (s.mode === 'waiting') { // struck at a nibble — too soon
    say(s, 'Too soon! That was only a nibble — the fish bolted. Wait for the bobber to plunge.');
    scareFish(s); return;
  }
  if (s.mode === 'bite') hookFish(s);
}
export function releaseAction(s) {
  if (s.mode === 'charging') throwCast(s);
}

function throwCast(s) {
  const power = s.charge;
  const reach = 300 + s.gear.rod * 90;                 // better rod, farther water
  const targetX = 330 + power * reach + (s.aim - 0.5) * 60;
  s.zone = power < 0.36 ? 'near' : power < 0.72 ? 'mid' : 'far';
  s.casts++;
  s.lure = { x: ROD_TIP.x, y: ROD_TIP.y, tx: Math.min(892, targetX), t: 0, dur: 0.55 + power * 0.45, power };
  s.mode = 'flying';
  sfx.cast();
}

function landLure(s) {
  const x = s.lure.tx;
  s.lure = { x, y: WATER_Y };
  s.mode = 'waiting';
  const phase = phaseAt(s.minutes).id;
  const eager = ['dawn', 'dusk'].includes(phase) ? 0.75 : 1;   // low light bites sooner
  s.wait = {
    t: 0,
    nibbleAt: s.rng.range(0.9, 2.2) * eager,
    biteAt: s.rng.range(2.6, 5.2) * eager,
    nibbles: s.rng.int(1, 3), nibbleDip: 0,
  };
  ripple(s, x, 1); splash(s, x, WATER_Y, 10);
  sfx.plop();
  say(s, `${s.zone === 'far' ? 'Far water' : s.zone === 'near' ? 'Close in' : 'Mid-water'} at ${SPOTS[s.spot].name}. Watch the bobber…`, 2.6);
}

function scareFish(s) {
  s.mode = 'idle'; s.lure = null; s.wait = null; s.lost++;
  splash(s, s.shadows[0]?.x ?? 500, WATER_Y, 8);
  sfx.escape();
}

function hookFish(s) {
  const rolled = rollFish(s.rng, SPOTS[s.spot].id, s.minutes, s.bait, s.zone);
  const b = BEHAVIOURS[rolled.species.behavior];
  s.fish = {
    ...rolled,
    x: s.lure.x, y: WATER_Y + 60 + rolled.species.rarity * 14,
    dir: s.rng.chance(0.5) ? 1 : -1,
    dist: 1,                 // 1 = at cast point, 0 = at the pier
    tension: 34, slack: 0,
    state: 'surge', stateT: s.rng.range(b.surge[0], b.surge[1]),
    stamina: 0.55 + rolled.kg * 0.09 + rolled.species.rarity * 0.12,
    wiggle: 0, leap: 0,
  };
  s.mode = 'reeling'; s.wait = null; s.flash = 0.25;
  banner(s, 'HOOKED!');
  say(s, `Something ${rolled.species.rarity >= 3 ? 'heavy' : 'lively'} is on — ${b.label}. Reel when it tires, ease when it surges!`, 4);
  splash(s, s.fish.x, WATER_Y, 22);
  sfx.hook();
}

// --- The fight ---------------------------------------------------------------
// Reading, not mashing: during a SURGE, reeling spikes tension toward a snap;
// during a REST the fish tires and reeling wins line. Following the fish with
// the rod (A/D or mouse) bleeds tension. Slack too long and it shakes free.
function updateFight(s, dt) {
  const f = s.fish, b = BEHAVIOURS[f.species.behavior];
  f.wiggle += dt * (f.state === 'surge' ? 13 : 6);
  f.stateT -= dt;
  if (f.stateT <= 0) {
    if (f.state === 'surge') { f.state = 'rest'; f.stateT = s.rng.range(b.rest[0], b.rest[1]) * (1.25 - Math.min(0.7, f.stamina * 0.3)); }
    else {
      f.state = 'surge'; f.stateT = s.rng.range(b.surge[0], b.surge[1]) * (0.6 + f.stamina * 0.5);
      if (f.species.behavior === 'dancer' || s.rng.chance(0.45)) f.dir *= -1;
      if (s.rng.chance(0.4)) { f.leap = 1; splash(s, f.x, WATER_Y, 16); sfx.splash(); }
    }
  }
  const aligned = Math.abs(s.rodLean - f.dir) < 0.65;   // rod follows the fish
  const lineCap = 100 + s.gear.line * 22;
  const reelPower = 0.21 + s.gear.reel * 0.05;

  if (f.state === 'surge') {
    f.x += f.dir * dt * (46 + f.kg * 7) * b.pull;
    f.dist = Math.min(1.12, f.dist + dt * 0.028 * b.pull);
    // Easing off during a surge genuinely bleeds tension; reeling into one
    // is how lines snap. Following the fish halves either way.
    f.tension += dt * (s.reeling ? 44 : -9) * b.pull * (aligned ? 0.55 : 1.15);
    if (s.reeling && f.tension > 72 && s.rng.chance(dt * 6)) sfx.creak(f.tension);
  } else {
    f.stamina = Math.max(0, f.stamina - dt * (s.reeling ? 0.16 : 0.05));
    if (s.reeling) {
      f.dist -= dt * reelPower * (1.15 - f.stamina * 0.45);
      f.tension += dt * 5;
      if (s.rng.chance(dt * 14)) sfx.reelClick();
    } else {
      f.tension -= dt * 26;
    }
    f.x += (pierTargetX(s) - f.x) * dt * (s.reeling ? 0.55 : 0.08);
  }
  f.tension = Math.max(0, Math.min(lineCap + 30, f.tension));
  f.x = Math.max(255, Math.min(892, f.x));
  f.y = WATER_Y + 34 + Math.sin(s.time * 2.1) * 12 + (f.state === 'surge' ? 16 : 0) - (f.leap > 0 ? Math.sin((1 - f.leap) * Math.PI) * 74 : 0);
  if (f.leap > 0) f.leap = Math.max(0, f.leap - dt * 1.7);
  if (s.reeling && f.state === 'rest') ripple(s, f.x, 0.5);

  // Slack: no tension for a while and the hook works loose.
  if (f.tension < 7 && !s.reeling) { f.slack += dt; if (f.slack > 2.6) return loseFish(s, 'slack'); }
  else f.slack = Math.max(0, f.slack - dt * 2);

  if (f.tension >= lineCap) return loseFish(s, 'snap');
  if (f.dist <= 0.02 || f.x <= 268) return landFish(s);
}
const pierTargetX = (s) => 262 + s.fish.dist * 560;

function loseFish(s, why) {
  s.lost++;
  if (why === 'snap') { say(s, `SNAP! The ${GEAR[1].tiers[s.gear.line]} parted — ease off during surges, follow with A/D.`); sfx.snap(); }
  else { say(s, 'It shook the hook in the slack. Keep gentle tension on the line.'); sfx.escape(); }
  splash(s, s.fish.x, WATER_Y, 18);
  s.fish = null; s.lure = null; s.mode = 'idle';
  checkDayEnd(s);
}

export function landFish(s) {
  const f = s.fish;
  s.caught++; s.coins += f.value; s.earned += f.value;
  s.bestRarity = Math.max(s.bestRarity, f.species.rarity);
  const entry = s.log[f.species.id] ?? { count: 0, bestKg: 0, totalValue: 0 };
  s.newSpecies = entry.count === 0;
  entry.count++; entry.bestKg = Math.max(entry.bestKg, f.kg); entry.totalValue += f.value;
  s.log[f.species.id] = entry;
  if (!s.best || f.value > s.best.value) s.best = { species: f.species, kg: f.kg, value: f.value, lengthCm: f.lengthCm };
  s.lastCatch = { ...f, at: s.minutes, spot: SPOTS[s.spot].name };
  s.score = s.earned + s.caught * 15 + Object.keys(s.log).length * 40 + s.bestRarity * 60;
  splash(s, 262, WATER_Y, 30); ripple(s, 262, 1.6);
  sfx.caught(f.species.rarity); setTimeout(() => sfx.coin(), 260);
  for (const g of GOALS) {
    if (!s.goalsDone.has(g.id) && g.metric(s) >= g.target) { s.goalsDone.add(g.id); banner(s, `GOAL: ${g.name} ✓`); sfx.goal(); }
  }
  s.fish = null; s.lure = null; s.mode = 'caught';
}

function checkDayEnd(s) {
  if (s.minutes >= DAY_END && s.mode === 'idle') {
    s.mode = 'dayend'; sfx.dayEnd();
    s.score = s.earned + s.caught * 15 + Object.keys(s.log).length * 40 + s.bestRarity * 60 + s.goalsDone.size * 100;
  }
}

// --- Particles / ripples -----------------------------------------------------
export function splash(s, x, y, n) {
  for (let i = 0; i < n; i++) {
    s.particles.push({ x: x + s.rng.range(-14, 14), y, vx: s.rng.range(-70, 70), vy: s.rng.range(-190, -40), life: s.rng.range(0.35, 0.8), r: s.rng.range(1.6, 4.2) });
  }
}
export function ripple(s, x, scale = 1) {
  if (s.ripples.length < 40) s.ripples.push({ x, r: 4, scale, alpha: 0.75 });
}

// --- Main update ---------------------------------------------------------------
export function update(s, dt) {
  s.time += dt;
  if (s.messageT > 0) s.messageT -= dt;
  if (s.bannerT > 0) s.bannerT -= dt;
  if (s.flash > 0) s.flash -= dt;
  for (const p of s.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
  s.particles = s.particles.filter((p) => p.life > 0 && p.y < WATER_Y + 26);
  for (const r of s.ripples) { r.r += dt * 46 * r.scale; r.alpha -= dt * 0.55; }
  s.ripples = s.ripples.filter((r) => r.alpha > 0);
  for (const sh of s.shadows) {
    sh.x += sh.dir * sh.speed * dt; sh.phase += dt * 5;
    if (sh.x < 290) sh.dir = 1;
    if (sh.x > 890) sh.dir = -1;
    // Curious shadows gather under a waiting bobber.
    if (s.mode === 'waiting' && s.lure && Math.abs(sh.x - s.lure.x) < 190) {
      sh.x += Math.sign(s.lure.x - sh.x) * dt * 22;
      sh.y += ((WATER_Y + 52) - sh.y) * dt * 0.5;
    }
  }
  if (s.paused || ['title', 'dayend'].includes(s.mode)) return;

  // The day passes while you fish; the catch card pauses the clock briefly.
  if (s.mode !== 'caught') s.minutes += dt * (DAY_END - DAY_START) / DAY_SECONDS;
  if (s.minutes >= DAY_END && ['idle', 'charging'].includes(s.mode)) { s.minutes = DAY_END; checkDayEnd(s); }

  if (s.mode === 'charging') {
    s.charge += s.chargeDir * dt * 0.85;
    if (s.charge >= 1) { s.charge = 1; s.chargeDir = -1; }
    if (s.charge <= 0) { s.charge = 0; s.chargeDir = 1; }
  } else if (s.mode === 'flying') {
    s.lure.t += dt / s.lure.dur;
    const t = Math.min(1, s.lure.t);
    s.lure.x = ROD_TIP.x + (s.lure.tx - ROD_TIP.x) * t;
    s.lure.y = ROD_TIP.y + (WATER_Y - ROD_TIP.y) * t - Math.sin(t * Math.PI) * (120 + s.lure.power * 90);
    if (t >= 1) landLure(s);
  } else if (s.mode === 'waiting') {
    const w = s.wait; w.t += dt;
    w.nibbleDip = Math.max(0, w.nibbleDip - dt * 3);
    if (w.nibbles > 0 && w.t >= w.nibbleAt) {
      w.nibbles--; w.nibbleDip = 1; w.nibbleAt = w.t + s.rng.range(0.7, 1.5);
      ripple(s, s.lure.x, 0.7); sfx.nibble();
    }
    if (s.rng.chance(dt * 1.6)) ripple(s, s.lure.x + s.rng.range(-30, 30), 0.55);
    if (w.t >= w.biteAt) {
      s.mode = 'bite'; s.wait.biteT = 0; s.flash = 0.2;
      splash(s, s.lure.x, WATER_Y, 20); ripple(s, s.lure.x, 1.5);
      banner(s, 'BITE!'); sfx.bite();
    }
  } else if (s.mode === 'bite') {
    s.wait.biteT += dt;
    if (s.rng.chance(dt * 8)) splash(s, s.lure.x, WATER_Y, 4);
    if (s.wait.biteT > 0.95) { // the window closes
      say(s, 'It felt the hook and spat the bait. Strike the instant the bobber plunges!');
      scareFish(s);
    }
  } else if (s.mode === 'reeling') {
    updateFight(s, dt);
  }
}
