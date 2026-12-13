// render.js — everything drawn on top of the water: HUD, catch log, shop, cards, meters.
// One job: interface. It reads game state and draws panels; it never changes state.

import { VIEW_W, VIEW_H, TENSION } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(12,22,34,0.82)';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1; ctx.stroke();
}

export function drawHUD(ctx, g) {
  // Top bar: phase, casts left, coins, day total, catches.
  ctx.fillStyle = 'rgba(12,22,34,0.78)';
  ctx.fillRect(0, 0, VIEW_W, 46);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`🎣 The Last Cast — ${g.phase.label}`, 16, 24);
  ctx.textAlign = 'center';
  ctx.fillText(`Bait left: ${g.baitLeft}`, 430, 24);
  ctx.fillText(`Coins: ${g.coins}`, 580, 24);
  ctx.fillText(`Day's worth: $${g.dayTotal}`, 740, 24);
  ctx.fillText(`Caught: ${g.log.length}`, 900, 24);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(g.gear.goldenBait > 0 ? '✦ Golden bait armed' : 'M — mute', 1264, 24);
  ctx.textAlign = 'left';
}

export function drawLog(ctx, g) {
  // Right-hand catch log: every catch counted, with the day's worth at the bottom.
  const x = 1010, y = 58, w = 254, h = 210;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText("Today's catch log", x + 12, y + 22);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#e8e8e8';
  if (g.log.length === 0) {
    ctx.fillStyle = '#9fb3c8';
    ctx.fillText('Nothing yet —', x + 12, y + 52);
    ctx.fillText('the water is waiting.', x + 12, y + 72);
  } else {
    const rows = g.log.slice(-6);
    rows.forEach((c, i) => {
      const yy = y + 50 + i * 22;
      ctx.fillStyle = '#e8e8e8';
      ctx.fillText(`${c.name}`, x + 12, yy);
      ctx.textAlign = 'right';
      ctx.fillText(`${c.weightKg}kg  $${c.value}`, x + w - 12, yy);
      ctx.textAlign = 'left';
    });
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.moveTo(x + 12, y + h - 30); ctx.lineTo(x + w - 12, y + h - 30); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`Day's worth: $${g.dayTotal}`, x + 12, y + h - 10);
}

export function drawHint(ctx, text) {
  ctx.font = '16px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(12,22,34,0.75)';
  roundRect(ctx, (VIEW_W - w) / 2, VIEW_H - 52, w, 36, 18); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW_W / 2, VIEW_H - 33);
  ctx.textAlign = 'left';
}

