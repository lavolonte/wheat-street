// All the numbers that shape the game. Change these to rebalance it.
export const GOODS = {
  wheat:   { price: 2,  h: 0.17, name: 'wheat' },
  corn:    { price: 5,  h: 0.19, name: 'corn' },
  egg:     { price: 11, h: 0.24, name: 'eggs' },
  flour:   { price: 9,  h: 0.26, name: 'flour' },
  milk:    { price: 17, h: 0.44, name: 'milk' },
  pumpkin: { price: 14, h: 0.36, name: 'pumpkins' },
};

export const FIELDS = {
  wheat:   { x0: -9.2, x1: 9.2, z0: -26.5, z1: -8.8, gap: 0.98, regrow: 10 },
  corn:    { x0: 10.8, x1: 27, z0: -6.6, z1: 6.6, gap: 1.3, regrow: 15 },
  pumpkin: { x0: -27, x1: -10.8, z0: -6.6, z1: 6.6, gap: 1.75, regrow: 20 },
};

// Things you buy by standing on a pad. `cost` has one price per level.
export const PADS = {
  shed:    { x: 6,    z: -2.2, cost: [20], after: [], text: 'Build the toolshed' },
  helper:  { x: 2.7,  z: -2.4, cost: [40, 120, 320, 700, 1400, 2400], after: ['shed'], text: 'Hire a farmhand' },
  spot:    { x: -7.2, z: 3,    cost: [60, 250], after: ['helper'], text: 'Open another counter' },
  cashier: { x: 7.2,  z: 2.5,  cost: [100], after: ['helper'], text: 'Hire a cashier' },
  corn:    { x: 7.2,  z: 0.15, cost: [200], after: ['helper'], text: 'Unlock the corn field' },
  coop:    { x: 7.2,  z: 0.15, cost: [450, 1500], after: ['corn'], text: 'Bring in chickens' },
  mill:    { x: -6,   z: -1.9, cost: [700], after: ['corn'], text: 'Restore the old mill' },
  cows:    { x: 2.4,  z: 1.5,  cost: [1600, 3600], after: ['mill', 'coop'], text: 'Bring in cows' },
  pumpkin: { x: -7.2, z: 0.55, cost: [2500], after: ['mill'], text: 'Unlock the pumpkin patch' },
  fair:    { x: -2.6, z: 1.4,  cost: [12000], after: ['pumpkin', 'cows'], text: 'Open the harvest fair' },
};

export const UPGRADES = {
  pack:  { name: 'Bigger basket', base: 20, grow: 1.75, max: 8, value: l => 12 + l * 8, show: v => `Carry ${v}` },
  blade: { name: 'Sharper sickle', base: 30, grow: 1.9, max: 6, value: l => 1.05 + l * 0.27, show: v => `Reach ${v.toFixed(1)} m` },
  boots: { name: 'Quicker boots', base: 25, grow: 1.9, max: 5, value: l => 5.2 + l * 0.55, show: v => `Speed ${v.toFixed(1)}` },
};

export const STOCK_CAP = 60;      // how much of each good the counter holds
export const HELPER_CARRY = 9;
export const HELPER_SPEED = 3.7;
export const MILL_TIME = 0.9;     // seconds per bag; one bag uses 2 wheat
// Animals: `eats` is how much feed makes one product, `each` is animals per level.
export const ANIMALS = {
  egg:  { eats: 1, time: 4, each: 4, speed: 1.6, home: [20, -17.6, 26, -12.6] },
  milk: { eats: 2, time: 5, each: 2, speed: 1.1, home: [12.4, -17.4, 17.6, -13.6] },
};
export const FAIR_BONUS = 2;      // price multiplier once the fair is open
export const OFFLINE_PER_HELPER = 0.04; // cash per second while away
export const OFFLINE_MAX_HOURS = 2;
