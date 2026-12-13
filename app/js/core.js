import { STR } from './i18n.js';
import { SEED_CASES, SITES, GATES, VERIFY_QUEUE } from './data.js';

// ---------- store (localStorage) ----------
const KEY = 'bhuvazhi-prototype-v1';
const fresh = () => ({
  lang: 'en', signedIn: false, onboarded: false, followed: ['CASE-KA-BLR-0142'],
  cases: JSON.parse(JSON.stringify(SEED_CASES)), nextNo: 158,
  queue: [
    { id: 'q1', kind: 'Check', title: 'Hero stone, Hulimavu', meta: 'Today 10:42 · Neglected · 2 photos · 5.1 MB', status: 'saved' },
    { id: 'q2', kind: 'Condition', title: 'Kalyani, Bommanahalli', meta: 'Today 09:15 · Encroachment threat · 2 photos', status: 'saved', urgent: true },
    { id: 'q3', kind: 'Lead', title: 'Unlisted carved stone', meta: 'Yesterday 17:30 · 1 photo · note', status: 'saved' },
  ],
  verify: JSON.parse(JSON.stringify(VERIFY_QUEUE)), mergeIdx: 0, mergeDone: 0,
  prefs: { whatsapp: true, showName: false, mobileData: false },
});
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = fresh(); }
(S.extraSites || []).forEach((x) => { if (!SITES.find((y) => y.id === x.id)) SITES.push(x); });
export const store = {
  get s() { return S; },
  save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} },
  reset() { S = fresh(); this.save(); location.hash = '#/tour'; location.reload(); },
};

export const getCase = (id) => S.cases.find((c) => c.id.toUpperCase() === String(id || '').toUpperCase());
export const getSite = (id) => SITES.find((x) => x.id === id);

// ---------- i18n ----------
export const lang = () => S.lang;
export const t = (k) => (STR[S.lang] && STR[S.lang][k]) || STR.en[k] || k;
export const nm = (o) => (S.lang === 'kn' && o.kn ? o.kn : o.en || o.title);
export const gateName = (n) => t('g' + n);

// ---------- helpers ----------
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const go = (hash) => { if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = hash; };
export const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const todayFull = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const nowTime = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

let toastTimer;
export function toast(msg, undo) {
  const el = document.getElementById('toast');
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button type="button" class="toast-undo">Undo</button>' : ''}`;
  el.hidden = false;
  if (undo) el.querySelector('.toast-undo').onclick = () => { undo(); el.hidden = true; };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, undo ? 9000 : 4500);
}

