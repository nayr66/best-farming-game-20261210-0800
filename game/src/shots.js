// Sunpatch Hollow — screenshot presets (?shot=cover|play|shop|night):
// real game states, every terrace planted, every inventory stocked,
// all 6 animal species in the pen — no locked plots, no x0 rows.
import { CROPS } from './config.js';

function setPlot(farm, col, row, state, crop, age, watered) {
  const p = farm.plots.find((q) => q.col === col && q.row === row);
  p.state = state; p.crop = crop || null; p.age = age || 0; p.watered = !!watered;
}

// Fill all 40 plots: each of the 12 crops appears, at seed / sprout /
// growing / ripe stages, watered in a downhill pattern.
function plantAllTerraces(farm, offset) {
  const stageAge = (crop, k) => [crop.days, Math.max(1, crop.days - 1), crop.days, 1][k % 4];
  let n = offset;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 8; c++) {
      const crop = CROPS[n % CROPS.length];
      setPlot(farm, c, r, 'growing', crop.id, stageAge(crop, n), (c + r) % 3 === 0);
      n++;
    }
  }
}

function stockEverything(farm, seedBase, harvestBase) {
  farm.seeds = Object.fromEntries(CROPS.map((c, i) => [c.id, seedBase + (i % 4)]));
  farm.harvest = {
    ...Object.fromEntries(CROPS.map((c) => [c.id, 1])),
    Egg: 2 + harvestBase, 'Duck egg': 1 + harvestBase, Wool: harvestBase,
    Cheese: 1 + harvestBase, Truffle: 1, Milk: 1 + harvestBase,
  };
  farm.animals = { chicken: 4, duck: 3, sheep: 2, goat: 2, pig: 2, cow: 2 };
}

export function applyShot(farm, name) {
  if (name === 'cover' || name === 'shop' || name === 'night') {
    // Day 18 = Summer 8/10; festival on day 20 (Summer 10/10).
    farm.day = 18; farm.coins = 264; farm.energy = 22; farm.earned = 780;
    for (const id of ['land', 'can', 'boots', 'seedclub', 'compost',
                      'hearty', 'gates', 'beehive']) farm.upgrades[id] = true;
    stockEverything(farm, 3, 1);
    plantAllTerraces(farm, 0);
    farm.farmer.x = 470; farm.farmer.y = 452; farm.farmer.dir = 1;
    farm.farmer.swing = 0.55;
    farm.selectedSeed = 3;
    farm.message = 'Summer on the terraces — channel running downhill, festival in 2 days!';
    if (name === 'shop') {
      farm.panel = 'shop';
      farm.message = 'Plan ahead: festival sunflowers, market-day harvests.';
    }
    if (name === 'night') {
      // The morning after: Day 19 = Summer 9/10, produce added overnight,
      // so the basket is worth more than on the cover.
      farm.day = 19; farm.energy = 28;
      farm.harvest.Egg += 4; farm.harvest['Duck egg'] += 3; farm.harvest.Wool += 2;
      farm.harvest.Cheese += 2; farm.harvest.Truffle += 2; farm.harvest.Milk += 2;
      farm.summary = {
        title: 'Day 18 done',
        lines: [
          '31 crops grew, 9 ready to harvest!',
          'Animals: +4 Egg, +3 Duck egg, +2 Wool.',
          'Animals: +2 Cheese, +2 Truffle, +2 Milk.',
          'Day 19 • Summer 9/10 — Sunny.',
          'Tomorrow: Harvest Festival',
          '(sunflowers sell x2).',
        ],
      };
      farm.message = 'Sleep well — tomorrow the festival buyers arrive.';
    }
  } else if (name === 'play') {
    // Day 28 = Autumn 8/10: pumpkins and grapes ripe, festival in 2 days.
    farm.day = 28; farm.coins = 318; farm.energy = 19; farm.earned = 1040;
    for (const id of ['land', 'can', 'boots', 'sprinkler', 'basket',
                      'compost', 'gates', 'sharptools', 'bigpen']) farm.upgrades[id] = true;
    stockEverything(farm, 2, 2);
    plantAllTerraces(farm, 5);
    farm.farmer.x = 560; farm.farmer.y = 470; farm.farmer.dir = 1;
    farm.farmer.swing = 0.6;
    farm.selectedSeed = 6;
    farm.message = 'Autumn harvest — pumpkins ripe, festival in 2 days!';
  }
  return farm;
}
