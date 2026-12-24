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

/* ─────────────────────────────────────────────────────────────────────────────
   Editor state
   ───────────────────────────────────────────────────────────────────────────── */
const state = {
  locale: DEFAULT_LOCALE,
  laneCount: 3,
  tool: 'Str1',
  angle: 0,
  pieces: [],
  history: [],
  held: null,
  ghost: null,
  snapPoint: null,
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
const ACTION_ICONS = {
  Move: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>',
  Delete: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
  Color: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><path d="M12 3.8a8.2 8.2 0 0 1 0 16.4Z" fill="currentColor" stroke="none"/></svg>'
};

function paintToolThumb(canvas, def) {
  const ratio = 2;
  canvas.width = 88; canvas.height = 60;
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);
  const base = T.createTileCanvas(def.id, 0, state.laneCount, ratio);
  if (base) {
    if (def.kind === 'curve') {
      // A quarter bend occupies one quadrant of its snapping box. Crop that
      // quadrant for the small tool icon so all lane arcs stay legible.
      const size = canvas.height - 4;
      g.drawImage(base, 0, base.height / 2, base.width / 2, base.height / 2, (canvas.width - size) / 2, 2, size, size);
    } else {
      g.drawImage(base, 2, 2, canvas.width - 4, canvas.height - 4);
    }
  }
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
  els.actionTools.innerHTML = T.ACTIONS.map((act) => (
    `<label class="tool-option" data-tool="${act.id}" title="${esc(t('tool.' + act.id))}">` +
    `<input type="radio" name="editor-tool" value="${act.id}" aria-label="${esc(t('tool.' + act.id))}">` +
    `<span class="action-icon">${ACTION_ICONS[act.id]}</span>` +
    `<kbd>${esc(act.key)}</kbd><span class="tool-label">${esc(t('tool.' + act.id))}</span></label>`
  )).join('');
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
  els.modeBadge.textContent = state.laneCount + 'L';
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
  els.emptyHint.hidden = n > 0 || !!state.held;
  els.finish.disabled = n === 0;
  els.reset.disabled = n === 0 && !state.held;
  els.fit.disabled = n === 0 && !state.held;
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
  const vertices = T.verticesOf(def).map(([x, y]) => T.rotatePoint(x, y, ghost.a || 0));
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
  if (!state.pointer.inside) return;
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
  context.save();
  context.translate(piece.x, piece.y);
  context.rotate((piece.a || 0) * RAD);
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
  const isEdit = state.tool === 'Move' || state.tool === 'Delete' || state.tool === 'Color';
  const hover = isEdit && !state.held ? findHit() : null;
  if (hover) drawTargetRing(hover, state.tool === 'Delete' ? '#b74b42' : '#0d8faa');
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
  els.canvas.style.cursor = state.held ? 'grabbing' : (state.tool === 'Delete' ? 'not-allowed' : (isEdit ? 'pointer' : 'crosshair'));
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
  } else if (state.history.length) {
    state.pieces = state.history.pop();
  } else {
    return;
  }
  if (!state.pieces.length) state.angle = 0;
  afterEdit();
}

function cancelHeld() {
  if (!state.held) return;
  state.pieces = state.history.pop() || state.pieces;
  state.held = null;
  afterEdit();
}

function handleCanvasClick(event) {
  const point = pointerFromEvent(event);
  state.pointer.x = point.x; state.pointer.y = point.y; state.pointer.inside = true;
  updateGhost();
  updateCoords();
  if (state.held) { placeGhost(); return; }
  if (state.tool === 'Move') {
    const hit = findHit();
    if (!hit) return;
    pushHistory();
    state.held = { ...hit };
    state.pieces = state.pieces.filter((piece) => piece !== hit);
    state.angle = hit.a || 0;
    afterEdit();
    return;
  }
  if (state.tool === 'Delete') {
    const hit = findHit();
    if (!hit) return;
    pushHistory();
    state.pieces = state.pieces.filter((piece) => piece !== hit);
    afterEdit();
    return;
  }
  if (state.tool === 'Color') {
    const hit = findHit();
    if (!hit) return;
    const def = T.defFor(hit.name);
    if (!def || def.tones.length < 2) return;
    pushHistory();
    hit.c = (hit.c + 1) % def.tones.length;
    afterEdit();
    return;
  }
  placeGhost();
}

