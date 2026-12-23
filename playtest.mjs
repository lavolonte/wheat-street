// Plays the whole game with a bot, faster than real time, to check it can be finished
// and to time each purchase. Run: npm run playtest
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errors = []; p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL(process.argv[2] || '.test/index.html').href);
await p.waitForTimeout(1200); await p.click('#play');
// PART=harbour starts just after the fair and plays to the lighthouse.
const log = await p.evaluate(part => {
  farm.setManual(true);
  if (part === 'harbour') { for (const k of ['shed', 'cashier', 'corn', 'mill', 'pumpkin', 'bakery', 'baker', 'fair']) farm.S.lv[k] = 1; Object.assign(farm.S.lv, { helper: 6, spot: 2, coop: 2, cows: 2 }); Object.assign(farm.S.up, { pack: 8, blade: 6, boots: 5 }); farm.S.sold = 6000; farm.refresh(); }
  const last_ = part === 'harbour' ? 'light' : 'fair';
  const { S, hero, step, goal, route, dist, upCost, UPGRADES } = farm, dt = 1 / 30, out = [];
  let seen = JSON.stringify(S.lv), t = 0, g = null, stuck = 0, last = { x: 0, z: 0 }, wait = 0;
  const t0 = performance.now(), min = () => (t / 60).toFixed(1) + 'm ';
  for (let i = 0; t < 7200 && !S.lv[last_] && performance.now() - t0 < 50000; i++, t += dt) {
    if (i % 5 === 0) {
      g = goal();
      const next = Math.min(...Object.keys(UPGRADES).filter(k => S.up[k] < UPGRADES[k].max).map(upCost));
      if (S.lv.shed && !hero.carry.length && next <= S.money && next < 40 + S.sold) g = { x: 6, z: -2.2, text: 'upgrade' };
      if (g.text === 'upgrade' && dist(hero, g) < 1) for (const k in UPGRADES) {
        if (S.money >= upCost(k) && S.up[k] < UPGRADES[k].max) { document.getElementById('up-' + k)?.click(); out.push(`${min()} upgrade ${k} ${S.up[k]}`); }
      }
    }
    const n = route(hero, g), dx = n.x - hero.x, dz = n.z - hero.z, d = Math.hypot(dx, dz);
    if (Math.random() < 0.004) wait = 0.8; // people pause now and then
    wait -= dt;
    farm.setBot(d < 0.35 || wait > 0 ? { x: 0, z: 0 } : { x: dx / d, z: dz / d });
    step(dt);
    const lv = JSON.stringify(S.lv);
    if (lv !== seen) { const a = JSON.parse(seen); for (const k in S.lv) if (S.lv[k] !== a[k]) out.push(`${min()} BUILT ${k} ${S.lv[k]} (level ${S.level})`); seen = lv; }
    if (i % 300 === 0) {
      stuck = dist(hero, last) < 0.4 ? stuck + 1 : 0;
      if (stuck > 2) out.push(`${min()} STUCK? ${g.text} at ${hero.x.toFixed(1)},${hero.z.toFixed(1)} money ${S.money} till ${S.till} stock ${JSON.stringify(S.stock)} carry ${hero.carry.length}`);
      last = { x: hero.x, z: hero.z };
    }
  }
  out.push(`end ${min()} finished=${!!S.lv[last_]} money=${S.money} sold=${S.sold} hopper=${S.hopper} bags=${S.bags} stock=${JSON.stringify(S.stock)}`);
  out.push(`end level ${S.level} xp ${S.xp}`);
  out.push(`wall ${((performance.now() - t0) / 1000).toFixed(0)}s day ${JSON.stringify(S.day.goals.map(g => [g.k, g.t, g.n, g.have, g.pay]))} bake ${S.bakeFlour},${S.bakeEgg},${S.bakeMilk}`);
  return out;
}, process.env.PART);
console.log(log.join('\n')); console.log('errors:', errors.length ? errors : 'none');

if (process.env.SHOTS) {
  const shot = async (name, code, w = 390, h = 844) => {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(200);
    await p.evaluate(code); await p.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
  };
  const go = 'farm.close();farm.setBot({x:0,z:0});farm.hero.vx=farm.hero.vz=0;';
  const d = 'for(let i=0;i<150;i++)farm.step(.033);for(let i=0;i<70;i++)farm.draw(.07);';
  await shot('fair', `${go}farm.hero.x=-7;farm.hero.z=-13;farm.hero.dir=-2;${d}`, 844, 600);
  await shot('yard', `${go}farm.hero.x=1;farm.hero.z=1;farm.hero.carry=[...Array(26).fill('wheat'),...Array(8).fill('corn'),...Array(6).fill('flour'),...Array(5).fill('pumpkin')];${d}`);
  await shot('shop', `${go}farm.hero.carry=[];farm.S.up.boots=2;farm.S.money=300;farm.hero.x=6;farm.hero.z=-2.2;${d}farm.hud();`);
  console.log(await p.evaluate(() => JSON.stringify(farm.renderer.info.render)));
}
await b.close();
