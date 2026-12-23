// Plays every stage with a bot that follows the arrow, to check each can be finished
// and to help set the star times. Run: npm run stagetest
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const RUNS = +process.env.RUNS || 3;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errors = []; p.on('pageerror', e => errors.push(e.message));
await p.goto(pathToFileURL('.test/index.html').href); await p.waitForTimeout(1000);
const out = await p.evaluate(runs => {
  farm.setManual(true);
  const { hero, dist, route, goal, step, UPGRADES, upCost } = farm, dt = 1 / 30;
  return farm.STAGES.map((st, i) => {
    const times = [];
    for (let r = 0; r < runs; r++) {
      farm.startStage(i); const stage = farm.stage; let g = null, wait = 0;
      for (let f = 0; stage.t < 900 && !stage.done; f++) {
        const S = farm.S;
        if (f % 5 === 0) {
          g = goal();
          if (S.lv.shed) {
            const up = Object.keys(UPGRADES).filter(k => S.up[k] < 4 && upCost(k) <= S.money);
            if (up.length && !hero.carry.length) g = { x: 6, z: -2.2 };
            if (dist(hero, { x: 6, z: -2.2 }) < 1) for (const k of up) document.getElementById('up-' + k)?.click();
          }
        }
        const n = route(hero, g), dx = n.x - hero.x, dz = n.z - hero.z, d = Math.hypot(dx, dz);
        if (Math.random() < 0.004) wait = 0.8;
        wait -= dt;
        farm.setBot(d < 0.35 || wait > 0 ? { x: 0, z: 0 } : { x: dx / d, z: dz / d });
        step(dt);
      }
      times.push(stage.done ? Math.round(stage.t) : `NOT DONE ${g.text} ${stage.goals.map(q => q.have + '/' + q.n)}`);
    }
    return `${i + 1} ${st.name}: ${times.join(', ')}  (3 stars ${st.time[0]}, 2 stars ${st.time[1]})`;
  });
}, RUNS);
console.log(out.join('\n')); console.log('errors:', errors.length ? errors : 'none');
await b.close();
