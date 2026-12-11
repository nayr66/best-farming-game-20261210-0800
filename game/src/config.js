// SUNPATCH HOLLOW — crop, animal, upgrade and calendar tables.
// One clear job: the numbers and names the rest of the game reads.
// Sixteen crops (four per season, one heirloom per season: strawberry,
// sunflower, grape, snow pea), eight animals, sixteen upgrades,
// nine village orders, six kitchen goods and a 40-day year:
// 4 seasons of 10 days each, on 5 terraces / 40 plots.

export const CROPS = [
  { id: 'turnip',     name: 'Turnip',     short: 'Turnip', seedCost: 4,  sell: 11, days: 2, season: 'Spring',
    leaf: '#4da33c', fruit: '#f3ead8', accent: '#b678d8', blurb: 'fast + cheap' },
  { id: 'strawberry', name: 'Strawberry', short: 'Strawb.', seedCost: 6,  sell: 16, days: 3, season: 'Spring',
    leaf: '#2e8b57', fruit: '#ff4d6d', accent: '#ffd1dc', heirloom: true, blurb: 'sweet + quick' },
  { id: 'carrot',     name: 'Carrot',     short: 'Carrot', seedCost: 5,  sell: 14, days: 3, season: 'Spring',
    leaf: '#57a639', fruit: '#f07d18', accent: '#ffd9a0', blurb: 'crunchy rows' },
  { id: 'lettuce',    name: 'Lettuce',    short: 'Lettuce', seedCost: 5, sell: 15, days: 2, season: 'Spring',
    leaf: '#7ec850', fruit: '#c8f169', accent: '#f4ffd6', blurb: 'crisp + fast' },
  { id: 'tomato',     name: 'Tomato',     short: 'Tomato', seedCost: 8,  sell: 24, days: 3, season: 'Summer',
    leaf: '#2f7d32', fruit: '#e23b2e', accent: '#ff8a5c', blurb: 'steady earner' },
  { id: 'sunflower',  name: 'Sunflower',  short: 'Sunfl.', seedCost: 12, sell: 38, days: 4, season: 'Summer',
    leaf: '#3c8a3f', fruit: '#ffc93c', accent: '#8a5a2b', heirloom: true, blurb: 'festival favourite' },
  { id: 'corn',       name: 'Corn',       short: 'Corn',   seedCost: 10, sell: 34, days: 5, season: 'Summer',
    leaf: '#6aa84f', fruit: '#ffd94d', accent: '#fff3a0', blurb: 'tall + golden' },
  { id: 'pepper',     name: 'Pepper',     short: 'Pepper', seedCost: 11, sell: 36, days: 4, season: 'Summer',
    leaf: '#2e7d4f', fruit: '#ff7847', accent: '#ffe08a', blurb: 'bright + bold' },
  { id: 'pumpkin',    name: 'Pumpkin',    short: 'Pumpk.', seedCost: 18, sell: 64, days: 5, season: 'Autumn',
    leaf: '#357a38', fruit: '#f07d18', accent: '#5c8a2e', blurb: 'slow, big money' },
  { id: 'grape',      name: 'Grape',      short: 'Grape',  seedCost: 22, sell: 80, days: 6, season: 'Autumn',
    leaf: '#5b8c3e', fruit: '#7b2d8b', accent: '#c77dff', heirloom: true, blurb: 'vineyard patience' },
  { id: 'beet',       name: 'Beet',       short: 'Beet',   seedCost: 9,  sell: 30, days: 4, season: 'Autumn',
    leaf: '#7a9a3a', fruit: '#a4133c', accent: '#ff8fab', blurb: 'deep red roots' },
  { id: 'apple',      name: 'Apple',      short: 'Apple',  seedCost: 20, sell: 72, days: 6, season: 'Autumn',
    leaf: '#3f8f3a', fruit: '#d7263d', accent: '#ffb3ba', blurb: 'orchard prize' },
  { id: 'kale',       name: 'Kale',       short: 'Kale',   seedCost: 14, sell: 42, days: 4, season: 'Winter',
    leaf: '#1f6f5b', fruit: '#9be15d', accent: '#e0f7fa', blurb: 'frost-hardy greens' },
  { id: 'snowpea',    name: 'Snow pea',   short: 'Snowpea', seedCost: 26, sell: 96, days: 7, season: 'Winter',
    leaf: '#4a7c9b', fruit: '#b8e6ff', accent: '#ffffff', heirloom: true, blurb: 'slow winter gold' },
  { id: 'cauliflower', name: 'Cauliflower', short: 'Caulif.', seedCost: 16, sell: 58, days: 6, season: 'Winter',
    leaf: '#4e9a51', fruit: '#fff8e7', accent: '#ffe9a8', blurb: 'snowy heads' },
  { id: 'cabbage',    name: 'Cabbage',    short: 'Cabbage', seedCost: 13, sell: 46, days: 5, season: 'Winter',
    leaf: '#5da85f', fruit: '#a7d97c', accent: '#e6ffd6', blurb: 'tight winter heads' },
];

