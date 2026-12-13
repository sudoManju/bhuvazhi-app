import { store, t, esc, logo, icon, go, toast } from './core.js';
import * as P from './views/public.js';
import * as C from './views/console.js';
import * as M from './views/mobile.js';
import * as O from './views/officer.js';
import * as L from './views/landing.js';

const root = document.getElementById('app');
let current = null; // { view, cleanup }

// Route table: [regex, builder(params, query)]
const routes = [
  [/^\/?$/, () => L.landing()],
  [/^\/explore$/, (m, q) => P.home(q)],
  [/^\/(about|privacy|terms|accessibility|contact|help)$/, (m) => L.infoPage(m[1])],
  [/^\/site\/([\w-]+)$/, (m) => P.site(m[1])],
  [/^\/report$/, () => P.report()],
  [/^\/track(?:\/([\w-]+))?$/, (m) => P.track(m[1])],
  [/^\/signin$/, () => P.signin()],
  [/^\/tour$/, () => P.tour()],
  [/^\/console$/, () => C.guard(() => C.board())],
  [/^\/console\/case\/([\w-]+)$/, (m, q) => C.guard(() => C.gate(m[1], q))],
  [/^\/console\/case\/([\w-]+)\/dossier$/, (m) => C.guard(() => C.dossier(m[1]))],
  [/^\/console\/checks$/, () => C.guard(() => C.checks())],
  [/^\/console\/merge$/, () => C.guard(() => C.merge())],
  [/^\/console\/planner$/, () => C.guard(() => C.planner())],
  [/^\/officer\/(\w+)$/, (m, q) => O.officer(m[1], q)],
  [/^\/m$/, () => M.entry()],
  [/^\/m\/(\w+)(?:\/([\w-]+))?$/, (m, q) => M.screen(m[1], m[2], q)],
];

function parse() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  return { path, q: Object.fromEntries(new URLSearchParams(qs || '')) };
}

function publicHeader(active) {
  const s = store.s;
  const link = (h, k, key) => `<a href="#${h}" class="${active === key ? 'on' : ''}">${esc(t(k))}</a>`;
  return `<header class="topbar">
  <a href="#/" class="brand" aria-label="BhuVazhi home">${logo()}</a>
  <button class="icon-btn menu-btn" type="button" data-act="toggleMenu" aria-label="${esc(t('menu'))}" aria-expanded="false">${icon('menu')}</button>
  <nav class="topnav" aria-label="Main">
    ${link('/explore', 'navExplore', 'explore')}${link('/report', 'navReport', 'report')}${link('/track', 'navTrack', 'track')}${link('/m', 'navApp', 'app')}${link('/about', 'navAbout', 'about')}
    <span class="nav-extra">${link('/help', 'help', 'help')}${s.signedIn ? link('/console', 'navConsole', 'console') : link('/signin', 'navStaff', 'signin')}</span>
  </nav>
  <div class="nav-scrim" data-act="toggleMenu" aria-hidden="true"></div>
  <div class="top-right">
    <button type="button" class="btn btn-g btn-sm lang-btn" data-act="lang" lang="${s.lang === 'en' ? 'kn' : 'en'}">${esc(t('langBtn'))}</button>
    ${s.signedIn ? `<a class="btn btn-d btn-sm" href="#/console">${esc(t('navConsole'))}</a>` : `<a class="btn btn-d btn-sm" href="#/signin">${esc(t('navStaff'))}</a>`}
  </div>
</header>`;
}

