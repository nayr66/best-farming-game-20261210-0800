// Sunpatch Hollow — farm state and rules: plots, crops, animals,
// money, energy, weather, calendar and the end-of-day loop.
import { CROPS, ANIMALS, UPGRADES, ORDERS, GOODS, SEASONS, DAYS_PER_SEASON,
         WEATHERS, CALENDAR_EVENTS, GROWTH_STAGES, GOAL_COINS, START_COINS,
         START_ENERGY } from './config.js';
import { forgeTier, forgeGoodsBonus } from './forge.js';
import { isHeirloom, heirloomPriceBonus, heirloomYieldBonus } from './heirloom.js';
import { deltaTargets } from './canal.js';

export { buyForge, forgeTier } from './forge.js';
export { isHeirloom } from './heirloom.js';

export const COLS = 8;
export const ROWS = 5;

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % 4];
}
export function dayOfSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
export function weatherOf(day) {
  if (dayOfSeason(day) === 6) return 'Rain';
  return WEATHERS[(day * 7 + 3) % WEATHERS.length];
}
export function eventOf(day) {
  return CALENDAR_EVENTS[dayOfSeason(day)] || null;
}

export function newFarm() {
  const plots = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      plots.push({
        col: c, row: r,
        state: r >= 3 ? 'locked' : 'grass', // grass | tilled | growing | locked
        crop: null, age: 0, watered: false, bounce: 0,
        lastCrop: null, rotated: false, // crop rotation memory per plot
      });
    }
  }
  return {
    day: 1, coins: START_COINS, energy: START_ENERGY, earned: 0,
    plots,
    seeds: Object.fromEntries(CROPS.map((c) => [c.id, c.id === 'turnip' ? 6 : c.id === 'carrot' ? 4 : c.id === 'tomato' ? 3 : 0])),
    harvest: Object.fromEntries([...CROPS.map((c) => [c.id, 0]),
      ...ANIMALS.map((a) => [a.product, 0]),
      ...GOODS.map((g) => [g.id, 0])]),
    animals: Object.fromEntries(ANIMALS.map((a) => [a.id, a.id === 'chicken' ? 2 : a.id === 'duck' ? 1 : 0])),
    upgrades: Object.fromEntries(UPGRADES.map((u) => [u.id, false])),
    ordersDone: Object.fromEntries(ORDERS.map((o) => [o.id, false])),
    // Farm ledger counters, shown on the calendar panel and in the shop.
    ledger: { goodsCrafted: 0, ordersFilled: 0, cropsHarvested: 0,
              rotationBonuses: 0 },
    forgeTier: 0, // 3-tier artisan forge chain, bought in order
    selectedSeed: 0, tool: 'hoe',
    farmer: { x: 330, y: 470, dir: 1, walk: 0, swing: 0, targetX: null, targetY: null },
    message: 'Click a grass plot to till it, then plant your seeds!',
    toast: '', toastT: 0, panel: null, summary: null, won: false,
    particles: [], floaters: [], time: 0,
  };
}

export function cropById(id) { return CROPS.find((c) => c.id === id); }

// Five growth stages: Seed -> Sprout -> Growing -> Budding -> Ripe,
// spread evenly over the crop's grow time.
export function stageOf(plot) {
  const crop = cropById(plot.crop);
  if (!crop || plot.age <= 0) return 0;
  if (plot.age >= crop.days) return GROWTH_STAGES.length - 1;
  return Math.min(GROWTH_STAGES.length - 2,
    1 + Math.floor((plot.age / crop.days) * (GROWTH_STAGES.length - 2)));
}
export function stageName(plot) { return GROWTH_STAGES[stageOf(plot)]; }

// Hearty breakfast raises the daily energy cap from 20 to 28.
export function maxEnergy(farm) {
  return START_ENERGY + (farm.upgrades.hearty ? 8 : 0);
}
// Seed club card knocks 25% off every seed price.
export function seedCost(farm, crop) {
  return farm.upgrades.seedclub ? Math.ceil(crop.seedCost * 0.75) : crop.seedCost;
}

function spendEnergy(farm, n) {
  if (farm.energy < n) {
    farm.message = 'Out of energy — press N or click Sleep to end the day.';
    return false;
  }
  farm.energy -= n;
  return true;
}