export function drawTensionMeter(ctx, fight) {
  // The fight's heart: a vertical bar on the left of the fish, green zone marked.
  const x = 60, y = 330, w = 26, h = 260;
  ctx.fillStyle = 'rgba(12,22,34,0.8)';
  roundRect(ctx, x - 8, y - 30, w + 16, h + 56, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LINE', x + w / 2, y - 16);
  const gy = y + h * (1 - TENSION.greenHigh / 100);
  const gh = h * ((TENSION.greenHigh - TENSION.greenLow) / 100);
  ctx.fillStyle = 'rgba(80,200,120,0.5)';
  ctx.fillRect(x, gy, w, gh);
  ctx.fillStyle = '#e33';
  ctx.fillRect(x, y, w, 6);
  const t = fight.tension;
  const ty = y + h * (1 - t / 100);
  ctx.fillStyle = t > TENSION.greenHigh ? '#ff5a4e' : t < TENSION.greenLow ? '#ffd166' : '#7ee787';
  ctx.fillRect(x - 4, ty - 5, w + 8, 10);
  ctx.fillStyle = '#fff';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`${Math.round(t)}`, x + w / 2, y + h + 16);
  // Distance bar: how far the fish still is.
  ctx.fillStyle = 'rgba(12,22,34,0.8)';
  roundRect(ctx, x - 8, y + h + 34, 220, 26, 8); ctx.fill();
  ctx.fillStyle = '#2c4a63';
  roundRect(ctx, x, y + h + 40, 204, 14, 7); ctx.fill();
  ctx.fillStyle = '#7ec8f7';
  const dw = 204 * (1 - fight.distance / 100);
  if (dw > 4) { roundRect(ctx, x, y + h + 40, dw, 14, 7); ctx.fill(); }
  ctx.fillStyle = '#fff';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Fish: ${Math.round(fight.distance)}m out`, x + 4, y + h + 34);
  ctx.textAlign = 'left';
}

export function drawButton(ctx, b, hover) {
  ctx.fillStyle = hover ? '#ffb347' : '#2c6e9b';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = hover ? '#1d1d1d' : '#fff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, t, hoverPlay) {
  ctx.fillStyle = 'rgba(8,16,28,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('The Last Cast', VIEW_W / 2, 190);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText("Marlow's final day on Gull Pier", VIEW_W / 2, 236);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#e8e8e8';
  ctx.fillText('Gull Pier is demolished at dawn. Six casts of bait. Whatever the water gives him,', VIEW_W / 2, 292);
  ctx.fillText('he keeps — and the tackle shop will buy it all before the sun goes down.', VIEW_W / 2, 318);
  drawButton(ctx, { x: VIEW_W / 2 - 130, y: 360, w: 260, h: 56, label: 'Start fishing  →' }, hoverPlay);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#c9d6e2';
  ctx.fillText('Click the water to cast  •  Click when the bobber dips to hook  •  Hold mouse / SPACE to reel', VIEW_W / 2, 460);
  ctx.fillText('Keep the line in the green — too tight and it snaps, too slack and the fish escapes.', VIEW_W / 2, 486);
  ctx.textAlign = 'left';
}

export function drawCaughtCard(ctx, c, hoverNext) {
  ctx.fillStyle = 'rgba(8,16,28,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = VIEW_W / 2 - 240, y = 170, w = 480, h = 300;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(c.junk ? 'Hauled in…' : 'Caught!', VIEW_W / 2, y + 44);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(c.name, VIEW_W / 2, y + 92);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#e8e8e8';
  ctx.fillText(`${c.weightKg} kg`, VIEW_W / 2, y + 128);
  if (c.junk) {
    ctx.fillText('Not a fish. The pier gives what it gives.', VIEW_W / 2, y + 158);
    ctx.fillStyle = '#9fb3c8';
    ctx.fillText('Worth: $0 — Marlow laughs anyway.', VIEW_W / 2, y + 186);
  } else {
    ctx.fillText(`Worth $${c.value} at the tackle shop.`, VIEW_W / 2, y + 158);
    if (c.legendary) {
      ctx.fillStyle = '#c9a7ff';
      ctx.fillText('★ The one the old stories are about. ★', VIEW_W / 2, y + 186);
    } else if (c.value >= 20) {
      ctx.fillStyle = '#ffd166';
      ctx.fillText('A fine fish — the day is looking up.', VIEW_W / 2, y + 186);
    }
  }
  drawButton(ctx, { x: VIEW_W / 2 - 110, y: y + 214, w: 220, h: 48, label: 'Keep it  →' }, hoverNext);
  ctx.textAlign = 'left';
}

export function drawShop(ctx, g, hoverIdx) {
  // Tackle shop, open between casts: spend the day's coins, then cast again.
  const x = 300, y = 120, w = 680, h = 430;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Tackle Shop — Gull Pier', VIEW_W / 2, y + 42);
  ctx.fillStyle = '#e8e8e8';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`Your coins: ${g.coins}      Day's worth so far: $${g.dayTotal}`, VIEW_W / 2, y + 72);
  ctx.textAlign = 'left';
  g.shopRows.forEach((row, i) => {
    const ry = y + 100 + i * 62;
    ctx.fillStyle = row.owned >= row.max ? '#5a6b7a' : '#fff';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`${row.name}  ${row.owned > 0 ? `(owned ${row.owned})` : ''}`, x + 24, ry);
    ctx.fillStyle = '#c9d6e2';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(row.desc, x + 24, ry + 22);
    const can = row.owned < row.max && g.coins >= row.price;
    const b = { x: x + w - 150, y: ry - 16, w: 126, h: 40, label: row.owned >= row.max ? 'Owned' : `$${row.price}` };
    ctx.fillStyle = !can ? '#3a4a5a' : hoverIdx === i ? '#ffb347' : '#2c6e9b';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    ctx.fillStyle = !can ? '#8fa3b5' : hoverIdx === i ? '#1d1d1d' : '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    ctx.textAlign = 'left';
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fb3c8';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Gear stays with you for the rest of the day.', VIEW_W / 2, y + h - 66);
  drawButton(ctx, { x: VIEW_W / 2 - 130, y: y + h - 52, w: 260, h: 44, label: g.baitLeft > 0 ? `Cast again (${g.baitLeft} bait left)` : 'End the day' }, hoverIdx === 99);
  ctx.textAlign = 'left';
}

