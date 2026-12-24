import { LANGUAGES, DEFAULT_LOCALE, languageByCode, mapLanguageTag, detectBrowserLanguage } from './i18n.js';
import { TRACK_EDITOR_TEXT } from './track-i18n.js';

const M = window.MiniTrack3D;
const T = window.MiniTrackTiles;
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const RAD = Math.PI / 180;

const offlineStyle = `
*{box-sizing:border-box}html,body{margin:0;min-height:100%}
body{font-family:"Segoe UI","Noto Sans TC","Microsoft JhengHei","PingFang TC","Noto Sans JP",system-ui,sans-serif;color:#e8f1f6;background:radial-gradient(ellipse at 50% 22%,#223a4c 0,#152431 55%,#0b141c 100%);overflow:hidden}
.viewer-shell{height:100vh;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto auto;position:relative}
.viewer-head{padding:18px 24px 6px;display:grid;gap:2px;pointer-events:none}
.viewer-kicker{font:500 .58rem/1.4 Consolas,ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#79cee8}
.viewer-head h1{margin:0;font-family:"Segoe UI","Noto Sans TC","Microsoft JhengHei","PingFang TC","Noto Sans JP",sans-serif;font-size:clamp(1.55rem,3vw,2.35rem);font-weight:650;line-height:1.2;letter-spacing:-.02em;color:#f1f8fc}
.viewer-sub{margin:3px 0 0;font-size:.72rem;font-weight:500;color:#9fb8c8}
.viewer-stage{position:relative;min-height:0;margin:0 14px;border-radius:8px;overflow:hidden;border:1px solid #355164;background:radial-gradient(ellipse at 50% 28%,#263e50 0,#172734 58%,#0f1c25 100%);box-shadow:0 14px 38px rgba(0,0,0,.26)}
.viewer-stage canvas{position:relative;z-index:1;display:block;width:100%;height:100%;min-height:0;cursor:grab;touch-action:none;outline:none}
.viewer-stage canvas:active{cursor:grabbing}.viewer-stage canvas:focus-visible{outline:2px solid #60d5f5;outline-offset:-4px}
.viewer-controls{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:6px;padding:11px 14px 4px}
.viewer-controls button{min-height:35px;padding:0 12px;border:1px solid #46677d;border-radius:5px;background:rgba(228,241,250,.055);color:#dceaf4;font-weight:600;font-size:.66rem;line-height:1;font-family:inherit;cursor:pointer;transition:background .15s ease,color .15s ease,border-color .15s ease}
.viewer-controls button:hover{background:#0a7a98;color:#fff;border-color:#62c4e0}
.viewer-controls button[aria-pressed="true"]{background:#0a7a98;color:#fff;border-color:#62c4e0}
.viewer-hint{text-align:center;margin:0;padding:2px 14px 4px;color:#8ca8ba;font-size:.6rem;font-weight:500}
.viewer-footer{text-align:center;margin:0;padding:0 14px 12px;color:#607b8d;font:500 .53rem/1.5 Consolas,ui-monospace,monospace}
@media(min-width:900px){.viewer-head{position:absolute;left:26px;top:18px;z-index:4;padding:0}.viewer-shell{grid-template-rows:minmax(0,1fr) auto auto auto}.viewer-stage{margin:10px 14px 0}.viewer-controls{padding-top:10px}}
@media(max-width:520px){.viewer-head{padding:14px 12px 3px}.viewer-head h1{font-size:1.45rem}.viewer-sub{font-size:.64rem}.viewer-stage{margin:0 8px;border-radius:6px}.viewer-controls{gap:4px;padding-top:9px}.viewer-controls button{min-height:32px;padding:0 9px;font-size:.6rem}.viewer-hint{font-size:.54rem;padding-top:2px}.viewer-footer{padding-bottom:8px;font-size:.49rem}}
@media(prefers-reduced-motion:reduce){.viewer-controls button{transition:none}}
`;

/* This function is serialized into every exported HTML file. Keep it dependency-free. */
function offlineViewerMain(config) {
  var M = window.MiniTrack3D;
  var canvas = document.getElementById('track-canvas');
  var scene = M.createScene(canvas, { yaw: -0.62, pitch: 0.64 });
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
  var pieces = config.pieces.map(function (p, i) { return { id: 'v' + i, type: p.type, x: p.x, y: p.y, rot: p.rot, mirror: !!p.mirror, span: p.span, paint: p.paint, art: p.art, artW: p.artW, artH: p.artH, incline: p.incline }; });
  if (config.artLibrary) scene.setArtLibrary(config.artLibrary);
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
    else if (e.key === 'Home' || e.key === '0') { scene.camera.yaw = -0.62; scene.camera.pitch = 0.64; scene.camera.zoom = 1; scene.fitView(); }
    else used = false;
    if (used) { e.preventDefault(); scene.requestRender(); }
  });
  var resetBtn = document.getElementById('viewer-reset');
  resetBtn.addEventListener('click', function () { scene.camera.yaw = -0.62; scene.camera.pitch = 0.64; scene.camera.zoom = 1; scene.fitView(); scene.requestRender(); });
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

/* ─────────────────────────────────────────────────────────────────────────────
   Editor state
   ───────────────────────────────────────────────────────────────────────────── */
const state = {
  locale: DEFAULT_LOCALE,
  laneCount: 3,
  tool: 'Str1',
  angle: 0,
  zoom: 1,
  pieces: [],
  history: [],
  future: [],
  held: null,
  ghost: null,
  snapPoint: null,
  menuOpen: false,
  contextId: null,
  pointer: { x: 0, y: 0, inside: false },
  worldW: 0,
  worldH: 0,
  dpr: 1
};
let currentLanguage = languageByCode(DEFAULT_LOCALE);
let messages = TRACK_EDITOR_TEXT.en;
let els = {};
let ctx = null;
let nextPieceId = 1;
let cache = new Map();
let toastTimer = 0;
let coreSourcePromise = null;
let scene = null;
let autoActive = false;
let autoRaf = 0;
let autoLast = 0;
let resizeTimer = 0;
let suppressCanvasClick = false;

function t(key, vars) {
  let value = messages[key] !== undefined ? messages[key] : (TRACK_EDITOR_TEXT.en[key] !== undefined ? TRACK_EDITOR_TEXT.en[key] : key);
  if (vars) value = String(value).replace(/\{(\w+)\}/g, (whole, name) => (Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole));
  return value;
}

function cacheKey(piece) { return `${piece.name}:${piece.c || 0}:${piece.lanes || state.laneCount}:${state.dpr}`; }
function tileFor(piece) {
  const key = cacheKey(piece);
  if (!cache.has(key)) cache.set(key, T.createTileCanvas(piece.name, piece.c || 0, piece.lanes || state.laneCount, state.dpr));
  return cache.get(key);
}

function trackMetrics() {
  const counts = new Map();
  let length = 0;
  for (const piece of state.pieces) {
    counts.set(piece.name, (counts.get(piece.name) || 0) + 1);
    const def = T.defFor(piece.name);
    if (def) length += def.length || 0;
  }
  return { counts, length };
}

function showToast(text) {
  clearTimeout(toastTimer);
  els.toastText.textContent = text;
  els.toast.hidden = false;
  toastTimer = window.setTimeout(() => { els.toast.hidden = true; }, 3200);
}

/* ─────────────────────────────────────────────────────────────────────────────
   Interface rendering
   ───────────────────────────────────────────────────────────────────────────── */
