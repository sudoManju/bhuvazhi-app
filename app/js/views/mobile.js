import { store, t, nm, esc, go, toast, mark, progress, caseProgress, caseDone, icon, pinGlyph, tierChip, protChip, makeMap, addSitePins, onLoad, maskOverlay, haversine, getCase, getSite, today, todayFull, nowTime, SITES, GATES } from '../core.js';
import { ERAS } from '../data.js';
import { caseRow } from './public.js';
import { FAQ, PAGES } from '../content.js';
import { faqList } from './landing.js';

const ME = [77.625, 12.905]; // sample "you are here" for the prototype
const kn = () => store.s.lang === 'kn';
const distKm = (x) => (haversine(ME, x.ll) / 1000);

function frame(inner, opts = {}) {
  const tabs = [['explore', 'map', 'tab1'], ['nearby', 'list', 'tab2'], ['capture', 'camera', 'tab3'], ['cases', 'cases', 'tab4'], ['profile', 'user', 'tab5']];
  return `<div class="m-stage">
  <div class="m-info">
    <a href="#/" class="brand-inv">${mark(26)} BhuVazhi</a>
    <h1 class="h1">Citizen app</h1>
    <p>This is the mobile app for citizens: explore offline, check a site, report an unlisted stone and follow your cases. On a phone it fills the screen.</p>
    <p class="tiny">Prototype · sample data. Your location is simulated near Bommanahalli, Bengaluru.</p>
    <div class="col gap8"><a href="#/tour">Tour of every journey</a><a href="#/">Public website</a><a href="#/m/help">Help</a><button type="button" class="link-btn inv" data-act="lang">${esc(t('langBtn'))}</button></div>
  </div>
  <div class="phone"><div class="phone-notch" aria-hidden="true"></div>
    <div class="phone-status" aria-hidden="true"><span>${nowTime()}</span><span>${store.s.offline ? 'No signal' : '4G'} ▮▮▮</span></div>
    ${store.s.offline ? `<div class="m-offline" role="status">${icon('wifiOff', 14)} ${esc(t('offlineBanner'))}</div>` : ''}
    <div class="phone-screen ${opts.cls || ''}">${inner}</div>
    ${opts.tab ? `<nav class="tabbar" aria-label="App">${tabs.map(([k, ic, l]) => `<a href="#/m/${k}" class="${opts.tab === k ? 'on' : ''}" ${opts.tab === k ? 'aria-current="page"' : ''}>${icon(ic, 22)}<span>${esc(t(l))}</span></a>`).join('')}</nav>` : ''}
  </div>
</div>`;
}
const mhead = (title, back = true, right = '') => `<header class="m-head">${back ? `<button type="button" class="icon-btn" data-act="back" aria-label="${esc(t('back'))}">${icon('back')}</button>` : '<span class="w40"></span>'}<h1>${esc(title)}</h1>${right || '<span class="w40"></span>'}</header>`;

export function entry() { return { redirect: store.s.onboarded ? '#/m/explore' : '#/m/onboard' }; }

export function screen(name, id, q) {
  const f = { onboard, perms, notifs, help: mHelp, legal, explore, nearby, site: mSite, sensitive, capture, queue, cases, 'case': mCase, escalate, profile }[name];
  if (!f) return { redirect: '#/m' };
  const v = f(id, q);
  if (v.redirect) return v;
  return { shell: 'mobile', title: v.title || 'App', html: frame(v.html, v), actions: v.actions, mount: v.mount, keepScroll: true };
}

// ---------- Onboarding & consent ----------
const OB = { step: 0, showName: false, contact: false };
function onboard() {
  let html;
  if (OB.step === 0) html = `<div class="m-pad m-hero"><span class="hero-mark">${mark(84)}</span><h1 class="m-title">BhuVazhi</h1><div class="kn-sub big" lang="kn">ಭೂವಳಿ</div><p class="lead">${esc(t('tagline'))}</p>
    <p class="sub">${esc(t('chooseLang'))}</p><div class="seg big"><button type="button" class="${kn() ? 'on' : ''}" data-act="setLang" data-l="kn" lang="kn">ಕನ್ನಡ</button><button type="button" class="${!kn() ? 'on' : ''}" data-act="setLang" data-l="en">English</button></div>
    <button type="button" class="btn btn-p full" data-act="start">${esc(t('startExploring'))}</button><button type="button" class="btn btn-g full" data-act="contrib">${esc(t('contribute'))}</button><p class="sub tiny center">${esc(t('noAccount'))}</p></div>`;
  else if (OB.step === 1) html = `${mhead('Become a contributor')}<form class="m-pad" data-submit="code">
    <label class="fld">Phone number or email<input type="text" autocomplete="off" placeholder="Do not use real details in the prototype"></label>
    <section class="pane soft"><strong>What we keep, and why</strong><ul class="sub"><li><strong>Phone or email</strong>: to sign you in and tell you about reviews</li><li><strong>Photos with location and time</strong>: so scholars can find and date the site</li><li><strong>Not kept</strong>: phone model, contacts, other photo data</li></ul><a href="#/m/legal/privacy">Read the full privacy notice (ಕನ್ನಡ / English)</a></section>
    <p class="sub tiny">Optional. You can change these any time in Profile.</p>
    <label class="tick"><input type="checkbox"> Show my display name on sites I help document</label><label class="tick"><input type="checkbox"> Let verified researchers contact me about my submissions</label>
    <p class="sub tiny">Under the DPDP Act 2023 you can download or delete your data from Profile › My data. Deleting your account keeps verified heritage records but removes your name from them.</p>
    <button class="btn btn-p full" type="submit">Agree and send code</button></form>`;
  else html = `${mhead('Enter the code')}<form class="m-pad" data-submit="verify"><p class="sub">We sent a 6-digit code. In the prototype, any 6 digits work.</p>
    <label class="fld">Code<input inputmode="numeric" maxlength="6" placeholder="123456" class="code-input" value="246810"></label><button class="btn btn-p full" type="submit">Verify</button></form>`;
  return { title: 'Welcome', html, actions: {
    setLang(el) { store.s.lang = el.dataset.l; store.save(); return 'render'; },
    start() { store.s.onboarded = true; store.save(); go(store.s.permsAsked ? '#/m/explore' : '#/m/perms'); },
    contrib() { OB.step = 1; return 'render'; },
    code() { OB.step = 2; return 'render'; },
    verify() { store.s.onboarded = true; store.s.contributor = true; store.save(); OB.step = 0; toast('Signed in as a contributor.'); go(store.s.permsAsked ? '#/m/explore' : '#/m/perms'); },
    back() { OB.step = Math.max(0, OB.step - 1); return 'render'; },
  } };
}

