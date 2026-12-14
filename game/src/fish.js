// Ecology + fish portraits: which species bite where, when, on what —
// and how each one looks, drawn in code so a sailfin never reads as a puffer.
import { SPECIES, phaseAt } from './config.js';

// Weight of a species for this spot / time / bait / cast distance.
// Spots and times matter: the wrong cove at noon simply has no ember carp.
export function biteWeight(sp, spotId, minutes, baitId, zone) {
  if (!sp.spots.includes(spotId)) return 0;
  const phase = phaseAt(minutes).id;
  let w = Math.pow(0.42, sp.rarity - 1) * 100;
  w *= sp.phases.includes(phase) ? 2.6 : 0.22;
  w *= sp.baits.includes(baitId) ? 2.4 : 0.35;
  // Far water favours the heavy and the rare; the shallows favour the bold.
  if (zone === 'far') w *= sp.rarity >= 3 ? 2.2 : 0.55;
  if (zone === 'near') w *= sp.rarity <= 2 ? 1.8 : 0.4;
  return w;
}

export function rollFish(rng, spotId, minutes, baitId, zone) {
  const table = SPECIES.map((sp) => ({ sp, w: biteWeight(sp, spotId, minutes, baitId, zone) })).filter((e) => e.w > 0);
  const total = table.reduce((a, e) => a + e.w, 0);
  let roll = rng.next() * total;
  let sp = table[table.length - 1].sp;
  for (const e of table) { roll -= e.w; if (roll <= 0) { sp = e.sp; break; } }
  // Weight skews small; a trophy is a story, not a default.
  const t = Math.pow(rng.next(), 1.6);
  const kg = sp.kg[0] + t * (sp.kg[1] - sp.kg[0]);
  const sizeFrac = (kg - sp.kg[0]) / (sp.kg[1] - sp.kg[0]);
  const value = Math.round(sp.value * (0.55 + sizeFrac * 1.15));
  const lengthCm = Math.round(14 + Math.cbrt(kg) * 26 + rng.range(-2, 2));
  return { species: sp, kg, value, lengthCm, sizeFrac };
}

// Fight profile per behaviour: surge length, rest length, pull strength.
export const BEHAVIOURS = {
  steady:   { surge: [0.7, 1.2], rest: [1.2, 2.0], pull: 0.75, label: 'steady pull' },
  runner:   { surge: [1.4, 2.2], rest: [0.9, 1.5], pull: 1.0,  label: 'long runs' },
  diver:    { surge: [1.0, 1.6], rest: [0.7, 1.2], pull: 1.15, label: 'dives deep' },
  thrasher: { surge: [0.4, 0.8], rest: [0.8, 1.4], pull: 1.25, label: 'violent bursts' },
  dancer:   { surge: [0.6, 1.0], rest: [0.8, 1.3], pull: 0.85, label: 'changes direction' },
};

