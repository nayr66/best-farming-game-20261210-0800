// Sunpatch Hollow — crop, animal, upgrade and calendar tables.
// One clear job: the numbers and names the rest of the game reads.

export const CROPS = [
  { id: 'turnip',    name: 'Turnip',    seedCost: 4,  sell: 11, days: 2, season: 'Spring',
    leaf: '#4da33c', fruit: '#f3ead8', accent: '#b678d8', blurb: 'fast + cheap' },
  { id: 'tomato',    name: 'Tomato',    seedCost: 8,  sell: 24, days: 3, season: 'Summer',
    leaf: '#2f7d32', fruit: '#e23b2e', accent: '#ff8a5c', blurb: 'steady earner' },
  { id: 'sunflower', name: 'Sunflower', seedCost: 12, sell: 38, days: 4, season: 'Summer',
    leaf: '#3c8a3f', fruit: '#ffc93c', accent: '#8a5a2b', blurb: 'festival favourite' },
  { id: 'pumpkin',   name: 'Pumpkin',   seedCost: 18, sell: 64, days: 5, season: 'Autumn',
    leaf: '#357a38', fruit: '#f07d18', accent: '#5c8a2e', blurb: 'slow, big money' },
];

export const ANIMALS = [
  { id: 'chicken', name: 'Chicken', cost: 30,  product: 'Egg',  sell: 7,  max: 6 },
  { id: 'cow',     name: 'Cow',     cost: 120, product: 'Milk', sell: 22, max: 3 },
];

export const UPGRADES = [
  { id: 'land',      name: 'New field row', cost: 60,  blurb: '+8 plots to farm' },
  { id: 'can',       name: 'Wide watering can', cost: 45, blurb: 'water 3 plots at once' },
  { id: 'boots',     name: 'Swift boots', cost: 35, blurb: 'walk much faster' },
  { id: 'sprinkler', name: 'Sprinkler', cost: 90, blurb: 'rain-free auto-water daily' },
];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const WEATHERS = ['Sunny', 'Sunny', 'Cloudy', 'Rain', 'Sunny', 'Breezy'];

// Calendar events the player plans around, by day-of-season (1-based).
export const CALENDAR_EVENTS = {
  3: { name: 'Market Day', note: 'harvest sells +50%' },
  5: { name: 'Rain front', note: 'all plots watered free' },
  7: { name: 'Harvest Festival', note: 'sunflowers sell x2' },
};

export const GOAL_COINS = 500;
export const START_COINS = 60;
export const START_ENERGY = 20;
