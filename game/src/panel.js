// The ledger panel: day log, goals and shop — what the day was worth,
// kept beside the water instead of on top of it. Plus title/catch/day-end cards.
import { W, H, SCENE_W, SPECIES, BAITS, GEAR, GOALS, RARITY_NAMES, RARITY_COLORS, clockText } from './config.js';
import { drawFish } from './fish.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function text(ctx, str, x, y, size, color, align = 'left', family = 'sans-serif', weight = 600) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(6,18,30,0.45)';
  if (size >= 26) ctx.fillText(str, x + 2, y + 2);
  ctx.fillStyle = color; ctx.fillText(str, x, y);
  ctx.textAlign = 'left';
}

export function drawPanel(ctx, s) {
  const x = SCENE_W, w = W - SCENE_W;
  const wood = ctx.createLinearGradient(x, 0, W, 0);
  wood.addColorStop(0, '#6e5234'); wood.addColorStop(0.06, '#7c5f3c'); wood.addColorStop(1, '#5d452c');
  ctx.fillStyle = wood; ctx.fillRect(x, 0, w, H);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + i * (w / 5), 0); ctx.lineTo(x + i * (w / 5), H); ctx.stroke(); }
  const px = x + 18, pw = w - 36;
  text(ctx, '📖 TIDELEDGER', px, 38, 24, '#ffe2a0', 'left', 'Georgia, serif', 800);
  text(ctx, 'Ember Cove · one day', px, 60, 13, '#d8c4a0', 'left', 'sans-serif', 600);
  text(ctx, `🪙 ${s.coins}`, W - 18, 38, 21, '#ffd23c', 'right', 'sans-serif', 800);

  // --- Day log -------------------------------------------------------------
  let y = 82;
  section(ctx, px, y, pw, `DAY LOG — ${s.caught} caught · ${s.earned} coins earned`);
  y += 14;
  const entries = Object.entries(s.log)
    .map(([id, e]) => ({ sp: SPECIES.find((q) => q.id === id), ...e }))
    .sort((a, b) => b.sp.rarity - a.sp.rarity || b.totalValue - a.totalValue);
  if (!entries.length) {
    text(ctx, 'No fish yet. The first page is blank…', px + 4, y + 22, 14, '#e8dcc4', 'left', 'Georgia, serif', 600);
    y += 34;
  }
  for (const e of entries.slice(0, 5)) {
    ctx.fillStyle = 'rgba(255,248,230,0.94)'; roundRect(ctx, px, y, pw, 34, 8); ctx.fill();
    drawFish(ctx, px + 36, y + 18, 54, e.sp, 1, 1.2);
    text(ctx, e.sp.name, px + 72, y + 16, 14, '#33414f', 'left', 'sans-serif', 800);
    text(ctx, `${'★'.repeat(e.sp.rarity)} ×${e.count} · best ${e.bestKg.toFixed(1)} kg`, px + 72, y + 30, 11.5, RARITY_COLORS[e.sp.rarity] === '#9ab8a8' ? '#6a8a7a' : '#8a6a2c', 'left', 'sans-serif', 700);
    text(ctx, `${e.totalValue}🪙`, px + pw - 10, y + 23, 14.5, '#a8741a', 'right', 'sans-serif', 800);
    y += 38;
  }
  if (entries.length > 5) { text(ctx, `…and ${entries.length - 5} more species in the ledger`, px + 4, y + 12, 11.5, '#d8c4a0'); y += 18; }
  if (s.best) text(ctx, `🏆 Best: ${s.best.species.name} ${s.best.kg.toFixed(1)} kg · ${s.best.value}🪙`, px + 2, y + 13, 12.5, '#ffe2a0', 'left', 'sans-serif', 700);
  y += 31;

  // --- Goals -----------------------------------------------------------------
  section(ctx, px, y, pw, 'TODAY’S GOALS'); y += 12;
  for (const g of GOALS) {
    const done = s.goalsDone.has(g.id);
    const cur = Math.min(g.target, g.metric(s));
    text(ctx, done ? '✓' : '○', px + 2, y + 15, 14, done ? '#7ae8a8' : '#d8c4a0', 'left', 'sans-serif', 800);
    text(ctx, g.name, px + 24, y + 15, 13, done ? '#b8f4cc' : '#f2e8d4', 'left', 'sans-serif', 700);
    text(ctx, `${cur}/${g.target}`, px + pw - 4, y + 15, 12, '#d8c4a0', 'right', 'sans-serif', 700);
    y += 19;
  }
  y += 15;

  // --- Shop --------------------------------------------------------------------
  section(ctx, px, y, pw, 'SHOP — click to buy / equip'); y += 12;
  for (const bait of BAITS) {
    const owned = s.ownedBaits.has(bait.id), active = s.bait === bait.id;
    shopRow(ctx, s, px, y, pw, `${bait.key} ${bait.name}`, bait.blurb,
      active ? 'EQUIPPED' : owned ? 'equip' : `${bait.cost}🪙`, active, !owned && s.coins < bait.cost,
      () => s.buyRequest?.('bait', bait.id));
    y += 35;
  }
  for (const track of GEAR) {
    const tier = s.gear[track.id];
    const label = tier >= 2 ? `${track.tiers[2]} ★★★` : `${track.tiers[tier]} → ${track.tiers[tier + 1]}`;
    shopRow(ctx, s, px, y, pw, label, track.blurb,
      tier >= 2 ? 'MAX' : `${track.costs[tier + 1]}🪙`, false, tier < 2 && s.coins < track.costs[tier + 1],
      () => s.buyRequest?.('gear', track.id));
    y += 35;
  }
  text(ctx, 'Hold SPACE cast/reel · A/D follow · H help · M mute', px + pw / 2, H - 14, 11.5, '#c8b490', 'center', 'sans-serif', 600);
}