// ---------- Explore (discovery map) ----------
const EX = { radius: true, unchecked: false, from: 0, to: 6, sel: 'begur-panchalingeshwara' };
function explore() {
  const T = (k) => esc(t(k));
  return { title: 'Explore', tab: 'explore', cls: 'no-pad',
    html: `<div class="m-map-screen"><div id="xmap" class="map map-fill"></div>
    <div class="m-map-top"><form class="search m" data-submit="none" role="search">${icon('search', 18)}<input type="search" placeholder="${esc(t('searchSites'))}" data-input="q" aria-label="${esc(t('searchSites'))}"></form>
      <div class="row gap6 scroll-x"><button type="button" class="pill sm ${EX.radius ? 'on' : ''}" data-act="radius">${T('within5')}</button><button type="button" class="pill sm ${EX.unchecked ? 'on' : ''}" data-act="unchecked">${T('showUnchecked')}</button><button type="button" class="pill sm" data-act="layers">${icon('layers', 14)} ${T('layers')}</button></div></div>
    <div class="m-sheet" id="xsheet"></div>
    <div class="m-era"><div class="row between tiny"><strong>${T('era')}: <span id="eralbl"></span></strong><span id="xcount"></span></div>
      <div class="era-row" role="group" aria-label="${T('era')}">${ERAS.map((e, i) => `<button type="button" data-act="era" data-i="${i}" class="era-btn" lang="${kn() ? 'kn' : 'en'}">${esc(kn() ? e.shortKn : e.short)}</button>`).join('')}</div></div>
    </div>`,
    actions: {
      none() {},
      radius(el) { EX.radius = !EX.radius; el.classList.toggle('on'); this._refresh(); },
      unchecked(el) { EX.unchecked = !EX.unchecked; el.classList.toggle('on'); this._refresh(); },
      layers() { toast('Layers: protection status, condition, masked areas. Satellite imagery is not used.'); },
      q(el) { EX.q = el.value.toLowerCase(); this._refresh(); },
      era(el) {
        const i = +el.dataset.i;
        if (EX.from === EX.to && EX.from === i) { EX.from = 0; EX.to = 6; }
        else if (EX.from === 0 && EX.to === 6) { EX.from = i; EX.to = i; }
        else if (i < EX.from) EX.from = i; else if (i > EX.to) EX.to = i; else { EX.from = i; EX.to = i; }
        this._refresh();
      },
      pick(el) { this._pick(el.dataset.id); },
    },
    mount() {
      const v = this;
      const map = makeMap(document.getElementById('xmap'), { center: [77.615, 12.9], zoom: 11.6, nav: false });
      let markers = [];
      if (map) onLoad(map, () => {
        map.addSource('me', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Point', coordinates: ME } } });
        map.addLayer({ id: 'me-halo', type: 'circle', source: 'me', paint: { 'circle-radius': 14, 'circle-color': '#164C86', 'circle-opacity': 0.18 } });
        map.addLayer({ id: 'me', type: 'circle', source: 'me', paint: { 'circle-radius': 6, 'circle-color': '#164C86', 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
      });
      v.actions._pick = (id) => {
        EX.sel = id; const x = getSite(id); const sh = document.getElementById('xsheet');
        if (!x) { sh.innerHTML = ''; return; }
        sh.innerHTML = `<div class="grab"></div><div class="row between"><div><strong>${esc(nm(x))}</strong><div class="sub tiny">${esc(kn() ? ERAS[x.era].kn : ERAS[x.era].en)} · ${distKm(x).toFixed(1)} ${esc(t('km'))}</div></div>${x.masked ? '<span class="pin-glyph pin-mask"></span>' : pinGlyph(x.prot)}</div>
          <div class="chips">${tierChip(x.tier)}<span class="chip">${esc(t(x.prot))}</span><span class="chip">${esc(t('sources'))} ${x.sources.length}</span></div>
          <div class="row gap8"><a class="btn btn-p grow" href="#/m/${x.sensitive ? 'sensitive' : 'site'}/${x.id}">${esc(t('openSite'))}</a>${x.masked || x.approx ? '' : `<a class="btn btn-g" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${x.ll[1]},${x.ll[0]}">${icon('pin', 18)}</a>`}</div>`;
        document.querySelectorAll('.map-pin').forEach((p) => p.classList.toggle('sel', p.dataset.id === id));
      };
      v.actions._refresh = () => {
        const vis = SITES.filter((x) => x.era >= EX.from && x.era <= EX.to && (!EX.radius || distKm(x) <= 5) && (EX.unchecked || x.tier > 1) && (!EX.q || (x.en + x.kn).toLowerCase().includes(EX.q)));
        markers.forEach((m) => m.remove());
        markers = addSitePins(map, vis, (id) => v.actions._pick(id));
        document.querySelectorAll('.era-btn').forEach((b) => b.classList.toggle('on', +b.dataset.i >= EX.from && +b.dataset.i <= EX.to));
        const E = (i) => (kn() ? ERAS[i].kn : ERAS[i].en);
        document.getElementById('eralbl').textContent = EX.from === 0 && EX.to === 6 ? (kn() ? 'ಎಲ್ಲಾ' : 'All') : EX.from === EX.to ? E(EX.from) : E(EX.from) + ' – ' + E(EX.to);
        document.getElementById('xcount').textContent = `${vis.length} ${kn() ? 'ತಾಣಗಳು' : 'sites'}`;
        if (!vis.find((x) => x.id === EX.sel)) v.actions._pick(vis[0] ? vis[0].id : null); else v.actions._pick(EX.sel);
        if (!vis.length) document.getElementById('xsheet').innerHTML = `<div class="grab"></div><div class="m-empty" role="status">${icon('search', 28)}<strong>No sites match</strong><p class="sub tiny">Try another spelling, widen the era, or switch off "Within 5 km".</p></div>`;
      };
      v.actions._refresh();
      return () => map && map.remove();
    } };
}

// ---------- Nearby & offline packs ----------
const NB = { dl: 0 };
let dlTimer = null;
function nearby() {
  const list = SITES.slice().sort((a, b) => distKm(a) - distKm(b));
  return { title: 'Nearby', tab: 'nearby',
    html: `${mhead(t('nearby'), false, `<a class="icon-btn" href="#/m/explore" aria-label="Map view">${icon('map')}</a>`)}<div class="m-pad">
    <section class="pane soft"><div class="row between"><strong>${esc(t('offlinePacks'))}</strong><span class="tiny sub">Works with no signal</span></div>
      <div class="pack"><span>Bengaluru Urban · 38 MB</span><span class="chip chip-green">Saved · 2 Dec</span></div>
      <div class="pack"><span>Ramanagara · 21 MB</span>${NB.dl >= 100 ? '<span class="chip chip-green">Saved · today</span>' : NB.dl > 0 ? `<span class="prog"><span style="width:${NB.dl}%"></span></span>` : '<button type="button" class="btn btn-g btn-sm" data-act="dl">Download</button>'}</div></section>
    <ul class="m-list">${list.map((x) => `<li><a href="#/m/${x.sensitive ? 'sensitive' : 'site'}/${x.id}">${x.masked ? '<span class="pin-glyph pin-mask"></span>' : pinGlyph(x.prot, x.tier === 1 ? 'dashed' : '')}<span class="grow"><strong>${esc(nm(x))}</strong><span class="sub tiny block">${x.masked ? esc(t('masked')) : esc(x.type) + ' · ' + esc(t(x.prot)) + ' · ' + x.sources.length + ' ' + esc(t('sources'))}</span></span><span class="tiny">${x.masked ? '~' : ''}${distKm(x).toFixed(1)} ${esc(t('km'))}</span></a></li>`).join('')}</ul></div>`,
    actions: { dl() { clearInterval(dlTimer); NB.dl = 1; dlTimer = setInterval(() => { NB.dl = Math.min(100, NB.dl + 12); if (NB.dl >= 100) { clearInterval(dlTimer); toast('Ramanagara saved for offline use.'); } window.__bv.rerender(); }, 350); return 'render'; } } };
}

// ---------- Site (mobile) ----------
const MS = { ins: 0, tx: false };
function mSite(id) {
  const x = getSite(id || 'begur-panchalingeshwara');
  if (!x) return { redirect: '#/m/explore' };
  if (x.sensitive) return { redirect: '#/m/sensitive/' + x.id };
  const ins = ['[Original text, line by line]', '[Roman transliteration]', '[English and Kannada translation]'];
  return { title: x.en,
    html: `<div class="m-photo">${icon('camera', 30)}<button type="button" class="icon-btn float" data-act="back" aria-label="${esc(t('back'))}">${icon('back')}</button><small>Photo: Wikimedia Commons · [author] · CC-BY-SA 4.0</small></div>
    <div class="m-pad"><div class="eyebrow">${esc(x.type)} · ${esc(kn() ? ERAS[x.era].kn : ERAS[x.era].en)}</div><h1 class="m-title sm">${esc(x.en)}</h1><div class="kn-sub" lang="kn">${esc(x.kn)}</div>
    ${x.alias ? `<p class="sub tiny">${esc(x.alias)}</p>` : ''}<div class="chips">${tierChip(x.tier)}${protChip(x)}<span class="chip">${distKm(x).toFixed(1)} ${esc(t('km'))}</span></div>
    <section class="pane"><div class="row gap8"><button type="button" class="play" data-act="play" aria-label="Play">${icon('play', 20)}</button><div class="grow"><strong>${esc(t('listen'))}</strong><div class="bar"><span id="mbar"></span></div><div class="sub tiny">Narration verified by [Scholar name], [Institution]</div></div></div>
      <button type="button" class="link-btn" data-act="tx">${MS.tx ? 'Hide transcript' : 'Show transcript'}</button>${MS.tx ? '<p class="sub">[Verified narration transcript, around 220 words, in the selected language. Written for listening at the site.]</p>' : ''}</section>
    <h2 class="h3">${esc(t('story'))}</h2><p>${esc(x.story)}</p>
    <h2 class="h3">${esc(t('inscription'))}</h2><div class="seg">${['Original', 'Translit.', 'Translation'].map((l, i) => `<button type="button" class="${MS.ins === i ? 'on' : ''}" data-act="ins" data-i="${i}">${l}</button>`).join('')}</div><div class="ins-box">${esc(ins[MS.ins])}</div>
    <h2 class="h3">${esc(t('sourcesH'))}</h2><p class="sub tiny">${x.sources.length} records describe this site. BhuVazhi links them and points back to each.</p>
    <div class="src-stack">${x.sources.map((s) => `<div class="src sm"><div class="src-abbr">${esc(s.abbr)}</div><div><strong>${esc(s.name)}</strong><div class="sub tiny">${esc(s.ref)} · listed as ${esc(s.listedAs)}</div></div></div>`).join('')}</div>
    <section class="pane"><div class="row between"><strong>${esc(t('conditionToday'))}</strong><span class="cond cond-${x.cond === 'Intact' ? 'ok' : 'bad'}">${esc(x.cond)}</span></div><p class="sub tiny">Checked ${esc(x.condWhen)} · ${x.checks} citizen checks this year</p>
      <a class="btn btn-p full" href="#/m/capture?site=${x.id}">${esc(t('checkSite'))}</a></section>
    <h2 class="h3">${esc(t('visiting'))}</h2><p class="sub">${esc(x.visiting)}</p>
    ${x.masked || x.approx ? `<p class="note">${icon('pin', 16)} ${esc(x.masked ? t('masked') : t('approx'))}</p>` : `<a class="btn btn-g full" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${x.ll[1]},${x.ll[0]}">${icon('pin', 18)} ${esc(t('directions'))}</a>`}
    </div>`,
    actions: {
      ins(el) { MS.ins = +el.dataset.i; return 'render'; }, tx() { MS.tx = !MS.tx; return 'render'; },
      play(el) { const b = document.getElementById('mbar'); b.style.transition = 'width 90s linear'; b.style.width = b.style.width === '100%' ? '0%' : '100%'; toast('Playing the 90 second story (prototype: no audio).'); },
    } };
}

// ---------- Sensitive ----------
const SN = { scholar: false };
function sensitive(id) {
  const x = getSite(id || 'anekal-megalith') || getSite('anekal-megalith');
  return { title: 'Sensitive site', cls: 'no-pad',
    html: `<div class="m-map-mini"><div id="snmap" class="map map-fill"></div><button type="button" class="icon-btn float" data-act="back" aria-label="${esc(t('back'))}">${icon('back')}</button>
      <div class="map-note">${SN.scholar ? `${icon('lock', 14)} 12.71xx° N, 77.70xx° E · ± 3 m (scholar view; prototype shows the area)` : `${icon('lock', 14)} Area within about 1 km`}</div></div>
    <div class="m-pad"><div class="seg"><button type="button" class="${!SN.scholar ? 'on' : ''}" data-act="view" data-v="0">View as public</button><button type="button" class="${SN.scholar ? 'on' : ''}" data-act="view" data-v="1">View as scholar</button></div>
    <div class="eyebrow">${esc(x.type)} · ${esc(ERAS[x.era].en)}</div><h1 class="m-title sm">${esc(SN.scholar ? '[Site name], ' + 'Anekal taluk' : x.en)}</h1>
    <div class="chips">${tierChip(3)}<span class="chip chip-red">${icon('lock', 12)} Location protected</span></div>
    ${SN.scholar ? `<dl class="kv"><dt>Village</dt><dd>[Village], Anekal taluk</dd><dt>Exact point</dt><dd>± 3 m</dd><dt>Masked since</dt><dd>14 Oct 2026</dd><dt>Reason</dt><dd>Illegal digging reported</dd></dl>
      <p class="note note-warn">${icon('alert', 16)} Your view of this location is logged. Do not share coordinates outside the platform.</p><button type="button" class="btn btn-d full" data-act="dir">Directions (scholar only)</button>`
    : `<section class="pane soft"><strong>Why we hide this location</strong><p class="sub">Sites like this have been dug up by treasure hunters. We show the area within about 1 km so you know it exists, but not the exact spot or directions.</p><p class="sub">Researchers can request access through their institution.</p><button type="button" class="btn btn-g full" data-act="req">Request research access</button></section>`}
    <h2 class="h3">${esc(t('story'))}</h2><p class="sub">${esc(x.story)}</p><p class="sub tiny">No directions button, no village name, and shared links carry no coordinates.</p></div>`,
    actions: { view(el) { SN.scholar = el.dataset.v === '1'; return 'render'; }, req() { toast('Request sent. Your institution confirms you, then a state coordinator grants access.'); }, dir() { toast('Opens turn-by-turn directions for verified scholars only. (Prototype)'); } },
    mount() { const m = makeMap(document.getElementById('snmap'), { center: x.ll, zoom: 12.3, nav: false, cooperative: true }); maskOverlay(m, x.ll); return () => m && m.remove(); } };
}

// ---------- Capture (check a site / lead) ----------
const CP = { step: 1, site: 0, status: 0, causes: [], ack: false, shots: [false, false], commons: false, credit: false, lead: false, leadNote: '', leadShot: false };
const COPTS = [['Intact', 'Same as before, cared for', 'ok'], ['Neglected', 'Overgrown, littered, cracking or silted', 'amber'], ['Encroachment threat', 'Construction, dumping, fencing or road work', 'red'], ['Renovation risk', 'Painted, cemented, sandblasted or rebuilt', 'red'], ['Missing or destroyed', 'I am at the spot and it is not there', 'red']];
const CAUSES = ['Construction', 'Road work', 'Dumping', 'Fencing', 'Paint / cement', 'Stone removed'];
function capture(_, q = {}) {
  const hq = Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] || ''));
  const near = SITES.filter((x) => !x.sensitive).sort((a, b) => distKm(a) - distKm(b)).slice(0, 3);
  if (hq.site && !CP._pre) { const ix = near.findIndex((x) => x.id === hq.site); const s0 = getSite(hq.site); if (ix < 0 && s0) near.unshift(s0); CP.site = Math.max(0, near.findIndex((x) => x.id === hq.site)); CP._pre = hq.site; }
  if (hq.site && CP._pre === hq.site) { const s0 = getSite(hq.site); if (s0 && !near.includes(s0)) near.unshift(s0); }
  const st = CP.step, urgent = CP.status >= 2;
  const site = near[CP.site] || near[0];
  let html = '';
  const bars = st >= 1 && st <= 4 && !CP.lead ? `<div class="bars">${[1, 2, 3, 4].map((i) => `<span class="${i <= st ? 'on' : ''}"></span>`).join('')}</div><div class="tiny sub">Step ${st} of 4</div>` : '';
  const offline = store.s.offline ? `<span class="chip">${icon('wifiOff', 12)} Offline</span>` : '';
  if (CP.done) {
    html = `${mhead(CP.lead ? 'Unlisted stone' : 'Check a site', false)}<div class="m-pad center">${icon('check', 44)}<h1 class="m-title sm">Saved to your queue</h1><p class="sub">${CP.lead ? 'Your lead goes to district scholars when you are back online. It is not added to the map unless a published source or a scholar confirms it.' : urgent ? 'Urgent: it uploads first and goes to DAMH, INTACH and the district scholar.' : 'It uploads when you have signal, then a moderator reviews it.'}</p>
      <div class="col gap8"><a class="btn btn-p" href="#/m/queue">Open uploads</a><button type="button" class="btn btn-g" data-act="again">Check another site</button></div></div>`;
  } else if (CP.lead) {
    html = `${mhead('Unlisted stone', true, offline)}<div class="m-pad"><section class="pane soft"><strong>Tell scholars about it</strong><p class="sub">This is not added to the map. It goes to district scholars as a lead, and appears only once a published source or a scholar confirms it.</p></section>
      <dl class="kv"><dt>Location</dt><dd>± 4 m locked</dd></dl>
      <button type="button" class="shot ${CP.leadShot ? 'done' : ''}" data-act="leadShot"><span class="thumb">${icon('camera', 22)}</span><span><strong>${CP.leadShot ? 'Photo added' : 'Add 1 photo'}</strong><span class="sub tiny block">Whole stone, in daylight</span></span></button>
      <label class="fld">What is it, in your words?<textarea rows="3" data-input="leadNote">${esc(CP.leadNote)}</textarea></label>
      <p class="note">${icon('alert', 14)} Do not clean or move the stone.</p>
      <button type="button" class="btn btn-p full" data-act="saveLead" ${CP.leadShot ? '' : 'disabled'}>Send as a lead</button></div>`;
  } else if (st === 1) {
    html = `${mhead(t('checkSite'), false, offline)}<div class="m-pad">${bars}<h2 class="h2">Which site are you at?</h2><p class="sub">We matched your location (± 4 m) to sites already in the record. Saved districts work offline.</p>
      <div class="opts">${near.map((n, i) => `<button type="button" class="opt ${CP.site === i ? 'on' : ''}" data-act="site" data-i="${i}"><span class="radio"></span><span class="grow"><strong>${esc(nm(n))}</strong><span class="sub tiny block">${esc(n.sources.map((s) => s.name.split(' ')[0]).join(' · '))}</span></span><span class="tiny">${distKm(n) < 1 ? Math.round(distKm(n) * 1000) + ' m' : distKm(n).toFixed(1) + ' km'}</span></button>`).join('')}</div>
      <button type="button" class="link-btn" data-act="lead">The stone in front of me is not listed</button></div>`;
  } else if (st === 2) {
    html = `${mhead(t('checkSite'), true, offline)}<div class="m-pad">${bars}<h2 class="h2">How does it look today?</h2><p class="sub tiny">Last check: ${esc(site.cond)}, ${esc(site.condWhen)}</p>
      <div class="opts">${COPTS.map((o, i) => `<button type="button" class="opt c-${o[2]} ${CP.status === i ? 'on' : ''}" data-act="status" data-i="${i}"><span class="radio"></span><span><strong>${o[0]}</strong><span class="sub tiny block">${o[1]}</span></span></button>`).join('')}</div>
      ${urgent ? `<h3 class="h3">What is happening? (pick any)</h3><div class="row gap6 wrap">${CAUSES.map((l, i) => `<button type="button" class="pill sm ${CP.causes.includes(i) ? 'on' : ''}" data-act="cause" data-i="${i}">${l}</button>`).join('')}</div><p class="note note-warn">Sent to DAMH and INTACH as soon as it uploads. Please stay safe and do not confront anyone.</p>` : ''}</div>`;
  } else if (st === 3) {
    html = `${mhead(t('checkSite'), true, offline)}<div class="m-pad">${bars}<h2 class="h2">Two photos</h2>
      <section class="pane soft"><strong>Do not clean the stone.</strong><p class="sub tiny">No water, chalk, kumkum, oil or brushing. Photograph it as you find it.</p><label class="tick"><input type="checkbox" ${CP.ack ? 'checked' : ''} data-change="ack"> I understand</label></section>
      ${[['Same view as the last photo', 'A faded guide of the last photo helps you line it up'], ['Close-up of any damage', 'Or of the carving, if nothing has changed']].map(([a, b], i) => `<button type="button" class="shot ${CP.shots[i] ? 'done' : ''}" data-act="shot" data-i="${i}"><span class="thumb">${icon(CP.shots[i] ? 'check' : 'camera', 22)}</span><span><strong>${a}</strong><span class="sub tiny block">${CP.shots[i] ? 'Taken · tap to retake' : b}</span></span></button>`).join('')}</div>`;
  } else {
    html = `${mhead(t('checkSite'), true, offline)}<div class="m-pad">${bars}<h2 class="h2">Check and save</h2>
      <dl class="kv"><dt>Site</dt><dd>${esc(nm(site))}</dd><dt>Condition</dt><dd>${COPTS[CP.status][0]}${CP.causes.length ? ' · ' + CP.causes.map((i) => CAUSES[i]).join(', ') : ''}</dd><dt>Photos</dt><dd>2</dd><dt>Goes to</dt><dd>${urgent ? 'DAMH, INTACH, district scholar' : 'District moderator'}</dd></dl>
      <p class="sub tiny">Phone model and other personal photo data are removed. Location and time are kept.</p>
      <label class="tick"><input type="checkbox" ${CP.commons ? 'checked' : ''} data-change="commons"> Also add my photos to Wikimedia Commons (CC-BY-SA 4.0), so the source records improve too</label>
      <label class="tick"><input type="checkbox" ${CP.credit ? 'checked' : ''} data-change="credit"> Show my display name with this check</label></div>`;
  }
  const blocked = st === 3 && !(CP.ack && CP.shots.every(Boolean));
  const labels = { 1: 'This one', 2: t('next'), 3: 'Review', 4: urgent ? 'Save urgent report' : 'Save to queue' };
  const foot = !CP.done && !CP.lead ? `<div class="m-foot">${blocked ? '<p class="sub tiny center">Tick the box and take both photos to continue</p>' : ''}<button type="button" class="btn ${urgent && st === 4 ? 'btn-red' : 'btn-p'} full" data-act="next" ${blocked ? 'disabled' : ''}>${esc(labels[st])}</button></div>` : '';
  return { title: 'Capture', tab: 'capture', html: html + foot,
    actions: {
      site(el) { CP.site = +el.dataset.i; return 'render'; },
      status(el) { CP.status = +el.dataset.i; if (CP.status < 2) CP.causes = []; return 'render'; },
      cause(el) { const i = +el.dataset.i; CP.causes = CP.causes.includes(i) ? CP.causes.filter((x) => x !== i) : CP.causes.concat(i); return 'render'; },
      ack(el) { CP.ack = el.checked; return 'render'; },
      shot(el) { CP.shots[+el.dataset.i] = !CP.shots[+el.dataset.i]; return 'render'; },
      commons(el) { CP.commons = el.checked; }, credit(el) { CP.credit = el.checked; },
      lead() { CP.lead = true; return 'render'; },
      leadShot() { CP.leadShot = !CP.leadShot; return 'render'; },
      leadNote(el) { CP.leadNote = el.value; },
      saveLead() { store.s.queue.unshift({ id: 'q' + Date.now(), kind: 'Lead', title: 'Unlisted stone', meta: `Today ${nowTime()} · 1 photo · note`, status: 'saved', note: CP.leadNote }); store.save(); CP.done = true; return 'render'; },
      back() { if (CP.lead) CP.lead = false; else if (CP.step > 1) CP.step--; else history.back(); return 'render'; },
      next() {
        if (CP.step < 4) { CP.step++; return 'render'; }
        store.s.queue.unshift({ id: 'q' + Date.now(), kind: urgent ? 'Condition' : 'Check', title: site.en, siteId: site.id, meta: `Today ${nowTime()} · ${COPTS[CP.status][0]} · 2 photos`, status: 'saved', urgent });
        store.save(); CP.done = true; return 'render';
      },
      again() { Object.assign(CP, { step: 1, site: 0, status: 0, causes: [], ack: false, shots: [false, false], lead: false, done: false, leadShot: false, leadNote: '', _pre: null }); go('#/m/capture'); },
    } };
}

// ---------- Upload queue ----------
function queue() {
  const s = store.s;
  const waiting = s.queue.filter((x) => x.status === 'saved'), up = s.queue.filter((x) => x.status === 'up');
  return { title: 'Uploads', tab: 'cases',
    html: `${mhead(t('uploads'), true)}<div class="m-pad">
    <section class="pane ${waiting.length ? 'soft' : ''}"><div class="row gap8">${icon(waiting.length ? 'wifiOff' : 'wifi', 22)}<div><strong>${waiting.length ? 'No signal. ' + waiting.length + ' saved on your phone.' : 'All uploaded.'}</strong><div class="sub tiny">${waiting.length ? 'They upload by themselves when you are back on Wi-Fi.' : 'Moderators review them next.'}</div></div></div>
      <label class="tick"><input type="checkbox" ${s.prefs.mobileData ? 'checked' : ''} data-change="mdata"> Also upload on mobile data</label>
      ${waiting.length ? '<button type="button" class="btn btn-d full" data-act="wifi">Prototype: simulate Wi-Fi back</button>' : ''}</section>
    ${waiting.length ? `<h2 class="h3">Waiting to upload · ${waiting.length}</h2><ul class="m-list">${waiting.map((x) => `<li><div class="row"><span class="grow"><strong>${esc(x.kind)} · ${esc(x.title)}</strong><span class="sub tiny block">${esc(x.meta)}</span></span><span class="chip ${x.urgent ? 'chip-red' : ''}">Saved on phone${x.urgent ? ' · urgent' : ''}</span></div></li>`).join('')}</ul>` : ''}
    ${up.length ? `<h2 class="h3">Just uploaded · ${up.length}</h2><ul class="m-list">${up.map((x) => `<li><div class="row"><span class="grow"><strong>${esc(x.kind)} · ${esc(x.title)}</strong><span class="sub tiny block">${esc(x.result || 'Uploaded just now')}</span></span>${x.caseId ? `<a class="chip" href="#/m/case/${x.caseId}">${esc(x.caseId.slice(-4))}</a>` : '<span class="chip">Pending review</span>'}</div></li>`).join('')}</ul>` : ''}
    <h2 class="h3">Reviewed</h2><ul class="m-list">
      <li><div><strong>Check · Viragal, Kammasandra</strong><span class="sub tiny block">Neglected · confirmed 2 Dec by [Scholar name]</span><span class="chip chip-green">Confirmed · DAMH notified</span></div></li>
      <li><div><strong>Lead · stone with carving, Hosur Road</strong><span class="sub tiny block">28 Nov · More info needed</span><p class="sub tiny">"Could you add a close-up of the lower panel, in morning light? The script is hard to read." · Moderator</p><button type="button" class="btn btn-g btn-sm" data-act="addPhoto">Add photo</button></div></li>
      <li><div><strong>Lead · old well, Singasandra</strong><span class="sub tiny block">20 Nov · Not added</span><p class="sub tiny">Reason: modern structure (after 1950). Thank you for looking.</p></div></li></ul></div>`,
    actions: {
      mdata(el) { s.prefs.mobileData = el.checked; store.save(); },
      addPhoto() { toast('Photo added. The moderator has been told.'); },
      wifi() {
        s.queue.forEach((x) => {
          if (x.status !== 'saved') return;
          x.status = 'up';
          if (x.urgent || x.kind === 'Lead') {
            const no = String(s.nextNo++).padStart(4, '0'); const id = 'CASE-KA-BLR-' + no;
            const site = x.siteId ? getSite(x.siteId) : null;
            s.cases.unshift({ id, title: x.kind === 'Lead' ? 'Unlisted carved stone (your lead)' : x.title + ' (your report)', district: 'Bengaluru Urban', taluk: 'Bengaluru South', gate: 1, status: 'open', opened: todayFull(), kind: 'Carved or inscribed stone',
              area: site ? site.ll : [77.63, 12.91], urgent: !!x.urgent, mine: true, waiting: 'Moderator', clock: 'New', passed: {}, refs: {}, note: x.note || x.meta, log: [[today(), 'Uploaded from the mobile app.']] });
            s.followed.push(id); x.caseId = id; x.result = x.kind === 'Lead' ? 'Uploaded · sent to district scholars' : 'Uploaded · district moderator alerted';
          } else x.result = 'Uploaded just now';
        });
        store.save(); toast('Back online. Everything uploaded.'); return 'render';
      },
    } };
}

// ---------- My cases ----------
const CS = { tab: 'open' };
function cases() {
  const s = store.s;
  const mine = s.cases.filter((c) => c.mine || s.followed.includes(c.id));
  const open = mine.filter((c) => c.status !== 'closed'), closed = mine.filter((c) => c.status === 'closed');
  const waiting = s.queue.filter((x) => x.status === 'saved').length;
  const list = CS.tab === 'open' ? open : closed;
  return { title: 'My cases', tab: 'cases',
    html: `${mhead(t('myCases'), false, `<span class="row"><a class="icon-btn bell" href="#/m/notifs" aria-label="${esc(t('notifications'))}${unread() ? ', ' + unread() + ' new' : ''}">${icon('bell')}${unread() ? `<span class="dot" aria-hidden="true">${unread()}</span>` : ''}</a><a class="icon-btn" href="#/m/queue" aria-label="${esc(t('uploads'))}">${icon('upload')}</a></span>`)}<div class="m-pad">
    ${waiting ? `<a class="pane soft row gap8" href="#/m/queue">${icon('wifiOff', 20)}<span><strong>${waiting} reports waiting to upload.</strong><span class="sub tiny block">They become cases when you are back online.</span></span></a>` : ''}
    <div class="seg"><button type="button" class="${CS.tab === 'open' ? 'on' : ''}" data-act="tab" data-t="open">Open · ${open.length}</button><button type="button" class="${CS.tab === 'closed' ? 'on' : ''}" data-act="tab" data-t="closed">Closed · ${closed.length}</button></div>
    <ul class="case-list">${list.map((c) => caseRow(c, '#/m/case/' + c.id)).join('') || (CS.tab === 'open' ? `<li class="m-empty">${icon('cases', 28)}<strong>No open cases yet</strong><p class="sub tiny">Check a site you visit, or report a stone that is not on the map. You can also follow any case from its page.</p><a class="btn btn-p btn-sm" href="#/m/capture">${esc(t('checkSite'))}</a></li>` : `<li class="m-empty"><strong>No closed cases</strong><p class="sub tiny">Cases you follow move here once they are closed.</p></li>`)}</ul>
    <p class="sub tiny">The ring shows each case's progress: one step fills each time a gate is passed. A full ring with a tick means the site is protected and live.</p></div>`,
    actions: { tab(el) { CS.tab = el.dataset.t; return 'render'; } } };
}

// ---------- Case detail (mobile) ----------
function mCase(id) {
  const c = getCase(id);
  if (!c) return { redirect: '#/m/cases' };
  const live = c.status === 'live', g = c.gate;
  const now = c.status === 'closed' ? [c.closedReason, c.closedNote || ''] : live ? ['Protected and live', 'All six gates are passed. Thank you.'] : [`Gate ${g} · ${GATES[g - 1].en}`, `Waiting on ${c.waiting || '—'}. ${c.clock || ''}`];
  return { title: c.id, tab: 'cases',
    html: `${mhead(c.id, true)}<div class="m-pad"><div class="center">${caseProgress(c, 110)}<h1 class="m-title sm">${esc(nm(c))}</h1><p class="sub">${live ? '6 ' + esc(t('gatesPassed')) : caseDone(c) + ' ' + esc(t('gatesPassed'))}</p></div>
    <section class="pane soft"><div class="eyebrow">${esc(t('now'))}</div><strong>${esc(now[0])}</strong><p class="sub tiny">${esc(now[1])}</p></section>
    <ol class="vsteps sm">${GATES.map((x) => { const done = c.passed[x.n] || (live && x.n === 6); const cur = !done && x.n === g && c.status === 'open'; return `<li class="${done ? 'done' : cur ? 'cur' : ''}"><span class="dot">${done ? '✓' : x.n}</span><div><strong>${esc(kn() ? x.kn : x.en)}</strong><div class="sub tiny">${done ? 'Passed ' + esc(c.passed[x.n] || '') : cur ? 'In progress' : 'Not started'}</div></div></li>`; }).join('')}</ol>
    <section class="pane"><strong>Location</strong><p class="sub tiny">${g >= 6 || live ? 'Custody is assigned; the custodian decides when the exact point is shown.' : 'Hidden from the public until a custodian is assigned. You and the reviewers can see it.'}</p></section>
    <section class="pane"><strong>${esc(t('officialRefs'))}</strong><dl class="kv"><dt>DAMH file</dt><dd>${esc(c.refs.damh || 'Not yet')}</dd><dt>iPGRS</dt><dd>${esc(c.refs.ipgrs || 'Not yet')}</dd></dl></section>
    <div class="col gap8"><a class="btn btn-g" href="#/m/capture">Add photos or a new check</a>${c.status === 'open' ? `<a class="btn btn-g" href="#/m/escalate/${c.id}">${esc(t('stuck'))}</a>` : ''}<a class="btn btn-g" href="#/track/${c.id}">Open the public tracker</a></div></div>` };
}

// ---------- Escalate ----------
const ES = { step: 0, ch: 0, no: '', caseId: null };
const CHANNELS = [['iPGRS (Karnataka)', 'State grievance portal. Best for state offices like the Tahsildar.', 'iPGRS'], ['Janaspandana', 'District grievance cell, often handled in person.', 'Janaspandana'], ['CPGRAMS (Union)', 'For ASI and other central offices.', 'CPGRAMS'], ['RTI application', 'Ask for the file status in writing. Unlocks after 30 days.', 'RTI Online']];
function escalate(id) {
  const c = getCase(id || 'CASE-KA-BLR-0147') || getCase('CASE-KA-BLR-0147');
  if (ES.caseId !== c.id) Object.assign(ES, { step: 0, ch: 0, no: '', caseId: c.id });
  const chan = CHANNELS[ES.ch][2];
  const office = c.gate === 2 ? `the Tahsildar, ${c.taluk}` : c.waiting || 'the office';
  const text = `Subject: No reply on a heritage case (${c.id})\n\nA request was sent to ${office} about "${c.title}". No reply has been received within the time limit (${c.clock || 'overdue'}). Please direct the office to respond. The dossier is attached.\n\n[Your name]`;
  let html;
  if (ES.step === 0) html = `<section class="pane soft"><strong>${esc(c.id)} ${c.overdue ? 'is overdue.' : 'is waiting.'}</strong><p class="sub tiny">${esc(c.title)}. Waiting on ${esc(c.waiting || '')}. ${esc(c.clock || '')}.</p></section>
    <h2 class="h3">Where should it go?</h2><div class="opts">${CHANNELS.map((x, i) => `<button type="button" class="opt ${ES.ch === i ? 'on' : ''}" data-act="ch" data-i="${i}"><span class="radio"></span><span><strong>${x[0]}</strong><span class="sub tiny block">${x[1]}</span></span></button>`).join('')}</div>`;
  else if (ES.step === 1) html = `<h2 class="h3">We wrote it for you</h2><p class="sub tiny">Check it, then copy it into ${esc(chan)}. The dossier PDF goes as the attachment.</p>
    <pre class="draft">${esc(text)}</pre><div class="row gap8 wrap"><button type="button" class="btn btn-g btn-sm" data-act="copy">Copy text</button><button type="button" class="btn btn-g btn-sm" data-act="pdf">${icon('doc', 16)} Dossier PDF</button><button type="button" class="btn btn-g btn-sm" data-act="portal">Open ${esc(chan)}</button></div>
    <p class="sub tiny">BhuVazhi does not connect to any government portal. You file it yourself.</p>`;
  else if (ES.step === 2) html = `<h2 class="h3">Paste the acknowledgement number</h2><p class="sub tiny">${esc(chan)} shows it after you submit. With it, we can remind you and the moderators to follow up.</p>
    <label class="fld">Acknowledgement number<input type="text" value="${esc(ES.no)}" data-input="no" placeholder="As shown on the portal"></label><label class="fld">Filed on<input type="date"></label>`;
  else html = `<div class="center">${icon('check', 40)}<h2 class="h2">Saved on the case</h2><p class="sub">Moderators can see your ${esc(chan)} number. We will remind you in 14 days if nothing moves, and suggest an RTI application after 30.</p><a class="btn btn-p" href="#/m/cases">Back to my cases</a></div>`;
  const next = ['Write it for me', 'I have filed it', 'Save', ''][ES.step];
  return { title: 'Escalate', tab: 'cases',
    html: `${mhead('File a grievance', true)}<div class="m-pad">${html}</div>${next ? `<div class="m-foot"><button type="button" class="btn btn-p full" data-act="next" ${ES.step === 2 && !ES.no.trim() ? 'disabled' : ''}>${next}</button></div>` : ''}`,
    actions: {
      ch(el) { ES.ch = +el.dataset.i; return 'render'; },
      no(el) { ES.no = el.value; const b = document.querySelector('.m-foot .btn'); if (b) b.disabled = !ES.no.trim(); },
      copy() { navigator.clipboard?.writeText(text).then(() => toast('Copied.'), () => toast('Select the text and copy it.')); },
      pdf() { toast('In the built app this downloads the dossier PDF for this case.'); },
      portal() { toast(`Opens ${chan} in a new tab. (Prototype: the link is not followed.)`); },
      back() { if (ES.step > 0 && ES.step < 3) { ES.step--; return 'render'; } history.back(); },
      next() {
        if (ES.step === 2) { c.grievances = (c.grievances || []).concat({ ch: chan, no: ES.no.trim(), when: today() }); if (chan === 'iPGRS') c.refs.ipgrs = ES.no.trim(); c.log.push([today(), `Contributor filed on ${chan}; acknowledgement ${ES.no.trim()} saved.`]); store.save(); }
        ES.step++; return 'render';
      },
    } };
}

// ---------- Profile ----------
const PF = { confirmDelete: false };
function profile() {
  const s = store.s;
  const mine = s.cases.filter((c) => c.mine);
  return { title: 'Profile', tab: 'profile',
    html: `${mhead(t('profile'), false)}<div class="m-pad"><div class="row gap12"><div class="avatar">A</div><div><strong>[Display name]</strong><div class="sub tiny">Contributor since Oct 2026 · Bengaluru Urban</div></div></div>
    <div class="stats sm"><div class="stat"><b>12</b><span>Checks</span></div><div class="stat"><b>${mine.length}</b><span>Cases</span></div><div class="stat"><b>${mine.filter((c) => c.status === 'live').length}</b><span>Sites protected</span></div></div>
    <section class="pane"><div class="row between"><strong>Language · ಭಾಷೆ</strong><div class="seg sm"><button type="button" class="${kn() ? 'on' : ''}" data-act="setLang" data-l="kn" lang="kn">ಕನ್ನಡ</button><button type="button" class="${!kn() ? 'on' : ''}" data-act="setLang" data-l="en">English</button></div></div>
      <a class="row between plain" href="#/m/nearby"><span>Offline maps</span><span class="sub tiny">1 district saved ›</span></a>
      <button type="button" class="switch-row" data-act="pref" data-k="whatsapp" role="switch" aria-checked="${s.prefs.whatsapp}"><span class="grow">Case updates on WhatsApp</span><span class="switch ${s.prefs.whatsapp ? 'on' : ''}"><span></span></span></button>
      <button type="button" class="switch-row" data-act="offline" role="switch" aria-checked="${!!s.offline}"><span class="grow">Prototype: simulate no signal<span class="sub tiny block">See how the app behaves offline</span></span><span class="switch ${s.offline ? 'on' : ''}"><span></span></span></button>
      <a class="row between plain" href="#/m/perms"><span>Location and camera access</span><span class="sub tiny">${s.perms ? [s.perms.loc ? 'Location on' : 'Location off', s.perms.cam ? 'Camera on' : 'Camera off'].join(' · ') : 'Not set'} ›</span></a>
      <button type="button" class="switch-row" data-act="pref" data-k="showName" role="switch" aria-checked="${s.prefs.showName}"><span class="grow">Show my name on sites I found</span><span class="switch ${s.prefs.showName ? 'on' : ''}"><span></span></span></button></section>
    <section class="pane"><strong>My data · DPDP Act 2023</strong>
      <button type="button" class="row between plain" data-act="download"><span>Download my data<span class="sub tiny block">Everything this prototype stored in your browser, as JSON</span></span>${icon('download', 18)}</button>
      <a class="row between plain" href="#/m/legal/privacy"><span>Privacy notice</span><span class="sub tiny">ಕನ್ನಡ / English ›</span></a>
      ${PF.confirmDelete ? `<div class="pane soft"><strong>Delete my account?</strong><p class="sub tiny">Your name and contact are removed. Verified heritage records and open cases stay, credited to "a citizen". This cannot be undone. (Prototype: this resets the demo data.)</p><div class="row gap8"><button type="button" class="btn btn-red btn-sm" data-act="del">Delete</button><button type="button" class="btn btn-g btn-sm" data-act="keep">Keep</button></div></div>`
      : '<button type="button" class="row between plain danger" data-act="askDel"><span>Delete my account</span>›</button>'}</section>
 <section class="pane"><a class="row between plain" href="#/m/help"><span>Help and questions</span>›</a><a class="row between plain" href="#/m/legal/contact"><span>Contact and feedback</span>›</a><a class="row between plain" href="#/m/legal/about"><span>About BhuVazhi</span>›</a><a class="row between plain" href="#/m/legal/terms"><span>Terms of use</span>›</a><a class="row between plain" href="#/m/legal/accessibility"><span>Accessibility</span>›</a><a class="row between plain" href="https://github.com/sudoManju/bhuvazhi-app/blob/main/NOTICE" target="_blank" rel="noopener"><span>Open-source licences</span>↗</a><a class="row between plain" href="#/signin"><span>Staff or officer? Use the web console</span>›</a></section>
    <p class="sub tiny center">BhuVazhi 1.0 (prototype build) · <button type="button" class="link-btn" data-act="signout">Sign out</button></p></div>`,
    actions: {
      setLang(el) { s.lang = el.dataset.l; store.save(); return 'render'; },
      pref(el) { s.prefs[el.dataset.k] = !s.prefs[el.dataset.k]; store.save(); return 'render'; },
      offline() { s.offline = !s.offline; store.save(); toast(s.offline ? 'Offline. Checks and reports save on your phone.' : 'Back online.'); return 'render'; },
      download() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' })); a.download = 'bhuvazhi-my-data.json'; a.click(); },
      askDel() { PF.confirmDelete = true; return 'render'; }, keep() { PF.confirmDelete = false; return 'render'; },
      del() { PF.confirmDelete = false; store.reset(); },
      signout() { s.onboarded = false; s.contributor = false; store.save(); go('#/m/onboard'); },
    } };
}

// ---------- Permissions priming ----------
function perms() {
  const s = store.s; const p = s.perms || { loc: false, cam: false };
  const card = (k, ic, h, why) => `<section class="pane perm"><div class="row gap12">${icon(ic, 26)}<div class="grow"><strong>${h}</strong><p class="sub tiny">${why}</p></div></div>
    ${p[k] ? `<span class="chip chip-green">Allowed</span> <button type="button" class="link-btn" data-act="toggle" data-k="${k}">Turn off</button>` : `<button type="button" class="btn btn-d btn-sm" data-act="toggle" data-k="${k}">Allow</button>`}</section>`;
  return { title: 'Permissions',
    html: `${mhead('Before you start', true)}<div class="m-pad"><p class="lead">BhuVazhi asks for two things, only when you use them. You can change this later in Profile.</p>
    ${card('loc', 'pin', 'Your location', 'To show sites near you and match a check to the right site. Used only while the app is open. Never shared with other users.')}
    ${card('cam', 'camera', 'Camera', 'To take the two photos for a site check. Photos keep their time and place so scholars can date them. Other photo data is removed.')}
    <p class="sub tiny">Prototype: nothing is really requested from your device. Your location is simulated near Bommanahalli.</p>
    <button type="button" class="btn btn-p full" data-act="done">Continue</button><button type="button" class="btn btn-g full" data-act="skip">Not now</button></div>`,
    actions: {
      toggle(el) { p[el.dataset.k] = !p[el.dataset.k]; s.perms = p; store.save(); return 'render'; },
      done() { s.perms = p; s.permsAsked = true; store.save(); go('#/m/explore'); },
      skip() { s.permsAsked = true; store.save(); toast('You can allow these later in Profile.'); go('#/m/explore'); },
    } };
}

// ---------- Notifications (built from case activity) ----------
function myIds() { const s = store.s; return s.cases.filter((c) => c.mine || s.followed.includes(c.id)).map((c) => c.id); }
function notifList() {
  const out = [];
  myIds().forEach((id) => { const c = getCase(id); (c.log || []).slice(-3).forEach((l, i) => out.push({ id: id + ':' + (c.log.length - 3 + i), c, when: l[0], text: l[1] })); });
  return out.reverse().slice(0, 30);
}
const unread = () => { const seen = store.s.notifSeen || []; return notifList().filter((n) => !seen.includes(n.id)).length; };
function notifs() {
  const s = store.s; const list = notifList(); const seen = s.notifSeen || [];
  return { title: 'Notifications', tab: 'cases',
    html: `${mhead(t('notifications'), true, list.length ? `<button type="button" class="link-btn" data-act="readAll">Mark read</button>` : '')}<div class="m-pad">
    ${list.length ? `<ul class="m-list">${list.map((n) => `<li><a href="#/m/case/${n.c.id}" class="${seen.includes(n.id) ? '' : 'unread'}">${caseProgress(n.c, 36)}<span class="grow"><strong>${esc(n.c.title)}</strong><span class="sub tiny block">${esc(n.text)}</span><span class="sub tiny">${esc(n.when)} · <span class="mono">${esc(n.c.id)}</span></span></span></a></li>`).join('')}</ul>`
    : `<div class="m-empty">${icon('bell', 28)}<strong>No notifications yet</strong><p class="sub tiny">When a case you follow moves to a new step, you will see it here${s.prefs.whatsapp ? ' and on WhatsApp' : ''}.</p></div>`}
    <a class="row between plain" href="#/m/profile"><span>Notification settings</span>›</a></div>`,
    actions: { readAll() { s.notifSeen = list.map((n) => n.id); store.save(); return 'render'; } },
    mount() { setTimeout(() => { s.notifSeen = Array.from(new Set([...(s.notifSeen || []), ...list.map((n) => n.id)])); store.save(); }, 1500); return null; } };
}

// ---------- Help & legal ----------
function mHelp() {
  return { title: 'Help', tab: 'profile',
    html: `${mhead(t('help'), true)}<div class="m-pad"><p class="sub">Answers to common questions. Still stuck? <a href="#/m/legal/contact">Contact us</a>.</p>${faqList(FAQ)}
    <section class="pane soft"><strong>How a case moves</strong><ol class="sub tiny">${GATES.map((g) => `<li>${esc(kn() ? g.kn : g.en)} · ${esc(g.owner)}</li>`).join('')}</ol></section></div>` };
}
const LG = { sent: false };
function legal(name) {
  const p = PAGES[name]; if (!p) return { redirect: '#/m/profile' };
  return { title: p.title, tab: 'profile',
    html: `${mhead(p.title, true)}<div class="m-pad prose m-prose"><div class="kn-sub" lang="kn">${esc(p.kn)}</div><p>${p.lead}</p>
    ${p.sections.map(([h, paras]) => `<h2 class="h3">${esc(h)}</h2>${paras.length > 1 ? `<ul>${paras.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${paras[0]}</p>`}`).join('')}
    ${p.form ? (LG.sent ? `<div class="pane soft" role="status"><strong>Thank you.</strong><p class="sub tiny">In the prototype nothing was sent.</p></div>` : `<form class="pane" data-submit="send"><label class="fld">Message<textarea name="msg" rows="4" required></textarea></label><p class="sub tiny">Prototype: nothing is sent.</p><button class="btn btn-p full" type="submit">Send</button></form>`) : ''}
    <p class="sub tiny">Last updated 13 Dec 2026 · Draft for review</p></div>`,
    actions: { send(el) { const f = el.closest('form'); if (!f.msg.value.trim()) { f.msg.setAttribute('aria-invalid', 'true'); f.msg.focus(); return; } LG.sent = true; return 'render'; } } };
}
