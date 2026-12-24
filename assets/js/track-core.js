/*!
 * Mini 4WD Lab — Track lab 3D engine
 * Self-contained, dependency-free Canvas renderer shared by the planner and its
 * single-file offline export. Units are "track cells" (one modular section).
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const TYPE_ORDER = ['straight', 'curve', 'banked', 'bankstraight', 'lanechange', 'hump', 'wave'];
  const RAIL_W = 0.048;
  const RAIL_H = 0.105;
  const LANE_WALL_H = 0.052;
  const LANE_WALL_HALF = 0.02;
  // Low rounded ridge profile, sampled across each interior divider: [offset, height fraction, tone].
  // This mirrors the soft same-material rails in the reference photo instead of tall box walls.
  const LANE_RIDGE_PROFILE = [
    [-1, 0, 0.48], [-0.78, 0.43, 0.67], [-0.48, 0.82, 0.88], [-0.16, 0.98, 1.0],
    [0.18, 1, 1.055], [0.5, 0.82, 0.9], [0.8, 0.43, 0.68], [1, 0, 0.48]
  ];
  const BASE_DEPTH = 0.075;
  const TILT = 0.15;

  const DEFS = {
    straight: { ports: [0, 2], kind: 'straight', color: '#e7edf1', side: '#4b6272' },
    curve: { ports: [2, 1], kind: 'curve', color: '#d6e1e9', side: '#436274' },
    banked: { ports: [2, 1], kind: 'curve', color: '#a8c4d8', side: '#365b71' },
    bankstraight: { ports: [0, 2], kind: 'straight', color: '#d7c9a5', side: '#6f654d' },
    start: { ports: [0, 2], kind: 'straight', color: '#e9e5d7', side: '#66717a' },
    slope: { ports: [0, 2], kind: 'slope', color: '#d5c08b', side: '#6f5e39' },
    lanechange: { ports: [0, 2], kind: 'straight', color: '#cbd3e4', side: '#4b5b7a' },
    hump: { ports: [0, 2], kind: 'hump', color: '#acd6d0', side: '#37645e' },
    wave: { ports: [0, 2], kind: 'wave', color: '#b6cfe7', side: '#3b5d78' }
  };

  function normalizeLane(laneCount) {
    return Number(laneCount) === 5 ? 5 : 3;
  }
  function laneMetrics(laneCount) {
    const lanes = normalizeLane(laneCount);
    const laneW = lanes === 5 ? 0.158 : 0.18;
    return { lanes, laneW, half: (lanes * laneW) / 2 };
  }
  function rotMod(rot) {
    return ((Number(rot) || 0) % 4 + 4) % 4;
  }
  function rotXY(lx, ly, rot) {
    const r = rotMod(rot);
    const c = [1, 0, -1, 0][r];
    const s = [0, 1, 0, -1][r];
    return [lx * c - ly * s, lx * s + ly * c];
  }
  function portsFor(piece) {
    const def = DEFS[piece.type] || DEFS.straight;
    return def.ports.map((d) => (d + rotMod(piece.rot)) % 4);
  }
  function boundaryKey(x, y, dir) {
    return `${x * 2 + DIRS[dir][0]},${y * 2 + DIRS[dir][1]}`;
  }

  /** Turn a compact operations string into a snapped, closed-loop layout. */
  function buildFromOps(ops) {
    const pieces = [];
    let x = 0, y = 0, d = 0;
    const chars = String(ops || '').replace(/\s+/g, '');
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (i > 0) { x += DIRS[d][0]; y += DIRS[d][1]; }
      let type = 'straight';
      let rot = d;
      let nextDir = d;
      if (ch === 'l') { type = 'curve'; nextDir = (d + 1) % 4; }
      else if (ch === 'r') { type = 'curve'; rot = (d + 1) % 4; nextDir = (d + 3) % 4; }
      else if (ch === 'b') { type = 'banked'; nextDir = (d + 1) % 4; }
      else if (ch === 'B') { type = 'banked'; rot = (d + 1) % 4; nextDir = (d + 3) % 4; }
      else if (ch === 'c') type = 'lanechange';
      else if (ch === 'h') type = 'hump';
      else if (ch === 'w') type = 'wave';
      pieces.push({ id: `p${i + 1}`, type, x, y, rot, placedAt: 0 });
      d = nextDir;
    }
    return pieces;
  }

  function allPorts(pieces) {
    const map = new Map();
    for (const p of pieces) {
      for (const dir of portsFor(p)) {
        const key = boundaryKey(p.x, p.y, dir);
        if (!map.has(key)) map.set(key, []);
        map.get(key).push({ pieceId: p.id, dir, x: p.x, y: p.y, key });
      }
    }
    return map;
  }

  /** An open end is a connector boundary used by only one section. */
  function freePorts(pieces) {
    const map = allPorts(pieces);
    const free = [];
    for (const ports of map.values()) {
      if (ports.length === 1) {
        const p = ports[0];
        free.push({
          pieceId: p.pieceId, dir: p.dir, x: p.x, y: p.y, key: p.key,
          wx: p.x + DIRS[p.dir][0] * 0.5, wy: p.y + DIRS[p.dir][1] * 0.5,
          _count: 1
        });
      }
    }
    return free;
  }

  function openEndCount(pieces) {
    const map = allPorts(pieces);
    let n = 0;
    for (const ports of map.values()) if (ports.length === 1) n++;
    return n;
  }

  /** Returns the first valid cell/orientation for a piece, or null. */
  function findPlacement(pieces, type, point, options) {
    const def = DEFS[type] || DEFS.straight;
    const opts = options || {};
    const occupied = new Set(pieces.map((p) => `${p.x},${p.y}`));
    if (!pieces.length) {
      return { x: Math.round(point.x), y: Math.round(point.y), rot: 0, snap: false, connectTo: null };
    }
    const free = freePorts(pieces);
    let best = null;
    for (const fp of free) {
      const cx = fp.x + DIRS[fp.dir][0];
      const cy = fp.y + DIRS[fp.dir][1];
      if (occupied.has(`${cx},${cy}`)) continue;
      for (let rot = 0; rot < 4; rot++) {
        const dirs = def.ports.map((q) => (q + rot) % 4);
        const entry = (fp.dir + 2) % 4;
        if (!dirs.includes(entry)) continue;
        const exits = dirs.filter((q) => q !== entry);
        if (!exits.length) continue;
        const ex = cx + DIRS[exits[0]][0] * 0.5;
        const ey = cy + DIRS[exits[0]][1] * 0.5;
        const centerDist = Math.hypot(point.x - cx, point.y - cy);
        const exitDist = Math.hypot(point.x - ex, point.y - ey);
        const score = centerDist + exitDist * 0.34;
        if (centerDist <= (opts.snapDistance || 2.75) && (!best || score < best.score - 0.0001)) {
          best = { x: cx, y: cy, rot, snap: true, connectTo: fp, score, _exitDist: exitDist };
        }
      }
    }
    if (best) return best;

    // Empty table around the drop point: choose the nearest free cell.
    const roundX = Math.round(point.x);
    const roundY = Math.round(point.y);
    let freeCell = null;
    let freeDist = Infinity;
    for (let radius = 0; radius <= 5 && !freeCell; radius++) {
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
          const tx = roundX + dx, ty = roundY + dy;
          if (occupied.has(`${tx},${ty}`)) continue;
          const d = Math.hypot(point.x - tx, point.y - ty);
          if (d < freeDist - 0.0001) { freeDist = d; freeCell = { x: tx, y: ty }; }
        }
      }
    }
    if (!freeCell) return null;
    return { ...freeCell, rot: 0, snap: false, connectTo: null };
  }

  function boundPoint(candidate) {
    if (!candidate || !candidate.connectTo) return null;
    const fp = candidate.connectTo;
    return { x: fp.wx, y: fp.wy, z: 0.07 };
  }

  /* ───────────────────────────── Canvas 3D scene ───────────────────────────── */

  function hexRgb(hex) {
    const h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function shade(hex, factor) {
    const v = hexRgb(hex).map((c) => Math.max(0, Math.min(255, Math.round(c * factor))));
    return `rgb(${v[0]},${v[1]},${v[2]})`;
  }

  function createScene(canvas, options) {
    const opts = options || {};
    const ctx = canvas.getContext('2d');
    const artTextures = {};
    const scene = {
      canvas, ctx, pieces: [], laneCount: 3, selectionId: null, ghost: null, pulses: [],
      width: 1, height: 1, dpr: 1, _raf: 0, _dirty: true,
      camera: { yaw: opts.yaw === undefined ? -0.62 : opts.yaw, pitch: opts.pitch === undefined ? 0.64 : opts.pitch, zoom: 1, fitScale: 70, tx: 0, ty: 0, tz: 0.08 }
    };
    const cam = scene.camera;

    scene.resize = function () {
      const r = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width || canvas.clientWidth || 1));
      const h = Math.max(1, Math.round(r.height || canvas.clientHeight || 1));
      const dpr = Math.max(1, Math.min(2.5, global.devicePixelRatio || 1));
      scene.width = w; scene.height = h; scene.dpr = dpr;
      const pxW = Math.round(w * dpr), pxH = Math.round(h * dpr);
      if (canvas.width !== pxW || canvas.height !== pxH) { canvas.width = pxW; canvas.height = pxH; }
      scene._dirty = true;
    };

    scene.project = function (x, y, z) {
      const dx = x - cam.tx, dy = y - cam.ty, dz = z - cam.tz;
      const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
      const rx = dx * cy - dy * sy;
      const ry = dx * sy + dy * cy;
      const pitchSin = Math.sin(cam.pitch), pitchCos = Math.cos(cam.pitch);
      const scale = cam.fitScale * cam.zoom;
      return {
        x: scene.width / 2 + rx * scale,
        y: scene.height / 2 + (ry * pitchSin - dz * pitchCos) * scale,
        depth: ry * pitchCos + dz * pitchSin,
        rx, ry, scale
      };
    };

    scene.unproject = function (sx, sy, z) {
      const scale = cam.fitScale * cam.zoom;
      const rx = (sx - scene.width / 2) / scale;
      const dz = (z || 0) - cam.tz;
      const ry = ((sy - scene.height / 2) / scale + dz * Math.cos(cam.pitch)) / Math.sin(cam.pitch);
      const cy = Math.cos(cam.yaw), syaw = Math.sin(cam.yaw);
      return { x: cam.tx + rx * cy + ry * syaw, y: cam.ty - rx * syaw + ry * cy };
    };

    scene.fitView = function (keepZoom) {
      if (!scene.pieces.length) {
        cam.tx = 0.5; cam.ty = 0.5; cam.tz = 0.06; cam.fitScale = 88;
        if (!keepZoom) cam.zoom = 1;
        scene._dirty = true; return;
      }
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const p of scene.pieces) {
        const def = DEFS[p.type] || DEFS.straight;
        const span = def.kind === 'curve' ? 1 : Math.max(0.15, Number(p.span) || 1);
        const quarter = ((Number(p.rot) || 0) % 2 + 2) % 2;
        const ex = (quarter ? Math.max(1, span) : span) / 2;
        const ey = (quarter ? span : Math.max(1, span)) / 2;
        minX = Math.min(minX, p.x - ex); maxX = Math.max(maxX, p.x + ex);
        minY = Math.min(minY, p.y - ey); maxY = Math.max(maxY, p.y + ey);
      }
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      const yc = Math.cos(cam.yaw), ys = Math.sin(cam.yaw);
      const ps = Math.sin(cam.pitch), pc = Math.cos(cam.pitch);
      let sMinX = Infinity, sMaxX = -Infinity, sMinY = Infinity, sMaxY = -Infinity;
      for (const x of [minX - 0.62, maxX + 0.62]) {
        for (const y of [minY - 0.62, maxY + 0.62]) {
          for (const z of [-0.16, 0.46]) {
            const dx = x - cx, dy = y - cy;
            const rx = dx * yc - dy * ys;
            const ry = dx * ys + dy * yc;
            const sx = rx;
            const sy = ry * ps - (z - 0.06) * pc;
            sMinX = Math.min(sMinX, sx); sMaxX = Math.max(sMaxX, sx);
            sMinY = Math.min(sMinY, sy); sMaxY = Math.max(sMaxY, sy);
          }
        }
      }
      const sx = (scene.width - 58) / Math.max(1, sMaxX - sMinX);
      const sy = (scene.height - 74) / Math.max(1, sMaxY - sMinY);
      cam.fitScale = Math.max(22, Math.min(150, Math.min(sx, sy)));
      cam.tx = cx; cam.ty = cy; cam.tz = 0.06;
      if (!keepZoom) cam.zoom = 1;
      scene._dirty = true;
    };

    scene.requestRender = function () {
      if (scene._raf) return;
      scene._raf = global.requestAnimationFrame((ts) => { scene._raf = 0; scene.draw(ts); });
    };
    scene.setPieces = function (pieces, laneCount) {
      scene.pieces = pieces || [];
      if (laneCount) scene.laneCount = normalizeLane(laneCount);
      scene._dirty = true; scene.requestRender();
    };
    scene.setArtLibrary = function (library) {
      for (const [key, src] of Object.entries(library || {})) {
        if (!src || artTextures[key]) continue;
        const img = new Image();
        img.onload = () => { artTextures[key] = img; scene.requestRender(); };
        img.src = src;
      }
    };
    scene.setLaneCount = function (laneCount) { scene.laneCount = normalizeLane(laneCount); scene._dirty = true; scene.requestRender(); };
    scene.setSelection = function (id) { scene.selectionId = id || null; scene._dirty = true; scene.requestRender(); };
    scene.setGhost = function (ghost) { scene.ghost = ghost || null; scene._dirty = true; scene.requestRender(); };
    scene.invalidate = function () { scene._dirty = true; scene.requestRender(); };
    scene.pulse = function (x, y, z) {
      scene.pulses.push({ x, y, z: z === undefined ? 0.08 : z, t: performance.now() });
      scene.requestRender();
    };

    /* Sampled centreline in world coordinates. Ports sit at +/-0.5 and line up on shared cell edges. */
    function sampleLocal(piece) {
      const def = DEFS[piece.type] || DEFS.straight;
      const kind = def.kind;
      const n = kind === 'curve' || kind === 'hump' || kind === 'slope' ? 12 : kind === 'wave' ? 18 : kind === 'lanechange' ? 8 : 4;
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        let lx, ly, z = 0;
        if (kind === 'curve') {
          const a = -Math.PI / 2 + t * Math.PI / 2;
          lx = -0.5 + 0.5 * Math.cos(a); ly = 0.5 + 0.5 * Math.sin(a);
        } else {
          const span = Math.max(0.15, Number(piece.span) || 1);
          lx = (-0.5 + t) * span; ly = 0;
          if (kind === 'hump') z = 0.27 * Math.pow(Math.sin(Math.PI * t), 1.35);
          else if (kind === 'wave') z = 0.072 * Math.pow(Math.sin(TAU * t), 2);
          else if (kind === 'slope') {
            const incline = Math.max(8, Math.min(40, Number(piece.incline) || 20));
            z = t * span * Math.tan(incline * Math.PI / 180);
          }
        }
        // Mirrored curves are the opposite-hand bend (left instead of right).
        const [rx, ry] = rotXY(lx, piece.mirror ? -ly : ly, piece.rot);
        pts.push({ x: piece.x + rx, y: piece.y + ry, z });
      }
      for (let i = 0; i <= n; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
        let tx = b.x - a.x, ty = b.y - a.y;
        const len = Math.hypot(tx, ty) || 1;
        pts[i].nx = -ty / len; pts[i].ny = tx / len;
      }
      return pts;
    }

    function addFacesForPiece(piece, faces, project, now, ghost) {
      const def = DEFS[piece.type] || DEFS.straight;
      const modelColor = (piece.paint && piece.paint.color) || def.color;
      const modelSide = (piece.paint && piece.paint.side) || def.side;
      const railTop = piece.paint && piece.paint.top;
      const samples = sampleLocal(piece);
      const n = samples.length - 1;
      const metrics = laneMetrics(scene.laneCount);
      const half = metrics.half;
      const isBanked = piece.type === 'banked';
      let lift = 0;
      if (piece.placedAt) {
        const age = Math.max(0, now - piece.placedAt);
        if (age < 320) lift = 0.48 * Math.pow(1 - age / 320, 2);
      }
      function wp(s, off, extra) {
        const z = s.z + (isBanked ? TILT * (off / half) : 0) + (extra || 0) + lift;
        return { x: s.x + s.nx * off, y: s.y + s.ny * off, z };
      }
      function add(points, fill, bias, groupDepth, order, wallLayer) {
        let depth = 0, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        const proj = [];
        for (const w of points) {
          const p = project(w.x, w.y, w.z);
          proj.push(p); depth += p.depth;
          if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
        }
        if (maxX < -30 || minX > scene.width + 30 || maxY < -30 || minY > scene.height + 30) return;
        const surfaceDepth = depth / points.length + (bias || 0);
        faces.push({ pts: proj, depth: surfaceDepth, sortDepth: groupDepth === undefined ? surfaceDepth : groupDepth, order: order || 0, wallLayer: !!wallLayer, fill, ghost: !!ghost });
      }

      // Raised deck surface — full-width ribbons, lightly shaded at rises.
      for (let i = 0; i < n; i++) {
        const a = samples[i], b = samples[i + 1];
        const tone = 0.9 + 0.1 * Math.min(1, ((a.z + b.z) / 2) / 0.24);
        add([wp(a, -half, 0), wp(a, half, 0), wp(b, half, 0), wp(b, -half, 0)], shade(modelColor, tone));
      }
      // Checkered start band on start-line pieces, visible in the 3D model.
      if (piece.type === 'start') {
        const cols = 4, cell = 0.065, x0 = -cols * cell / 2;
        for (let r = 0; r < metrics.lanes; r++) for (let c = 0; c < cols; c++) {
          if ((r + c) % 2) continue;
          const y0 = -half + r * metrics.laneW + 0.018, y1 = y0 + metrics.laneW - 0.036;
          const xa = x0 + c * cell, xb = xa + cell;
          add([[xa, y0], [xb, y0], [xb, y1], [xa, y1]].map(([lx, ly]) => {
            const q = rotXY(lx, ly, piece.rot);
            return { x: piece.x + q[0], y: piece.y + q[1], z: 0.012 + lift };
          }), 'rgba(31,52,68,.62)');
        }
      }
      // Raised rounded lane dividers, like the soft moulded ribs on a real
      // Mini 4WD track. Each boundary is built from longitudinal bevel bands
      // (dark feet -> bright crown) so it reads as a rounded wall rather than
      // a painted stripe. They follow straights, bends, waves and humps.
      for (let boundary = 1; boundary < metrics.lanes; boundary++) {
        const off = -half + boundary * metrics.laneW;
        for (let i = 0; i < n; i++) {
          const a = samples[i], b = samples[i + 1];
          // All bevel bands of a divider section share one painter depth;
          // the raised ribs are drawn after the flat deck surfaces.
          const capAw = wp(a, off, LANE_WALL_H), capBw = wp(b, off, LANE_WALL_H);
          const capA = project(capAw.x, capAw.y, capAw.z);
          const capB = project(capBw.x, capBw.y, capBw.z);
          const groupDepth = (capA.depth + capB.depth) / 2;
          // Draw only the side facing the camera. Painting the hidden back
          // face after a neighbouring cap caused triangular bite marks.
          const nx = (a.nx + b.nx) / 2, ny = (a.ny + b.ny) / 2;
          const facing = nx * Math.sin(scene.camera.yaw) + ny * Math.cos(scene.camera.yaw);
          // Write the longitudinal bevel strips far-to-near so their shared
          // edges meet cleanly and the bright crown stays continuous.
          for (let k = 0; k < LANE_RIDGE_PROFILE.length - 1; k++) {
            const j = facing > 0 ? k : LANE_RIDGE_PROFILE.length - 2 - k;
            const p = LANE_RIDGE_PROFILE[j], q = LANE_RIDGE_PROFILE[j + 1];
            add([
              wp(a, off + p[0] * LANE_WALL_HALF, p[1] * LANE_WALL_H),
              wp(b, off + p[0] * LANE_WALL_HALF, p[1] * LANE_WALL_H),
              wp(b, off + q[0] * LANE_WALL_HALF, q[1] * LANE_WALL_H),
              wp(a, off + q[0] * LANE_WALL_HALF, q[1] * LANE_WALL_H)
            ], shade(modelColor, (p[2] + q[2]) / 2), 0, groupDepth, k, true);
          }
        }
      }
      // Side rails: inner wall, rounded rail top, outer skirt.
      for (const sign of [-1, 1]) {
        const offIn = sign * half;
        const offOut = sign * (half + RAIL_W);
        for (let i = 0; i < n; i++) {
          const a = samples[i], b = samples[i + 1];
          const ai0 = wp(a, offIn, 0), ai1 = wp(b, offIn, 0);
          const at0 = wp(a, offIn, RAIL_H), at1 = wp(b, offIn, RAIL_H);
          const ao0 = wp(a, offOut, RAIL_H), ao1 = wp(b, offOut, RAIL_H);
          const ab0 = wp(a, offOut, -BASE_DEPTH), ab1 = wp(b, offOut, -BASE_DEPTH);
          add([ai0, ai1, at1, at0], shade(modelSide, 0.86));
          add([at0, at1, ao1, ao0], sign > 0 ? (railTop || '#f7fafc') : (railTop ? shade(railTop, 0.94) : '#edf4f8'));
          add([ao0, ao1, ab1, ab0], shade(modelSide, 0.72));
        }
      }
      // Small cream chevrons on lane-change decks make the crossover readable in 3D.
      if (piece.type === 'lanechange') {
        const span = Math.max(0.15, Number(piece.span) || 1);
        const repeats = Math.max(1, Math.round(span));
        for (let repeat = 0; repeat < repeats; repeat++) for (const base of [-0.2, 0.19]) {
          const cx = base + (repeat - (repeats - 1) / 2) * 1;
          const ptsLocal = [[cx - 0.105, -half + 0.065], [cx, -half * 0.15], [cx + 0.105, -half + 0.065], [cx + 0.105, -half + 0.12], [cx, -half * 0.15 + 0.052], [cx - 0.105, -half + 0.12]];
          // Two mirrored chevrons read as a lane-change marker.
          add(ptsLocal.map(([lx, ly]) => { const a = rotXY(lx, ly, piece.rot); return { x: piece.x + a[0], y: piece.y + a[1], z: 0.018 + lift }; }), 'rgba(38,56,78,.58)');
          add(ptsLocal.map(([lx, ly]) => { const a = rotXY(lx, -ly, piece.rot); return { x: piece.x + a[0], y: piece.y + a[1], z: 0.018 + lift }; }), 'rgba(38,56,78,.38)');
        }
      }
    }

    /**
     * The reference lane-changers have interwoven plan shapes (a raised
     * overpass, the rainbow bend, the portrait burning changer and the wide
     * five-lane weave). Rendering their original artwork as thickened textured
     * slabs keeps those real outlines in the 3D view instead of replacing them
     * with a generic rectangular lane-change cell.
     */
    function drawArtworkPieces(now) {
      const project = scene.project;
      function drawLan1Flyover(piece) {
        // Real 3-lane grade-separated interchange: one lane rises from the
        // lower-left lane, crosses over the other two and lands in the upper-
        // right lane. The path follows the gray ribbon in the 96lou artwork.
        const halfW = .083, H = .235, N = 36, pts = [];
        const world = (lx, ly, z) => {
          const q = rotXY(lx, piece.mirror ? -ly : ly, piece.rot);
          return project(piece.x + q[0], piece.y + q[1], z);
        };
        for (let i = 0; i <= N; i++) {
          const t = i / N, px = t * 162;
          const py = 6 + 24 / (1 + Math.exp((px - 78) / 10));
          const lx = px / 81 - 1, ly = (py - 18) / 72;
          const z = H * Math.pow(Math.sin(Math.PI * t), 1.22);
          pts.push({ z, l: world(lx, ly - halfW, z), r: world(lx, ly + halfW, z), c: world(lx, ly, z) });
        }
        const paint = piece.paint || { color: '#e7edf1', side: '#4b6272', top: '#ffffff' };
        const sideNear = shade(paint.side, .68), sideFar = shade(paint.side, .9);
        ctx.save();
        ctx.lineJoin = 'round';
        // Thickness of the elevated lane down to deck level.
        for (let i = 0; i < N; i++) {
          const a = pts[i], b = pts[i + 1];
          // Use projected x/y at z=0 for the base corners.
          const aL = world((i / N * 162) / 81 - 1, (6 + 24 / (1 + Math.exp((i / N * 162 - 78) / 10)) - 18) / 72 - halfW, 0);
          const bL = world(((i + 1) / N * 162) / 81 - 1, (6 + 24 / (1 + Math.exp(((i + 1) / N * 162 - 78) / 10)) - 18) / 72 - halfW, 0);
          const aR = world((i / N * 162) / 81 - 1, (6 + 24 / (1 + Math.exp((i / N * 162 - 78) / 10)) - 18) / 72 + halfW, 0);
          const bR = world(((i + 1) / N * 162) / 81 - 1, (6 + 24 / (1 + Math.exp(((i + 1) / N * 162 - 78) / 10)) - 18) / 72 + halfW, 0);
          ctx.fillStyle = sideNear;
          ctx.beginPath(); ctx.moveTo(a.r.x, a.r.y); ctx.lineTo(b.r.x, b.r.y); ctx.lineTo(bR.x, bR.y); ctx.lineTo(aR.x, aR.y); ctx.closePath(); ctx.fill();
          ctx.fillStyle = sideFar;
          ctx.beginPath(); ctx.moveTo(a.l.x, a.l.y); ctx.lineTo(b.l.x, b.l.y); ctx.lineTo(bL.x, bL.y); ctx.lineTo(aL.x, aL.y); ctx.closePath(); ctx.fill();
        }
        for (let i = 0; i < N; i++) {
          const a = pts[i], b = pts[i + 1], t = (i + .5) / N;
          ctx.fillStyle = shade(paint.color, .9 + .16 * Math.sin(Math.PI * t));
          ctx.beginPath(); ctx.moveTo(a.l.x, a.l.y); ctx.lineTo(a.r.x, a.r.y); ctx.lineTo(b.r.x, b.r.y); ctx.lineTo(b.l.x, b.l.y); ctx.closePath(); ctx.fill();
        }
        // Bright moulded side-rails tracing both edges of the overpass.
        for (const side of ['l', 'r']) {
          ctx.strokeStyle = shade(paint.side, .78); ctx.lineWidth = 2.6;
          ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[side].x, q[side].y) : ctx.moveTo(q[side].x, q[side].y)); ctx.stroke();
          ctx.strokeStyle = paint.top || '#ffffff'; ctx.lineWidth = 1.25;
          ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[side].x, q[side].y) : ctx.moveTo(q[side].x, q[side].y)); ctx.stroke();
        }
        // A soft crown highlight runs down the bridge's centre.
        ctx.strokeStyle = 'rgba(255,255,255,.38)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q.c.x, q.c.y - 1) : ctx.moveTo(q.c.x, q.c.y - 1)); ctx.stroke();
        ctx.restore();
      }
      const items = scene.pieces.filter((p) => p.art && (p.art.indexOf('Lan1.') === 0 || artTextures[p.art]));
      items.sort((a, b) => project(a.x, a.y, 0).depth - project(b.x, b.y, 0).depth);
      for (const piece of items) {
        if (piece.art.indexOf('Lan1.') === 0) { drawLan1Flyover(piece); continue; }
        const img = artTextures[piece.art];
        const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
        const hw = (piece.artW || 1) / 2, hh = (piece.artH || 1) / 2;
        const corner = (lx, ly, z) => {
          const q = rotXY(lx, piece.mirror ? -ly : ly, piece.rot);
          return project(piece.x + q[0], piece.y + q[1], z);
        };
        const layer = (z, dark) => {
          const p0 = corner(-hw, -hh, z), p1 = corner(hw, -hh, z), p3 = corner(-hw, hh, z);
          ctx.save();
          if (dark) ctx.filter = 'brightness(.4) saturate(.65)';
          ctx.transform((p1.x - p0.x) / iw, (p1.y - p0.y) / iw, (p3.x - p0.x) / ih, (p3.y - p0.y) / ih, p0.x, p0.y);
          ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0);
          ctx.restore();
        };
        // Extruded side wall (stacked dark slices), then the coloured top.
        for (let z = -0.03; z < 0.048; z += 0.016) layer(z, true);
        layer(0.058, false);
      }
    }

    /** Painted START lettering and directional arrows on the 3D start decks. */
    function drawStartMarkings(now) {
      const project = scene.project;
      const metrics = laneMetrics(scene.laneCount);
      for (const piece of scene.pieces) {
        if (piece.type !== 'start') continue;
        const o = project(piece.x, piece.y, 0.032);
        const uv = (lx, ly) => { const q = rotXY(lx, piece.mirror ? -ly : ly, piece.rot); return [q[0], q[1]]; };
        const ux = uv(1, 0), uy = uv(0, 1);
        const px = project(piece.x + ux[0], piece.y + ux[1], 0.032);
        const py = project(piece.x + uy[0], piece.y + uy[1], 0.032);
        const span = Math.max(.15, Number(piece.span) || 1);
        ctx.save();
        ctx.transform(px.x - o.x, px.y - o.y, py.x - o.x, py.y - o.y, o.x, o.y);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.font = `italic 900 ${Math.min(.32, .16 + span * .075)}px Arial,Helvetica,sans-serif`;
        ctx.lineWidth = .038; ctx.strokeStyle = 'rgba(255,255,255,.86)';
        ctx.strokeText('START', span * .08, .005);
        ctx.fillStyle = '#334b5e';
        ctx.fillText('START', span * .08, .005);
        const red = !(piece.paint && piece.paint.color === '#ee8178');
        ctx.strokeStyle = ctx.fillStyle = red ? '#d92d27' : '#fff5ee';
        const x0 = -span * .4, x1 = -span * .1;
        for (const cy of [-metrics.half + metrics.laneW / 2, metrics.half - metrics.laneW / 2]) {
          ctx.lineWidth = .038; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x1 + .07, cy); ctx.lineTo(x1, cy - .07); ctx.lineTo(x1, cy + .07); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      // Inclined slopes show their real incline and print the angle on the ramp.
      for (const piece of scene.pieces) {
        if (piece.type !== 'slope') continue;
        const incline = Math.max(8, Math.min(40, Number(piece.incline) || 20));
        const span = Math.max(.15, Number(piece.span) || 1);
        const midZ = .5 * span * Math.tan(incline * Math.PI / 180) + .028;
        const o = project(piece.x, piece.y, midZ);
        const uv = (lx, ly) => { const q = rotXY(lx, piece.mirror ? -ly : ly, piece.rot); return [q[0], q[1]]; };
        const ux = uv(1, 0), uy = uv(0, 1);
        const px = project(piece.x + ux[0], piece.y + ux[1], midZ);
        const py = project(piece.x + uy[0], piece.y + uy[1], midZ);
        ctx.save();
        ctx.transform(px.x - o.x, px.y - o.y, py.x - o.x, py.y - o.y, o.x, o.y);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.font = `800 ${Math.min(.3, .13 + span * .28)}px Arial,Helvetica,sans-serif`;
        ctx.lineWidth = .034; ctx.strokeStyle = 'rgba(255,250,240,.9)';
        ctx.strokeText(incline + '°', 0, 0);
        ctx.fillStyle = '#4d331e';
        ctx.fillText(incline + '°', 0, 0);
        ctx.restore();
      }
    }

    function drawGround(now) {
      const w = scene.width, h = scene.height;
      ctx.clearRect(0, 0, w, h);
      // subtle floor grid; it rotates with the model so the stage reads as a 3D table
      ctx.save();
      ctx.lineWidth = 1;
      const gy = -0.16;
      for (let i = -9; i <= 13; i++) {
        const a = scene.project(i, -8, gy), b = scene.project(i, 11, gy);
        ctx.strokeStyle = i === 0 ? 'rgba(130,180,211,.19)' : 'rgba(135,175,202,.075)';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        const c = scene.project(-8, i, gy), d = scene.project(13, i, gy);
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
      ctx.restore();

      // soft contact shadow under every section
      if (scene.pieces.length || scene.ghost) {
        ctx.save();
        ctx.filter = 'blur(7px)';
        ctx.fillStyle = 'rgba(0,10,20,.4)';
        ctx.beginPath();
        for (const p of scene.pieces.concat(scene.ghost ? [scene.ghost] : [])) {
          const s = sampleLocal(p);
          const m = laneMetrics(scene.laneCount);
          const ext = m.half + RAIL_W * 0.8;
          for (let i = 0; i < s.length; i++) {
            const pt = scene.project(s[i].x + s[i].nx * ext, s[i].y + s[i].ny * ext, gy);
            if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
          }
          for (let i = s.length - 1; i >= 0; i--) {
            const pt = scene.project(s[i].x - s[i].nx * ext, s[i].y - s[i].ny * ext, gy);
            ctx.lineTo(pt.x, pt.y);
          }
          ctx.closePath();
        }
        ctx.fill();
        ctx.restore();
      }
    }

    scene.draw = function (now) {
      now = now === undefined ? performance.now() : now;
      scene._dirty = false;
      const w = scene.width, h = scene.height, dpr = scene.dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGround(now);

      const faces = [];
      for (const p of scene.pieces) if (!p.art || p.art.indexOf('Lan1.') === 0) addFacesForPiece(p, faces, scene.project, now, false);
      if (scene.ghost) addFacesForPiece(scene.ghost, faces, scene.project, now, true);
      faces.sort((a, b) => (a.sortDepth - b.sortDepth) || (a.order - b.order) || (a.depth - b.depth));
      const wallAssemblies = faces.filter((f) => f.wallLayer).sort((a, b) => (a.sortDepth - b.sortDepth) || (a.order - b.order));
      const regularFaces = faces.filter((f) => !f.wallLayer);
      ctx.lineJoin = 'round';
      for (const f of regularFaces.concat(wallAssemblies)) {
        ctx.globalAlpha = f.ghost ? 0.6 : 1;
        ctx.beginPath();
        ctx.moveTo(f.pts[0].x, f.pts[0].y);
        for (let i = 1; i < f.pts.length; i++) ctx.lineTo(f.pts[i].x, f.pts[i].y);
        ctx.closePath();
        ctx.fillStyle = f.fill;
        ctx.fill();
        ctx.strokeStyle = f.fill;
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      drawArtworkPieces(now);
      drawStartMarkings(now);

      const selected = scene.selectionId ? scene.pieces.find((p) => p.id === scene.selectionId) : null;
      if (selected) {
        const corners = [[-0.51, -0.51], [0.51, -0.51], [0.51, 0.51], [-0.51, 0.51]].map(([x, y]) => scene.project(selected.x + x, selected.y + y, 0.07));
        ctx.save();
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = '#4ad3ff';
        ctx.shadowColor = 'rgba(74,211,255,.82)'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.moveTo(corners[0].x, corners[0].y);
        for (let i = 1; i < corners.length; i++) ctx.lineTo(corners[i].x, corners[i].y);
        ctx.closePath(); ctx.stroke();
        ctx.restore();
      }

      // Snap target under a dragged ghost.
      if (scene.ghost && scene.ghost.connectTo) {
        const fp = scene.ghost.connectTo;
        const pt = scene.project(fp.wx, fp.wy, 0.08);
        ctx.save();
        const pulse = 0.8 + 0.2 * Math.sin(now / 90);
        ctx.strokeStyle = 'rgba(111,222,255,.96)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(pt.x, pt.y, 11 * pulse, 5.5 * pulse, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(111,222,255,.85)';
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.6, 0, TAU); ctx.fill();
        ctx.restore();
      }

      // Expanding snap rings.
      scene.pulses = scene.pulses.filter((p) => now - p.t < 620);
      for (const p of scene.pulses) {
        const k = Math.max(0, (now - p.t) / 620);
        const pt = scene.project(p.x, p.y, p.z);
        const rx = 8 + 29 * k;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - k);
        ctx.strokeStyle = '#51d5ff'; ctx.lineWidth = 2.6 * (1 - k) + 0.6;
        ctx.beginPath(); ctx.ellipse(pt.x, pt.y, rx, rx * Math.max(0.35, Math.sin(cam.pitch)), 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }

      let animating = scene.pulses.length > 0;
      for (const p of scene.pieces) if (p.placedAt && now - p.placedAt < 330) animating = true;
      if (animating) scene.requestRender();
    };

    /** Select the section whose cell contains the screen point (if any). */
    scene.pick = function (clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left, y = clientY - rect.top;
      let best = null;
      for (const p of scene.pieces) {
        const pts = [[-0.54, -0.54], [0.54, -0.54], [0.54, 0.54], [-0.54, 0.54]].map(([dx, dy]) => scene.project(p.x + dx, p.y + dy, 0.08));
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i].x, yi = pts[i].y, xj = pts[j].x, yj = pts[j].y;
          if (((yi > y) !== (yj > y)) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        const c = scene.project(p.x, p.y, 0.08);
        const d = Math.hypot(c.x - x, c.y - y);
        if (!best || d < best.d) best = { id: p.id, d };
      }
      return best ? best.id : null;
    };

    scene.resize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        const oldW = scene.width, oldH = scene.height;
        scene.resize();
        if (oldW !== scene.width || oldH !== scene.height) scene.fitView(true);
        scene.requestRender();
      });
      ro.observe(canvas);
    }
    global.addEventListener('resize', () => { scene.resize(); scene.fitView(true); scene.requestRender(); });
    return scene;
  }

  global.MiniTrack3D = {
    TAU, DIRS, TYPE_ORDER, DEFS, RAIL_W, RAIL_H, LANE_WALL_H, LANE_WALL_HALF, LANE_RIDGE_PROFILE, BASE_DEPTH,
    normalizeLane, laneMetrics, portsFor, buildFromOps, freePorts, openEndCount, findPlacement, boundPoint,
    createScene, shade
  };
})(typeof window !== 'undefined' ? window : globalThis);