function section(ctx, x, y, w, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; roundRect(ctx, x - 6, y - 17, w + 12, 26, 8); ctx.fill();
  text(ctx, label, x + 2, y + 1, 13.5, '#ffe2a0', 'left', 'sans-serif', 800);
}
function shopRow(ctx, s, x, y, w, title, blurb, price, active, cantAfford, action) {
  ctx.fillStyle = active ? 'rgba(255,226,160,0.97)' : 'rgba(255,248,230,0.9)';
  roundRect(ctx, x, y, w, 32, 8); ctx.fill();
  if (active) { ctx.strokeStyle = '#e8a83c'; ctx.lineWidth = 2.4; roundRect(ctx, x, y, w, 32, 8); ctx.stroke(); }
  text(ctx, title, x + 10, y + 15, 13, '#33414f', 'left', 'sans-serif', 800);
  text(ctx, blurb, x + 10, y + 28, 10.5, '#7a6a52', 'left', 'sans-serif', 600);
  text(ctx, price, x + w - 10, y + 21, 13, cantAfford ? '#c04a3c' : '#a8741a', 'right', 'sans-serif', 800);
  s.clickZones.push({ x, y, w, h: 32, action });
}

export function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(8,24,42,0.42)'; ctx.fillRect(0, 0, SCENE_W, H);
  const cx = SCENE_W / 2;
  text(ctx, '🎣', cx, 128, 54, '#fff', 'center');
  text(ctx, 'TIDELEDGER', cx, 196, 76, '#fff8e6', 'center', 'Georgia, serif', 900);
  text(ctx, 'One Day at Ember Cove', cx, 234, 27, '#ffe2a0', 'center', 'Georgia, serif', 700);
  text(ctx, 'Cast at dawn. Read the bobber. Fight what bites. Fill the ledger by last light.', cx, 272, 17, '#e8f2f8', 'center', 'sans-serif', 600);
  // Species teaser row — the cove's cast, drawn by the game itself.
  const teaser = [SPECIES[0], SPECIES[3], SPECIES[4], SPECIES[7], SPECIES[8]];
  teaser.forEach((sp, i) => {
    const fx = cx - 300 + i * 150, fy = 348 + Math.sin(s.time * 1.6 + i * 1.4) * 8;
    ctx.fillStyle = 'rgba(255,248,230,0.92)'; roundRect(ctx, fx - 66, fy - 46, 132, 104, 14); ctx.fill();
    drawFish(ctx, fx, fy - 8, 104, sp, 1, s.time * 4 + i);
    text(ctx, sp.name.replace('Old Ledger ', ''), fx, fy + 36, 12.5, '#33414f', 'center', 'sans-serif', 800);
    text(ctx, '★'.repeat(sp.rarity), fx, fy + 52, 12, '#e8a83c', 'center', 'sans-serif', 800);
  });
  const lines = [
    'HOLD Space / mouse — charge & cast      ·      STRIKE on the plunge, not the nibble',
    'HOLD to reel when it tires — EASE OFF when it surges — follow with A / D',
    '3 spots · dawn-to-dusk ecology · 10 species · bait & gear shop · day goals',
  ];
  lines.forEach((l, i) => text(ctx, l, cx, 472 + i * 30, 16.5, '#f2f8fc', 'center', 'sans-serif', 700));
  const pulse = 0.75 + Math.sin(s.time * 3.4) * 0.25;
  ctx.save(); ctx.globalAlpha = pulse;
  text(ctx, '▶  CLICK or press ENTER to fish', cx, 592, 26, '#ffd23c', 'center', 'Georgia, serif', 800);
  ctx.restore();
  text(ctx, 'An original game — every fish, wave and sound drawn & synthesized in code. No downloads.', cx, 642, 13.5, '#bcd6e4', 'center', 'sans-serif', 600);
  text(ctx, 'H help · M mute · ?seed=N stocks a different cove', cx, 668, 13, '#9ab8c8', 'center', 'sans-serif', 600);
}

