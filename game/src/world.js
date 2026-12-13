// world.js — drawing the place: sky, sun/moon, hills, water, pier, angler, fish, splashes.
// One job: everything that is scenery. It never touches game state or input.

import { VIEW_W, VIEW_H, WATER_TOP } from './config.js';

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}

export function drawSky(ctx, phase, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, WATER_TOP, [[0, phase.skyTop], [1, phase.skyBot]]);
  ctx.fillRect(0, 0, VIEW_W, WATER_TOP);
  // Sun or moon.
  const sx = 1050, sy = phase.key === 'night' ? 90 : 110;
  ctx.save();
  ctx.fillStyle = phase.sun;
  ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.arc(sx, sy, phase.key === 'night' ? 34 : 46, 0, Math.PI * 2); ctx.fill();
  if (phase.key === 'night') {
    ctx.fillStyle = phase.skyTop;
    ctx.beginPath(); ctx.arc(sx + 14, sy - 8, 30, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 6 + i * 430) % 1500) - 120;
    const cy = 60 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 50, cy + 6, 46, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant hills.
  ctx.fillStyle = 'rgba(30,48,66,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, WATER_TOP);
  ctx.quadraticCurveTo(320, WATER_TOP - 70, 640, WATER_TOP - 20);
  ctx.quadraticCurveTo(980, WATER_TOP - 80, VIEW_W, WATER_TOP - 10);
  ctx.lineTo(VIEW_W, WATER_TOP); ctx.closePath(); ctx.fill();
}

export function drawWater(ctx, phase, t) {
  ctx.fillStyle = grad(ctx, 0, WATER_TOP, 0, VIEW_H, [[0, phase.waterTop], [1, phase.waterBot]]);
  ctx.fillRect(0, WATER_TOP, VIEW_W, VIEW_H - WATER_TOP);
  // Sun/moon glitter on the water.
  ctx.fillStyle = phase.key === 'night' ? 'rgba(232,236,255,0.25)' : 'rgba(255,220,160,0.30)';
  const gx = 1050;
  for (let i = 0; i < 9; i++) {
    const y = WATER_TOP + 24 + i * 42;
    const w = 26 + ((i * 37) % 60) + Math.sin(t * 2 + i) * 8;
    ctx.fillRect(gx - w / 2, y, w, 5);
  }
  // Rolling wave lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = WATER_TOP + 40 + row * 72;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.4 + row * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

// Fish shadows gliding under the surface (sonar, or faint hints always).
export function drawShadows(ctx, shadows, t) {
  for (const s of shadows) {
    const x = ((s.x + t * s.speed) % 1400) - 60;
    ctx.save();
    ctx.globalAlpha = s.alpha;
    ctx.fillStyle = '#0d2233';
    ctx.beginPath(); ctx.ellipse(x, s.y, s.len, s.len * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function drawPier(ctx) {
  // Wooden pier jutting from the left, where Marlow stands.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, 238, 250, 18);
  ctx.fillStyle = '#7d5738';
  for (let x = 0; x < 250; x += 42) ctx.fillRect(x, 238, 38, 18);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 250; x += 42) { ctx.beginPath(); ctx.moveTo(x, 238); ctx.lineTo(x, 256); ctx.stroke(); }
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(28, 256, 12, 60);
  ctx.fillRect(200, 256, 12, 60);
  // A lantern hanging at the pier end — the game's little signature light.
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(232, 200, 4, 22);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(234, 232, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,179,71,0.25)';
  ctx.beginPath(); ctx.arc(234, 232, 22, 0, Math.PI * 2); ctx.fill();
}

export function drawAngler(ctx, rodTip) {
  // Old Marlow: flat cap, coat, boots. The rod tip position is returned through rodTip.
  const x = 205, y = 238;
  ctx.fillStyle = '#3a3f4a'; // coat
  ctx.fillRect(x - 13, y - 52, 26, 34);
  ctx.fillStyle = '#e8b98a'; // head
  ctx.beginPath(); ctx.arc(x, y - 62, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5b4636'; // flat cap
  ctx.beginPath(); ctx.arc(x, y - 68, 11, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 12, y - 68, 24, 4);
  ctx.fillStyle = '#e8e8e8'; // beard
  ctx.beginPath(); ctx.arc(x + 3, y - 54, 6, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#2c2c2c'; // boots
  ctx.fillRect(x - 13, y - 18, 10, 18);
  ctx.fillRect(x + 3, y - 18, 10, 18);
  // Rod: from his hands up and out over the water.
  const hx = x + 12, hy = y - 40;
  const tx = 330, ty = 190;
  ctx.strokeStyle = '#4a2f1d';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
  rodTip.x = tx; rodTip.y = ty;
}

// A fish, drawn by species colour and size. shape: side view, tail, eye, fin.
export function drawFish(ctx, x, y, size, color, flip, t) {
  const s = size * 26;
  const wag = Math.sin(t * 8) * 0.18;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  // Tail.
  ctx.beginPath();
  ctx.moveTo(-s * 0.85, 0);
  ctx.lineTo(-s * 1.35, -s * 0.5 + wag * s);
  ctx.lineTo(-s * 1.35, s * 0.5 + wag * s);
  ctx.closePath(); ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, -s * 0.38);
  ctx.lineTo(s * 0.1, -s * 0.75);
  ctx.lineTo(s * 0.45, -s * 0.35);
  ctx.closePath(); ctx.fill();
  // Belly highlight.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(s * 0.1, s * 0.18, s * 0.6, s * 0.18, 0, 0, Math.PI * 2); ctx.fill();
  // Eye.
  ctx.fillStyle = '#101010';
  ctx.beginPath(); ctx.arc(s * 0.55, -s * 0.08, s * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawBobber(ctx, x, y, biteFlash) {
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath(); ctx.arc(x, y - 6, 8, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f5f5f5';
  ctx.beginPath(); ctx.arc(x, y + 2, 8, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 10); ctx.stroke();
  if (biteFlash) {
    ctx.strokeStyle = 'rgba(255,235,120,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 2, 18 + Math.sin(Date.now() / 90) * 3, 0, Math.PI * 2); ctx.stroke();
  }
  // Ripples.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y + 10, 22, 6, 0, 0, Math.PI * 2); ctx.stroke();
}

export function drawLine(ctx, fromX, fromY, toX, toY, slack) {
  ctx.strokeStyle = slack ? 'rgba(240,240,240,0.55)' : 'rgba(240,240,240,0.95)';
  ctx.lineWidth = 2;
  const mx = (fromX + toX) / 2;
  const my = Math.min(fromY, toY) + (slack ? 60 : 26) + Math.abs(toX - fromX) * 0.06;
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.quadraticCurveTo(mx, my, toX, toY);
  ctx.stroke();
}

// Splash particles the game spawns on bites and catches.
export function makeSplash(x, y, n) {
  const parts = [];
  for (let i = 0; i < n; i++) {
    parts.push({
      x, y,
      vx: (Math.random() - 0.5) * 260,
      vy: -60 - Math.random() * 190,
      life: 0.5 + Math.random() * 0.4,
      age: 0,
    });
  }
  return parts;
}

export function drawParticles(ctx, parts, dt) {
  ctx.fillStyle = 'rgba(220,240,255,0.9)';
  for (const p of parts) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 520 * dt;
    if (p.age < p.life) {
      ctx.globalAlpha = 1 - p.age / p.life;
      ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