// Draw one fish centred at (x,y), `len` px nose-to-tail, facing +x when flip=1.
// wiggle is a phase in radians; silhouette is true when drawing a shadow.
export function drawFish(ctx, x, y, len, sp, flip = 1, wiggle = 0, silhouette = false) {
  const body = silhouette ? 'rgba(8,34,52,0.55)' : sp.body;
  const belly = silhouette ? body : sp.belly;
  const fin = silhouette ? body : sp.fin;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.rotate(Math.sin(wiggle) * 0.06);
  const L = len, bend = Math.sin(wiggle) * L * 0.05;

  const tail = (tx, ty, size, forked) => {
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx - size * 0.7, ty - size * (forked ? 0.85 : 0.6), tx - size, ty - size * (forked ? 0.95 : 0.25));
    ctx.quadraticCurveTo(tx - size * 0.55, ty, tx - size, ty + size * (forked ? 0.95 : 0.25));
    ctx.quadraticCurveTo(tx - size * 0.7, ty + size * (forked ? 0.85 : 0.6), tx, ty);
    ctx.fill();
  };
  const eye = (ex, ey, r) => {
    if (silhouette) return;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#14202c'; ctx.beginPath(); ctx.arc(ex + r * 0.3, ey, r * 0.55, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + r * 0.5, ey - r * 0.3, r * 0.22, 0, 7); ctx.fill();
  };
  const pattern = (clipPath) => {
    if (silhouette || sp.pattern === 'none') return;
    ctx.save(); clipPath(); ctx.clip();
    ctx.globalAlpha = 0.5; ctx.fillStyle = fin;
    if (sp.pattern === 'bands') for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.32 + i * L * 0.15, -L * 0.4, L * 0.055, L * 0.8);
    if (sp.pattern === 'stripe') ctx.fillRect(-L * 0.5, -L * 0.045, L, L * 0.09);
    if (sp.pattern === 'spots' || sp.pattern === 'glowspots') {
      ctx.fillStyle = sp.pattern === 'glowspots' ? '#9fe8ff' : fin;
      ctx.globalAlpha = sp.pattern === 'glowspots' ? 0.95 : 0.55;
      const pts = [[-0.3, -0.08], [-0.12, 0.06], [0.02, -0.12], [0.16, 0.02], [-0.22, 0.12], [0.28, -0.06], [-0.4, 0.04]];
      for (const [px, py] of pts) { ctx.beginPath(); ctx.arc(px * L, py * L, L * 0.045, 0, 7); ctx.fill(); }
    }
    if (sp.pattern === 'patches') {
      ctx.fillStyle = '#fff4e0'; ctx.globalAlpha = 0.85;
      for (const [px, py, r] of [[-0.25, -0.05, 0.13], [0.05, 0.08, 0.16], [0.3, -0.08, 0.1]]) {
        ctx.beginPath(); ctx.ellipse(px * L, py * L, r * L, r * L * 0.7, 0.4, 0, 7); ctx.fill();
      }
    }
    ctx.restore(); ctx.globalAlpha = 1;
  };
  const bodyPath = (hTop, hBot, nose = 0.5) => () => {
    ctx.beginPath();
    ctx.moveTo(L * nose, bend * 0.2);
    ctx.quadraticCurveTo(L * 0.18, -L * hTop, -L * 0.34, bend);
    ctx.quadraticCurveTo(L * 0.1, L * hBot, L * nose, bend * 0.2);
    ctx.closePath();
  };

  if (sp.shape === 'eel') {
    ctx.strokeStyle = body; ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const t = i / 13, ex = L * (0.5 - t), ey = Math.sin(wiggle - t * 5) * L * 0.13;
      ctx.lineWidth = L * (0.11 - t * 0.07);
      ctx.beginPath(); ctx.moveTo(ex, ey);
      ctx.lineTo(L * (0.5 - (i + 1) / 13), Math.sin(wiggle - (i + 1) / 13 * 5) * L * 0.13); ctx.stroke();
    }
    ctx.strokeStyle = fin; ctx.lineWidth = L * 0.035;
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) { const t = i / 14; const ex = L * (0.45 - t * 0.9), ey = Math.sin(wiggle - t * 5) * L * 0.13 - L * 0.07; i ? ctx.lineTo(ex, ey) : ctx.moveTo(ex, ey); }
    ctx.stroke();
    eye(L * 0.42, Math.sin(wiggle) * L * 0.13 - L * 0.02, L * 0.035);
  } else if (sp.shape === 'puffer') {
    const r = L * 0.34;
    tail(-r * 0.85, bend, L * 0.2, false);
    ctx.fillStyle = fin;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
      ctx.lineTo(Math.cos(a) * r * 1.22, Math.sin(a) * r * 1.22);
      ctx.lineTo(Math.cos(a + 0.18) * r * 0.92, Math.sin(a + 0.18) * r * 0.92);
      ctx.fill();
    }
    const grad = ctx.createLinearGradient(0, -r, 0, r);
    grad.addColorStop(0, body); grad.addColorStop(0.62, body); grad.addColorStop(1, belly);
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    pattern(() => { ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); });
    ctx.fillStyle = fin; ctx.beginPath(); ctx.ellipse(-r * 0.1, r * 0.25, L * 0.1, L * 0.05, -0.6 + Math.sin(wiggle * 2) * 0.3, 0, 7); ctx.fill();
    eye(r * 0.55, -r * 0.3, L * 0.045);
    if (!silhouette) { ctx.strokeStyle = '#8a6420'; ctx.lineWidth = Math.max(1.5, L * 0.018); ctx.beginPath(); ctx.arc(r * 0.82, r * 0.18, L * 0.045, 0.4, 2.4); ctx.stroke(); }
  } else {
    const dims = { perch: [0.30, 0.26], slim: [0.17, 0.15], cod: [0.24, 0.24], grouper: [0.32, 0.30], sail: [0.20, 0.18], carp: [0.26, 0.28] }[sp.shape] ?? [0.24, 0.22];
    tail(-L * 0.34, bend, L * (sp.shape === 'sail' ? 0.3 : 0.24), sp.shape !== 'cod');
    if (sp.shape === 'sail') { // the violet sail, raised
      ctx.fillStyle = fin; ctx.globalAlpha = silhouette ? 1 : 0.92;
      ctx.beginPath();
      ctx.moveTo(L * 0.22, -L * 0.14);
      ctx.quadraticCurveTo(-L * 0.05, -L * 0.62, -L * 0.34, -L * 0.3);
      ctx.quadraticCurveTo(-L * 0.1, -L * 0.16, L * 0.22, -L * 0.14);
      ctx.fill(); ctx.globalAlpha = 1;
      if (!silhouette) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(L * (0.14 - i * 0.12), -L * 0.16); ctx.lineTo(L * (0.02 - i * 0.1), -L * (0.44 - i * 0.04)); ctx.stroke(); } }
    }
    const path = bodyPath(dims[0], dims[1], sp.shape === 'sail' ? 0.62 : 0.5);
    const grad = ctx.createLinearGradient(0, -L * dims[0], 0, L * dims[1]);
    grad.addColorStop(0, body); grad.addColorStop(0.58, body); grad.addColorStop(1, belly);
    ctx.fillStyle = grad; path(); ctx.fill();
    pattern(path);
    // dorsal + pectoral fins
    ctx.fillStyle = fin;
    if (sp.shape !== 'sail') { ctx.beginPath(); ctx.moveTo(L * 0.12, -L * dims[0] * 0.92); ctx.quadraticCurveTo(-L * 0.08, -L * (dims[0] + 0.13), -L * 0.26, -L * dims[0] * 0.7); ctx.quadraticCurveTo(-L * 0.05, -L * dims[0] * 0.8, L * 0.12, -L * dims[0] * 0.92); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(L * 0.08, L * 0.1, L * 0.11, L * 0.05, -0.7 + Math.sin(wiggle * 2) * 0.35, 0, 7); ctx.fill();
    if (sp.shape === 'cod') { ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1.5, L * 0.02); ctx.beginPath(); ctx.moveTo(L * 0.44, L * 0.1); ctx.quadraticCurveTo(L * 0.5, L * 0.22, L * 0.44, L * 0.3); ctx.stroke(); } // barbel
    if (sp.shape === 'carp') { ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1.5, L * 0.018); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.46, L * 0.06); ctx.quadraticCurveTo(L * 0.58, L * (0.06 + s * 0.08), L * 0.6, L * (0.06 + s * 0.16)); ctx.stroke(); } } // whiskers
    if (sp.shape === 'sail') { ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(L * 0.5, -L * 0.02); ctx.lineTo(L * 0.78, -L * 0.05); ctx.lineTo(L * 0.5, L * 0.05); ctx.fill(); } // bill
    eye(L * 0.36, -L * 0.07, Math.max(2, L * 0.038));
    if (!silhouette) { ctx.strokeStyle = 'rgba(20,32,44,0.55)'; ctx.lineWidth = Math.max(1.2, L * 0.014); ctx.beginPath(); ctx.arc(L * 0.24, 0, L * 0.13, -1.1, 1.1); ctx.stroke(); } // gill
  }
  ctx.restore();
}
