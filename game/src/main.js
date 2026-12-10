// Sunpatch Hollow — boot, canvas scaling and the game loop.
import { newFarm } from './world.js';
import { draw, W, H } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const farm = newFarm();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(farm, shot);

let scale = 1, offsetX = 0, offsetY = 0;
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  scale = Math.min(canvas.width / W, canvas.height / H);
  offsetX = (canvas.width - W * scale) / 2;
  offsetY = (canvas.height - H * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

const input = attachInput(canvas, farm, (e) => {
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (canvas.width / rect.width);
  const py = (e.clientY - rect.top) * (canvas.height / rect.height);
  return [(px - offsetX) / scale, (py - offsetY) / scale];
});

let last = performance.now();
let lastMessage = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  farm.time += dt;
  if (farm.farmer.swing > 0) farm.farmer.swing = Math.max(0, farm.farmer.swing - dt * 2.6);
  if (farm.toastT > 0) farm.toastT -= dt;
  input.update(dt);
  farm.particles = farm.particles.filter((p) => (p.t += dt) < p.life);
  for (const p of farm.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
  farm.floaters = farm.floaters.filter((f) => (f.t += dt) < 1.4);
  if (farm.message !== lastMessage) { lastMessage = farm.message; status.textContent = farm.message; }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2e4a2a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  draw(ctx, farm, input.hover());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
