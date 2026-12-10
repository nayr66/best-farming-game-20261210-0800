# Sunpatch Hollow

A cozy original farming game for the make.fun best-farming-game bounty.
Five stepped terraces fed by a spring channel, eight crops (two per
season), three animals, eight upgrades and a 40-day year of four
10-day seasons. Water only flows downhill: watering a plot also wets
the growing plot on the bench below it.

## How to play
- Walk with WASD or the arrow keys; click anywhere to walk there.
- Click a plot (or stand by it and press Space) to till, plant, water, then harvest.
- Number keys 1-8 choose which seed to plant; the seed bar shows your inventory.
  The 8 crops are turnip, strawberry, tomato, sunflower, kale, pumpkin,
  grape and snow pea, each with its own season, grow time and price.
- Press B for the village shop: 8 seeds, 3 animals (chickens, goats and
  cows) and 8 upgrades (new field row, wide watering can, swift boots,
  sprinkler, seed club card, market basket, hearty breakfast, rich compost).
- Press N or Sleep to end the day: watered crops grow, animals produce
  eggs, cheese and milk, weather and calendar events roll on.
- Plan around the calendar: Market Day pays +50%, the rain front waters
  everything free, and Harvest Festival doubles sunflower prices.
- In-season crops sell for +25%. Goal: earn 500 coins in 40 days.
- Energy limits each day to about twenty actions, so a day ends
  before it drags: till and plant in the morning, water, harvest,
  sell on market days, then sleep and watch everything grow.

## Run locally
`node serve.ts` then open http://localhost:8080
Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Source layout
- game/src/config.js — crops, animals, upgrades, calendar tables
- game/src/world.js — farm state and rules, end-of-day loop
- game/src/render.js — all drawing: field, farmer, animals, HUD, shop
- game/src/input.js — keyboard and mouse
- game/src/shots.js — screenshot preset states
- game/src/main.js — boot, scaling, game loop

[![make.fun](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/nayr66/best-farming-game-20261210-0800/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/nayr66/best-farming-game-20261210-0800/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800)