export function addFloater(farm, x, y, text, colour) {
  farm.floaters.push({ x, y, text, colour: colour || '#fff7d6', t: 0 });
}
export function burst(farm, x, y, colour, n) {
  for (let i = 0; i < (n || 10); i++) {
    farm.particles.push({
      x, y, vx: (Math.random() - 0.5) * 160, vy: -40 - Math.random() * 120,
      t: 0, life: 0.6 + Math.random() * 0.5, colour,
    });
  }
}

// One click / Space press on a plot: till -> plant -> water -> harvest.
export function workPlot(farm, plot, px, py) {
  farm.farmer.swing = 1;
  farm.farmer.dir = px >= farm.farmer.x ? 1 : -1;
  if (plot.state === 'locked') {
    farm.message = 'Locked land — buy "New field row" in the shop (B).';
    return;
  }
  if (plot.state === 'grass') {
    if (!spendEnergy(farm, 1)) return;
    plot.state = 'tilled';
    burst(farm, px, py, '#8a5a33', 8);
    farm.message = 'Tilled! Click again to plant ' + CROPS[farm.selectedSeed].name + '.';
    return;
  }
  if (plot.state === 'tilled') {
    const crop = CROPS[farm.selectedSeed];
    if (farm.seeds[crop.id] <= 0) {
      farm.message = 'No ' + crop.name + ' seeds — buy more in the shop (B).';
      return;
    }
    if (!spendEnergy(farm, 1)) return;
    farm.seeds[crop.id]--;
    // Crop rotation: planting a different crop than this plot grew
    // last time rests the soil and pays +1 yield at harvest.
    plot.rotated = !!plot.lastCrop && plot.lastCrop !== crop.id;
    plot.state = 'growing'; plot.crop = crop.id; plot.age = 0; plot.watered = false;
    burst(farm, px, py, '#7ec850', 6);
    farm.message = crop.name + ' planted' +
      (plot.rotated ? ' — rotation bonus +1 yield!' : '. Click to water it.');
    return;
  }
  if (plot.state === 'growing') {
    const crop = cropById(plot.crop);
    if (plot.age >= crop.days) {
      if (!farm.upgrades.sharptools && !spendEnergy(farm, 1)) return;
      // rich compost +1; bee hive +1 more on berry/vine crops
      const yieldN = 1 + (farm.upgrades.compost ? 1 : 0) +
        (plot.rotated ? 1 : 0) + heirloomYieldBonus(crop) +
        (farm.upgrades.beehive && ['strawberry', 'tomato', 'grape', 'apple', 'pepper'].includes(crop.id) ? 1 : 0);
      farm.harvest[crop.id] += yieldN;
      farm.ledger.cropsHarvested += yieldN;
      if (plot.rotated) farm.ledger.rotationBonuses++;
      plot.lastCrop = crop.id; plot.rotated = false;
      plot.state = 'tilled'; plot.crop = null; plot.age = 0; plot.watered = false;
      burst(farm, px, py - 10, crop.fruit, 14);
      addFloater(farm, px, py - 34, '+' + yieldN + ' ' + crop.name, '#fff7d6');
      farm.message = 'Harvested ' + crop.name + (isHeirloom(crop) ? ' (heirloom +1)' : '') + '! Sell it from the shop (B).';
      return;
    }
    if (plot.watered) {
      farm.message = crop.name + ' (' + stageName(plot) + ') is watered — it grows overnight. (' +
        plot.age + '/' + crop.days + ' days)';
      return;
    }
    if (!spendEnergy(farm, 1)) return;
    // Terraces: water only flows downhill, so watering a plot also
    // wets the growing plot directly below it on the next bench.
    // channel gates: 2 benches down; waterwheel: every bench below
    const reach = farm.upgrades.waterwheel ? 4 : farm.upgrades.gates ? 2 : 1;
    const downhill = farm.plots.filter((p) => p.col === plot.col &&
      p.row > plot.row && p.row <= plot.row + reach &&
      p.state === 'growing' && !p.watered);
    const wide = farm.upgrades.can
      ? farm.plots.filter((p) => p.state === 'growing' && !p.watered &&
          Math.abs(p.col - plot.col) + Math.abs(p.row - plot.row) <= 1)
      : [];
    // delta canal: branches fan sideways as the water drops a bench
    const delta = deltaTargets(farm, plot);
    const targets = [...new Set([plot, ...downhill, ...delta, ...wide])];
    for (const p of targets) { p.watered = true; p.bounce = 1; }
    burst(farm, px, py - 16, '#6ec6ff', 12);
    farm.message = 'Watered' + (targets.length > 1
      ? ' ' + targets.length + ' plots — delta canal fanned it downhill'
      : '') + '. Sleep (N) and it will grow.';
  }
}