function updateCanvasSize(width, height) {
  state.worldW = Math.round(clamp(width, 300, 2400));
  state.worldH = Math.round(clamp(height, 300, 1800));
  state.dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  els.canvas.width = Math.round(state.worldW * state.dpr);
  els.canvas.height = Math.round(state.worldH * state.dpr);
  els.canvas.style.width = state.worldW + 'px';
  els.canvas.style.height = state.worldH + 'px';
  ctx = els.canvas.getContext('2d');
  render();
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

function fitArea() {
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
  pushHistory();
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
  state.pieces = []; state.history = []; state.held = null; state.ghost = null; state.angle = 0;
  state.pointer.inside = false;
  resetAreaToViewport();
  syncSelection(); updateHud();
}

function setLaneCount(next) {
  if (next !== 3 && next !== 5) return;
  if (next === state.laneCount) return;
  if ((state.pieces.length || state.held) && !window.confirm(t('confirm.lane'))) return;
  state.laneCount = next;
  state.pieces = []; state.history = []; state.held = null; state.ghost = null; state.angle = 0;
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
   Final 3D review
   ───────────────────────────────────────────────────────────────────────────── */
const CORE_BY_NAME = {
  Str1: 'straight', Cor1: 'curve', Lan1: 'lanechange', Chi1: 'wave', Str2: 'straight', Bri1: 'hump', Ban1: 'hump', Bri2: 'hump', Lan2: 'lanechange',
  Str3: 'straight', Str4: 'straight', Str5: 'straight', Str6: 'straight', Cor2: 'curve', Cor3: 'curve', Cor4: 'banked', Cor5: 'curve', Lan4: 'lanechange', Lan3: 'lanechange', Chi2: 'wave', Bri3: 'hump', Bri4: 'hump', Ban2: 'hump'
};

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
    const isCurve = def.kind === 'curve';
    const count = isCurve ? 1 : Math.max(1, Math.round(def.w / unit));
    for (let k = 0; k < count; k++) {
      const offset = k - (count - 1) / 2;
      out.push({
        id: 't' + (sequence++), type: coreType,
        x: Number((rx + offset * c).toFixed(3)),
        y: Number((ry + offset * s).toFixed(3)),
        rot
      });
    }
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
  scene = M.createScene(canvas, { yaw: -0.62, pitch: 0.56 });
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
    else if (event.key === 'Home' || event.key === '0') { scene.camera.yaw = -0.62; scene.camera.pitch = 0.56; scene.camera.zoom = 1; scene.fitView(); }
    else used = false;
    if (used) { event.preventDefault(); event.stopPropagation(); scene.requestRender(); }
  });
  $('#viewer-reset').addEventListener('click', () => { scene.camera.yaw = -0.62; scene.camera.pitch = 0.56; scene.camera.zoom = 1; scene.fitView(); scene.requestRender(); });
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
  scene.setPieces(piecesFor3D(), state.laneCount);
  scene.camera.yaw = -0.62; scene.camera.pitch = 0.56; scene.camera.zoom = 1;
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
  const config = {
    lang: currentLanguage.bcp47,
    laneCount: state.laneCount,
    pieces: piecesFor3D().map((p) => ({ type: p.type, x: p.x, y: p.y, rot: p.rot })),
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
  if (!els.finishView.hidden) {
    if (event.key === 'Escape') { event.preventDefault(); closeFinish(); }
    return;
  }
  const target = event.target;
  if (target && target.closest && target.closest('select, textarea')) return;
  if (target && target.tagName === 'INPUT' && target.type !== 'radio') return;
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
  } else if (key === 'q') selectTool('Move');
  else if (key === 'w') selectTool('Delete');
  else if (key === 'e') selectTool('Color');
  else if (key === 'z') rotate(-1);
  else if (key === 'x') rotate(1);
  else if (key === 'r' || key === 'backspace' || key === 'delete') undo();
  else if (key === 'n' || key === '-') resizeArea(-100);
  else if (key === 'm' || key === '+' || key === '=') resizeArea(100);
  else if (key === 'escape') { if (state.held) cancelHeld(); else used = false; }
  else used = false;
  if (used) event.preventDefault();
}

function bindEvents() {
  els.trackTools.addEventListener('change', (event) => { if (event.target.matches('input[type="radio"]')) selectTool(event.target.value); });
  els.actionTools.addEventListener('change', (event) => { if (event.target.matches('input[type="radio"]')) selectTool(event.target.value); });
  for (const button of $$('.lane-choice')) button.addEventListener('click', () => setLaneCount(Number(button.dataset.lanes)));
  els.language.addEventListener('change', () => setLocale(els.language.value, { persist: true }));
  els.reset.addEventListener('click', clearTrack);
  els.fit.addEventListener('click', fitArea);
  els.finish.addEventListener('click', openFinish);
  els.finishBack.addEventListener('click', closeFinish);
  els.export.addEventListener('click', downloadOffline);
  els.helpButton.addEventListener('click', () => { els.helpDialog.showModal(); });
  els.helpDone.addEventListener('click', () => els.helpDialog.close());
  els.helpClose.addEventListener('click', () => els.helpDialog.close());
  els.helpDialog.addEventListener('click', (event) => { if (event.target === els.helpDialog) els.helpDialog.close(); });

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

function init() {
  els = {
    app: $('#editor-app'), topbar: $('.editor-topbar'),
    canvas: $('#editor-canvas'), scroll: $('#canvas-scroll'),
    coordsX: $('#coord-x'), coordsY: $('#coord-y'),
    trackTools: $('#track-tools'), actionTools: $('#action-tools'), modeBadge: $('#tool-mode-badge'),
    reset: $('#reset-track'), fit: $('#fit-track'), finish: $('#finish-button'),
    language: $('#track-language'), toast: $('#editor-toast'), toastText: $('#editor-toast-text'),
    emptyHint: $('#canvas-empty'), pieceCounts: $('#piece-counts'), lengthReadout: $('#length-readout'), liveStatus: $('#live-status'),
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
  localizeInterface();
  syncLaneButtons();
  bindEvents();
  resetAreaToViewport();
  updateHud();
  render();
  window.__miniTrackEditor = {
    state: () => ({ ...state, pieces: state.pieces.map((piece) => ({ ...piece })), history: state.history.length, pointer: { ...state.pointer } }),
    add: (name, x, y, angle = 0, color = 0) => {
      if (!T.defFor(name)) return;
      state.pieces.push({ id: nextPieceId++, name, x, y, a: angle, c: color, lanes: state.laneCount });
      afterEdit();
    },
    openFinish, closeFinish, exportHtml: buildOfflineHtml, piecesFor3D,
    get scene() { return scene; },
    selectTool, rotate, undo, setLaneCount, fitArea, render
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