const CHALLENGE_TYPES = new Set([
  'Chi1', 'Bri1', 'Ban1', 'Bri2', 'Lan1', 'Lan2',
  'Chi2', 'Lan4', 'Lan3', 'Ban2', 'Bri3', 'Bri4', 'Cor4', 'Cor5'
]);
function isChallengePiece(piece) { return CHALLENGE_TYPES.has(piece.name); }

function paintToolThumb(canvas, def) {
  const icon = T.createIconCanvas(def.id, 0, 60, 36, 2);
  if (!icon) return;
  canvas.width = icon.width; canvas.height = icon.height;
  canvas.getContext('2d').drawImage(icon, 0, 0);
}

function renderToolLists() {
  const defs = T.toolsFor(state.laneCount);
  els.trackTools.innerHTML = defs.map((def) => (
    `<label class="tool-option" data-tool="${def.id}" title="${esc(t('tool.' + def.id))}">` +
    `<input type="radio" name="editor-tool" value="${def.id}" aria-label="${esc(t('tool.' + def.id))}">` +
    '<canvas class="tool-thumb" aria-hidden="true"></canvas>' +
    `<kbd>${esc(def.key)}</kbd><span class="tool-label">${esc(t('tool.' + def.id))}</span></label>`
  )).join('');
  for (const canvas of $$('canvas.tool-thumb', els.trackTools)) {
    const id = canvas.closest('.tool-option').dataset.tool;
    paintToolThumb(canvas, T.defFor(id));
  }
  syncSelection();
}

function syncSelection() {
  for (const label of $$('.tool-option')) {
    const active = label.dataset.tool === state.tool;
    label.classList.toggle('is-selected', active);
    const input = $('input', label);
    if (input) input.checked = active;
  }
}

function syncLaneButtons() {
  for (const button of $$('.lane-choice')) button.setAttribute('aria-pressed', String(Number(button.dataset.lanes) === state.laneCount));
  for (const button of $$('[data-ribbon-lanes]')) button.setAttribute('aria-pressed', String(Number(button.dataset.ribbonLanes) === state.laneCount));
  els.modeBadge.textContent = t(state.laneCount === 3 ? 'editor.lane3' : 'editor.lane5');
}

function updateHud() {
  const n = state.pieces.length;
  const { counts, length } = trackMetrics();
  els.pieceCounts.innerHTML = '';
  for (const def of T.toolsFor(state.laneCount)) {
    if (!counts.has(def.id)) continue;
    const span = document.createElement('span');
    span.textContent = `${t('tool.' + def.id)} ×${counts.get(def.id)}`;
    els.pieceCounts.appendChild(span);
  }
  els.lengthReadout.textContent = t('editor.length', { 0: length.toFixed(2) });
  const hazards = state.pieces.filter(isChallengePiece).length;
  els.hazardReadout.hidden = hazards === 0;
  els.hazardReadout.textContent = t('editor.hazards', { 0: hazards });
  els.emptyHint.hidden = n > 0 || !!state.held;
  els.finish.disabled = n === 0;
  els.reset.disabled = n === 0 && !state.held;
  els.fit.disabled = n === 0 && !state.held;
  syncRibbon();
  els.liveStatus.textContent = t('editor.live', { 0: n, 1: length.toFixed(2) });
}

function updateCoords() {
  els.coordX.textContent = String(Math.round(state.pointer.x));
  els.coordY.textContent = String(Math.round(state.pointer.y));
}

function renderLanguageOptions() {
  els.language.innerHTML = LANGUAGES.map((lang) => `<option value="${lang.code}">${esc(lang.native)}</option>`).join('');
}

function updateMainLinks() {
  const query = `?lang=${encodeURIComponent(state.locale)}`;
  for (const link of $$('a[data-main-link]')) {
    const href = link.getAttribute('href') || '';
    if (!href.startsWith('index.html')) continue;
    const hash = href.includes('#') ? href.slice(href.indexOf('#')) : '';
    link.setAttribute('href', `index.html${query}${hash}`);
  }
}

function localizeInterface() {
  document.documentElement.lang = currentLanguage.bcp47;
  document.title = t('meta.title');
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t('meta.description'));
  for (const el of $$('[data-ei18n]')) el.textContent = t(el.dataset.ei18n);
  for (const el of $$('[data-ei18n-aria]')) {
    const value = t(el.dataset.ei18nAria);
    el.setAttribute('aria-label', value);
    el.setAttribute('title', value);
  }
  els.language.setAttribute('aria-label', t('editor.language'));
  els.language.value = state.locale;
  updateMainLinks();
  if (state.menuOpen) closePieceMenu(false);
  syncLaneButtons();
  renderToolLists();
}

function setLocale(code, { persist = false, updateUrl = true } = {}) {
  const next = languageByCode(code) || languageByCode(mapLanguageTag(code)) || languageByCode(DEFAULT_LOCALE);
  state.locale = next.code;
  currentLanguage = next;
  messages = TRACK_EDITOR_TEXT[next.code] || TRACK_EDITOR_TEXT.en;
  localizeInterface();
  updateHud();
  render();
  if (persist) { try { localStorage.setItem('mini4wd-lang', state.locale); } catch (err) { /* storage may be unavailable */ } }
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set('lang', state.locale);
    try { history.replaceState(null, '', url); } catch (err) { /* sandboxed previews may block this */ }
  }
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
  } catch (err) { /* ignore */ }
  const tags = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  return detectBrowserLanguage(tags) || DEFAULT_LOCALE;
}

/* ─────────────────────────────────────────────────────────────────────────────
   Canvas model: place, snap, move, recolour, undo
   ───────────────────────────────────────────────────────────────────────────── */
function pushHistory() {
  state.history.push(state.pieces.map((piece) => ({ ...piece })));
  if (state.history.length > 80) state.history.shift();
  state.future = [];
}

function pointerFromEvent(event) {
  const rect = els.canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * state.worldW / rect.width, y: (event.clientY - rect.top) * state.worldH / rect.height };
}

function findHit() {
  if (!state.pointer.inside) return null;
  for (let i = state.pieces.length - 1; i >= 0; i--) {
    const piece = state.pieces[i];
    if (T.hitTest(piece, state.pointer.x, state.pointer.y)) return piece;
  }
  return null;
}

function snapGhost(ghost) {
  const def = T.defFor(ghost.name);
  if (!def || def.action) return;
  const vertices = T.verticesOf(def).map(([x, y]) => T.rotatePoint(x, ghost.mirror ? -y : y, ghost.a || 0));
  let best = null;
  for (const piece of state.pieces) {
    for (const [vx, vy] of T.worldVertices(piece)) {
      for (let i = 0; i < vertices.length; i++) {
        const distance = Math.hypot(ghost.x + vertices[i][0] - vx, ghost.y + vertices[i][1] - vy);
        if (distance <= 12 && (!best || distance < best.distance)) best = { distance, tx: vx - vertices[i][0], ty: vy - vertices[i][1], i };
      }
    }
  }
  ghost.snapped = !!best;
  state.snapPoint = null;
  if (best) {
    ghost.x = best.tx; ghost.y = best.ty;
    state.snapPoint = { x: ghost.x + vertices[best.i][0], y: ghost.y + vertices[best.i][1] };
  }
}

function updateGhost() {
  state.ghost = null;
  state.snapPoint = null;
  if (!state.pointer.inside || state.menuOpen) return;
  if (state.held) {
    const ghost = { ...state.held, x: state.pointer.x, y: state.pointer.y };
    snapGhost(ghost);
    state.ghost = ghost;
    return;
  }
  const def = T.defFor(state.tool);
  if (!def || def.action) return;
  const ghost = { name: state.tool, x: state.pointer.x, y: state.pointer.y, a: state.angle, c: 0, lanes: state.laneCount };
  snapGhost(ghost);
  state.ghost = ghost;
}

