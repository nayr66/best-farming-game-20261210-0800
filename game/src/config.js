// Sunpatch Hollow — crop, animal, upgrade and calendar tables.
// One clear job: the numbers and names the rest of the game reads.
// Twelve crops (three per season), six animals, twelve upgrades and a
// 40-day year: 4 seasons of 10 days each, on 5 terraces / 40 plots.

export const CROPS = [
  { id: 'turnip',     name: 'Turnip',     short: 'Turnip', seedCost: 4,  sell: 11, days: 2, season: 'Spring',
    leaf: '#4da33c', fruit: '#f3ead8', accent: '#b678d8', blurb: 'fast + cheap' },
  { id: 'strawberry', name: 'Strawberry', short: 'Strawb.', seedCost: 6,  sell: 16, days: 3, season: 'Spring',
    leaf: '#2e8b57', fruit: '#ff4d6d', accent: '#ffd1dc', blurb: 'sweet + quick' },
  { id: 'carrot',     name: 'Carrot',     short: 'Carrot', seedCost: 5,  sell: 14, days: 3, season: 'Spring',
    leaf: '#57a639', fruit: '#f07d18', accent: '#ffd9a0', blurb: 'crunchy rows' },
  { id: 'tomato',     name: 'Tomato',     short: 'Tomato', seedCost: 8,  sell: 24, days: 3, season: 'Summer',
    leaf: '#2f7d32', fruit: '#e23b2e', accent: '#ff8a5c', blurb: 'steady earner' },
  { id: 'sunflower',  name: 'Sunflower',  short: 'Sunfl.', seedCost: 12, sell: 38, days: 4, season: 'Summer',
    leaf: '#3c8a3f', fruit: '#ffc93c', accent: '#8a5a2b', blurb: 'festival favourite' },
  { id: 'corn',       name: 'Corn',       short: 'Corn',   seedCost: 10, sell: 34, days: 5, season: 'Summer',
    leaf: '#6aa84f', fruit: '#ffd94d', accent: '#fff3a0', blurb: 'tall + golden' },
  { id: 'pumpkin',    name: 'Pumpkin',    short: 'Pumpk.', seedCost: 18, sell: 64, days: 5, season: 'Autumn',
    leaf: '#357a38', fruit: '#f07d18', accent: '#5c8a2e', blurb: 'slow, big money' },
  { id: 'grape',      name: 'Grape',      short: 'Grape',  seedCost: 22, sell: 80, days: 6, season: 'Autumn',
    leaf: '#5b8c3e', fruit: '#7b2d8b', accent: '#c77dff', blurb: 'vineyard patience' },
  { id: 'beet',       name: 'Beet',       short: 'Beet',   seedCost: 9,  sell: 30, days: 4, season: 'Autumn',
    leaf: '#7a9a3a', fruit: '#a4133c', accent: '#ff8fab', blurb: 'deep red roots' },
  { id: 'kale',       name: 'Kale',       short: 'Kale',   seedCost: 14, sell: 42, days: 4, season: 'Winter',
    leaf: '#1f6f5b', fruit: '#9be15d', accent: '#e0f7fa', blurb: 'frost-hardy greens' },
  { id: 'snowpea',    name: 'Snow pea',   short: 'Snowpea', seedCost: 26, sell: 96, days: 7, season: 'Winter',
    leaf: '#4a7c9b', fruit: '#b8e6ff', accent: '#ffffff', blurb: 'slow winter gold' },
  { id: 'cauliflower', name: 'Cauliflower', short: 'Caulif.', seedCost: 16, sell: 58, days: 6, season: 'Winter',
    leaf: '#4e9a51', fruit: '#fff8e7', accent: '#ffe9a8', blurb: 'snowy heads' },
];

export const ANIMALS = [
  { id: 'chicken', name: 'Chicken', cost: 30,  product: 'Egg',      sell: 7,  max: 6 },
  { id: 'duck',    name: 'Duck',    cost: 45,  product: 'Duck egg', sell: 11, max: 5 },
  { id: 'sheep',   name: 'Sheep',   cost: 85,  product: 'Wool',     sell: 18, max: 4 },
  { id: 'goat',    name: 'Goat',    cost: 70,  product: 'Cheese',   sell: 14, max: 4 },
  { id: 'pig',     name: 'Pig',     cost: 95,  product: 'Truffle',  sell: 26, max: 3 },
  { id: 'cow',     name: 'Cow',     cost: 120, product: 'Milk',     sell: 22, max: 3 },
];

export const UPGRADES = [
  { id: 'land',      name: 'New field rows',   cost: 60, blurb: '+16 plots to farm' },
  { id: 'can',       name: 'Wide watering can', cost: 45, blurb: 'water 3 plots at once' },
  { id: 'boots',     name: 'Swift boots',      cost: 35, blurb: 'walk much faster' },
  { id: 'sprinkler', name: 'Sprinkler',        cost: 90, blurb: 'rain-free auto-water daily' },
  { id: 'seedclub',  name: 'Seed club card',   cost: 50, blurb: 'seeds cost 25% less' },
  { id: 'basket',    name: 'Market basket',    cost: 55, blurb: 'everything sells +20%' },
  { id: 'hearty',    name: 'Hearty breakfast', cost: 65, blurb: '+8 energy every day' },
  { id: 'compost',   name: 'Rich compost',     cost: 80, blurb: 'harvest yields +1 extra' },
  { id: 'gates',     name: 'Channel gates',    cost: 75, blurb: 'water flows 2 terraces down' },
  { id: 'beehive',   name: 'Bee hive',         cost: 70, blurb: 'berry + vine yield +1' },
  { id: 'sharptools', name: 'Sharp tools',     cost: 40, blurb: 'harvesting costs no energy' },
  { id: 'bigpen',    name: 'Bigger pen',       cost: 65, blurb: 'animal cap +2 each' },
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

export const GOAL_COINS = 1500;
export const START_COINS = 60;
export const START_ENERGY = 20;
