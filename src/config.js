// All the numbers that shape the game. Change these to rebalance it.
export const SOUND = false; // true brings back the music, the effects and the Sound button
export const GOODS = {
  wheat:   { price: 2,  h: 0.17, name: 'wheat' },
  corn:    { price: 5,  h: 0.19, name: 'corn' },
  egg:     { price: 11, h: 0.24, name: 'eggs' },
  flour:   { price: 9,  h: 0.26, name: 'flour' },
  milk:    { price: 17, h: 0.44, name: 'milk' },
  pumpkin: { price: 14, h: 0.36, name: 'pumpkins' },
  bread:   { price: 24, h: 0.24, name: 'bread' },
  cake:    { price: 62, h: 0.34, name: 'cakes' },
  berry:   { price: 20, h: 0.24, name: 'strawberries' },
  grape:   { price: 27, h: 0.24, name: 'grapes' },
  juice:   { price: 64, h: 0.36, name: 'juice' },
  carrot:  { price: 9,  h: 0.2,  name: 'carrots' },
  lolly:   { price: 21, h: 0.22, name: 'ice lollies' },
};

// These are sold to the boat at the harbour; everything else goes to the counter.
export const PORT_GOODS = ['berry', 'grape', 'juice'];
// These grow in the wild lands. The giant and the yeti buy them (and anything else you bring).
export const WILD_GOODS = ['carrot', 'lolly'];
// `nap` is how long they sleep once full; they always have room for one whole basket and `extra` more.
export const EATERS = {
  valley: { crop: 'carrot', x: 41.4, z: -8.2, extra: 14, nap: 40, feed: 'Feed the giant', wait: 'Wait for the giant to wake' },
  snow:   { crop: 'lolly', x: -4, z: -48.2, extra: 14, nap: 40, feed: 'Feed the yeti', wait: 'Wait for the yeti to wake' },
};
export const LAKE = { x: -7.6, z: -37, rx: 5.6, rz: 4.8 }; // slippery!

