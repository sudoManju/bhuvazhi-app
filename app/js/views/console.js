import { store, t, nm, esc, go, toast, emblem, caseEmblem, caseDone, icon, pinGlyph, makeMap, addSitePins, onLoad, maskOverlay, circlePoly, haversine, pointLineDist, getCase, getSite, today, todayFull, SITES, GATES } from '../core.js';
import { MERGE_QUEUE } from '../data.js';

export function guard(fn) {
  if (!store.s.signedIn) return { redirect: '#/signin' };
  return fn();
}

function shell(active, body, opts = {}) {
  const s = store.s;
  const open = s.cases.filter((c) => c.status === 'open').length;
  const nav = [['board', '#/console', 'Case board', open], ['checks', '#/console/checks', 'Citizen checks', s.verify.length], ['merge', '#/console/merge', 'Merge review', Math.max(0, MERGE_QUEUE.length - s.mergeDone)], ['planner', '#/console/planner', 'Planner view', '']];
  return `<div class="console">
  <aside class="side">
    <a href="#/" class="brand">${emblem(5, false, 22, false)}<span class="logo-word">BhuVazhi</span></a>
    <div class="side-sub">Case console · Bengaluru Urban</div>
    <nav class="nav" aria-label="Console">${nav.map(([k, h, l, n]) => `<a href="${h}" class="${active === k ? 'on' : ''}"><span>${l}</span>${n !== '' ? `<span class="badge">${n}</span>` : ''}</a>`).join('')}</nav>
    <div class="side-foot"><div class="sub-inv">Signed in as <strong>[Your name]</strong><br>State coordinator · sample</div>
      <div class="row gap8"><button type="button" class="btn btn-ghost btn-sm" data-act="lang">${esc(t('langBtn'))}</button><button type="button" class="btn btn-ghost btn-sm" data-act="signout">Sign out</button></div>
      <a class="sub-inv tiny" href="#/">← Public site</a></div>
  </aside>
  <main id="main" class="console-main ${opts.cls || ''}">${body}</main>
</div>`;
}
const shellActions = {
  signout() { store.s.signedIn = false; store.save(); go('#/signin'); },
};

// ======================= CASE BOARD =======================
const B = { district: 'all', track: 'all', overdue: false };
export function board() {
  const s = store.s;
  const open = s.cases.filter((c) => c.status !== 'closed');
  const keep = (c) => (B.track === 'all' || c.track === B.track || (B.track !== 'all' && c.gate < 4 && false)) && (!B.overdue || c.overdue) && (B.district === 'all' || c.district === B.district);
  const shown = open.filter(keep);
  const closed = s.cases.filter((c) => c.status === 'closed');
  const body = `<div class="page wide">
  <div class="row between wrap gap12"><div><h1 class="h1">Case board</h1><p class="sub">Every open case in your districts, by gate. A case moves right only when its gate is passed.</p></div>
    <div class="row gap8 wrap">
      <select data-change="district" aria-label="District"><option value="all">All my districts</option><option ${B.district === 'Bengaluru Urban' ? 'selected' : ''}>Bengaluru Urban</option><option ${B.district === 'Ramanagara' ? 'selected' : ''}>Ramanagara</option></select>
      <select data-change="track" aria-label="Track"><option value="all">All tracks</option><option value="A" ${B.track === 'A' ? 'selected' : ''}>Track A · DAMH or ASI</option><option value="B" ${B.track === 'B' ? 'selected' : ''}>Track B · Muzrai</option></select>
      <label class="pill ${B.overdue ? 'on' : ''}"><input type="checkbox" class="sr-only" data-change="overdue" ${B.overdue ? 'checked' : ''}>Overdue only</label>
    </div></div>
  <div class="stats">
    <div class="stat"><b>${open.filter((c) => c.status === 'open').length}</b><span>Open cases</span></div>
    <div class="stat"><b>${open.filter((c) => c.overdue).length}</b><span>Past their gate deadline</span></div>
    <div class="stat"><b>${open.filter((c) => [2, 4, 5].includes(c.gate) && c.status === 'open').length}</b><span>Waiting on an officer's link</span></div>
    <div class="stat"><b>${open.filter((c) => c.status === 'live').length}</b><span>Live</span></div>
  </div>
  <div class="lanes">${GATES.map((g) => {
    const cs = shown.filter((c) => (c.status === 'live' ? 6 : c.gate) === g.n);
    return `<section class="lane"><header><div><strong>${g.n} · ${esc(g.en)}</strong><div class="kn-sub tiny" lang="kn">${esc(g.kn)}</div></div><span class="badge dark">${cs.length}</span></header>
      ${cs.map((c) => `<a class="kcard ${c.overdue ? 'overdue' : ''}" href="#/console/case/${c.id}">
        <div class="row between"><span class="mono tiny">${esc(c.id)}</span>${caseEmblem(c, 24)}</div>
        <strong>${esc(c.title)}</strong>
        <div class="row gap6 wrap">${c.clock ? `<span class="chip">${esc(c.clock)}</span>` : ''}${c.urgent && c.gate === 1 && c.status === 'open' ? '<span class="chip chip-red">Urgent</span>' : ''}${c.overdue ? '<span class="chip chip-red">Overdue</span>' : ''}${c.track && c.gate >= 4 ? `<span class="chip">Track ${c.track}</span>` : ''}${c.paused ? '<span class="chip chip-amber">Paused</span>' : ''}${c.fromWeb ? '<span class="chip chip-green">Your report</span>' : ''}</div>
        <div class="sub tiny">Waiting on ${esc(c.waiting || '—')}</div></a>`).join('') || '<p class="sub tiny pad">No cases.</p>'}
    </section>`;
  }).join('')}</div>
  <section class="pane soft"><strong>Closed · ${closed.length}</strong><ul class="sub">${closed.map((c) => `<li><span class="mono">${esc(c.id)}</span> ${esc(c.title)}: ${esc(c.closedReason)}</li>`).join('')}</ul></section>
  <p class="sub tiny">Each card's emblem shows how many of the five pieces are in place. Pieces lock when a gate is passed; the whole emblem lights up when the site goes live.</p>
</div>`;
  return {
    shell: 'console', title: 'Case board', html: shell('board', body),
    actions: { ...shellActions,
      district(el) { B.district = el.value; return 'render'; },
      track(el) { B.track = el.value; return 'render'; },
      overdue(el) { B.overdue = el.checked; return 'render'; } },
  };
}