// Case progress: a ring of six segments, one per gate. A segment fills when its gate is passed.
function arc(cx, cy, r, a0, a1) {
  const p = (a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}
export function progressRing(filled, size = 40, label = true) {
  filled = Math.max(0, Math.min(6, filled));
  const gap = 0.12, seg = (2 * Math.PI) / 6;
  let paths = '';
  for (let i = 0; i < 6; i++) {
    const on = i < filled, cur = i === filled;
    const col = on ? '#A3431C' : cur ? '#E7B79E' : '#E2DDD2';
    paths += `<path d="${arc(60, 60, 46, i * seg + gap, (i + 1) * seg - gap)}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="butt"/>`;
  }
  const mid = size < 44 ? (filled === 6 ? '<circle cx="60" cy="60" r="16" fill="#A3431C"/>' : '') : filled === 6
    ? '<path d="M44 61l11 11 22-24" fill="none" stroke="#A3431C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
    : `<text x="60" y="70" text-anchor="middle" font-family="Space Grotesk, Inter, sans-serif" font-weight="700" font-size="30" fill="#16232A">${filled}/6</text>`;
  const aria = filled === 6 ? 'All six gates passed, site is live' : `${filled} of 6 gates passed`;
  return `<svg class="progress-ring" width="${size}" height="${size}" viewBox="0 0 120 120" ${label ? `role="img" aria-label="${aria}"` : 'aria-hidden="true"'}>${paths}${mid}</svg>`;
}
// progress(done 0-5, live) kept as the call shape used by the views: live means all six.
export function progress(done = 0, live = false, size = 40, label = true) {
  return progressRing(live && done >= 5 ? 6 : Math.min(5, done), size, label);
}
export const caseDone = (c) => (c.status === 'live' ? 5 : Math.min(5, (c.gate || 1) - 1));
export const caseProgress = (c, size = 40) => progress(caseDone(c), c.status === 'live', size);

export const mark = (size = 28) => `<svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 3C18.7 3 8 13.6 8 26.8 8 44.6 32 61 32 61s24-16.4 24-34.2C56 13.6 45.3 3 32 3z" fill="#A3431C"/><path d="M23.5 50.5C20 43 40 40.5 33 31.5 28.6 26 30.2 20 33.2 15.5h3.2C34.5 20.3 34.4 25.6 38.2 30.5 46.5 41.4 29.5 44.5 34.5 50.5z" fill="#F6F4EF"/><circle cx="34.8" cy="12.6" r="3.4" fill="#16232A"/></svg>`;
export const logo = (dark = false) => `<span class="logo${dark ? ' logo-dark' : ''}">${mark(30)}<span class="logo-word">BhuVazhi</span><span class="logo-kn" lang="kn">ಭೂವಳಿ</span></span>`;

export const pinGlyph = (prot, extra = '') => `<span class="pin-glyph pin-${prot} ${extra}" aria-hidden="true"></span>`;

export const icon = (name, size = 20) => {
  const p = {
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    cases: '<path d="M4 7h16v12H4zM9 7V5h6v2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17" r=".8" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".8" fill="currentColor"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12l5 5 9-10"/>', play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', pause: '<path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>',
    wifiOff: '<path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5-2.7M2 9a15 15 0 0 1 4.5-2.8M14 10.3A10 10 0 0 1 19 13M17.5 6.2A15 15 0 0 1 22 9"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 20h16"/>', layers: '<path d="M12 3 2 8l10 5 10-5zM2 13l10 5 10-5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>', doc: '<path d="M6 3h9l4 4v14H6zM14 3v5h5"/>',
    pin: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    download: '<path d="M12 4v12m-5-5 5 5 5-5M4 20h16"/>', phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    alert: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18h.01"/>',
  }[name] || '';
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
};

export const tierChip = (tier) => `<span class="chip tier-${tier}">${esc(t('t' + tier))}</span>`;
export const protChip = (site) => `<span class="chip prot-${site.prot}">${pinGlyph(site.prot)}${esc(t(site.prot))}${site.protectedSince ? ' · ' + esc(site.protectedSince) : ''}</span>`;

// ---------- geo ----------
export function haversine(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b[1] - a[1]) * r, dLon = (b[0] - a[0]) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
export function circlePoly(center, radiusM, steps = 64) {
  const coords = [];
  const [lng, lat] = center;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * 2 * Math.PI;
    const dx = (radiusM * Math.cos(a)) / (111320 * Math.cos((lat * Math.PI) / 180));
    const dy = (radiusM * Math.sin(a)) / 110540;
    coords.push([lng + dx, lat + dy]);
  }
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [coords] } };
}
// distance from point p to polyline line (metres, approx planar near Bengaluru)
export function pointLineDist(p, line) {
  const k = [111320 * Math.cos((p[1] * Math.PI) / 180), 110540];
  const P = [p[0] * k[0], p[1] * k[1]];
  let best = Infinity;
  for (let i = 0; i < line.length - 1; i++) {
    const A = [line[i][0] * k[0], line[i][1] * k[1]], B = [line[i + 1][0] * k[0], line[i + 1][1] * k[1]];
    const ab = [B[0] - A[0], B[1] - A[1]], ap = [P[0] - A[0], P[1] - A[1]];
    const tt = Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1]) / (ab[0] ** 2 + ab[1] ** 2 || 1)));
    const q = [A[0] + ab[0] * tt, A[1] + ab[1] * tt];
    best = Math.min(best, Math.hypot(P[0] - q[0], P[1] - q[1]));
  }
  return best;
}

