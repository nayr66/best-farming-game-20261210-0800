// Sunpatch Hollow — crop, animal, upgrade and calendar tables.
// One clear job: the numbers and names the rest of the game reads.
// Eight crops (two per season), three animals, eight upgrades and a
// 40-day year: 4 seasons of 10 days each.

export const CROPS = [
  { id: 'turnip',    name: 'Turnip',    seedCost: 4,  sell: 11, days: 2, season: 'Spring',
    leaf: '#4da33c', fruit: '#f3ead8', accent: '#b678d8', blurb: 'fast + cheap' },
  { id: 'strawberry', name: 'Strawberry', seedCost: 6, sell: 16, days: 3, season: 'Spring',
    leaf: '#2e8b57', fruit: '#ff4d6d', accent: '#ffd1dc', blurb: 'sweet + quick' },
  { id: 'tomato',    name: 'Tomato',    seedCost: 8,  sell: 24, days: 3, season: 'Summer',
    leaf: '#2f7d32', fruit: '#e23b2e', accent: '#ff8a5c', blurb: 'steady earner' },
  { id: 'sunflower', name: 'Sunflower', seedCost: 12, sell: 38, days: 4, season: 'Summer',
    leaf: '#3c8a3f', fruit: '#ffc93c', accent: '#8a5a2b', blurb: 'festival favourite' },
  { id: 'kale',      name: 'Kale',      seedCost: 14, sell: 42, days: 4, season: 'Winter',
    leaf: '#1f6f5b', fruit: '#9be15d', accent: '#e0f7fa', blurb: 'frost-hardy greens' },
  { id: 'pumpkin',   name: 'Pumpkin',   seedCost: 18, sell: 64, days: 5, season: 'Autumn',
    leaf: '#357a38', fruit: '#f07d18', accent: '#5c8a2e', blurb: 'slow, big money' },
  { id: 'grape',     name: 'Grape',     seedCost: 22, sell: 80, days: 6, season: 'Autumn',
    leaf: '#5b8c3e', fruit: '#7b2d8b', accent: '#c77dff', blurb: 'vineyard patience' },
  { id: 'snowpea',   name: 'Snow pea',  seedCost: 26, sell: 96, days: 7, season: 'Winter',
    leaf: '#4a7c9b', fruit: '#b8e6ff', accent: '#ffffff', blurb: 'slow winter gold' },
];

export const ANIMALS = [
  { id: 'chicken', name: 'Chicken', cost: 30,  product: 'Egg',    sell: 7,  max: 6 },
  { id: 'goat',    name: 'Goat',    cost: 70,  product: 'Cheese', sell: 14, max: 4 },
  { id: 'cow',     name: 'Cow',     cost: 120, product: 'Milk',   sell: 22, max: 3 },
];

export const UPGRADES = [
  { id: 'land',      name: 'New field row',    cost: 60, blurb: '+8 plots to farm' },
  { id: 'can',       name: 'Wide watering can', cost: 45, blurb: 'water 3 plots at once' },
  { id: 'boots',     name: 'Swift boots',      cost: 35, blurb: 'walk much faster' },
  { id: 'sprinkler', name: 'Sprinkler',        cost: 90, blurb: 'rain-free auto-water daily' },
  { id: 'seedclub',  name: 'Seed club card',   cost: 50, blurb: 'seeds cost 25% less' },
  { id: 'basket',    name: 'Market basket',    cost: 55, blurb: 'everything sells +20%' },
  { id: 'hearty',    name: 'Hearty breakfast', cost: 65, blurb: '+8 energy every day' },
  { id: 'compost',   name: 'Rich compost',     cost: 80, blurb: 'harvest yields +1 extra' },
];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 10;
export const WEATHERS = ['Sunny', 'Sunny', 'Cloudy', 'Rain', 'Sunny', 'Breezy'];

// Calendar events the player plans around, by day-of-season (1-based).
export const CALENDAR_EVENTS = {
  3: { name: 'Market Day', note: 'harvest sells +50%' },
  6: { name: 'Rain front', note: 'all plots watered free' },
  10: { name: 'Harvest Festival', note: 'sunflowers sell x2' },
};

export const GOAL_COINS = 500;
export const START_COINS = 60;
export const START_ENERGY = 20;