export function itemName(id) {
  const crop = cropById(id);
  if (crop) return crop.name;
  const good = GOODS.find((g) => g.id === id);
  return good ? good.name : id;
}

export function sellPrice(farm, id) {
  const crop = cropById(id);
  const good = GOODS.find((g) => g.id === id);
  let price = crop ? crop.sell : good ? good.sell
    : (ANIMALS.find((a) => a.product === id) || {}).sell || 0;
  const ev = eventOf(farm.day);
  // glass greenhouse: every crop counts as in-season, all year
  if (crop && (crop.season === seasonOf(farm.day) || farm.upgrades.greenhouse)) {
    price = Math.round(price * 1.25);
  }
  if (crop) price = Math.round(price * heirloomPriceBonus(crop)); // heirloom +50%
  if (good && farm.upgrades.kitchen) price = Math.round(price * 1.5);
  if (good) price = Math.round(price * forgeGoodsBonus(farm)); // forge tier bonus
  if (ev && ev.name === 'Market Day') price = Math.round(price * 1.5);
  if (ev && ev.name === 'Harvest Festival' && id === 'sunflower') price *= 2;
  if (farm.upgrades.basket) price = Math.round(price * 1.2); // market basket
  return price;
}

export function sellAll(farm) {
  let total = 0;
  for (const id of Object.keys(farm.harvest)) {
    total += farm.harvest[id] * sellPrice(farm, id);
    farm.harvest[id] = 0;
  }
  if (total <= 0) { farm.message = 'Nothing to sell yet — harvest something first!'; return; }
  farm.coins += total; farm.earned += total;
  farm.message = 'Sold everything for ' + total + ' coins!';
  addFloater(farm, 640, 120, '+' + total + ' coins', '#ffd94d');
  if (farm.earned >= GOAL_COINS && !farm.won) {
    farm.won = true;
    farm.toast = 'Goal reached — Sunpatch Hollow is thriving! Keep farming.';
    farm.toastT = 6;
  }
}

export function buySeed(farm, index) {
  const crop = CROPS[index];
  const cost = seedCost(farm, crop);
  if (farm.coins < cost) { farm.message = 'Not enough coins for ' + crop.name + ' seed.'; return; }
  farm.coins -= cost; farm.seeds[crop.id]++;
  farm.message = 'Bought 1 ' + crop.name + ' seed.';
}
export function animalCap(farm, animal) {
  return animal.max + (farm.upgrades.bigpen ? 2 : 0); // bigger pen: +2 each
}
export function buyAnimal(farm, index) {
  const a = ANIMALS[index];
  if (farm.animals[a.id] >= animalCap(farm, a)) { farm.message = 'The pen is full of ' + a.name.toLowerCase() + 's.'; return; }
  if (farm.coins < a.cost) { farm.message = 'Not enough coins for a ' + a.name.toLowerCase() + '.'; return; }
  farm.coins -= a.cost; farm.animals[a.id]++;
  farm.message = 'A new ' + a.name.toLowerCase() + ' joins the farm! It gives ' +
    a.product.toLowerCase() + 's every morning.';
}
export function buyUpgrade(farm, index) {
  const u = UPGRADES[index];
  if (farm.upgrades[u.id]) { farm.message = u.name + ' already owned.'; return; }
  if (farm.coins < u.cost) { farm.message = 'Not enough coins for ' + u.name + '.'; return; }
  farm.coins -= u.cost; farm.upgrades[u.id] = true;
  if (u.id === 'land') {
    for (const p of farm.plots) if (p.state === 'locked') p.state = 'grass';
  }
  if (u.id === 'hearty') farm.energy += 8;
  farm.message = 'Upgrade bought: ' + u.name + ' — ' + u.blurb + '.';
}

