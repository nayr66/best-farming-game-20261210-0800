// SUNPATCH HOLLOW — all drawing: sky, field, crops at every stage,
// farmer with swinging tool, animals, HUD, inventory and shop panels.
import { CROPS, ANIMALS, UPGRADES, ORDERS, GOODS, GROWTH_STAGES,
         GOAL_COINS } from './config.js';
import { FORGE_TIERS, forgeTier, nextForgeTier } from './forge.js';
import { isHeirloom } from './heirloom.js';
import { COLS, seasonOf, dayOfSeason, weatherOf, eventOf, cropById, sellPrice,
         maxEnergy, seedCost, animalCap, itemName, orderReward,
         stageOf } from './world.js';

export const W = 1280, H = 720;
// Five stepped terraces: each row sits lower and further right than
// the one above, so the field reads as a hillside cut into benches.
const FIELD = { x: 52, y: 242, pw: 88, ph: 60, gap: 7, stepX: 20, stepY: 68 };
export function plotRect(plot) {
  return {
    x: FIELD.x + plot.row * FIELD.stepX + plot.col * (FIELD.pw + FIELD.gap),
    y: FIELD.y + plot.row * FIELD.stepY,
    w: FIELD.pw, h: FIELD.ph,
  };
}
const terraceRect = (row) => ({
  x: FIELD.x + row * FIELD.stepX - 16,
  y: FIELD.y + row * FIELD.stepY - 9,
  w: 8 * FIELD.pw + 7 * FIELD.gap + 32,
  h: FIELD.ph + 20,
});
export function plotAt(farm, mx, my) {
  return farm.plots.find((p) => {
    const r = plotRect(p);
    return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
  }) || null;
}
// Shop layout: four columns so 16 seeds, 8 animals + 6 kitchen
// goods, 16 upgrades and 9 village orders all fit the 1280x720
// screen at once. Shared by buttons() and drawShop().
const SHOP = { x: 40, y: 56, w: 1200, h: 648 };
const shopSeedPos = (i) => ({ x: 64, y: 146 + i * 30 });
const shopAnimalPos = (i) => ({ x: 356, y: 146 + i * 38 });
const shopGoodPos = (i) => ({ x: 356, y: 472 + i * 29 });
const shopUpgradePos = (i) => ({ x: 648, y: 146 + i * 30 });
const shopOrderPos = (i) => ({ x: 940, y: 146 + i * 54 });

// Clickable UI rectangles, shared with input.js.
export function buttons(farm) {
  const list = [
    { id: 'shop', x: 1032, y: 18, w: 104, h: 48, label: 'Shop (B)' },
    { id: 'sleep', x: 1148, y: 18, w: 112, h: 48, label: 'Sleep (N)' },
    { id: 'sell', x: 1080, y: 634, w: 140, h: 56, label: 'Sell harvest' },
  ];
  CROPS.forEach((c, i) => list.push({
    id: 'seed' + i, x: 48 + i * 50, y: 636, w: 46, h: 68,
  }));
  if (farm.panel === 'shop') {
    CROPS.forEach((c, i) => { const p = shopSeedPos(i);
      list.push({ id: 'buySeed' + i, x: p.x + 208, y: p.y, w: 68, h: 28 }); });
    ANIMALS.forEach((a, i) => { const p = shopAnimalPos(i);
      list.push({ id: 'buyAnimal' + i, x: p.x + 208, y: p.y + 2, w: 68, h: 32 }); });
    GOODS.forEach((g, i) => { const p = shopGoodPos(i);
      list.push({ id: 'craftGood' + i, x: p.x + 208, y: p.y, w: 68, h: 27 }); });
    UPGRADES.forEach((u, i) => { const p = shopUpgradePos(i);
      list.push({ id: 'buyUpgrade' + i, x: p.x + 208, y: p.y, w: 68, h: 28 }); });
    ORDERS.forEach((o, i) => { const p = shopOrderPos(i);
      list.push({ id: 'fillOrder' + i, x: p.x + 196, y: p.y + 8, w: 80, h: 34 }); });
    list.push({ id: 'buyForge', x: 1088, y: 646, w: 148, h: 32 });
    list.push({ id: 'closeShop', x: 1184, y: 66, w: 44, h: 40 });
  }
  if (farm.summary) list.push({ id: 'closeSummary', x: 128, y: 462, w: 340, h: 52 });
  return list;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = 'rgba(62,39,20,0.28)';
  rr(ctx, x + 4, y + 5, w, h, 16); ctx.fill();
  ctx.fillStyle = fill || '#fff6df';
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3; ctx.stroke();
}
function text(ctx, s, x, y, size, colour, align, weight) {
  ctx.fillStyle = colour || '#3d2a16';
  ctx.font = (weight || '700') + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawSky(ctx, farm) {
  const season = seasonOf(farm.day);
  const sky = { Spring: ['#aee3ff', '#e8f9d8'], Summer: ['#7ecbf2', '#fff3c4'],
                Autumn: ['#f7c98b', '#ffe9c9'], Winter: ['#c9d9ea', '#f4f8ff'] }[season];
  const g = ctx.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun + clouds
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(1180, 118, 40, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath(); ctx.arc(1180, 118, 58, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, cy, s] of [[220, 122, 1], [560, 104, 0.8], [880, 132, 0.7]]) {
    const drift = ((farm.time * 6 + cx) % 1400) - 60;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 24], [-34, 8, 22]]) {
      ctx.beginPath(); ctx.arc(drift + dx * s, cy + dy * s, r * s, 0, 7); ctx.fill();
    }
  }
  // rolling hills + meadow
  ctx.fillStyle = season === 'Winter' ? '#e8f0e4' : '#8fce62';
  ctx.beginPath(); ctx.ellipse(240, 300, 520, 120, 0, Math.PI, 7); ctx.fill();
  ctx.fillStyle = season === 'Autumn' ? '#a8b84e' : '#79bd4e';
  ctx.beginPath(); ctx.ellipse(1020, 310, 560, 130, 0, Math.PI, 7); ctx.fill();
  ctx.fillStyle = season === 'Winter' ? '#dfead8' : '#6db344';
  ctx.fillRect(0, 300, W, H - 300);
  // dirt path
  ctx.fillStyle = '#d9b078';
  ctx.beginPath();
  ctx.moveTo(880, 720); ctx.lineTo(960, 300); ctx.lineTo(1030, 300); ctx.lineTo(1120, 720);
  ctx.closePath(); ctx.fill();
  if (weatherOf(farm.day) === 'Rain') {
    ctx.strokeStyle = 'rgba(90,150,220,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const x = (i * 173 + farm.time * 420) % W;
      const y = (i * 97 + farm.time * 640) % H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16); ctx.stroke();
    }
  }
}

