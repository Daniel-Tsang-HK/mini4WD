import { LANGUAGES, DEFAULT_LOCALE, languageByCode, mapLanguageTag, detectBrowserLanguage } from './i18n.js';
import { TRACK_TEXT } from './track-i18n.js';

const M = window.MiniTrack3D;
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const PRESETS = [
  { id: 'sprint', lane: 3, ops: 'ssssllssssll' },
  { id: 'wave', lane: 3, ops: 'swcsbbhwhcbb' },
  { id: 'slalom', lane: 3, ops: 'scbbwhbb' },
  { id: 'grand', lane: 5, ops: 'ssssssbbssssssbb' },
  { id: 'marathon', lane: 5, ops: 'swwcscllhwhchsll' },
  { id: 'bridge', lane: 5, ops: 'shscshbbswscswbb' }
];

const PIECE_ICONS = {
  straight: `<svg viewBox="0 0 80 56" aria-hidden="true"><path d="M5 35 51 11 75 22 29 47Z" fill="#ff9b32"/><path d="M29 47 75 22 75 29 29 53Z" fill="#8e3612"/><path d="M5 35 29 47 29 53 5 42Z" fill="#b14a18"/><path d="M22 35 57 18M31 41 66 25" fill="none" stroke="#fff1d0" stroke-width="1.8" stroke-linecap="round" opacity=".88"/></svg>`,
  curve: `<svg viewBox="0 0 80 56" aria-hidden="true"><path d="M12 43C12 22 28 12 55 12" fill="none" stroke="#8e4d12" stroke-width="21" stroke-linecap="round"/><path d="M12 40C12 21 28 12 55 12" fill="none" stroke="#ffbe3d" stroke-width="15" stroke-linecap="round"/><path d="M12 39C13 24 29 16 55 15" fill="none" stroke="#fff1d0" stroke-width="1.7" stroke-linecap="round" opacity=".85"/><path d="M15 42C17 29 31 21 55 20" fill="none" stroke="#fff1d0" stroke-width="1.7" stroke-linecap="round" opacity=".85"/></svg>`,
  banked: `<svg viewBox="0 0 80 56" aria-hidden="true"><path d="M11 44C11 23 28 11 56 11" fill="none" stroke="#6e1c10" stroke-width="24" stroke-linecap="round"/><path d="M13 40C14 23 29 13 55 12" fill="none" stroke="#ff7047" stroke-width="17" stroke-linecap="round"/><path d="M8 39C10 18 27 6 56 6" fill="none" stroke="#ffe4b1" stroke-width="4" stroke-linecap="round"/><path d="M20 37C23 26 34 20 50 19" fill="none" stroke="#ffedcf" stroke-width="1.6" stroke-linecap="round" opacity=".9"/></svg>`,
  lanechange: `<svg viewBox="0 0 80 56" aria-hidden="true"><path d="M5 35 51 11 75 22 29 47Z" fill="#b486ff"/><path d="M29 47 75 22 75 29 29 53Z" fill="#4b2b84"/><path d="M5 35 29 47 29 53 5 42Z" fill="#6440a5"/><path d="M18 35 34 27M25 40 43 31M41 38 58 30M47 29 64 21" fill="none" stroke="#fff4dc" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="m29 26 5 2-4 3M47 20l5 2-4 3" fill="none" stroke="#fff4dc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  hump: `<svg viewBox="0 0 80 56" aria-hidden="true"><path d="M5 42C18 42 25 11 40 11S62 42 75 42" fill="none" stroke="#0e5b54" stroke-width="19" stroke-linecap="round"/><path d="M6 39C19 39 26 11 40 11S61 39 74 39" fill="none" stroke="#35b8a6" stroke-width="14" stroke-linecap="round"/><path d="M12 37C22 29 29 15 40 15S58 29 68 37" fill="none" stroke="#fff0d5" stroke-width="1.6" stroke-linecap="round" opacity=".9"/></svg>`,
  wave: `<svg viewBox="0 0 80 56" aria-hidden="true"><path d="M6 35C15 12 27 12 40 30S63 46 75 25" fill="none" stroke="#164570" stroke-width="19" stroke-linecap="round"/><path d="M6 32C15 10 27 11 40 28S63 43 75 22" fill="none" stroke="#529ef2" stroke-width="14" stroke-linecap="round"/><path d="M11 28C19 15 28 17 40 31S61 39 69 27" fill="none" stroke="#fff1d7" stroke-width="1.6" stroke-linecap="round" opacity=".9"/></svg>`
};

const offlineStyle = `
*{box-sizing:border-box}html,body{margin:0;min-height:100%}
body{font-family:"Trebuchet MS","Segoe UI","Noto Sans TC","Microsoft JhengHei","PingFang TC","Noto Sans JP",system-ui,sans-serif;color:#fff3d7;background:radial-gradient(ellipse at 50% 22%,#613a24 0,#29160d 48%,#130a06 100%);overflow:hidden}
.viewer-shell{height:100vh;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;position:relative}
.viewer-head{padding:24px 28px 8px;display:grid;gap:4px;pointer-events:none}
.viewer-kicker{font:700 .62rem/1.4 Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#ffb44d}
.viewer-head h1{margin:0;font-family:Impact,"Arial Narrow","Noto Sans TC","Microsoft JhengHei","PingFang TC","Noto Sans JP",sans-serif;font-size:clamp(2.1rem,5.2vw,4.7rem);line-height:.88;letter-spacing:.02em;text-transform:uppercase;color:#fff3d7;text-shadow:3px 3px 0 #8d2e16}
.viewer-sub{margin:5px 0 0;font-size:.78rem;font-weight:700;color:#d9b79a}
.viewer-stage{position:relative;min-height:0;margin:0 16px;border-radius:24px;overflow:hidden;border:1px solid rgba(255,236,200,.15);box-shadow:0 20px 60px rgba(0,0,0,.3);background:radial-gradient(ellipse at 50% 28%,#5b3621 0,#2b170d 55%,#160c08 100%)}
.viewer-stage:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.36;background-image:radial-gradient(rgba(255,240,210,.3) .7px,transparent .8px);background-size:13px 13px;-webkit-mask-image:linear-gradient(#000,transparent 55%);mask-image:linear-gradient(#000,transparent 55%)}
.viewer-stage canvas{position:relative;z-index:1;display:block;width:100%;height:100%;min-height:0;cursor:grab;touch-action:none;outline:none}
.viewer-stage canvas:active{cursor:grabbing}.viewer-stage canvas:focus-visible{outline:3px solid #ffd95a;outline-offset:-5px}
.viewer-controls{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:8px;padding:13px 16px 5px}
.viewer-controls button{min-height:42px;padding:0 15px;border:1.5px solid rgba(255,240,210,.4);border-radius:999px;background:rgba(255,240,210,.08);color:#fff3d7;font-weight:700;font-size:.72rem;line-height:1;font-family:inherit;cursor:pointer;transition:background .15s ease,color .15s ease}
.viewer-controls button:hover{background:#ffd95a;color:#2b1b12;border-color:#ffd95a}
.viewer-controls button[aria-pressed="true"]{background:#ffd95a;color:#2b1b12;border-color:#ffd95a}
.viewer-hint{text-align:center;margin:0;padding:2px 16px 5px;color:#c5a68b;font-size:.66rem;font-weight:600}
.viewer-footer{text-align:center;margin:0;padding:0 16px 14px;color:rgba(255,243,215,.48);font:600 .58rem/1.5 Consolas,monospace}
@media(min-width:900px){.viewer-head{position:absolute;left:34px;top:26px;z-index:4;padding:0}.viewer-shell{grid-template-rows:minmax(0,1fr) auto auto}.viewer-stage{margin:14px 20px 0}.viewer-controls{padding-top:12px}}
@media(max-width:520px){.viewer-head{padding:16px 16px 4px}.viewer-head h1{font-size:2.35rem}.viewer-sub{font-size:.68rem}.viewer-stage{margin:0 10px;border-radius:18px}.viewer-controls{gap:5px;padding-top:10px}.viewer-controls button{min-height:38px;padding:0 11px;font-size:.62rem}.viewer-hint{font-size:.58rem;padding-top:3px}.viewer-footer{padding-bottom:9px;font-size:.52rem}}
@media(prefers-reduced-motion:reduce){.viewer-controls button{transition:none}}
`;

/* This function is serialized into every exported HTML file. Keep it dependency-free. */
function offlineViewerMain(config) {
  var M = window.MiniTrack3D;
  var canvas = document.getElementById('track-canvas');
  var scene = M.createScene(canvas, { yaw: -0.62, pitch: 0.56 });
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  document.documentElement.lang = config.lang;
  document.title = config.title + ' — Mini 4WD Lab';
  document.getElementById('viewer-title').textContent = config.title;
  document.getElementById('viewer-subtitle').textContent = config.subtitle;
  document.getElementById('viewer-kicker').textContent = config.kicker;
  document.getElementById('viewer-hint').textContent = config.hint;
  document.getElementById('viewer-footer').textContent = config.footer;
  document.getElementById('viewer-reset').textContent = config.reset;
  var autoBtn = document.getElementById('viewer-auto');
  autoBtn.textContent = config.auto;
  var pieces = config.pieces.map(function (p, i) { return { id: 'v' + i, type: p.type, x: p.x, y: p.y, rot: p.rot }; });
  scene.setPieces(pieces, config.laneCount);
  scene.resize();
  scene.fitView();
  scene.requestRender();
  window.__offlineTrack = { scene: scene, config: config };
  var drag = null;
  canvas.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
    drag.moved = true;
    scene.camera.yaw += dx * 0.008;
    scene.camera.pitch = clamp(scene.camera.pitch + dy * 0.006, 0.16, 1.3);
    scene.requestRender();
  });
  var endDrag = function (e) { if (drag && e.pointerId === drag.id) { drag = null; try { canvas.releasePointerCapture(e.pointerId); } catch (err) {} } };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); scene.camera.zoom = clamp(scene.camera.zoom * Math.exp(-e.deltaY * 0.001), 0.55, 2.9); scene.requestRender(); }, { passive: false });
  canvas.addEventListener('keydown', function (e) {
    var used = true;
    if (e.key === 'ArrowLeft') scene.camera.yaw -= 0.13;
    else if (e.key === 'ArrowRight') scene.camera.yaw += 0.13;
    else if (e.key === 'ArrowUp') scene.camera.pitch = clamp(scene.camera.pitch + 0.08, 0.16, 1.3);
    else if (e.key === 'ArrowDown') scene.camera.pitch = clamp(scene.camera.pitch - 0.08, 0.16, 1.3);
    else if (e.key === '+' || e.key === '=') scene.camera.zoom = clamp(scene.camera.zoom * 1.16, 0.55, 2.9);
    else if (e.key === '-') scene.camera.zoom = clamp(scene.camera.zoom / 1.16, 0.55, 2.9);
    else if (e.key === 'Home' || e.key === '0') { scene.camera.yaw = -0.62; scene.camera.pitch = 0.56; scene.camera.zoom = 1; scene.fitView(); }
    else used = false;
    if (used) { e.preventDefault(); scene.requestRender(); }
  });
  var resetBtn = document.getElementById('viewer-reset');
  resetBtn.addEventListener('click', function () { scene.camera.yaw = -0.62; scene.camera.pitch = 0.56; scene.camera.zoom = 1; scene.fitView(); scene.requestRender(); });
  var zoomIn = document.getElementById('viewer-zoom-in');
  var zoomOut = document.getElementById('viewer-zoom-out');
  zoomIn.addEventListener('click', function () { scene.camera.zoom = clamp(scene.camera.zoom * 1.18, 0.55, 2.9); scene.requestRender(); });
  zoomOut.addEventListener('click', function () { scene.camera.zoom = clamp(scene.camera.zoom / 1.18, 0.55, 2.9); scene.requestRender(); });
  var auto = false, last = 0, raf = 0;
  function spin(ts) {
    if (!auto) { raf = 0; return; }
    if (!last) last = ts;
    var dt = Math.min(50, ts - last); last = ts;
    scene.camera.yaw += dt * 0.00028;
    scene.requestRender();
    raf = requestAnimationFrame(spin);
  }
  autoBtn.addEventListener('click', function () {
    auto = !auto;
    autoBtn.setAttribute('aria-pressed', String(auto));
    autoBtn.textContent = auto ? config.pause : config.auto;
    last = 0;
    if (auto && !raf) raf = requestAnimationFrame(spin);
  });
}

const state = {
  locale: DEFAULT_LOCALE,
  laneCount: 3,
  pieces: [],
  selectedId: null,
  activePreset: 'sprint',
  modified: false,
  nextId: 1
};

let currentLanguage = languageByCode(DEFAULT_LOCALE);
let messages = TRACK_TEXT.en;
let scene = null;
let toastTimer = 0;
let coreSourcePromise = null;
let palettePress = null;
let suppressPaletteClick = 0;

const els = {};

function t(key, vars) {
  let value = messages[key] !== undefined ? messages[key] : (TRACK_TEXT.en[key] !== undefined ? TRACK_TEXT.en[key] : key);
  if (vars) {
    for (const k of Object.keys(vars)) value = value.split(`{${k}}`).join(String(vars[k]));
  }
  return value;
}
const pieceLabel = (type) => t(`piece.${type}`);
const pieceShort = (type) => t(`piece.${type}.short`);
const sectionCount = (n) => t(n === 1 ? 'status.pieceOne' : 'status.pieces', { 0: n });

function showToast(message) {
  if (!els.toast) return;
  els.toastText.textContent = message;
  els.toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => els.toast.classList.remove('is-visible'), 3200);
}

function presetById(id) {
  return PRESETS.find((p) => p.id === id && p.lane === state.laneCount) || null;
}
function planTitle(id) {
  return id === 'free' ? t('preset.free') : t(`preset.${id}.name`);
}

function presetThumb(plan) {
  if (!plan) {
    return '<svg viewBox="0 0 86 70" aria-hidden="true"><rect width="86" height="70" fill="#21120b"/><path d="M15 51C24 24 40 16 53 25S66 45 72 29" fill="none" stroke="#ff9b32" stroke-width="6" stroke-linecap="round"/><circle cx="15" cy="51" r="4" fill="#ffe6b3"/><path d="M59 19v12M53 25h12" stroke="#ffe6b3" stroke-width="2.4" stroke-linecap="round"/></svg>';
  }
  const pieces = M.buildFromOps(plan.ops);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pieces) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); }
  const sx = 60 / Math.max(1, maxX - minX), sy = 44 / Math.max(1, maxY - minY), scale = Math.min(sx, sy);
  const ox = 43 - ((minX + maxX) / 2) * scale, oy = 35 - ((minY + maxY) / 2) * scale;
  let lines = '';
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i], q = pieces[(i + 1) % pieces.length];
    const x1 = ox + p.x * scale, y1 = oy + p.y * scale, x2 = ox + q.x * scale, y2 = oy + q.y * scale;
    lines += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${M.DEFS[p.type].color}" stroke-width="${Math.max(4, Math.min(8, scale * 0.3)).toFixed(1)}" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 86 70" aria-hidden="true"><rect width="86" height="70" fill="#21120b"/>${lines}<circle cx="${(ox + pieces[0].x * scale).toFixed(1)}" cy="${(oy + pieces[0].y * scale).toFixed(1)}" r="2.4" fill="#fff3d7"/></svg>`;
}

function renderPresets() {
  if (!els.presetGrid) return;
  const current = PRESETS.filter((p) => p.lane === state.laneCount);
  let html = current.map((plan) => {
    const active = plan.id === state.activePreset;
    return `<button type="button" class="preset-card${active ? ' is-active' : ''}" data-preset="${plan.id}" aria-pressed="${active}">
      <span class="preset-thumb" aria-hidden="true">${presetThumb(plan)}</span>
      <span class="preset-copy"><strong>${esc(t(`preset.${plan.id}.name`))}</strong><small>${esc(sectionCount(plan.ops.length))}</small></span>
      <span class="preset-desc">${esc(t(`preset.${plan.id}.desc`))}</span>
    </button>`;
  }).join('');
  const freeActive = state.activePreset === 'free';
  html += `<button type="button" class="preset-card is-free${freeActive ? ' is-active' : ''}" data-preset="free" aria-pressed="${freeActive}">
    <span class="preset-thumb" aria-hidden="true">${presetThumb(null)}</span>
    <span class="preset-copy"><strong>${esc(t('preset.free'))}</strong><small>${esc(sectionCount(1))}</small></span>
    <span class="preset-desc">${esc(t('preset.freeHint'))}</span>
  </button>`;
  els.presetGrid.innerHTML = html;
}

function updatePresetStates() {
  for (const card of $$('#preset-grid .preset-card')) {
    const active = card.dataset.preset === state.activePreset;
    card.classList.toggle('is-active', active);
    card.setAttribute('aria-pressed', String(active));
  }
}

function renderPiecePalette() {
  if (!els.pieceList) return;
  els.pieceList.innerHTML = M.TYPE_ORDER.map((type) => `<button type="button" class="piece-card" data-piece="${type}">
    <span class="piece-thumb" aria-hidden="true">${PIECE_ICONS[type]}</span>
    <span class="piece-copy"><strong>${esc(pieceLabel(type))}</strong><small>${esc(pieceShort(type))}</small></span>
    <span class="piece-grip" aria-hidden="true">⋮⋮</span>
  </button>`).join('');
}

function renderPieceTypeOptions() {
  if (!els.pieceType) return;
  els.pieceType.innerHTML = M.TYPE_ORDER.map((type) => `<option value="${type}">${esc(pieceLabel(type))}</option>`).join('');
}

function renderLanguageOptions() {
  if (!els.language) return;
  els.language.innerHTML = LANGUAGES.map((lang) => `<option value="${lang.code}">${esc(lang.native)}</option>`).join('');
}

function chooseLocale() {
  const requested = new URLSearchParams(location.search).get('lang');
  if (requested) {
    const resolved = languageByCode(requested) || languageByCode(mapLanguageTag(requested));
    if (resolved) return resolved.code;
  }
  try {
    const saved = languageByCode(localStorage.getItem('mini4wd-lang'));
    if (saved) return saved.code;
  } catch (err) { /* storage can be unavailable in private browsing */ }
  const tags = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  return detectBrowserLanguage(tags) || DEFAULT_LOCALE;
}

function updateMainLinks() {
  const q = `?lang=${encodeURIComponent(state.locale)}`;
  for (const link of $$('a[data-main-link]')) {
    const href = link.getAttribute('href') || '';
    if (!href.startsWith('index.html')) continue;
    const hash = href.includes('#') ? href.slice(href.indexOf('#')) : '';
    link.setAttribute('href', `index.html${q}${hash}`);
  }
}
function syncMenuLabel() {
  if (!els.menuToggle || !els.menuLabel) return;
  const open = els.menuToggle.getAttribute('aria-expanded') === 'true';
  els.menuLabel.textContent = t(open ? 'menu.close' : 'menu.open');
  els.menuToggle.setAttribute('aria-label', t(open ? 'menu.close' : 'menu.open'));
}
function updateViewportHint() {
  if (!els.viewportHint) return;
  const mobile = window.matchMedia('(max-width: 680px)').matches;
  els.viewportHint.textContent = t(mobile ? 'stage.hintMobile' : 'stage.hint');
}

function localizeInterface() {
  document.documentElement.lang = currentLanguage.bcp47;
  document.title = t('meta.title');
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t('meta.description'));
  for (const el of $$('[data-track-i18n]')) el.textContent = t(el.dataset.trackI18n);
  for (const el of $$('[data-track-i18n-aria]')) {
    const value = t(el.dataset.trackI18nAria);
    el.setAttribute('aria-label', value);
    el.setAttribute('title', value);
  }
  if (els.canvas) els.canvas.setAttribute('aria-label', t('canvas.label'));
  if (els.language) els.language.value = state.locale;
  updateViewportHint();
  syncMenuLabel();
  updateMainLinks();
}

function setLocale(code, { persist = false, updateUrl = true } = {}) {
  const next = languageByCode(code) || languageByCode(mapLanguageTag(code)) || languageByCode(DEFAULT_LOCALE);
  state.locale = next.code;
  currentLanguage = next;
  messages = TRACK_TEXT[next.code] || TRACK_TEXT.en;
  localizeInterface();
  renderPresets();
  renderPiecePalette();
  renderPieceTypeOptions();
  updateAll();
  if (persist) {
    try { localStorage.setItem('mini4wd-lang', state.locale); } catch (err) { /* ignore */ }
  }
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set('lang', state.locale);
    try { history.replaceState(null, '', url); } catch (err) { /* sandboxed previews can block this */ }
  }
}

function updateStats() {
  if (!els.planName) return;
  const n = state.pieces.length;
  const open = M.openEndCount(state.pieces);
  const current = state.activePreset === 'free' ? null : presetById(state.activePreset);
  els.planName.textContent = state.activePreset === 'free' ? t('preset.free') : (current ? t(`preset.${current.id}.name`) : t('preset.free'));
  els.customChip.hidden = !state.modified;
  els.pieceCount.textContent = sectionCount(n);
  els.trackStatus.textContent = n === 0 ? t('status.empty') : open === 0 ? t('status.closed') : t('status.open', { 0: open });
  els.trackStatus.classList.toggle('is-open', open > 0 || n === 0);
  els.exportBtn.disabled = n === 0;
}

function updateInspector() {
  const piece = state.pieces.find((p) => p.id === state.selectedId) || null;
  if (!piece) {
    if (els.inspectorEmpty) els.inspectorEmpty.hidden = false;
    if (els.inspectorControls) els.inspectorControls.hidden = true;
    return;
  }
  if (els.inspectorEmpty) els.inspectorEmpty.hidden = true;
  if (els.inspectorControls) els.inspectorControls.hidden = false;
  els.selectedName.textContent = pieceLabel(piece.type);
  els.selectedSwatch.style.background = M.DEFS[piece.type].color;
  if (els.pieceType) els.pieceType.value = piece.type;
}

function updateAll() {
  updateStats();
  updateInspector();
}

function nextPieceId() {
  let id;
  do { id = `p${state.nextId++}`; } while (state.pieces.some((p) => p.id === id));
  return id;
}

function selectPiece(id) {
  state.selectedId = id || null;
  scene.setSelection(state.selectedId);
  updateInspector();
}

function fitView() {
  if (!scene) return;
  scene.fitView();
  scene.requestRender();
}
function resetView() {
  if (!scene) return;
  scene.camera.yaw = -0.62;
  scene.camera.pitch = 0.56;
  scene.camera.zoom = 1;
  scene.fitView();
  scene.requestRender();
}
function zoomBy(factor) {
  if (!scene) return;
  scene.camera.zoom = clamp(scene.camera.zoom * factor, 0.55, 2.9);
  scene.requestRender();
}

function loadPreset(id, { quiet = false } = {}) {
  if (id === 'free') { startFreeBuild(quiet); return; }
  const plan = presetById(id);
  if (!plan) return;
  state.activePreset = plan.id;
  state.modified = false;
  state.selectedId = null;
  state.pieces = M.buildFromOps(plan.ops).map((p) => ({ ...p, placedAt: 0 }));
  state.nextId = state.pieces.length + 1;
  scene.setLaneCount(state.laneCount);
  scene.setPieces(state.pieces, state.laneCount);
  scene.setSelection(null);
  scene.setGhost(null);
  fitView();
  renderPresets();
  updateAll();
  if (!quiet) showToast(t('toast.preset', { 0: t(`preset.${plan.id}.name`) }));
}

function startFreeBuild(quiet = false) {
  state.activePreset = 'free';
  state.modified = false;
  state.selectedId = null;
  state.pieces = [{ id: 'p1', type: 'straight', x: 0, y: 0, rot: 0, placedAt: performance.now() }];
  state.nextId = 2;
  scene.setLaneCount(state.laneCount);
  scene.setPieces(state.pieces, state.laneCount);
  scene.setSelection(null);
  scene.setGhost(null);
  fitView();
  renderPresets();
  updateAll();
  if (!quiet) showToast(t('toast.free'));
}

function setLaneCount(lanes) {
  const next = M.normalizeLane(lanes);
  if (next === state.laneCount) return;
  state.laneCount = next;
  for (const btn of $$('.lane-btn')) btn.setAttribute('aria-pressed', String(Number(btn.dataset.lanes) === next));
  const plan = PRESETS.find((p) => p.lane === next);
  if (state.activePreset === 'free') {
    startFreeBuild(true);
  } else if (plan) {
    loadPreset(plan.id, true);
  }
  showToast(t('toast.lane', { 0: next }));
}

function markModified() {
  if (state.activePreset !== 'free') state.modified = true;
  scene.invalidate();
  updateAll();
}

function finishAddPiece(type, candidate) {
  if (!candidate) { showToast(t('toast.noSpace')); return; }
  const beforeOpen = M.openEndCount(state.pieces);
  const piece = { id: nextPieceId(), type, x: candidate.x, y: candidate.y, rot: candidate.rot, placedAt: performance.now() };
  state.pieces.push(piece);
  state.selectedId = piece.id;
  if (state.activePreset !== 'free') state.modified = true;
  const target = candidate.connectTo ? M.boundPoint(candidate) : null;
  scene.setPieces(state.pieces, state.laneCount);
  scene.setGhost(null);
  scene.setSelection(piece.id);
  if (target) scene.pulse(target.x, target.y, target.z);
  updatePresetStates();
  updateAll();
  const openAfter = M.openEndCount(state.pieces);
  if (candidate.snap && beforeOpen > 0 && openAfter === 0) showToast(t('toast.closed'));
  else if (candidate.snap) showToast(t('toast.snap', { 0: pieceLabel(type) }));
  else showToast(t('toast.placed'));
}

function addPieceAtNextOpen(type) {
  let candidate = null;
  if (!state.pieces.length) {
    candidate = { x: 0, y: 0, rot: 0, snap: false, connectTo: null };
  } else {
    const free = M.freePorts(state.pieces);
    if (free.length) {
      const fp = free[0];
      let gx = fp.x + M.DIRS[fp.dir][0];
      let gy = fp.y + M.DIRS[fp.dir][1];
      candidate = M.findPlacement(state.pieces, type, { x: gx, y: gy }, { snapDistance: 0.7 });
    }
    if (!candidate) {
      let maxX = -Infinity, sumY = 0;
      for (const p of state.pieces) { maxX = Math.max(maxX, p.x); sumY += p.y; }
      for (let dx = 2; dx < 10 && !candidate; dx++) {
        const tx = maxX + dx, ty = Math.round(sumY / state.pieces.length);
        if (!state.pieces.some((p) => p.x === tx && p.y === ty)) candidate = { x: tx, y: ty, rot: 0, snap: false, connectTo: null };
      }
    }
  }
  if (!candidate) { showToast(t('toast.noSpace')); return; }
  finishAddPiece(type, candidate);
  if (!candidate.snap) { scene.fitView(true); scene.requestRender(); }
}

function changeSelectedType(type) {
  const piece = state.pieces.find((p) => p.id === state.selectedId);
  if (!piece || !M.DEFS[type] || piece.type === type) return;
  piece.type = type;
  piece.placedAt = performance.now();
  scene.setPieces(state.pieces, state.laneCount);
  scene.pulse(piece.x, piece.y, 0.18);
  markModified();
  const open = M.openEndCount(state.pieces);
  showToast(open === 0 ? t('toast.closed') : t('toast.changed', { 0: pieceLabel(type) }));
}

function rotateSelected() {
  const piece = state.pieces.find((p) => p.id === state.selectedId);
  if (!piece) return;
  piece.rot = (piece.rot + 1) % 4;
  piece.placedAt = performance.now();
  scene.setPieces(state.pieces, state.laneCount);
  scene.pulse(piece.x, piece.y, 0.18);
  markModified();
  const open = M.openEndCount(state.pieces);
  showToast(open === 0 ? t('toast.closed') : t('toast.rotated'));
}

function removeSelected() {
  const id = state.selectedId;
  if (!id) return;
  state.pieces = state.pieces.filter((p) => p.id !== id);
  state.selectedId = null;
  scene.setSelection(null);
  scene.setPieces(state.pieces, state.laneCount);
  if (state.activePreset !== 'free') state.modified = true;
  updatePresetStates();
  updateAll();
  showToast(t('toast.removed'));
}

/* ───────────────────────────── palette drag & drop ───────────────────────────── */
function removeDragGhost() {
  if (palettePress && palettePress.ghost) palettePress.ghost.remove();
  document.body.classList.remove('is-piece-dragging');
  if (els.viewport) els.viewport.classList.remove('is-drop-target');
  if (scene) scene.setGhost(null);
}

function createDragGhost(type) {
  const ghost = document.createElement('div');
  ghost.className = 'drag-ghost';
  ghost.innerHTML = `${PIECE_ICONS[type]}<span>${esc(pieceLabel(type))}</span><span class="drag-tip">${esc(t('palette.dragTip'))}</span>`;
  document.body.appendChild(ghost);
  palettePress.ghost = ghost;
  document.body.classList.add('is-piece-dragging');
}

function updateDragGhost() {
  if (!palettePress || !palettePress.ghost) return;
  const x = palettePress.x, y = palettePress.y;
  palettePress.ghost.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(-3deg)`;
  const rect = els.canvas.getBoundingClientRect();
  const inside = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  if (!inside) {
    palettePress.candidate = null;
    scene.setGhost(null);
    els.viewport.classList.remove('is-drop-target');
    return;
  }
  const world = scene.unproject(x - rect.left, y - rect.top, 0.02);
  const candidate = M.findPlacement(state.pieces, palettePress.type, world, { snapDistance: 2.75 });
  palettePress.candidate = candidate;
  if (candidate) {
    scene.setGhost({ id: 'ghost', type: palettePress.type, x: candidate.x, y: candidate.y, rot: candidate.rot, placedAt: 0, connectTo: candidate.connectTo });
    els.viewport.classList.add('is-drop-target');
  } else {
    scene.setGhost(null);
    els.viewport.classList.remove('is-drop-target');
  }
}

function onPalettePointerDown(e) {
  if (palettePress) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const card = e.target.closest('.piece-card');
  if (!card || !els.pieceList.contains(card)) return;
  palettePress = {
    id: e.pointerId, type: card.dataset.piece, card,
    startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY,
    isTouch: e.pointerType === 'touch', drag: false, ghost: null, candidate: null
  };
}

function onPalettePointerMove(e) {
  if (!palettePress || e.pointerId !== palettePress.id) return;
  palettePress.x = e.clientX; palettePress.y = e.clientY;
  const dx = e.clientX - palettePress.startX, dy = e.clientY - palettePress.startY;
  if (!palettePress.drag) {
    if (Math.hypot(dx, dy) < 7) return;
    if (palettePress.isTouch && Math.abs(dx) > Math.abs(dy) * 1.05) {
      // Let the horizontal palette scroller own this gesture.
      suppressPaletteClick = performance.now() + 550;
      palettePress = null;
      return;
    }
    palettePress.drag = true;
    suppressPaletteClick = performance.now() + 900;
    createDragGhost(palettePress.type);
  }
  e.preventDefault();
  updateDragGhost();
}

function finishPalettePress(e, cancelled) {
  if (!palettePress || e.pointerId !== palettePress.id) return;
  const press = palettePress;
  if (press.drag) {
    e.preventDefault();
    const candidate = press.candidate;
    suppressPaletteClick = performance.now() + 650;
    removeDragGhost();
    palettePress = null;
    if (!cancelled) finishAddPiece(press.type, candidate);
  } else {
    if (press.ghost) press.ghost.remove();
    palettePress = null;
  }
}

function onPaletteClick(e) {
  if (performance.now() < suppressPaletteClick) { e.preventDefault(); return; }
  const card = e.target.closest('.piece-card');
  if (!card || !els.pieceList.contains(card)) return;
  addPieceAtNextOpen(card.dataset.piece);
}

/* ───────────────────────────── canvas orbit / selection ───────────────────────────── */
let orbit = null;
function initCanvasInteractions() {
  els.canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    orbit = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    try { els.canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  els.canvas.addEventListener('pointermove', (e) => {
    if (!orbit || e.pointerId !== orbit.id) return;
    const dx = e.clientX - orbit.x, dy = e.clientY - orbit.y;
    orbit.x = e.clientX; orbit.y = e.clientY;
    if (!orbit.moved && Math.hypot(dx, dy) < 3) return;
    orbit.moved = true;
    scene.camera.yaw += dx * 0.008;
    scene.camera.pitch = clamp(scene.camera.pitch + dy * 0.006, 0.16, 1.28);
    scene.requestRender();
  });
  const finishOrbit = (e) => {
    if (!orbit || e.pointerId !== orbit.id) return;
    const current = orbit; orbit = null;
    try { els.canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (!current.moved && e.type === 'pointerup') selectPiece(scene.pick(e.clientX, e.clientY));
  };
  els.canvas.addEventListener('pointerup', finishOrbit);
  els.canvas.addEventListener('pointercancel', finishOrbit);
  els.canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomBy(Math.exp(-e.deltaY * 0.001));
  }, { passive: false });
  els.canvas.addEventListener('keydown', (e) => {
    let used = true;
    if (e.key === 'ArrowLeft') scene.camera.yaw -= 0.13;
    else if (e.key === 'ArrowRight') scene.camera.yaw += 0.13;
    else if (e.key === 'ArrowUp') scene.camera.pitch = clamp(scene.camera.pitch + 0.08, 0.16, 1.28);
    else if (e.key === 'ArrowDown') scene.camera.pitch = clamp(scene.camera.pitch - 0.08, 0.16, 1.28);
    else if (e.key === '+' || e.key === '=') zoomBy(1.16);
    else if (e.key === '-') zoomBy(1 / 1.16);
    else if (e.key === 'Home' || e.key === '0') resetView();
    else used = false;
    if (used) { e.preventDefault(); scene.requestRender(); }
  });
}

/* ───────────────────────────── offline single-file export ───────────────────────────── */
function getCoreSource() {
  if (!coreSourcePromise) {
    coreSourcePromise = fetch(new URL('./track-core.js', import.meta.url)).then((response) => {
      if (!response.ok) throw new Error('track-core unavailable');
      return response.text();
    });
  }
  return coreSourcePromise;
}

async function buildOfflineHtml() {
  const coreSource = await getCoreSource();
  const n = state.pieces.length;
  const open = M.openEndCount(state.pieces);
  const baseTitle = state.activePreset === 'free' ? t('preset.free') : (presetById(state.activePreset) ? t(`preset.${state.activePreset}.name`) : t('preset.free'));
  const title = state.modified ? `${baseTitle} · ${t('status.modified')}` : baseTitle;
  const statusText = n === 0 ? t('status.empty') : open === 0 ? t('status.closed') : t('status.open', { 0: open });
  const config = {
    lang: currentLanguage.bcp47,
    laneCount: state.laneCount,
    pieces: state.pieces.map((p) => ({ type: p.type, x: p.x, y: p.y, rot: p.rot })),
    title,
    subtitle: t('viewer.subtitle', { 0: state.laneCount, 1: n, 2: statusText }),
    kicker: 'MINI 4WD LAB · TRACK LAB',
    hint: t('viewer.hint'),
    footer: t('viewer.footer'),
    reset: t('viewer.reset'),
    auto: t('viewer.auto'),
    pause: t('viewer.pause')
  };
  const safeCore = coreSource.replace(/<\/script/gi, '<\\/script');
  const runtime = `(${offlineViewerMain.toString()})(${JSON.stringify(config).replace(/</g, '\\u003c')});`;
  const brandSvg = '<svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#2b1b12"/><circle cx="24" cy="24" r="16.5" fill="#ff8a2a"/><circle cx="24" cy="24" r="7.5" fill="#fff8ea"/><circle cx="24" cy="24" r="3" fill="#2b1b12"/></svg>';
  return `<!doctype html>
<html lang="${esc(config.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#2b1b12">
<title>${esc(title)} — Mini 4WD Lab</title>
<style>${offlineStyle}</style>
</head>
<body>
<main class="viewer-shell">
<header class="viewer-head">
  <div class="viewer-kicker" id="viewer-kicker">MINI 4WD LAB · TRACK LAB</div>
  <h1 id="viewer-title">${esc(title)}</h1>
  <p class="viewer-sub" id="viewer-subtitle">${esc(config.subtitle)}</p>
</header>
<div class="viewer-stage"><canvas id="track-canvas" tabindex="0" role="img" aria-label="${esc(t('canvas.label'))}"></canvas></div>
<div class="viewer-controls" role="group" aria-label="3D view controls">
  <button type="button" id="viewer-zoom-out" aria-label="${esc(t('stage.zoomOut'))}">−</button>
  <button type="button" id="viewer-zoom-in" aria-label="${esc(t('stage.zoomIn'))}">+</button>
  <button type="button" id="viewer-reset">${esc(config.reset)}</button>
  <button type="button" id="viewer-auto" aria-pressed="false">${esc(config.auto)}</button>
</div>
<p class="viewer-hint" id="viewer-hint">${esc(config.hint)}</p>
<p class="viewer-footer" id="viewer-footer">${esc(config.footer)}</p>
</main>
<script>${safeCore}</script>
<script>${runtime}</script>
</body>
</html>`;
}

async function downloadOffline() {
  if (!state.pieces.length) { showToast(t('toast.noSpace')); return; }
  try {
    const html = await buildOfflineHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mini4wd-track-${state.laneCount}lane-${state.activePreset}${state.modified ? '-custom' : ''}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(t('toast.exported'));
  } catch (err) {
    console.error('Offline export failed', err);
    showToast(t('toast.exportFailed'));
  }
}

function init() {
  els.presetGrid = $('#preset-grid');
  els.pieceList = $('#piece-list');
  els.canvas = $('#track-canvas');
  els.viewport = $('.track-viewport');
  els.viewportHint = $('#viewport-hint span');
  els.planName = $('#plan-name');
  els.pieceCount = $('#piece-count');
  els.trackStatus = $('#track-status');
  els.customChip = $('#custom-chip');
  els.inspectorEmpty = $('#inspector-empty');
  els.inspectorControls = $('#inspector-controls');
  els.selectedName = $('#selected-name');
  els.selectedSwatch = $('#selected-swatch');
  els.pieceType = $('#piece-type-select');
  els.exportBtn = $('#export-html');
  els.language = $('#track-language');
  els.toast = $('#track-toast');
  els.toastText = $('#track-toast-text');
  els.menuToggle = $('#track-menu-toggle');
  els.mobileMenu = $('#track-mobile-menu');
  els.menuLabel = $('#track-menu-label');
  els.dropBadge = $('#drop-badge');

  renderLanguageOptions();
  renderPiecePalette();
  renderPieceTypeOptions();

  scene = M.createScene(els.canvas);
  initCanvasInteractions();

  if (els.menuToggle && els.mobileMenu) {
    els.menuToggle.addEventListener('click', () => {
      const open = els.mobileMenu.hidden;
      els.mobileMenu.hidden = !open;
      els.menuToggle.setAttribute('aria-expanded', String(open));
      syncMenuLabel();
    });
    for (const link of $$('a', els.mobileMenu)) link.addEventListener('click', () => {
      els.mobileMenu.hidden = true;
      els.menuToggle.setAttribute('aria-expanded', 'false');
      syncMenuLabel();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.mobileMenu.hidden) {
        els.mobileMenu.hidden = true;
        els.menuToggle.setAttribute('aria-expanded', 'false');
        syncMenuLabel();
        els.menuToggle.focus();
      }
    });
  }

  els.laneButtons = $$('.lane-btn');
  for (const btn of els.laneButtons) btn.addEventListener('click', () => setLaneCount(Number(btn.dataset.lanes)));
  els.presetGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.preset-card');
    if (!card) return;
    if (card.dataset.preset === 'free') startFreeBuild();
    else loadPreset(card.dataset.preset);
  });

  els.pieceList.addEventListener('pointerdown', onPalettePointerDown);
  els.pieceList.addEventListener('click', onPaletteClick);
  window.addEventListener('pointermove', onPalettePointerMove, { passive: false });
  window.addEventListener('pointerup', (e) => finishPalettePress(e, false));
  window.addEventListener('pointercancel', (e) => finishPalettePress(e, true));

  els.pieceType.addEventListener('change', () => changeSelectedType(els.pieceType.value));
  $('#rotate-piece').addEventListener('click', rotateSelected);
  $('#remove-piece').addEventListener('click', removeSelected);
  $('#deselect-piece').addEventListener('click', () => selectPiece(null));
  $('#zoom-in').addEventListener('click', () => zoomBy(1.18));
  $('#zoom-out').addEventListener('click', () => zoomBy(1 / 1.18));
  $('#fit-view').addEventListener('click', fitView);
  $('#reset-view').addEventListener('click', resetView);
  els.exportBtn.addEventListener('click', downloadOffline);
  els.language.addEventListener('change', () => setLocale(els.language.value, { persist: true }));
  window.addEventListener('resize', () => { updateViewportHint(); });

  const initial = chooseLocale();
  state.locale = initial;
  currentLanguage = languageByCode(initial) || languageByCode(DEFAULT_LOCALE);
  messages = TRACK_TEXT[currentLanguage.code] || TRACK_TEXT.en;
  localizeInterface();
  loadPreset('sprint', true);
  setLocale(currentLanguage.code, { persist: false, updateUrl: false });
  scene.resize();
  scene.fitView();
  scene.requestRender();

  window.__mini4wdTrack = {
    state: () => ({ ...state, pieces: state.pieces.map((p) => ({ ...p })) }),
    presets: PRESETS.map((p) => ({ ...p })),
    scene,
    t,
    loadPreset,
    startFreeBuild,
    setLaneCount,
    exportHtml: buildOfflineHtml,
    screenshotDataUrl: () => els.canvas.toDataURL('image/png')
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