export const ANIMALS = [
  { id: 'chicken', name: 'Chicken', cost: 30,  product: 'Egg',      sell: 7,  max: 6 },
  { id: 'duck',    name: 'Duck',    cost: 45,  product: 'Duck egg', sell: 11, max: 5 },
  { id: 'sheep',   name: 'Sheep',   cost: 85,  product: 'Wool',     sell: 18, max: 4 },
  { id: 'goat',    name: 'Goat',    cost: 70,  product: 'Cheese',   sell: 14, max: 4 },
  { id: 'pig',     name: 'Pig',     cost: 95,  product: 'Truffle',  sell: 26, max: 3 },
  { id: 'cow',     name: 'Cow',     cost: 120, product: 'Milk',     sell: 22, max: 3 },
  { id: 'goose',   name: 'Goose',   cost: 55,  product: 'Feather',  sell: 13, max: 4 },
  { id: 'rabbit',  name: 'Rabbit',  cost: 65,  product: 'Fur',      sell: 16, max: 4 },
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
  { id: 'waterwheel', name: 'Waterwheel',      cost: 110, blurb: 'water every terrace below' },
  { id: 'greenhouse', name: 'Glass greenhouse', cost: 120, blurb: 'every crop sells in-season' },
  { id: 'kitchen',   name: 'Farm kitchen',     cost: 95, blurb: 'kitchen goods sell +50%' },
  { id: 'contracts', name: 'Contracts board',  cost: 85, blurb: 'village orders pay +50%' },
];

// Nine village orders: deliver the named harvest for a coin reward
// well above its plain sell value. Each order can be filled once.
export const ORDERS = [
  { id: 'o1', buyer: 'Baker',    item: 'tomato',      qty: 3, reward: 110 },
  { id: 'o2', buyer: 'Innkeeper', item: 'Egg',        qty: 6, reward: 70 },
  { id: 'o3', buyer: 'Florist',  item: 'sunflower',   qty: 3, reward: 170 },
  { id: 'o4', buyer: 'Miller',   item: 'corn',        qty: 4, reward: 190 },
  { id: 'o5', buyer: 'Cheesemonger', item: 'Cheese',  qty: 4, reward: 95 },
  { id: 'o6', buyer: 'Festival', item: 'pumpkin',     qty: 3, reward: 290 },
  { id: 'o7', buyer: 'Vintner',  item: 'grape',       qty: 3, reward: 360 },
  { id: 'o8', buyer: 'Dairyman', item: 'Milk',        qty: 5, reward: 170 },
  { id: 'o9', buyer: 'Winter fair', item: 'snowpea',  qty: 2, reward: 300 },
];

// Six kitchen goods: craft two harvest items into one good that
// sells for more than its ingredients (more still with the kitchen).
export const GOODS = [
  { id: 'jam',    name: 'Berry jam',    needs: ['strawberry', 'grape'],      sell: 85 },
  { id: 'soup',   name: 'Harvest soup', needs: ['carrot', 'tomato'],         sell: 60 },
  { id: 'pie',    name: 'Pumpkin pie',  needs: ['pumpkin', 'Egg'],           sell: 105 },
  { id: 'salad',  name: 'Garden salad', needs: ['lettuce', 'pepper'],        sell: 70 },
  { id: 'cider',  name: 'Apple cider',  needs: ['apple', 'apple'],           sell: 190 },
  { id: 'stew',   name: 'Winter stew',  needs: ['cabbage', 'beet'],          sell: 115 },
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

// Five visible growth stages every crop passes through, in order.
export const GROWTH_STAGES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Ripe'];

export const GOAL_COINS = 2500;
export const START_COINS = 60;
export const START_ENERGY = 20;
