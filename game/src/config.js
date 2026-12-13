// config.js — every number that tunes "The Last Cast": species, spots, day phases, shop.
// One job: data. No drawing, no input, no state lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WATER_TOP = 300; // y where the water starts
export const BAIT_PER_DAY = 6;

// Day phases advance as casts are spent: casts 1-2 dawn, 3-4 noon, 5 dusk, 6 night.
export const PHASES = [
  { key: 'dawn', label: 'Dawn', skyTop: '#2e4a7a', skyBot: '#f2a65e', sun: '#ffd9a0', waterTop: '#3f6d8e', waterBot: '#1d3a52' },
  { key: 'noon', label: 'Noon', skyTop: '#5aa9e6', skyBot: '#cfeef7', sun: '#fff3b0', waterTop: '#3f8fb5', waterBot: '#1f5b7a' },
  { key: 'dusk', label: 'Dusk', skyTop: '#3b2a5e', skyBot: '#ff7e5f', sun: '#ff9e6d', waterTop: '#4a5a8a', waterBot: '#232c4e' },
  { key: 'night', label: 'Night', skyTop: '#0b1026', skyBot: '#27355e', sun: '#e8ecff', waterTop: '#2a3d5c', waterBot: '#101a30' },
];

export function phaseForCast(castIndex) {
  // castIndex is 0-based, 0..5
  if (castIndex < 2) return PHASES[0];
  if (castIndex < 4) return PHASES[1];
  if (castIndex < 5) return PHASES[2];
  return PHASES[3];
}

// Casting is aimed with the mouse: where the bobber lands picks the spot.
export const SPOTS = [
  { key: 'pier', label: 'Old Pier', hint: 'calm water, small fish', xMin: 300, xMax: 560, depth: 1 },
  { key: 'reeds', label: 'Reed Beds', hint: 'pike and carp hide here', xMin: 560, xMax: 900, depth: 2 },
  { key: 'deep', label: 'Deep Water', hint: 'far cast — the big ones', xMin: 900, xMax: 1260, depth: 3 },
];

export function spotForX(x) {
  for (const s of SPOTS) if (x >= s.xMin && x < s.xMax) return s;
  return SPOTS[0];
}

// Species: weight range (kg), value per kg ($), rarity weight, where/when it bites.
export const SPECIES = [
  { key: 'bluegill', name: 'Sunny Bluegill', minW: 0.1, maxW: 0.4, perKg: 8, rarity: 30, spots: ['pier', 'reeds'], phases: ['dawn', 'noon'], color: '#e8912d', size: 0.7 },
  { key: 'perch', name: 'Dawn Perch', minW: 0.3, maxW: 0.9, perKg: 10, rarity: 22, spots: ['pier'], phases: ['dawn'], color: '#7fae4c', size: 0.9 },
  { key: 'goby', name: 'Gull Goby', minW: 0.05, maxW: 0.2, perKg: 5, rarity: 26, spots: ['pier'], phases: ['dawn', 'noon', 'dusk', 'night'], color: '#c2a878', size: 0.5 },
  { key: 'carp', name: 'Lily Carp', minW: 0.5, maxW: 1.8, perKg: 9, rarity: 20, spots: ['reeds'], phases: ['noon', 'dusk'], color: '#d9b45b', size: 1.1 },
  { key: 'catfish', name: 'Mud Catfish', minW: 0.8, maxW: 2.5, perKg: 11, rarity: 14, spots: ['reeds'], phases: ['dusk', 'night'], color: '#6b6257', size: 1.3 },
  { key: 'pike', name: 'Reed Pike', minW: 1.0, maxW: 3.2, perKg: 14, rarity: 12, spots: ['reeds'], phases: ['dawn', 'dusk'], color: '#4e7d4a', size: 1.5 },
  { key: 'bass', name: 'Silver Bass', minW: 0.6, maxW: 2.0, perKg: 13, rarity: 18, spots: ['deep'], phases: ['noon', 'dusk'], color: '#b9c4cc', size: 1.1 },
  { key: 'koi', name: 'Golden Koi', minW: 0.4, maxW: 1.2, perKg: 45, rarity: 5, spots: ['deep'], phases: ['dusk'], color: '#f2b705', size: 0.9 },
  { key: 'eel', name: 'Midnight Eel', minW: 0.5, maxW: 1.5, perKg: 22, rarity: 9, spots: ['deep'], phases: ['night'], color: '#2c3e6b', size: 1.4 },
  { key: 'goldfish', name: 'Lucky Goldfish', minW: 0.05, maxW: 0.15, perKg: 120, rarity: 2, spots: ['pier', 'reeds', 'deep'], phases: ['dawn', 'noon', 'dusk', 'night'], color: '#ff6b35', size: 0.45 },
  { key: 'boot', name: 'Old Boot', minW: 0.3, maxW: 0.6, perKg: 0, rarity: 6, spots: ['pier', 'reeds', 'deep'], phases: ['dawn', 'noon', 'dusk', 'night'], color: '#5b4636', size: 0.8, junk: true },
  { key: 'leviathan', name: "Marlow's Leviathan", minW: 8, maxW: 14, perKg: 30, rarity: 1, spots: ['deep'], phases: ['night'], color: '#8e6cc8', size: 2.6, legendary: true, needsGoldenBait: true },
];

// Shop: gear that changes the cast and the fight. Prices in coins earned that day.
export const SHOP_ITEMS = [
  { key: 'rod', name: 'Sturdy Rod', desc: 'Thicker line: tension climbs 25% slower.', price: 15, max: 2, apply: (g) => { g.gear.rod += 1; } },
  { key: 'reel', name: 'Swift Reel', desc: 'Reel in 40% faster.', price: 20, max: 1, apply: (g) => { g.gear.reel += 1; } },
  { key: 'bait', name: 'Golden Bait', desc: 'Next cast: rare fish 3x more likely.', price: 8, max: 99, apply: (g) => { g.gear.goldenBait += 1; } },
  { key: 'sonar', name: 'Old Sonar', desc: 'See fish shadows under the water.', price: 12, max: 1, apply: (g) => { g.gear.sonar = true; } },
];

export const TENSION = {
  greenLow: 15, greenHigh: 85, // keep the needle here
  snapAt: 97, // held above this, the line snaps
  snapHoldSec: 0.45,
  slackAt: 8, // held below this, the fish shakes free
  slackHoldSec: 2.5,
  reelGainPerSec: 20, // tension gained while reeling
  relaxPerSec: 26, // tension lost while letting go
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
