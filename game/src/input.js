// Keyboard + mouse: hold to charge/reel, strike on the bite, A/D or mouse
// to follow the fish, 1/2/3 spots, Q/W/E/R bait, click the shop.
import { BAITS, SCENE_W } from './config.js';
import { pressAction, releaseAction, chooseSpot, chooseBait, buy, startDay } from './world.js';
import { ensureAudio, toggleMute } from './audio.js';

export function attachInput(canvas, s) {
  s.spotRequest = (i) => chooseSpot(s, i);
  s.buyRequest = (kind, id) => { ensureAudio(); buy(s, kind, id); };
  const keys = new Set();
  let mouseDown = false;

  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };
  const syncReel = () => { s.reeling = mouseDown || keys.has(' ') || keys.has('arrowdown'); };

  canvas.addEventListener('pointerdown', (e) => {
    ensureAudio();
    const p = toGame(e);
    const zone = [...s.clickZones].reverse().find((z) => p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h);
    if (zone && s.mode !== 'title') { zone.action(); return; }
    mouseDown = true; syncReel();
    if (s.mode === 'reeling') return;      // holding = reeling
    pressAction(s);
  });
  window.addEventListener('pointerup', () => {
    if (mouseDown) releaseAction(s);
    mouseDown = false; syncReel();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    if (p.x < SCENE_W) {
      s.aim = Math.max(0, Math.min(1, (p.x - 300) / 580));
      s.rodLean = Math.max(-1, Math.min(1, (p.x - 460) / 300));
    }
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    ensureAudio();
    keys.add(k); syncReel();
    if (k === 'm') { const m = toggleMute(); s.message = m ? 'Sound off.' : 'Sound on.'; s.messageT = 1.6; return; }
    if (k === 'h') { s.help = !s.help; return; }
    if (k === 'p') { if (s.mode !== 'title') s.paused = !s.paused; return; }
    if (s.paused || s.help) return;
    if (k === 'enter') { if (['title', 'dayend', 'caught'].includes(s.mode)) pressAction(s); return; }
    if (['1', '2', '3'].includes(k)) { chooseSpot(s, Number(k) - 1); return; }
    const bait = BAITS.find((b) => b.key.toLowerCase() === k);
    if (bait && ['idle', 'title'].includes(s.mode)) { chooseBait(s, bait.id); return; }
    if (k === ' ' || k === 'arrowdown') { if (s.mode !== 'reeling') pressAction(s); }
    if (k === 'r' && s.mode === 'dayend') startDay(s);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    keys.delete(k); syncReel();
    if (k === ' ' || k === 'arrowdown') releaseAction(s);
  });

  // A/D + arrows steer the rod each frame (mouse position also sets it).
  s.steer = () => {
    if (keys.has('a') || keys.has('arrowleft')) s.rodLean = Math.max(-1, s.rodLean - 0.045);
    if (keys.has('d') || keys.has('arrowright')) s.rodLean = Math.min(1, s.rodLean + 0.045);
  };
}
