// main.js — the game itself: state machine, loop, and wiring.
// One job: own the game state, run the loop, and route clicks to the current state.
// Drawing lives in world.js / render.js, sounds in audio.js, fish rules in fish.js.

import { VIEW_W, VIEW_H, WATER_TOP, BAIT_PER_DAY, SHOP_ITEMS, phaseForCast, spotForX } from './config.js';
import { ensureAudio, sfx, toggleMute } from './audio.js';
import { pickSpecies, rollWeight, catchValue, Fight } from './fish.js';
import { drawSky, drawWater, drawShadows, drawPier, drawAngler, drawFish, drawBobber, drawLine, makeSplash, drawParticles } from './world.js';
import { drawHUD, drawLog, drawHint, drawTensionMeter, drawButton, drawTitle, drawCaughtCard, drawShop, drawDayEnd, drawBiteBanner, drawLostCard } from './render.js';
import { createInput, hitButton } from './input.js';
import { parseQuery, stageShot, createAutoplayer } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);

const g = {
  state: 'title',
  phase: phaseForCast(0),
  castIndex: 0,
  baitLeft: BAIT_PER_DAY,
  coins: 10,
  dayTotal: 0,
  log: [],
  gear: { rod: 0, reel: 0, goldenBait: 0, sonar: false },
  bobber: { x: 700, y: 420 },
  spot: null,
  waitClock: 0,
  biteAt: null,
  biteWindow: 0,
  biteFlash: false,
  fight: null,
  lastCatch: null,
  lostReason: '',
  parts: [],
  shadows: [],
  shopRows: [],
  frozen: false,
  autoReel: false,
  time: 0,
};

const rodTip = { x: 330, y: 190 };

function freshShadows() {
  g.shadows = [];
  for (let i = 0; i < 3; i++) {
    g.shadows.push({
      x: 350 + Math.random() * 850,
      y: WATER_TOP + 90 + Math.random() * 300,
      len: 22 + Math.random() * 30,
      speed: 12 + Math.random() * 22,
      alpha: g.gear.sonar ? 0.5 : 0.16,
    });
  }
}

g.startDay = () => {
  g.state = 'cast';
  g.castIndex = 0;
  g.baitLeft = BAIT_PER_DAY;
  g.coins = 10;
  g.dayTotal = 0;
  g.log = [];
  g.gear = { rod: 0, reel: 0, goldenBait: 0, sonar: false };
  g.phase = phaseForCast(0);
  g.fight = null;
  g.lastCatch = null;
  freshShadows();
};

g.castAt = (x, y) => {
  if (g.baitLeft <= 0) return;
  const spot = spotForX(x);
  g.spot = spot;
  g.bobber = { x: Math.max(300, Math.min(1240, x)), y: Math.max(WATER_TOP + 40, Math.min(660, y)) };
  g.baitLeft -= 1;
  g.goldenUsed = g.gear.goldenBait > 0;
  if (g.goldenUsed) g.gear.goldenBait -= 1;
  g.waitClock = 0;
  g.biteAt = 1.6 + Math.random() * 3.6;
  g.biteWindow = 0;
  g.biteFlash = false;
  g.state = 'wait';
  ensureAudio();
  sfx.cast();
  setTimeout(() => sfx.plip(), 350);
};

g.tryHook = () => {
  if (g.state !== 'wait' || g.biteWindow <= 0) return;
  const sp = pickSpecies(g.spot.key, g.phase.key, g.goldenUsed, Math.random);
  const w = rollWeight(sp, Math.random);
  g.fight = new Fight(sp, w, g.gear);
  g.fight.fishX = g.bobber.x;
  g.fight.fishY = g.bobber.y;
  g.state = 'fight';
  g.biteFlash = false;
  sfx.hook();
  g.parts.push(...makeSplash(g.bobber.x, g.bobber.y, 10));
};

g.keepCatch = () => {
  g.lastCatch = null;
  if (g.baitLeft > 0) {
    g.state = 'shop';
    g.shopRows = g.buildShopRows();
  } else {
    g.endDay();
  }
};

g.backToPier = () => {
  if (g.baitLeft > 0) {
    g.state = 'shop';
    g.shopRows = g.buildShopRows();
  } else {
    g.endDay();
  }
};

g.castAgain = () => {
  g.castIndex += 1;
  g.phase = phaseForCast(Math.min(g.castIndex, 5));
  g.state = 'cast';
  freshShadows();
};