export const FIELDS = {
  wheat:   { x0: -9.2, x1: 9.2, z0: -26.5, z1: -8.8, gap: 0.98, regrow: 10 },
  corn:    { x0: 10.8, x1: 27, z0: -6.6, z1: 6.6, gap: 1.3, regrow: 15 },
  pumpkin: { x0: -27, x1: -10.8, z0: -6.6, z1: 6.6, gap: 1.75, regrow: 20 },
  berry:   { x0: -45.8, x1: -31.4, z0: -21, z1: -9, gap: 1.2, regrow: 14 },
  carrot:  { x0: 30.5, x1: 48.8, z0: -4.6, z1: 8.6, gap: 1.35, regrow: 16 },
  lolly:   { x0: 1.8, x1: 13, z0: -46, z1: -30.6, gap: 1.5, regrow: 18 },
  grape:   { x0: -61.4, x1: -49, z0: -6.4, z1: 6.4, gap: 1.55, regrow: 18 },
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
  valley:  { x: 4.7,  z: -0.1, cost: [600], after: ['corn'], text: "Open Giant's Valley" },
  snow:    { x: 0,    z: -4.9, cost: [2200], after: ['valley', 'mill'], text: 'Open Snowy Peak' },
  cows:    { x: 2.4,  z: 1.5,  cost: [1600, 3600], after: ['mill', 'coop'], text: 'Bring in cows' },
  pumpkin: { x: -7.2, z: 0.55, cost: [2500], after: ['mill'], text: 'Unlock the pumpkin patch' },
  bakery:  { x: -5.6, z: 2.7,  cost: [3000], after: ['cows'], full: ['spot'], text: 'Build the bakery' },
  baker:   { x: 2.4,  z: 1.5,  cost: [5000], after: ['bakery'], full: ['cows'], text: 'Hire a baker' },
  fair:    { x: 0,    z: 2.7,  cost: [12000], after: ['pumpkin', 'cows', 'bakery'], text: 'Open the harvest fair' },
  // the harbour farm
  harbour: { x: 0,    z: 2.7,  cost: [15000], after: ['fair'], text: 'Open the harbour farm' },
  hands:   { x: -34,  z: -3,   cost: [12000, 24000, 40000], after: ['harbour'], text: 'Hire a harbour hand' },
  vines:   { x: -44.6, z: 1,   cost: [18000], after: ['harbour'], text: 'Unlock the vineyard' },
  press:   { x: -44,  z: -2.1, cost: [35000], after: ['vines'], text: 'Build the juice press' },
  light:   { x: -38.5, z: 0,   cost: [90000], after: ['press'], text: 'Light the lighthouse' },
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
// Only for looks. Bought with farm cash in the toolshed.
export const OUTFITS = [
  { id: 'farmer', name: 'Farmer', cost: 0, look: { shirt: '#ff6f4e', pants: '#22808e', hat: '#ffe08a', band: '#ff6f4e' } },
  { id: 'cowboy', name: 'Cowboy', cost: 600, look: { shirt: '#d9483b', pants: '#4b5f9a', hat: '#9a5b34', band: '#ffe08a', hatType: 'cowboy' } },
  { id: 'chicken', name: 'Chicken', cost: 900, look: { shirt: '#fffaf0', pants: '#ffb03a', hat: '#fffaf0', hatType: 'chicken' } },
  { id: 'rain', name: 'Raincoat', cost: 2000, look: { shirt: '#ffcf3d', pants: '#f2b92a', hat: '#ffcf3d', band: '#f2a81f', hatType: 'rain' } },
  { id: 'banana', name: 'Banana', cost: 3500, look: { shirt: '#ffdf4a', pants: '#f2c52a', hat: '#ffdf4a', hatType: 'banana' } },
  { id: 'chef', name: 'Baker', cost: 5000, look: { shirt: '#fff6ea', pants: '#ff8fa8', hat: '#ffffff', hatType: 'chef' } },
  { id: 'pumpkin', name: 'Pumpkin', cost: 8000, look: { shirt: '#4d8f3a', pants: '#3a6f2e', hat: '#ff8b2b', hatType: 'pumpkin' } },
  { id: 'captain', name: 'Captain', cost: 15000, look: { shirt: '#f7f7ff', pants: '#2f4a8a', hat: '#ffffff', band: '#2f4a8a', hatType: 'captain' } },
  { id: 'royal', name: 'Royal', cost: 50000, look: { shirt: '#8a4bc4', pants: '#5a2f8a', hat: '#ffd34a', band: '#ff5a7a', hatType: 'crown' } },
];
// The goose steals from your basket and runs. `speed` is a share of your own, so you can always catch it.
export const GOOSE = { every: [55, 95], steal: 6, speed: 0.8, time: 15 };
export const PEEL = { every: [50, 90] };
export const MEGA = { every: [95, 160], time: 9, size: 3.4 }; // the chicken that ate too much
export const UFO = { every: [110, 190] };
export const JOKES = {
  customer: ['I am three ducks in a coat.', 'Can I pay in hugs?', 'My tractor is double parked.', 'I came for bread. I stayed for the goose.', 'Who ordered the banana peel?', 'I am not an alien. Beep.', 'This queue is my best friend.', 'I only came for the queue.', 'Is this wheat or a wig?', 'My other cart is a tractor.', 'I am on a seafood diet. I see food.', 'Do you take buttons?', 'I will eat this in the car.', 'Is the goose for sale?', 'My cat asked me to come.', 'I forgot my shopping list. Again.', 'Nice hat. Is it bread?', 'One day I will buy a salad.', 'I walked here backwards.'],
  helper: ['I put my hat on backwards. Twice.', 'The mill goes round. So do I.', 'I speak fluent chicken.', 'My sickle is called Susan.', 'I was told there would be naps.', 'My back has a back ache.', 'I named this one Gerald.', 'Boss, the corn is listening.', 'I love my job. Mostly lunch.', 'Do not tell the goose I am here.', 'Is it Friday yet?', 'I am outstanding in my field.', 'I can carry nine. Not ten.'],
  egg: ['Bawk to work!', 'Why did I cross the road?', 'I came first. Not the egg.', 'You are egg-stra late.', 'Shoo, goose!', 'Who took my egg?!'],
  milk: ['Moo-ve it!', 'I am in a good moo-d.', 'That was not me.', 'Pardon me.', 'I have seen things. Up there.', 'Got hay?'],
  slip: ['I meant to do that.', 'Ten out of ten landing.', 'Who put the floor there?', 'My dignity! It rolled away.', 'Nobody saw that. Right?'],
  mega: ['I FEEL AMAZING!', 'WHO IS THE BIG CHICKEN NOW?', 'I ATE TOO MUCH CORN!', 'FEAR MY BEAK!'],
  shrunk: ['Aww. Small again.', 'Was I scary?', 'Excuse that egg.'],
  dance: ['This is my song!', 'Watch my hips!', 'Who gave the cows rhythm?', 'Boogie!', 'I learned this from a goose.'],
  giant: ['FEE FI FO YUM!', 'MORE CARROTS, TINY!', 'I AM ON A SMALL DIET.', 'YOU ARE THE SIZE OF MY SPOON.', 'CARROTS HELP ME SEE OVER HILLS.'],
  yeti: ['Yes, I am real.', 'Brain freeze! Worth it.', 'It is not fur. It is a jumper.', 'No photos, please.', 'Big feet, bigger tummy.'],
  full: ['BUUURP! Nap time.', 'So... full... zzz', 'Wake me for pudding.'],
  hungry: ['I am hungry again!', 'Is it lunch yet?', 'My tummy did a rumble.'],
  penguin: ['Wheee!', 'Out of my way!', 'I am late for a meeting.', 'Belly express!', 'I forgot how to fly.'],
  land: ['Again! Again!', 'Is my hat still on?', 'I left my tummy behind.', 'Nailed it.'],
  dog: ['Who is a good boy? ME!', 'I buried your keys.', 'Sniff sniff. Goose.', 'Ball? Ball? Ball?'],
  steal: ['HONK! Mine now!', 'Honk honk, silly!', 'Finders keepers! HONK!'],
  dodge: ['Too slow!', 'Nope! Honk!', 'Missed me!'],
  caught: ['Fine. Take it.', 'You will hear from my lawyer.', 'I was just holding it for you.', 'Honk... sorry.'],
  escaped: ['The goose got away! Honk.', 'Goose 1, farmer 0.'],
  back: ['They had very cold hands.', 'I want a window seat next time.', 'They asked for a selfie.', 'Best holiday ever.'],
  title: ['Cut it, stack it, sell it.', 'Warning: contains goose.', 'Now with 100% more goose.', 'The cows know something.', 'Mind the banana peel.', 'No chickens were embarrassed. Much.'],
};
export const DOG = { cost: 1500, speed: 7.5, digEvery: [28, 45] };
export const BAKE_TIME = 1.6;
export const BOAT = { min: 18, max: 40, speed: 9, bonus: 0.2 }; // bonus is paid for a complete order
export const LIGHT_BONUS = 2;      // harbour price multiplier once the lighthouse is lit
// Farmer levels. `xpFor(n)` is the total experience needed to reach level n.
export const LEVELS = {
  max: 50, priceStep: 0.01,
  xpFor: n => Math.round(40 * (n - 1) ** 1.84),
  gift: n => Math.max(20, Math.round(3 * n ** 2.1 / 10) * 10),
  xp: { cut: 1, sell: 1, build: 30, goal: 60, star: 25 },
  titles: [[1, 'Seedling'], [5, 'Farmhand'], [10, 'Grower'], [15, 'Harvester'], [20, 'Head farmer'], [27, 'Trader'], [35, 'Harbour master'], [43, 'Land baron'], [50, 'Farm legend']],
};
// Stages: short levels on a separate farm. Finishing earns one star, and `time` is the
// seconds allowed for three stars and for two. `lv`/`up` are what you start with, `pads`
// is what you can buy (and up to which level), `crops` is where the arrow points.
const HIRED = { cashier: 1, spot: 1 };
export const STAGES = [
  { name: 'First harvest', goals: [['cut', 'wheat', 80]], time: [75, 130], lv: HIRED, up: { blade: 1 } },
  { name: 'Market day', goals: [['sell', 'wheat', 60]], time: [50, 90], lv: HIRED, up: { pack: 1, blade: 1 } },
  { name: 'Extra hands', goals: [['earn', '', 250]], time: [95, 160], money: 40, pads: { helper: 3, cashier: 1 }, up: { pack: 1, blade: 1 } },
  { name: 'Corn rush', goals: [['cut', 'corn', 70], ['sell', 'corn', 50]], time: [50, 90], lv: { ...HIRED, corn: 1 }, up: { pack: 1, blade: 1, boots: 1 }, crops: ['corn'] },
  { name: 'Sharp tools', goals: [['earn', '', 700]], time: [115, 200], money: 60, lv: { ...HIRED, shed: 1, corn: 1 }, pads: { helper: 3 }, crops: ['wheat', 'corn'] },
  { name: 'Egg run', goals: [['sell', 'egg', 30]], time: [100, 170], lv: { ...HIRED, corn: 1, coop: 2, helper: 2 }, up: { pack: 2, blade: 2, boots: 1 }, crops: ['corn'] },
  { name: 'Flour power', goals: [['sell', 'flour', 40]], time: [150, 250], lv: { ...HIRED, mill: 1, helper: 1 }, up: { pack: 3, blade: 2, boots: 1 } },
  { name: 'Milk round', goals: [['sell', 'milk', 18]], time: [165, 280], lv: { ...HIRED, cows: 2, helper: 2 }, up: { pack: 3, blade: 3, boots: 2 } },
  { name: 'Pumpkin party', goals: [['cut', 'pumpkin', 90], ['sell', 'pumpkin', 60]], time: [65, 110], lv: { ...HIRED, pumpkin: 1, helper: 2 }, up: { pack: 3, blade: 3, boots: 2 }, crops: ['pumpkin'] },
  { name: 'Grow the farm', goals: [['build', 'coop', 1]], time: [330, 500], money: 260, pads: { shed: 1, helper: 4, cashier: 1, corn: 1, coop: 1 }, up: { pack: 1, blade: 1, boots: 1 }, crops: ['wheat', 'corn'] },
  { name: 'Fresh bread', goals: [['sell', 'bread', 30]], time: [250, 400], lv: { ...HIRED, mill: 1, bakery: 1, helper: 2 }, up: { pack: 3, blade: 3, boots: 2 } },
  { name: 'Cake order', goals: [['sell', 'cake', 15]], time: [270, 430], money: 1500, lv: { ...HIRED, corn: 1, coop: 2, mill: 1, cows: 2, bakery: 1, baker: 1, helper: 5 }, pads: { helper: 6 }, up: { pack: 4, blade: 4, boots: 3 }, crops: ['wheat', 'corn'] },
  { name: 'Strawberry shore', goals: [['sell', 'berry', 90]], time: [70, 120], lv: { harbour: 1 }, up: { pack: 4, blade: 4, boots: 3 }, at: [-38, 1] },
  { name: 'Grape harvest', goals: [['sell', 'grape', 70], ['sell', 'berry', 40]], time: [120, 200], lv: { harbour: 1, vines: 1, hands: 1 }, up: { pack: 4, blade: 4, boots: 3 }, at: [-38, 1] },
  { name: 'Juice for the sea', goals: [['sell', 'juice', 50], ['earn', '', 5000]], time: [240, 390], lv: { harbour: 1, vines: 1, press: 1, hands: 2 }, up: { pack: 5, blade: 5, boots: 4 }, at: [-38, 1], crops: ['grape'] },
];
export const FAIR_BONUS = 2;      // price multiplier once the fair is open
export const OFFLINE_PER_HELPER = 0.04; // cash per second while away
export const OFFLINE_MAX_HOURS = 2;