function drawPiece(context, piece) {
  const def = T.defFor(piece.name);
  if (!def) return;
  const base = tileFor(piece);
  if (!base) return;
  context.save();
  context.translate(piece.x, piece.y);
  context.rotate((piece.a || 0) * RAD);
  if (piece.mirror) context.scale(1, -1);
  context.drawImage(base, -def.w / 2, -def.h / 2, def.w, def.h);
  context.restore();
}

function drawTargetRing(piece, color) {
  const def = T.defFor(piece.name);
  if (!def) return;
  const radius = Math.max(def.w, def.h) * 0.5 + 6;
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = 1.7; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.arc(piece.x, piece.y, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function render() {
  if (!ctx || !state.worldW) return;
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  ctx.clearRect(0, 0, state.worldW, state.worldH);
  for (const piece of state.pieces) drawPiece(ctx, piece);
  if (state.menuOpen) {
    const target = state.pieces.find((piece) => piece.id === state.contextId);
    if (target) drawTargetRing(target, '#0d8faa');
  }
  if (state.ghost) {
    ctx.save();
    ctx.globalAlpha = state.held ? 0.84 : 0.74;
    drawPiece(ctx, state.ghost);
    ctx.restore();
    if (state.ghost.snapped && state.snapPoint) {
      ctx.save();
      ctx.beginPath(); ctx.arc(state.snapPoint.x, state.snapPoint.y, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fbfcfd'; ctx.fill();
      ctx.strokeStyle = '#0b8ca8'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();
    }
  }
  els.canvas.style.cursor = state.held ? 'grabbing' : (state.menuOpen ? 'default' : 'crosshair');
}

function afterEdit() {
  for (const piece of state.pieces) cache.set(cacheKey(piece), tileFor(piece));
  updateGhost();
  updateHud();
  render();
}

function placeGhost() {
  if (!state.ghost) return;
  const ghost = state.ghost;
  if (state.held) {
    state.pieces.push({ ...state.held, x: ghost.x, y: ghost.y, a: state.angle });
    state.held = null;
  } else {
    pushHistory();
    state.pieces.push({ id: nextPieceId++, name: ghost.name, x: ghost.x, y: ghost.y, a: state.angle, c: 0, lanes: state.laneCount });
  }
  afterEdit();
}

function selectTool(id) {
  if (!T.defFor(id)) return;
  if (state.held) cancelHeld();
  state.tool = id;
  syncSelection();
  updateGhost();
  render();
}

function rotate(direction) {
  state.angle = ((state.angle + direction * 45) % 360 + 360) % 360;
  if (state.held) state.held.a = state.angle;
  updateGhost();
  render();
}

function undo() {
  if (state.held) {
    state.pieces = state.history.pop() || state.pieces;
    state.held = null;
    state.future = [];
  } else if (state.history.length) {
    state.future.push(state.pieces.map((piece) => ({ ...piece })));
    if (state.future.length > 80) state.future.shift();
    state.pieces = state.history.pop();
  } else {
    return;
  }
  if (!state.pieces.length) state.angle = 0;
  afterEdit();
}

function redo() {
  if (state.held || !state.future.length) return;
  state.history.push(state.pieces.map((piece) => ({ ...piece })));
  state.pieces = state.future.pop();
  afterEdit();
}

function cancelHeld() {
  if (!state.held) return;
  state.pieces = state.history.pop() || state.pieces;
  state.held = null;
  afterEdit();
}

/* Right-click piece menu replaces the old persistent edit toolbar. */
function openPieceMenu(piece, clientX, clientY) {
  const def = T.defFor(piece.name);
  if (!def) return;
  state.contextId = piece.id;
  state.menuOpen = true;
  state.ghost = null;
  state.snapPoint = null;
  els.menuLabel.textContent = t('tool.' + piece.name);
  els.menuSwatch.style.background = T.toneFor(def, piece.c || 0).b;
  const colorButton = $('[data-piece-action="color"]', els.pieceMenu);
  if (colorButton) colorButton.disabled = T.colorCount(def) < 2;
  els.pieceMenu.hidden = false;
  els.pieceMenu.style.left = '0px';
  els.pieceMenu.style.top = '0px';
  const box = els.pieceMenu.getBoundingClientRect();
  els.pieceMenu.style.left = `${clamp(clientX + 2, 8, Math.max(8, window.innerWidth - box.width - 8))}px`;
  els.pieceMenu.style.top = `${clamp(clientY + 2, 8, Math.max(8, window.innerHeight - box.height - 8))}px`;
  updateGhost();
  render();
  const first = $('.piece-menu-item:not([disabled])', els.pieceMenu);
  if (first) first.focus({ preventScroll: true });
}

function closePieceMenu(redraw = true) {
  if (!state.menuOpen && els.pieceMenu.hidden) return;
  els.pieceMenu.hidden = true;
  state.menuOpen = false;
  state.contextId = null;
  if (redraw) { updateGhost(); render(); }
}

function handlePieceAction(action) {
  const piece = state.pieces.find((item) => item.id === state.contextId);
  if (!piece) { closePieceMenu(); return; }
  if (action === 'move') {
    pushHistory();
    state.held = { ...piece };
    state.pieces = state.pieces.filter((item) => item !== piece);
    state.angle = piece.a || 0;
    closePieceMenu(false);
    afterEdit();
    els.canvas.focus({ preventScroll: true });
    return;
  }
  if (action === 'rotate') {
    pushHistory();
    piece.a = ((piece.a || 0) + 45) % 360;
    closePieceMenu(false);
    afterEdit();
  } else if (action === 'delete') {
    pushHistory();
    state.pieces = state.pieces.filter((item) => item !== piece);
    closePieceMenu(false);
    afterEdit();
  } else if (action === 'color') {
    const def = T.defFor(piece.name);
    if (def && T.colorCount(def) > 1) {
      pushHistory();
      piece.c = ((piece.c || 0) + 1) % T.colorCount(def);
      closePieceMenu(false);
      afterEdit();
    } else {
      closePieceMenu();
    }
  } else {
    return;
  }
  els.canvas.focus({ preventScroll: true });
}

function handleCanvasClick(event) {
  const point = pointerFromEvent(event);
  state.pointer.x = point.x; state.pointer.y = point.y; state.pointer.inside = true;
  if (suppressCanvasClick) { suppressCanvasClick = false; return; }
  updateGhost();
  updateCoords();
  if (state.held) { placeGhost(); return; }
  placeGhost();
}

function updateCanvasSize(width, height) {
  state.worldW = Math.round(clamp(width, 300, 2400));
  state.worldH = Math.round(clamp(height, 300, 1800));
  state.dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  els.canvas.width = Math.round(state.worldW * state.dpr);
  els.canvas.height = Math.round(state.worldH * state.dpr);
  els.canvas.style.width = Math.round(state.worldW * state.zoom) + 'px';
  els.canvas.style.height = Math.round(state.worldH * state.zoom) + 'px';
  ctx = els.canvas.getContext('2d');
  render();
  syncZoomUi();
}

function syncZoomUi() {
  const label = Math.round(state.zoom * 100) + '%';
  if (els.ribbonZoomValue) els.ribbonZoomValue.textContent = label;
  for (const output of $$('[data-ribbon-zoom-value]')) output.textContent = label;
}

function setPlanZoom(value) {
  state.zoom = Math.round(clamp(value, .5, 2) * 10) / 10;
  if (!els.canvas) return;
  els.canvas.style.width = Math.round(state.worldW * state.zoom) + 'px';
  els.canvas.style.height = Math.round(state.worldH * state.zoom) + 'px';
  syncZoomUi();
}

function defaultArea() {
  const innerW = els.scroll.clientWidth - 24;
  const innerH = els.scroll.clientHeight - 24;
  return { w: Math.max(300, Math.floor(innerW)), h: Math.max(400, Math.floor(innerH)) };
}

function resetAreaToViewport() {
  const area = defaultArea();
  updateCanvasSize(area.w, area.h);
}

function fitArea(recordHistory = true) {
  if (!state.pieces.length) return;
  const pieces = state.pieces;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const piece of pieces) {
    const def = T.defFor(piece.name);
    if (!def) continue;
    const ext = Math.max(def.w, def.h) / 2 + 3;
    minX = Math.min(minX, piece.x - ext); minY = Math.min(minY, piece.y - ext);
    maxX = Math.max(maxX, piece.x + ext); maxY = Math.max(maxY, piece.y + ext);
  }
  if (!Number.isFinite(minX)) return;
  if (recordHistory) pushHistory();
  const dx = 90 - minX, dy = 90 - minY;
  for (const piece of pieces) { piece.x += dx; piece.y += dy; }
  state.pointer.inside = false; state.ghost = null;
  updateCanvasSize(Math.max(300, Math.ceil(maxX + dx + 90)), Math.max(300, Math.ceil(maxY + dy + 90)));
  updateHud();
  if (els.scroll) els.scroll.scrollTo({ left: 0, top: 0 });
}

function resizeArea(delta) {
  state.pointer.inside = false; state.ghost = null;
  updateCanvasSize(state.worldW + delta, state.worldH + delta);
}

function clearTrack() {
  if (!state.pieces.length && !state.held) return;
  if (!window.confirm(t('confirm.reset'))) return;
  if (state.menuOpen) closePieceMenu(false);
  state.pieces = []; state.history = []; state.future = []; state.held = null; state.ghost = null; state.angle = 0;
  state.pointer.inside = false;
  resetAreaToViewport();
  syncSelection(); updateHud();
}

function setLaneCount(next) {
  if (next !== 3 && next !== 5) return;
  if (next === state.laneCount) return;
  if ((state.pieces.length || state.held) && !window.confirm(t('confirm.lane'))) return;
  if (state.menuOpen) closePieceMenu(false);
  state.laneCount = next;
  state.pieces = []; state.history = []; state.future = []; state.held = null; state.ghost = null; state.angle = 0;
  state.tool = next === 5 ? 'Str6' : 'Str1';
  state.pointer.inside = false;
  cache = new Map();
  syncLaneButtons();
  renderToolLists();
  resetAreaToViewport();
  updateHud();
  render();
}

/* ─────────────────────────────────────────────────────────────────────────────
   Random complete circuit generator
   A weighted depth-first walk builds a simple orthogonal polygon (every
   non-corner lattice point becomes a straight, every bend a corner piece).
   Straight runs are then tiled with quarter/half/three-quarter/full straights
   and populated with distinct challenge pieces. Every candidate is checked for
   at least three challenge spots in three different families. The resulting
   pieces snap port-for-port into one closed loop.
   ───────────────────────────────────────────────────────────────────────────── */
const LOOP_DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const RANDOM_PIECES = {
  3: { normal: { 1: 'Str1' }, special: { 1: ['Chi1', 'Bri1', 'Bri2'], 2: ['Lan1'] } },
  5: { normal: { 1: 'Str3', 2: 'Str4', 3: 'Str5', 4: 'Str6' }, special: { 1: ['Ban2', 'Bri3'], 2: ['Chi2', 'Lan4', 'Bri4'] } }
};

function loopDirectionBetween(a, b) {
  for (let i = 0; i < 4; i++) if (b[0] - a[0] === LOOP_DIRS[i][0] && b[1] - a[1] === LOOP_DIRS[i][1]) return i;
  return -1;
}

function randomLoopWalk(target, maxNodes = 30000) {
  for (let attempt = 0; attempt < 25; attempt++) {
    let nodes = 0;
    const path = [[0, 0]], seen = new Set(['0,0']);
    let found = null;
    function dfs(x, y, direction, steps) {
      if (found) return;
      if (++nodes > maxNodes) return;
      if (steps === target - 1) {
        if (Math.abs(x) + Math.abs(y) === 1) found = path.slice();
        return;
      }
      const remaining = target - steps, dist = Math.abs(x) + Math.abs(y);
      if (dist > remaining || ((remaining - dist) & 1)) return;
      const options = [];
      for (let i = 0; i < 4; i++) {
        const nx = x + LOOP_DIRS[i][0], ny = y + LOOP_DIRS[i][1];
        if ((nx === 0 && ny === 0) || seen.has(nx + ',' + ny)) continue;
        // Prefer continuing straight so the result reads as a real track with
        // straights between corners instead of a noisy lattice scribble.
        const weight = direction < 0 ? 1 : (i === direction ? 0.72 : 0.14);
        options.push([i, weight]);
      }
      while (options.length) {
        let total = options.reduce((sum, item) => sum + item[1], 0);
        let pick = Math.random() * total, index = 0;
        while (index < options.length - 1 && pick > options[index][1]) { pick -= options[index][1]; index++; }
        const d = options.splice(index, 1)[0][0];
        const nx = x + LOOP_DIRS[d][0], ny = y + LOOP_DIRS[d][1];
        path.push([nx, ny]); seen.add(nx + ',' + ny);
        dfs(nx, ny, d, steps + 1);
        if (found) return;
        path.pop(); seen.delete(nx + ',' + ny);
      }
    }
    dfs(0, 0, -1, 0);
    if (found) return found;
  }
  return null;
}

function loopStats(path) {
  const length = path.length;
  let turns = 0, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, area2 = 0;
  for (let i = 0; i < length; i++) {
    const prev = path[(i - 1 + length) % length], point = path[i], next = path[(i + 1) % length];
    if (loopDirectionBetween(prev, point) !== loopDirectionBetween(point, next)) turns++;
    minX = Math.min(minX, point[0]); maxX = Math.max(maxX, point[0]);
    minY = Math.min(minY, point[1]); maxY = Math.max(maxY, point[1]);
    area2 += point[0] * next[1] - next[0] * point[1];
  }
  return { turns, straight: length - turns, width: maxX - minX + 1, height: maxY - minY + 1, area: Math.abs(area2) / 2 };
}

function loopRuns(path) {
  const length = path.length, corners = [];
  for (let i = 0; i < length; i++) {
    const prev = path[(i - 1 + length) % length], point = path[i], next = path[(i + 1) % length];
    if (loopDirectionBetween(prev, point) !== loopDirectionBetween(point, next)) corners.push(i);
  }
  const runs = [];
  for (let k = 0; k < corners.length; k++) {
    const a = corners[k], b = corners[(k + 1) % corners.length], idx = [];
    let j = (a + 1) % length;
    while (j !== b) { idx.push(j); j = (j + 1) % length; }
    // Keep one (possibly empty) run per corner so random-plan ordering can
    // interleave corner → run → corner correctly.
    runs.push(idx);
  }
  return { runs, corners };
}

function tokenizeLoop(path, laneCount) {
  const length = path.length, { runs, corners } = loopRuns(path), pool = RANDOM_PIECES[laneCount], tokens = [], used = new Set(), runTokenLists = [];
  for (const cornerIndex of corners) {
    const prev = path[(cornerIndex - 1 + length) % length], cur = path[cornerIndex], next = path[(cornerIndex + 1) % length];
    const incoming = loopDirectionBetween(prev, cur), outgoing = loopDirectionBetween(cur, next);
    let name = laneCount === 3 ? 'Cor1' : (Math.random() < 0.22 ? ['Cor4', 'Cor5'][Math.floor(Math.random() * 2)] : 'Cor3');
    tokens.push({
      name, x: cur[0] * 72, y: cur[1] * 72, a: incoming * 90,
      mirror: outgoing === (incoming + 3) % 4,
      special: laneCount === 5 && (name === 'Cor4' || name === 'Cor5')
    });
  }
  for (const run of runs) {
    const runTokens = [];
    let position = 0;
    while (position < run.length) {
      const remaining = run.length - position;
      let units = 1, name, special = false;
      if (Math.random() < 0.36) {
        const two = pool.special[2] && remaining >= 2 && Math.random() < 0.42;
        const list = two ? pool.special[2] : pool.special[1];
        const unused = list.filter((n) => !used.has(n));
        const choices = unused.length ? unused : list;
        name = choices[Math.floor(Math.random() * choices.length)];
        units = two ? 2 : 1; used.add(name); special = true;
      } else {
        const maxUnits = laneCount === 3 ? 1 : Math.min(4, remaining);
        units = 1 + Math.floor(Math.random() * maxUnits);
        name = pool.normal[units];
      }
      let cx = 0, cy = 0;
      for (let k = 0; k < units; k++) { const idx = run[position + k]; cx += path[idx][0]; cy += path[idx][1]; }
      const first = run[position], prev = path[(first - 1 + length) % length], cur = path[first];
      const token = {
        name, x: cx / units * 72, y: cy / units * 72, a: loopDirectionBetween(prev, cur) * 90,
        special, units
      };
      tokens.push(token); runTokens.push(token);
      position += units;
    }
    runTokenLists.push(runTokens);
  }
  if (laneCount === 3) {
    const startCandidates = tokens.filter((token) => token.name === 'Str1' && !token.special);
    if (!startCandidates.length) return [];
    startCandidates[Math.floor(Math.random() * startCandidates.length)].name = 'Str2';
  } else {
    // Every random circuit needs a visible start line. The five-lane variant
    // replaces one normal half-straight token so its length stays unchanged.
    const startCandidates = tokens.filter((token) => token.name === 'Str4' && !token.special);
    if (!startCandidates.length) return [];
    startCandidates[Math.floor(Math.random() * startCandidates.length)].name = 'Start5';
  }
  // Restore travelling order: corner, following straight run, next corner…
  const ordered = [];
  for (let k = 0; k < corners.length; k++) ordered.push(tokens[k], ...runTokenLists[k]);
  // Pieces that launch a Mini 4WD into the air need a landing strip. Never
  // follow any ramp/jump/bridge/bank with a bend: require two straight tokens.
  const straightNames = new Set(['Str1', 'Str2', 'Str3', 'Str4', 'Str5', 'Str6', 'Start5']);
  const airborne = new Set(['Bri1', 'Ban1', 'Bri2', 'Bri3', 'Bri4', 'Ban2']);
  for (let i = 0; i < ordered.length; i++) {
    if (!airborne.has(ordered[i].name)) continue;
    for (let step = 1; step <= 2; step++) {
      if (!straightNames.has(ordered[(i + step) % ordered.length].name)) return [];
    }
  }
  return ordered;
}

function buildRandomCircuit(laneCount) {
  for (let attempt = 0; attempt < 120; attempt++) {
    const target = [26, 28, 30, 32][Math.floor(Math.random() * 4)];
    const path = randomLoopWalk(target);
    if (!path) continue;
    const info = loopStats(path);
    if (info.turns < 6 || info.turns > 10 || info.straight < 12 || info.width < 5 || info.height < 4 || info.area / (info.width * info.height) < 0.30) continue;
    for (let tries = 0; tries < 30; tries++) {
      const tokens = tokenizeLoop(path, laneCount);
      if (!tokens.length) continue;
      const specials = tokens.filter((token) => token.special);
      const distinct = new Set(specials.map((token) => token.name));
      const starts = tokens.filter((token) => token.name === 'Str2' || token.name === 'Start5').length;
      if (specials.length >= 3 && distinct.size >= 3 && starts === 1) return { path, info, tokens, specials: specials.length, distinct: [...distinct] };
    }
  }
  return null;
}

/** Every generated connector must be shared by exactly two pieces. */
function validateLoop(pieces = state.pieces, tolerance = 1.5) {
  if (!pieces.length) return false;
  const ends = [];
  for (const piece of pieces) {
    const points = T.worldVertices(piece);
    if (points.length !== 2) return false;
    ends.push(...points.map(([x, y]) => ({ x, y, partner: false })));
  }
  for (let i = 0; i < ends.length; i++) {
    let matches = 0;
    for (let j = 0; j < ends.length; j++) {
      if (i === j) continue;
      if (Math.hypot(ends[i].x - ends[j].x, ends[i].y - ends[j].y) <= tolerance) matches++;
    }
    if (matches !== 1) return false;
    ends[i].partner = true;
  }
  return ends.every((end) => end.partner);
}

function generateRandomTrack() {
  if ((state.pieces.length || state.held) && !window.confirm(t('confirm.random'))) return;
  const result = buildRandomCircuit(state.laneCount);
  if (!result) { showToast(t('random.failed')); return; }
  if (state.menuOpen) closePieceMenu(false);
  pushHistory();
  state.held = null; state.ghost = null; state.snapPoint = null; state.pointer.inside = false;
  state.pieces = result.tokens.map((token) => ({
    id: nextPieceId++, name: token.name, x: token.x, y: token.y, a: token.a,
    c: 0, lanes: state.laneCount, mirror: !!token.mirror
  }));
  fitArea(false);
  const info = trackMetrics();
  showToast(t('random.toast', { 0: state.pieces.length, 1: info.length.toFixed(2), 2: state.pieces.filter(isChallengePiece).length }));
  els.canvas.focus({ preventScroll: true });
}

/* ─────────────────────────────────────────────────────────────────────────────
   Final 3D review
   ───────────────────────────────────────────────────────────────────────────── */
const CORE_BY_NAME = {
  Str1: 'straight', Cor1: 'curve', Lan1: 'lanechange', Chi1: 'wave', Str2: 'start', Bri1: 'hump', Ban1: 'slope', Bri2: 'hump', Lan2: 'lanechange', Start5: 'start',
  Str3: 'straight', Str4: 'straight', Str5: 'straight', Str6: 'straight', Cor2: 'curve', Cor3: 'curve', Cor4: 'curve', Cor5: 'curve', Lan4: 'lanechange', Lan3: 'lanechange', Chi2: 'wave', Bri3: 'hump', Bri4: 'hump', Ban2: 'bankstraight'
};
const TAMIYA_MODEL_PAINT = {
  red: { color: '#ee8178', side: '#872d2b', top: '#fff0ec' },
  white: { color: '#edf3f8', side: '#52697b', top: '#ffffff' },
  blue: { color: '#7fb8ec', side: '#1a4c77', top: '#e8f5ff' }
};
// Interwoven lane-changers keep their original 96lou artwork as an extruded
// perspective top texture so their actual crossover geometry matches the plan.
const ARTWORK_PIECES = new Set(['Lan1', 'Lan2', 'Lan3', 'Lan4']);

/**
 * The 2D editor is deliberately freeform. This translates its plan into the
 * nearest cell-based silver 3D vocabulary from track-core: long straight-like
 * runs expand into consecutive cells, while corners and stylised pieces use
 * their nearest equivalent solid form.
 */
function piecesFor3D() {
  if (!state.pieces.length) return [];
  const unit = T.unitFor(state.laneCount);
  const origin = state.pieces[0];
  const out = [];
  let sequence = 0;
  for (const piece of state.pieces) {
    const def = T.defFor(piece.name);
    if (!def) continue;
    const coreType = CORE_BY_NAME[piece.name] || 'straight';
    const rot = ((Math.round((piece.a || 0) / 90) % 4) + 4) % 4;
    const rx = (piece.x - origin.x) / unit, ry = (piece.y - origin.y) / unit;
    const along = rot * 90;
    const c = Math.cos(along * RAD), s = Math.sin(along * RAD);
    const span = def.kind === 'curve' ? 1 : Math.max(0.15, def.w / unit);
    const colorway = T.paletteFor(piece.name, piece.c || 0);
    const hasArt = ARTWORK_PIECES.has(piece.name);
    out.push({
      id: 't' + (sequence++), type: coreType,
      x: Number(rx.toFixed(3)), y: Number(ry.toFixed(3)), rot, mirror: !!piece.mirror,
      span: Number(span.toFixed(4)),
      paint: colorway ? TAMIYA_MODEL_PAINT[colorway] : undefined,
      art: hasArt ? piece.name + '.' + (piece.c || 0) : undefined,
      artName: hasArt ? piece.name : undefined, artColor: hasArt ? (piece.c || 0) : undefined,
      artW: hasArt ? Number((def.w / unit).toFixed(4)) : undefined,
      artH: hasArt ? Number((def.h / unit).toFixed(4)) : undefined,
      incline: piece.name === 'Ban1' ? 20 : undefined
    });
  }
  return out;
}

function stopAuto() {
  autoActive = false;
  if (autoRaf) cancelAnimationFrame(autoRaf);
  autoRaf = 0; autoLast = 0;
  if (els.auto) { els.auto.setAttribute('aria-pressed', 'false'); els.auto.textContent = t('finish.auto'); }
}

function initFinishScene() {
  if (scene) return;
  const canvas = els.finishCanvas;
  scene = M.createScene(canvas, { yaw: -0.62, pitch: 0.64 });
  let drag = null;
  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    try { canvas.setPointerCapture(event.pointerId); } catch (err) { /* ignore */ }
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    drag.x = event.clientX; drag.y = event.clientY;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
    drag.moved = true;
    scene.camera.yaw += dx * 0.008;
    scene.camera.pitch = clamp(scene.camera.pitch + dy * 0.006, 0.16, 1.3);
    scene.requestRender();
  });
  const endDrag = (event) => { if (drag && event.pointerId === drag.id) { drag = null; try { canvas.releasePointerCapture(event.pointerId); } catch (err) { /* ignore */ } } };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', (event) => { event.preventDefault(); scene.camera.zoom = clamp(scene.camera.zoom * Math.exp(-event.deltaY * 0.001), 0.55, 2.9); scene.requestRender(); }, { passive: false });
  canvas.addEventListener('keydown', (event) => {
    let used = true;
    if (event.key === 'ArrowLeft') scene.camera.yaw -= 0.13;
    else if (event.key === 'ArrowRight') scene.camera.yaw += 0.13;
    else if (event.key === 'ArrowUp') scene.camera.pitch = clamp(scene.camera.pitch + 0.08, 0.16, 1.3);
    else if (event.key === 'ArrowDown') scene.camera.pitch = clamp(scene.camera.pitch - 0.08, 0.16, 1.3);
    else if (event.key === '+' || event.key === '=') scene.camera.zoom = clamp(scene.camera.zoom * 1.16, 0.55, 2.9);
    else if (event.key === '-') scene.camera.zoom = clamp(scene.camera.zoom / 1.16, 0.55, 2.9);
    else if (event.key === 'Home' || event.key === '0') { scene.camera.yaw = -0.62; scene.camera.pitch = 0.64; scene.camera.zoom = 1; scene.fitView(); }
    else used = false;
    if (used) { event.preventDefault(); event.stopPropagation(); scene.requestRender(); }
  });
  $('#viewer-reset').addEventListener('click', () => { scene.camera.yaw = -0.62; scene.camera.pitch = 0.64; scene.camera.zoom = 1; scene.fitView(); scene.requestRender(); });
  $('#viewer-zoom-in').addEventListener('click', () => { scene.camera.zoom = clamp(scene.camera.zoom * 1.18, 0.55, 2.9); scene.requestRender(); });
  $('#viewer-zoom-out').addEventListener('click', () => { scene.camera.zoom = clamp(scene.camera.zoom / 1.18, 0.55, 2.9); scene.requestRender(); });
  els.auto.addEventListener('click', () => {
    autoActive = !autoActive;
    els.auto.setAttribute('aria-pressed', String(autoActive));
    els.auto.textContent = autoActive ? t('finish.pause') : t('finish.auto');
    autoLast = 0;
    if (autoActive && !autoRaf) autoRaf = requestAnimationFrame(spin);
  });
  function spin(timestamp) {
    autoRaf = 0;
    if (!autoActive) return;
    if (!autoLast) autoLast = timestamp;
    const delta = Math.min(50, timestamp - autoLast); autoLast = timestamp;
    scene.camera.yaw += delta * 0.00028;
    scene.requestRender();
    autoRaf = requestAnimationFrame(spin);
  }
}