function drawBarnAndTrees(ctx, farm) {
  // barn
  ctx.fillStyle = '#b84a39'; ctx.fillRect(1052, 168, 176, 118);
  ctx.fillStyle = '#8a3226';
  ctx.beginPath(); ctx.moveTo(1036, 172); ctx.lineTo(1140, 104); ctx.lineTo(1244, 172); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff6df'; ctx.fillRect(1106, 216, 68, 70);
  ctx.strokeStyle = '#8a3226'; ctx.lineWidth = 5;
  ctx.strokeRect(1106, 216, 68, 70);
  ctx.beginPath(); ctx.moveTo(1106, 216); ctx.lineTo(1174, 286);
  ctx.moveTo(1174, 216); ctx.lineTo(1106, 286); ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(1122, 138, 36, 30);
  ctx.strokeRect(1122, 138, 36, 30);
  text(ctx, 'SUNPATCH', 1140, 196, 17, '#fff6df', 'center', '900');
  // trees
  for (const [tx, ty, s] of [[36, 196, 1], [884, 210, 0.85], [986, 188, 0.7]]) {
    ctx.fillStyle = '#7a4a26'; ctx.fillRect(tx - 7 * s, ty, 14 * s, 52 * s);
    const leaf = seasonOf(farm.day) === 'Autumn' ? '#e08a2e' : '#3f8f3a';
    ctx.fillStyle = leaf;
    for (const [dx, dy, r] of [[0, -34, 40], [-30, -8, 30], [30, -8, 30]]) {
      ctx.beginPath(); ctx.arc(tx + dx * s, ty + dy * s, r * s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#e23b2e';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(tx + Math.sin(i * 2.4) * 34 * s, ty - 18 * s + Math.cos(i * 1.7) * 24 * s, 5 * s, 0, 7);
      ctx.fill();
    }
  }
}

function drawCrop(ctx, plot, r, farm) {
  const crop = cropById(plot.crop);
  const cx = r.x + r.w / 2, base = r.y + r.h - 10;
  const stage = stageOf(plot); // 0 Seed, 1 Sprout, 2 Growing, 3 Budding, 4 Ripe
  const bob = Math.sin(farm.time * 2 + plot.col + plot.row * 2) * 1.5;
  if (stage === 0) { // seeds in the soil
    ctx.fillStyle = '#e8d9a8';
    for (const dx of [-22, 0, 22]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, base - 6, 6, 4, 0.4, 0, 7); ctx.fill();
    }
    return;
  }
  const hgt = [0, 16, 28, 38, 48][stage];
  for (const dx of [-24, 0, 24]) {
    const x = cx + dx, top = base - hgt + bob;
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, top); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(x + s * 11, top + 12, 13, 6, s * -0.6, 0, 7); ctx.fill();
    }
    if (stage === 4) {
      if (crop.id === 'sunflower') {
        ctx.fillStyle = crop.fruit;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * 13, top - 6 + Math.sin(a) * 13, 8, 5, a, 0, 7); ctx.fill();
        }
        ctx.fillStyle = crop.accent;
        ctx.beginPath(); ctx.arc(x, top - 6, 10, 0, 7); ctx.fill();
      } else if (crop.id === 'pumpkin') {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.ellipse(x, base - 12, 19, 15, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#c65f0e'; ctx.lineWidth = 2;
        for (const k of [-9, 0, 9]) {
          ctx.beginPath(); ctx.ellipse(x + k, base - 12, 7, 14, 0, 0, 7); ctx.stroke();
        }
      } else if (crop.id === 'tomato') {
        ctx.fillStyle = crop.fruit;
        for (const [fx, fy] of [[-11, -4], [10, 4], [0, -16]]) {
          ctx.beginPath(); ctx.arc(x + fx, top + fy + 8, 9, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath(); ctx.arc(x + fx - 3, top + fy + 5, 3, 0, 7); ctx.fill();
          ctx.fillStyle = crop.fruit;
        }
      } else if (crop.id === 'carrot') { // orange shoulders + point
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.moveTo(x - 12, base - 16); ctx.lineTo(x + 12, base - 16);
        ctx.lineTo(x, base + 2); ctx.closePath(); ctx.fill();
      } else if (crop.id === 'corn') { // golden cob, husk leaves
        ctx.fillStyle = crop.fruit; rr(ctx, x - 8, top - 22, 16, 34, 8); ctx.fill();
        ctx.fillStyle = crop.accent;
        for (let k = 0; k < 4; k++) ctx.fillRect(x - 8, top - 16 + k * 8, 16, 3);
        ctx.fillStyle = crop.leaf;
        ctx.beginPath(); ctx.ellipse(x - 13, top + 8, 6, 16, 0.5, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 13, top + 8, 6, 16, -0.5, 0, 7); ctx.fill();
      } else if (crop.id === 'grape') { // purple cluster
        ctx.fillStyle = crop.fruit;
        for (const [fx, fy] of [[-9, -8], [9, -8], [0, 0], [-7, 6], [7, 6], [0, 13]]) {
          ctx.beginPath(); ctx.arc(x + fx, top + fy, 8, 0, 7); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.arc(x - 11, top - 11, 3, 0, 7); ctx.fill();
      } else if (crop.id === 'strawberry') { // red hearts
        ctx.fillStyle = crop.fruit;
        for (const [fx, fy] of [[-10, 0], [10, 4]]) {
          ctx.beginPath(); ctx.moveTo(x + fx - 9, top + fy);
          ctx.quadraticCurveTo(x + fx, top + fy + 18, x + fx + 9, top + fy);
          ctx.quadraticCurveTo(x + fx, top + fy - 10, x + fx - 9, top + fy); ctx.fill();
        }
      } else if (crop.id === 'beet') { // deep red bulb
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.ellipse(x, base - 10, 13, 12, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = crop.fruit; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, base + 1); ctx.lineTo(x + 3, base + 7); ctx.stroke();
      } else if (crop.id === 'cauliflower') { // snowy curd cluster
        ctx.fillStyle = crop.fruit;
        for (const [fx, fy, fr] of [[-11, -4, 10], [11, -4, 10], [0, -13, 12], [0, 2, 11]]) {
          ctx.beginPath(); ctx.arc(x + fx, top + fy + 8, fr, 0, 7); ctx.fill();
        }
      } else if (crop.id === 'kale') { // ruffled green head
        ctx.fillStyle = crop.fruit;
        for (let k = 0; k < 6; k++) {
          const a = k / 6 * Math.PI * 2;
          ctx.beginPath(); ctx.arc(x + Math.cos(a) * 11, top + Math.sin(a) * 8, 9, 0, 7); ctx.fill();
        }
        ctx.fillStyle = crop.leaf;
        ctx.beginPath(); ctx.arc(x, top, 8, 0, 7); ctx.fill();
      } else if (crop.id === 'snowpea') { // pale pods hanging
        ctx.fillStyle = crop.fruit;
        for (const fx of [-11, 0, 11]) {
          ctx.beginPath(); ctx.ellipse(x + fx, top + 8, 6, 15, fx * 0.02, 0, 7); ctx.fill();
        }
      } else if (crop.id === 'lettuce') { // frilly pale-green rosette
        ctx.fillStyle = crop.fruit;
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * Math.PI * 2;
          ctx.beginPath(); ctx.arc(x + Math.cos(a) * 12, top + 6 + Math.sin(a) * 7, 9, 0, 7); ctx.fill();
        }
        ctx.fillStyle = crop.accent;
        ctx.beginPath(); ctx.arc(x, top + 6, 8, 0, 7); ctx.fill();
      } else if (crop.id === 'pepper') { // glossy orange bells
        ctx.fillStyle = crop.fruit;
        for (const fx of [-10, 10]) {
          rr(ctx, x + fx - 9, top - 6, 18, 24, 8); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath(); ctx.ellipse(x + fx - 4, top + 2, 3, 7, 0.2, 0, 7); ctx.fill();
          ctx.fillStyle = crop.fruit;
        }
      } else if (crop.id === 'apple') { // red orchard apples
        ctx.fillStyle = crop.fruit;
        for (const [fx, fy] of [[-11, -2], [11, 4], [0, -15]]) {
          ctx.beginPath(); ctx.arc(x + fx, top + fy + 8, 10, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.beginPath(); ctx.arc(x + fx - 3, top + fy + 5, 3, 0, 7); ctx.fill();
          ctx.fillStyle = crop.fruit;
        }
      } else if (crop.id === 'cabbage') { // tight layered head
        ctx.fillStyle = crop.leaf;
        ctx.beginPath(); ctx.arc(x, top + 8, 16, 0, 7); ctx.fill();
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.arc(x, top + 8, 11, 0, 7); ctx.fill();
        ctx.strokeStyle = crop.leaf; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, top + 8, 6, 0, 7); ctx.stroke();
      } else { // turnip tops with white roots peeking
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.ellipse(x, base - 8, 13, 11, 0, 0, 7); ctx.fill();
        ctx.fillStyle = crop.accent;
        ctx.beginPath(); ctx.ellipse(x, base - 15, 12, 6, 0, Math.PI, 7); ctx.fill();
      }
    } else if (stage >= 2) { // Growing bud, bigger Budding flower
      ctx.fillStyle = crop.accent;
      ctx.beginPath(); ctx.arc(x, top - 2, stage === 3 ? 8 : 5, 0, 7); ctx.fill();
      if (stage === 3) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.arc(x, top - 2, 4, 0, 7); ctx.fill();
      }
    }
  }
  if (stage === 4) {
    const pulse = 1 + Math.sin(farm.time * 5) * 0.12;
    ctx.fillStyle = '#ffd94d';
    ctx.save(); ctx.translate(r.x + r.w - 14, r.y + 13); ctx.scale(pulse, pulse);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 ? 5 : 11;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
}