g.endDay = () => {
  g.state = 'dayend';
};

g.buildShopRows = () => SHOP_ITEMS.map((it) => {
  const owned = it.key === 'rod' ? g.gear.rod : it.key === 'reel' ? g.gear.reel : it.key === 'bait' ? g.gear.goldenBait : (g.gear.sonar ? 1 : 0);
  return { ...it, owned };
});

function buyRow(i) {
  const row = g.shopRows[i];
  if (!row || row.owned >= row.max || g.coins < row.price) { sfx.denied(); return; }
  g.coins -= row.price;
  row.apply(g);
  sfx.buy();
  g.shopRows = g.buildShopRows();
  freshShadows();
}

function update(dt) {
  if (g.frozen) return;
  g.time += dt;
  drawParticles(ctx, g.parts, dt);
  g.parts = g.parts.filter((p) => p.age < p.life);

  if (g.state === 'wait') {
    g.waitClock += dt;
    if (g.biteAt !== null && g.waitClock >= g.biteAt && g.biteWindow <= 0) {
      g.biteFlash = true;
      g.biteWindow = 1.2;
      sfx.bite();
    }
    if (g.biteWindow > 0) {
      g.biteWindow -= dt;
      if (g.biteWindow <= 0) {
        // Missed the bite: the fish leaves, the cast is spent.
        g.biteFlash = false;
        g.biteAt = null;
        g.state = 'cast';
      }
    }
  } else if (g.state === 'fight' && g.fight) {
    const reeling = input.reeling() || g.autoReel;
    const before = g.fight.distance;
    g.fight.update(dt, reeling);
    // Fish swims near the bobber, darting side to side and diving.
    const wob = Math.sin(g.time * 3.1) * 46 * (g.fight.distance / 100 + 0.25);
    g.fight.fishX = g.bobber.x + wob;
    g.fight.fishY = g.bobber.y + Math.sin(g.time * 2.2) * 26 + (100 - g.fight.distance) * 0.1;
    if (reeling && Math.random() < dt * 6) sfx.reelTick();
    if (g.fight.caught) {
      const sp = g.fight.sp;
      const value = catchValue(sp, g.fight.weightKg);
      const c = { name: sp.name, weightKg: g.fight.weightKg, value, junk: !!sp.junk, legendary: !!sp.legendary };
      g.log.push(c);
      g.dayTotal += value;
      g.coins += value;
      g.lastCatch = c;
      g.state = 'caught';
      sfx.catchFanfare();
      setTimeout(() => sfx.coin(), 350);
      g.parts.push(...makeSplash(g.fight.fishX, g.fight.fishY, 26));
    } else if (g.fight.snapped) {
      g.lostReason = 'The line snapped — too much tension for too long.';
      g.state = 'lost';
      sfx.snap();
    } else if (g.fight.escaped) {
      g.lostReason = 'The line went slack and the fish shook free.';
      g.state = 'lost';
      sfx.escape();
    }
    void before;
  }
}

function hoverButton(b) {
  return input.hover.x >= b.x && input.hover.x <= b.x + b.w && input.hover.y >= b.y && input.hover.y <= b.y + b.h;
}

function handleClicks() {
  const c = input.consumeClick();
  if (input.consumeMute()) toggleMute();
  if (!c) return;
  ensureAudio();
  if (g.state === 'title') {
    const b = { x: VIEW_W / 2 - 130, y: 360, w: 260, h: 56 };
    if (hitButton(c, b)) { sfx.buy(); g.startDay(); }
  } else if (g.state === 'cast') {
    if (c.y > WATER_TOP && c.x > 280) g.castAt(c.x, c.y);
  } else if (g.state === 'wait') {
    if (g.biteWindow > 0) g.tryHook();
  } else if (g.state === 'caught') {
    const b = { x: VIEW_W / 2 - 110, y: 384, w: 220, h: 48 };
    if (hitButton(c, b)) g.keepCatch();
  } else if (g.state === 'lost') {
    const b = { x: VIEW_W / 2 - 110, y: 348, w: 220, h: 44 };
    if (hitButton(c, b)) g.backToPier();
  } else if (g.state === 'shop') {
    let done = false;
    g.shopRows.forEach((row, i) => {
      const b = { x: 830, y: 120 + 100 + i * 62 - 16, w: 126, h: 40 };
      if (hitButton(c, b)) { buyRow(i); done = true; }
    });
    if (!done) {
      const b = { x: VIEW_W / 2 - 130, y: 498, w: 260, h: 44 };
      if (hitButton(c, b)) {
        if (g.baitLeft > 0) g.castAgain();
        else g.endDay();
      }
    }
  } else if (g.state === 'dayend') {
    const b = { x: VIEW_W / 2 - 130, y: 516, w: 260, h: 48 };
    if (hitButton(c, b)) g.startDay();
  }
}

