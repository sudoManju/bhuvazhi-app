// Records the "About BhuVazhi" explainer (tools/video/explainer.html + scenes.js) using app screenshots from shots.js.
// Usage: node tools/video/record.js [outDir]   (run shots.js into the same outDir first)
// Writes about.webm and cues.json into outDir. Then run make.js.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'out');
const SCENES = require('./scenes.js');
const LOGO = fs.readFileSync(path.join(__dirname, '..', '..', 'app', 'favicon.svg'), 'utf8');

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } });
  await ctx.route('http://bv.local/**', (r) => {
    const u = new URL(r.request().url()).pathname;
    const f = u === '/' ? path.join(__dirname, 'explainer.html') : path.join(OUT, u.replace(/^\/+/, ''));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: f.endsWith('.png') ? 'image/png' : 'text/html', body: fs.readFileSync(f) });
  });
  const p = await ctx.newPage(); const t0 = Date.now();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://bv.local/'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  const startAt = (Date.now() - t0) / 1000;
  await p.evaluate(([s, l]) => { window.run(s, l); }, [SCENES, LOGO]);
  await p.waitForFunction(() => window.__done, null, { timeout: 300000, polling: 200 });
  const done = await p.evaluate(() => window.__done);
  await p.waitForTimeout(300);
  const total = (Date.now() - t0) / 1000;
  const vid = await p.video().path(); await ctx.close(); await b.close();
  fs.renameSync(vid, path.join(OUT, 'about.webm'));
  fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify({ startAt, total, length: done.total, cues: done.cues, scenes: SCENES.map(({ id, group, persona, title, dur }) => ({ id, group, persona, title, dur })) }, null, 1));
  console.log('length', done.total.toFixed(1) + 's', 'cues', done.cues.length, errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors');
})();