// Terrace benches with stone retaining walls, a spring pond at the
// top, and a water channel that steps down from bench to bench:
// a rill runs along each terrace lip, then drops to the one below.
function drawTerraces(ctx, farm) {
  for (let row = 4; row >= 0; row--) {
    const t = terraceRect(row);
    // earthen cliff face under the bench
    ctx.fillStyle = ['#9c6b3d', '#96653a', '#8f5f36', '#885933', '#81532f'][row];
    rr(ctx, t.x, t.y + 6, t.w, t.h, 12); ctx.fill();
    // grassy bench top
    ctx.fillStyle = row % 2 ? '#79bd4e' : '#83c455';
    rr(ctx, t.x, t.y, t.w, t.h - 8, 12); ctx.fill();
    // stone retaining wall along the front edge
    for (let x = t.x + 8; x < t.x + t.w - 14; x += 26) {
      ctx.fillStyle = (x / 26) % 2 ? '#a89a86' : '#97876f';
      rr(ctx, x, t.y + t.h - 4, 22, 11, 5); ctx.fill();
    }
  }
  // spring pond feeding the top terrace
  ctx.fillStyle = '#5db9e8';
  ctx.beginPath(); ctx.ellipse(98, 216, 40, 14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#a8e0f7';
  ctx.beginPath(); ctx.ellipse(86, 212, 18, 6, -0.2, 0, 7); ctx.fill();
  text(ctx, 'delta canal', 98, 216, 13, '#0d4a66', 'center', '900');
  // channel: rill along each lip, waterfall drop at the left end
  for (let row = 0; row < 5; row++) {
    const t = terraceRect(row);
    const y = t.y + 3;
    ctx.strokeStyle = '#3f9fd8'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(t.x + 6, y); ctx.lineTo(t.x + t.w - 8, y); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,245,255,0.9)'; ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 16]);
    ctx.lineDashOffset = -farm.time * 55;
    ctx.beginPath(); ctx.moveTo(t.x + 6, y); ctx.lineTo(t.x + t.w - 8, y); ctx.stroke();
    ctx.setLineDash([]);
    if (row < 4) { // drop down to the next bench
      const nx = terraceRect(row + 1).x + 6;
      ctx.strokeStyle = '#3f9fd8'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(t.x + 6, y); ctx.lineTo(nx, terraceRect(row + 1).y + 3); ctx.stroke();
      ctx.strokeStyle = 'rgba(220,245,255,0.9)'; ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 10]); ctx.lineDashOffset = -farm.time * 70;
      ctx.beginPath(); ctx.moveTo(t.x + 6, y); ctx.lineTo(nx, terraceRect(row + 1).y + 3); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(200,238,255,0.85)';
      ctx.beginPath(); ctx.ellipse(nx + 4, terraceRect(row + 1).y + 6, 12, 4, 0, 0, 7); ctx.fill();
      // delta branches: the drop fans sideways to the plots below-left
      // and below-right, matching the watering rule in canal.js
      ctx.strokeStyle = 'rgba(63,159,216,0.85)'; ctx.lineWidth = 4;
      for (const dx of [70, 150]) {
        ctx.beginPath(); ctx.moveTo(t.x + 6, y);
        ctx.quadraticCurveTo(t.x + dx * 0.5, y + 26, t.x + dx, terraceRect(row + 1).y + 3);
        ctx.stroke();
      }
      // wooden sluice gate where the channel drops a bench
      ctx.fillStyle = '#8a5a33';
      rr(ctx, t.x - 2, y - 9, 16, 18, 3); ctx.fill();
      ctx.strokeStyle = '#5c3a1e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(t.x - 2, y - 3); ctx.lineTo(t.x + 14, y - 3);
      ctx.moveTo(t.x - 2, y + 3); ctx.lineTo(t.x + 14, y + 3); ctx.stroke();
    }
  }
}

