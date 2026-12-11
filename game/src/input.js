// Sunpatch Hollow — keyboard and mouse: walk, work plots, shop, sleep.
import { plotAt, plotRect, buttons } from './render.js';
import { workPlot, sellAll, buySeed, buyAnimal, buyUpgrade, buyForge, craftGood,
         fulfillOrder, endDay } from './world.js';

export function attachInput(canvas, farm, toGameCoords) {
  const keys = new Set();
  let hover = null;

  canvas.addEventListener('mousemove', (e) => {
    const [mx, my] = toGameCoords(e);
    hover = plotAt(farm, mx, my);
  });
  canvas.addEventListener('click', (e) => {
    const [mx, my] = toGameCoords(e);
    for (const b of buttons(farm)) {
      if (mx < b.x || mx > b.x + b.w || my < b.y || my > b.y + b.h) continue;
      if (b.id === 'shop') farm.panel = farm.panel === 'shop' ? null : 'shop';
      else if (b.id === 'closeShop') farm.panel = null;
      else if (b.id === 'sleep' && !farm.summary) endDay(farm);
      else if (b.id === 'sell') sellAll(farm);
      else if (b.id === 'closeSummary') farm.summary = null;
      else if (b.id.startsWith('seed')) farm.selectedSeed = Number(b.id.slice(4));
      else if (b.id.startsWith('buySeed')) buySeed(farm, Number(b.id.slice(7)));
      else if (b.id.startsWith('buyAnimal')) buyAnimal(farm, Number(b.id.slice(9)));
      else if (b.id.startsWith('buyUpgrade')) buyUpgrade(farm, Number(b.id.slice(10)));
      else if (b.id === 'buyForge') buyForge(farm);
      else if (b.id.startsWith('craftGood')) craftGood(farm, Number(b.id.slice(9)));
      else if (b.id.startsWith('fillOrder')) fulfillOrder(farm, Number(b.id.slice(9)));
      return;
    }
    if (farm.panel || farm.summary) return;
    const plot = plotAt(farm, mx, my);
    if (plot) {
      const r = plotRect(plot);
      farm.farmer.targetX = r.x + r.w / 2;
      farm.farmer.targetY = Math.min(606, r.y + r.h + 26);
      workPlot(farm, plot, r.x + r.w / 2, r.y + r.h / 2);
    } else {
      farm.farmer.targetX = mx;
      farm.farmer.targetY = Math.max(210, Math.min(606, my));
    }
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys.add(k);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    const seedKeys = "1234567890-=[];'";
    if (seedKeys.includes(k)) farm.selectedSeed = seedKeys.indexOf(k);
    else if (k === 'b') farm.panel = farm.panel === 'shop' ? null : 'shop';
    else if (k === 'n' && !farm.summary) { farm.panel = null; endDay(farm); }
    else if (k === 'enter' && farm.summary) farm.summary = null;
    else if (k === 'escape') { farm.panel = null; farm.summary = null; }
    else if (k === ' ') {
      if (farm.summary) { farm.summary = null; return; }
      let best = null, bestD = 1e9;
      for (const p of farm.plots) {
        const r = plotRect(p);
        const d = Math.hypot(r.x + r.w / 2 - farm.farmer.x, r.y + r.h / 2 - farm.farmer.y);
        if (d < bestD) { bestD = d; best = p; }
      }
      if (best) {
        const r = plotRect(best);
        workPlot(farm, best, r.x + r.w / 2, r.y + r.h / 2);
      }
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  return {
    hover: () => hover,
    update(dt) {
      const f = farm.farmer;
      const speed = farm.upgrades.boots ? 330 : 215;
      let dx = 0, dy = 0;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
      if (keys.has('d') || keys.has('arrowright')) dx += 1;
      if (keys.has('w') || keys.has('arrowup')) dy -= 1;
      if (keys.has('s') || keys.has('arrowdown')) dy += 1;
      if (dx || dy) { f.targetX = null; }
      else if (f.targetX !== null) {
        const tx = f.targetX - f.x, ty = f.targetY - f.y;
        const dist = Math.hypot(tx, ty);
        if (dist < 6) f.targetX = null;
        else { dx = tx / dist; dy = ty / dist; }
      }
      if (dx || dy) {
        const len = Math.hypot(dx, dy) || 1;
        f.x = Math.max(40, Math.min(1240, f.x + (dx / len) * speed * dt));
        f.y = Math.max(205, Math.min(606, f.y + (dy / len) * speed * dt));
        if (dx) f.dir = dx > 0 ? 1 : -1;
        f.walk += dt * 11;
      }
    },
  };
}
