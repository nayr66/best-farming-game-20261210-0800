// Sunpatch Hollow — the 3-tier artisan forge chain.
// One clear job: forge tier names, costs and the bonus each tier
// pays. Tiers are bought in order (Stone, then Iron, then Master);
// every tier raises artisan kitchen goods prices, and the Master
// forge crafts a bonus second good from the same ingredients.

export const FORGE_TIERS = [
  { tier: 1, name: 'Stone forge',  cost: 90,  goodsBonus: 1.25,
    blurb: 'artisan goods sell +25%', short: 'goods +25%' },
  { tier: 2, name: 'Iron forge',   cost: 160, goodsBonus: 1.5,
    blurb: 'artisan goods sell +50%', short: 'goods +50%' },
  { tier: 3, name: 'Master forge', cost: 260, goodsBonus: 2,
    blurb: 'goods sell x2, craft +1 bonus', short: 'goods x2, craft +1' },
];

// Current tier 0..3 (0 = no forge built yet).
export function forgeTier(farm) { return farm.forgeTier || 0; }

// Price multiplier the owned forge tier pays on artisan goods.
export function forgeGoodsBonus(farm) {
  const t = forgeTier(farm);
  return t ? FORGE_TIERS[t - 1].goodsBonus : 1;
}

// The next tier that can be bought, or null at Master tier.
export function nextForgeTier(farm) {
  return FORGE_TIERS[forgeTier(farm)] || null;
}

// Buy the next forge tier in order; refuses when maxed or broke.
export function buyForge(farm) {
  const next = nextForgeTier(farm);
  if (!next) { farm.message = 'Master forge already built — top tier!'; return false; }
  if (farm.coins < next.cost) {
    farm.message = 'Not enough coins for the ' + next.name + ' (' + next.cost + 'c).';
    return false;
  }
  farm.coins -= next.cost;
  farm.forgeTier = next.tier;
  farm.message = next.name + ' built (forge tier ' + next.tier + '/3) — ' + next.blurb + '.';
  return true;
}