function render() {
  const t = g.time;
  drawSky(ctx, g.phase, t);
  drawWater(ctx, g.phase, t);
  drawShadows(ctx, g.shadows, t);
  drawPier(ctx);
  drawAngler(ctx, rodTip);

  if (g.state === 'cast' || g.state === 'wait' || g.state === 'fight') {
    // Aim marker while casting.
    if (g.state === 'cast' && input.hover.y > WATER_TOP && input.hover.x > 280) {
      const spot = spotForX(input.hover.x);
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(input.hover.x, input.hover.y, 26, 8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${spot.label} — ${spot.hint}`, input.hover.x, input.hover.y - 16);
      ctx.textAlign = 'left';
    }
    if (g.state === 'wait' || g.state === 'fight') {
      const fx = g.state === 'fight' ? g.fight.fishX : g.bobber.x;
      const fy = g.state === 'fight' ? g.fight.fishY : g.bobber.y + Math.sin(t * 2) * 3;
      drawLine(ctx, rodTip.x, rodTip.y, fx, fy, g.state === 'fight' && g.fight.tension < 10);
      if (g.state === 'fight') {
        drawFish(ctx, fx, fy, g.fight.sp.size, g.fight.sp.color, g.fight.fishX < g.bobber.x, t);
      } else {
        drawBobber(ctx, g.bobber.x, g.bobber.y + Math.sin(t * 2) * 3, g.biteFlash);
      }
    }
  }
  drawParticles(ctx, g.parts, 0);

  drawHUD(ctx, g);
  drawLog(ctx, g);

  if (g.state === 'title') {
    drawTitle(ctx, t, hoverButton({ x: VIEW_W / 2 - 130, y: 360, w: 260, h: 56 }));
  } else if (g.state === 'cast') {
    drawHint(ctx, 'Click the water to cast — near for the pier, middle for the reeds, far for deep water');
  } else if (g.state === 'wait') {
    if (g.biteWindow > 0) drawBiteBanner(ctx);
    else drawHint(ctx, 'Wait for it… when the bobber dips, click fast to hook the fish');
  } else if (g.state === 'fight') {
    drawTensionMeter(ctx, g.fight);
    drawHint(ctx, 'HOLD mouse / SPACE to reel — keep the line in the green, ease off when it climbs');
  } else if (g.state === 'caught' && g.lastCatch) {
    drawCaughtCard(ctx, g.lastCatch, hoverButton({ x: VIEW_W / 2 - 110, y: 384, w: 220, h: 48 }));
  } else if (g.state === 'lost') {
    drawLostCard(ctx, g.lostReason, hoverButton({ x: VIEW_W / 2 - 110, y: 348, w: 220, h: 44 }));
  } else if (g.state === 'shop') {
    let hoverIdx = -1;
    g.shopRows.forEach((row, i) => {
      if (hoverButton({ x: 830, y: 120 + 100 + i * 62 - 16, w: 126, h: 40 })) hoverIdx = i;
    });
    if (hoverButton({ x: VIEW_W / 2 - 130, y: 498, w: 260, h: 44 })) hoverIdx = 99;
    drawShop(ctx, g, hoverIdx);
  } else if (g.state === 'dayend') {
    drawDayEnd(ctx, g, hoverButton({ x: VIEW_W / 2 - 130, y: 516, w: 260, h: 48 }));
  }
}

const q = parseQuery();
let autoplayer = null;
if (q.shot) {
  if (stageShot(g, q.shot, q.seed)) g.frozen = true;
}
if (q.autoplay) {
  autoplayer = createAutoplayer(g);
  window.__autoplayer = autoplayer;
}
window.__game = g;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (autoplayer && !autoplayer.done) {
    // Self-play runs 6 fixed sub-steps per frame (~6x speed) so a full day
    // can be proven end to end in under a minute of real time.
    for (let i = 0; i < 6 && !autoplayer.done; i++) {
      autoplayer.step(1 / 60);
      handleClicks();
      update(1 / 60);
    }
  } else {
    handleClicks();
    update(dt);
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
