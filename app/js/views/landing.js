import { store, t, nm, esc, go, toast, progress, caseProgress, icon, mark, pinGlyph, getCase, getSite, SITES, GATES } from '../core.js';
import { FAQ, PAGES } from '../content.js';
import { VIDEO } from '../video.js';

const REPO = 'https://github.com/sudoManju/bhuvazhi-app';
const kn = () => store.s.lang === 'kn';

export function footer() {
  const col = (h, links) => `<div><h2 class="foot-h">${esc(h)}</h2><ul>${links.map(([l, href, ext]) => `<li><a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(l)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="site-foot" role="contentinfo">
  <div class="foot-grid">
    <div class="foot-brand"><span class="foot-logo">${mark(34)}<span class="logo-word">BhuVazhi</span> <span class="logo-kn" lang="kn">ಭೂವಳಿ</span></span>
      <p>Find, understand and protect the heritage around you. An independent, open-source prototype. Not a government service.</p>
      <button type="button" class="btn btn-ghost btn-sm" data-act="lang">${esc(t('langBtn'))}</button></div>
    ${col(t('footExplore'), [[t('navExplore'), '#/explore'], [t('navReport'), '#/report'], [t('navTrack'), '#/track'], [t('navApp'), '#/m']])}
    ${col(t('footAbout'), [[t('navAbout'), '#/about'], [t('help'), '#/help'], [t('contact'), '#/contact'], ['Tour', '#/tour'], [t('navStaff'), '#/signin']])}
    ${col(t('footLegal'), [[t('privacy'), '#/privacy'], [t('terms'), '#/terms'], [t('accessibility'), '#/accessibility'], [t('disclaimer'), REPO + '/blob/main/DISCLAIMER.md', 1], ['Licences', REPO + '/blob/main/NOTICE', 1]])}
  </div>
  <div class="foot-base"><span>© 2026 BhuVazhi contributors · Design and docs CC BY 4.0 · Code Apache-2.0</span><span>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors · <a href="${REPO}" target="_blank" rel="noopener">Source on GitHub</a></span></div>
</footer>`;
}

// ======================= HOME (landing) =======================
export function landing() {
  const s = store.s;
  const open = s.cases.filter((c) => c.status === 'open').length;
  const live = s.cases.filter((c) => c.status === 'live').length;
  const srcs = new Set(SITES.flatMap((x) => x.sources.map((y) => y.abbr))).size;
  const featured = ['begur-panchalingeshwara', 'bangalore-fort', 'kempegowda-tower-lalbagh', 'kammasandra-hero-stones'].map(getSite).filter(Boolean);
  const sourceNames = ['Archaeological Survey of India', 'Karnataka DAMH', 'Wikidata', 'Wikimedia Commons', 'OpenStreetMap', 'Epigraphia Carnatica', 'Mythic Society', 'NMMA', 'Bhuvan', 'KGIS'];
  return {
    active: 'home', title: kn() ? 'ಮುಖಪುಟ' : 'Home', desc: 'Find heritage sites in Karnataka, see every source side by side, and report a site at risk. Follow its protection case through six steps. Prototype with sample data.',
    html: `<section class="hero">
  <div class="hero-in">
    <div class="hero-top">
      <div class="eyebrow">${esc(t('heroEyebrow'))}</div>
      <h1 class="hero-h">${esc(t('heroH'))}</h1>
    </div>
    <div class="hero-media">${videoPlayer()}${personaPicker(true)}</div>
    <div class="hero-rest">
      <p class="hero-sub">${esc(t('heroSub'))}</p>
      <form class="search hero-search" role="search" data-submit="heroSearch"><label for="hq" class="sr-only">${esc(t('searchSites'))}</label>${icon('search', 20)}<input id="hq" name="q" type="search" placeholder="${esc(t('searchSites'))}"><button class="btn btn-p" type="submit">${esc(t('search'))}</button></form>
      <div class="row gap8 wrap"><a class="btn btn-d" href="#/explore">${icon('map', 18)} ${esc(t('navExplore'))}</a><a class="btn btn-g" href="#/report">${esc(t('navReport'))}</a><a class="link-plain" href="#/track/CASE-KA-BLR-0142">${esc(t('navTrack'))} →</a></div>
    </div>
  </div>
</section>

<section class="stats-band" aria-label="${esc(t('inSample'))}">
  <div class="wrapw"><div class="stats">
    <div class="stat"><b>${SITES.length}</b><span>${esc(t('statSites'))}</span></div>
    <div class="stat"><b>${srcs}</b><span>${esc(t('statSources'))}</span></div>
    <div class="stat"><b>${open}</b><span>${esc(t('statOpen'))}</span></div>
    <div class="stat"><b>${live}</b><span>${esc(t('statLive'))}</span></div>
  </div>
  <p class="sub tiny">${esc(t('inSample'))}</p></div>
</section>

<section class="band" aria-labelledby="how-h">
  <div class="wrapw">
    <h2 id="how-h" class="sec-h">${esc(t('howH'))}</h2>
    <ol class="how">
      <li><span class="how-n">1</span><h3>${esc(t('how1h'))}</h3><p>${esc(t('how1'))}</p><a href="#/explore">${esc(t('navExplore'))} →</a></li>
      <li><span class="how-n">2</span><h3>${esc(t('how2h'))}</h3><p>${esc(t('how2'))}</p><a href="#/report">${esc(t('navReport'))} →</a></li>
      <li><span class="how-n">3</span><h3>${esc(t('how3h'))}</h3><p>${esc(t('how3'))}</p><a href="#/track">${esc(t('navTrack'))} →</a></li>
    </ol>
  </div>
</section>

<section class="band alt" aria-labelledby="gates-h">
  <div class="wrapw">
    <h2 id="gates-h" class="sec-h">${esc(t('gatesH'))}</h2>
    <p class="lead">${esc(t('gatesSub'))}</p>
    <ol class="gate-strip">${GATES.map((g) => `<li><span class="gs-n">${g.n}</span><strong>${esc(kn() ? g.kn : g.en)}</strong><span class="sub tiny">${esc(g.owner)}</span></li>`).join('')}</ol>
    <p class="note">${icon('lock', 16)} ${esc(t('gatesNote'))}</p>
  </div>
</section>

<section class="band" aria-labelledby="feat-h">
  <div class="wrapw">
    <div class="row between wrap"><h2 id="feat-h" class="sec-h">${esc(t('featH'))}</h2><a href="#/explore">${esc(t('seeAll'))} →</a></div>
    <div class="feat">${featured.map((x) => `<a class="feat-card" href="#/site/${x.id}"><div class="photo-ph sm" role="img" aria-label="Photo placeholder"></div><div class="fc-body"><div class="eyebrow">${esc(x.type)}</div><strong>${esc(nm(x))}</strong><div class="chips">${pinGlyph(x.prot)}<span class="sub tiny">${esc(t(x.prot))} · ${x.sources.length} ${esc(t('sources'))}</span></div></div></a>`).join('')}</div>
  </div>
</section>

<section class="band alt" aria-labelledby="src-h">
  <div class="wrapw split-2">
    <div><h2 id="src-h" class="sec-h">${esc(t('srcH'))}</h2><p class="lead">${esc(t('srcSub'))}</p><a href="${REPO}/blob/main/docs/data-sources-and-attribution.md" target="_blank" rel="noopener">${esc(t('srcLink'))} →</a></div>
    <ul class="src-cloud">${sourceNames.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
  </div>
</section>

<section class="band" aria-labelledby="who-h">
  <div class="wrapw">
    <h2 id="who-h" class="sec-h">${esc(t('whoH'))}</h2>
    <div class="who">
      <article class="pane"><div class="who-ic">${icon('user', 24)}</div><h3 class="h3">${esc(t('who1h'))}</h3><p class="sub">${esc(t('who1'))}</p><a href="#/m">${esc(t('navApp'))} →</a></article>
      <article class="pane"><div class="who-ic">${icon('doc', 24)}</div><h3 class="h3">${esc(t('who2h'))}</h3><p class="sub">${esc(t('who2'))}</p><a href="#/signin">${esc(t('navStaff'))} →</a></article>
      <article class="pane"><div class="who-ic">${icon('shield', 24)}</div><h3 class="h3">${esc(t('who3h'))}</h3><p class="sub">${esc(t('who3'))}</p><a href="#/officer/tahsildar?case=CASE-KA-BLR-0149">${esc(t('seeOfficer'))} →</a></article>
      <article class="pane"><div class="who-ic">${icon('layers', 24)}</div><h3 class="h3">${esc(t('who4h'))}</h3><p class="sub">${esc(t('who4'))}</p><a href="#/console/planner">${esc(t('seePlanner'))} →</a></article>
    </div>
  </div>
</section>

<section class="band alt" aria-labelledby="faq-h">
  <div class="wrapw faq-split">
    <div><h2 id="faq-h" class="sec-h">${esc(t('faqH'))}</h2><p class="lead">${kn() ? 'ಮಾದರಿ, ದತ್ತಾಂಶ ಮತ್ತು ಗೌಪ್ಯತೆ ಬಗ್ಗೆ ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು.' : 'Common questions about the prototype, the data and privacy.'}</p><a class="link-plain" href="#/help">${esc(t('moreQs'))} →</a></div>
    ${faqList(FAQ.slice(0, 5))}
  </div>
</section>

<section class="band cta-band">
  <div class="wrapw center"><h2 class="sec-h">${esc(t('ctaH'))}</h2><p class="lead center-x">${esc(t('ctaSub'))}</p>
    <div class="row gap8 wrap center-row"><a class="btn btn-p" href="#/report">${esc(t('navReport'))}</a><a class="btn btn-g" href="#/tour">${esc(t('takeTour'))}</a></div></div>
</section>`,
    mainClass: 'main-landing', mount: (root) => videoMount(root),
    actions: {
      ...videoActions,
      heroSearch(el) { const q = new FormData(el.closest('form')).get('q') || ''; go('#/explore' + (q.trim() ? '?q=' + encodeURIComponent(q.trim()) : '')); },
    },
  };
}

// ======================= ABOUT VIDEO =======================
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export function videoPlayer() {
  const k = kn();
  return `<div class="video-wrap"><video id="about-video" controls preload="none" playsinline poster="media/about-poster.jpg" aria-label="${k ? 'ಭೂವಳಿ ಬಗ್ಗೆ ವೀಡಿಯೊ' : 'About BhuVazhi video'}" aria-describedby="vid-note">
    <source src="media/about-bhuvazhi.mp4" type="video/mp4">
    <track kind="captions" srclang="kn" label="ಕನ್ನಡ (draft)" src="media/about.kn.vtt"${k ? ' default' : ''}>
    <track kind="captions" srclang="en" label="English" src="media/about.en.vtt">
    <a href="media/about-bhuvazhi.mp4">Download the video (MP4)</a>
  </video>
  <button type="button" class="vplay" data-act="seek" data-t="0"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>${k ? `ಪರಿಚಯ ನೋಡಿ · ${mmss(VIDEO.duration)}` : `Watch the tour · ${mmss(VIDEO.duration)}`}</button>
  <p id="vid-note" class="sub tiny">${k ? `${mmss(VIDEO.duration)} · ಧ್ವನಿ ಇಲ್ಲ; ವಿವರಣೆ ಪರದೆಯ ಮೇಲಿದೆ. ಕನ್ನಡ ಉಪಶೀರ್ಷಿಕೆ (ಕರಡು) CC ಬಟನ್‌ನಲ್ಲಿ. <a href="#/about">ಪಠ್ಯ ರೂಪ</a>` : `${mmss(VIDEO.duration)} · No sound: the explanation is on screen. Kannada captions (draft) under CC. <a href="#/about">Transcript</a>`}</p></div>`;
}
export function personaPicker(compact = false) {
  const k = kn();
  const L = (c) => esc((k ? c.kn : c.en).split(compact ? ' · ' : '\u0000')[0]);
  const btn = (c) => `<button type="button" class="pchip" data-act="seek" data-t="${c.t}" data-ch="${c.id}">${compact ? '' : `<span class="mono">${mmss(c.t)}</span> `}${L(c)}</button>`;
  const group = (g) => VIDEO.chapters.filter((c) => c.group === g).map(btn).join('');
  const overview = VIDEO.chapters.filter((c) => !c.group && c.id !== 'outro').map(btn).join('');
  return `<nav class="persona-pick${compact ? ' compact' : ''}" aria-label="${k ? 'ನಿಮ್ಮ ಪಾತ್ರ ಆರಿಸಿ' : 'Pick who you are'}">
    <h3 class="pp-h">${k ? 'ನಾನು ಒಬ್ಬ… (ವೀಡಿಯೊ ಅಲ್ಲಿಗೆ ಹೋಗುತ್ತದೆ)' : 'I am a… (jump to your part)'}</h3>
    <div class="pp-g cit"><span class="pp-l">${k ? 'ನಾಗರಿಕ' : 'Citizen'}</span>${group('citizen')}</div>
    <div class="pp-g ins"><span class="pp-l">${k ? 'ಸಂಸ್ಥೆ' : 'Institution'}</span>${group('institution')}</div>
    ${compact ? '' : `<div class="pp-g"><span class="pp-l">${k ? 'ಅವಲೋಕನ' : 'Overview'}</span>${overview}</div>`}
  </nav>`;
}
export function videoBlock(cls = 'band') {
  const k = kn();
  return `<section class="${cls} video-band" aria-labelledby="vid-h">
  <div class="wrapw">
    <h2 id="vid-h" class="sec-h">${k ? `ಭೂವಳಿ, ${mmss(VIDEO.duration)} ನಿಮಿಷಗಳಲ್ಲಿ` : `BhuVazhi in ${mmss(VIDEO.duration)}`}</h2>
    <p class="lead">${k ? 'ಇದು ಏನು, ಮತ್ತು ಪ್ರತಿಯೊಬ್ಬರೂ ಹೇಗೆ ಬಳಸುತ್ತಾರೆ. ನಿಮ್ಮ ಪಾತ್ರ ಆರಿಸಿ, ವೀಡಿಯೊ ಅಲ್ಲಿಗೆ ಹೋಗುತ್ತದೆ.' : 'What it is, and how each person uses it. Pick who you are and the video jumps to your part.'}</p>
    <div class="video-grid">${videoPlayer()}${personaPicker()}</div>
    <details class="transcript"><summary>${k ? 'ಪಠ್ಯ ರೂಪ ಓದಿ' : 'Read the transcript'}</summary>
      <ol>${VIDEO.cues.map((c) => `<li><button type="button" class="link-btn mono" data-act="seek" data-t="${c.t}">${mmss(c.t)}</button> <strong>${esc(k ? c.knRole : c.role)}.</strong> ${esc(k ? c.kn : c.en)}</li>`).join('')}</ol></details>
  </div>
</section>`;
}
// Highlights the chapter that is playing.
export function videoMount(root) {
  const v = root.querySelector('#about-video'); if (!v) return null;
  const chips = [...root.querySelectorAll('.pchip')];
  const on = () => { const t = v.currentTime; let cur = null; for (const c of VIDEO.chapters) if (t >= c.t - 0.05) cur = c.id; chips.forEach((b) => { const a = b.dataset.ch === cur && !v.paused; b.classList.toggle('on', a); if (a) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); };
  const wrap = v.closest('.video-wrap'); const st = () => wrap.classList.toggle('playing', !v.paused || v.currentTime > 0);
  v.addEventListener('timeupdate', on); v.addEventListener('pause', on); v.addEventListener('play', st); v.addEventListener('pause', st);
  return () => { v.removeEventListener('timeupdate', on); v.removeEventListener('pause', on); v.removeEventListener('play', st); v.removeEventListener('pause', st); };
}
export const videoActions = {
  seek(el) { const v = document.getElementById('about-video'); if (!v) return; v.preload = 'auto'; const t = +el.dataset.t + 0.05; const go = () => { v.currentTime = t; v.play().catch(() => {}); }; if (v.readyState >= 1) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); v.load(); } if (v.getBoundingClientRect().top < 0 || v.getBoundingClientRect().bottom > innerHeight) v.scrollIntoView({ block: 'center', behavior: 'smooth' }); },
};

export const faqList = (items) => `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;

// ======================= INFO PAGES =======================
export function infoPage(name) {
  const p = PAGES[name];
  const sent = infoState.sent;
  return {
    active: name, title: p.title, desc: p.lead.replace(/<[^>]+>/g, ''), mount: (root) => videoMount(root),
    html: `<div class="page narrow prose">
  <nav class="crumb" aria-label="Breadcrumb"><a href="#/">${esc(t('home'))}</a> › <span aria-current="page">${esc(p.title)}</span></nav>
  <h1 class="h1">${esc(p.title)}</h1><div class="kn-sub" lang="kn">${esc(p.kn)}</div>
  <p class="lead">${p.lead}</p>
  ${name === 'about' ? videoBlock('about-video') : ''}
  ${p.faq ? faqList(FAQ) : ''}
  ${p.sections.map(([h, paras]) => `<section><h2 class="h2">${esc(h)}</h2>${paras.length > 1 ? `<ul>${paras.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${paras[0]}</p>`}</section>`).join('')}
  ${p.form ? (sent ? `<div class="pane soft" role="status"><strong>Thank you.</strong><p class="sub">In the built app your message would go to the team. In this prototype nothing was sent.</p><button type="button" class="link-btn" data-act="again">Send another</button></div>` :
  `<form class="pane" data-submit="sendMsg" novalidate><h2 class="h2">Send a message</h2>
    <label class="fld">Your name (optional)<input name="name" autocomplete="name"></label>
    <label class="fld">Email or phone, so we can reply <span class="req" aria-hidden="true">*</span><input name="contact" required autocomplete="email" aria-describedby="c-err"></label>
    <p id="c-err" class="err" hidden>Please add an email or phone number.</p>
    <label class="fld">Topic<select name="topic"><option>Feedback</option><option>Accessibility problem</option><option>Privacy or data request</option><option>Something else</option></select></label>
    <label class="fld">Message <span class="req" aria-hidden="true">*</span><textarea name="msg" rows="5" required aria-describedby="m-err"></textarea></label>
    <p id="m-err" class="err" hidden>Please write a message.</p>
    <p class="sub tiny">Prototype: nothing is sent. Do not enter real personal details.</p>
    <button class="btn btn-p" type="submit">Send</button></form>`) : ''}
  <p class="sub tiny">Last updated 13 Dec 2026 · Draft for review</p>
</div>`,
    actions: {
      ...videoActions,
      again() { infoState.sent = false; return 'render'; },
      sendMsg(el) {
        const f = el.closest('form'); const c = f.contact.value.trim(), m = f.msg.value.trim();
        f.querySelector('#c-err').hidden = !!c; f.querySelector('#m-err').hidden = !!m;
        f.contact.setAttribute('aria-invalid', !c); f.msg.setAttribute('aria-invalid', !m);
        if (!c) { f.contact.focus(); return; } if (!m) { f.msg.focus(); return; }
        infoState.sent = true; return 'render';
      },
    },
  };
}
const infoState = { sent: false };
