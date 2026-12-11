// Sunpatch Hollow — heirloom seed trait.
// One clear job: which crops are heirloom (one per season, flagged
// in config.js) and what the trait pays — heirloom harvests sell
// for +50% and every heirloom harvest yields one extra.

export function isHeirloom(crop) { return !!(crop && crop.heirloom); }

// Sell-price multiplier for an heirloom crop (1 for ordinary crops).
export function heirloomPriceBonus(crop) { return isHeirloom(crop) ? 1.5 : 1; }

// Extra yield an heirloom crop pays at harvest.
export function heirloomYieldBonus(crop) { return isHeirloom(crop) ? 1 : 0; }
