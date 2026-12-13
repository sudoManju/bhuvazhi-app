import { store, t, esc, logo, icon, go, toast } from './core.js';
import * as P from './views/public.js';
import * as C from './views/console.js';
import * as M from './views/mobile.js';
import * as O from './views/officer.js';

const root = document.getElementById('app');
let current = null; // { view, cleanup }

// Route table: [regex, builder(params, query)]
const routes = [
  [/^\/?$/, () => P.home()],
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
    ${link('/', 'navExplore', 'home')}${link('/report', 'navReport', 'report')}${link('/track', 'navTrack', 'track')}${link('/m', 'navApp', 'app')}
  </nav>
  <div class="top-right">
    <button type="button" class="btn btn-g btn-sm lang-btn" data-act="lang" lang="${s.lang === 'en' ? 'kn' : 'en'}">${esc(t('langBtn'))}</button>
    ${s.signedIn ? `<a class="btn btn-d btn-sm" href="#/console">${esc(t('navConsole'))}</a>` : `<a class="btn btn-d btn-sm" href="#/signin">${esc(t('navStaff'))}</a>`}
  </div>
</header>`;
}

export function render() {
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
  root.innerHTML = html;
  document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  current = { view, cleanup: view.mount ? view.mount(root) : null };
  if (!view.keepScroll) window.scrollTo(0, 0);
}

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
  toggleMenu(el) { const open = document.body.classList.toggle('menu-open'); el.setAttribute('aria-expanded', open); },
  reset() { store.reset(); toast('Demo data reset.'); go('#/tour'); },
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
  const r = fn(el, ev);
  if (r === 'render') rerender();
}
root.addEventListener('click', (e) => dispatch('act', e));
root.addEventListener('change', (e) => dispatch('change', e));
root.addEventListener('input', (e) => dispatch('input', e));
root.addEventListener('submit', (e) => { e.preventDefault(); dispatch('submit', e); });
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act][role="button"]')) { e.preventDefault(); e.target.click(); }
});

window.addEventListener('hashchange', () => { document.body.classList.remove('menu-open'); render(); });
render();