export function drawDayEnd(ctx, g, hoverAgain) {
  ctx.fillStyle = 'rgba(8,16,28,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = VIEW_W / 2 - 300, y = 110, w = 600, h = 470;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('The Day Is Done', VIEW_W / 2, y + 48);
  ctx.fillStyle = '#fff';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`Marlow's day was worth $${g.dayTotal}.`, VIEW_W / 2, y + 92);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#e8e8e8';
  const real = g.log.filter((c) => !c.junk);
  ctx.fillText(`${real.length} fish kept  •  ${g.log.length - real.length} boots and bad luck`, VIEW_W / 2, y + 122);
  if (g.log.length > 0) {
    const best = [...g.log].sort((a, b) => b.value - a.value)[0];
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`Best catch: ${best.name} — ${best.weightKg} kg, $${best.value}`, VIEW_W / 2, y + 150);
  }
  ctx.fillStyle = '#c9d6e2';
  ctx.font = 'italic 16px Georgia, serif';
  const memory = g.log.some((c) => c.legendary)
    ? '“The Leviathan. Sixty years on this pier, and tonight it finally came.”'
    : g.dayTotal >= 60
      ? '“Not a bad last day. The pier can go — the stories stay.”'
      : '“The water keeps its secrets. Tomorrow, another pier.”';
  ctx.fillText(memory, VIEW_W / 2, y + 186);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#e8e8e8';
  ctx.fillText('— Catch log —', VIEW_W / 2, y + 224);
  g.log.slice(0, 6).forEach((c, i) => {
    ctx.fillText(`${c.name} — ${c.weightKg} kg — $${c.value}`, VIEW_W / 2, y + 252 + i * 22);
  });
  drawButton(ctx, { x: VIEW_W / 2 - 130, y: y + h - 64, w: 260, h: 48, label: 'Fish another day  ↻' }, hoverAgain);
  ctx.textAlign = 'left';
}

export function drawBiteBanner(ctx) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5a4e';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('BITE!  Click now!', VIEW_W / 2, 150);
  ctx.textAlign = 'left';
}

export function drawLostCard(ctx, reason, hoverNext) {
  ctx.fillStyle = 'rgba(8,16,28,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = VIEW_W / 2 - 240, y = 200, w = 480, h = 220;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff8a7a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('It got away…', VIEW_W / 2, y + 48);
  ctx.fillStyle = '#e8e8e8';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(reason, VIEW_W / 2, y + 92);
  ctx.fillText('The water keeps its fish. Bait is not refunded.', VIEW_W / 2, y + 120);
  drawButton(ctx, { x: VIEW_W / 2 - 110, y: y + 148, w: 220, h: 44, label: 'Back to the pier' }, hoverNext);
  ctx.textAlign = 'left';
}
