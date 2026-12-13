// fish.js — picking what bites, and how it fights.
// One job: species selection (spot + time of day + bait) and the fight behaviour.

import { SPECIES, TENSION, mulberry32 } from './config.js';

export function pickSpecies(spotKey, phaseKey, goldenBait, rng) {
  const pool = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spotKey)) continue;
    if (!sp.phases.includes(phaseKey)) continue;
    if (sp.needsGoldenBait && !goldenBait) continue;
    let w = sp.rarity;
    if (goldenBait && (sp.rarity <= 5 || sp.legendary)) w *= 3; // golden bait favours the rare
    pool.push({ sp, w });
  }
  let total = 0;
  for (const p of pool) total += p.w;
  let roll = rng() * total;
  for (const p of pool) { roll -= p.w; if (roll <= 0) return p.sp; }
  return pool[0].sp;
}

export function rollWeight(sp, rng) {
  const w = sp.minW + rng() * (sp.maxW - sp.minW);
  return Math.round(w * 100) / 100;
}

export function catchValue(sp, weightKg) {
  if (sp.junk) return 0;
  return Math.max(1, Math.round(weightKg * sp.perKg));
}

// A fish on the line: distance 100 (far) -> 0 (in the net). Tension 0..100.
// The fish surges in bursts; reeling gains tension, letting go loses it.
export class Fight {
  constructor(sp, weightKg, gear) {
    this.sp = sp;
    this.weightKg = weightKg;
    this.distance = 100;
    this.tension = 30;
    this.snapTimer = 0;
    this.slackTimer = 0;
    this.surge = 0; // extra pull right now
    this.surgeTimer = 0.6 + Math.random() * 1.2;
    this.burstClock = 0;
    this.escaped = false;
    this.snapped = false;
    this.caught = false;
    this.strength = 0.7 + Math.min(1.6, weightKg / 3); // heavier fish pull harder
    this.reelRate = 9 * (1 + 0.4 * gear.reel); // distance per second while reeling in the green
    this.tensionGain = TENSION.reelGainPerSec * Math.pow(0.75, gear.rod);
    this.fishX = 0; // screen x of the fish, set by the game
    this.fishY = 0;
  }

  update(dt, reeling) {
    if (this.caught || this.escaped || this.snapped) return;
    this.burstClock += dt;
    this.surgeTimer -= dt;
    if (this.surgeTimer <= 0) {
      // A surge: the fish darts and pulls hard for a short burst.
      this.surge = (14 + Math.random() * 18) * this.strength;
      this.surgeTimer = 0.7 + Math.random() * 1.4;
      setTimeout(() => { this.surge = 0; }, 450 + Math.random() * 500);
    }
    if (reeling) {
      this.tension += this.tensionGain * dt;
      this.tension += this.surge * 0.35 * dt;
      // Reeling only gains distance while the line is in the green zone.
      if (this.tension >= TENSION.greenLow && this.tension <= TENSION.greenHigh) {
        this.distance -= this.reelRate * dt;
      }
    } else {
      this.tension -= TENSION.relaxPerSec * dt;
      this.tension += this.surge * 0.5 * dt;
      this.distance += 1.5 * dt; // the fish swims off a little while you rest
      if (this.distance > 100) this.distance = 100;
    }
    if (this.tension < 0) this.tension = 0;
    if (this.tension > 100) this.tension = 100;

    if (this.tension >= TENSION.snapAt) {
      this.snapTimer += dt;
      if (this.snapTimer >= TENSION.snapHoldSec) this.snapped = true;
    } else this.snapTimer = 0;

    if (this.tension <= TENSION.slackAt) {
      this.slackTimer += dt;
      if (this.slackTimer >= TENSION.slackHoldSec) this.escaped = true;
    } else this.slackTimer = 0;

    if (this.distance <= 0) { this.distance = 0; this.caught = true; }
  }
}

export function seededRng(seed) {
  return mulberry32(seed || 1);
}
