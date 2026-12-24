/*
 * MiniTrackTiles — the 2D drafting layer of the track editor.
 *
 * Original, self-contained vector tile drawings. Each tile shows its real lane
 * count (three or five parallel lanes), and every drawing works at 45° steps
 * just like the classic plan-view track editors.
 */
(function () {
  'use strict';

  const DEG = Math.PI / 180;
  const U3 = 72;
  // Both modes use the same snap/module size. Five-lane parts therefore read
  // as a wider, longer family while still mapping cleanly to the 3D cells.
  const U5 = 72;

  const TINTS = {
    silver: { a: '#f7f9fb', b: '#dbe3e9', line: '#738694', rail: '#ffffff', accent: '#0a7a98' },
    blue: { a: '#e5eff6', b: '#bfd6e6', line: '#55788d', rail: '#f7fbfe', accent: '#0a7a98' },
    sage: { a: '#c8e4da', b: '#8fc6b6', line: '#3e7064', rail: '#e6f4ef', accent: '#2d7e6d' },
    sand: { a: '#f4e9d4', b: '#dfcba8', line: '#806b4d', rail: '#fffaf0', accent: '#876224' },
    rose: { a: '#f2dddb', b: '#deb9b6', line: '#875b59', rail: '#fff5f4', accent: '#9b4b4b' },
    lilac: { a: '#e6e2f4', b: '#cbc5e3', line: '#685f8a', rail: '#f8f5ff', accent: '#6552a3' },
    aqua: { a: '#d8edf0', b: '#a7d0d8', line: '#477782', rail: '#effafc', accent: '#0a7895' },
    steel: { a: '#d6e1e9', b: '#b3c5d2', line: '#4e687b', rail: '#f4f9fc', accent: '#125b75' },
    bronze: { a: '#ecdcc2', b: '#d2b488', line: '#7d6141', rail: '#fff8eb', accent: '#8a632c' },
    start: { a: '#f1f4f6', b: '#dbe2e7', line: '#586d7b', rail: '#ffffff', accent: '#bf3d34' }
  };

  const NEUTRAL = ['silver', 'blue', 'sage', 'sand', 'rose', 'lilac'];
  const GREEN = ['sage', 'aqua', 'blue', 'sand', 'rose', 'silver'];
  const GOLD = ['sand', 'silver', 'sage', 'blue', 'rose', 'lilac'];

  const TOOLS3 = [
    { id: 'Str1', key: '1', name: 'Straight', kind: 'straight', w: 72, h: 36, length: 1.62, tones: NEUTRAL },
    { id: 'Cor1', key: '2', name: 'Corner', kind: 'curve', w: 72, h: 72, length: 1.27, tones: NEUTRAL },
    { id: 'Lan1', key: '3', name: 'Lane changer', kind: 'lanechange', w: 144, h: 36, length: 4.86, tones: ['steel', 'silver', 'blue', 'sage', 'sand', 'lilac'] },
    { id: 'Chi1', key: '4', name: 'Wave', kind: 'wave', w: 72, h: 48, length: 1.62, tones: NEUTRAL },
    { id: 'Str2', key: '5', name: 'Start', kind: 'start', w: 72, h: 36, length: 1.62, tones: ['start'] },
    { id: 'Bri1', key: '6', name: 'Hump bridge', kind: 'bridge', w: 72, h: 36, length: 1.62, tones: GREEN },
    { id: 'Ban1', key: '7', name: '20° slope', kind: 'slope', w: 72, h: 36, length: 0.66, tones: GREEN },
    { id: 'Bri2', key: '8', name: 'Single-side jump', kind: 'jump', w: 72, h: 36, length: 1.62, tones: NEUTRAL },
    { id: 'Lan2', key: '9', name: 'Rainbow / 80° lane changer', kind: 'lanechange', w: 144, h: 72, length: 9.81, tones: ['lilac', 'blue', 'rose', 'sage', 'sand', 'silver'] }
  ];

  const TOOLS5 = [
    { id: 'Str3', key: '1', name: 'Straight ¼', kind: 'straight', w: 72, h: 52, length: 1.5, tones: NEUTRAL },
    { id: 'Str4', key: '1', name: 'Straight ½', kind: 'straight', w: 144, h: 52, length: 3, tones: NEUTRAL },
    { id: 'Str5', key: '1', name: 'Straight ¾', kind: 'straight', w: 216, h: 52, length: 4.5, tones: NEUTRAL },
    { id: 'Str6', key: '1', name: 'Straight full', kind: 'straight', w: 288, h: 52, length: 6, tones: NEUTRAL },
    { id: 'Cor2', key: '2', name: '45° corner', kind: 'curve', w: 72, h: 72, length: 2.46, tones: NEUTRAL },
    { id: 'Cor3', key: '2', name: '90° corner', kind: 'curve', w: 72, h: 72, length: 4.92, tones: NEUTRAL },
    { id: 'Cor4', key: '2', name: 'Digital curve', kind: 'curve', digital: true, w: 72, h: 72, length: 4.92, tones: ['blue', 'silver', 'aqua', 'sage', 'sand', 'rose'] },
    { id: 'Cor5', key: '2', name: 'R2100 curve', kind: 'curve', w: 72, h: 72, length: 14.33, tones: NEUTRAL },
    { id: 'Lan4', key: '3', name: 'Lane changer', kind: 'lanechange', w: 144, h: 52, length: 12, tones: ['steel', 'silver', 'blue', 'sage', 'sand', 'lilac'] },
    { id: 'Lan3', key: '3', name: 'Burning changer', kind: 'lanechange', w: 144, h: 72, length: 9.84, tones: ['rose', 'lilac', 'blue', 'silver', 'sage', 'sand'] },
    { id: 'Chi2', key: '4', name: 'Wave', kind: 'wave', w: 144, h: 56, length: 6, tones: NEUTRAL },
    { id: 'Bri3', key: '5', name: 'Slope ½', kind: 'slope', w: 72, h: 52, length: 3, tones: GREEN },
    { id: 'Bri4', key: '5', name: 'Slope full', kind: 'slope', w: 144, h: 52, length: 6, tones: GREEN },
    { id: 'Ban2', key: '6', name: 'Bank', kind: 'bank', w: 72, h: 52, length: 2.7, tones: GOLD }
  ];

  const ACTIONS = [
    { id: 'Move', key: 'Q', action: true },
    { id: 'Delete', key: 'W', action: true },
    { id: 'Color', key: 'E', action: true }
  ];

  const BY_ID = {};
  for (const list of [TOOLS3, TOOLS5]) for (const def of list) BY_ID[def.id] = def;
  for (const act of ACTIONS) BY_ID[act.id] = act;

  function defFor(id) { return BY_ID[id] || null; }
  function toolsFor(lanes) { return lanes === 5 ? TOOLS5 : TOOLS3; }
  function unitFor(lanes) { return lanes === 5 ? U5 : U3; }
  function toneFor(def, colorIndex) {
    const list = def.tones || NEUTRAL;
    return TINTS[list[Math.abs(Number(colorIndex) || 0) % list.length]];
  }
  function rotatePoint(x, y, deg) {
    const r = deg * DEG, c = Math.cos(r), s = Math.sin(r);
    return [x * c - y * s, x * s + y * c];
  }
  function verticesOf(def) {
    if (def.kind === 'curve') return [[-def.w / 2, 0], [0, def.h / 2]];
    return [[-def.w / 2, 0], [def.w / 2, 0]];
  }
  function worldVertices(piece) {
    const def = defFor(piece.name);
    if (!def) return [];
    return verticesOf(def).map(([x, y]) => {
      const [rx, ry] = rotatePoint(x, y, piece.a || 0);
      return [piece.x + rx, piece.y + ry];
    });
  }
  function hitTest(piece, x, y) {
    const def = defFor(piece.name);
    if (!def) return false;
    const [lx, ly] = rotatePoint(x - piece.x, y - piece.y, -(piece.a || 0));
    return Math.abs(lx) <= def.w / 2 + 3 && Math.abs(ly) <= def.h / 2 + 3;
  }

  function deckGradient(ctx, def, tint, vertical) {
    const g = vertical
      ? ctx.createLinearGradient(-def.w / 2, 0, def.w / 2, 0)
      : ctx.createLinearGradient(0, -def.h / 2, 0, def.h / 2);
    g.addColorStop(0, tint.a);
    g.addColorStop(1, tint.b);
    return g;
  }

  function strokePath(ctx, draw, color, width, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    draw(); ctx.stroke(); ctx.restore();
  }

  function drawStraight(ctx, def, tint) {
    const w = def.w, h = def.h, n = def.lanes, lw = h / n;
    ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = deckGradient(ctx, def, tint, false); ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = tint.line; ctx.stroke();
    for (let i = 1; i < n; i++) {
      const y = -h / 2 + i * lw;
      strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2 + 2, y); ctx.lineTo(w / 2 - 2, y); }, tint.line, 1.15, .72);
      strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2 + 2, y + 1.1); ctx.lineTo(w / 2 - 2, y + 1.1); }, tint.rail, .8, .66);
    }
    strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2 + 2, -h / 2 + 1.5); ctx.lineTo(w / 2 - 2, -h / 2 + 1.5); }, tint.rail, .9, .75);
  }

  function drawWave(ctx, def, tint) {
    const w = def.w, h = def.h, n = def.lanes, amp = 6, band = h - amp * 2, lw = band / n;
    const cy = (x) => Math.sin(((x + w / 2) / w) * Math.PI * 2) * amp;
    const ribbon = (offset) => {
      ctx.beginPath();
      for (let x = -w / 2 + 2; x <= w / 2 - 2; x += 2) { const y = cy(x) + offset; if (x === -w / 2 + 2) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    };
    ribbon(-band / 2);
    for (let x = w / 2 - 2; x >= -w / 2 + 2; x -= 2) ctx.lineTo(x, cy(x) + band / 2);
    ctx.closePath();
    ctx.fillStyle = deckGradient(ctx, def, tint, false); ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = tint.line; ctx.lineJoin = 'round'; ctx.stroke();
    for (let i = 1; i < n; i++) {
      strokePath(ctx, () => ribbon(-band / 2 + i * lw), tint.line, 1.15, .72);
      strokePath(ctx, () => ribbon(-band / 2 + i * lw + 1.1), tint.rail, .8, .64);
    }
  }

  function drawCurve(ctx, def, tint) {
    const w = def.w, h = def.h, n = def.lanes;
    const R = Math.min(w, h) / 2 - 1.5, cx = -w / 2 + 1.5, cy = h / 2 - 1.5;
    const inner = R * 0.19, lw = (R - inner) / n;
    ctx.beginPath();
    ctx.arc(cx, cy, R, -Math.PI / 2, 0, false);
    ctx.arc(cx, cy, inner, 0, -Math.PI / 2, true);
    ctx.closePath();
    const g = ctx.createRadialGradient(cx, cy, inner, cx, cy, R);
    g.addColorStop(0, tint.b); g.addColorStop(.65, tint.a); g.addColorStop(1, tint.b);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = tint.line; ctx.stroke();
    for (let i = 1; i < n; i++) {
      const r = inner + i * lw;
      strokePath(ctx, () => { ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, 0); }, tint.line, 1.15, .72);
      strokePath(ctx, () => { ctx.beginPath(); ctx.arc(cx, cy, r + 1, -Math.PI / 2, 0); }, tint.rail, .8, .6);
    }
    if (def.digital) {
      for (let k = 1; k < 8; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 16;
        if (k === 4) continue;
        strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(cx + inner * Math.cos(a), cy + inner * Math.sin(a)); ctx.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); }, tint.line, .75, .5);
      }
    }
  }

  function drawLaneChange(ctx, def, tint) {
    const w = def.w, h = def.h, n = def.lanes, lw = h / n;
    ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = deckGradient(ctx, def, tint, false); ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = tint.line; ctx.stroke();
    for (let j = 1; j < n; j++) {
      const y1 = -h / 2 + j * lw, y2 = -h / 2 + (n - j) * lw;
      const draw = (offset) => {
        ctx.beginPath(); ctx.moveTo(-w / 2 + 2, y1 + offset);
        ctx.bezierCurveTo(-w * 0.23, y1 + offset, -w * 0.23, y2 + offset, 0, (y1 + y2) / 2 + offset);
        ctx.bezierCurveTo(w * 0.23, y2 + offset, w * 0.23, y2 + offset, w / 2 - 2, y2 + offset);
      };
      strokePath(ctx, () => draw(0), tint.line, 1.25, .8);
      strokePath(ctx, () => draw(1.1), tint.rail, .85, .7);
    }
    strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2 + 2, -h / 2 + 1.5); ctx.lineTo(w / 2 - 2, -h / 2 + 1.5); }, tint.rail, .9, .75);
    // A slender mid-track guide makes the crossover readable in the smallest thumbnails.
    strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2 + 8, 0); ctx.lineTo(w / 2 - 8, 0); }, tint.accent, .8, .22);
  }

  function drawStart(ctx, def, tint) {
    drawStraight(ctx, def, tint);
    const n = def.lanes, lw = def.h / n, red = tint.accent;
    ctx.save();
    for (const row of [0, n - 1]) {
      const y = -def.h / 2 + row * lw;
      ctx.fillStyle = red;
      ctx.fillRect(-def.w / 2 + 2, y + 2, 4, lw - 4);
      const ay = y + lw / 2;
      ctx.strokeStyle = red; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-def.w / 2 + 12, ay); ctx.lineTo(-def.w / 2 + 23, ay); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-def.w / 2 + 20, ay - 3.7); ctx.lineTo(-def.w / 2 + 25, ay); ctx.lineTo(-def.w / 2 + 20, ay + 3.7); ctx.closePath(); ctx.fillStyle = red; ctx.fill();
    }
    ctx.fillStyle = '#445866';
    ctx.font = '800 11px "Arial Narrow", "Arial", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('START', 2, 1);
    ctx.restore();
  }

  function drawTile(ctx, name, colorIndex) {
    const def = typeof name === 'string' ? defFor(name) : name;
    if (!def || def.action) return;
    const tint = toneFor(def, colorIndex);
    switch (def.kind) {
      case 'curve': drawCurve(ctx, def, tint); break;
      case 'wave': drawWave(ctx, def, tint); break;
      case 'lanechange': drawLaneChange(ctx, def, tint); break;
      case 'start': drawStart(ctx, def, tint); break;
      default: drawStraight(ctx, def, tint);
    }
  }

  function createTileCanvas(name, colorIndex, lanes, dpr) {
    const def = defFor(name);
    if (!def || def.action) return null;
    const ratio = dpr || 2;
    const c = document.createElement('canvas');
    c.width = Math.ceil(def.w * ratio); c.height = Math.ceil(def.h * ratio);
    const ctx = c.getContext('2d');
    ctx.scale(ratio, ratio);
    ctx.translate(def.w / 2, def.h / 2);
    // Each track drawing belongs to the lane mode it was designed for.
    const localDef = Object.assign({}, def, { lanes: lanes || (TOOLS3.includes(def) ? 3 : 5) });
    drawTile(ctx, localDef, colorIndex);
    return c;
  }

  window.MiniTrackTiles = {
    TINTS, TOOLS3, TOOLS5, ACTIONS, U3, U5,
    defFor, toolsFor, unitFor, toneFor, rotatePoint, verticesOf, worldVertices, hitTest,
    drawTile, createTileCanvas
  };
})();
