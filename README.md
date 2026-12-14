# Tideledger — One Day at Ember Cove

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/aangerk/fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/aangerk/fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original desktop-browser fishing game. You get one day at Ember Cove —
06:00 to last light at 18:30 — and a ledger to fill. Pick a spot and a bait,
charge a cast into near, mid or far water, read the bobber (nibbles dip it a
little; the real bite plunges it with a splash), strike, then fight a fish
that surges and tires: reel while it rests, ease off while it runs, follow it
with the rod, and mind the tension gauge or the line snaps. Every catch is
weighed, priced and written into the day log beside the water; the coins buy
better bait, rod, line and reel in the shop before the light goes.

See the bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and open
http://localhost:8080). No network request, no build step.

- **Cast:** hold **Space** or mouse to charge, release to throw. The power
  meter's NEAR / MID / FAR zones matter: far water holds heavy, rare fish.
- **Strike:** press Space / click the instant the bobber plunges and the
  **BITE!** splash shows. Striking at a nibble scares the fish off.
- **Fight:** hold to reel only while the fish tires (**TIRED — REEL!**);
  release during a **SURGE** or tension spikes and the line snaps. Steer the
  rod with **A/D** or the mouse to follow the fish and bleed tension; too
  much slack and it shakes the hook.
- **Spots:** **1** Pier Shallows · **2** Kelp Rocks · **3** Deep Channel
  (or click the tabs). **Bait:** **Q** Worm · **W** Shrimp · **E** Spoon
  Lure · **R** Glow Jig — buy and equip in the shop panel.
- **P** pause · **H** help · **M** mute · `?seed=N` stocks a different cove.

## Depth: spots, times, gear

- **Ecology:** 10 original species (Copper Sunperch, Glass Minnow, Kelp
  Codlet, Moon Mackerel, Lantern Puffer, Ribbon Eel, Stone Grouper, Violet
  Sailfin, Ember Koi-Carp, Old Ledger Leviathan), each with its own spots,
  favourite hours, baits, weight range, rarity, value and fight behaviour —
  steady, runner, diver, thrasher or dancer. Dawn and dusk bite fastest and
  wake the rare ones; the Ember Koi-Carp only shows at low light, the
  Leviathan only at dusk in the Deep Channel on a glow jig or spoon.
- **The day:** five phases (dawn → dusk) repaint sky, sun and water and
  reshuffle what can bite. Four goals (land 8 fish, earn 300 coins, land a
  Rare+, meet 5 species) and a graded day-end ledger close the loop.
- **Gear changes the cast and the fight:** rod tiers reach farther water,
  line tiers raise the snap threshold, reel tiers retrieve faster; baits
  unlock species. The shop and log live in the wooden panel beside the
  water, never on top of it.
- **Feel:** rod bend and line colour track tension, fish leap and splash on
  surges, direction arrows telegraph runs, the catch card lands with weight,
  length, rarity and a NEW SPECIES stamp. All sounds — cast whoosh, plop,
  nibble ticks, bite splash, reel clicks, tension creaks, catch chime, and a
  breathing wave bed — are WebAudio-synthesized in code.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's library.
- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  - `config.js` — spots, species, baits, gear, goals, day phases.
  - `random.js` — the seeded RNG (mulberry32) everything runs off.
  - `fish.js` — ecology (what bites where/when/on what) and each species'
    code-drawn portrait: sail, spikes, eel ribbon, whiskers, glow spots.
  - `world.js` — the rules: cast, nibble/bite timing, the surge/rest fight,
    tension and slack, shop, log, goals, day clock.
  - `render.js` — the cove: sky and light by hour, see-into water, pier and
    angler, bending rod, line, bobber, fight HUD.
  - `panel.js` — the ledger panel (day log, goals, shop) and the title,
    catch and day-end cards.
  - `audio.js` — WebAudio synth sounds, generated in code (no audio files).
  - `input.js` — keyboard and mouse: hold/strike/reel, rod steering, shop.
  - `shots.js` — the screenshot scenes (`?shot=cover|title|play|end`),
    staged through the game's own catch path.
  - `main.js` — boot and the one loop.
- `screenshots/` — four real renders of the game's own code: a Violet
  Sailfin surging on a taut line with the log and shop full (cover), the
  title, a dusk BITE on the Deep Channel, and the last-light ledger.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `serve.ts` — a tiny static server for local play.

## Art & sound

All art is drawn in code on canvas — sky, lighthouse, kelp, the angler, and
ten fish that look like their species — and every sound is synthesized with
WebAudio. No external images, fonts, or audio files; the game says so on its
title screen.

## Tests

Verified locally with headless simulations of the real rules: a reading
autopilot (reel on rest, ease on surge, follow the fish, rotate spots/baits,
buy gear) completes full days on seeds 7/2/11/42/99 landing 16–20 fish,
8–9 species and all four goals; a mashing autopilot that never releases
lands 0 and snaps every line — the fight must be read, not mashed.
`main.ts` writes a byte-identical `dossier.json` on back-to-back runs (see
STATUS.md).

## License

MIT — see `LICENSE`. Copyright (c) 2026 aangerk.
