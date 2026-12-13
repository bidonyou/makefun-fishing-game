// shots.js — staged scenes for the entry's screenshots, plus a self-play test driver.
// One job: put the game into a readable, deterministic scene for a photo, or drive it
// hands-free so the full loop (cast -> bite -> fight -> catch -> shop -> day end) can be
// proven end to end. Screenshots are real renders of the game's own code.

import { Fight, pickSpecies, rollWeight, catchValue } from './fish.js';
import { phaseForCast, mulberry32 } from './config.js';

export function parseQuery() {
  const q = new URLSearchParams(window.location.search);
  return {
    shot: q.get('shot'),
    seed: parseInt(q.get('seed') || '1', 10),
    autoplay: q.get('autoplay') === '1',
  };
}

// Stage a scene: returns true when a shot was staged (the game then renders it frozen).
export function stageShot(g, shot, seed) {
  const rng = mulberry32(seed || 7);
  if (shot === 'start') {
    g.state = 'title';
    g.phase = phaseForCast(0);
    return true;
  }
  if (shot === 'play') {
    // Mid-fight against a Golden Koi: line bent, fish at the surface, tension in the green.
    g.state = 'fight';
    g.phase = phaseForCast(4); // dusk
    g.castIndex = 4;
    g.baitLeft = 2;
    g.coins = 23;
    g.log = [
      { name: 'Dawn Perch', weightKg: 0.7, value: 7, junk: false },
      { name: 'Lily Carp', weightKg: 1.4, value: 13, junk: false },
    ];
    g.dayTotal = 20;
    const sp = pickSpecies('deep', 'dusk', false, rng);
    const koi = { key: 'koi', name: 'Golden Koi', minW: 0.4, maxW: 1.2, perKg: 45, rarity: 5, spots: ['deep'], phases: ['dusk'], color: '#f2b705', size: 0.9 };
    void sp;
    const w = rollWeight(koi, rng);
    g.fight = new Fight(koi, w, g.gear);
    g.fight.distance = 34;
    g.fight.tension = 62;
    g.bobber = { x: 980, y: 430 };
    g.fight.fishX = 980; g.fight.fishY = 430;
    g.parts = [];
    return true;
  }
  if (shot === 'shop') {
    g.state = 'shop';
    g.phase = phaseForCast(3); // noon
    g.castIndex = 3;
    g.baitLeft = 3;
    g.coins = 41;
    g.log = [
      { name: 'Dawn Perch', weightKg: 0.7, value: 7, junk: false },
      { name: 'Lily Carp', weightKg: 1.4, value: 13, junk: false },
      { name: 'Silver Bass', weightKg: 1.6, value: 21, junk: false },
    ];
    g.dayTotal = 41;
    g.shopRows = g.buildShopRows();
    return true;
  }
  if (shot === 'end') {
    g.state = 'dayend';
    g.phase = phaseForCast(5); // night
    g.castIndex = 6;
    g.baitLeft = 0;
    g.coins = 87;
    g.log = [
      { name: 'Dawn Perch', weightKg: 0.7, value: 7, junk: false },
      { name: 'Lily Carp', weightKg: 1.4, value: 13, junk: false },
      { name: 'Silver Bass', weightKg: 1.6, value: 21, junk: false },
      { name: 'Reed Pike', weightKg: 2.4, value: 34, junk: false },
      { name: 'Golden Koi', weightKg: 0.9, value: 41, junk: false },
      { name: 'Old Boot', weightKg: 0.5, value: 0, junk: true },
    ];
    g.dayTotal = 87;
    return true;
  }
  return false;
}

// Self-play: drives the state machine with a simple policy (cast, hook on bite,
// reel while tension is safe, rest when it climbs, keep the catch, buy nothing,
// cast again) until the day ends. Reports progress on the console and in the title.
export function createAutoplayer(g) {
  const ap = { done: false, log: [] };
  ap.step = (dt) => {
    if (ap.done) return;
    if (g.state === 'title') { g.startDay(); ap.log.push('autoplay: started day'); }
    else if (g.state === 'cast') { g.castAt(1000, 480); ap.log.push('autoplay: cast to deep water'); }
    else if (g.state === 'wait') {
      if (g.biteAt !== null && g.waitClock >= g.biteAt) g.tryHook();
    } else if (g.state === 'fight') {
      // Policy: reel while tension is under 72, rest above 80.
      g.autoReel = g.fight.tension < 72;
      if (g.fight.tension > 82) g.autoReel = false;
    } else if (g.state === 'caught') { g.keepCatch(); ap.log.push('autoplay: kept ' + (g.lastCatch ? g.lastCatch.name : '?')); }
    else if (g.state === 'lost') { g.backToPier(); }
    else if (g.state === 'shop') {
      if (g.baitLeft > 0) g.castAgain();
      else g.endDay();
    } else if (g.state === 'dayend') {
      ap.done = true;
      document.title = 'AUTOPLAY_DONE';
      console.log('AUTOPLAY_DONE dayTotal=' + g.dayTotal + ' catches=' + g.log.length);
      ap.log.push('autoplay: day done, worth $' + g.dayTotal);
    }
  };
  return ap;
}

export { catchValue };
