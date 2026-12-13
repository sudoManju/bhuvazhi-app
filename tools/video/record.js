// Records the "About BhuVazhi" walkthrough video from the live prototype.
// Usage: node tools/video/record.js [baseUrl] [outDir]
//   baseUrl defaults to http://localhost:8000/ (serve app/ with `python3 -m http.server 8000`).
//   Set STUB_TILES=path/to/tile.png to replace OpenStreetMap tiles (for machines with no internet).
// Writes about.webm and cues.json (caption timings) into outDir. Then run make.js.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const U = process.argv[2] || 'http://localhost:8000/';
const OUT = process.argv[3] || path.join(__dirname, 'out');
const W = 1280, H = 720;
fs.mkdirSync(OUT, { recursive: true });

const OVERLAY_CSS = `
#bv-cap{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99999;width:min(1080px,92vw);background:#0F1A1F;color:#fff;border-radius:14px;padding:14px 20px 16px;font:500 21px/1.4 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25);transition:opacity .35s;pointer-events:none}
#bv-cap .role{display:inline-block;font:700 12px/1 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;background:#A3431C;color:#fff;padding:6px 9px;border-radius:6px;margin-bottom:8px}
#bv-cap.hide{opacity:0}
#bv-card{position:fixed;inset:0;z-index:100000;background:#F6F4EF;color:#16232A;display:flex;flex-direction:column;justify-content:center;padding:0 110px;transition:opacity .5s;font-family:'Space Grotesk',Inter,sans-serif}
#bv-card.hide{opacity:0;pointer-events:none}
#bv-card .bar{position:absolute;left:0;right:0;top:0;height:12px;background:#A3431C}
#bv-card .eb{font:700 18px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#A3431C}
#bv-card h1{font:700 64px/1.05 'Space Grotesk',sans-serif;margin:18px 0 20px;max-width:960px}
#bv-card p{font:400 24px/1.45 Inter,sans-serif;color:#4E5A60;max-width:900px;margin:0}
#bv-card .kn{font:600 28px 'Noto Sans Kannada',sans-serif;color:#4E5A60;margin-top:-6px;margin-bottom:12px}
#bv-cur{position:fixed;z-index:100001;width:22px;height:22px;margin:-4px 0 0 -4px;pointer-events:none;transition:transform .08s}
#bv-cur.down{transform:scale(.8)}
.proto-banner, .store-notice, .toast{display:none!important}`;

