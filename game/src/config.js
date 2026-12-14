// Tideledger — static data: spots, species, baits, gear, day phases.
// Everything the ecology and the shop need, named for what it is.

export const W = 1280, H = 720;
export const SCENE_W = 918;              // water scene; the ledger panel lives right of it
export const DAY_START = 6 * 60;         // minutes: 06:00
export const DAY_END = 18 * 60 + 30;     // 18:30, last light
export const DAY_SECONDS = 300;          // a full day of fishing in five minutes

export const PHASES = [
  { id: 'dawn',      name: 'Dawn',      until: 8 * 60,       sky: ['#2e4a7a', '#e8906f', '#ffd9a0'], sun: 0.16, water: ['#2a6f8e', '#123c5c'], light: 0.75 },
  { id: 'morning',   name: 'Morning',   until: 11 * 60,      sky: ['#4a90c4', '#9fd0e8', '#e8f4f0'], sun: 0.38, water: ['#2f8fae', '#155a7c'], light: 1.0 },
  { id: 'noon',      name: 'Midday',    until: 14 * 60,      sky: ['#3a86d4', '#a8dcf2', '#f4fbff'], sun: 0.55, water: ['#2aa4b8', '#14607e'], light: 1.08 },
  { id: 'afternoon', name: 'Afternoon', until: 16 * 60 + 30, sky: ['#4a7ec0', '#b8cfe0', '#ffe8c0'], sun: 0.72, water: ['#2a84a4', '#144e70'], light: 0.95 },
  { id: 'dusk',      name: 'Dusk',      until: DAY_END + 1,  sky: ['#3a3060', '#c45a6e', '#ffb060'], sun: 0.9,  water: ['#2a5a7e', '#102c4c'], light: 0.7 },
];

export const SPOTS = [
  { id: 'pier',  name: 'Pier Shallows', key: '1', depth: 'shallow', blurb: 'Sun-warmed boards, bold little fish.', kelp: 2, rocks: 1, tint: '#3aa8a0' },
  { id: 'kelp',  name: 'Kelp Rocks',    key: '2', depth: 'mid',     blurb: 'Green shade. Things hide and ambush.', kelp: 9, rocks: 4, tint: '#2a8a5e' },
  { id: 'deep',  name: 'Deep Channel',  key: '3', depth: 'deep',    blurb: 'Cold dark water, heavy old fish.', kelp: 1, rocks: 2, tint: '#2a5a9e' },
];

