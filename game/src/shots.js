// Sunpatch Hollow — screenshot presets (?shot=cover|play|shop|night):
// real game states, every terrace planted, every inventory stocked,
// all 8 animal species in the pen — no locked plots, no x0 rows.
import { CROPS, GOODS } from './config.js';

function setPlot(farm, col, row, state, crop, age, watered, rotated) {
  const p = farm.plots.find((q) => q.col === col && q.row === row);
  p.state = state; p.crop = crop || null; p.age = age || 0; p.watered = !!watered;
  p.rotated = !!rotated;
  p.lastCrop = rotated ? 'turnip' : crop;
}

// Fill all 40 plots: each of the 16 crops appears, across all five
// growth stages (Seed, Sprout, Growing, Budding, Ripe), watered in a
// downhill pattern, half of them carrying the rotation bonus.
function plantAllTerraces(farm, offset) {
  const stageAge = (crop, k) =>
    [crop.days, Math.ceil(crop.days * 0.75), Math.ceil(crop.days / 2),
     Math.max(1, Math.ceil(crop.days / 4)), 0][k % 5];
  let n = offset;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 8; c++) {
      const crop = CROPS[n % CROPS.length];
      setPlot(farm, c, r, 'growing', crop.id, stageAge(crop, n),
        (c + r) % 3 === 0, (c + r) % 2 === 0);
      n++;
    }
  }
}

function stockEverything(farm, seedBase, harvestBase) {
  farm.seeds = Object.fromEntries(CROPS.map((c, i) => [c.id, seedBase + (i % 4)]));
  farm.harvest = {
    ...Object.fromEntries(CROPS.map((c) => [c.id, 1])),
    ...Object.fromEntries(GOODS.map((g) => [g.id, 1])),
    Egg: 3 + harvestBase, 'Duck egg': 1 + harvestBase, Wool: harvestBase,
    Cheese: 1 + harvestBase, Truffle: 1, Milk: 2 + harvestBase,
    Feather: 1 + harvestBase, Fur: harvestBase,
  };
  farm.animals = { chicken: 2, duck: 2, sheep: 2, goat: 2,
                   pig: 2, cow: 2, goose: 2, rabbit: 1 };
}

export function applyShot(farm, name) {
  if (name === 'cover' || name === 'shop' || name === 'night') {
    // Day 18 = Summer 8/10; festival on day 20 (Summer 10/10).
    farm.day = 18; farm.coins = 386; farm.energy = 22; farm.earned = 1320;
    for (const id of ['land', 'can', 'boots', 'seedclub', 'compost',
                      'hearty', 'gates', 'beehive', 'kitchen',
                      'contracts']) farm.upgrades[id] = true;
    farm.ordersDone.o2 = true; farm.forgeTier = 2;
    farm.ledger = { goodsCrafted: 6, ordersFilled: 1, cropsHarvested: 74,
                    rotationBonuses: 7 };
    stockEverything(farm, 3, 1);
    plantAllTerraces(farm, 0);
    farm.farmer.x = 470; farm.farmer.y = 452; farm.farmer.dir = 1;
    farm.farmer.swing = 0.55;
    farm.selectedSeed = 3;
    farm.message = 'Summer terraces — delta canal fanning downhill, forge tier 2, festival in 2 days!';
    if (name === 'shop') {
      farm.panel = 'shop';
      farm.message = 'Plan ahead: festival sunflowers, market-day harvests.';
    }
    if (name === 'night') {
      // The morning after: Day 19 = Summer 9/10, produce added overnight,
      // so the basket is worth more than on the cover.
      farm.day = 19; farm.energy = 28;
      farm.harvest.Egg += 2; farm.harvest['Duck egg'] += 2; farm.harvest.Wool += 2;
      farm.harvest.Cheese += 2; farm.harvest.Truffle += 2; farm.harvest.Milk += 2;
      farm.harvest.Feather += 2; farm.harvest.Fur += 1;
      farm.summary = {
        title: 'Day 18 done',
        lines: [
          '31 crops grew, 9 ready to harvest!',
          'Animals: +2 Egg, +2 Duck egg, +2 Wool.',
          'Animals: +2 Cheese, +2 Truffle, +2 Milk.',
          'Animals: +2 Feather, +1 Fur.',
          'Day 19 • Summer 9/10 — Sunny.',
          'Tomorrow: Harvest Festival (sunflowers x2).',
          'Ledger: orders 1/9 • crafted 6 • forge tier 2/3.',
        ],
      };
      farm.message = 'Sleep well — tomorrow the festival buyers arrive.';
    }
  } else if (name === 'play') {
    // Day 28 = Autumn 8/10: pumpkins and grapes ripe, festival in 2 days.
    farm.day = 28; farm.coins = 442; farm.energy = 19; farm.earned = 1760;
    for (const id of ['land', 'can', 'boots', 'sprinkler', 'basket',
                      'compost', 'gates', 'sharptools', 'bigpen',
                      'waterwheel', 'greenhouse', 'kitchen',
                      'contracts']) farm.upgrades[id] = true;
    farm.ordersDone.o2 = true; farm.ordersDone.o5 = true; farm.forgeTier = 3;
    farm.ledger = { goodsCrafted: 9, ordersFilled: 2, cropsHarvested: 118,
                    rotationBonuses: 11 };
    stockEverything(farm, 2, 2);
    plantAllTerraces(farm, 5);
    farm.farmer.x = 560; farm.farmer.y = 470; farm.farmer.dir = 1;
    farm.farmer.swing = 0.6;
    farm.selectedSeed = 6;
    farm.message = 'Autumn harvest — heirloom grapes ripe, Master forge lit, festival in 2 days!';
  }
  return farm;
}