function drawField(ctx, farm, hover) {
  // growth-stage legend, so the five stages read at a glance
  ctx.fillStyle = 'rgba(58,38,18,0.78)';
  rr(ctx, 168, 176, 648, 30, 15); ctx.fill();
  text(ctx, 'Stages: ' + GROWTH_STAGES.join(' → ') + '  •  rotate crops for +1 yield',
    492, 192, 15, '#fff3c4', 'center', '900');
  drawTerraces(ctx, farm);
  for (const plot of farm.plots) {
    const r = plotRect(plot);
    if (plot.state === 'locked') {
      ctx.fillStyle = '#5d9c42'; rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
      ctx.fillStyle = 'rgba(40,70,30,0.35)'; rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
      text(ctx, '🔒 60c', r.x + r.w / 2, r.y + r.h / 2, 19, '#eaffd8', 'center', '900');
      continue;
    }
    if (plot.state === 'grass') {
      ctx.fillStyle = (plot.col + plot.row) % 2 ? '#74b84a' : '#7fc254';
      rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
      ctx.strokeStyle = '#5d9c42'; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const gx = r.x + 14 + i * 17, gy = r.y + r.h - 12 - (i % 3) * 8;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 11);
        ctx.moveTo(gx + 5, gy); ctx.lineTo(gx + 8, gy - 12); ctx.stroke();
      }
    } else {
      ctx.fillStyle = plot.watered ? '#5e3d22' : '#8a5a33';
      rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
      ctx.fillStyle = plot.watered ? '#4c3018' : '#75502c';
      for (let i = 0; i < 3; i++) {
        rr(ctx, r.x + 8, r.y + 12 + i * 19, r.w - 16, 9, 5); ctx.fill();
      }
      if (plot.state === 'growing') drawCrop(ctx, plot, r, farm);
      if (plot.watered) text(ctx, '💧', r.x + 15, r.y + r.h - 13, 15, '#bfe6ff', 'center');
      if (plot.state === 'growing' && isHeirloom(cropById(plot.crop))) {
        ctx.fillStyle = '#b8860b'; ctx.beginPath();
        ctx.arc(r.x + r.w - 30, r.y + 12, 9, 0, 7); ctx.fill();
        text(ctx, 'H', r.x + r.w - 30, r.y + 13, 11, '#fffbe8', 'center', '900');
      }
      if (plot.state === 'growing' && plot.rotated) {
        ctx.fillStyle = '#2f7d32'; rr(ctx, r.x + 4, r.y + 4, 34, 16, 8); ctx.fill();
        text(ctx, 'R +1', r.x + 21, r.y + 13, 11, '#eaffd8', 'center', '900');
      }
    }
    if (hover === plot) {
      ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 4;
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12); ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(58,38,18,0.72)';
  rr(ctx, 160, 210, 664, 28, 14); ctx.fill();
  text(ctx, '5 terraces — delta canal sluice: water fans downhill to plots below',
    492, 225, 17, '#fffbe8', 'center', '900');
}