export function drawCaughtCard(ctx, s) {
  const f = s.lastCatch; if (!f) return;
  ctx.fillStyle = 'rgba(8,24,42,0.5)'; ctx.fillRect(0, 0, SCENE_W, H);
  const cx = SCENE_W / 2, y = 118, w = 560, h = 452;
  ctx.fillStyle = '#fff8e6'; roundRect(ctx, cx - w / 2, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = RARITY_COLORS[f.species.rarity]; ctx.lineWidth = 5; roundRect(ctx, cx - w / 2, y, w, h, 22); ctx.stroke();
  text(ctx, s.newSpecies ? '✦ NEW SPECIES! ✦' : 'CAUGHT!', cx, y + 52, 30, s.newSpecies ? '#b45ae8' : '#2a7a8e', 'center', 'Georgia, serif', 900);
  // Water tank backdrop for the portrait.
  const tank = ctx.createLinearGradient(0, y + 70, 0, y + 268);
  tank.addColorStop(0, '#3aa8c4'); tank.addColorStop(1, '#155a7c');
  ctx.fillStyle = tank; roundRect(ctx, cx - w / 2 + 26, y + 70, w - 52, 198, 16); ctx.fill();
  ctx.save(); ctx.beginPath(); roundRect(ctx, cx - w / 2 + 26, y + 70, w - 52, 198, 16); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(cx - 240 + i * 66, y + 92); ctx.quadraticCurveTo(cx - 222 + i * 66, y + 84, cx - 204 + i * 66, y + 92); ctx.stroke(); }
  drawFish(ctx, cx, y + 172, 300 + f.sizeFrac * 90, f.species, 1, s.time * 5);
  ctx.restore();
  text(ctx, f.species.name, cx, y + 312, 34, '#22303e', 'center', 'Georgia, serif', 900);
  text(ctx, `${'★'.repeat(f.species.rarity)} ${RARITY_NAMES[f.species.rarity]} · ${f.species.blurb}`, cx, y + 342, 15, '#7a6a52', 'center', 'sans-serif', 600);
  const stats = [`⚖ ${f.kg.toFixed(2)} kg`, `📏 ${f.lengthCm} cm`, `🪙 +${f.value} coins`, `🐟 #${s.caught} today`];
  stats.forEach((st, i) => {
    const sx = cx - w / 2 + 36 + i * 128;
    ctx.fillStyle = '#f2e6cc'; roundRect(ctx, sx, y + 360, 118, 40, 10); ctx.fill();
    text(ctx, st, sx + 59, y + 386, 15.5, '#5d452c', 'center', 'sans-serif', 800);
  });
  text(ctx, `Ledger: ${s.caught} fish · ${s.earned} coins earned · score ${s.score}   —   SPACE / click to cast again`, cx, y + 430, 15, '#2a7a8e', 'center', 'sans-serif', 800);
}

export function drawDayEnd(ctx, s) {
  ctx.fillStyle = 'rgba(24,18,48,0.62)'; ctx.fillRect(0, 0, SCENE_W, H);
  const cx = SCENE_W / 2;
  text(ctx, '🌅 LAST LIGHT', cx, 104, 48, '#ffe2a0', 'center', 'Georgia, serif', 900);
  text(ctx, 'The ledger closes on Ember Cove', cx, 140, 20, '#e8dcc4', 'center', 'Georgia, serif', 600);
  if (s.best) {
    ctx.fillStyle = 'rgba(255,248,230,0.96)'; roundRect(ctx, cx - 300, 168, 600, 196, 20); ctx.fill();
    text(ctx, '🏆 CATCH OF THE DAY', cx, 200, 17, '#a8741a', 'center', 'sans-serif', 800);
    drawFish(ctx, cx, 282, 258, s.best.species, 1, s.time * 4);
    text(ctx, `${s.best.species.name} — ${s.best.kg.toFixed(2)} kg · ${s.best.lengthCm} cm · ${s.best.value} coins`, cx, 348, 19, '#22303e', 'center', 'Georgia, serif', 800);
  }
  const grade = s.score >= 2200 ? 'S' : s.score >= 1600 ? 'A' : s.score >= 1000 ? 'B' : s.score >= 550 ? 'C' : 'D';
  const rows = [
    [`🐟 Fish landed`, `${s.caught}  (${s.casts} casts, ${s.lost} lost)`],
    [`🪙 Coins earned`, `${s.earned}`],
    [`📖 Species met`, `${Object.keys(s.log).length} / ${SPECIES.length}`],
    [`🎯 Goals done`, `${s.goalsDone.size} / ${GOALS.length}`],
    [`★ Final score`, `${s.score}   ·   Grade ${grade}`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = 404 + i * 40;
    ctx.fillStyle = 'rgba(255,248,230,0.92)'; roundRect(ctx, cx - 300, ry - 27, 600, 36, 10); ctx.fill();
    text(ctx, k, cx - 276, ry, 17, '#5d452c', 'left', 'sans-serif', 700);
    text(ctx, v, cx + 276, ry, 17, '#22303e', 'right', 'sans-serif', 800);
  });
  text(ctx, '▶  ENTER / click — fish another day', cx, 652, 22, '#ffd23c', 'center', 'Georgia, serif', 800);
}