const CURSOR = `<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 2l15 10-7 1.5L8.5 21z" fill="#16232A" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

const cues = []; let t0 = 0, open = null;
const now = () => (Date.now() - t0) / 1000;

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: OUT, size: { width: W, height: H } } });
  if (process.env.STUB_TILES) { const png = fs.readFileSync(process.env.STUB_TILES); await ctx.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 200, contentType: 'image/png', body: png })); }
  await ctx.addInitScript(() => { localStorage.clear(); localStorage.setItem('bhuvazhi-storage-notice', '1'); });
  const p = await ctx.newPage();
  t0 = Date.now();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));

  const prep = async () => p.evaluate(({ css, cur }) => {
    if (document.getElementById('bv-style')) return;
    const st = document.createElement('style'); st.id = 'bv-style'; st.textContent = css; document.head.appendChild(st);
    const c = document.createElement('div'); c.id = 'bv-cap'; c.className = 'hide'; document.body.appendChild(c);
    const k = document.createElement('div'); k.id = 'bv-card'; k.className = 'hide'; document.body.appendChild(k);
    const m = document.createElement('div'); m.id = 'bv-cur'; m.innerHTML = cur; m.style.left = '-40px'; m.style.top = '-40px'; document.body.appendChild(m);
    addEventListener('mousemove', (e) => { m.style.left = e.clientX + 'px'; m.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => m.classList.add('down'), true); addEventListener('mouseup', () => m.classList.remove('down'), true);
  }, { css: OVERLAY_CSS, cur: CURSOR });
  const wait = (s) => p.waitForTimeout(s * 1000);
  const go = async (hash, s = 1.2) => { await p.evaluate((h) => { location.hash = h; }, hash); await wait(s); };
  const endCue = () => { if (open) { open.end = now(); cues.push(open); open = null; } };
  const cap = async (role, text, hold = 0) => {
    endCue();
    await p.evaluate(({ role, text }) => { const c = document.getElementById('bv-cap'); c.innerHTML = (role ? `<span class="role">${role}</span><br>` : '') + text; c.className = ''; }, { role, text });
    open = { start: now(), role, text };
    if (hold) await wait(hold);
  };
  const hideCap = async () => { endCue(); await p.evaluate(() => { document.getElementById('bv-cap').className = 'hide'; }); };
  const card = async (eb, h, sub, kn, hold) => {
    endCue(); await p.evaluate(() => { const m = document.getElementById('bv-cur'); m.style.left = '-40px'; m.style.top = '-40px'; });
    await p.evaluate(({ eb, h, sub, kn }) => { const k = document.getElementById('bv-card'); k.innerHTML = `<div class="bar"></div><div class="eb">${eb}</div><h1>${h}</h1>${kn ? `<div class="kn">${kn}</div>` : ''}<p>${sub}</p>`; k.className = ''; }, { eb, h, sub, kn });
    open = { start: now(), role: eb, text: h + ' ' + sub };
    await wait(hold); endCue();
    await p.evaluate(() => { document.getElementById('bv-card').className = 'hide'; }); await wait(0.6);
  };
  const scroll = async (y, s = 1.4) => { await p.evaluate((y) => scrollTo({ top: y, behavior: 'smooth' }), y); await wait(s); };

  // Moves the drawn cursor to the element, then clicks it.
  const press = async (sel, pause = 0.6) => { const el = p.locator(sel).first(); await el.scrollIntoViewIfNeeded(); const bb = await el.boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 18 }); await wait(0.15); await el.click(); await wait(pause); };
  const type = async (sel, text) => { await press(sel, 0.1); await p.locator(sel).first().pressSequentially(text, { delay: 55 }); await wait(0.4); };

  await p.goto(U + '#/'); await wait(1.5); await prep();

  // 0. Title
  await card('About BhuVazhi · ಭೂವಳಿ', 'Find the history around you. Help protect it.', 'A short tour for everyone: citizens, moderators, scholars, government officers, custodians, planners and visitors.', '', 5.5);

  // 1. What it is
  await cap('What it is', 'BhuVazhi brings every record of a heritage site in Karnataka onto one page, with each source side by side, in Kannada and English.', 4.5);
  await cap('What it is', 'When a hero stone, inscription, kalyani or fort wall is at risk, a report becomes a numbered case that moves step by step until someone is formally responsible for it.');
  await scroll(560, 3); await scroll(1130, 2.5);
  await cap('Six steps', 'Every case passes six steps: triage, revenue check, scholar review, government action, custody, and public discovery. Each step has an owner and a time limit.', 5);
  await hideCap();

  // 2. Visitor / citizen: explore
  await go('#/explore', 1.5);
  await cap('Citizens and visitors', 'Explore the map. A pin\'s shape and colour show protection: ASI, State protected, or unprotected. At-risk sites show only an area, never an exact spot.', 1.5);
  await press('.site-item[data-id="bangalore-fort"]', 2.2);
  await press('.site-item[data-id="begur-panchalingeshwara"]', 2.2);
  await press('#selcard a.btn-p', 1.5);
  await cap('Citizens and visitors', 'Each site page shows the story, the inscription and the condition today, plus every source that records it, linked back to ASI, DAMH, Wikidata and others.');
  await scroll(450, 2.5); await scroll(950, 3);
  await hideCap();

  // 3. Citizen app: check a site, offline
  await go('#/m/onboard', 1);
  await cap('Citizen app', 'The phone app works offline. No account is needed to explore.', 1.2);
  await press('[data-act=start]', 1); await press('[data-act=done]', 1.6);
  await cap('Citizen app', 'At a site, tap Check: say how it looks today and take two photos. Each photo keeps its time and place so scholars can date it.', 0.6);
  await go('#/m/capture', 1);
  await press('[data-act=next]', 0.9); await press('[data-act=status][data-i="2"]', 0.9); await press('[data-act=next]', 0.9);
  await press('input[data-change=ack]', 0.4); await press('[data-act=shot][data-i="0"]', 0.5); await press('[data-act=shot][data-i="1"]', 0.6); await press('[data-act=next]', 1); await press('[data-act=next]', 1.2);
  await cap('Citizen app', 'No signal? It is saved on the phone and uploads by itself when you are back online. An urgent condition opens a case.', 0.5);
  await press('text=Open uploads', 1.2); await press('[data-act=wifi]', 2.2);
  await hideCap();

  // 4. Citizen web: report and track
  await go('#/report', 1.4);
  await cap('Report a site', 'Found a stone that is not on any record? Report it in four short steps: where it is, what it is, photos, and how to reach you.', 0.5);
  const mb = await p.locator('#rmap').boundingBox();
  await p.mouse.move(mb.x + mb.width * 0.45, mb.y + mb.height * 0.4, { steps: 20 }); await p.mouse.click(mb.x + mb.width * 0.45, mb.y + mb.height * 0.4); await wait(0.8);
  await press('[data-act=next]', 0.8);
  await type('textarea', 'Carved stone with a warrior, near the lake fence.');
  await press('label.pill', 0.5); await press('[data-act=next]', 0.8); await press('[data-act=next]', 1.4);
  const id = (await p.locator('.done-box .mono').innerText()).trim();
  await cap('Report a site', `You get a case number, ${id}. Anyone can follow it. The ring fills one segment for each step passed.`, 0.6);
  await press('text=Track this case', 3.2);
  await hideCap();

  // 5. Moderator
  await go('#/signin', 1);
  await cap('Moderators', 'Staff sign in with a one-time link. The case board shows every case, what each one is waiting on, and which deadlines are close.', 0.4);
  await type('input[name=who]', 'moderator@example.org'); await press('text=Send sign-in link', 0.7); await press('text=Prototype: open the link', 2.6);
  await press(`a.kcard[href*="${id}"]`, 1.4);
  await cap('Moderators · Step 1', 'Triage: the photos and location are checked, and any record within 150 metres is merged so the same stone is never filed twice.', 3.5);
  await press('[data-act=confirm]', 1.2);

  // 6. Tahsildar
  await go(`#/officer/tahsildar?case=${id}`, 1.2);
  await cap('Revenue officer · Step 2', 'Officers need no account. A secure link opens this one case. The Tahsildar confirms the land status and survey number, and signs.', 1.5);
  await press('text=This is me, continue', 1); await press('text=Respond', 1); await type('input[data-input=ref]', 'Sy. No. 42'); await press('text=Sign and send', 2.2);

  // 7. Scholar
  await go(`#/console/case/${id}`, 1.2); await press('[data-act=confirm]', 1.4);
  await cap('Scholars · Step 3', 'Two scholars date the find and read any inscription against Epigraphia Carnatica. Over 100 years old means it qualifies for protection.', 4);
  await press('[data-act=confirm]', 1.4);

  // 8. Government action
  await cap('DAMH, ASI or Muzrai · Step 4', 'Government action. Track A sends a protection proposal to the State Archaeology department (DAMH) or ASI. Track B sends temple property to Muzrai.', 3.5);
  await go(`#/console/case/${id}/dossier`, 1);
  await cap('DAMH, ASI or Muzrai · Step 4', 'BhuVazhi prepares the dossier: photos, land record, scholar verdict and map, ready to sign and send.');
  await scroll(500, 2.4); await scroll(0, 1);
  await go(`#/officer/damh?case=${id}`, 1);
  await cap('DAMH, ASI or Muzrai · Step 4', 'The department answers from its own secure link, and the notification reference is saved on the case.', 3.2);
  await go(`#/console/case/${id}`, 1.2);
  await type('input[data-input=gazette]', 'KA-GAZ-SAMPLE-1'); await press('[data-act=confirm]', 1.4);

  // 9. Custodian
  await cap('Custodian · Step 5', 'A custodian, such as the department or the panchayat, accepts responsibility. Only then is the exact location released.', 2.5);
  await press('[data-act=release]', 1); await press('[data-act=confirm]', 1.4);

  // 10. Discovery live
  await cap('Visitors and tourism · Step 6', 'Discovery live: the site joins the public map, with its story and sources, and is shared with tourism and transit listings.', 3);
  await press('[data-act=confirm]', 1.4);
  await go(`#/track/${id}`, 1.2);
  await cap('Everyone', 'The citizen who reported it sees the full ring: the stone is protected, has a custodian, and is on the map.', 3.5);

  // 11. Escalation
  await go('#/m/escalate/CASE-KA-BLR-0147', 1);
  await cap('When a case stalls', 'If a step passes its time limit, the citizen can file a grievance on iPGRS, Janaspandana, CPGRAMS or RTI, and save the acknowledgement number on the case.', 0.5);
  await press('[data-act=next]', 1.2); await press('[data-act=next]', 1); await type('input[data-input=no]', 'IPGRS-2026-1234'); await press('[data-act=next]', 2.2);

  // 12. Planner
  await go('#/console/planner', 1.5);
  await cap('Planners', 'Planners check a road, pipeline or building footprint against protected and recorded sites before work starts, and export the result.', 1);
  await press('[data-act=check]', 3.5);
  await hideCap();

  // 13. Close
  await go('#/', 0.5);
  await card('Open source · Kannada and English', 'BhuVazhi', 'Prototype with sample data. Not a government service.<br>Try it: sudomanju.github.io/bhuvazhi-app', 'ಭೂವಳಿ', 5.5);

  const total = now();
  const vid = await p.video().path();
  await ctx.close(); await b.close();
  fs.renameSync(vid, path.join(OUT, 'about.webm'));

  fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify({ caseId: id, total, cues }, null, 1));
  console.log('cues', cues.length, 'length', now().toFixed(1) + 's', errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors');
})();