function drawFarmer(ctx, farm) {
  const f = farm.farmer;
  const bob = Math.abs(Math.sin(f.walk)) * 4;
  const x = f.x, y = f.y - bob;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(f.x, f.y + 34, 26, 8, 0, 0, 7); ctx.fill();
  // legs + boots
  ctx.fillStyle = '#3a5a8c';
  const step = Math.sin(f.walk) * 9;
  ctx.fillRect(x - 13 + step * 0.4, y + 12, 10, 20);
  ctx.fillRect(x + 3 - step * 0.4, y + 12, 10, 20);
  ctx.fillStyle = '#5c3a1e';
  ctx.fillRect(x - 15 + step * 0.4, y + 30, 14, 7);
  ctx.fillRect(x + 1 - step * 0.4, y + 30, 14, 7);
  // overalls + shirt
  ctx.fillStyle = '#3a6bc2'; rr(ctx, x - 17, y - 16, 34, 32, 8); ctx.fill();
  ctx.fillStyle = '#e2574c'; rr(ctx, x - 19, y - 34, 38, 22, 9); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(x - 14, y - 34, 7, 20); ctx.fillRect(x + 7, y - 34, 7, 20);
  // head + straw hat
  ctx.fillStyle = '#f2c188';
  ctx.beginPath(); ctx.arc(x, y - 46, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#3d2a16';
  ctx.beginPath(); ctx.arc(x + f.dir * 6, y - 47, 2.4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#3d2a16'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + f.dir * 4, y - 40, 5, 0.2, 2.4); ctx.stroke();
  ctx.fillStyle = '#f4c542';
  ctx.beginPath(); ctx.ellipse(x, y - 57, 26, 8, 0, 0, 7); ctx.fill();
  rr(ctx, x - 14, y - 72, 28, 17, 7); ctx.fill();
  ctx.fillStyle = '#e2574c'; ctx.fillRect(x - 14, y - 60, 28, 6);
  // arm + hoe, swinging when working a plot
  const swing = f.swing > 0 ? Math.sin((1 - f.swing) * Math.PI) : 0;
  const ang = f.dir * (-0.5 - swing * 1.5);
  ctx.save();
  ctx.translate(x + f.dir * 16, y - 26);
  ctx.rotate(ang);
  ctx.strokeStyle = '#f2c188'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(f.dir * 20, 14); ctx.stroke();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(f.dir * 14, 8); ctx.lineTo(f.dir * 44, 40); ctx.stroke();
  ctx.strokeStyle = '#9aa5ad'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(f.dir * 44, 40); ctx.lineTo(f.dir * 58, 30); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#f2c188'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - f.dir * 16, y - 26); ctx.lineTo(x - f.dir * 26, y - 6); ctx.stroke();
}

function drawAnimalSprite(ctx, id, cx, cy, farm, i) {
  const bob = Math.sin(farm.time * 2 + i * 1.7) * 1.5;
  cy += bob;
  if (id === 'goose') { // tall white goose, long neck
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, 19, 13, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + 13, cy); ctx.lineTo(cx + 20, cy - 20); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 21, cy - 22, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4a259';
    ctx.beginPath(); ctx.moveTo(cx + 28, cy - 22); ctx.lineTo(cx + 39, cy - 18);
    ctx.lineTo(cx + 28, cy - 15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3d2a16';
    ctx.beginPath(); ctx.arc(cx + 23, cy - 24, 2, 0, 7); ctx.fill();
  } else if (id === 'rabbit') { // grey rabbit, long ears
    ctx.fillStyle = '#c9c2b8';
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, 17, 12, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 14, cy - 4, 10, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 10, cy - 24, 4, 13, -0.15, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 19, cy - 24, 4, 13, 0.15, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2b8c6';
    ctx.beginPath(); ctx.ellipse(cx + 10, cy - 24, 2, 9, -0.15, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 19, cy - 24, 2, 9, 0.15, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx - 17, cy, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#3d2a16';
    ctx.beginPath(); ctx.arc(cx + 17, cy - 6, 2, 0, 7); ctx.fill();
  } else if (id === 'chicken' || id === 'duck') {
    ctx.fillStyle = id === 'duck' ? '#fff3b0' : '#ffffff';
    ctx.beginPath(); ctx.ellipse(cx, cy, 17, 13, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 13, cy - 11, 9, 0, 7); ctx.fill();
    if (id === 'chicken') { ctx.fillStyle = '#e23b2e';
      ctx.beginPath(); ctx.arc(cx + 13, cy - 20, 5, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#f4a259';
    ctx.beginPath(); ctx.moveTo(cx + 21, cy - 11); ctx.lineTo(cx + 31, cy - 7);
    ctx.lineTo(cx + 21, cy - 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3d2a16';
    ctx.beginPath(); ctx.arc(cx + 16, cy - 12, 2, 0, 7); ctx.fill();
  } else if (id === 'sheep') {
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[-14, -4, 12], [0, -10, 14], [14, -4, 12], [0, 2, 13]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#5c4633'; rr(ctx, cx + 18, cy - 12, 16, 18, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx + 26, cy - 5, 2.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#5c4633'; ctx.fillRect(cx - 14, cy + 10, 6, 13); ctx.fillRect(cx + 8, cy + 10, 6, 13);
  } else if (id === 'pig') {
    ctx.fillStyle = '#f2a7bb'; rr(ctx, cx - 24, cy - 16, 48, 30, 14); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 24, cy - 6, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#e87a9a';
    ctx.beginPath(); ctx.ellipse(cx + 34, cy - 4, 7, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3d2a16';
    ctx.beginPath(); ctx.arc(cx + 24, cy - 11, 2.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#e87a9a'; ctx.fillRect(cx - 16, cy + 12, 7, 12); ctx.fillRect(cx + 10, cy + 12, 7, 12);
  } else if (id === 'cow') {
    ctx.fillStyle = '#ffffff'; rr(ctx, cx - 26, cy - 20, 54, 32, 13); ctx.fill();
    ctx.fillStyle = '#5c4633';
    ctx.beginPath(); ctx.ellipse(cx - 10, cy - 7, 11, 9, 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 12, cy - 14, 9, 7, -0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; rr(ctx, cx + 20, cy - 30, 24, 24, 8); ctx.fill();
    ctx.fillStyle = '#f2b8c6'; rr(ctx, cx + 29, cy - 15, 16, 12, 6); ctx.fill();
    ctx.fillStyle = '#3d2a16';
    ctx.beginPath(); ctx.arc(cx + 29, cy - 22, 2.4, 0, 7); ctx.fill();
    ctx.fillRect(cx - 20, cy + 10, 7, 16); ctx.fillRect(cx + 12, cy + 10, 7, 16);
  } else { // goat
    ctx.fillStyle = '#e8dcc3'; rr(ctx, cx - 20, cy - 14, 40, 24, 10); ctx.fill();
    ctx.fillStyle = '#d9c9a3'; rr(ctx, cx + 14, cy - 24, 19, 19, 7); ctx.fill();
    ctx.strokeStyle = '#a9743f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx + 22, cy - 26, 7, Math.PI, 7); ctx.stroke();
    ctx.fillStyle = '#c9b48a';
    ctx.beginPath(); ctx.moveTo(cx + 27, cy - 7); ctx.lineTo(cx + 33, cy + 4);
    ctx.lineTo(cx + 23, cy - 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3d2a16';
    ctx.beginPath(); ctx.arc(cx + 25, cy - 16, 2, 0, 7); ctx.fill();
    ctx.fillRect(cx - 14, cy + 8, 6, 13); ctx.fillRect(cx + 9, cy + 8, 6, 13);
  }
}

function drawAnimals(ctx, farm) {
  panel(ctx, 896, 300, 348, 190, '#fdf0d0');
  text(ctx, 'Animal pen — 8 species', 916, 322, 20, '#3d2a16', 'left', '900');
  text(ctx, 'daily', 1224, 322, 15, '#8a6a45', 'right', '700');
  ctx.fillStyle = '#a8d97a'; rr(ctx, 912, 338, 316, 104, 12); ctx.fill();
  ctx.strokeStyle = '#a9743f'; ctx.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const fx = 920 + i * 44;
    ctx.beginPath(); ctx.moveTo(fx, 338); ctx.lineTo(fx, 362); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(912, 350); ctx.lineTo(1228, 350); ctx.stroke();
  // every animal gets a slot in a 5x4 grid, grouped by species
  const herd = ANIMALS.flatMap((a) => Array(farm.animals[a.id] || 0).fill(a.id));
  herd.slice(0, 20).forEach((id, i) => {
    const cx = 946 + (i % 5) * 58, cy = 370 + Math.floor(i / 5) * 26;
    drawAnimalSprite(ctx, id, cx, cy, farm, i);
  });
  if (!herd.length) {
    text(ctx, 'Empty pen — buy animals in the shop!', 1070, 392, 17, '#6a7a4a', 'center');
  }
  // species legend with live counts, so each animal reads by name
  const short = { chicken: 'Hen', duck: 'Duck', sheep: 'Sheep', goat: 'Goat',
                  pig: 'Pig', cow: 'Cow', goose: 'Goose', rabbit: 'Rabbit' };
  for (let line = 0; line < 2; line++) {
    const row = ANIMALS.slice(line * 4, line * 4 + 4)
      .map((a) => short[a.id] + ' ×' + (farm.animals[a.id] || 0)).join('   ');
    text(ctx, row, 1070, 458 + line * 20, 15, '#4a3418', 'center', '900');
  }
}

function drawCalendar(ctx, farm) {
  panel(ctx, 896, 498, 348, 108, '#fff6df');
  const open = ORDERS.filter((o) => !farm.ordersDone[o.id]);
  text(ctx, 'Calendar — plan ahead', 916, 516, 18, '#3d2a16', 'left', '900');
  text(ctx, open.length + ' orders open', 1224, 516, 14, '#8a5a14', 'right', '900');
  for (let i = 0; i < 5; i++) {
    const d = farm.day + i;
    const x = 916 + i * 64;
    const ev = eventOf(d);
    ctx.fillStyle = i === 0 ? '#ffd94d' : ev ? '#ffe3b3' : '#f3ead2';
    rr(ctx, x, 530, 58, 38, 8); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'Day ' + dayOfSeason(d), x + 29, 542, 14, '#3d2a16', 'center', '900');
    const label = ev ? ev.name.replace('Harvest ', '') : weatherOf(d);
    text(ctx, label, x + 29, 559, 12, '#8a5a14', 'center', '900');
  }
  // farm ledger: the artisan bookkeeping, always in step with the game
  text(ctx, 'Ledger — earned ' + farm.earned + 'c • orders ' +
    farm.ledger.ordersFilled + '/9 • crafted ' + farm.ledger.goodsCrafted,
    916, 582, 13.5, '#4a3418', 'left', '900');
  text(ctx, 'Rotation +' + farm.ledger.rotationBonuses +
    ' • harvested ' + farm.ledger.cropsHarvested +
    ' • Forge tier ' + forgeTier(farm) + '/3',
    916, 598, 13, '#6a543a', 'left', '800');
}

function drawHud(ctx, farm) {
  ctx.fillStyle = 'rgba(58,38,18,0.92)'; ctx.fillRect(0, 0, W, 88);
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(0, 88, W, 4);
  text(ctx, '🌻 SUNPATCH HOLLOW', 28, 25, 27, '#fff6df', 'left', '900');
  text(ctx, 'Terraced artisan farm • delta canal sluice • forge tier ' +
    forgeTier(farm) + '/3', 28, 49, 14, '#ffd94d', 'left', '900');
  const ev = eventOf(farm.day);
  text(ctx, 'Day ' + farm.day + ' • ' + seasonOf(farm.day) + ' ' + dayOfSeason(farm.day) +
    '/10 • ' + weatherOf(farm.day) + (ev ? ' • ' + ev.name : ''),
    28, 72, 17, '#ffe3b3', 'left', '800');
  text(ctx, '🪙 ' + farm.coins + ' coins', 470, 32, 26, '#ffd94d', 'left', '900');
  text(ctx, 'Goal: earn ' + GOAL_COINS + '  (' + farm.earned + '/' + GOAL_COINS + ')',
    470, 66, 17, '#ffe3b3', 'left', '700');
  // energy bar
  text(ctx, '⚡ Energy', 740, 30, 18, '#fff6df', 'left', '800');
  ctx.fillStyle = '#5c4633'; rr(ctx, 740, 46, 210, 20, 10); ctx.fill();
  ctx.fillStyle = farm.energy > 6 ? '#7ec850' : '#e2574c';
  rr(ctx, 743, 49, 204 * Math.max(0, farm.energy) / maxEnergy(farm), 14, 7); ctx.fill();
  text(ctx, farm.energy + '/' + maxEnergy(farm), 845, 57, 15, '#fff', 'center', '900');
  for (const b of buttons(farm).slice(0, 2)) {
    ctx.fillStyle = b.id === 'sleep' ? '#3a6bc2' : '#e08a2e';
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = '#fff6df'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2, 19, '#ffffff', 'center', '900');
  }
  // message ribbon
  ctx.fillStyle = 'rgba(255,246,223,0.95)';
  rr(ctx, 56, 104, 820, 40, 20); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, farm.message, 80, 125, 19, '#4a3418', 'left', '800');
  text(ctx, 'WASD walk • Click / Space work • 16 seed keys • B shop • N sleep',
    56, 164, 17, '#fffbe8', 'left', '800');
  if (farm.toastT > 0) {
    panel(ctx, 340, 150, 600, 58, '#fff3a0');
    text(ctx, farm.toast, 640, 180, 20, '#6a4a00', 'center', '900');
  }
}

function cropIcon(ctx, crop, x, y, s) {
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x, y + 16 * s); ctx.lineTo(x, y - 6 * s); ctx.stroke();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath(); ctx.ellipse(x - 10 * s, y + 2 * s, 11 * s, 5 * s, -0.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 10 * s, y + 2 * s, 11 * s, 5 * s, 0.6, 0, 7); ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath(); ctx.arc(x, y - 13 * s, 10 * s, 0, 7); ctx.fill();
  if (crop.id === 'sunflower') {
    ctx.fillStyle = crop.accent;
    ctx.beginPath(); ctx.arc(x, y - 13 * s, 5 * s, 0, 7); ctx.fill();
  }
}

function drawInventory(ctx, farm) {
  panel(ctx, 40, 612, 1200, 100, 'rgba(255,246,223,0.97)');
  text(ctx, 'Seeds — 16 crops, 4 per season • H = heirloom (+50% sell, +1 yield)', 48, 626, 15, '#8a6a45', 'left', '900');
  CROPS.forEach((crop, i) => {
    const x = 48 + i * 50, y = 636;
    ctx.fillStyle = farm.selectedSeed === i ? '#ffe9a8' : '#fffdf4';
    rr(ctx, x, y, 46, 68, 9); ctx.fill();
    ctx.strokeStyle = farm.selectedSeed === i ? '#e08a2e' : '#c9a86a';
    ctx.lineWidth = farm.selectedSeed === i ? 4 : 2; ctx.stroke();
    cropIcon(ctx, crop, x + 23, y + 19, 0.62);
    text(ctx, String(i + 1), x + 8, y + 9, 10, '#b8860b', 'center', '900');
    if (isHeirloom(crop)) {
      ctx.fillStyle = '#b8860b'; ctx.beginPath();
      ctx.arc(x + 38, y + 9, 8, 0, 7); ctx.fill();
      text(ctx, 'H', x + 38, y + 10, 10, '#fffbe8', 'center', '900');
    }
    text(ctx, crop.short, x + 23, y + 42, 9.5, '#3d2a16', 'center', '900');
    text(ctx, 'x' + farm.seeds[crop.id] + ' • ' + crop.days + 'd', x + 23, y + 58, 10, '#6a7a4a', 'center', '800');
  });
  // harvest basket summary: crops, animal produce and kitchen goods
  text(ctx, 'Harvest basket', 856, 626, 15, '#8a6a45', 'left', '900');
  const cropTotal = CROPS.reduce((s, c) => s + farm.harvest[c.id], 0);
  const produceTotal = ANIMALS.reduce((s, a) => s + farm.harvest[a.product], 0);
  const goodsTotal = GOODS.reduce((s, g) => s + farm.harvest[g.id], 0);
  const kinds = Object.values(farm.harvest).filter((n) => n > 0).length;
  text(ctx, 'Crops x' + cropTotal + ' • Produce x' + produceTotal, 856, 648, 14, '#3d2a16', 'left', '900');
  text(ctx, 'Kitchen goods x' + goodsTotal + ' • ' + kinds + ' kinds', 856, 670, 14, '#3d2a16', 'left', '900');
  const openOrders = ORDERS.filter((o) => !farm.ordersDone[o.id]).length;
  text(ctx, openOrders + ' village orders open (B)', 856, 692, 13, '#8a5a14', 'left', '900');
  const sellBtn = buttons(farm)[2];
  ctx.fillStyle = '#4da33c'; rr(ctx, sellBtn.x, sellBtn.y, sellBtn.w, sellBtn.h, 12); ctx.fill();
  ctx.strokeStyle = '#2f6d24'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'Sell harvest', sellBtn.x + sellBtn.w / 2, sellBtn.y + 20, 19, '#fff', 'center', '900');
  let value = 0;
  for (const id of Object.keys(farm.harvest)) value += farm.harvest[id] * sellPrice(farm, id);
  text(ctx, 'worth ' + value + 'c today', sellBtn.x + sellBtn.w / 2, sellBtn.y + 42, 15, '#eaffd8', 'center', '800');
  text(ctx, 'hoe • can' + (farm.upgrades.can ? ' wide' : '') +
    (farm.upgrades.gates ? ' • gates' : ''),
    sellBtn.x + sellBtn.w / 2, 704, 12, '#6a543a', 'center', '800');
}

function buyButton(ctx, farm, id, label) {
  const b = buttons(farm).find((x) => x.id === id);
  if (!b) return;
  ctx.fillStyle = '#e08a2e'; rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = '#a85f14'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, b.x + b.w / 2, b.y + b.h / 2, 16, '#fff', 'center', '900');
}

function drawShop(ctx, farm) {
  ctx.fillStyle = 'rgba(40,26,12,0.45)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, SHOP.x, SHOP.y, SHOP.w, SHOP.h, '#fff6df');
  text(ctx, '🛒 Village shop + artisan kitchen + 3-tier forge + orders', 64, 92, 27, '#3d2a16', 'left', '900');
  text(ctx, '🪙 ' + farm.coins + ' coins', 1152, 92, 23, '#b8860b', 'right', '900');
  text(ctx, '✕', 1206, 92, 26, '#8a3226', 'center', '900');
  text(ctx, 'Seeds — 16 crops (H = heirloom)', 64, 126, 16, '#8a6a45', 'left', '900');
  text(ctx, 'Animals — 8 species', 356, 126, 17, '#8a6a45', 'left', '900');
  text(ctx, 'Upgrades — 16', 648, 126, 17, '#8a6a45', 'left', '900');
  text(ctx, 'Village orders — 9', 940, 126, 17, '#8a6a45', 'left', '900');
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2;
  for (const hx of [64, 356, 648, 940]) {
    ctx.beginPath(); ctx.moveTo(hx, 138); ctx.lineTo(hx + 276, 138); ctx.stroke();
  }
  CROPS.forEach((crop, i) => {
    const p = shopSeedPos(i);
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(201,168,106,0.16)';
      rr(ctx, p.x - 4, p.y - 2, 284, 29, 8); ctx.fill(); }
    cropIcon(ctx, crop, p.x + 16, p.y + 13, 0.66);
    text(ctx, crop.name, p.x + 36, p.y + 7, 15, '#3d2a16', 'left', '900');
    text(ctx, crop.days + 'd ' + crop.season + (isHeirloom(crop) ? ' H' : '') +
      ' sells ' + sellPrice(farm, crop.id) + 'c x' + farm.seeds[crop.id],
      p.x + 36, p.y + 22, 11, '#6a4a26', 'left', '800');
    buyButton(ctx, farm, 'buySeed' + i, seedCost(farm, crop) + 'c');
  });
  const animalIcon = { chicken: '🐔 ', duck: '🦆 ', sheep: '🐑 ', goat: '🐐 ',
    pig: '🐷 ', cow: '🐄 ', goose: '🪿 ', rabbit: '🐰 ' };
  ANIMALS.forEach((a, i) => {
    const p = shopAnimalPos(i);
    text(ctx, animalIcon[a.id] + a.name, p.x, p.y + 10, 17, '#3d2a16', 'left', '900');
    text(ctx, a.product + ' ' + a.sell + 'c/day own ' +
      farm.animals[a.id] + '/' + animalCap(farm, a),
      p.x, p.y + 28, 12, '#6a4a26', 'left', '800');
    buyButton(ctx, farm, 'buyAnimal' + i, a.cost + 'c');
  });
  text(ctx, 'Artisan kitchen — 6 goods', 356, 458, 16, '#8a6a45', 'left', '900');
  GOODS.forEach((g, i) => {
    const p = shopGoodPos(i);
    text(ctx, g.name, p.x, p.y + 6, 14, '#3d2a16', 'left', '900');
    text(ctx, g.needs.map(itemName).join(' + ') + ' → ' +
      sellPrice(farm, g.id) + 'c own x' + farm.harvest[g.id],
      p.x, p.y + 21, 11, '#6a4a26', 'left', '800');
    buyButton(ctx, farm, 'craftGood' + i, 'Craft');
  });
  UPGRADES.forEach((u, i) => {
    const p = shopUpgradePos(i);
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(201,168,106,0.16)';
      rr(ctx, p.x - 4, p.y - 2, 284, 29, 8); ctx.fill(); }
    text(ctx, u.name, p.x, p.y + 7, 14.5, '#3d2a16', 'left', '900');
    text(ctx, u.blurb, p.x, p.y + 22, 11, '#6a4a26', 'left', '800');
    buyButton(ctx, farm, 'buyUpgrade' + i, farm.upgrades[u.id] ? 'Owned' : u.cost + 'c');
  });
  ORDERS.forEach((o, i) => {
    const p = shopOrderPos(i);
    const done = farm.ordersDone[o.id];
    text(ctx, o.buyer, p.x, p.y + 10, 16, done ? '#9a8a6a' : '#3d2a16', 'left', '900');
    text(ctx, o.qty + ' ' + itemName(o.item) + ' → ' + orderReward(farm, o) + 'c',
      p.x, p.y + 30, 13, '#8a6a45', 'left', '800');
    text(ctx, 'have x' + (farm.harvest[o.item] || 0), p.x, p.y + 47, 12, '#6a7a4a', 'left', '800');
    buyButton(ctx, farm, 'fillOrder' + i, done ? 'Filled' : 'Deliver');
  });
  // 3-tier forge strip: owned tiers ticked, next tier buyable in order
  ctx.fillStyle = 'rgba(138,90,51,0.14)'; rr(ctx, 60, 642, 1160, 40, 10); ctx.fill();
  text(ctx, '🔨 Forge', 72, 662, 16, '#3d2a16', 'left', '900');
  FORGE_TIERS.forEach((t, i) => {
    const owned = forgeTier(farm) >= t.tier;
    const x = 150 + i * 300;
    ctx.fillStyle = owned ? '#4da33c' : '#c9b48a';
    rr(ctx, x, 650, 34, 24, 8); ctx.fill();
    text(ctx, 'T' + t.tier, x + 17, 663, 14, '#fff', 'center', '900');
    text(ctx, t.name + (owned ? ' ✓' : '') + ' ' + t.short,
      x + 42, 662, 13.5, owned ? '#2f6d24' : '#6a543a', 'left', '900');
  });
  const next = nextForgeTier(farm);
  buyButton(ctx, farm, 'buyForge', next ? 'Build ' + next.cost + 'c' : 'Master ✓');
  text(ctx, 'Farm ledger — earned ' + farm.earned + 'c • orders filled ' +
    farm.ledger.ordersFilled + '/9 • goods crafted ' + farm.ledger.goodsCrafted +
    ' • rotation +' + farm.ledger.rotationBonuses + ' • forge tier ' + forgeTier(farm) + '/3',
    64, 695, 12.5, '#4a3418', 'left', '900');
}

function drawSummary(ctx, farm) {
  // light night tint only: the terraces, pen and basket stay visible
  ctx.fillStyle = 'rgba(30,24,60,0.38)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff6c9';
  for (let i = 0; i < 60; i++) {
    ctx.beginPath();
    ctx.arc((i * 211) % W, (i * 83) % 260, 2, 0, 7); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(1186, 150, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(30,24,60,0.85)';
  ctx.beginPath(); ctx.arc(1172, 141, 26, 0, 7); ctx.fill();
  panel(ctx, 96, 186, 404, 352, '#fff6df');
  text(ctx, '🌙 ' + farm.summary.title, 298, 222, 30, '#3d2a16', 'center', '900');
  farm.summary.lines.forEach((line, i) => {
    text(ctx, line, 298, 256 + i * 26, 15.5, '#5c4633', 'center', '800');
  });
  const b = buttons(farm).find((x) => x.id === 'closeSummary');
  ctx.fillStyle = '#4da33c'; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
  text(ctx, 'Start Day ' + farm.day + ' ☀', b.x + b.w / 2, b.y + 27, 21, '#fff', 'center', '900');
}

export function draw(ctx, farm, hover) {
  drawSky(ctx, farm);
  drawBarnAndTrees(ctx, farm);
  drawField(ctx, farm, hover);
  drawAnimals(ctx, farm);
  drawCalendar(ctx, farm);
  drawFarmer(ctx, farm);
  for (const p of farm.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHud(ctx, farm);
  drawInventory(ctx, farm);
  for (const fl of farm.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - fl.t / 1.4);
    text(ctx, fl.text, fl.x, fl.y - fl.t * 42, 22, fl.colour, 'center', '900');
  }
  ctx.globalAlpha = 1;
  if (farm.panel === 'shop') drawShop(ctx, farm);
  if (farm.summary) drawSummary(ctx, farm);
}
