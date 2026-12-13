import { store, t, nm, esc, go, toast, progress, caseProgress, caseDone, icon, pinGlyph, tierChip, protChip, makeMap, addSitePins, onLoad, maskOverlay, haversine, getCase, getSite, today, todayFull, nowTime, SITES, GATES } from '../core.js';
import { ERAS } from '../data.js';

const kn = () => store.s.lang === 'kn';

// ======================= HOME (public map) =======================
const homeState = { f: [true, true, true, false], sel: 'begur-panchalingeshwara', q: '' };

function siteCard(x) {
  const c = x.caseId ? getCase(x.caseId) : null;
  return `<div class="sel-card">
    <div class="eyebrow">${esc(x.type)} · ${esc(kn() ? ERAS[x.era].kn : ERAS[x.era].en)}</div>
    <h2 class="h2">${esc(x.en)}</h2>
    <div class="kn-sub" lang="kn">${esc(x.kn)}</div>
    <div class="chips">${protChip(x)}${tierChip(x.tier)}<span class="chip">${x.sources.length} ${esc(t('sources'))}</span></div>
    ${x.masked ? `<p class="note note-warn">${icon('lock', 16)} ${esc(t('masked'))}. No exact point or directions are shown.</p>` : x.approx ? `<p class="note">${icon('pin', 16)} ${esc(t('approx'))}.</p>` : ''}
    <p class="sub">${esc(x.story)}</p>
    <p class="sub"><strong>${esc(t('condition'))}:</strong> ${esc(x.cond)} · checked ${esc(x.condWhen)}</p>
    ${c && c.status === 'open' ? `<a class="case-strip" href="#/track/${c.id}">${caseProgress(c, 26)}<span><strong>${esc(c.id)}</strong><br><span class="sub">${esc(t('caseOpen'))} · gate ${c.gate} of 6</span></span></a>` : ''}
    <div class="row gap8 wrap">
      <a class="btn btn-p" href="#/site/${x.id}">${esc(t('openSite'))}</a>
      <a class="btn btn-g" href="#/report?site=${x.id}">${esc(t('reportProblem'))}</a>
    </div>
  </div>`;
}

export function home(q = {}) {
  const s = homeState;
  if (q.q !== undefined) s.q = q.q;
  const filters = ['filterAsi', 'filterState', 'filterUn', 'filterUnchecked'];
  return {
    active: 'explore', mainClass: 'main-map', title: 'Explore map', noFooter: true, desc: 'Map of heritage sites in the sample data, with filters by protection status.', keepScroll: true,
    html: `<div class="map-layout">
  <aside class="map-side" aria-label="Sites">
    <form class="search" role="search" data-submit="noop">
      ${icon('search', 18)}<input type="search" id="q" placeholder="${esc(t('searchSites'))}" value="${esc(s.q)}" data-input="search" aria-label="${esc(t('searchSites'))}">
    </form>
    <div class="filters" role="group" aria-label="Filter">${filters.map((k, i) => `<button type="button" class="pill ${s.f[i] ? 'on' : ''}" data-act="filter" data-i="${i}" aria-pressed="${s.f[i]}">${i < 3 ? pinGlyph(['asi', 'st', 'un'][i]) : ''}${esc(t(k))}</button>`).join('')}</div>
    <div class="count sub" id="count"></div>
    <ul class="site-list" id="list"></ul>
    <div class="legend">
      <div>${pinGlyph('asi')} ${esc(t('asi'))}</div><div>${pinGlyph('st')} ${esc(t('st'))}</div>
      <div>${pinGlyph('un')} ${esc(t('un'))}</div><div><span class="pin-glyph pin-mask" aria-hidden="true"></span> ${esc(t('masked'))}</div>
    </div>
  </aside>
  <section class="map-wrap">
    <div id="map" class="map" aria-label="Map of heritage sites"></div>
    <div class="map-card" id="selcard"></div>
  </section>
</div>`,
    actions: {
      noop() {},
      filter(el) { s.f[+el.dataset.i] = !s.f[+el.dataset.i]; el.classList.toggle('on'); el.setAttribute('aria-pressed', s.f[+el.dataset.i]); this._refresh(); },
      search(el) { s.q = el.value; this._refresh(); },
      pick(el) { this._pick(el.dataset.id, true); },
      closeCard() { document.getElementById('selcard').classList.remove('open'); },
    },
    mount(rootEl) {
      const v = this;
      const map = makeMap(document.getElementById('map'), { center: [77.61, 12.91], zoom: 10.6 });
      let markers = [];
      const keep = (x) => {
        const okProt = (x.prot === 'asi' && s.f[0]) || (x.prot === 'st' && s.f[1]) || (x.prot === 'un' && s.f[2]);
        const okTier = x.tier > 1 || s.f[3];
        const q = s.q.trim().toLowerCase();
        const okQ = !q || (x.en + ' ' + x.kn + ' ' + x.type).toLowerCase().includes(q);
        return okProt && okTier && okQ;
      };
      v.actions._pick = (id, fly) => {
        s.sel = id;
        const x = getSite(id);
        const card = document.getElementById('selcard');
        card.innerHTML = `<button class="icon-btn card-x" type="button" data-act="closeCard" aria-label="Close">${icon('close', 18)}</button>` + siteCard(x);
        card.classList.add('open');
        rootEl.querySelectorAll('.site-item').forEach((li) => li.classList.toggle('on', li.dataset.id === id));
        rootEl.querySelectorAll('.map-pin').forEach((p) => p.classList.toggle('sel', p.dataset.id === id));
        if (fly && map) map.flyTo({ center: x.ll, zoom: Math.max(map.getZoom(), x.masked ? 12.5 : 13), speed: 1.4 });
      };
      v.actions._refresh = () => {
        const vis = SITES.filter(keep);
        document.getElementById('count').textContent = `${vis.length} ${t('sitesInView')} · Bengaluru Urban`;
        document.getElementById('list').innerHTML = vis.map((x) => `<li><button type="button" class="site-item ${s.sel === x.id ? 'on' : ''}" data-act="pick" data-id="${x.id}">
          ${x.masked ? '<span class="pin-glyph pin-mask"></span>' : pinGlyph(x.prot, x.tier === 1 ? 'dashed' : '')}
          <span><strong>${esc(nm(x))}</strong><span class="sub block">${esc(x.type)} · ${esc(t(x.prot))}${x.caseId && getCase(x.caseId)?.status === 'open' ? ' · ' + esc(t('caseOpen')) : ''}</span></span></button></li>`).join('') || `<li class="sub pad" role="status">No sites match “${esc(s.q)}”. Check the spelling, try a village name, or turn a filter back on.</li>`;
        markers.forEach((m) => m.remove());
        markers = addSitePins(map, vis, (id) => v.actions._pick(id, false));
        if (map) onLoad(map, () => { const src = map.getSource('masked'); if (!src) return; });
      };
      v.actions._refresh();
      const first = SITES.filter(keep)[0];
      if (s.q.trim() && first && !keep(getSite(s.sel))) v.actions._pick(first.id, true); else v.actions._pick(s.sel, false);
      if (window.innerWidth < 860) document.getElementById('selcard').classList.remove('open');
      return () => map && map.remove();
    },
  };
}