function openFinish() {
  if (!state.pieces.length) return;
  clearTimeout(toastTimer);
  els.toast.hidden = true;
  if (state.menuOpen) closePieceMenu(false);
  if (state.held) cancelHeld();
  state.pointer.inside = false; state.ghost = null; state.snapPoint = null;
  render();
  initFinishScene();
  els.finishView.hidden = false;
  els.app.inert = true;
  els.topbar.inert = true;
  els.finishView.inert = false;
  stopAuto();
  const info = trackMetrics();
  els.finishSubtitle.textContent = t('finish.subtitle', { 0: state.laneCount, 1: state.pieces.length, 2: info.length.toFixed(2) });
  const modelPieces = piecesFor3D();
  const artLibrary = {};
  for (const p of modelPieces) if (p.art && !artLibrary[p.art]) artLibrary[p.art] = T.artworkDataUrl(p.artName, p.artColor);
  scene.setArtLibrary(artLibrary);
  scene.setPieces(modelPieces, state.laneCount);
  scene.camera.yaw = -0.62; scene.camera.pitch = 0.64; scene.camera.zoom = 1;
  scene.resize();
  scene.fitView();
  scene.requestRender();
  window.setTimeout(() => { try { els.finishCanvas.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }, 30);
}

function closeFinish() {
  if (els.finishView.hidden) return;
  stopAuto();
  els.finishView.hidden = true;
  els.app.inert = false;
  els.topbar.inert = false;
  if (state.pieces.length) { state.tool = state.tool; }
  render();
  try { els.finish.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
}

/* ─────────────────────────────────────────────────────────────────────────────
   Single-file HTML export (shares the final 3D vocabulary)
   ───────────────────────────────────────────────────────────────────────────── */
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
  if (!state.pieces.length) throw new Error('There is no track to export.');
  const coreSource = await getCoreSource();
  const info = trackMetrics();
  const modelPieces = piecesFor3D();
  const artLibrary = {};
  for (const p of modelPieces) if (p.art && !artLibrary[p.art]) artLibrary[p.art] = T.artworkDataUrl(p.artName, p.artColor);
  const config = {
    lang: currentLanguage.bcp47,
    laneCount: state.laneCount,
    pieces: modelPieces.map((p) => ({ type: p.type, x: p.x, y: p.y, rot: p.rot, mirror: !!p.mirror, span: p.span, paint: p.paint, art: p.art, artW: p.artW, artH: p.artH, incline: p.incline })),
    artLibrary,
    title: t('finish.modelTitle'),
    subtitle: t('finish.subtitle', { 0: state.laneCount, 1: state.pieces.length, 2: info.length.toFixed(2) }),
    kicker: 'MINI 4WD LAB · TRACK LAB · 3D',
    hint: t('finish.hint'),
    footer: t('finish.footer'),
    reset: t('finish.reset'),
    auto: t('finish.auto'),
    pause: t('finish.pause'),
    label: t('finish.stageLabel')
  };
  const safeCore = coreSource.replace(/<\/script/gi, '<\\/script');
  const runtime = `(${offlineViewerMain.toString()})(${JSON.stringify(config).replace(/</g, '\\u003c')});`;
  return `<!doctype html>
<html lang="${esc(config.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#172632">
<title>${esc(config.title)} — Mini 4WD Lab</title>
<style>${offlineStyle}</style>
</head>
<body>
<main class="viewer-shell">
<header class="viewer-head">
  <div class="viewer-kicker" id="viewer-kicker">${esc(config.kicker)}</div>
  <h1 id="viewer-title">${esc(config.title)}</h1>
  <p class="viewer-sub" id="viewer-subtitle">${esc(config.subtitle)}</p>
</header>
<div class="viewer-stage"><canvas id="track-canvas" tabindex="0" role="img" aria-label="${esc(config.label)}"></canvas></div>
<div class="viewer-controls" role="group" aria-label="${esc(t('finish.controlsLabel'))}">
  <button type="button" id="viewer-zoom-out" aria-label="${esc(t('finish.zoomOut'))}">−</button>
  <button type="button" id="viewer-zoom-in" aria-label="${esc(t('finish.zoomIn'))}">+</button>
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
  if (!state.pieces.length) return;
  els.export.disabled = true;
  try {
    const html = await buildOfflineHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `mini4wd-${state.laneCount}lane-track-3d.html`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(t('finish.exported'));
  } catch (err) {
    console.error('Offline export failed', err);
    showToast(t('finish.exportFailed'));
  } finally {
    els.export.disabled = false;
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   Events and bootstrap
   ───────────────────────────────────────────────────────────────────────────── */
function handleKeydown(event) {
  if (els.helpDialog.open) return;
  if (state.menuOpen) {
    if (event.key === 'Escape') { event.preventDefault(); closePieceMenu(); els.canvas.focus({ preventScroll: true }); }
    return;
  }
  if (!els.finishView.hidden) {
    if (event.key === 'Escape') { event.preventDefault(); closeFinish(); }
    return;
  }
  const target = event.target;
  if (target && target.closest && target.closest('select, textarea')) return;
  if (target && target.tagName === 'INPUT' && target.type !== 'radio') return;
  if ((event.ctrlKey || event.metaKey) && (event.key.toLowerCase() === 'y' || (event.shiftKey && event.key.toLowerCase() === 'z'))) { event.preventDefault(); redo(); return; }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); undo(); return; }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  let used = true;
  if (/^[1-9]$/.test(key)) {
    const group = T.toolsFor(state.laneCount).filter((def) => def.key === key);
    if (!group.length) used = false;
    else {
      const current = group.findIndex((def) => def.id === state.tool);
      selectTool(group[current >= 0 ? (current + 1) % group.length : 0].id);
    }
  } else if (key === 'z') rotate(-1);
  else if (key === 'x') rotate(1);
  else if (key === 'r' || key === 'backspace' || key === 'delete') undo();
  else if (key === 'n' || key === '-') resizeArea(-100);
  else if (key === 'm' || key === '+' || key === '=') resizeArea(100);
  else if (key === 'escape') { if (state.held) cancelHeld(); else used = false; }
  else used = false;
  if (used) event.preventDefault();
}

/* Office-style ribbon: tabs, grouped commands and the File dropdown. */
function closeRibbonMenus() {
  if (!els.ribbonFileMenu) return;
  els.ribbonFileMenu.hidden = true;
  els.ribbonFileButton.setAttribute('aria-expanded', 'false');
}

function activateRibbonTab(name, focus) {
  for (const tab of $$('.ribbon-tab', els.ribbon)) {
    const active = tab.dataset.ribbonTab === name;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    const panel = $('#' + tab.getAttribute('aria-controls'));
    if (panel) panel.hidden = !active;
    if (active && focus) tab.focus();
  }
  closeRibbonMenus();
}

function syncRibbon() {
  if (!els.ribbonUndo) return;
  els.ribbonUndo.disabled = !state.history.length && !state.held;
  els.ribbonRedo.disabled = !state.future.length || !!state.held;
  const hasWork = state.pieces.length > 0 || !!state.held;
  for (const button of $$('[data-ribbon-command="finish-3d"]', els.ribbon)) button.disabled = !state.pieces.length;
  for (const button of $$('[data-ribbon-command="clear-track"], [data-ribbon-command="fit-area"]', els.ribbon)) button.disabled = !hasWork;
}

function runRibbonCommand(command) {
  closeRibbonMenus();
  if (command === 'undo') undo();
  else if (command === 'redo') redo();
  else if (command === 'rotate-cw') rotate(1);
  else if (command === 'fit-area') { if (state.pieces.length || state.held) fitArea(); }
  else if (command === 'resize-up') resizeArea(100);
  else if (command === 'resize-down') resizeArea(-100);
  else if (command === 'zoom-in') setPlanZoom(state.zoom + .1);
  else if (command === 'zoom-out') setPlanZoom(state.zoom - .1);
  else if (command === 'clear-track') clearTrack();
  else if (command === 'random-track') generateRandomTrack();
  else if (command === 'finish-3d') { if (state.pieces.length) openFinish(); }
  else if (command === 'help') els.helpDialog.showModal();
}

function bindEvents() {
  els.ribbon.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-ribbon-tab]');
    if (tab) { activateRibbonTab(tab.dataset.ribbonTab); return; }
    const lane = event.target.closest('[data-ribbon-lanes]');
    if (lane) { setLaneCount(Number(lane.dataset.ribbonLanes)); return; }
    const command = event.target.closest('[data-ribbon-command]');
    if (command && !command.disabled) runRibbonCommand(command.dataset.ribbonCommand);
  });
  els.ribbonFileButton.addEventListener('click', () => {
    const open = els.ribbonFileMenu.hidden;
    els.ribbonFileMenu.hidden = !open;
    els.ribbonFileButton.setAttribute('aria-expanded', String(open));
    if (open) { const first = $('.ribbon-menu-item:not(:disabled)', els.ribbonFileMenu); if (first) first.focus({ preventScroll: true }); }
  });
  els.ribbon.addEventListener('keydown', (event) => {
    if (event.target.matches('.ribbon-tab') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      const tabs = $$('.ribbon-tab', els.ribbon);
      const current = tabs.indexOf(event.target);
      let next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      event.preventDefault(); activateRibbonTab(tabs[next].dataset.ribbonTab, true);
    }
  });
  els.ribbonFileMenu.addEventListener('keydown', (event) => {
    const items = $$('.ribbon-menu-item:not(:disabled)', els.ribbonFileMenu);
    const current = items.indexOf(document.activeElement);
    let target = null;
    if (event.key === 'ArrowDown') target = items[(current + 1 + items.length) % items.length];
    else if (event.key === 'ArrowUp') target = items[(current - 1 + items.length) % items.length];
    else if (event.key === 'Home') target = items[0];
    else if (event.key === 'End') target = items[items.length - 1];
    else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeRibbonMenus(); els.ribbonFileButton.focus({ preventScroll: true }); return; }
    else if (event.key === 'Tab') { closeRibbonMenus(); return; }
    if (target) { event.preventDefault(); target.focus({ preventScroll: true }); }
  });
  document.addEventListener('pointerdown', (event) => {
    if (event.target.closest && event.target.closest('.ribbon-file-wrap')) return;
    closeRibbonMenus();
  });
  els.trackTools.addEventListener('change', (event) => { if (event.target.matches('input[type="radio"]')) selectTool(event.target.value); });
  for (const button of $$('.lane-choice')) button.addEventListener('click', () => setLaneCount(Number(button.dataset.lanes)));
  els.language.addEventListener('change', () => setLocale(els.language.value, { persist: true }));
  els.reset.addEventListener('click', clearTrack);
  els.fit.addEventListener('click', fitArea);
  els.random.addEventListener('click', generateRandomTrack);
  els.finish.addEventListener('click', openFinish);
  els.finishBack.addEventListener('click', closeFinish);
  els.export.addEventListener('click', downloadOffline);
  els.helpButton.addEventListener('click', () => { els.helpDialog.showModal(); });
  els.helpDone.addEventListener('click', () => els.helpDialog.close());
  els.helpClose.addEventListener('click', () => els.helpDialog.close());
  els.helpDialog.addEventListener('click', (event) => { if (event.target === els.helpDialog) els.helpDialog.close(); });
  els.pieceMenu.addEventListener('click', (event) => {
    const item = event.target.closest('[data-piece-action]');
    if (item && !item.disabled) handlePieceAction(item.dataset.pieceAction);
  });
  els.pieceMenu.addEventListener('keydown', (event) => {
    const items = $$('.piece-menu-item:not([disabled])', els.pieceMenu);
    const current = items.indexOf(document.activeElement);
    let target = null;
    if (event.key === 'ArrowDown') target = items[(current + 1 + items.length) % items.length];
    else if (event.key === 'ArrowUp') target = items[(current - 1 + items.length) % items.length];
    else if (event.key === 'Home') target = items[0];
    else if (event.key === 'End') target = items[items.length - 1];
    else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closePieceMenu(); els.canvas.focus({ preventScroll: true }); return; }
    else if (event.key === 'Tab') { closePieceMenu(); return; }
    if (target) { event.preventDefault(); event.stopPropagation(); target.focus({ preventScroll: true }); }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!state.menuOpen) return;
    if (event.target.closest && event.target.closest('#piece-menu')) return;
    const onCanvas = event.target === els.canvas && event.button === 0;
    closePieceMenu();
    if (onCanvas) suppressCanvasClick = true;
  }, true);

  els.canvas.addEventListener('pointermove', (event) => {
    const point = pointerFromEvent(event);
    state.pointer.x = point.x; state.pointer.y = point.y; state.pointer.inside = true;
    updateCoords();
    updateGhost();
    render();
  });
  els.canvas.addEventListener('pointerenter', (event) => {
    const point = pointerFromEvent(event);
    state.pointer.x = point.x; state.pointer.y = point.y; state.pointer.inside = true;
    updateCoords();
    updateGhost();
    render();
  });
  els.canvas.addEventListener('pointerleave', () => {
    state.pointer.inside = false; state.ghost = null; state.snapPoint = null;
    render();
  });
  els.canvas.addEventListener('pointerdown', () => { try { els.canvas.focus({ preventScroll: true }); } catch (err) { /* ignore */ } });
  els.canvas.addEventListener('click', handleCanvasClick);
  els.canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    if (state.held) return;
    const point = pointerFromEvent(event);
    state.pointer.x = point.x; state.pointer.y = point.y; state.pointer.inside = true;
    updateCoords();
    closePieceMenu(false);
    const hit = findHit();
    if (!hit) { updateGhost(); render(); return; }
    openPieceMenu(hit, event.clientX, event.clientY);
  });
  els.canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    rotate(event.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  document.addEventListener('keydown', handleKeydown);
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (!state.pieces.length && !state.held && els.finishView.hidden) resetAreaToViewport();
    }, 180);
  });
}

async function init() {
  els = {
    app: $('#editor-app'), topbar: $('.editor-topbar'),
    ribbon: $('#office-ribbon'), ribbonFileButton: $('#ribbon-file-button'), ribbonFileMenu: $('#ribbon-file-menu'), ribbonUndo: $('#ribbon-undo'), ribbonRedo: $('#ribbon-redo'), ribbonZoomValue: $('#ribbon-zoom-value'),
    canvas: $('#editor-canvas'), scroll: $('#canvas-scroll'),
    coordsX: $('#coord-x'), coordsY: $('#coord-y'),
    trackTools: $('#track-tools'), modeBadge: $('#tool-mode-badge'),
    reset: $('#reset-track'), fit: $('#fit-track'), random: $('#random-track'), finish: $('#finish-button'),
    language: $('#track-language'), toast: $('#editor-toast'), toastText: $('#editor-toast-text'),
    emptyHint: $('#canvas-empty'), pieceCounts: $('#piece-counts'), lengthReadout: $('#length-readout'), hazardReadout: $('#hazard-readout'), liveStatus: $('#live-status'),
    pieceMenu: $('#piece-menu'), menuLabel: $('#piece-menu-label'), menuSwatch: $('#piece-menu-swatch'),
    helpButton: $('#help-button'), helpDialog: $('#help-dialog'), helpDone: $('#help-done'), helpClose: $('#help-close'),
    finishView: $('#finish-view'), finishBack: $('#finish-back'), export: $('#finish-export'), finishCanvas: $('#finish-canvas'), finishSubtitle: $('#finish-subtitle'),
    auto: $('#viewer-auto')
  };
  els.coordX = els.coordsX; els.coordY = els.coordsY;
  renderLanguageOptions();
  const initial = chooseLocale();
  state.locale = initial;
  currentLanguage = languageByCode(initial) || languageByCode(DEFAULT_LOCALE);
  messages = TRACK_EDITOR_TEXT[currentLanguage.code] || TRACK_EDITOR_TEXT.en;
  // The 96lou bitmaps are local files; wait for them before painting the rail.
  try {
    await T.loadTileSprites();
  } catch (err) {
    console.error('Tile artwork failed to load', err);
  }
  localizeInterface();
  syncLaneButtons();
  bindEvents();
  resetAreaToViewport();
  updateHud();
  render();
  window.__miniTrackEditor = {
    state: () => ({ ...state, pieces: state.pieces.map((piece) => ({ ...piece })), history: state.history.length, future: state.future.length, pointer: { ...state.pointer } }),
    add: (name, x, y, angle = 0, color = 0, mirror = false) => {
      if (!T.defFor(name)) return;
      state.pieces.push({ id: nextPieceId++, name, x, y, a: angle, c: color, lanes: state.laneCount, mirror });
      afterEdit();
    },
    openFinish, closeFinish, exportHtml: buildOfflineHtml, piecesFor3D,
    get scene() { return scene; },
    selectTool, rotate, undo, redo, setLaneCount, fitArea, render,
    generateRandomTrack, validateLoop: (pieces) => validateLoop(pieces || state.pieces), buildRandomCircuit
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { init().catch((err) => console.error('Track editor failed to start', err)); });
else init().catch((err) => console.error('Track editor failed to start', err));