// ======================= GATE SCREENS =======================
const OPTS = {
  1: [['Accept and start the revenue check', 'Gives the case its number and sends a Form-R request to the Tahsildar by secure link.', 'Case accepted. Form-R request sent to the Tahsildar. Gate 2 has started and the contributor has been told.'],
      ['Same as an existing record', 'Links the photos to that site. The contributor sees the merged site.', 'Linked to the existing record. Case closed as a duplicate, and the contributor sees why.'],
      ['Ask the contributor for more', 'Case pauses for up to 14 days while they add photos or details.', 'Request sent to the contributor. The case is on hold until they reply.'],
      ['Not heritage or not genuine', 'Closes the case with a reason the contributor will see.', 'Case closed as invalid. The contributor sees the reason in My cases.']],
  2: [['Accept the revenue finding', 'Sends the case to two scholars in the epigraphy panel.', 'Revenue finding accepted. Two scholars have been asked to review.'],
      ['Ask the Tahsildar to clarify', 'Re-opens the same link with your question. The 15-day clock restarts.', 'Clarification sent through the same secure link.'],
      ['No reply: use the grievance bridge', 'Drafts an iPGRS complaint with the Form-R attached. You file it and record the acknowledgement number.', 'Complaint drafted. File it on iPGRS and paste the acknowledgement number on the case.']],
  3: [['Meets the 100-year test: recommend protection', 'Sends the case with your report and the chosen track to Government action.', 'Verdict signed. The dossier has been rebuilt with your report and the case moved to Government action.'],
      ['Under 100 years: close as not heritage', 'Kept as a local-memory record, never shown as a protected site.', 'Closed as not heritage. The record stays as local memory and the contributor sees your note.'],
      ['Needs a field visit', 'Pauses the case until a visit date. Exact location is shared with the visiting scholar only.', 'Field visit requested. The case is paused and the location shared with the visiting scholar.']],
  4: [['Final notification issued', 'Record the Gazette reference. The case moves to custody.', 'Notification recorded. The custodian has been sent a secure link to accept custody.'],
      ['Department asked for more information', "Returns the case to scholar review with the department's question.", "Sent back to scholar review with the department's question attached."],
      ['Department declined', 'Closes the track. You can switch tracks or file an RTI for the reasons.', 'Track closed. Switch tracks or file an RTI to ask for the reasons.']],
  5: [['Custody confirmed', 'Both custodians have accepted, or the statutory custodian alone is enough. Prepares the public page.', 'Custody confirmed. The fifth piece of the emblem is in place. Prepare the public page.'],
      ['Custodian declined', 'Choose another caretaker. The case stays at this gate.', 'Recorded. Pick another local caretaker and send them a link.']],
  6: [['Publish and close the case', 'The site appears on the map and in every feed ticked above. The contributor gets the full emblem.', 'Live. The emblem is complete and the contributor and followers have been told.'],
      ['Schedule for when the signboard is installed', 'Publishes automatically once the custodian posts a photo of the sign.', 'Scheduled. It goes live when the custodian posts the signboard photo.']],
};
const TRACKS = [
  { k: 'A', title: 'Track A · State protection by DAMH', law: 'KAMASR Act 1961, section 4. Declare a protected monument (state).', to: 'Deputy Director, DAMH, Bengaluru circle' },
  { k: 'ASI', title: 'Track A · Refer to ASI', law: 'For sites of national importance. Uses CPGRAMS for follow-up.', to: 'Superintending Archaeologist, ASI, Bengaluru circle' },
  { k: 'B', title: 'Track B · Muzrai referral', law: 'When the site belongs to a notified temple. KHRI&CE Act 1997, section 53 (assumed; open question).', to: 'Assistant Commissioner, Muzrai, Bengaluru Urban' },
];
const FEEDS = [['BhuVazhi map and search', 'Public pin, story, sources and condition.'], ['Karnataka tourism listing', 'Sent as a listing file. v1: export only, no live feed.'], ['Nearest bus stop', 'From BMTC GTFS data. v1: static file updated monthly.'],
  ['Wikidata', 'Proposes a new item for an editor to review. Nothing is written automatically.'], ['OpenStreetMap', 'Suggests a historic=memorial tag for local mappers.'], ['Tell the contributor and followers', 'Push, SMS or WhatsApp, as each person chose.']];

const G = { pick: 0, caseId: null, view: null, ins: 0, release: false, feeds: [true, true, true, false, false, true], period: 0, type: 0, script: 0, ack: { ch: 'Janaspandana', no: '' }, gazette: '' };