// behavior: steady | runner (long surges) | diver (pulls down, slack kills) |
// thrasher (short violent bursts) | dancer (changes direction often)
export const SPECIES = [
  { id: 'sunperch', name: 'Copper Sunperch', rarity: 1, spots: ['pier'], phases: ['dawn', 'morning', 'noon'], baits: ['worm', 'shrimp'], kg: [0.2, 0.9], value: 9, behavior: 'steady', shape: 'perch', body: '#e08a3c', belly: '#ffd9a0', fin: '#b85a1e', pattern: 'bands', blurb: 'A coin of sunrise that bites first and thinks later.' },
  { id: 'minnow', name: 'Glass Minnow', rarity: 1, spots: ['pier', 'kelp'], phases: ['morning', 'noon', 'afternoon'], baits: ['worm'], kg: [0.05, 0.3], value: 5, behavior: 'dancer', shape: 'slim', body: '#bfe4ea', belly: '#ffffff', fin: '#7ab8c4', pattern: 'stripe', blurb: 'You can nearly read the ledger through it.' },
  { id: 'codlet', name: 'Kelp Codlet', rarity: 1, spots: ['kelp'], phases: ['morning', 'afternoon', 'dusk'], baits: ['worm', 'shrimp'], kg: [0.4, 1.6], value: 14, behavior: 'steady', shape: 'cod', body: '#5a7a4a', belly: '#c8d4a8', fin: '#3c5a30', pattern: 'spots', blurb: 'Wears the kelp like a borrowed coat.' },
  { id: 'mackerel', name: 'Moon Mackerel', rarity: 2, spots: ['pier', 'deep'], phases: ['dawn', 'dusk'], baits: ['spoon', 'shrimp'], kg: [0.5, 2.2], value: 26, behavior: 'runner', shape: 'slim', body: '#4a7ab8', belly: '#e8f0f8', fin: '#2c4e7e', pattern: 'bands', blurb: 'Runs in silver arcs when the light is low.' },
  { id: 'puffer', name: 'Lantern Puffer', rarity: 2, spots: ['kelp', 'pier'], phases: ['noon', 'afternoon'], baits: ['shrimp'], kg: [0.6, 2.0], value: 30, behavior: 'thrasher', shape: 'puffer', body: '#e8c84a', belly: '#fff2c0', fin: '#c49a28', pattern: 'spots', blurb: 'Inflates like a paper lantern when offended.' },
  { id: 'eel', name: 'Ribbon Eel', rarity: 2, spots: ['kelp', 'deep'], phases: ['dusk', 'dawn'], baits: ['glow', 'worm'], kg: [0.8, 3.0], value: 38, behavior: 'dancer', shape: 'eel', body: '#6a4a9e', belly: '#b89ae0', fin: '#4a3070', pattern: 'stripe', blurb: 'A violet ribbon the tide keeps misplacing.' },
  { id: 'grouper', name: 'Stone Grouper', rarity: 3, spots: ['deep', 'kelp'], phases: ['noon', 'afternoon'], baits: ['shrimp', 'glow'], kg: [2.5, 8.0], value: 72, behavior: 'diver', shape: 'grouper', body: '#7a6a58', belly: '#c4b49a', fin: '#54463a', pattern: 'spots', blurb: 'It does not run. It simply becomes heavier.' },
  { id: 'sail', name: 'Violet Sailfin', rarity: 3, spots: ['deep'], phases: ['morning', 'afternoon'], baits: ['spoon'], kg: [3.0, 9.5], value: 95, behavior: 'runner', shape: 'sail', body: '#5a4ab8', belly: '#cfc8f4', fin: '#8a5ad4', pattern: 'bands', blurb: 'Raises a violet sail and dares you to follow.' },
  { id: 'ember', name: 'Ember Koi-Carp', rarity: 4, spots: ['pier', 'kelp'], phases: ['dawn', 'dusk'], baits: ['glow'], kg: [1.5, 5.0], value: 160, behavior: 'thrasher', shape: 'carp', body: '#e85a2c', belly: '#ffe0b8', fin: '#b83a14', pattern: 'patches', blurb: 'A coal that learned to swim. Cove legend, dawn only.' },
  { id: 'levi', name: 'Old Ledger Leviathan', rarity: 5, spots: ['deep'], phases: ['dusk'], baits: ['glow', 'spoon'], kg: [9.0, 18.0], value: 320, behavior: 'diver', shape: 'grouper', body: '#1e3a5c', belly: '#7aa8c8', fin: '#12263e', pattern: 'glowspots', blurb: 'Every old ledger has one page nobody believes.' },
];

export const BAITS = [
  { id: 'worm',   name: 'Worm',      key: 'Q', cost: 0,  blurb: 'Honest. Everything nibbles.' },
  { id: 'shrimp', name: 'Shrimp',    key: 'W', cost: 30, blurb: 'Puffers and groupers approve.' },
  { id: 'spoon',  name: 'Spoon Lure', key: 'E', cost: 70, blurb: 'Flash for runners: mackerel, sailfin.' },
  { id: 'glow',   name: 'Glow Jig',  key: 'R', cost: 115, blurb: 'Low-light magic: eel, ember, leviathan.' },
];

// Gear tiers: each track changes the cast, the fight, or the margin for error.
export const GEAR = [
  { id: 'rod',  name: 'Rod',  tiers: ['Bamboo Rod', 'Cedar Rod', 'Carbon Rod'], costs: [0, 60, 160], blurb: 'Longer casts reach far water.' },
  { id: 'line', name: 'Line', tiers: ['Twine Line', 'Braided Line', 'Titan Line'], costs: [0, 55, 145], blurb: 'More tension before it snaps.' },
  { id: 'reel', name: 'Reel', tiers: ['Hand Reel', 'Brass Reel', 'Storm Reel'], costs: [0, 50, 140], blurb: 'Faster retrieve when it tires.' },
];

export const GOALS = [
  { id: 'count', name: 'Land 8 fish', target: 8, metric: (s) => s.caught },
  { id: 'value', name: 'Earn 300 coins', target: 300, metric: (s) => s.earned },
  { id: 'rare', name: 'Land a Rare (★★★+)', target: 1, metric: (s) => s.bestRarity >= 3 ? 1 : 0 },
  { id: 'species', name: 'Meet 5 species', target: 5, metric: (s) => Object.keys(s.log).length },
];

export function phaseAt(minutes) {
  return PHASES.find((p) => minutes < p.until) ?? PHASES[PHASES.length - 1];
}
export function clockText(minutes) {
  const m = Math.max(0, Math.min(DAY_END, Math.floor(minutes)));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
export const RARITY_NAMES = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLORS = ['', '#9ab8a8', '#5ac48a', '#4a9ee8', '#b45ae8', '#ffb02c'];
