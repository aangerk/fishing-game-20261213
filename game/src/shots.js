// Screenshot scenes (?shot=cover|title|play|end): real game states reached
// through the game's own functions — catches landed via landFish, the cover
// mid-fight with a rare fish on a taut line, log and shop full beside it.
import { SPECIES } from './config.js';
import { landFish, splash, ripple, WATER_Y } from './world.js';

function stageCatch(s, speciesId, kg, value, minutes) {
  const species = SPECIES.find((q) => q.id === speciesId);
  s.minutes = minutes;
  s.fish = { species, kg, value, lengthCm: Math.round(14 + Math.cbrt(kg) * 26), sizeFrac: 0.7, x: 270, y: WATER_Y + 40, dir: 1, dist: 0, tension: 40, slack: 0, state: 'rest', stateT: 1, stamina: 0, wiggle: 0, leap: 0 };
  landFish(s);
  s.mode = 'idle';
}

export function stageShot(s, shot) {
  if (shot === 'title') { s.mode = 'title'; s.minutes = 7 * 60 + 20; return; }
  // A morning's honest work, landed through the real catch path.
  stageCatch(s, 'sunperch', 0.62, 11, 6 * 60 + 50);
  stageCatch(s, 'minnow', 0.18, 5, 7 * 60 + 40);
  stageCatch(s, 'sunperch', 0.81, 14, 8 * 60 + 30);
  stageCatch(s, 'codlet', 1.24, 17, 9 * 60 + 45);
  stageCatch(s, 'mackerel', 1.68, 34, 10 * 60 + 30);
  stageCatch(s, 'puffer', 1.42, 36, 12 * 60 + 15);
  stageCatch(s, 'codlet', 0.94, 13, 13 * 60 + 5);
  s.coins = 118; s.casts = 11; s.lost = 2;
  s.banner = ''; s.bannerT = 0; // goal banners from staging have had their moment
  s.ownedBaits.add('shrimp'); s.bait = 'shrimp';
  s.gear.rod = 1;

  if (shot === 'cover') {
    // Mid-fight at the Kelp Rocks: a Violet Sailfin surging on a taut line,
    // seven fish already in the ledger, shop open beside the water.
    s.spot = 1; s.minutes = 15 * 60 + 40; s.mode = 'reeling'; s.reeling = false;
    const species = SPECIES.find((q) => q.id === 'sail');
    s.fish = { species, kg: 6.4, value: 128, lengthCm: 82, sizeFrac: 0.62, x: 612, y: WATER_Y - 6, dir: 1, dist: 0.58, tension: 81, slack: 0, state: 'surge', stateT: 1.4, stamina: 0.9, wiggle: 2.2, leap: 0.55 };
    s.rodLean = 0.8;
    s.message = 'A Violet Sailfin is running — ease off, follow it right, reel when it tires!';
    s.messageT = 99;
    splash(s, 612, WATER_Y, 26); ripple(s, 612, 1.7); ripple(s, 560, 1.1);
    s.frozen = true;
  } else if (shot === 'play') {
    // Dusk at the Deep Channel: the bobber plunges — BITE.
    s.spot = 2; s.minutes = 17 * 60 + 50; s.mode = 'bite';
    s.ownedBaits.add('glow'); s.bait = 'glow'; s.gear.line = 1;
    s.lure = { x: 668, y: WATER_Y };
    s.wait = { t: 4, nibbleAt: 0, biteAt: 4, nibbles: 0, nibbleDip: 0, biteT: 0.2 };
    s.banner = 'BITE!'; s.bannerT = 99;
    s.message = 'Dusk on the Deep Channel — something took the glow jig. STRIKE!';
    s.messageT = 99;
    splash(s, 668, WATER_Y, 24); ripple(s, 668, 1.6);
    s.frozen = true;
  } else if (shot === 'end') {
    stageCatch(s, 'ember', 3.8, 214, 17 * 60 + 55);
    s.banner = ''; s.bannerT = 0;
    s.mode = 'dayend'; s.minutes = 18 * 60 + 30; s.casts = 16; s.lost = 3;
    s.score = s.earned + s.caught * 15 + Object.keys(s.log).length * 40 + s.bestRarity * 60 + s.goalsDone.size * 100;
    s.frozen = true;
  }
}