function gateSpecific(c, n, isCur) {
  const ro = isCur ? '' : 'disabled';
  if (n === 1) {
    const photos = c.photos && c.photos.length ? c.photos : ['Photo 1 · whole stone', 'Photo 2 · inscription close-up'];
    const near = SITES.map((x) => ({ x, d: haversine(c.exact || c.area, x.ll) })).sort((a, b) => a.d - b.d).slice(0, 2);
    return `<section class="pane"><div class="row between"><h2 class="h2">What came in</h2>${c.urgent ? '<span class="chip chip-red">Urgent · threat words found</span>' : ''}</div>
      <div class="photos">${photos.map((p) => `<figure class="photo-ph sm">${icon('camera', 22)}<figcaption>${esc(p)}</figcaption></figure>`).join('')}</div>
      <blockquote>"${esc(c.note || 'No note.')}"</blockquote>
      <p class="sub">${c.fromWeb ? 'Report from the public web form' : 'Lead from ' + esc(c.contributor || '[Contributor display name]') + ' · 12 earlier checks, 9 confirmed · Kannada note auto-translated'}</p></section>
    <section class="pane"><h2 class="h2">Automatic checks</h2>
      <ul class="checks"><li class="ok">${icon('check', 18)}<div><strong>Original camera photos.</strong><div class="sub">EXIF times are close together. Not screenshots or downloads.</div></div></li>
      <li class="ok">${icon('check', 18)}<div><strong>Photo GPS matches phone GPS.</strong><div class="sub">6 m apart, accuracy ± 4 m.</div></div></li>
      <li class="${near[0].d < 150 ? 'warn' : 'ok'}">${icon(near[0].d < 150 ? 'alert' : 'check', 18)}<div><strong>${near[0].d < 150 ? 'A known record is within 150 m.' : 'No known record within 150 m.'}</strong><div class="sub">Searched DAMH, ASI, Wikidata, OpenStreetMap, Mythic Society and the Epigraphia Carnatica index.</div></div></li>
      ${c.urgent ? `<li class="warn">${icon('alert', 18)}<div><strong>Threat reported.</strong><div class="sub">Triage target cut to 24 hours.</div></div></li>` : ''}</ul></section>
    <section class="pane"><h2 class="h2">Nearby records</h2><table class="t"><thead><tr><th>Record</th><th>Source</th><th>Distance</th><th></th></tr></thead><tbody>
      ${near.map(({ x, d }) => `<tr><td>${esc(x.en)}</td><td>${esc(x.sources[0].abbr)}</td><td>${d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'}</td><td><a href="#/site/${x.id}" target="_blank">Compare</a></td></tr>`).join('')}</tbody></table></section>`;
  }
  if (n === 2) {
    const reply = c.revenueReply;
    return `<section class="pane"><h2 class="h2">Parcel lookup</h2><p class="sub">KGIS cadastral layer</p>
      <dl class="kv"><dt>Village</dt><dd>${esc(c.village || '[Village]')}</dd><dt>Survey number</dt><dd>Sy. No. [XX]</dd><dt>Class on map</dt><dd>${esc(reply ? reply.land : 'Kere (tank) edge')}</dd></dl>
      <p class="sub tiny">If KGIS has no parcel here, Bhuvan is tried next, then the moderator types the survey number from the RTC.</p></section>
    <section class="pane"><div class="row between wrap"><h2 class="h2">Form-R request to the Tahsildar</h2><span class="chip ${reply ? 'chip-green' : 'chip-amber'}">${reply ? 'Reply received' : 'Awaiting reply'}</span></div>
      ${reply ? `<p class="sub">Answered ${esc(reply.when)} by [Officer name], Tahsildar · through the secure link</p>
        <dl class="kv"><dt>Land status</dt><dd>${esc(reply.land)}</dd><dt>Survey number</dt><dd>${esc(reply.sy || 'Sy. No. [XX]')}</dd><dt>Religious institution on the parcel</dt><dd>${/temple/i.test(reply.land) ? 'Yes' : 'None recorded'}</dd><dt>Attached</dt><dd>RTC (pahani), 1 page</dd><dt>Remarks</dt><dd>${esc(reply.remarks || "[Officer's remarks, as typed]")}</dd></dl>`
      : `<p class="sub">Sent to the Tahsildar, ${esc(c.taluk || '')}, by SMS and official email. The link works for this case only and needs no login. ${esc(c.clock || '')}.</p>
        <div class="row gap8 wrap"><a class="btn btn-g" href="#/officer/tahsildar?case=${c.id}">See what the officer sees</a><button type="button" class="btn btn-g" data-act="remind" ${ro}>Send a reminder</button></div>
        <p class="sub tiny">After day 15 the grievance bridge unlocks: BhuVazhi drafts an iPGRS complaint with this request attached.</p>`}
    </section>`;
  }
  if (n === 3) {
    const ins = ['[Old Kannada text, line by line, as read from photo 2]', '[Roman transliteration]', '[English and Kannada translation]'];
    const sel = (k, arr) => `<select data-change="scholarField" data-k="${k}" ${ro}>${arr.map((a, i) => `<option value="${i}" ${G[k] === i ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>`;
    const sugg = c.revenueReply && /temple/i.test(c.revenueReply.land) ? 2 : 0;
    if (G.track == null) G.track = sugg;
    return `<section class="pane"><h2 class="h2">Is it at least 100 years old?</h2><p class="sub">Under the KAMASR Act a monument must have existed for at least 100 years. Record the evidence you used.</p>
      <div class="grid2"><label class="fld">Script and letter forms${sel('script', ['Old Kannada, Hoysala-period forms', 'Kannada, Vijayanagara-period forms', 'Modern Kannada', 'Not readable'])}</label>
      <label class="fld">Type${sel('type', ['Hero stone (viragal)', 'Memorial stone (nishidhi)', 'Sati stone (mastikal)', 'Inscription slab'])}</label>
      <label class="fld">Estimated period${sel('period', ['12th to 13th century', '14th to 16th century', '17th to 19th century', 'After 1926 (under 100 years)'])}</label>
      <label class="fld">Published reference<input type="text" placeholder="EC Vol., No. or none" ${ro}></label></div>
      ${G.period === 3 ? '<p class="note note-warn">Under 100 years: this cannot be protected as a monument. Choose "close as not heritage" below.</p>' : '<p class="note">Passes the 100-year test.</p>'}
      <p class="sub tiny">Unpublished stones get a provisional BhuVazhi number and a note for the next Epigraphia Carnatica update.</p></section>
    <section class="pane"><h2 class="h2">Inscription reading</h2><div class="seg">${['Original', 'Transliteration', 'Translation'].map((l, i) => `<button type="button" class="${G.ins === i ? 'on' : ''}" data-act="ins" data-i="${i}">${l}</button>`).join('')}</div><div class="ins-box">${esc(ins[G.ins])}</div></section>
    <section class="pane"><h2 class="h2">Which track should government action take?</h2><p class="sub">${sugg === 2 ? 'The revenue check found temple land, so Track B is suggested.' : 'The revenue check found government land with no temple on it, so Track A is suggested.'}</p>
      <div class="opts">${TRACKS.map((tr, i) => `<button type="button" class="opt ${G.track === i ? 'on' : ''}" data-act="track" data-i="${i}" ${ro}><span class="radio"></span><span><strong>${esc(tr.title)}</strong><span class="sub block">${esc(tr.law)}</span></span></button>`).join('')}</div>
      <p class="note">${icon('check', 16)} Second reader [Scholar name] agreed. Two sign-offs are needed; you are the second.</p></section>`;
  }
  if (n === 4) {
    const ti = c.track === 'B' ? 2 : c.track === 'ASI' ? 1 : 0, tr = TRACKS[ti];
    return `<section class="pane"><h2 class="h2">Track</h2><div class="opts">${TRACKS.map((x, i) => `<button type="button" class="opt ${ti === i ? 'on' : ''}" data-act="setTrack" data-k="${x.k}" ${ro}><span class="radio"></span><span><strong>${esc(x.title)}</strong><span class="sub block">${esc(x.law)} To: ${esc(x.to)}</span></span></button>`).join('')}</div></section>
    <section class="pane"><div class="row between wrap"><div><h2 class="h2">Dossier v3 · 9 pages</h2><p class="sub">Built from the case: cover letter for ${esc(tr.to)}, site summary with exact location (restricted), photos with EXIF, revenue finding with RTC, scholar report, case log. SHA-256 printed on every page.</p></div>
      <div class="row gap8"><a class="btn btn-g" href="#/console/case/${c.id}/dossier">Preview</a><a class="btn btn-g" href="#/console/case/${c.id}/dossier?print=1">${icon('download', 18)} Download PDF</a></div></div>
      <ol class="mini-steps"><li class="done">Secure link sent</li><li class="${c.refs.damh ? 'done' : ''}">Opened${c.refs.damh ? '' : ' (waiting)'}</li><li class="${c.refs.damh ? 'done' : ''}">Department file no. ${esc(c.refs.damh || '—')}</li></ol>
      <p class="sub">Next step on their side: a preliminary notification of intent to protect, open for objections for two months, then the final notification.</p>
      <a class="btn btn-g" href="#/officer/${ti === 2 ? 'muzrai' : 'damh'}?case=${c.id}">See what the officer sees</a></section>
    <section class="pane"><h2 class="h2">Grievance bridge</h2><p class="sub">BhuVazhi drafts the complaint and attaches the dossier. Staff or the contributor file it on the portal, then paste the acknowledgement number here so the case can follow it. BhuVazhi does not connect to any government portal.</p>
      <table class="t"><thead><tr><th>Channel</th><th>Filed</th><th>Acknowledgement</th><th>Status</th></tr></thead><tbody>
      <tr><td>iPGRS (Karnataka)</td><td>${c.refs.ipgrs ? '8 Dec' : 'Not filed'}</td><td>${esc(c.refs.ipgrs || '–')}</td><td>${c.refs.ipgrs ? 'Forwarded to DAMH' : 'Not needed yet'}</td></tr>
      ${(c.grievances || []).map((g) => `<tr><td>${esc(g.ch)}</td><td>${esc(g.when)}</td><td>${esc(g.no)}</td><td>Recorded</td></tr>`).join('')}
      <tr><td>CPGRAMS (Union)</td><td>Not filed</td><td>–</td><td>Only for ASI referrals</td></tr><tr><td>RTI application</td><td>Planned</td><td>–</td><td>Unlocks 30 days after the dossier</td></tr></tbody></table>
      <form class="row gap8 wrap end" data-submit="saveAck"><label class="fld">Channel<select name="ch" ${ro}><option>Janaspandana</option><option>iPGRS</option><option>CPGRAMS</option><option>RTI application</option></select></label>
        <label class="fld grow">Acknowledgement number<input name="no" type="text" placeholder="As shown on the portal" ${ro}></label><button class="btn btn-g" type="submit" ${ro}>Record</button></form></section>
    ${isCur ? `<section class="pane"><label class="fld">Gazette notification reference (for "Final notification issued")<input type="text" value="${esc(G.gazette)}" data-input="gazette" placeholder="[Gazette no., date]"></label></section>` : ''}`;
  }
  if (n === 5) {
    const acc = c.custodyAccepted;
    return `<section class="pane"><h2 class="h2">Custodians</h2>
      <div class="cust"><div><strong>Statutory custodian</strong><div class="sub">${c.track === 'B' ? 'Muzrai Department' : 'DAMH, Bengaluru circle'}</div></div><span class="chip ${acc ? 'chip-green' : 'chip-amber'}">${acc ? 'Accepted ' + esc(acc) : 'Link sent'}</span></div>
      <div class="cust"><div><strong>Local caretaker</strong><div class="sub">${esc(c.caretaker || '[Lake management body]')} · looks after the site day to day and posts condition checks.</div></div><span class="chip chip-amber">Link sent · day 2 of 7</span></div>
      ${acc ? '' : `<a class="btn btn-g" href="#/officer/custodian?case=${c.id}">See what the custodian sees</a>`}</section>
    <section class="pane"><h2 class="h2">Protection checklist</h2><ul class="checks">
      <li class="${c.refs.gazette ? 'ok' : ''}">${icon('check', 18)}<div><strong>Final notification</strong> · ${esc(c.refs.gazette || 'not recorded')}</div></li>
      <li class="ok">${icon('check', 18)}<div><strong>Protected boundary drawn</strong> on the KGIS layer and shared with planning</div></li>
      <li class="${acc ? 'ok' : ''}">${icon('check', 18)}<div><strong>Baseline condition photos</strong> ${acc ? 'taken by the custodian' : 'waiting for the custodian'}</div></li>
      <li>${icon('check', 18)}<div><strong>Signboard</strong> ordered, not yet installed</div></li><li>${icon('check', 18)}<div><strong>Plinth or fence</strong> to stop the stone being buried again</div></li></ul></section>
    <section class="pane"><h2 class="h2">Release the exact location?</h2>
      <button type="button" class="switch-row" data-act="release" role="switch" aria-checked="${G.release}" ${ro}><span class="switch ${G.release ? 'on' : ''}"><span></span></span>
        <span><strong>${G.release ? 'Exact point and directions are public' : 'Public sees a 1 km area'}</strong><span class="sub block">${G.release ? 'The site page shows the pin and a Google Maps directions button.' : 'The site page shows the area, the story and the custodian, but no pin.'}</span></span></button>
      <p class="sub tiny">Recommended: release once the signboard is up. The custodian can hide it again at any time. (Who may release it is an open question.)</p></section>`;
  }
  if (n === 6) {
    return `<section class="pane"><h2 class="h2">Public page preview</h2><div class="preview"><div class="photo-ph sm">${icon('camera', 22)}</div><div><strong>${esc(c.title)}</strong>${c.kn ? `<div class="kn-sub" lang="kn">${esc(c.kn)}</div>` : ''}
      <div class="chips"><span class="chip prot-st">${pinGlyph('st')}State protected</span><span class="chip tier-3">Scholar verified</span><span class="chip">Found by a citizen</span></div><p class="sub">[Verified summary: what the stone shows, what the inscription records, and how it was found and protected.]</p></div>${emblem(5, true, 56)}</div></section>
    <section class="pane"><h2 class="h2">Where it is published</h2><div class="opts">${FEEDS.map(([ti, d], i) => `<button type="button" class="opt check ${G.feeds[i] ? 'on' : ''}" data-act="feed" data-i="${i}" role="checkbox" aria-checked="${G.feeds[i]}" ${ro}><span class="box">${G.feeds[i] ? '✓' : ''}</span><span><strong>${esc(ti)}</strong><span class="sub block">${esc(d)}</span></span></button>`).join('')}</div></section>
    <div class="stats"><div class="stat"><b>${Math.max(0, Math.round((Date.now() - Date.parse(c.opened)) / 864e5)) || 0}</b><span>days from lead to live</span></div><div class="stat"><b>4</b><span>Officers acted by link</span></div><div class="stat"><b>${c.refs.ipgrs ? 1 : 0}</b><span>Grievances filed</span></div><div class="stat"><b>2</b><span>Scholar sign-offs</span></div></div>`;
  }
  return '';
}

function applyDecision(c, n, pick) {
  const s = store.s;
  const d = today();
  const log = (m) => c.log.push([d, m]);
  if (pick === 0) {
    if (n === 6) { c.status = 'live'; c.passed[6] = d; c.waiting = 'Custodian checks monthly'; c.clock = 'Live ' + d; c.overdue = false; log('Published: discovery live.');
      if (!c.siteId) {
        const id = 'case-' + c.id.toLowerCase();
        const site = { id, en: c.title.replace(' (your report)', ''), kn: c.kn || c.title, type: c.kind ? c.kind.split(' or ')[0] : 'Heritage site', era: 4, prot: c.track === 'B' ? 'un' : 'st', tier: 3, ll: c.area, approx: true, dist: 3, caseId: c.id, protectedSince: '2026',
          story: 'Protected after a citizen case. (Prototype sample created from your report.)', cond: 'Intact', condWhen: todayFull(), checks: 1, visiting: 'Approximate sample position.',
          sources: [{ abbr: 'BV', name: 'BhuVazhi case', ref: c.id, listedAs: c.title, gives: 'Case record, custody', sync: 'Live' }] };
        s.extraSites = (s.extraSites || []).concat(site); SITES.push(site); c.siteId = id;
      }
      return;
    }
    c.passed[n] = d; c.gate = n + 1; c.overdue = false; c.paused = false;
    const next = { 2: ['Tahsildar, ' + (c.taluk || ''), 'Day 0 of 15'], 3: ['[Scholar name]', 'Day 0 of 14'], 4: [TRACKS[c.track === 'B' ? 2 : c.track === 'ASI' ? 1 : 0].to, 'Day 0'], 5: ['Custodian', 'Day 0 of 7'], 6: ['You · state coordinator', 'Same week'] }[n + 1];
    [c.waiting, c.clock] = next;
    if (n === 3) { c.track = TRACKS[G.track ?? 0].k; log(`Scholar verdict signed. ${TRACKS[G.track ?? 0].title} chosen.`); }
    else if (n === 4) { c.refs.gazette = G.gazette || '[Gazette ref.]'; log('Final notification recorded: ' + c.refs.gazette + '.'); }
    else log(`${GATES[n - 1].en} passed. ${GATES[n].en} started.`);
    if (n === 5) c.released = G.release;
    return;
  }
  const closeWith = (reason, note) => { c.status = 'closed'; c.closedReason = reason; c.closedNote = note; log(reason); };
  if (n === 1 && pick === 1) closeWith('Joined an existing site.', 'Your photos were added to the existing record.');
  else if (n === 1 && pick === 3) closeWith('Closed: not heritage or not genuine.', 'The moderator gave a reason.');
  else if (n === 3 && pick === 1) closeWith('Closed: under 100 years old.', 'Kept as a local-memory record.');
  else if (n === 4 && pick === 2) closeWith('Closed: department declined.', 'RTI and a switch of track are offered.');
  else if (n === 4 && pick === 1) { c.gate = 3; delete c.passed[3]; c.waiting = '[Scholar name]'; c.clock = 'Day 0 of 14'; log("Department asked for more information. Back to scholar review."); }
  else if (n === 2 && pick === 2) { c.grievanceDrafted = true; c.waiting = 'Tahsildar · grievance drafted'; log('iPGRS complaint drafted.'); }
  else if (n === 2 && pick === 1) { c.revenueReply = null; c.clock = 'Day 0 of 15'; log('Clarification sent to the Tahsildar.'); }
  else { c.paused = true; c.waiting = n === 1 ? 'Contributor' : n === 3 ? 'Field visit' : 'Another caretaker'; log(OPTS[n][pick][0] + '.'); }
}

export function gate(id, q = {}) {
  const c = getCase(id);
  if (!c) return { shell: 'console', html: shell('board', `<div class="page"><h1 class="h1">Case not found</h1><a href="#/console">Back to the case board</a></div>`), actions: shellActions };
  const curGate = c.status === 'live' ? 6 : c.gate;
  const n = Math.min(6, Math.max(1, +(q.gate || curGate)));
  if (G.caseId !== c.id || G.view !== n) { Object.assign(G, { caseId: c.id, view: n, pick: 0, ins: 0, track: null, release: !!c.released, gazette: '' }); }
  const isCur = n === curGate && c.status === 'open' && !(n === 6 && c.status === 'live');
  const done = caseDone(c);
  const needReply = n === 2 && !c.revenueReply;
  const opts = OPTS[n];
  const gateDate = c.passed[n];
  const stepper = `<ol class="gate-stepper">${GATES.map((g) => {
    const passed = c.passed[g.n] || (g.n === 6 && c.status === 'live');
    const cur = g.n === curGate && c.status === 'open';
    return `<li class="${passed ? 'done' : cur ? 'cur' : ''} ${g.n === n ? 'viewing' : ''}"><a href="#/console/case/${c.id}?gate=${g.n}"><span class="dot">${passed ? '✓' : g.n}</span><span><strong>${esc(g.en)}</strong><span class="tiny block"><span lang="kn">${esc(g.kn)}</span> · ${passed ? 'Passed ' + esc(c.passed[g.n] || '') : cur ? 'Current gate' : 'Not started'}</span></span></a></li>`;
  }).join('')}</ol>`;
  const decision = isCur ? `<section class="pane decision"><h2 class="h2">${['', 'Triage decision', 'Revenue decision', 'Scholar verdict', 'Department outcome', 'Custody decision', 'Go live'][n]}</h2>
      ${needReply ? `<p class="note note-warn">The Tahsildar has not answered yet. Open the <a href="#/officer/tahsildar?case=${c.id}">officer link</a> to answer as the Tahsildar, or <button type="button" class="link-btn" data-act="simReply">simulate a reply</button>.</p>` : ''}
      ${c.paused ? `<p class="note note-warn">This case is paused (waiting on ${esc(c.waiting)}). <button type="button" class="link-btn" data-act="resume">Resume it</button></p>` : ''}
      <div class="opts">${opts.map((o, i) => `<button type="button" class="opt ${G.pick === i ? 'on' : ''}" data-act="pick" data-i="${i}" ${i === 0 && needReply ? 'disabled' : ''}><span class="radio"></span><span><strong>${esc(o[0])}</strong><span class="sub block">${esc(o[1])}</span></span></button>`).join('')}</div>
      <button type="button" class="btn btn-p" data-act="confirm" ${G.pick === 0 && needReply ? 'disabled' : ''}>${n === 3 ? 'Sign and submit verdict' : n === 6 ? 'Publish' : n === 4 ? 'Record outcome' : 'Confirm decision'}</button></section>`
    : `<section class="pane soft"><strong>${c.status === 'closed' ? esc(c.closedReason) : gateDate ? `This gate was passed on ${esc(gateDate)}.` : n > curGate ? 'This gate has not started yet.' : 'Live.'}</strong>
      <p class="sub">${n !== curGate && c.status === 'open' ? `<a href="#/console/case/${c.id}">Go to the current gate (${curGate})</a>` : ''}</p></section>`;
  const body = `<div class="page wide">
  <nav class="crumb"><a href="#/console">Case board</a> › <span class="mono">${esc(c.id)}</span></nav>
  <div class="case-head">
    <div>${caseEmblem(c, 64)}</div>
    <div class="grow"><div class="eyebrow mono">${esc(c.id)} · Gate ${n} of 6 · ${GATES[n - 1].code}</div>
      <h1 class="h1">${esc(c.title)}</h1>
      <p class="sub">${esc(c.district)} · ${esc(c.taluk || '')} taluk · ${c.fromWeb ? 'From the public web form' : 'From a citizen lead'} · Opened ${esc(c.opened)}</p>
      <div class="chips">${c.track && n >= 4 ? `<span class="chip">Track ${esc(c.track)}${c.track === 'A' ? ' · KAMASR s.4' : c.track === 'B' ? ' · KHRI&CE' : ' · ASI'}</span>` : ''}${c.status === 'live' ? '<span class="chip chip-green">Live</span>' : ''}${c.status === 'closed' ? '<span class="chip">Closed</span>' : ''}</div></div>
    <div class="row gap8 wrap"><a class="btn btn-g btn-sm" href="#/track/${c.id}">Public tracker</a><a class="btn btn-g btn-sm" href="#/console/case/${c.id}/dossier">Export dossier PDF</a></div>
  </div>
  ${stepper}
  <div class="gate-grid">
    <div class="col-main">${gateSpecific(c, n, isCur)}${decision}</div>
    <aside class="col-side">
      <section class="pane"><h3 class="h3">Waiting on</h3><p><strong>${esc(c.status === 'closed' ? 'Nobody · closed' : c.waiting || '—')}</strong></p><p class="sub">${esc(c.clock || '')} · limit ${esc(GATES[curGate - 1].limit)}</p></section>
      <section class="pane"><h3 class="h3">${icon('lock', 16)} ${curGate >= 6 ? 'Location can be released' : 'Exact location locked'}</h3><p class="mono">${(c.area[1] + '').slice(0, 4)}xxx° N, ${(c.area[0] + '').slice(0, 4)}xxx° E</p>
        <div id="gmap" class="map map-xs"></div><p class="sub tiny">Staff and named officers see the exact point; every view is logged. The public tracker shows a 1 km area until custody is assigned. Prototype maps show the area only.</p></section>
      <section class="pane"><h3 class="h3">Case log</h3><ul class="log">${c.log.slice().reverse().map(([d, m]) => `<li><span class="mono tiny">${esc(d)}</span><span>${esc(m)}</span></li>`).join('') || '<li class="sub">No entries yet.</li>'}</ul>
        <p class="sub tiny">Every action is stamped with who, when and from which link. The log is part of the dossier.</p></section>
      <section class="pane soft"><h3 class="h3">Prototype</h3><p class="sub tiny">Jump this case to a gate to explore any screen.</p><div class="row gap6 wrap">${[1, 2, 3, 4, 5, 6].map((g) => `<button type="button" class="sq ${g === curGate ? 'on' : ''}" data-act="jump" data-g="${g}">${g}</button>`).join('')}</div></section>
    </aside>
  </div>
</div>`;
  return {
    shell: 'console', title: c.id + ' · ' + GATES[n - 1].en, html: shell('board', body), keepScroll: false,
    actions: { ...shellActions,
      pick(el) { G.pick = +el.dataset.i; return 'render'; },
      ins(el) { G.ins = +el.dataset.i; return 'render'; },
      track(el) { G.track = +el.dataset.i; return 'render'; },
      setTrack(el) { c.track = el.dataset.k; store.save(); return 'render'; },
      release() { G.release = !G.release; return 'render'; },
      feed(el) { G.feeds[+el.dataset.i] = !G.feeds[+el.dataset.i]; return 'render'; },
      scholarField(el) { G[el.dataset.k] = +el.value; if (el.dataset.k === 'period' && +el.value === 3) G.pick = 1; return 'render'; },
      gazette(el) { G.gazette = el.value; },
      remind() { c.log.push([today(), 'Reminder sent to the officer.']); store.save(); toast('Reminder sent by SMS and email.'); return 'render'; },
      simReply() { c.revenueReply = { when: todayFull(), land: 'Government land, tank bed (kere)', sy: 'Sy. No. [XX]' }; c.log.push([today(), 'Reply received from the Tahsildar (simulated).']); store.save(); return 'render'; },
      resume() { c.paused = false; c.log.push([today(), 'Case resumed.']); store.save(); return 'render'; },
      saveAck(el) {
        const f = new FormData(el.closest('form')); const no = (f.get('no') || '').trim();
        if (!no) { toast('Paste the acknowledgement number first.'); return; }
        c.grievances = (c.grievances || []).concat({ ch: f.get('ch'), no, when: today() }); if (f.get('ch') === 'iPGRS') c.refs.ipgrs = no;
        c.log.push([today(), `${f.get('ch')} acknowledgement ${no} recorded.`]); store.save(); toast(`Saved. BhuVazhi will remind you to follow up in 14 days.`); return 'render';
      },
      jump(el) {
        const g = +el.dataset.g; c.status = g === 6 && false ? 'live' : 'open'; c.gate = g; c.paused = false; c.overdue = false;
        c.passed = {}; for (let i = 1; i < g; i++) c.passed[i] = c.passed[i] || today();
        if (g >= 3 && !c.revenueReply) c.revenueReply = { when: todayFull(), land: 'Government land, tank bed (kere)' };
        if (g === 2) c.revenueReply = null;
        if (!c.track && g >= 4) c.track = 'A';
        c.waiting = { 1: 'Moderator', 2: 'Tahsildar', 3: '[Scholar name]', 4: 'Deputy Director, DAMH', 5: 'Custodian', 6: 'You · state coordinator' }[g];
        store.save(); go('#/console/case/' + c.id);
      },
      confirm() {
        const snap = JSON.stringify(c); const n0 = n; const pick = G.pick;
        applyDecision(c, n0, pick); store.save();
        const msg = OPTS[n0][pick][2];
        G.view = null;
        toast(msg, () => { Object.assign(c, JSON.parse(snap)); store.save(); window.__bv.rerender(); });
        if (pick === 0 && n0 < 6) go('#/console/case/' + c.id); else window.__bv.rerender();
      },
    },
    mount() { const m = makeMap(document.getElementById('gmap'), { center: c.area, zoom: 12, nav: false, cooperative: true }); maskOverlay(m, c.area); return () => m && m.remove(); },
  };
}

// ======================= DOSSIER =======================
export function dossier(id) {
  const c = getCase(id);
  if (!c) return { redirect: '#/console' };
  const tr = TRACKS[c.track === 'B' ? 2 : c.track === 'ASI' ? 1 : 0];
  const print = /print=1/.test(location.hash);
  const body = `<div class="page dossier-page">
  <div class="row between wrap no-print"><nav class="crumb"><a href="#/console">Case board</a> › <a href="#/console/case/${c.id}">${esc(c.id)}</a> › Dossier</nav>
    <div class="row gap8"><button type="button" class="btn btn-p" data-act="print">${icon('download', 18)} Download PDF</button></div></div>
  <p class="sub tiny no-print">Uses your browser's "Save as PDF". Sample content only.</p>
  <article class="a4">
    <header class="a4-head"><div>${emblem(5, false, 28, false)} <strong>BhuVazhi</strong><div class="tiny">Civic heritage case dossier · <span lang="kn">ಪರಂಪರೆ ಪ್ರಕರಣ ದಾಖಲೆ</span></div></div>
      <div class="right"><strong class="mono">${esc(c.id)}</strong><div class="tiny">Dossier v3 · ${esc(todayFull())}</div><div class="tiny mono">SHA-256 [hash]</div></div></header>
    <p class="restricted">RESTRICTED: contains the exact location of an unprotected heritage object. Not for public release. PROTOTYPE · SAMPLE DATA.</p>
    <h1>${c.track === 'B' ? 'Referral of temple property' : 'Proposal to declare'} ${esc(c.title.toLowerCase())} ${c.track === 'B' ? 'to the Muzrai Department' : 'a protected monument'}</h1>
    <p class="tiny">${esc(tr.law)}</p>
    <dl class="kv"><dt>To</dt><dd>The ${esc(tr.to)}</dd><dt>From</dt><dd>[Coordinator name], State coordinator, BhuVazhi, on behalf of the contributor and reviewers named below</dd><dt>Track</dt><dd>${esc(tr.title)}</dd><dt>Urgency</dt><dd>${c.urgent ? 'Threat reported by the contributor' : 'Routine'}</dd></dl>
    <h2>1. Summary</h2><p>${esc(c.note || 'A heritage object was reported by a citizen.')} No existing record lies within 150 m. ${c.revenueReply ? 'The Tahsildar confirmed the land status: ' + esc(c.revenueReply.land) + '.' : 'Revenue check pending.'} ${c.passed[3] ? 'Two scholars date it to the 12th to 13th century, which meets the 100-year test.' : 'Scholar review pending.'}</p>
    <h2>2. Location</h2><dl class="kv"><dt>Exact point</dt><dd>[lat], [long] (± 4 m, phone GPS)</dd><dt>Village, taluk, district</dt><dd>${esc(c.village || '[Village]')}, ${esc(c.taluk || '')}, ${esc(c.district)}</dd><dt>Survey number</dt><dd>Sy. No. [XX] · KGIS cadastral layer</dd></dl>
    <h2>3. Photographs</h2><div class="photos">${(c.photos && c.photos.length ? c.photos : ['Photo 1 · whole stone', 'Photo 2 · inscription']).map((p) => `<figure class="photo-ph sm">${icon('camera', 20)}<figcaption>${esc(p)}</figcaption></figure>`).join('')}</div>
    <h2>4. Revenue finding</h2><p>${c.revenueReply ? `Form-R request answered ${esc(c.revenueReply.when)} by [Officer name] through a secure single-case link. RTC (pahani) attached as Annex B.` : 'Pending.'}</p>
    <h2>5. Scholar report</h2><p>${c.passed[3] ? 'Type: hero stone (viragal). Script: Old Kannada, Hoysala-period letter forms. Period: 12th to 13th century. Signed by [Scholar name], [Institution] · [Scholar name], [Institution].' : 'Pending.'}</p>
    <h2>6. Case log</h2><table class="t"><thead><tr><th>Date</th><th>Event</th></tr></thead><tbody>${c.log.map(([d, m]) => `<tr><td>${esc(d)}</td><td>${esc(m)}</td></tr>`).join('')}</tbody></table>
    <h2>7. Request</h2><p>We request the department to consider ${c.track === 'B' ? 'this referral' : 'issuing a notification under section 4 of the Act for this object'}, and to name a custodian. BhuVazhi will record the department's file number and any Gazette reference on the case.</p>
    <p class="tiny">Annexes: A. Original photographs · B. RTC (pahani) · C. Scholar report in full · D. Full case log with link stamps.</p>
    <footer class="a4-foot tiny">This dossier is information for the department, not legal advice. Statutes cited are working assumptions in this prototype.</footer>
  </article>
</div>`;
  return {
    shell: 'console', title: 'Dossier ' + c.id, html: shell('board', body, { cls: 'print-clean' }),
    actions: { ...shellActions, print() { window.print(); } },
    mount() { if (print) setTimeout(() => window.print(), 400); },
  };
}

// ======================= CITIZEN CHECKS (Verify) =======================
const V = { sel: 0, filter: 'all', status: null, notify: [true, true], mask: false };
export function checks() {
  const s = store.s;
  const list = s.verify.filter((x) => V.filter === 'all' || (V.filter === 'lead' ? x.lead : !x.lead));
  const cur = list[Math.min(V.sel, list.length - 1)];
  const statuses = ['Intact', 'Neglected', 'Encroachment threat', 'Renovation risk', 'Missing or destroyed'];
  const body = `<div class="page wide"><h1 class="h1">Citizen checks</h1><p class="sub">Condition reports and leads in your districts, urgent first. Median review time this month: 6 days. Target: under 14.</p>
  <div class="seg">${[['all', 'All'], ['cond', 'Condition reports'], ['lead', 'Leads']].map(([k, l]) => `<button type="button" class="${V.filter === k ? 'on' : ''}" data-act="vf" data-k="${k}">${l}</button>`).join('')}</div>
  <div class="split">
    <table class="t"><thead><tr><th>Submission</th><th>Waiting</th><th>Flags</th></tr></thead><tbody>
    ${list.map((x, i) => `<tr class="${cur && cur.id === x.id ? 'sel' : ''}" data-act="vsel" data-i="${i}" role="button" tabindex="0"><td><strong>${esc(x.title)}</strong><div class="sub tiny">${x.lead ? 'Not in any source' : esc(x.before) + ' → ' + esc(x.after)} · ${x.photos} photos</div></td><td>${esc(x.wait)}</td><td>${x.flag ? `<span class="chip ${x.flag === 'Urgent' ? 'chip-red' : ''}">${esc(x.flag)}</span>` : ''}</td></tr>`).join('') || '<tr><td colspan="3" class="sub">Queue is empty. Nice work.</td></tr>'}</tbody></table>
    ${cur ? `<section class="pane"><div class="eyebrow">${esc(cur.kind)}</div><h2 class="h2">${esc(cur.title)}</h2><p class="sub">${esc(cur.meta)}</p>
      <div class="photos"><figure class="photo-ph sm">${icon('camera', 20)}<figcaption>Before</figcaption></figure><figure class="photo-ph sm">${icon('camera', 20)}<figcaption>Now</figcaption></figure></div>
      ${cur.lead ? `<p class="note">No match in DAMH, ASI, Wikidata, Mythic Society or OSM within 150 m. Find it in a published source to create a page, or plan a field visit. Leads never appear on the public map.</p>` :
      `<p class="sub">Sources for this site: ${esc(cur.sources)}. Changing the status here does not edit those sources.</p>
      <label class="fld">Confirmed status<select data-change="vstatus">${statuses.map((st) => `<option ${(V.status || cur.after) === st ? 'selected' : ''}>${st}</option>`).join('')}</select></label>
      <fieldset class="fld"><legend>Notify</legend><label class="tick"><input type="checkbox" ${V.notify[0] ? 'checked' : ''}> DAMH district office</label><label class="tick"><input type="checkbox" ${V.notify[1] ? 'checked' : ''}> INTACH Bengaluru chapter</label></fieldset>
      <label class="tick"><input type="checkbox" ${V.mask ? 'checked' : ''} data-change="vmask"> Mark as at-risk and hide exact location <span class="sub block">Public map shows a 1 km area with no directions. Scholars and planners still see the point.</span></label>`}
      <label class="fld">Note to contributor (shown in their queue)<textarea rows="2" placeholder="Thank you for checking."></textarea></label>
      <div class="row gap8 wrap"><button type="button" class="btn btn-p" data-act="vdo" data-r="ok">${cur.lead ? 'Open a case' : 'Confirm and publish'}</button><button type="button" class="btn btn-g" data-act="vdo" data-r="more">Request more info</button><button type="button" class="btn btn-g" data-act="vdo" data-r="no">Not accurate</button></div></section>` : ''}
  </div></div>`;
  return {
    shell: 'console', title: 'Citizen checks', html: shell('checks', body),
    actions: { ...shellActions,
      vf(el) { V.filter = el.dataset.k; V.sel = 0; return 'render'; },
      vsel(el) { V.sel = +el.dataset.i; V.status = null; return 'render'; },
      vstatus(el) { V.status = el.value; },
      vmask(el) { V.mask = el.checked; },
      vdo(el) {
        const r = el.dataset.r; const idx = s.verify.indexOf(cur); const removed = s.verify.splice(idx, 1)[0];
        let msg = r === 'ok' ? 'Confirmed. The site page and contributor have been updated.' : r === 'more' ? 'Question sent to the contributor.' : 'Marked not accurate. The contributor sees your note.';
        if (r === 'ok' && cur.lead) {
          const no = String(s.nextNo++).padStart(4, '0');
          s.cases.unshift({ id: 'CASE-KA-BLR-' + no, title: 'Carved stone near Agara', district: 'Bengaluru Urban', taluk: 'Bengaluru East', gate: 1, status: 'open', opened: todayFull(), kind: 'Carved or inscribed stone', area: [77.65, 12.93], waiting: 'Moderator', clock: 'New', passed: {}, refs: {}, log: [[today(), 'Case opened from a citizen lead.']], note: 'Lead from a citizen.' });
          msg = 'Case CASE-KA-BLR-' + no + ' opened at triage.';
        }
        store.save(); V.status = null;
        toast(msg, () => { s.verify.splice(idx, 0, removed); store.save(); window.__bv.rerender(); });
        return 'render';
      } },
  };
}

// ======================= MERGE REVIEW =======================
export function merge() {
  const s = store.s;
  const i = s.mergeIdx % MERGE_QUEUE.length, m = MERGE_QUEUE[i];
  const rows = [['Name (English)', 'en'], ['Name (Kannada)', 'kn'], ['Location', 'loc'], ['Protection', 'prot'], ['Era', 'era'], ['Photos', 'photos'], ['Inscriptions', 'ins']];
  const merged = { en: m.a.en + (m.b.en !== m.a.en ? ` (also listed as ${m.b.en})` : ''), kn: m.a.kn, loc: `${m.a.src} point (${m.a.src === 'DAMH' || m.a.src === 'ASI' ? 'surveyed' : 'sample'})`, prot: m.a.prot !== 'Not stated' ? m.a.prot + ` (${m.a.src})` : m.b.prot, era: m.a.era, photos: 'All, each credited', ins: m.a.ins };
  const body = `<div class="page wide"><h1 class="h1">Merge review · ${i + 1} of ${MERGE_QUEUE.length}</h1><p class="sub">Auto-merged this week: 412 (within 150 m, name match over 90%). Shown here: the uncertain ones.</p>
  <div class="split wide-left"><section class="pane"><h2 class="h2">Are these the same site?</h2><div class="chips"><span class="chip">${m.dist} m apart</span><span class="chip">Name match ${m.match}%</span><span class="chip">Same type: ${esc(m.type)}</span></div>
    <div class="table-scroll"><table class="t"><thead><tr><th>Field</th><th>${esc(m.a.src)}<div class="tiny sub">${esc(m.a.id)}</div></th><th>${esc(m.b.src)}<div class="tiny sub">${esc(m.b.id)}</div></th><th>Merged page shows</th></tr></thead>
    <tbody>${rows.map(([l, k]) => `<tr><th>${l}</th><td>${esc(m.a[k])}</td><td>${esc(m.b[k])}</td><td><strong>${esc(merged[k])}</strong></td></tr>`).join('')}</tbody></table></div></section>
  <section class="pane"><div id="mmap" class="map map-md"></div><p class="sub tiny">Square: ${esc(m.a.src)} · Circle: ${esc(m.b.src)} · Ring: 150 m</p>
    <h3 class="h3">Why this came to you</h3><p class="sub">${esc(m.why)}</p>
    <div class="col gap8"><button type="button" class="btn btn-p" data-act="mdo" data-r="merge">Merge into one site</button><button type="button" class="btn btn-g" data-act="mdo" data-r="sep">Keep as separate sites</button><button type="button" class="btn btn-g" data-act="mdo" data-r="ask">Ask another scholar</button></div>
    <p class="sub tiny">Merges can be undone. Source records are never changed.</p></section></div></div>`;
  return {
    shell: 'console', title: 'Merge review', html: shell('merge', body),
    actions: { ...shellActions, mdo(el) {
      const r = el.dataset.r; s.mergeIdx++; s.mergeDone = Math.min(MERGE_QUEUE.length, s.mergeDone + 1); store.save();
      toast(r === 'merge' ? 'Merged. Both sources now point to one page.' : r === 'sep' ? 'Kept as separate sites. They will not be suggested again.' : 'Sent to another scholar.', () => { s.mergeIdx--; s.mergeDone = Math.max(0, s.mergeDone - 1); store.save(); window.__bv.rerender(); });
      return 'render'; } },
    mount() {
      const map = makeMap(document.getElementById('mmap'), { center: m.center, zoom: 16, cooperative: true });
      if (!map) return null;
      const b = [m.center[0] + m.offset[0], m.center[1] + m.offset[1]];
      onLoad(map, () => {
        map.addSource('ring', { type: 'geojson', data: circlePoly(m.center, 150) });
        map.addLayer({ id: 'ring', type: 'line', source: 'ring', paint: { 'line-color': '#16232A', 'line-dasharray': [2, 2], 'line-width': 1.5 } });
      });
      const mk = (ll, cls) => { const e = document.createElement('div'); e.className = 'map-pin ' + cls; e.innerHTML = `<span class="pin-glyph ${cls === 'pin-st' ? 'pin-st' : 'pin-asi'}"></span>`; new maplibregl.Marker({ element: e }).setLngLat(ll).addTo(map); };
      mk(m.center, 'pin-st'); mk(b, 'pin-asi');
      return () => map.remove();
    },
  };
}

// ======================= PLANNER =======================
const PL = { layers: { asi: true, pro: true, reg: true, st: true, un: true }, buffer: 50, line: null, result: null, name: 'Sample alignment (fictional)' };
const SAMPLE_LINE = [[77.5600, 12.9700], [77.5700, 12.9640], [77.5765, 12.9618], [77.5830, 12.9560], [77.5870, 12.9470], [77.5950, 12.9380]];
export function planner() {
  const r = PL.result;
  const L = [['asi', 'ASI monuments'], ['pro', 'Prohibited area, 100 m'], ['reg', 'Regulated area, 200 m beyond'], ['st', 'State protected'], ['un', 'Unprotected, verified']];
  const body = `<div class="page wide planner"><div class="row between wrap"><div><h1 class="h1">Planner view</h1><p class="sub">Civic planner overlay · Bruhat Bengaluru. Base map: OpenStreetMap. Overlays in the built app: Bhuvan and KGIS WMS.</p></div></div>
  <div class="planner-grid">
    <aside class="pane"><h2 class="h3">Layers</h2>${L.map(([k, l]) => `<label class="tick"><input type="checkbox" data-change="layer" data-k="${k}" ${PL.layers[k] ? 'checked' : ''}> ${l}</label>`).join('')}
      <hr><h2 class="h3">Project footprint</h2><p class="sub tiny">${esc(PL.name)}</p>
      <label class="btn btn-g full file-btn">${icon('upload', 18)} Upload alignment (GeoJSON)<input type="file" accept=".geojson,.json" class="sr-only" data-change="upload"></label>
      <label class="fld">Buffer around the footprint: <strong id="bufv">${PL.buffer} m</strong><input type="range" min="0" max="300" step="10" value="${PL.buffer}" data-input="buffer"></label>
      <button type="button" class="btn btn-p full" data-act="check">Check against heritage</button></aside>
    <div class="map-wrap"><div id="pmap" class="map map-lg"></div></div>
    <aside class="pane"><h2 class="h3">Heritage check</h2>
      ${!r ? '<p class="sub">Upload or use the sample footprint, then run the check to list every protected zone and recorded site it touches.</p>' :
      `<ul class="checks">${r.map((x) => `<li class="${x.level}">${icon(x.level === 'bad' ? 'alert' : 'check', 18)}<div><strong>${esc(x.t)}</strong><div class="sub">${esc(x.d)}</div></div></li>`).join('')}</ul>
       <div class="row gap8"><button type="button" class="btn btn-g btn-sm" data-act="exportGeo">Export GeoJSON</button><button type="button" class="btn btn-g btn-sm" data-act="exportPdf">Export PDF</button></div>`}
      <p class="sub tiny">Information only, not legal advice. Permission for work in AMASR prohibited or regulated areas comes from the National Monuments Authority and the competent authority. Zone lines here are drawn from sample points and may not match notified boundaries.</p></aside>
  </div></div>`;
  let map = null;
  const zones = () => {
    const asi = SITES.filter((x) => x.prot === 'asi');
    return { asi, pro: asi.map((x) => circlePoly(x.ll, 100)), reg: asi.map((x) => circlePoly(x.ll, 300)) };
  };
  const draw = () => {
    if (!map) return;
    const z = zones();
    const fc = (f) => ({ type: 'FeatureCollection', features: f });
    const set = (id, data, layer) => { if (map.getSource(id)) map.getSource(id).setData(data); else { map.addSource(id, { type: 'geojson', data }); map.addLayer({ id, source: id, ...layer }); } };
    set('reg', fc(PL.layers.reg ? z.reg : []), { type: 'fill', paint: { 'fill-color': '#C88A2B', 'fill-opacity': 0.18, 'fill-outline-color': '#8A5A00' } });
    set('pro', fc(PL.layers.pro ? z.pro : []), { type: 'fill', paint: { 'fill-color': '#B3261E', 'fill-opacity': 0.25, 'fill-outline-color': '#B3261E' } });
    const line = PL.line || SAMPLE_LINE;
    set('buf', fc(PL.buffer ? line.map((p) => circlePoly(p, PL.buffer, 24)) : []), { type: 'fill', paint: { 'fill-color': '#164C86', 'fill-opacity': 0.08 } });
    set('line', fc([{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line } }]), { type: 'line', paint: { 'line-color': '#164C86', 'line-width': 4, 'line-dasharray': [2, 1] } });
  };
  let markers = [];
  const pins = () => { markers.forEach((m) => m.remove()); markers = addSitePins(map, SITES.filter((x) => (x.prot === 'asi' && PL.layers.asi) || (x.prot === 'st' && PL.layers.st) || (x.prot === 'un' && PL.layers.un))); };
  return {
    shell: 'console', title: 'Planner view', html: shell('planner', body), keepScroll: true,
    actions: { ...shellActions,
      layer(el) { PL.layers[el.dataset.k] = el.checked; draw(); pins(); },
      buffer(el) { PL.buffer = +el.value; document.getElementById('bufv').textContent = PL.buffer + ' m'; draw(); },
      upload(el) {
        const f = el.files[0]; if (!f) return;
        f.text().then((txt) => {
          try {
            const g = JSON.parse(txt); const feats = g.type === 'FeatureCollection' ? g.features : [g.type === 'Feature' ? g : { geometry: g }];
            const ln = feats.map((x) => x.geometry).find((x) => x && (x.type === 'LineString' || x.type === 'MultiLineString' || x.type === 'Polygon'));
            if (!ln) throw new Error('no line');
            PL.line = ln.type === 'LineString' ? ln.coordinates : ln.coordinates[0]; PL.name = f.name; PL.result = null; window.__bv.rerender();
            toast('Footprint loaded from ' + f.name + '. Nothing is uploaded; it stays in your browser.');
          } catch { toast('Could not read a line or polygon from that file.'); }
        });
      },
      check() {
        const line = PL.line || SAMPLE_LINE; const out = [];
        SITES.forEach((x) => {
          const d = pointLineDist(x.ll, line) - PL.buffer;
          if (x.prot === 'asi') {
            if (d <= 100) out.push({ level: 'bad', t: 'Crosses a prohibited area', d: `${x.en} · ${Math.max(0, Math.round(d))} m from the protected limit` });
            else if (d <= 300) out.push({ level: 'warn', t: 'Crosses a regulated area', d: `${x.en} · ${Math.round(d)} m from the protected limit` });
          } else if (d <= 200) out.push({ level: 'warn', t: x.masked ? '1 masked site in the area' : `${x.prot === 'st' ? 'State protected' : 'Recorded'} site within 200 m`, d: x.masked ? 'Exact point visible to you · access logged' : `${x.en} · ${Math.max(0, Math.round(d))} m` });
        });
        if (!out.length) out.push({ level: 'ok', t: 'No protected zone or recorded site touched', d: 'Within the sample layers only.' });
        PL.result = out; return 'render';
      },
      exportGeo() {
        const blob = new Blob([JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: { name: PL.name, result: PL.result }, geometry: { type: 'LineString', coordinates: PL.line || SAMPLE_LINE } }] }, null, 2)], { type: 'application/geo+json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'heritage-check.geojson'; a.click();
      },
      exportPdf() { window.print(); } },
    mount() {
      map = makeMap(document.getElementById('pmap'), { center: [77.578, 12.955], zoom: 13.4 });
      onLoad(map, draw); pins();
      return () => map && map.remove();
    },
  };
}
