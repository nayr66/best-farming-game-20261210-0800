# Sunpatch Hollow

A cozy original farming game for the make.fun best-farming-game bounty.

## How to play
- Walk with WASD or the arrow keys; click anywhere to walk there.
- Click a plot (or stand by it and press Space) to till, plant, water, then harvest.
- Number keys 1-4 choose which seed to plant; the seed bar shows your inventory.
- Press B for the village shop: seeds, chickens, cows and upgrades
  (new field row, wide watering can, swift boots, sprinkler).
- Press N or Sleep to end the day: watered crops grow, animals produce
  eggs and milk, weather and calendar events roll on.
- Plan around the calendar: Market Day pays +50%, the rain front waters
  everything free, and Harvest Festival doubles sunflower prices.
- In-season crops sell for +25%. Goal: earn 500 coins.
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
