// Sunpatch Hollow — screenshot presets (?shot=cover|play|shop|night):
// real game states, arranged so each render shows the farm at its best.

function setPlot(farm, col, row, state, crop, age, watered) {
  const p = farm.plots.find((q) => q.col === col && q.row === row);
  p.state = state; p.crop = crop || null; p.age = age || 0; p.watered = !!watered;
}

export function applyShot(farm, name) {
  if (name === 'cover') {
    // A thriving summer farm: every crop, every stage, full basket.
    farm.day = 12; farm.coins = 186; farm.energy = 14; farm.earned = 320;
    farm.upgrades.land = true; farm.upgrades.can = true;
    farm.animals = { chicken: 5, cow: 2 };
    farm.seeds = { turnip: 8, tomato: 6, sunflower: 4, pumpkin: 3 };
    farm.harvest = { turnip: 3, tomato: 5, sunflower: 2, pumpkin: 1, Egg: 6, Milk: 3 };
    const rows = [
      [['tomato', 3], ['tomato', 3], ['sunflower', 4], ['sunflower', 2],
       ['turnip', 2], ['tomato', 1], ['sunflower', 4], ['tomato', 3]],
      [['sunflower', 1], ['tomato', 2], ['pumpkin', 3], ['turnip', 1],
       ['tomato', 3], ['sunflower', 3], ['pumpkin', 5], ['turnip', 2]],
      [['turnip', 0], ['tomato', 0], ['sunflower', 2], ['pumpkin', 2],
       ['turnip', 2], ['tomato', 3], ['sunflower', 4], ['pumpkin', 4]],
      [['pumpkin', 5], ['sunflower', 4], ['tomato', 3], ['turnip', 1],
       ['pumpkin', 1], ['tomato', 2], ['sunflower', 0], ['turnip', 0]],
      [['tomato', 1], ['turnip', 2], ['pumpkin', 3], ['sunflower', 4],
       ['tomato', 3], ['pumpkin', 5], ['turnip', 1], ['sunflower', 2]],
    ];
    rows.forEach((row, r) => row.forEach(([crop, age], c) =>
      setPlot(farm, c, r, 'growing', crop, age, (c + r) % 3 === 0)));
    farm.farmer.x = 470; farm.farmer.y = 452; farm.farmer.dir = 1;
    farm.farmer.swing = 0.55;
    farm.selectedSeed = 1;
    farm.message = 'Summer at Sunpatch Hollow — tomatoes ripe, festival in 2 days!';
  } else if (name === 'play') {
    farm.day = 3; farm.coins = 74; farm.energy = 16; farm.earned = 46;
    farm.animals = { chicken: 3, cow: 0 };
    farm.seeds = { turnip: 4, tomato: 2, sunflower: 1, pumpkin: 0 };
    farm.harvest = { turnip: 2, tomato: 0, sunflower: 0, pumpkin: 0, Egg: 3, Milk: 0 };
    setPlot(farm, 0, 0, 'growing', 'turnip', 2, false);
    setPlot(farm, 1, 0, 'growing', 'turnip', 1, true);
    setPlot(farm, 2, 0, 'growing', 'tomato', 1, true);
    setPlot(farm, 3, 0, 'growing', 'tomato', 0, false);
    setPlot(farm, 4, 0, 'tilled');
    setPlot(farm, 0, 1, 'growing', 'sunflower', 1, true);
    setPlot(farm, 1, 1, 'growing', 'turnip', 0, false);
    setPlot(farm, 2, 1, 'tilled');
    setPlot(farm, 3, 1, 'tilled');
    farm.farmer.x = 300; farm.farmer.y = 400; farm.farmer.swing = 0.6;
    farm.message = 'Market Day! Harvest sells +50% today — sell that basket.';
  } else if (name === 'shop') {
    applyShot(farm, 'cover');
    farm.panel = 'shop';
    farm.message = 'Plan ahead: festival sunflowers, market-day harvests.';
  } else if (name === 'night') {
    applyShot(farm, 'cover');
    farm.day = 13; farm.energy = 20;
    farm.summary = {
      title: 'Day 12 done',
      lines: [
        '18 crops grew, 7 ready to harvest!',
        'Chickens laid 5 eggs.',
        'Cows gave 2 milk.',
        'Day 13 of Summer — Sunny.',
        'Tomorrow: Harvest Festival (sunflowers sell x2).',
      ],
    };
    farm.message = 'Sleep well — tomorrow the festival buyers arrive.';
  }
  return farm;
}