// ---------- maps ----------
export const OSM_STYLE = {
  version: 8,
  sources: {
    osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors' },
  },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#EFEBE3' } },
    { id: 'osm', type: 'raster', source: 'osm', paint: { 'raster-saturation': -0.55, 'raster-contrast': -0.05, 'raster-brightness-min': 0.08 } },
  ],
};

export function makeMap(container, opts = {}) {
  if (!window.maplibregl) {
    container.innerHTML = '<div class="map-fallback">The map could not load. The rest of the prototype still works.</div>';
    return null;
  }
  try {
    const map = new maplibregl.Map({
      container, style: OSM_STYLE, center: opts.center || [77.61, 12.92], zoom: opts.zoom ?? 11.2,
      attributionControl: { compact: true }, cooperativeGestures: !!opts.cooperative, maxZoom: 18,
    });
    const rm = map.remove.bind(map);
    map.remove = () => { map._bvGone = true; rm(); };
    if (opts.nav !== false) map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    return map;
  } catch (e) {
    container.innerHTML = '<div class="map-fallback">This browser could not start the map (WebGL is off). The rest of the prototype still works.</div>';
    return null;
  }
}

export function onLoad(map, fn) {
  if (!map || map._bvGone) return;
  const run = () => { if (!map._bvGone) try { fn(); } catch (e) { console.warn(e); } };
  if (map.isStyleLoaded()) run(); else map.once('load', run);
}

// Adds masked 1 km areas for masked sites, and returns markers for the rest.
export function addSitePins(map, sites, onPick) {
  if (!map) return [];
  const markers = [];
  const masked = sites.filter((x) => x.masked);
  onLoad(map, () => {
    const fc = { type: 'FeatureCollection', features: masked.map((x) => ({ ...circlePoly(x.ll, 1000), properties: { id: x.id } })) };
    if (map.getSource('masked')) map.getSource('masked').setData(fc);
    else {
      map.addSource('masked', { type: 'geojson', data: fc });
      map.addLayer({ id: 'masked-fill', type: 'fill', source: 'masked', paint: { 'fill-color': '#A3431C', 'fill-opacity': 0.12 } });
      map.addLayer({ id: 'masked-line', type: 'line', source: 'masked', paint: { 'line-color': '#A3431C', 'line-width': 1.5, 'line-dasharray': [2, 2] } });
      map.on('click', 'masked-fill', (e) => onPick && onPick(e.features[0].properties.id));
      map.on('mouseenter', 'masked-fill', () => (map.getCanvas().style.cursor = 'pointer'));
      map.on('mouseleave', 'masked-fill', () => (map.getCanvas().style.cursor = ''));
    }
  });
  sites.filter((x) => !x.masked).forEach((x) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `map-pin pin-${x.prot} tier${x.tier}${x.approx ? ' approx' : ''}`;
    el.setAttribute('aria-label', nm(x));
    el.dataset.id = x.id;
    el.innerHTML = `<span class="pin-glyph pin-${x.prot}"></span>`;
    el.addEventListener('click', (e) => { e.stopPropagation(); onPick && onPick(x.id); });
    markers.push(new maplibregl.Marker({ element: el }).setLngLat(x.ll).addTo(map));
  });
  return markers;
}

export function maskOverlay(map, center, radius = 1000, id = 'area') {
  onLoad(map, () => {
    map.addSource(id, { type: 'geojson', data: circlePoly(center, radius) });
    map.addLayer({ id: id + '-f', type: 'fill', source: id, paint: { 'fill-color': '#A3431C', 'fill-opacity': 0.14 } });
    map.addLayer({ id: id + '-l', type: 'line', source: id, paint: { 'line-color': '#A3431C', 'line-width': 1.5, 'line-dasharray': [2, 2] } });
  });
}

export const visibleSites = () => SITES;
export { SITES, GATES };
