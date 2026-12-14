// Boot + the one loop. ?seed=N stocks the cove; ?shot=… stages a screenshot.
import { W, H } from './config.js';
import { newGame, update } from './world.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const s = newGame(seed);
attachInput(canvas, s);
const shot = params.get('shot');
if (shot) stageShot(s, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!s.frozen) {
    s.steer?.();
    update(s, dt);
  } else {
    s.time += dt; // staged scenes still breathe: waves, wiggle, clouds
    for (const p of s.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
    s.particles = s.particles.filter((p) => p.life > 0);
    if (s.fish) s.fish.wiggle += dt * 9;
  }
  draw(ctx, s);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
