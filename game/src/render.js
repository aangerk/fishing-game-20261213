// Drawing the cove: sky and light by time of day, layered water you can see
// into, the pier and angler, a rod that bends with tension, and the fight HUD.
import { W, H, SCENE_W, SPOTS, SPECIES, phaseAt, clockText, RARITY_NAMES, RARITY_COLORS } from './config.js';
import { WATER_Y, ROD_TIP } from './world.js';
import { drawFish } from './fish.js';
import { drawPanel, drawTitle, drawCaughtCard, drawDayEnd, roundRect, text } from './panel.js';

export function draw(ctx, s) {
  s.clickZones = [];
  const phase = phaseAt(s.minutes);
  drawSky(ctx, s, phase);
  drawWater(ctx, s, phase);
  drawPierAndAngler(ctx, s);
  drawLineAndFish(ctx, s);
  drawParticles(ctx, s);
  if (s.mode !== 'title') { drawHud(ctx, s, phase); drawSpotTabs(ctx, s); }
  drawFightHud(ctx, s);
  drawPanel(ctx, s);
  if (s.mode === 'title') drawTitle(ctx, s);
  if (s.mode === 'caught') drawCaughtCard(ctx, s);
  if (s.mode === 'dayend') drawDayEnd(ctx, s);
  if (s.help) drawHelp(ctx);
  if (s.paused && s.mode !== 'title') overlayLabel(ctx, 'PAUSED — P to resume');
  if (s.bannerT > 0 && s.mode !== 'caught') {
    const a = Math.min(1, s.bannerT / 0.5);
    ctx.save(); ctx.globalAlpha = a;
    text(ctx, s.banner, SCENE_W / 2, 186, s.banner.length > 14 ? 36 : 52, '#fff', 'center', 'Georgia, serif', 800);
    ctx.restore();
  }
  if (s.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${s.flash * 0.55})`; ctx.fillRect(0, 0, SCENE_W, H); }
}

function drawSky(ctx, s, phase) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, phase.sky[0]); g.addColorStop(0.62, phase.sky[1]); g.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, SCENE_W, WATER_Y);
  // Sun travels the cove; dawn and dusk sit low and huge.
  const sunX = 130 + phase.sun * 660, sunY = WATER_Y - 46 - Math.sin(phase.sun * Math.PI) * 238;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255,236,180,0.95)'); glow.addColorStop(0.25, 'rgba(255,205,120,0.5)'); glow.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sunX, sunY, 150, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, 7); ctx.fill();
  // Clouds drift; birds stitch the sky.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 197 + s.time * (4 + i)) % (SCENE_W + 240)) - 120, cy = 52 + (i % 3) * 44;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 23], [-34, 8, 21], [8, -12, 22]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, 7); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(30,48,70,0.7)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = 240 + i * 130 + Math.sin(s.time * 0.4 + i) * 18, by = 92 + (i % 3) * 30 + Math.sin(s.time * 1.7 + i * 2) * 5;
    const flap = Math.sin(s.time * 6 + i * 1.7) * 5;
    ctx.beginPath(); ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 11, by + flap); ctx.stroke();
  }
  // Far headland + lighthouse, the cove's signature.
  ctx.fillStyle = 'rgba(58,84,104,0.85)';
  ctx.beginPath(); ctx.moveTo(648, WATER_Y); ctx.quadraticCurveTo(760, WATER_Y - 92, 850, WATER_Y - 66);
  ctx.quadraticCurveTo(900, WATER_Y - 52, SCENE_W, WATER_Y - 34); ctx.lineTo(SCENE_W, WATER_Y); ctx.fill();
  ctx.fillStyle = '#f2ead8'; ctx.fillRect(836, WATER_Y - 138, 20, 74);
  ctx.fillStyle = '#c84a3c'; ctx.fillRect(836, WATER_Y - 122, 20, 13); ctx.fillRect(836, WATER_Y - 96, 20, 13);
  ctx.fillStyle = '#33414f'; ctx.beginPath(); ctx.moveTo(832, WATER_Y - 138); ctx.lineTo(846, WATER_Y - 156); ctx.lineTo(860, WATER_Y - 138); ctx.fill();
  ctx.fillStyle = '#ffe9a0'; ctx.fillRect(841, WATER_Y - 136, 10, 10);
  if (phase.id === 'dusk' || phase.id === 'dawn') {
    const beam = ctx.createLinearGradient(846, WATER_Y - 131, 560, WATER_Y - 60);
    beam.addColorStop(0, 'rgba(255,233,160,0.4)'); beam.addColorStop(1, 'rgba(255,233,160,0)');
    ctx.fillStyle = beam; ctx.beginPath();
    ctx.moveTo(846, WATER_Y - 131); ctx.lineTo(548, WATER_Y - 96); ctx.lineTo(566, WATER_Y - 26); ctx.fill();
  }
  // Near cliff behind the pier.
  ctx.fillStyle = '#5d6e5a';
  ctx.beginPath(); ctx.moveTo(0, WATER_Y); ctx.lineTo(0, 208); ctx.quadraticCurveTo(70, 252, 128, 330);
  ctx.quadraticCurveTo(168, 380, 196, WATER_Y); ctx.fill();
  ctx.fillStyle = '#49604a';
  for (let i = 0; i < 7; i++) { // pines
    const px = 18 + i * 22, py = 226 + i * 17;
    ctx.beginPath(); ctx.moveTo(px, py - 34); ctx.lineTo(px - 13, py + 8); ctx.lineTo(px + 13, py + 8); ctx.fill();
    ctx.fillRect(px - 2, py + 8, 4, 10);
  }
}

function drawWater(ctx, s, phase) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, phase.water[0]); g.addColorStop(1, phase.water[1]);
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, SCENE_W, H - WATER_Y);
  // Light rays slanting in.
  ctx.save(); ctx.beginPath(); ctx.rect(0, WATER_Y, SCENE_W, H - WATER_Y); ctx.clip();
  ctx.fillStyle = `rgba(255,244,200,${0.1 * phase.light})`;
  for (let i = 0; i < 6; i++) {
    const rx = 220 + i * 128 + Math.sin(s.time * 0.3 + i) * 14;
    ctx.beginPath(); ctx.moveTo(rx, WATER_Y); ctx.lineTo(rx + 42, WATER_Y); ctx.lineTo(rx - 30, H); ctx.lineTo(rx - 96, H); ctx.fill();
  }
  // Sandy floor, rocks, kelp — the spot you chose looks like itself.
  const spot = SPOTS[s.spot];
  ctx.fillStyle = 'rgba(216,196,150,0.85)';
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H - 34);
  for (let x = 0; x <= SCENE_W; x += 90) ctx.quadraticCurveTo(x + 45, H - 52 - Math.sin(x * 0.02) * 10, x + 90, H - 36);
  ctx.lineTo(SCENE_W, H); ctx.fill();
  ctx.fillStyle = '#5a6a72';
  for (let i = 0; i < spot.rocks + 3; i++) {
    const rx = 300 + i * 150 + (i % 2) * 40, ry = H - 44;
    ctx.beginPath(); ctx.ellipse(rx, ry, 52 - i * 4, 26, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(rx - 14, ry - 16, 26, 9, -0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a6a72';
  }
  for (let i = 0; i < spot.kelp; i++) {
    const kx = 330 + i * 66 + (i % 3) * 18;
    ctx.strokeStyle = i % 2 ? '#2e8a5e' : '#37a86e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(kx, H - 30);
    for (let seg = 1; seg <= 4; seg++) ctx.lineTo(kx + Math.sin(s.time * 1.1 + i + seg) * 13, H - 30 - seg * 42);
    ctx.stroke();
    ctx.fillStyle = '#45bc7e';
    for (let seg = 1; seg <= 3; seg++) {
      const ly = H - 30 - seg * 52, lx = kx + Math.sin(s.time * 1.1 + i + seg) * 13;
      ctx.beginPath(); ctx.ellipse(lx + 12, ly, 15, 6, -0.6, 0, 7); ctx.fill();
    }
  }
  // Ambient fish: silhouettes with true species shapes.
  for (const sh of s.shadows) {
    drawFish(ctx, sh.x, sh.y + Math.sin(s.time + sh.phase) * 6, sh.len, SPECIES[sh.speciesIdx], sh.dir, sh.phase, true);
  }
  // Bubbles.
  ctx.strokeStyle = 'rgba(220,245,255,0.6)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 16; i++) {
    const bx = 280 + ((i * 83) % 600), by = H - 40 - ((s.time * (16 + i * 3) + i * 47) % 240);
    ctx.beginPath(); ctx.arc(bx + Math.sin(s.time * 2 + i) * 4, by, 2 + (i % 3), 0, 7); ctx.stroke();
  }
  ctx.restore();
  // Surface: bright line, wavelets, sun glitter.
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(0, WATER_Y - 2, SCENE_W, 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const wx = ((i * 97 + s.time * 26) % (SCENE_W + 80)) - 40, wy = WATER_Y + 8 + (i % 4) * 9;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 16, wy - 4, wx + 34, wy); ctx.stroke();
  }
  for (const r of s.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.alpha)})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, WATER_Y + 3, r.r, r.r * 0.22, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r.x, WATER_Y + 3, r.r * 0.62, r.r * 0.14, 0, 0, 7); ctx.stroke();
  }
  // Cast zones while idle/charging: near, mid, far water.
  if (['idle', 'charging'].includes(s.mode)) {
    const zones = [['NEAR', 408], ['MID', 580], ['FAR', 782]];
    for (const [label, zx] of zones) {
      const active = (label === 'NEAR' && s.charge < 0.36) || (label === 'MID' && s.charge >= 0.36 && s.charge < 0.72) || (label === 'FAR' && s.charge >= 0.72);
      ctx.strokeStyle = active && s.mode === 'charging' ? 'rgba(255,214,110,0.95)' : 'rgba(255,255,255,0.4)';
      ctx.lineWidth = active && s.mode === 'charging' ? 3.4 : 2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath(); ctx.ellipse(zx, WATER_Y + 5, 82, 15, 0, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, label, zx, WATER_Y + 34, 13, 'rgba(255,255,255,0.85)', 'center', 'sans-serif', 700);
    }
  }
}

function rodTipNow(s) {
  const bend = s.mode === 'reeling' ? Math.min(1, s.fish.tension / 110) : s.mode === 'charging' ? s.charge * 0.4 : 0.08;
  return { x: ROD_TIP.x + s.rodLean * 46 + bend * 30, y: ROD_TIP.y + bend * 54, bend };
}

function drawPierAndAngler(ctx, s) {
  // Pier deck + posts + crates + lantern.
  ctx.fillStyle = '#8a6844';
  for (let i = 0; i < 8; i++) { ctx.fillRect(6 + i * 27, 398, 24, 12); }
  ctx.fillStyle = '#6e5234'; ctx.fillRect(0, 410, 224, 8);
  for (const px of [26, 104, 196]) { ctx.fillStyle = '#5d452c'; ctx.fillRect(px, 410, 13, 128); }
  ctx.fillStyle = '#a87e52'; ctx.fillRect(28, 362, 42, 36); ctx.strokeStyle = '#7c5a38'; ctx.lineWidth = 2; ctx.strokeRect(28, 362, 42, 36);
  ctx.beginPath(); ctx.moveTo(28, 362); ctx.lineTo(70, 398); ctx.moveTo(70, 362); ctx.lineTo(28, 398); ctx.stroke();
  ctx.fillStyle = '#c84a3c'; ctx.fillRect(76, 378, 30, 20); // tackle box
  ctx.fillStyle = '#8e3328'; ctx.fillRect(76, 378, 30, 6);
  // Bucket with today's catch peeking out.
  ctx.fillStyle = '#7c8a94'; ctx.beginPath(); ctx.moveTo(196, 398); ctx.lineTo(202, 368); ctx.lineTo(232, 368); ctx.lineTo(238, 398); ctx.fill();
  if (s.caught > 0) drawFish(ctx, 217, 362, 44, SPECIES[s.caught % SPECIES.length], 1, s.time * 3);
  // Lantern post — lit at dawn/dusk.
  ctx.fillStyle = '#4c3a26'; ctx.fillRect(216, 300, 7, 100);
  const phase = phaseAt(s.minutes);
  if (phase.id === 'dawn' || phase.id === 'dusk') {
    const glow = ctx.createRadialGradient(219, 292, 2, 219, 292, 64);
    glow.addColorStop(0, 'rgba(255,214,130,0.85)'); glow.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(219, 292, 64, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ffe2a0'; roundRect(ctx, 209, 282, 20, 22, 4); ctx.fill();
  ctx.strokeStyle = '#4c3a26'; ctx.lineWidth = 2.4; roundRect(ctx, 209, 282, 20, 22, 4); ctx.stroke();

  // The angler: hat, teal jacket, boots; leans into the fight.
  const lean = s.mode === 'reeling' ? Math.min(1, s.fish.tension / 120) * 0.16 : s.mode === 'charging' ? -s.charge * 0.1 : Math.sin(s.time * 1.4) * 0.015;
  ctx.save(); ctx.translate(150, 398); ctx.rotate(lean);
  ctx.fillStyle = '#3c4a5c'; ctx.fillRect(-13, -52, 11, 48); ctx.fillRect(4, -52, 11, 48); // legs
  ctx.fillStyle = '#2c2c34'; ctx.fillRect(-16, -7, 17, 7); ctx.fillRect(2, -7, 17, 7);   // boots
  ctx.fillStyle = '#1e7a7e'; roundRect(ctx, -19, -104, 40, 58, 11); ctx.fill();          // jacket
  ctx.fillStyle = '#e8b23c'; ctx.fillRect(-19, -62, 40, 7);                              // belt stripe
  ctx.fillStyle = '#f0c096'; ctx.beginPath(); ctx.arc(2, -120, 16, 0, 7); ctx.fill();    // face
  ctx.fillStyle = '#2c2c34'; ctx.beginPath(); ctx.arc(9, -122, 2.4, 0, 7); ctx.fill();    // eye
  ctx.strokeStyle = '#b87a52'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(8, -112, 6, 0.2, 1.7); ctx.stroke();
  ctx.fillStyle = '#d9a84e'; ctx.beginPath(); ctx.ellipse(1, -132, 27, 7, 0, 0, 7); ctx.fill(); // hat brim
  ctx.beginPath(); ctx.ellipse(1, -138, 16, 11, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c84a3c'; ctx.fillRect(-15, -136, 32, 5);
  // Arms to the rod handle.
  ctx.strokeStyle = '#1e7a7e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -92); ctx.lineTo(44, -76); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -84); ctx.lineTo(34, -66); ctx.stroke();
  ctx.fillStyle = '#f0c096'; ctx.beginPath(); ctx.arc(45, -76, 6, 0, 7); ctx.fill();
  ctx.restore();

  // Rod: a curve that bends harder as tension climbs.
  const tip = rodTipNow(s);
  const handle = { x: 196, y: 320 };
  ctx.strokeStyle = '#5d4030'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(182, 330); ctx.lineTo(handle.x, handle.y); ctx.stroke();
  ctx.strokeStyle = s.gear.rod === 2 ? '#33414f' : s.gear.rod === 1 ? '#8a5a34' : '#b89a5e';
  ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(handle.x, handle.y);
  ctx.quadraticCurveTo((handle.x + tip.x) / 2 + 16, (handle.y + tip.y) / 2 - 26 + tip.bend * 30, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#c8ccd2'; ctx.beginPath(); ctx.arc(202, 326, 8, 0, 7); ctx.fill(); // reel
  ctx.strokeStyle = '#7c848e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(202, 326, 8, 0, 7); ctx.stroke();
  if (s.reeling && s.mode === 'reeling') { // spinning handle
    const a = s.time * 22;
    ctx.strokeStyle = '#33414f'; ctx.beginPath(); ctx.moveTo(202, 326); ctx.lineTo(202 + Math.cos(a) * 13, 326 + Math.sin(a) * 13); ctx.stroke();
  }
}

function drawLineAndFish(ctx, s) {
  const tip = rodTipNow(s);
  const lineTo = (x, y, sag, color = 'rgba(245,250,255,0.92)', width = 2) => {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + x) / 2, (tip.y + y) / 2 + sag, x, y);
    ctx.stroke();
  };
  if (s.mode === 'flying' && s.lure) {
    lineTo(s.lure.x, s.lure.y, 26);
    ctx.fillStyle = '#e8b23c'; ctx.beginPath(); ctx.arc(s.lure.x, s.lure.y, 5, 0, 7); ctx.fill();
  }
  if (['waiting', 'bite'].includes(s.mode) && s.lure) {
    const dip = s.mode === 'bite' ? 17 + Math.sin(s.time * 26) * 3 : (s.wait?.nibbleDip ?? 0) * 7 + Math.sin(s.time * 2.4) * 2;
    lineTo(s.lure.x, WATER_Y + dip - 8, 34);
    // Bobber: red top, white belly, antenna.
    const by = WATER_Y + dip;
    ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.arc(s.lure.x, by, 9, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#e03c30'; ctx.beginPath(); ctx.arc(s.lure.x, by, 9, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#33414f'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(s.lure.x, by - 8); ctx.lineTo(s.lure.x, by - 21); ctx.stroke();
    ctx.fillStyle = '#ffb02c'; ctx.beginPath(); ctx.arc(s.lure.x, by - 23, 3.6, 0, 7); ctx.fill();
    if (s.mode === 'waiting' && (s.wait?.nibbleDip ?? 0) > 0.4) text(ctx, '…', s.lure.x, by - 38, 26, '#fff', 'center', 'sans-serif', 800);
    if (s.mode === 'bite') {
      text(ctx, '!', s.lure.x, by - 52, 52, '#ffd23c', 'center', 'Georgia, serif', 900);
      text(ctx, 'STRIKE!  SPACE / CLICK', s.lure.x, by - 96, 19, '#fff', 'center', 'sans-serif', 800);
    }
    // Bait + leader under the surface, fish gathering.
    ctx.strokeStyle = 'rgba(245,250,255,0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(s.lure.x, by + 6); ctx.lineTo(s.lure.x + Math.sin(s.time * 1.8) * 5, by + 44); ctx.stroke();
    ctx.fillStyle = s.bait === 'glow' ? '#9fe8ff' : '#e8b23c';
    ctx.beginPath(); ctx.arc(s.lure.x + Math.sin(s.time * 1.8) * 5, by + 47, 4.4, 0, 7); ctx.fill();
  }
  if (s.mode === 'reeling' && s.fish) {
    const f = s.fish;
    const taut = Math.min(1, f.tension / 100);
    lineTo(f.x - f.dir * 18, f.y - 6, 44 * (1 - taut) + 2, taut > 0.78 ? '#ff9a7a' : 'rgba(245,250,255,0.95)', 2 + taut * 1.2);
    const len = 64 + f.kg * 9 + f.species.rarity * 9;
    ctx.save();
    ctx.translate(f.x, f.y); ctx.rotate(f.dir * (f.state === 'surge' ? -0.14 : 0.1) + Math.sin(f.wiggle) * 0.07); ctx.translate(-f.x, -f.y);
    drawFish(ctx, f.x, f.y, len, f.species, -f.dir, f.wiggle);
    ctx.restore();
    if (f.y < WATER_Y + 6) { /* leaping clear of the surface */ }
    // Direction arrow: follow it with the rod.
    const ax = f.x, ay = Math.max(120, f.y - 86);
    ctx.fillStyle = f.state === 'surge' ? '#ff7a5c' : '#7ae8a8';
    ctx.beginPath();
    ctx.moveTo(ax + f.dir * 22, ay); ctx.lineTo(ax - f.dir * 8, ay - 11); ctx.lineTo(ax - f.dir * 8, ay + 11);
    ctx.fill();
    text(ctx, f.state === 'surge' ? 'SURGE — EASE OFF!' : 'TIRED — REEL!', ax, ay - 24, 17, f.state === 'surge' ? '#ffb09a' : '#b8f4cc', 'center', 'sans-serif', 800);
  }
  if (s.mode === 'charging') {
    // Power meter with the three zones painted in.
    const x = 118, y = 452, w = 300, h = 20;
    ctx.fillStyle = 'rgba(10,26,40,0.72)'; roundRect(ctx, x - 10, y - 34, w + 20, 66, 12); ctx.fill();
    text(ctx, 'CAST POWER — release to throw', x + w / 2, y - 14, 14, '#ffe2a0', 'center', 'sans-serif', 800);
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#5ac48a'); grad.addColorStop(0.5, '#ffd23c'); grad.addColorStop(1, '#ff7a5c');
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; roundRect(ctx, x, y, w, h, 9); ctx.fill();
    ctx.fillStyle = grad; roundRect(ctx, x, y, Math.max(10, w * s.charge), h, 9); ctx.fill();
    ctx.fillStyle = 'rgba(10,26,40,0.8)';
    ctx.fillRect(x + w * 0.36 - 1, y, 2, h); ctx.fillRect(x + w * 0.72 - 1, y, 2, h);
    text(ctx, 'NEAR', x + w * 0.18, y + h + 16, 11, '#cfe8d8', 'center', 'sans-serif', 700);
    text(ctx, 'MID', x + w * 0.54, y + h + 16, 11, '#cfe8d8', 'center', 'sans-serif', 700);
    text(ctx, 'FAR', x + w * 0.86, y + h + 16, 11, '#cfe8d8', 'center', 'sans-serif', 700);
  }
}

function drawParticles(ctx, s) {
  ctx.fillStyle = 'rgba(235,250,255,0.92)';
  for (const p of s.particles) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
}

function chip(ctx, x, y, label, value, color = '#ffe2a0') {
  ctx.font = '800 17px sans-serif';
  const w = Math.max(86, ctx.measureText(`${label} ${value}`).width + 30);
  ctx.fillStyle = 'rgba(10,26,40,0.66)'; roundRect(ctx, x, y, w, 36, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.4; roundRect(ctx, x, y, w, 36, 18); ctx.stroke();
  text(ctx, label, x + 15, y + 24, 13, '#bcd6e4', 'left', 'sans-serif', 700);
  text(ctx, value, x + w - 14, y + 25, 18, color, 'right', 'sans-serif', 800);
  return w;
}

function drawHud(ctx, s, phase) {
  let x = 16;
  x += chip(ctx, x, 14, '🕐', `${clockText(s.minutes)} ${phase.name}`) + 10;
  x += chip(ctx, x, 14, '🐟 CAUGHT', String(s.caught), '#9fe8b8') + 10;
  x += chip(ctx, x, 14, '🪙', `${s.coins} coins`) + 10;
  chip(ctx, x, 14, '★ SCORE', String(s.score), '#ffd23c');
  // Day progress ribbon.
  const t = (s.minutes - 360) / (1110 - 360);
  ctx.fillStyle = 'rgba(10,26,40,0.55)'; roundRect(ctx, 16, 58, 300, 10, 5); ctx.fill();
  const grad = ctx.createLinearGradient(16, 0, 316, 0);
  grad.addColorStop(0, '#e8906f'); grad.addColorStop(0.5, '#ffd23c'); grad.addColorStop(1, '#c45a6e');
  ctx.fillStyle = grad; roundRect(ctx, 16, 58, Math.max(10, 300 * t), 10, 5); ctx.fill();
  text(ctx, '06:00', 16, 84, 11, 'rgba(255,255,255,0.85)', 'left', 'sans-serif', 700);
  text(ctx, '18:30 last light', 316, 84, 11, 'rgba(255,255,255,0.85)', 'right', 'sans-serif', 700);
  if (s.messageT > 0 && s.message) {
    ctx.font = '600 16px sans-serif';
    const w = Math.min(SCENE_W - 48, ctx.measureText(s.message).width + 36);
    ctx.fillStyle = 'rgba(10,26,40,0.78)'; roundRect(ctx, (SCENE_W - w) / 2, H - 52, w, 38, 12); ctx.fill();
    text(ctx, s.message, SCENE_W / 2, H - 27, 16, '#f2f8fc', 'center', 'sans-serif', 600);
  }
}

function drawSpotTabs(ctx, s) {
  let x = 16; const y = 96;
  SPOTS.forEach((spot, i) => {
    const w = 152;
    const active = i === s.spot;
    ctx.fillStyle = active ? 'rgba(255,210,92,0.95)' : 'rgba(10,26,40,0.62)';
    roundRect(ctx, x, y, w, 34, 10); ctx.fill();
    text(ctx, `${spot.key}  ${spot.name}`, x + w / 2, y + 22, 14, active ? '#4a3410' : '#e8f2f8', 'center', 'sans-serif', 800);
    s.clickZones.push({ x, y, w, h: 34, action: () => s.spotRequest?.(i) });
    x += w + 8;
  });
}

function drawFightHud(ctx, s) {
  if (s.mode !== 'reeling' || !s.fish) return;
  const f = s.fish;
  const x = 228, y = H - 118, w = 560;
  ctx.fillStyle = 'rgba(10,26,40,0.8)'; roundRect(ctx, x - 16, y - 40, w + 32, 96, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.4; roundRect(ctx, x - 16, y - 40, w + 32, 96, 14); ctx.stroke();
  const cap = 100 + s.gear.line * 22;
  const frac = Math.min(1, f.tension / cap);
  text(ctx, 'LINE TENSION', x, y - 16, 13, '#bcd6e4', 'left', 'sans-serif', 800);
  text(ctx, f.tension > cap * 0.8 ? '⚠ ABOUT TO SNAP — RELEASE!' : f.state === 'surge' ? 'surging…' : 'tiring — reel now', x + w, y - 16, 14, f.tension > cap * 0.8 ? '#ff9a7a' : '#ffe2a0', 'right', 'sans-serif', 800);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#5ac48a'); grad.addColorStop(0.62, '#ffd23c'); grad.addColorStop(0.85, '#ff8a5c'); grad.addColorStop(1, '#e03c30');
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x, y - 8, w, 18, 9); ctx.fill();
  ctx.fillStyle = grad; roundRect(ctx, x, y - 8, Math.max(12, w * frac), 18, 9); ctx.fill();
  // Safe-tension band marker.
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  ctx.strokeRect(x + w * 0.14, y - 11, w * 0.56, 24);
  text(ctx, 'DISTANCE TO PIER', x, y + 32, 13, '#bcd6e4', 'left', 'sans-serif', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x, y + 38, w, 13, 7); ctx.fill();
  ctx.fillStyle = '#4ac4e8'; roundRect(ctx, x, y + 38, Math.max(10, w * (1 - Math.min(1, f.dist))), 13, 7); ctx.fill();
  text(ctx, '🎣', x + w * (1 - Math.min(1, f.dist)), y + 52, 16, '#fff', 'center', 'sans-serif', 800);
  const rarity = '★'.repeat(f.species.rarity);
  text(ctx, `${rarity} ${RARITY_NAMES[f.species.rarity]} on the line`, x + w / 2, y + 32, 14, RARITY_COLORS[f.species.rarity], 'center', 'sans-serif', 800);
}

function overlayLabel(ctx, label) {
  ctx.fillStyle = 'rgba(8,20,34,0.55)'; ctx.fillRect(0, 0, SCENE_W, H);
  text(ctx, label, SCENE_W / 2, H / 2, 40, '#fff', 'center', 'Georgia, serif', 800);
}
function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(8,20,34,0.82)'; ctx.fillRect(0, 0, SCENE_W, H);
  const lines = [
    ['HOW TO FISH EMBER COVE', 30, '#ffd23c'],
    ['1 · Pick a spot (1/2/3) and bait (Q/W/E/R). Spots, time of day', 18, '#fff'],
    ['    and bait decide what can bite — dawn and dusk are magic.', 18, '#fff'],
    ['2 · HOLD Space / mouse to charge, release to cast. Far water', 18, '#fff'],
    ['    holds heavy fish; a better rod reaches it.', 18, '#fff'],
    ['3 · Nibbles dip the bobber a little. The real BITE plunges it', 18, '#fff'],
    ['    with a splash and a ! — strike at once, never before.', 18, '#fff'],
    ['4 · Fight: HOLD to reel only while it tires. EASE OFF during', 18, '#fff'],
    ['    a surge or the line snaps. Follow it with A/D or mouse.', 18, '#fff'],
    ['    Too much slack and it shakes free.', 18, '#fff'],
    ['5 · Every catch pays coins. Spend them in the shop on bait,', 18, '#fff'],
    ['    rod, line and reel before last light at 18:30.', 18, '#fff'],
    ['P pause · M mute · H help · Enter start', 16, '#bcd6e4'],
  ];
  lines.forEach(([t, size, color], i) => text(ctx, t, 120, 150 + i * 38, size, color, 'left', size > 24 ? 'Georgia, serif' : 'sans-serif', size > 24 ? 800 : 600));
}
