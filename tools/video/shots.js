// Captures the app screens used in the explainer video into tools/video/out/shots/.
// Usage: node tools/video/shots.js [baseUrl] [outDir]
// Map tiles: set TILES=dir (z/x/y.png from basemap.py) when OpenStreetMap is not reachable.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const U = process.argv[2] || 'http://localhost:8000/';
const OUT = path.join(process.argv[3] || path.join(__dirname, 'out'), 'shots');
fs.mkdirSync(OUT, { recursive: true });

const DESK = [
  ['explore', '#/explore', async (p) => { await p.click('.site-item[data-id="begur-panchalingeshwara"]'); }],
  ['site', '#/site/begur-panchalingeshwara'],
  ['report', '#/report', async (p) => { const b = await p.locator('#rmap').boundingBox(); await p.mouse.click(b.x + b.width * .45, b.y + b.height * .4); await p.waitForTimeout(400); await p.click('[data-act=next]'); await p.locator('textarea').fill('Carved stone with a warrior, near the lake fence.'); await p.locator('label.pill').first().click(); }],
  ['track', '#/track/CASE-KA-BLR-0142'],
  ['board', '#/console'],
  ['triage', '#/console/case/CASE-KA-BLR-0157'],
  ['scholar', '#/console/case/CASE-KA-BLR-0151'],
  ['govt', '#/console/case/CASE-KA-BLR-0142'],
  ['dossier', '#/console/case/CASE-KA-BLR-0142/dossier'],
  ['custody', '#/console/case/CASE-KA-BLR-0128'],
  ['live', '#/console/case/CASE-KA-BLR-0119?gate=6'],
  ['planner', '#/console/planner', async (p) => { await p.click('[data-act=check]'); }],
  ['home', '#/'],
];
const PHONE = [
  ['m-explore', '#/m/explore'],
  ['m-check', '#/m/capture', async (p) => { await p.click('[data-act=next]'); await p.click('[data-act=status][data-i="2"]'); }],
  ['m-queue', '#/m/queue'],
  ['m-case', '#/m/case/CASE-KA-BLR-0142'],
  ['m-escalate', '#/m/escalate/CASE-KA-BLR-0147', async (p) => { await p.click('[data-act=next]'); }],
  ['o-tahsildar', '#/officer/tahsildar?case=CASE-KA-BLR-0149', async (p) => { await p.click('text=This is me, continue'); await p.click('text=Respond'); }],
  ['o-custodian', '#/officer/custodian?case=CASE-KA-BLR-0128'],
];

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const tiles = async (ctx) => {
    if (!process.env.TILES) return;
    await ctx.route(/tile\.openstreetmap\.org\/(\d+)\/(\d+)\/(\d+)\.png/, (r) => {
      const m = r.request().url().match(/(\d+)\/(\d+)\/(\d+)\.png/); const f = path.join(process.env.TILES, m[1], m[2], m[3] + '.png');
      return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' });
    });
  };
  const run = async (list, vp, extra) => {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, ...extra }); await tiles(ctx);
    await ctx.addInitScript(() => { if (!sessionStorage.getItem('bv-init')) { localStorage.clear(); localStorage.setItem('bhuvazhi-storage-notice', '1'); localStorage.setItem('bhuvazhi-prototype-v1', JSON.stringify({ signedIn: true, onboarded: true, permsAsked: true })); sessionStorage.setItem('bv-init', '1'); } });
    const p = await ctx.newPage();
    await p.goto(U); await p.addStyleTag({ content: '.proto-banner{display:none!important}' });
    for (const [name, hash, act] of list) {
      await p.evaluate((h) => { location.hash = h; }, hash); await p.waitForTimeout(900);
      if (act) { await act(p); await p.waitForTimeout(900); }
      await p.evaluate(() => { document.querySelectorAll('.proto-banner,.toast,.roles,.proto-bar').forEach((e) => (e.style.display = 'none')); });
      await p.waitForTimeout(1200);
      await p.screenshot({ path: path.join(OUT, name + '.png') });
    }
    await ctx.close();
  };
  await run(DESK, { width: 1280, height: 800 });
  await run(PHONE, { width: 390, height: 844 }, { isMobile: true, hasTouch: true });
  await b.close(); console.log('shots', fs.readdirSync(OUT).length);
})();