// Kitchen: turn two harvest items into one good worth more sold.
export function craftGood(farm, index) {
  const good = GOODS[index];
  const need = {};
  for (const id of good.needs) need[id] = (need[id] || 0) + 1;
  for (const [id, n] of Object.entries(need)) {
    if ((farm.harvest[id] || 0) < n) {
      farm.message = 'Need ' + n + ' ' + itemName(id) + ' for ' + good.name + '.';
      return;
    }
  }
  for (const [id, n] of Object.entries(need)) farm.harvest[id] -= n;
  const crafted = forgeTier(farm) >= 3 ? 2 : 1; // Master forge: +1 bonus good
  farm.harvest[good.id] += crafted;
  farm.ledger.goodsCrafted += crafted;
  farm.message = 'Crafted ' + good.name + (crafted > 1 ? ' x2 (Master forge bonus)' : '') +
    ' — sells for ' + sellPrice(farm, good.id) + 'c.';
  addFloater(farm, 640, 150, '+1 ' + good.name, '#ffd94d');
}

// Village orders: deliver the named harvest for its coin reward;
// the contracts board upgrade raises every reward by half.
export function orderReward(farm, order) {
  return farm.upgrades.contracts ? Math.round(order.reward * 1.5) : order.reward;
}
export function fulfillOrder(farm, index) {
  const order = ORDERS[index];
  if (farm.ordersDone[order.id]) {
    farm.message = order.buyer + "'s order is already filled.";
    return;
  }
  if ((farm.harvest[order.item] || 0) < order.qty) {
    farm.message = order.buyer + ' wants ' + order.qty + ' ' +
      itemName(order.item) + ' — you have ' + (farm.harvest[order.item] || 0) + '.';
    return;
  }
  farm.harvest[order.item] -= order.qty;
  farm.ordersDone[order.id] = true;
  farm.ledger.ordersFilled++;
  const reward = orderReward(farm, order);
  farm.coins += reward; farm.earned += reward;
  farm.message = 'Order filled for ' + order.buyer + ': +' + reward + ' coins!';
  addFloater(farm, 640, 120, '+' + reward + ' coins', '#ffd94d');
  if (farm.earned >= GOAL_COINS && !farm.won) {
    farm.won = true;
    farm.toast = 'Goal reached — Sunpatch Hollow is thriving! Keep farming.';
    farm.toastT = 6;
  }
}

// Sleep: crops grow if watered, animals produce, weather + calendar roll on.
export function endDay(farm) {
  const lines = [];
  let grew = 0, ripe = 0;
  const rainy = weatherOf(farm.day) === 'Rain' || farm.upgrades.sprinkler;
  for (const p of farm.plots) {
    if (p.state !== 'growing') continue;
    if (p.watered || rainy) {
      const crop = cropById(p.crop);
      if (p.age < crop.days) { p.age++; grew++; if (p.age >= crop.days) ripe++; }
    }
    p.watered = false;
  }
  if (grew) lines.push(grew + ' crops grew' + (ripe ? ', ' + ripe + ' ready to harvest!' : '.'));
  const produce = [];
  for (const a of ANIMALS) {
    const n = farm.animals[a.id] || 0;
    if (n) { farm.harvest[a.product] += n; produce.push('+' + n + ' ' + a.product); }
  }
  for (let i = 0; i < produce.length; i += 3) {
    lines.push('Animals: ' + produce.slice(i, i + 3).join(', ') + '.');
  }
  farm.day++;
  farm.energy = maxEnergy(farm);
  const ev = eventOf(farm.day);
  lines.push('Day ' + farm.day + ' \u2022 ' + seasonOf(farm.day) + ' ' + dayOfSeason(farm.day) + '/10 \u2014 ' + weatherOf(farm.day) + '.');
  if (ev) lines.push('Today: ' + ev.name + ' (' + ev.note + ').');
  farm.summary = { title: 'Day ' + (farm.day - 1) + ' done', lines };
  farm.message = 'A new day at Sunpatch Hollow. Water, harvest, plan ahead!';
}
