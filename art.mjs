// Renders the app icon and store pictures from the game itself. Run: npm run art
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
for (const d of ['store', 'store/screenshots']) fs.mkdirSync(d, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const url = pathToFileURL('.test/index.html').href;
const p = await b.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
await p.goto(url); await p.waitForTimeout(1200);
const [sheaf, hero] = await p.evaluate(() => {
  farm.setManual(true);
  const w = farm.itemMesh('wheat', 4); const a = farm.photo(w, 0.75, 0.42, 1024).toDataURL();
  const h = farm.hero; h.p.g.position.set(0, 0, 0); h.p.g.rotation.y = 0;
  const s = farm.itemMesh('wheat', 13); s.position.set(0, 0.8, -0.62); h.p.g.add(s);
  const parent = h.p.g.parent, r = farm.photo(h.p.g, 0.65, 0.16, 1024).toDataURL(); h.p.g.remove(s); parent.add(h.p.g); farm.resize();
  return [a, r];
});
const font = await p.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === 5).map(r => r.cssText).join(''));
const q = await b.newPage({ viewport: { width: 1024, height: 1024 } });
const icon = async (file, size, pic, bg) => {
  await q.setViewportSize({ width: size, height: size });
  await q.setContent(`<body style="margin:0;height:100vh;${bg ? 'background:radial-gradient(circle at 50% 42%,#ff9a6e 0 22%,#ff8259 22% 46%,#ff6f4e 46%)' : ''};display:grid;place-items:center"><img src="${sheaf}" style="width:${pic}%;filter:drop-shadow(0 ${size / 40}px 0 #4a254066)">`);
  await q.waitForTimeout(80); await q.screenshot({ path: file, omitBackground: !bg });
};
await icon('store/icon-1024.png', 1024, 88, true); await icon('store/icon-512.png', 512, 88, true);
const res = 'android/app/src/main/res';
if (fs.existsSync(res)) for (const [d, s] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
  await icon(`${res}/mipmap-${d}/ic_launcher.png`, s, 88, true); await icon(`${res}/mipmap-${d}/ic_launcher_round.png`, s, 80, true); await icon(`${res}/mipmap-${d}/ic_launcher_foreground.png`, s * 2.25, 58, false);
}
const ios = 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png';
if (fs.existsSync(ios)) fs.copyFileSync('store/icon-1024.png', ios);
// launch screens
const splashes = [...(fs.existsSync(res) ? fs.readdirSync(res).filter(d => fs.existsSync(`${res}/${d}/splash.png`)).map(d => `${res}/${d}/splash.png`) : [])];
const iosSplash = 'ios/App/App/Assets.xcassets/Splash.imageset';
if (fs.existsSync(iosSplash)) splashes.push(...fs.readdirSync(iosSplash).filter(f => f.endsWith('.png')).map(f => `${iosSplash}/${f}`));
for (const f of splashes) {
  const h = fs.readFileSync(f), w = h.readUInt32BE(16), t = h.readUInt32BE(20);
  await q.setViewportSize({ width: w, height: t });
  await q.setContent(`<body style="margin:0;height:100vh;background:#ff6f4e;display:grid;place-items:center"><img src="${sheaf}" style="width:${Math.round(Math.min(w, t) * 0.26)}px">`);
  await q.waitForTimeout(60); await q.screenshot({ path: f });
}
await q.setViewportSize({ width: 1024, height: 500 });
await q.setContent(`<style>${font}h1{margin:0;font:800 140px/.82 Grandstander;color:#fff4dc;transform:rotate(-4deg);text-shadow:0 5px 0 #3b9be8,0 10px 0 #3b9be8,0 15px 0 #1f5fae}</style><body style="margin:0;height:500px;overflow:hidden;background:linear-gradient(#ffb35c 0 68%,#7cc04b 68%);position:relative"><h1 style="position:absolute;left:60px;top:72px">Blue<br>&nbsp;Street<br>Farm</h1><img src="${hero}" style="position:absolute;right:20px;top:-10px;height:510px">`);
await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(200); await q.screenshot({ path: 'store/feature-1024x500.png' });
// phone screenshots, 1080 x 1920
await p.click('#play');
const settle = 'for(let i=0;i<220;i++)farm.step(.033);for(let i=0;i<60;i++)farm.draw(.07);';
const shots = {
  '1-harvest': "farm.hero.x=-1;farm.hero.z=-14;farm.hero.dir=-2.2;farm.hero.carry=Array(12).fill('wheat');" + settle,
  '2-sell': "S.up.pack=2;farm.hero.x=1;farm.hero.z=3.4;farm.hero.dir=0.3;farm.hero.carry=Array(26).fill('wheat');S.till=120;" + settle,
  '3-crew': "S.up.pack=5;Object.assign(S.lv,{shed:1,helper:4,spot:2,cashier:1,corn:1,mill:1});farm.refresh();S.bags=20;S.hopper=30;S.money=1840;S.stock.flour=20;S.stock.corn=24;farm.hero.carry=[...Array(20).fill('wheat'),...Array(14).fill('corn'),...Array(10).fill('flour')];farm.hero.x=-1;farm.hero.z=0;" + settle,
  '4-pumpkins': "S.lv.pumpkin=1;farm.refresh();farm.hero.carry=Array(16).fill('pumpkin');farm.hero.x=-15;farm.hero.z=0;farm.hero.dir=-1;" + settle,
  '5-animals': "Object.assign(S.lv,{coop:2,cows:2});farm.refresh();S.cornTrough=30;S.wheatTrough=30;S.eggs=14;S.milk=9;farm.hero.x=18.5;farm.hero.z=-13.2;farm.hero.dir=0.8;farm.hero.carry=[...Array(8).fill('milk'),...Array(9).fill('egg')];" + settle,
};
for (const [n, code] of Object.entries(shots)) { await p.evaluate(`{const S=farm.S;${code}farm.hud()}`); await p.waitForTimeout(100); await p.screenshot({ path: `store/screenshots/${n}.png` }); }
await b.close();
