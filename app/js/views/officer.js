import { store, esc, toast, emblem, icon, makeMap, maskOverlay, getCase, today, todayFull, GATES } from '../core.js';

const ROLES = {
  tahsildar: { short: 'Tahsildar', title: 'Tahsildar', ask: 'Please confirm the land status for this heritage find (Form-R)', until: '14 days from sending', sofar: 'Photos checked; no listed site within 150 m', formTitle: 'Land status',
    answers: ['Government land', 'Private land', 'Gomala or other common land', 'Temple (Muzrai) land', 'Forest land', 'Need a field check'], refLabel: 'Survey number', refHint: 'Sy. No.', attach: 'Attach RTC (photo or PDF)',
    done: 'The case moves to scholar review once the moderator accepts your finding. The contributor and the moderator have been told.' },
  damh: { short: 'DAMH', title: 'Deputy Director, DAMH, Bengaluru circle', ask: 'Proposal to protect a heritage object under KAMASR 1961, section 4', until: '14 days from sending', sofar: 'Land status confirmed; two scholars date it 12th to 13th C.', formTitle: 'Your action',
    answers: ['Received, under examination', 'Preliminary notification issued', 'Final notification issued', 'Need more information', 'Not taken up'], refLabel: 'Department file no. or Gazette ref.', refHint: 'As in your file', attach: 'Attach notice or letter (optional)',
    done: 'Your file number is on the case. We will send this same link when the next step is due.' },
  muzrai: { short: 'Muzrai', title: 'Assistant Commissioner, Muzrai', ask: 'Referral of temple property under KHRI&CE Act 1997, section 53 (assumed)', until: '14 days from sending', sofar: 'Temple land confirmed; scholar verified', formTitle: 'Your action',
    answers: ['Received, under examination', 'Referred to the temple committee', 'Need more information', 'Not under this department'], refLabel: 'File number', refHint: 'As in your file', attach: 'Attach order or letter (optional)',
    done: 'Your reference is on the case. The state coordinator will follow up through this link.' },
  custodian: { short: 'Custodian', title: 'Assistant Director, DAMH (custodian)', ask: 'Please accept custody of a newly protected heritage object', until: '7 days from sending', sofar: 'Final notification issued: [Gazette ref.]', formTitle: 'Custody',
    answers: ['I accept custody', 'Accept, with a local caretaker', 'Another office should hold custody'], refLabel: 'Local caretaker (if any)', refHint: 'Name of body', attach: 'Add baseline condition photos',
    done: 'Custody is recorded. You decide when the exact location is shown to the public.' },
};
const O = { role: null, step: 0, ans: 0, ref: '', remarks: '', file: '' };

