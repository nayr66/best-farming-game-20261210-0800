# SUNPATCH HOLLOW — Terraced Artisan Farm

A cozy original farming game for the make.fun best-farming-game bounty.
Five stepped terraces fed by a spring gravity sluice and waterwheel,
sixteen crops (four per season) growing through five visible stages
(Seed, Sprout, Growing, Budding, Ripe), crop rotation that pays +1
yield when a plot grows a different crop than last time, eight
labelled animal species, sixteen upgrades, nine village orders, six
artisan kitchen goods, a farm ledger tracking earnings, orders filled,
goods crafted and rotation bonuses, and a 40-day year of four 10-day
seasons. Water only flows downhill through the sluice gates: watering
a plot also wets the growing plot on the bench below it, channel
gates carry it two benches down, and the waterwheel wets every
terrace below.

## How to play
- Walk with WASD or the arrow keys; click anywhere to walk there.
- Click a plot (or stand by it and press Space) to till, plant, water, then harvest.
- The 16 seed keys choose which seed to plant; the seed bar shows
  your numbered inventory of all 16 crops: turnip, strawberry, carrot,
  lettuce, tomato, sunflower, corn, pepper, pumpkin, grape, beet, apple,
  kale, snow pea, cauliflower and cabbage, each with its own season,
  grow time and price.
- Press B for the village shop: 16 seeds, 8 animals (hens, ducks,
  sheep, goats, pigs, cows, geese and rabbits — labelled with live
  counts in the pen — giving eggs, duck eggs, wool, cheese, truffles,
  milk, feathers and fur), 6 artisan kitchen goods to
  craft from two harvest items each (berry jam, harvest soup, pumpkin
  pie, garden salad, apple cider and winter stew), 16 upgrades (new
  field rows, wide watering can, swift boots, sprinkler, seed club
  card, market basket, hearty breakfast, rich compost, channel gates,
  bee hive, sharp tools, bigger pen, waterwheel, glass greenhouse,
  farm kitchen and contracts board) and 9 village orders to deliver
  named harvests for coin rewards.
- Press N or Sleep to end the day: watered crops grow, animals produce,
  weather and calendar events roll on.
- Plan around the calendar panel, which names the next five days in
  full: Market Day pays +50%, the rain front waters everything free,
  and Harvest Festival doubles sunflower prices. The farm ledger
  under it tracks earned coins, orders filled, goods crafted, crops
  harvested and rotation bonuses.
- Every crop passes five growth stages — Seed, Sprout, Growing,
  Budding, Ripe — named in the on-screen legend. Rotate crops: a plot
  planted with a different crop than it grew last time carries an
  R +1 badge and yields one extra at harvest.
- In-season crops sell for +25% (every crop, with the glass
  greenhouse). Kitchen goods sell +50% with the farm kitchen, and
  village orders pay +50% with the contracts board.
- Goal: earn 2500 coins in 40 days.
- The pen holds animals across 8 species, all producing daily.
- Energy limits each day to about twenty actions, so a day ends
  before it drags: till and plant in the morning, water, harvest,
  craft, deliver orders, sell on market days, then sleep.

## Run locally
`node serve.ts` then open http://localhost:8080
Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Source layout
- game/src/config.js — crops, animals, upgrades, orders, goods, calendar tables
- game/src/world.js — farm state and rules, kitchen, orders, end-of-day loop
- game/src/render.js — all drawing: field, farmer, animals, HUD, shop
- game/src/input.js — keyboard and mouse
- game/src/shots.js — screenshot preset states
- game/src/main.js — boot, scaling, game loop

[![make.fun](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/nayr66/best-farming-game-20261210-0800/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/nayr66/best-farming-game-20261210-0800/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800)