// ======================= SITE PAGE =======================
const siteState = { ins: 0, playing: false, pos: 0, lang: 'en' };
let playTimer = null;
export function site(id) {
  const x = getSite(id);
  if (!x) return notFound();
  if (x.sensitive) return { redirect: '#/m/sensitive/' + x.id };
  const c = x.caseId ? getCase(x.caseId) : null;
  const ins = ['[Original text, line by line]', '[Roman transliteration]', '[English and Kannada translation]'];
  return {
    active: 'home', title: x.en,
    html: `<div class="page">
  <a href="#/explore" class="crumb">${icon('back', 16)} ${esc(t('navExplore'))}</a>
  <div class="site-hero">
    <div class="photo-ph" role="img" aria-label="Photo placeholder"><span>${icon('camera', 28)}</span><small>Photo: Wikimedia Commons · [author] · CC-BY-SA 4.0</small></div>
    <div class="site-head">
      <div class="eyebrow">${esc(x.type)} · ${esc(kn() ? ERAS[x.era].kn : ERAS[x.era].en)}</div>
      <h1 class="h1">${esc(x.en)}</h1>
      <div class="kn-sub" lang="kn">${esc(x.kn)}</div>
      ${x.alias ? `<p class="sub">${esc(x.alias)}</p>` : ''}
      <div class="chips">${protChip(x)}${tierChip(x.tier)}<span class="chip">${x.sources.length} sources merged</span></div>
      <div class="audio">
        <button type="button" class="play" data-act="play" aria-label="${siteState.playing ? 'Pause' : 'Play'}">${icon(siteState.playing ? 'pause' : 'play', 22)}</button>
        <div class="grow">
          <div class="row between"><strong>${esc(t('listen'))}</strong><span class="seg sm">
            <button type="button" class="${siteState.lang === 'kn' ? 'on' : ''}" data-act="alang" data-l="kn" lang="kn">ಕನ್ನಡ</button><button type="button" class="${siteState.lang === 'en' ? 'on' : ''}" data-act="alang" data-l="en">English</button></span></div>
          <div class="bar"><span id="abar" style="width:${(siteState.pos / 90) * 100}%"></span></div>
          <div class="row between sub"><span id="apos">0:${String(siteState.pos).padStart(2, '0')}</span><span>Narration verified by [Scholar name] · 1:30</span></div>
        </div>
      </div>
      <p class="sub tiny">Prototype: no audio file is played.</p>
    </div>
  </div>
  <div class="cols">
    <div class="col-main">
      <section class="pane"><h2 class="h2">${esc(t('story'))}</h2><p>${esc(x.story)}</p><p class="sub">Summarised from the sources below · checked by [Scholar]</p></section>
      <section class="pane"><h2 class="h2">${esc(t('inscription'))}</h2>
        <div class="seg" role="tablist">${['Original', 'Transliteration', 'Translation'].map((l, i) => `<button type="button" role="tab" aria-selected="${siteState.ins === i}" class="${siteState.ins === i ? 'on' : ''}" data-act="ins" data-i="${i}">${l}</button>`).join('')}</div>
        <div class="ins-box">${esc(ins[siteState.ins])}</div></section>
      <section class="pane"><h2 class="h2">${esc(t('sourcesH'))}</h2>
        <p class="sub">${x.sources.length} records describe this site. BhuVazhi links them into one page and points back to each.</p>
        <div class="src-grid">${x.sources.map((sr) => `<article class="src"><div class="src-abbr">${esc(sr.abbr)}</div><div><strong>${esc(sr.name)}</strong><div class="sub">${esc(sr.ref)}</div>
          <dl><dt>Listed as</dt><dd>${esc(sr.listedAs)}</dd><dt>Gives us</dt><dd>${esc(sr.gives)}</dd></dl><div class="sub tiny">${esc(sr.sync)}</div>
          <button type="button" class="link-btn" data-act="srcOpen">Open source</button></div></article>`).join('')}</div>
        <div class="row gap8 wrap"><button type="button" class="btn btn-g btn-sm" data-act="notSame">These are not the same site</button><button type="button" class="btn btn-g btn-sm" data-act="suggest">Suggest a source</button></div>
      </section>
    </div>
    <div class="col-side">
      <section class="pane"><h2 class="h2">${esc(t('conditionToday'))}</h2>
        <div class="cond cond-${x.cond === 'Intact' ? 'ok' : 'bad'}">${esc(x.cond)}</div>
        <p class="sub">Checked ${esc(x.condWhen)} · ${x.checks} citizen checks this year</p>
        <a class="btn btn-p full" href="#/m/capture?site=${x.id}">${esc(t('checkSite'))}</a>
        <p class="sub tiny">Condition is the one thing BhuVazhi records itself. Urgent reports go to DAMH and the INTACH Bengaluru chapter.</p></section>
      ${c ? `<section class="pane"><h2 class="h2">Protection case</h2><a class="case-strip" href="#/track/${c.id}">${caseProgress(c, 36)}<span><strong>${esc(c.id)}</strong><br><span class="sub">${c.status === 'live' ? 'Protected and live' : 'Gate ' + c.gate + ' of 6 · ' + esc(GATES[c.gate - 1].en)}</span></span></a></section>` : ''}
      <section class="pane"><h2 class="h2">${esc(t('visiting'))}</h2><p class="sub">${esc(x.visiting)}</p>
        <div id="smap" class="map map-sm" aria-label="Location map"></div>
        ${x.masked ? `<p class="note note-warn">${icon('lock', 16)} ${esc(t('masked'))}</p>` : x.approx ? `<p class="note">${icon('pin', 16)} ${esc(t('approx'))}. Directions are hidden for sample sites.</p>` : `<a class="btn btn-g full" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${x.ll[1]},${x.ll[0]}">${icon('pin', 18)} ${esc(t('directions'))}</a>`}
        ${x.prot !== 'un' ? `<p class="sub tiny">${x.prot === 'asi' ? 'Centrally protected monument. Construction nearby may need permission from the National Monuments Authority.' : 'State-protected monument. Construction near it may need permission from the Department of Archaeology, Museums and Heritage.'} Information only, not legal advice.</p>` : ''}
      </section>
    </div>
  </div>
</div>`,
    actions: {
      ins(el) { siteState.ins = +el.dataset.i; return 'render'; },
      alang(el) { siteState.lang = el.dataset.l; return 'render'; },
      play() {
        siteState.playing = !siteState.playing;
        clearInterval(playTimer);
        if (siteState.playing) playTimer = setInterval(() => {
          siteState.pos = (siteState.pos + 1) % 91;
          const b = document.getElementById('abar'), p = document.getElementById('apos');
          if (!b) { clearInterval(playTimer); siteState.playing = false; return; }
          b.style.width = (siteState.pos / 90) * 100 + '%';
          p.textContent = Math.floor(siteState.pos / 60) + ':' + String(siteState.pos % 60).padStart(2, '0');
        }, 1000);
        return 'render';
      },
      srcOpen() { toast('In the built app this opens the source record on its own site.'); },
      notSame() { toast('Thanks. A moderator will review whether these records should be split.'); },
      suggest() { toast('Suggestion form: paste a link to a published source. (Prototype)'); },
    },
    mount() {
      const map = makeMap(document.getElementById('smap'), { center: x.ll, zoom: x.masked ? 12.5 : 14, cooperative: true });
      if (x.masked) maskOverlay(map, x.ll); else addSitePins(map, [x]);
      return () => { map && map.remove(); clearInterval(playTimer); siteState.playing = false; };
    },
  };
}

// ======================= REPORT (web) =======================
const R = { step: 1, ll: null, kind: 0, danger: [], note: '', photos: [], contact: '', showName: false, commons: false, created: null, siteId: null };
const KINDS = ['Carved or inscribed stone', 'Temple or shrine', 'Stepped tank (kalyani) or well', 'Fort, wall or gate', 'Not sure'];
const DANGERS = ['Construction or levelling', 'Damage or theft', 'Neglect'];

function nearestSite(ll) {
  let best = null;
  SITES.forEach((x) => { const d = haversine(ll, x.ll); if (!best || d < best.d) best = { x, d }; });
  return best;
}

export function report(q = {}) {
  const hashQ = Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] || ''));
  if (hashQ.site && R.siteId !== hashQ.site && R.step === 1) { R.siteId = hashQ.site; }
  const pre = R.siteId ? getSite(R.siteId) : null;
  const steps = ['Where', 'What', 'Contact', 'Done'];
  let body = '';
  if (R.step === 1) {
    const near = R.ll ? nearestSite(R.ll) : null;
    body = `<h2 class="h2">${esc(t('where'))}</h2>
    ${pre ? `<p class="note">You came from <strong>${esc(pre.en)}</strong>. To report its condition, the quickest way is <a href="#/m/capture?site=${pre.id}">Check this site</a>. Or drop a pin below for something different nearby.</p>` : ''}
    <div class="report-map-wrap"><div id="rmap" class="map map-md" aria-label="Click the map to drop a pin"></div><div class="map-hint">${icon('pin', 16)} Click the map or drag the pin</div></div>
    <div class="grid2">
      <label class="fld">Search a place<input type="text" placeholder="Village, lake or landmark" data-change="place"></label>
      <label class="fld">Or paste coordinates<input type="text" placeholder="12.93, 77.64" data-change="coords" value="${R.ll ? R.ll[1].toFixed(5) + ', ' + R.ll[0].toFixed(5) : ''}"></label>
    </div>
    <div class="pane soft" id="dupcheck"><strong>Already on the map within 150 m?</strong><p class="sub">${!near ? 'Drop a pin to check.' : near.d < 150 ? `Yes: <strong>${esc(near.x.en)}</strong> is ${Math.round(near.d)} m away. If you mean that one, <a href="#/site/${near.x.id}">report on its page</a> instead.` : `Nothing found. Nearest: ${esc(near.x.en)}, ${near.d < 1000 ? Math.round(near.d) + ' m' : (near.d / 1000).toFixed(1) + ' km'}. If you meant that one, <a href="#/site/${near.x.id}">report on its page</a> instead.`}</p></div>`;
  } else if (R.step === 2) {
    body = `<h2 class="h2">${esc(t('whatH'))}</h2>
    <div class="fld"><span>Add photos</span>
      <label class="drop"><input type="file" accept="image/*" multiple data-change="photos" class="sr-only">${icon('upload', 22)}<span>Choose or drag photos here. Original camera photos keep their time and place, which helps us check faster.</span></label>
      ${R.photos.length ? `<ul class="files">${R.photos.map((p) => `<li>${icon('check', 16)} ${esc(p)} · location read</li>`).join('')}</ul>` : '<p class="sub tiny">Photos stay in your browser in this prototype. Nothing is uploaded.</p>'}
    </div>
    <fieldset class="fld"><legend>What is it?</legend><div class="opts">${KINDS.map((k, i) => `<label class="opt ${R.kind === i ? 'on' : ''}"><input type="radio" name="kind" ${R.kind === i ? 'checked' : ''} data-change="kind" value="${i}"> ${esc(k)}</label>`).join('')}</div></fieldset>
    <fieldset class="fld"><legend>Is it in danger? (pick any)</legend><div class="row gap8 wrap">${DANGERS.map((k, i) => `<label class="pill ${R.danger.includes(i) ? 'on' : ''}"><input type="checkbox" class="sr-only" ${R.danger.includes(i) ? 'checked' : ''} data-change="danger" value="${i}">${esc(k)}</label>`).join('')}</div></fieldset>
    <label class="fld">Tell us more (Kannada or English)<textarea rows="4" data-input="note" placeholder="Carved stone with a warrior and old letters, half buried near the lake fence.">${esc(R.note)}</textarea></label>`;
  } else if (R.step === 3) {
    body = `<h2 class="h2">${esc(t('contactH'))}</h2>
    <label class="fld">Phone number or email<input type="text" autocomplete="off" placeholder="Used only for case updates" value="${esc(R.contact)}" data-input="contact"></label>
    <label class="tick"><input type="checkbox" ${R.showName ? 'checked' : ''} data-change="showName"> Show my display name on the case and the site page once it is published</label>
    <label class="tick"><input type="checkbox" ${R.commons ? 'checked' : ''} data-change="commons"> Add my photos to Wikimedia Commons (CC-BY-SA 4.0)</label>
    <p class="note">We keep your contact to send case updates, and your photos with their time and place so scholars can check them. Camera model and other photo data are removed. You can download or delete your data any time (DPDP Act 2023).</p>
    <p class="sub tiny">Prototype: nothing leaves your browser. Do not enter real personal details.</p>`;
  } else {
    const c = getCase(R.created);
    body = `<div class="done-box">${progress(0, false, 72)}
      <div class="eyebrow">${esc(t('caseOpened'))}</div><h2 class="h1 mono">${esc(c.id)}</h2>
      <p>Thank you. Your report is at gate 1, triage. ${c.urgent ? 'Because you ticked a danger, a moderator will look at it within 24 hours.' : 'A moderator will look at it within 3 days.'} Each time a gate is passed, the progress ring fills a step and we tell you.</p>
      <div class="row gap8 wrap center"><a class="btn btn-p" href="#/track/${c.id}">${esc(t('trackThis'))}</a><a class="btn btn-g" href="#/explore">${esc(t('backToMap'))}</a></div>
      <p class="sub tiny">Want to see the other side? <a href="#/signin">Sign in as staff</a> and move this case through the six gates.</p></div>`;
  }
  const canNext = R.step === 1 ? !!R.ll : R.step === 2 ? R.photos.length > 0 || R.note.trim().length > 5 : true;
  return {
    active: 'report', title: 'Report a site',
    html: `<div class="page narrow">
  <h1 class="h1">${esc(t('reportH'))}</h1>
  <p class="lead">Tell us about a stone, tank, temple or fort that is not on the map, or one that is in danger. Each report becomes a case you can follow.</p>
  <ol class="stepper-h">${steps.map((l, i) => `<li class="${i + 1 < R.step ? 'done' : i + 1 === R.step ? 'cur' : ''}"><span>${i + 1 < R.step ? '✓' : i + 1}</span>${l}</li>`).join('')}</ol>
  <section class="pane">${body}</section>
  ${R.step < 4 ? `<div class="row between form-nav">${R.step > 1 ? `<button type="button" class="btn btn-g" data-act="prev">${esc(t('back'))}</button>` : '<span></span>'}
    <button type="button" class="btn btn-p" data-act="next" ${canNext ? '' : 'disabled'}>${R.step === 3 ? esc(t('sendReport')) : esc(t('next'))}</button></div>
    ${!canNext ? `<p class="sub tiny right">${R.step === 1 ? 'Drop a pin to continue.' : 'Add a photo or a short note to continue.'}</p>` : ''}` : ''}
</div>`,
    actions: {
      prev() { R.step--; return 'render'; },
      next() {
        if (R.step === 3) {
          const s = store.s; const no = String(s.nextNo++).padStart(4, '0');
          const id = 'CASE-KA-BLR-' + no;
          const urgent = R.danger.length > 0;
          s.cases.unshift({ id, title: ['Carved or inscribed stone', 'Temple or shrine', 'Stepped tank or well', 'Fort, wall or gate', 'Reported heritage find'][R.kind] + ' (your report)', district: 'Bengaluru Urban', taluk: 'Bengaluru East',
            gate: 1, status: 'open', opened: todayFull(), kind: KINDS[R.kind], area: [+(R.ll[0]).toFixed(2), +(R.ll[1]).toFixed(2)], exact: R.ll, urgent, mine: true,
            note: R.note || '(no note)', photos: R.photos.slice(), waiting: 'Moderator', clock: 'New', passed: {}, refs: {}, fromWeb: true,
            log: [[today(), `Report sent from the web${R.photos.length ? ' with ' + R.photos.length + ' photo(s)' : ''}.`], [today(), 'Automatic checks ran.' + (urgent ? ' Marked urgent.' : '')]] });
          s.followed.push(id); store.save();
          R.created = id; R.step = 4; return 'render';
        }
        R.step++; return 'render';
      },
      place(el) {
        const v = el.value.toLowerCase();
        const hit = SITES.find((x) => (x.en + x.kn).toLowerCase().includes(v)) || null;
        const ll = hit ? [hit.ll[0] + 0.004, hit.ll[1] + 0.003] : [77.64 + Math.random() * 0.02, 12.92 + Math.random() * 0.02];
        R.ll = ll; toast(hit ? `Centred near ${hit.en}.` : 'Place search is simulated in the prototype. Pin dropped nearby.'); return 'render';
      },
      coords(el) {
        const m = el.value.match(/(-?\d+(\.\d+)?)[ ,]+(-?\d+(\.\d+)?)/);
        if (!m) { toast('Use the form 12.93, 77.64'); return; }
        R.ll = [+m[3], +m[1]]; return 'render';
      },
      photos(el) { R.photos = [...el.files].map((f) => f.name).slice(0, 6); return 'render'; },
      kind(el) { R.kind = +el.value; return 'render'; },
      danger(el) { const i = +el.value; R.danger = R.danger.includes(i) ? R.danger.filter((d) => d !== i) : R.danger.concat(i); return 'render'; },
      note(el) { R.note = el.value; const b = document.querySelector('[data-act="next"]'); if (b && R.step === 2) b.disabled = !(R.photos.length || R.note.trim().length > 5); },
      contact(el) { R.contact = el.value; },
      showName(el) { R.showName = el.checked; },
      commons(el) { R.commons = el.checked; },
    },
    mount() {
      if (R.step === 4) { // reset form for next time but keep result visible
        const id = R.created; Object.assign(R, { step: 1, ll: null, kind: 0, danger: [], note: '', photos: [], contact: '', created: null, siteId: null });
        R._last = id; return null;
      }
      if (R.step !== 1) return null;
      const map = makeMap(document.getElementById('rmap'), { center: R.ll || (pre ? pre.ll : [77.64, 12.925]), zoom: 13 });
      if (!map) return null;
      addSitePins(map, SITES.filter((x) => !x.masked));
      let mk = null;
      const place = (ll) => {
        if (!mk) { mk = new maplibregl.Marker({ color: '#A3431C', draggable: true }).setLngLat(ll).addTo(map); mk.on('dragend', () => { const p = mk.getLngLat(); R.ll = [p.lng, p.lat]; setTimeout(window.__bv.rerender, 0); }); }
        else mk.setLngLat(ll);
      };
      if (R.ll) place(R.ll);
      map.on('click', (e) => { R.ll = [e.lngLat.lng, e.lngLat.lat]; setTimeout(window.__bv.rerender, 0); });
      return () => map.remove();
    },
  };
}

// ======================= TRACK (public tracker) =======================
export function track(id) {
  const c = id ? getCase(id) : null;
  const s = store.s;
  const search = `<form class="track-search" data-submit="find"><label class="fld grow">${esc(t('caseNumber'))}<input name="no" type="text" value="${esc(c ? c.id : '')}" placeholder="CASE-KA-BLR-0142" autocomplete="off"></label><button class="btn btn-d" type="submit">${esc(t('findCase'))}</button></form>`;
  if (!c) {
    const mine = s.cases.filter((x) => s.followed.includes(x.id));
    return {
      active: 'track', title: 'Track a case',
      html: `<div class="page narrow"><h1 class="h1">${esc(t('navTrack'))}</h1><p class="lead">Anyone can follow a case by its number. Officers' names and exact locations stay private.</p>${search}
      ${id ? `<p class="note note-warn">No case found for ${esc(id)}. Check the number and try again.</p>` : ''}
      <h2 class="h2 mt">Cases you follow</h2><ul class="case-list">${mine.map((x) => caseRow(x, '#/track/' + x.id)).join('')}</ul>
      <p class="sub">Try <a href="#/track/CASE-KA-BLR-0142">CASE-KA-BLR-0142</a>, the sample hero stone case.</p></div>`,
      actions: trackActions,
    };
  }
  const done = caseDone(c), live = c.status === 'live';
  const following = s.followed.includes(c.id);
  const summary = c.status === 'closed' ? c.closedReason : live ? 'Protected, cared for and now on the public map. All six gates are passed.' : `Now at gate ${c.gate} of 6: ${GATES[c.gate - 1].en.toLowerCase()}. ${done} of 6 gates passed.`;
  return {
    active: 'track', title: c.id,
    html: `<div class="page"><nav class="crumb" aria-label="Breadcrumb"><a href="#/">${esc(t('home'))}</a> › <a href="#/track">${esc(t('navTrack'))}</a> › <span aria-current="page" class="mono">${esc(c.id)}</span></nav>${search}
  <div class="track-grid">
    <section class="pane track-head">
      <div class="progress-big">${caseProgress(c, 120)}</div>
      <div>
        <div class="eyebrow mono">${esc(c.id)} · public view</div>
        <h1 class="h1">${esc(nm(c))}</h1>
        <p class="sub">${esc(c.district)} · Found by ${esc(c.contributor || 'a citizen')}</p>
        <div class="stage">${esc(c.status === 'closed' ? 'Closed' : live ? GATES[5].en : GATES[c.gate - 1].en)}</div>
        <p>${esc(summary)}</p>
        <div class="row gap8 wrap"><button type="button" class="btn ${following ? 'btn-g' : 'btn-p'}" data-act="follow" data-id="${c.id}">${following ? '✓ ' + esc(t('following')) : esc(t('follow'))}</button>
          <button type="button" class="btn btn-g" data-act="share" data-id="${c.id}">${icon('link', 18)} ${esc(t('share'))}</button></div>
      </div>
    </section>
    <section class="pane">
      <h2 class="h2">Progress</h2>
      <ol class="vsteps">${GATES.map((g) => {
        const isDone = c.passed[g.n] || (live && g.n === 6);
        const isCur = !isDone && g.n === c.gate && c.status === 'open';
        return `<li class="${isDone ? 'done' : isCur ? 'cur' : ''}"><span class="dot">${isDone ? '✓' : g.n}</span><div><strong>${esc(g.en)}</strong> <span class="kn-sub inline" lang="kn">${esc(g.kn)}</span>
          <div class="sub">${isDone ? (c.passed[g.n] ? 'Passed ' + esc(c.passed[g.n]) : 'Live') : isCur ? 'In progress' : 'Not started'}</div><p class="sub">${esc(g.pub)}</p></div></li>`;
      }).join('')}</ol>
    </section>
    <section class="pane">
      <h2 class="h2">${esc(t('officialRefs'))}</h2><p class="sub">Numbers from government portals, recorded so anyone can follow up.</p>
      <dl class="kv"><dt>Department file</dt><dd>${esc(c.refs.damh || 'Not yet')}</dd><dt>iPGRS acknowledgement</dt><dd>${esc(c.refs.ipgrs || 'Not yet')}</dd><dt>Gazette notification</dt><dd>${esc(c.refs.gazette || 'Not yet')}</dd></dl>
      <div id="tmap" class="map map-sm" aria-label="Approximate area"></div>
      <p class="note">${icon('lock', 16)} ${c.gate >= 6 || live ? 'Custody is assigned, so the custodian decides whether the exact point is public.' : 'The exact location stays hidden until a custodian is assigned. The map shows a 1 km area.'}</p>
      ${c.status === 'open' ? `<a class="btn btn-g full" href="#/m/escalate/${c.id}">${esc(t('stuck'))}</a>` : ''}
    </section>
  </div>
  <p class="sub tiny center">Prototype: the case moves when staff act on it. <a href="#/signin">Open the case console</a> to try it.</p>
</div>`,
    actions: trackActions,
    mount() { const map = makeMap(document.getElementById('tmap'), { center: c.area, zoom: 12.3, cooperative: true }); maskOverlay(map, c.area); return () => map && map.remove(); },
  };
}
const trackActions = {
  find(el) { const v = new FormData(el.closest('form')).get('no').trim().toUpperCase(); go('#/track/' + (v || '')); },
  follow(el) { const s = store.s, id = el.dataset.id; s.followed = s.followed.includes(id) ? s.followed.filter((x) => x !== id) : s.followed.concat(id); store.save(); toast(s.followed.includes(id) ? 'Following. You will get an update when a gate is passed.' : 'Unfollowed.'); return 'render'; },
  share(el) { const url = location.href.split('#')[0] + '#/track/' + el.dataset.id; navigator.clipboard?.writeText(url).then(() => toast('Link to the progress card copied.'), () => toast(url)); },
};

export function caseRow(c, href) {
  return `<li><a class="case-row" href="${href}">${caseProgress(c, 34)}<span class="grow"><span class="mono sub">${esc(c.id)}</span><strong class="block">${esc(nm(c))}</strong>
    <span class="sub">${c.status === 'closed' ? esc(c.closedReason) : c.status === 'live' ? 'Discovery live · protected and on the map' : 'Gate ' + c.gate + ' · ' + esc(GATES[c.gate - 1].en) + ' · waiting on ' + esc(c.waiting || '')}</span></span>
    ${c.overdue ? '<span class="chip chip-red">Overdue</span>' : c.urgent && c.status === 'open' && c.gate === 1 ? '<span class="chip chip-red">Urgent</span>' : ''}</a></li>`;
}

// ======================= STAFF SIGN-IN =======================
let signStep = 0;
export function signin() {
  const s = store.s;
  return {
    active: 'staff', title: 'Staff sign in',
    html: `<div class="page signin">
  <section class="pane">
    <h1 class="h1">${esc(t('navStaff'))}</h1>
    <p class="sub">For moderators, scholars and state coordinators. We send a sign-in link; there is no password.</p>
    ${s.signedIn ? `<p class="note">You are signed in as a state coordinator (sample).</p><div class="row gap8"><a class="btn btn-p" href="#/console">Open the case console</a><button type="button" class="btn btn-g" data-act="signout">Sign out</button></div>` :
    signStep === 0 ? `<form data-submit="send"><label class="fld">Work email or phone<input type="text" name="who" placeholder="you@department.example" autocomplete="off"></label><button class="btn btn-p full" type="submit">Send sign-in link</button></form>` :
    `<div class="inbox">${icon('doc', 22)}<div><strong>Check your inbox.</strong><p class="sub">The link works once, for 15 minutes, on this browser.</p></div></div>
     <button type="button" class="btn btn-p full" data-act="open">Prototype: open the link</button>
     <button type="button" class="link-btn" data-act="again">Use a different email or phone</button>`}
    <p class="sub tiny">Access is by invitation from a state coordinator. Each role sees only its districts.</p>
  </section>
  <section class="pane">
    <h2 class="h2">Who uses what</h2>
    <dl class="roles"><dt>Moderator</dt><dd>Triage, revenue check, citizen checks and merges for assigned districts.</dd>
    <dt>Scholar</dt><dd>Scholar review: age test, readings and track recommendation. Two sign-offs per case.</dd>
    <dt>State coordinator</dt><dd>Government action, grievance bridge, custody and go-live. Invites the other roles.</dd></dl>
    <div class="pane soft"><strong>Government officers do not sign in</strong><p class="sub">Tahsildars, DAMH, ASI and Muzrai officers act from a secure single-case link sent by SMS and email.</p><a href="#/officer/tahsildar?case=CASE-KA-BLR-0142">See an officer link</a></div>
  </section>
</div>`,
    actions: {
      send() { signStep = 1; return 'render'; },
      again() { signStep = 0; return 'render'; },
      open() { store.s.signedIn = true; store.save(); signStep = 0; toast('Signed in as state coordinator (sample).'); go('#/console'); },
      signout() { store.s.signedIn = false; store.save(); return 'render'; },
    },
  };
}

// ======================= TOUR (start here) =======================
export function tour() {
  const j = [
    ['Citizen explores', 'Choose a language, browse with or without an account, open a site, go offline.', [['Onboarding', '#/m/onboard'], ['Explore map', '#/m/explore'], ['Nearby', '#/m/nearby'], ['Site', '#/m/site/begur-panchalingeshwara'], ['Sensitive site', '#/m/sensitive/anekal-megalith']]],
    ['Citizen finds something and follows it', 'Check a site or report an unlisted stone, upload when back online, watch the case progress, escalate if an office stalls.', [['Capture', '#/m/capture'], ['Upload queue', '#/m/queue'], ['My cases', '#/m/cases'], ['Case detail', '#/m/case/CASE-KA-BLR-0142'], ['Escalate', '#/m/escalate/CASE-KA-BLR-0147'], ['Profile', '#/m/profile']]],
    ['Citizen on the web', 'The same map and reporting for people without the app. Anyone can follow a case by its number.', [['Home page', '#/'], ['Public map', '#/explore'], ['Report a site', '#/report'], ['Public tracker', '#/track/CASE-KA-BLR-0142']]],
    ['A case through every gate', 'Staff sign in by link; officers act from secure single-case links without accounts.', [['Staff sign in', '#/signin'], ['Case board', '#/console'], ['Gate 1 triage', '#/console/case/CASE-KA-BLR-0157'], ['Tahsildar link', '#/officer/tahsildar?case=CASE-KA-BLR-0149'], ['Gate 4 government action', '#/console/case/CASE-KA-BLR-0142'], ['Dossier', '#/console/case/CASE-KA-BLR-0142/dossier'], ['DAMH link', '#/officer/damh?case=CASE-KA-BLR-0142'], ['Custodian link', '#/officer/custodian?case=CASE-KA-BLR-0128'], ['Gate 5 custody', '#/console/case/CASE-KA-BLR-0128']]],
    ['Keeping the record clean', 'Condition checks on known sites, merging duplicates from different sources, and the planner overlay.', [['Citizen checks', '#/console/checks'], ['Merge review', '#/console/merge'], ['Planner', '#/console/planner']]],
  ];
  return {
    active: '', title: 'Tour',
    html: `<div class="page">
  <div class="tour-hero"><div><h1 class="h1">Welcome to the BhuVazhi prototype</h1>
  <p class="lead">A clickable, front-end-only prototype. Every screen works with fictional sample data kept in your browser. Nothing is sent anywhere.</p>
  <p class="sub">Try the full loop: <a href="#/report">report a site</a>, then <a href="#/signin">sign in as staff</a> and move your new case through all six gates. Each passed gate fills one step of the progress ring.</p></div></div>
  <div class="tour-grid">${j.map(([h, d, links], i) => `<section class="pane"><div class="eyebrow">Journey ${i + 1}</div><h2 class="h2">${esc(h)}</h2><p class="sub">${esc(d)}</p><ol class="tour-links">${links.map(([l, href]) => `<li><a href="${href}">${esc(l)}</a></li>`).join('')}</ol></section>`).join('')}
  <section class="pane"><div class="eyebrow">Gates</div><h2 class="h2">Six gates</h2>
    <table class="t"><thead><tr><th>#</th><th>Gate</th><th>Owner</th><th>Limit (assumed)</th></tr></thead><tbody>${GATES.map((g) => `<tr><td>${g.n}</td><td><strong>${esc(g.en)}</strong><br><span class="sub mono tiny">${g.code}</span></td><td>${esc(g.owner)}</td><td>${esc(g.limit)}</td></tr>`).join('')}</tbody></table></section>
  </div>
  <section class="pane soft"><h2 class="h2">About this prototype</h2>
    <ul class="sub"><li>Cases, people, officers and file numbers are fictional. Protected monuments appear at their publicly known approximate positions; unprotected sample sites are placed approximately and never exactly.</li>
    <li>Statutes and procedures shown are informational working assumptions, not legal advice. BhuVazhi is not affiliated with ASI, DAMH, Muzrai or any government department.</li>
    <li>Kannada copy is a draft and needs native review. Map tiles © OpenStreetMap contributors.</li></ul>
    <div class="row gap8 wrap"><a class="btn btn-g" href="https://github.com/sudoManju/bhuvazhi-app" target="_blank" rel="noopener">Source on GitHub</a><button type="button" class="btn btn-g" data-act="reset">Reset demo data</button></div>
  </section>
</div>`,
  };
}

export function notFound() {
  return { title: 'Not found', html: `<div class="page narrow"><h1 class="h1">Page not found</h1><p><a href="#/">Go to the home page</a>, <a href="#/explore">open the map</a> or <a href="#/tour">open the tour</a>.</p></div>` };
}