export function officer(role, q = {}) {
  const expired = role === 'expired';
  const r = ROLES[role] || ROLES.tahsildar;
  const c = getCase(q.case || 'CASE-KA-BLR-0142') || getCase('CASE-KA-BLR-0142');
  if (O.role !== role + c.id) Object.assign(O, { role: role + c.id, step: 0, ans: 0, ref: '', remarks: '', file: '' });
  const chip = (k, l) => `<a class="pill ${role === k ? 'on' : ''}" href="#/officer/${k}?case=${c.id}">${l}</a>`;
  const bars = `<div class="bars">${[0, 1, 2, 3].map((i) => `<span class="${i <= O.step ? 'on' : ''}"></span>`).join('')}</div>`;
  let main = '';
  if (expired) {
    main = `<section class="pane"><h1 class="h2">This link has expired</h1><p class="sub">Links work for 14 days and only for one case. We can send a fresh one to the official number and email on record for your office.</p>
      <button type="button" class="btn btn-p full" data-act="newLink">Send me a new link</button><p class="sub tiny">Not you? Forward this message to [district helpdesk email]. Nothing on this case can be changed from an expired link.</p></section>`;
  } else if (O.step === 0) {
    main = `${bars}<section class="pane"><div class="eyebrow">${icon('lock', 14)} Secure link</div><h1 class="h2">${esc(r.ask)}</h1>
      <p class="sub"><span class="mono">${esc(c.id)}</span> · ${esc(c.title)}. No login or app needed. This link works for this case only, ${esc(r.until)}.</p>
      <dl class="kv"><dt>Sent to</dt><dd>[Officer name], ${esc(r.title)}${role === 'tahsildar' ? ', ' + esc(c.taluk || '') : ''}</dd><dt>Contact on record</dt><dd>Official mobile ending [21] · [office email]</dd></dl>
      <button type="button" class="btn btn-p full" data-act="step" data-s="1">This is me, continue</button>
      <button type="button" class="btn btn-g full" data-act="forward">Forward to a colleague in my office</button></section>`;
  } else if (O.step === 1) {
    main = `${bars}<section class="pane"><h1 class="h2">The case so far</h1>
      <div id="omap" class="map map-sm"></div><p class="sub tiny">${icon('lock', 12)} Exact point · shown to officers only (the prototype shows an area).</p>
      <dl class="kv"><dt>Village · survey no.</dt><dd>${esc(c.village || '[Village]')} · Sy. No. [XX]</dd><dt>Found</dt><dd>${esc(c.opened)}, by a citizen</dd><dt>So far</dt><dd>${esc(r.sofar)}</dd><dt>Gate</dt><dd>${c.gate} of 6 · ${esc(GATES[c.gate - 1].en)}</dd></dl>
      <a class="btn btn-g full" href="#/console/case/${c.id}/dossier" data-act="dossierPeek">${icon('doc', 18)} Open the dossier PDF</a>
      <button type="button" class="btn btn-p full" data-act="step" data-s="2">Respond</button></section>`;
  } else if (O.step === 2) {
    main = `${bars}<form class="pane" data-submit="send"><h1 class="h2">${esc(r.formTitle)}</h1>
      <div class="opts">${r.answers.map((a, i) => `<button type="button" class="opt ${O.ans === i ? 'on' : ''}" data-act="ans" data-i="${i}"><span class="radio"></span><span>${esc(a)}</span></button>`).join('')}</div>
      <label class="fld">${esc(r.refLabel)}<input type="text" placeholder="${esc(r.refHint)}" value="${esc(O.ref)}" data-input="ref"></label>
      <label class="drop small"><input type="file" class="sr-only" data-change="file">${icon('upload', 18)} <span>${esc(O.file || r.attach)}</span></label>
      <label class="fld">Remarks (optional)<textarea rows="3" data-input="remarks">${esc(O.remarks)}</textarea></label>
      <button class="btn btn-p full" type="submit">Sign and send</button>
      <p class="sub tiny">Your answer, name, time and this link are stamped on the case log and the dossier.</p></form>`;
  } else {
    main = `${bars}<section class="pane center">${icon('check', 40)}<h1 class="h2">Thank you. It is recorded.</h1><p class="sub">${esc(r.done)}</p><p class="sub tiny">You can close this page. The link stays open for corrections, ${esc(r.until)}.</p>
      <div class="col gap8"><a class="btn btn-g" href="#/track/${c.id}">See the public tracker</a>${store.s.signedIn ? `<a class="btn btn-g" href="#/console/case/${c.id}">Back to the case console</a>` : ''}</div></section>`;
  }
  return {
    shell: 'officer', title: 'Officer link',
    html: `<div class="officer">
  <div class="proto-bar"><span class="tiny">Prototype: officer</span><div class="row gap6 wrap">${chip('tahsildar', 'Tahsildar')}${chip('damh', 'DAMH')}${chip('muzrai', 'Muzrai')}${chip('custodian', 'Custodian')}${chip('expired', 'Expired link')}</div></div>
  <header class="officer-head">${emblem(5, false, 22, false)}<strong>BhuVazhi</strong><span class="chip">${icon('lock', 12)} Secure link</span></header>
  <div class="officer-sub">Request for ${esc(r.title)}</div>
  ${main}
  <p class="sub tiny center">Prototype · sample data. BhuVazhi is not a government service.</p>
</div>`,
    actions: {
      step(el) { O.step = +el.dataset.s; return 'render'; },
      ans(el) { O.ans = +el.dataset.i; return 'render'; },
      ref(el) { O.ref = el.value; }, remarks(el) { O.remarks = el.value; },
      file(el) { O.file = el.files[0] ? el.files[0].name + ' · attached' : ''; return 'render'; },
      forward() { toast('In the built app you pick a colleague from your office directory; the link moves to them and this one stops working.'); },
      newLink() { toast('A new link has been sent to the official number and email on record.'); },
      send() {
        const a = r.answers[O.ans];
        const by = `${r.short} via secure link`;
        if (role === 'tahsildar') c.revenueReply = { when: todayFull(), land: a, sy: O.ref || 'Sy. No. [XX]', remarks: O.remarks };
        if (role === 'damh' || role === 'muzrai') { c.refs.damh = O.ref || '[File no.]'; if (/Final/.test(a)) c.refs.gazette = O.ref || '[Gazette ref.]'; }
        if (role === 'custodian') { c.custodyAccepted = today(); if (O.ref) c.caretaker = O.ref; }
        c.log.push([today(), `${by}: ${a}${O.ref ? ' (' + O.ref + ')' : ''}.`]);
        store.save(); O.step = 3; return 'render';
      },
    },
    mount() { if (O.step !== 1 || expired) return null; const m = makeMap(document.getElementById('omap'), { center: c.area, zoom: 12.5, nav: false, cooperative: true }); maskOverlay(m, c.area); return () => m && m.remove(); },
  };
}
