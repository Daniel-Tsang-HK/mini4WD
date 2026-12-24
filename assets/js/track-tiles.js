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
  // Every connector shares the same cross-section: three lanes are 36 px wide
  // and five lanes are 60 px wide (12 px per lane in both modes).
  const LANE_WIDTH = 12;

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

  // Tamiya-inspired red / white / blue colourways for the 3-lane family.
  const TAMIYA_NAMES = ['red', 'white', 'blue'];
  const TAMIYA_TINTS = {
    red: { a: '#ffe4dd', b: '#ea7870', line: '#8c2926', rail: '#fff7f5', accent: '#bd2a25' },
    white: { a: '#ffffff', b: '#dce8f0', line: '#496b80', rail: '#ffffff', accent: '#126b8b' },
    blue: { a: '#dcefff', b: '#72b3e7', line: '#174f7c', rail: '#eff9ff', accent: '#075e91' }
  };
  const TAMIYA_ORDER = {
    Str1: ['white', 'blue', 'red'], Cor1: ['blue', 'white', 'red'], Lan1: ['red', 'blue', 'white'], Chi1: ['blue', 'white', 'red'],
    Str2: ['red', 'white', 'blue'], Bri1: ['blue', 'white', 'red'], Ban1: ['red', 'blue', 'white'], Bri2: ['white', 'red', 'blue'], Lan2: ['blue', 'red', 'white']
  };
  function isThreeLaneName(name) { return Object.prototype.hasOwnProperty.call(TAMIYA_ORDER, name); }
  function paletteFor(name, colorIndex) {
    if (!isThreeLaneName(name)) return null;
    const list = TAMIYA_ORDER[name];
    return list[((Math.round(Number(colorIndex) || 0) % 3) + 3) % 3];
  }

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
    { id: 'Ban1', key: '7', name: '20° slope', kind: 'slope', w: 28, h: 36, length: 0.66, tones: GREEN },
    { id: 'Bri2', key: '8', name: 'Single-side jump', kind: 'jump', w: 72, h: 36, length: 1.62, tones: NEUTRAL },
    { id: 'Lan2', key: '9', name: 'Rainbow / 80° lane changer', kind: 'rainbow', w: 180, h: 144, radius: 54, length: 9.81, tones: ['lilac', 'blue', 'rose', 'sage', 'sand', 'silver'] }
  ];

  const TOOLS5 = [
    { id: 'Str3', key: '1', name: 'Straight ¼', kind: 'straight', w: 72, h: 60, length: 1.5, tones: NEUTRAL },
    { id: 'Str4', key: '1', name: 'Straight ½', kind: 'straight', w: 144, h: 60, length: 3, tones: NEUTRAL },
    { id: 'Str5', key: '1', name: 'Straight ¾', kind: 'straight', w: 216, h: 60, length: 4.5, tones: NEUTRAL },
    { id: 'Str6', key: '1', name: 'Straight full', kind: 'straight', w: 288, h: 60, length: 6, tones: NEUTRAL },
    { id: 'Cor2', key: '2', name: '45° corner', kind: 'curve', w: 72, h: 72, length: 2.46, tones: NEUTRAL },
    { id: 'Cor3', key: '2', name: '90° corner', kind: 'curve', w: 72, h: 72, length: 4.92, tones: NEUTRAL },
    { id: 'Cor4', key: '2', name: 'Digital curve', kind: 'curve', digital: true, w: 72, h: 72, length: 4.92, tones: ['blue', 'silver', 'aqua', 'sage', 'sand', 'rose'] },
    { id: 'Cor5', key: '2', name: 'R2100 curve', kind: 'curve', w: 72, h: 72, length: 14.33, tones: NEUTRAL },
    { id: 'Lan4', key: '3', name: 'Lane changer', kind: 'lanechange', w: 144, h: 60, length: 12, tones: ['steel', 'silver', 'blue', 'sage', 'sand', 'lilac'] },
    { id: 'Lan3', key: '3', name: 'Burning changer', kind: 'rainbow', w: 90, h: 180, radius: 60, length: 9.84, tones: ['rose', 'lilac', 'blue', 'silver', 'sage', 'sand'] },
    { id: 'Chi2', key: '4', name: 'Wave', kind: 'wave', w: 144, h: 84, length: 6, tones: NEUTRAL },
    { id: 'Bri3', key: '5', name: 'Slope ½', kind: 'slope', w: 72, h: 60, length: 3, tones: GREEN },
    { id: 'Bri4', key: '5', name: 'Slope full', kind: 'slope', w: 144, h: 60, length: 6, tones: GREEN },
    { id: 'Ban2', key: '6', name: 'Bank', kind: 'bank', w: 72, h: 60, length: 2.7, tones: GOLD },
    { id: 'Start5', key: '7', name: 'Start line', kind: 'start', w: 144, h: 60, length: 3, tones: ['start'] }
  ];

  const BY_ID = {};
  for (const list of [TOOLS3, TOOLS5]) for (const def of list) BY_ID[def.id] = def;

  function defFor(id) { return BY_ID[id] || null; }
  function toolsFor(lanes) { return lanes === 5 ? TOOLS5 : TOOLS3; }
  function unitFor(lanes) { return lanes === 5 ? U5 : U3; }
  function toneFor(def, colorIndex) {
    if (def && isThreeLaneName(def.id)) return TAMIYA_TINTS[paletteFor(def.id, colorIndex)];
    const list = def.tones || NEUTRAL;
    return TINTS[list[Math.abs(Number(colorIndex) || 0) % list.length]];
  }
  function rotatePoint(x, y, deg) {
    const r = deg * DEG, c = Math.cos(r), s = Math.sin(r);
    return [x * c - y * s, x * s + y * c];
  }
  function verticesOf(def) {
    if (def.kind === 'rainbow') return [[-def.w / 2, -def.radius], [-def.w / 2, def.radius]];
    if (def.kind === 'curve') return [[-def.w / 2, 0], [0, def.h / 2]];
    return [[-def.w / 2, 0], [def.w / 2, 0]];
  }
  function worldVertices(piece) {
    const def = defFor(piece.name);
    if (!def) return [];
    return verticesOf(def).map(([x, y]) => {
      const [rx, ry] = rotatePoint(x, piece.mirror ? -y : y, piece.a || 0);
      return [piece.x + rx, piece.y + ry];
    });
  }
  function hitTest(piece, x, y) {
    const def = defFor(piece.name);
    if (!def) return false;
    const [lx, ly0] = rotatePoint(x - piece.x, y - piece.y, -(piece.a || 0));
    const ly = piece.mirror ? -ly0 : ly0;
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
    const w = def.w, h = def.h, n = def.lanes, lw = LANE_WIDTH;
    ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = deckGradient(ctx, def, tint, false); ctx.fill();
    for (let i = 1; i < n; i += 2) {
      ctx.fillStyle = 'rgba(23,55,78,.065)';
      ctx.fillRect(-w / 2, -h / 2 + i * lw, w, lw);
    }
    ctx.lineWidth = 2; ctx.strokeStyle = tint.line; ctx.stroke();
    for (let i = 1; i < n; i++) {
      const y = -h / 2 + i * lw;
      strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2 + 2, y); ctx.lineTo(w / 2 - 2, y); }, tint.line, 1.8, .94);
      strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2 + 2, y - 1.45); ctx.lineTo(w / 2 - 2, y - 1.45); }, tint.rail, .8, .55);
    }
    strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2 + 2, -h / 2 + 1.7); ctx.lineTo(w / 2 - 2, -h / 2 + 1.7); }, tint.rail, .9, .72);
  }

  function drawWave(ctx, def, tint) {
    const w = def.w, h = def.h, n = def.lanes, lw = LANE_WIDTH, band = n * lw, amp = (h - band) / 2;
    const cy = (x) => Math.sin(((x + w / 2) / w) * Math.PI * 2) * amp;
    const ribbon = (offset) => {
      ctx.beginPath();
      for (let x = -w / 2 + 2; x <= w / 2 - 2; x += 2) { const y = cy(x) + offset; if (x === -w / 2 + 2) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    };
    ribbon(-band / 2);
    for (let x = w / 2 - 2; x >= -w / 2 + 2; x -= 2) ctx.lineTo(x, cy(x) + band / 2);
    ctx.closePath();
    ctx.fillStyle = deckGradient(ctx, def, tint, false); ctx.fill();
    for (let i = 1; i < n; i += 2) {
      const off = -band / 2 + i * lw;
      ribbon(off);
      for (let x = w / 2 - 2; x >= -w / 2 + 2; x -= 2) ctx.lineTo(x, cy(x) + off + lw);
      ctx.closePath();
      ctx.fillStyle = 'rgba(23,55,78,.06)'; ctx.fill();
    }
    ribbon(-band / 2);
    for (let x = w / 2 - 2; x >= -w / 2 + 2; x -= 2) ctx.lineTo(x, cy(x) + band / 2);
    ctx.closePath();
    ctx.lineWidth = 2; ctx.strokeStyle = tint.line; ctx.lineJoin = 'round'; ctx.stroke();
    for (let i = 1; i < n; i++) {
      const off = -band / 2 + i * lw;
      strokePath(ctx, () => ribbon(off), tint.line, 1.8, .94);
      strokePath(ctx, () => ribbon(off - 1.45), tint.rail, .8, .55);
    }
  }

  function drawCurve(ctx, def, tint) {
    const w = def.w, h = def.h, n = def.lanes;
    // The arc centre is the bottom-left tile corner. A centre-line radius of
    // U/2 matches the shared 72 px module, while the band thickness equals the
    // straight's cross-section exactly (36 px for 3 lanes, 60 px for 5 lanes).
    const lw = LANE_WIDTH, band = n * lw, cx = -w / 2, cy = h / 2, mid = Math.min(w, h) / 2;
    const R = mid + band / 2, inner = mid - band / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, -Math.PI / 2, 0, false);
    ctx.arc(cx, cy, inner, 0, -Math.PI / 2, true);
    ctx.closePath();
    const g = ctx.createRadialGradient(cx, cy, inner, cx, cy, R);
    g.addColorStop(0, tint.b); g.addColorStop(.65, tint.a); g.addColorStop(1, tint.b);
    ctx.fillStyle = g; ctx.fill();
    for (let i = 1; i < n; i += 2) {
      const r0 = inner + i * lw, r1 = r0 + lw;
      ctx.beginPath();
      ctx.arc(cx, cy, r1, -Math.PI / 2, 0, false);
      ctx.arc(cx, cy, r0, 0, -Math.PI / 2, true);
      ctx.closePath();
      ctx.fillStyle = 'rgba(23,55,78,.06)'; ctx.fill();
    }
    ctx.lineWidth = 2; ctx.strokeStyle = tint.line; ctx.stroke();
    for (let i = 1; i < n; i++) {
      const r = inner + i * lw;
      strokePath(ctx, () => { ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, 0); }, tint.line, 1.8, .94);
      strokePath(ctx, () => { ctx.beginPath(); ctx.arc(cx, cy, r - 1.45, -Math.PI / 2, 0); }, tint.rail, .8, .55);
    }
    if (def.digital) {
      for (let k = 1; k < 8; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 16;
        if (k === 4) continue;
        strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(cx + inner * Math.cos(a), cy + inner * Math.sin(a)); ctx.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); }, tint.line, .9, .7);
      }
    }
  }

  function drawLaneChange(ctx, def, tint) {
    const w = def.w, h = def.h, n = def.lanes, lw = LANE_WIDTH;
    ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = deckGradient(ctx, def, tint, false); ctx.fill();
    for (let i = 1; i < n; i += 2) { ctx.fillStyle = 'rgba(23,55,78,.06)'; ctx.fillRect(-w / 2, -h / 2 + i * lw, w, lw); }
    ctx.lineWidth = 2; ctx.strokeStyle = tint.line; ctx.stroke();
    for (let j = 1; j < n; j++) {
      const y1 = -h / 2 + j * lw, y2 = -h / 2 + (n - j) * lw;
      const draw = (offset) => {
        ctx.beginPath(); ctx.moveTo(-w / 2 + 2, y1 + offset);
        ctx.bezierCurveTo(-w * 0.23, y1 + offset, -w * 0.23, y2 + offset, 0, (y1 + y2) / 2 + offset);
        ctx.bezierCurveTo(w * 0.23, y2 + offset, w * 0.23, y2 + offset, w / 2 - 2, y2 + offset);
      };
      strokePath(ctx, () => draw(0), tint.line, 1.8, .94);
      strokePath(ctx, () => draw(-1.45), tint.rail, .8, .55);
    }
    strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2 + 2, -h / 2 + 1.7); ctx.lineTo(w / 2 - 2, -h / 2 + 1.7); }, tint.rail, .9, .72);
    // A slender mid-track guide makes the crossover readable in the smallest thumbnails.
    strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2 + 8, 0); ctx.lineTo(w / 2 - 8, 0); }, tint.accent, .8, .22);
  }

  // 96lou's Lan2 is a broad U-turn ("rainbow" / 80° changer), not an S-shaped
  // crossover. Two straight approaches enter from the left; the full-width
  // band sweeps around a semicircular elbow and returns on the opposite leg.
  function drawRainbow(ctx, def, tint) {
    const w = def.w, h = def.h, n = def.lanes, lw = LANE_WIDTH, band = n * lw;
    const R = def.radius, cx = w / 2 - (R + band / 2), cy = 0;
    const outer = R + band / 2, inner = R - band / 2;
    ctx.beginPath();
    ctx.moveTo(-w / 2, cy - outer);
    ctx.lineTo(cx, cy - outer);
    ctx.arc(cx, cy, outer, -Math.PI / 2, Math.PI / 2, false);
    ctx.lineTo(-w / 2, cy + outer);
    ctx.lineTo(-w / 2, cy + inner);
    ctx.lineTo(cx, cy + inner);
    ctx.arc(cx, cy, inner, Math.PI / 2, -Math.PI / 2, true);
    ctx.lineTo(-w / 2, cy - inner);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, tint.a); g.addColorStop(.5, tint.b); g.addColorStop(1, tint.a);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = tint.line; ctx.lineJoin = 'round'; ctx.stroke();
    for (let i = 1; i < n; i++) {
      const r = inner + i * lw;
      strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2, cy - r); ctx.lineTo(cx, cy - r); ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, false); ctx.lineTo(-w / 2, cy + r); }, tint.line, 1.8, .94);
      strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-w / 2, cy - r + 1.45); ctx.lineTo(cx, cy - r + 1.45); ctx.arc(cx, cy, r - 1.45, -Math.PI / 2, Math.PI / 2, false); ctx.lineTo(-w / 2, cy + r - 1.45); }, tint.rail, .8, .5);
    }
    // A subtle row of coloured lane studs marks the rainbow identity.
    const colors = ['#3f9bb5', '#72a9c6', '#b7a4d1', '#d9a6ad', '#9bc7a8'];
    for (let i = 0; i < n; i++) {
      const yy = cy - R - band / 2 + i * lw + lw / 2;
      ctx.beginPath(); ctx.arc(-w / 2 + 9, yy, 1.7, 0, Math.PI * 2); ctx.fillStyle = colors[i % colors.length]; ctx.globalAlpha = .85; ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  function drawStart(ctx, def, tint) {
    drawStraight(ctx, def, tint);
    const n = def.lanes, lw = LANE_WIDTH, red = tint.accent;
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
      case 'rainbow': drawRainbow(ctx, def, tint); break;
      case 'start': drawStart(ctx, def, tint); break;
      default: drawStraight(ctx, def, tint);
    }
  }


  /* ── Original 96lou component artwork (bitmap icons) ─────────────────────
     These 64 PNGs are the unmodified track-piece sprites downloaded from
     96lou.com/4wd/ (Pimentoso original). They are used verbatim for every
     toolbar icon. The Lan2 plan tile also uses its original bitmap because
     its interwoven rainbow U-turn cannot be represented by our rounded arc. */
  const ASSET_ROOT = new URL('../img/track96/', document.currentScript.src).href;
  const SPRITE_COUNTS = {
    Str1: 7, Cor1: 10, Lan1: 2, Chi1: 2, Str2: 1, Bri1: 4, Ban1: 4, Bri2: 1, Lan2: 1,
    Str3: 4, Str4: 4, Str5: 4, Str6: 4, Cor2: 3, Cor3: 3, Cor4: 3, Cor5: 1, Lan4: 1, Lan3: 1, Chi2: 1, Bri3: 1, Bri4: 1, Ban2: 1, Start5: 1
  };
  const SPRITE_IMAGES = new Map();
  let spriteLoadPromise = null;
  function colorCount(defOrId) {
    const id = typeof defOrId === 'string' ? defOrId : defOrId && defOrId.id;
    if (isThreeLaneName(id)) return 3;
    return SPRITE_COUNTS[id] || 1;
  }
  function spriteImage(name, colorIndex) {
    const count = SPRITE_COUNTS[name] || 1;
    const c = ((Math.round(Number(colorIndex) || 0) % count) + count) % count;
    return SPRITE_IMAGES.get(name + '.' + c) || null;
  }
  function loadTileSprites() {
    if (spriteLoadPromise) return spriteLoadPromise;
    const jobs = [];
    for (const [name, count] of Object.entries(SPRITE_COUNTS)) {
      for (let c = 0; c < count; c++) {
        jobs.push(new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => { SPRITE_IMAGES.set(name + '.' + c, img); resolve(img); };
          img.onerror = () => reject(new Error('Unable to load tile artwork: ' + name + '.' + c + '.png'));
          img.src = ASSET_ROOT + name + '.' + c + '.png';
        }));
      }
    }
    spriteLoadPromise = Promise.all(jobs).then(() => true);
    return spriteLoadPromise;
  }
  const TAMIYA_TINTS_RGB = { red: [235, 78, 71], white: [248, 251, 254], blue: [92, 157, 229] };
  const TAMIYA_CACHE = new Map();
  /** Recut a 3-lane 96lou sprite into its red / white / blue colourway at runtime. */
  function tamiyaSprite(name, colorIndex) {
    if (!isThreeLaneName(name)) return spriteImage(name, colorIndex);
    const palette = paletteFor(name, colorIndex);
    const key = name + '|' + palette;
    if (TAMIYA_CACHE.has(key)) return TAMIYA_CACHE.get(key);
    const src = spriteImage(name, 0);
    if (!src) return null;
    const iw = src.naturalWidth || src.width, ih = src.naturalHeight || src.height;
    const c = document.createElement('canvas'); c.width = iw; c.height = ih;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(src, 0, 0);
    const data = g.getImageData(0, 0, iw, ih), px = data.data;
    const tint = TAMIYA_TINTS_RGB[palette];
    let maxLum = 0;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 80) continue;
      maxLum = Math.max(maxLum, (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255);
    }
    maxLum = Math.max(.5, maxLum);
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue;
      const lum = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
      const ratio = Math.pow(Math.max(0, Math.min(1, lum / maxLum)), .7);
      px[i] = Math.min(255, Math.round(tint[0] * ratio));
      px[i + 1] = Math.min(255, Math.round(tint[1] * ratio));
      px[i + 2] = Math.min(255, Math.round(tint[2] * ratio));
    }
    g.putImageData(data, 0, 0);
    TAMIYA_CACHE.set(key, c);
    return c;
  }
  function createIconCanvas(name, colorIndex, width = 60, height = 36, dpr = 2) {
    const img = tamiyaSprite(name, colorIndex);
    if (!img) return null;
    const ratio = dpr || 2;
    const c = document.createElement('canvas');
    c.width = Math.round(width * ratio); c.height = Math.round(height * ratio);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const scale = Math.min((width - 4) / iw, (height - 4) / ih);
    const dw = iw * scale, dh = ih * scale;
    ctx.drawImage(img, (width - dw) / 2 * ratio, (height - dh) / 2 * ratio, dw * ratio, dh * ratio);
    return c;
  }
  function artworkDataUrl(name, colorIndex) {
    const img = tamiyaSprite(name, colorIndex);
    if (!img) return null;
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/png');
  }

  function createTileCanvas(name, colorIndex, lanes, dpr) {
    const def = defFor(name);
    if (!def || def.action) return null;
    const ratio = dpr || 2;
    const c = document.createElement('canvas');
    c.width = Math.ceil(def.w * ratio); c.height = Math.ceil(def.h * ratio);
    const ctx = c.getContext('2d');
    // Every plan tile is now the untouched 96lou bitmap, not only the sidebar
    // icon. Ports are mapped exactly onto our connector footprint so seams
    // stay closed even where the original art is asymmetric.
    const img = tamiyaSprite(name, colorIndex);
    if (!img) return null;
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.scale(ratio, ratio);
    ctx.translate(def.w / 2, def.h / 2);
    if (def.kind === 'curve') {
      // Curves stay as the rounded annular-arc drawing: it meets every
      // straight port pixel-for-pixel without the white slivers a mapped
      // asymmetric reference bitmap leaves at the seam.
      const localDef = Object.assign({}, def, { lanes: lanes || (TOOLS3.includes(def) ? 3 : 5) });
      drawTile(ctx, localDef, colorIndex);
      return c;
    }
    // Native wave ports sit 3 px (3-lane) or 6 px (5-lane) below the
    // sprite centre. Raising the bitmap aligns those ports with straights.
    const waveLift = name === 'Chi1' ? 3 : name === 'Chi2' ? 6 : 0;
    if (waveLift) ctx.translate(0, -waveLift);
    ctx.scale(def.w / iw, name === 'Chi1' || name === 'Chi2' ? 1 : def.h / ih);
    ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
    return c;
  }

  window.MiniTrackTiles = {
    TINTS, TOOLS3, TOOLS5, U3, U5, LANE_WIDTH,
    defFor, toolsFor, unitFor, toneFor, paletteFor, rotatePoint, verticesOf, worldVertices, hitTest,
    drawTile, createTileCanvas, createIconCanvas, artworkDataUrl, loadTileSprites, colorCount, ASSET_ROOT, SPRITE_COUNTS
  };
})();