export function render(nav = false) {
  const { path, q } = parse();
  let view = null;
  for (const [re, fn] of routes) { const m = path.match(re); if (m) { view = fn(m, q); break; } }
  if (!view) view = P.notFound();
  if (view.redirect) { go(view.redirect); return; }
  if (current && current.cleanup) try { current.cleanup(); } catch {}
  document.documentElement.lang = store.s.lang;
  document.title = (view.title ? view.title + ' · ' : '') + 'BhuVazhi prototype';
  document.body.className = 'shell-' + (view.shell || 'public');
  let html = view.html;
  if ((view.shell || 'public') === 'public') html = publicHeader(view.active) + `<main id="main" class="pub-main ${view.mainClass || ''}">${view.html}</main>`;
  if ((view.shell || 'public') === 'public') html = `<a class="skip-link" href="#main" data-act="skip">${esc(t('skip'))}</a>` + html.replace('<main id="main"', '<main id="main" tabindex="-1"') + (view.noFooter ? '' : L.footer());
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', view.desc || DEFAULT_DESC);
  root.innerHTML = html;
  document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  current = { view, cleanup: view.mount ? view.mount(root) : null };
  if (!view.keepScroll) window.scrollTo(0, 0);
  // Move focus to the new page for keyboard and screen-reader users (not on first load).
  if (nav && !view.keepFocus) { const f = root.querySelector('main, .phone-screen, [role="main"]'); if (f) { if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } }
}
const DEFAULT_DESC = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';

// Re-render the current route, keeping the scroll position.
export function rerender() {
  const y = window.scrollY;
  const inner = document.querySelector('.phone-screen');
  const iy = inner ? inner.scrollTop : 0;
  render();
  window.scrollTo(0, y);
  const inner2 = document.querySelector('.phone-screen');
  if (inner2) inner2.scrollTop = iy;
}
window.__bv = { rerender, render };

const globalActions = {
  lang() { store.s.lang = store.s.lang === 'en' ? 'kn' : 'en'; store.save(); rerender(); },
  toggleMenu() {
    const open = document.body.classList.toggle('menu-open');
    const b = document.querySelector('.menu-btn'); if (b) b.setAttribute('aria-expanded', open);
    if (open) document.querySelector('.topnav a')?.focus(); else b?.focus();
  },
  reset() { store.reset(); toast('Demo data reset.'); go('#/tour'); },
  skip() { const m = document.getElementById('main'); if (m) m.focus(); },
  back() { history.length > 1 ? history.back() : go('#/'); },
};

function dispatch(kind, ev) {
  const el = ev.target.closest(`[data-${kind}]`);
  if (!el) return;
  const name = el.dataset[kind];
  const acts = (current && current.view.actions) || {};
  const fn = acts[name] || (kind === 'act' ? globalActions[name] : null);
  if (!fn) return;
  if (kind === 'act' && (el.tagName === 'A' || el.type === 'submit')) ev.preventDefault();
  const r = fn.call(acts[name] ? acts : globalActions, el, ev);
  if (r === 'render') rerender();
}
root.addEventListener('click', (e) => dispatch('act', e));
root.addEventListener('change', (e) => dispatch('change', e));
root.addEventListener('input', (e) => dispatch('input', e));
root.addEventListener('submit', (e) => { e.preventDefault(); dispatch('submit', e); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { globalActions.toggleMenu(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act][role="button"]')) { e.preventDefault(); e.target.click(); }
});

window.addEventListener('hashchange', () => { document.body.classList.remove('menu-open'); render(true); });

// Offline support: cache the app shell so it opens without a network.
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

// One-time notice: this prototype keeps data only in this browser.
if (!localStorage.getItem('bhuvazhi-storage-notice')) {
  const n = document.createElement('div');
  n.className = 'store-notice'; n.setAttribute('role', 'region'); n.setAttribute('aria-label', 'Storage notice');
  n.innerHTML = '<p>This prototype saves your demo changes in this browser only. No cookies, no tracking, nothing is sent to a server. <a href="#/privacy">Privacy</a></p><button type="button" class="btn btn-d btn-sm">OK</button>';
  n.querySelector('button').onclick = () => { localStorage.setItem('bhuvazhi-storage-notice', '1'); n.remove(); };
  document.body.appendChild(n);
}
render();
