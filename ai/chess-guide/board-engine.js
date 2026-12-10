/* ==========================================================================
   零基础玩棋全书 · 四大棋类 SVG 交互棋盘与完整规则引擎
   Gomoku (五子棋) · Xiangqi (中国象棋) · Chess (国际象棋) · Weiqi (围棋)
   ========================================================================== */

(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function addArrow(parent, x1, y1, x2, y2, color = '#f59e0b', width = 4.5) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 6) return;
    const ux = dx / len;
    const uy = dy / len;
    const headLen = 13;
    const endX = x2 - ux * (headLen * 0.72);
    const endY = y2 - uy * (headLen * 0.72);
    const g = el('g', { opacity: '0.9', 'pointer-events': 'none' }, parent);
    el('line', {
      x1: x1 + ux * 8,
      y1: y1 + uy * 8,
      x2: endX,
      y2: endY,
      stroke: color,
      'stroke-width': width,
      'stroke-linecap': 'round'
    }, g);
    const px = -uy;
    const py = ux;
    const tipX = x2 - ux * 2;
    const tipY = y2 - uy * 2;
    const baseX = x2 - ux * (headLen + 2);
    const baseY = y2 - uy * (headLen + 2);
    const p1 = `${tipX},${tipY}`;
    const p2 = `${baseX + px * 6.5},${baseY + py * 6.5}`;
    const p3 = `${baseX - px * 6.5},${baseY - py * 6.5}`;
    el('polygon', { points: `${p1} ${p2} ${p3}`, fill: color }, g);
  }

  function addWoodDefs(svg, prefix) {
    const defs = el('defs', {}, svg);
    const bgGrad = el('linearGradient', { id: `${prefix}-wood`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#e9c487' }, bgGrad);
    el('stop', { offset: '55%', 'stop-color': '#ddb06b' }, bgGrad);
    el('stop', { offset: '100%', 'stop-color': '#cc9a53' }, bgGrad);

    const bStone = el('radialGradient', { id: `${prefix}-black`, cx: '34%', cy: '28%', r: '68%' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#525b6e' }, bStone);
    el('stop', { offset: '38%', 'stop-color': '#1b202b' }, bStone);
    el('stop', { offset: '100%', 'stop-color': '#090b10' }, bStone);

    const wStone = el('radialGradient', { id: `${prefix}-white`, cx: '34%', cy: '28%', r: '68%' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#ffffff' }, wStone);
    el('stop', { offset: '62%', 'stop-color': '#eceff4' }, wStone);
    el('stop', { offset: '100%', 'stop-color': '#cbd5e1' }, wStone);

    const drop = el('filter', { id: `${prefix}-shadow`, x: '-25%', y: '-25%', width: '150%', height: '150%' }, defs);
    el('feDropShadow', { dx: '0.8', dy: '1.8', stdDeviation: '1.6', 'flood-color': '#000', 'flood-opacity': '0.35' }, drop);
    return defs;
  }

  let uidCounter = 0;
  function nextId(base) {
    uidCounter += 1;
    return `${base}-${uidCounter}`;
  }

  /* ========================================================================
     1. 五子棋 (GOMOKU) ENGINE & RENDERER
     ======================================================================== */
  const DIRS4 = [[0, 1], [1, 0], [1, 1], [1, -1]];

  function createEmptyGrid(size) {
    return Array.from({ length: size }, () => Array(size).fill(0));
  }

  function cloneGrid(grid) {
    return grid.map((row) => row.slice());
  }

  function parseStoneGrid(size, stones = []) {
    const grid = createEmptyGrid(size);
    for (const s of stones) {
      if (s.r >= 0 && s.r < size && s.c >= 0 && s.c < size) {
        grid[s.r][s.c] = s.color === 'B' || s.color === 1 ? 1 : 2;
      }
    }
    return grid;
  }

  function analyzeGomoku(grid, size) {
    const result = {
      winner: 0,
      winLine: [],
      overlines: [],
      threats: { 1: { openFour: 0, rushFour: 0, openThree: 0 }, 2: { openFour: 0, rushFour: 0, openThree: 0 } }
    };

    // Check 5-in-a-row or overline
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const color = grid[r][c];
        if (!color) continue;
        for (const [dr, dc] of DIRS4) {
          const pr = r - dr;
          const pc = c - dc;
          if (pr >= 0 && pr < size && pc >= 0 && pc < size && grid[pr][pc] === color) continue;
          const line = [[r, c]];
          let nr = r + dr;
          let nc = c + dc;
          while (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc] === color) {
            line.push([nr, nc]);
            nr += dr;
            nc += dc;
          }
          if (line.length === 5 && !result.winner) {
            result.winner = color;
            result.winLine = line;
          } else if (line.length >= 6) {
            result.overlines.push({ color, line });
            if (!result.winner) {
              result.winner = color;
              result.winLine = line;
            }
          }
        }
      }
    }

    // Pattern scan on each line for both colors
    for (const color of [1, 2]) {
      const seenOpenFour = new Set();
      const seenRushFour = new Set();
      const seenOpenThree = new Set();

      const scanLine = (coords) => {
        const str = coords.map(([r, c]) => (grid[r][c] === color ? 'X' : grid[r][c] === 0 ? '0' : 'O')).join('');
        // Open four: 0XXXX0
        for (let i = 0; i <= str.length - 6; i++) {
          if (str.slice(i, i + 6) === '0XXXX0') {
            seenOpenFour.add(`${coords[i + 1]}-${coords[i + 4]}`);
          }
        }
        // Rush four (5-window containing 4 X and 1 '0', not part of 0XXXX0)
        for (let i = 0; i <= str.length - 5; i++) {
          const sub = str.slice(i, i + 5);
          let xCount = 0;
          let zCount = 0;
          for (const ch of sub) {
            if (ch === 'X') xCount++;
            else if (ch === '0') zCount++;
          }
          if (xCount === 4 && zCount === 1) {
            // Check not already open four at boundaries
            const prev = i > 0 ? str[i - 1] : 'O';
            const next = i + 5 < str.length ? str[i + 5] : 'O';
            const isOpen = (sub === '0XXXX' && next === '0') || (sub === 'XXXX0' && prev === '0');
            if (!isOpen && prev !== 'X' && next !== 'X') {
              seenRushFour.add(`${coords[i]}-${coords[i + 4]}`);
            }
          }
        }
        // Open three: 0XXX0, 0X0XX0, 0XX0X0
        const o3Patterns = ['0XXX0', '0X0XX0', '0XX0X0'];
        for (const pat of o3Patterns) {
          const L = pat.length;
          for (let i = 0; i <= str.length - L; i++) {
            if (str.slice(i, i + L) === pat) {
              const prev = i > 0 ? str[i - 1] : 'O';
              const next = i + L < str.length ? str[i + L] : 'O';
              // For 0XXX0 need at least one extra empty side so it can become 0XXXX0
              if (pat === '0XXX0' && prev !== '0' && next !== '0') continue;
              if (prev !== 'X' && next !== 'X') {
                seenOpenThree.add(`${coords[i + 1]}-${coords[i + L - 2]}`);
              }
            }
          }
        }
      };

      // Rows
      for (let r = 0; r < size; r++) {
        scanLine(Array.from({ length: size }, (_, c) => [r, c]));
      }
      // Cols
      for (let c = 0; c < size; c++) {
        scanLine(Array.from({ length: size }, (_, r) => [r, c]));
      }
      // Diagonals (\)
      for (let k = -(size - 5); k <= size - 5; k++) {
        const coords = [];
        for (let r = 0; r < size; r++) {
          const c = r - k;
          if (c >= 0 && c < size) coords.push([r, c]);
        }
        if (coords.length >= 5) scanLine(coords);
      }
      // Anti-diagonals (/)
      for (let s = 4; s <= 2 * size - 6; s++) {
        const coords = [];
        for (let r = 0; r < size; r++) {
          const c = s - r;
          if (c >= 0 && c < size) coords.push([r, c]);
        }
        if (coords.length >= 5) scanLine(coords);
      }

      result.threats[color].openFour = seenOpenFour.size;
      result.threats[color].rushFour = seenRushFour.size;
      result.threats[color].openThree = seenOpenThree.size;
    }

    return result;
  }

  function renderGomoku(container, state, callbacks = {}) {
    const size = state.size || 11;
    const grid = state.grid || parseStoneGrid(size, state.stones || []);
    const viewSize = 440;
    const pad = 34;
    const step = (viewSize - pad * 2) / (size - 1);
    const prefix = nextId('gomoku');

    container.innerHTML = '';
    const svg = el('svg', { viewBox: `0 0 ${viewSize} ${viewSize}`, role: 'img', 'aria-label': '五子棋交互棋盘' }, container);
    addWoodDefs(svg, prefix);

    // Wood board
    el('rect', { x: 0, y: 0, width: viewSize, height: viewSize, rx: 14, fill: `url(#${prefix}-wood)` }, svg);
    // Subtle wood grain lines
    for (let i = 1; i < 14; i++) {
      el('line', {
        x1: 0, y1: i * 33, x2: viewSize, y2: i * 33 + (i % 2 ? 4 : -4),
        stroke: '#8a5d22', 'stroke-opacity': '0.07', 'stroke-width': '1.2'
      }, svg);
    }

    // Grid lines
    const gridG = el('g', { stroke: '#4d3314', 'stroke-opacity': '0.78' }, svg);
    for (let i = 0; i < size; i++) {
      const pos = pad + i * step;
      const sw = (i === 0 || i === size - 1) ? 1.8 : 1.1;
      el('line', { x1: pad, y1: pos, x2: viewSize - pad, y2: pos, 'stroke-width': sw }, gridG);
      el('line', { x1: pos, y1: pad, x2: pos, y2: viewSize - pad, 'stroke-width': sw }, gridG);
    }

    // Coordinates (subtle)
    const coordG = el('g', { fill: '#5b3b15', opacity: '0.62', 'font-size': '10.5', 'font-family': 'monospace', 'font-weight': '700' }, svg);
    for (let i = 0; i < size; i++) {
      const pos = pad + i * step;
      const colLabel = String.fromCharCode(65 + i);
      const tTop = el('text', { x: pos, y: 18, 'text-anchor': 'middle' }, coordG);
      tTop.textContent = colLabel;
      const tLeft = el('text', { x: 14, y: pos + 3.5, 'text-anchor': 'middle' }, coordG);
      tLeft.textContent = String(size - i);
    }

    // Star points
    const mid = Math.floor(size / 2);
    const stars = size === 11
      ? [[2, 2], [2, 8], [5, 5], [8, 2], [8, 8]]
      : size === 9
        ? [[2, 2], [2, 6], [4, 4], [6, 2], [6, 6]]
        : [[mid, mid]];
    for (const [sr, sc] of stars) {
      el('circle', {
        cx: pad + sc * step,
        cy: pad + sr * step,
        r: sr === mid && sc === mid ? 4.2 : 3.4,
        fill: '#3f280e'
      }, svg);
    }

    // Highlighted winning line
    if (state.winLine && state.winLine.length >= 2) {
      const [r1, c1] = state.winLine[0];
      const [r2, c2] = state.winLine[state.winLine.length - 1];
      el('line', {
        x1: pad + c1 * step,
        y1: pad + r1 * step,
        x2: pad + c2 * step,
        y2: pad + r2 * step,
        stroke: '#f59e0b',
        'stroke-width': 8,
        'stroke-linecap': 'round',
        opacity: '0.55'
      }, svg);
    }

    // Custom highlights / markers under or on empty points
    const marks = state.marks || [];
    for (const m of marks) {
      const cx = pad + m.c * step;
      const cy = pad + m.r * step;
      if (m.kind === 'ring' || m.kind === 'hint') {
        el('circle', {
          cx, cy, r: step * 0.36,
          fill: m.fill || 'rgba(16, 185, 129, 0.2)',
          stroke: m.color || '#10b981',
          'stroke-width': 2.6,
          class: m.pulse ? 'svg-pulse' : ''
        }, svg);
      } else if (m.kind === 'danger' || m.kind === 'forbidden') {
        const d = step * 0.23;
        el('circle', { cx, cy, r: step * 0.34, fill: 'rgba(239,68,68,0.16)', stroke: '#ef4444', 'stroke-width': 2 }, svg);
        el('line', { x1: cx - d, y1: cy - d, x2: cx + d, y2: cy + d, stroke: '#dc2626', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg);
        el('line', { x1: cx + d, y1: cy - d, x2: cx - d, y2: cy + d, stroke: '#dc2626', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg);
      } else if (m.kind === 'dot') {
        el('circle', { cx, cy, r: step * 0.18, fill: m.color || '#f59e0b' }, svg);
      }
      if (m.label) {
        const bg = el('rect', { x: cx - 10, y: cy - 9, width: 20, height: 18, rx: 5, fill: m.color || '#0f172a', opacity: '0.88' }, svg);
        void bg;
        const txt = el('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', fill: '#fff', 'font-size': '11', 'font-weight': '800' }, svg);
        txt.textContent = m.label;
      }
    }

    // Stones
    const numMap = state.moveNumbers || {};
    const stoneR = step * 0.43;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const v = grid[r][c];
        if (!v) continue;
        const cx = pad + c * step;
        const cy = pad + r * step;
        el('circle', {
          cx, cy, r: stoneR,
          fill: v === 1 ? `url(#${prefix}-black)` : `url(#${prefix}-white)`,
          stroke: v === 1 ? '#090b10' : '#94a3b8',
          'stroke-width': v === 1 ? 0.8 : 1.1,
          filter: `url(#${prefix}-shadow)`
        }, svg);

        const key = `${r},${c}`;
        const num = numMap[key];
        if (num !== undefined) {
          const t = el('text', {
            x: cx, y: cy + 4,
            'text-anchor': 'middle',
            fill: v === 1 ? '#f8fafc' : '#1e293b',
            'font-size': step * 0.34,
            'font-weight': '800',
            'font-family': 'monospace'
          }, svg);
          t.textContent = String(num);
        } else if (state.lastMove && state.lastMove[0] === r && state.lastMove[1] === c) {
          el('circle', {
            cx, cy, r: stoneR * 0.28,
            fill: 'none',
            stroke: v === 1 ? '#fbbf24' : '#ef4444',
            'stroke-width': 2.2
          }, svg);
        }
      }
    }

    // Arrows
    for (const a of (state.arrows || [])) {
      addArrow(svg, pad + a.from[1] * step, pad + a.from[0] * step, pad + a.to[1] * step, pad + a.to[0] * step, a.color || '#f59e0b');
    }

    // Interactive click hit layer
    if (callbacks.onIntersectionClick) {
      const hitG = el('g', {}, svg);
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const cx = pad + c * step;
          const cy = pad + r * step;
          const hit = el('circle', {
            cx, cy, r: step * 0.46,
            fill: 'transparent',
            class: 'board-clickable'
          }, hitG);
          hit.addEventListener('click', () => callbacks.onIntersectionClick(r, c));
        }
      }
    }
  }

  /* ========================================================================
     2. 中国象棋 (XIANGQI) ENGINE & RENDERER
     Grid: x = 0..8 (left to right), y = 0..9 (top Black 0..4, bottom Red 5..9)
     ======================================================================== */
  const XQ_LABELS = {
    r: { K: '帅', A: '仕', E: '相', H: '马', R: '车', C: '炮', P: '兵' },
    b: { K: '将', A: '士', E: '象', H: '马', R: '车', C: '炮', P: '卒' }
  };

  function xqKey(x, y) { return `${x},${y}`; }

  function clonePieces(map) {
    const out = {};
    for (const [k, v] of Object.entries(map)) out[k] = { ...v };
    return out;
  }

  function isGeneralsFacing(pieces) {
    let rk = null;
    let bk = null;
    for (const [k, p] of Object.entries(pieces)) {
      if (p.type === 'K') {
        const [x, y] = k.split(',').map(Number);
        if (p.color === 'r') rk = { x, y };
        else bk = { x, y };
      }
    }
    if (!rk || !bk || rk.x !== bk.x) return false;
    const minY = Math.min(rk.y, bk.y);
    const maxY = Math.max(rk.y, bk.y);
    for (let y = minY + 1; y < maxY; y++) {
      if (pieces[xqKey(rk.x, y)]) return false;
    }
    return true;
  }

  function getXiangqiPseudoAttacks(pieces, fromKey) {
    const p = pieces[fromKey];
    if (!p) return [];
    const [x, y] = fromKey.split(',').map(Number);
    const targets = [];
    const inBounds = (nx, ny) => nx >= 0 && nx <= 8 && ny >= 0 && ny <= 9;
    const enemyOrEmpty = (nx, ny) => {
      const t = pieces[xqKey(nx, ny)];
      return !t || t.color !== p.color;
    };

    if (p.type === 'K') {
      const yMin = p.color === 'r' ? 7 : 0;
      const yMax = p.color === 'r' ? 9 : 2;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 3 && nx <= 5 && ny >= yMin && ny <= yMax && enemyOrEmpty(nx, ny)) {
          targets.push({ x: nx, y: ny });
        }
      }
    } else if (p.type === 'A') {
      const yMin = p.color === 'r' ? 7 : 0;
      const yMax = p.color === 'r' ? 9 : 2;
      for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 3 && nx <= 5 && ny >= yMin && ny <= yMax && enemyOrEmpty(nx, ny)) {
          targets.push({ x: nx, y: ny });
        }
      }
    } else if (p.type === 'E') {
      const yMin = p.color === 'r' ? 5 : 0;
      const yMax = p.color === 'r' ? 9 : 4;
      for (const [dx, dy] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) {
        const nx = x + dx, ny = y + dy;
        const ex = x + dx / 2, ey = y + dy / 2;
        if (nx >= 0 && nx <= 8 && ny >= yMin && ny <= yMax && !pieces[xqKey(ex, ey)] && enemyOrEmpty(nx, ny)) {
          targets.push({ x: nx, y: ny });
        }
      }
    } else if (p.type === 'H') {
      const jumps = [
        [1, 2, 0, 1], [-1, 2, 0, 1],
        [1, -2, 0, -1], [-1, -2, 0, -1],
        [2, 1, 1, 0], [2, -1, 1, 0],
        [-2, 1, -1, 0], [-2, -1, -1, 0]
      ];
      for (const [dx, dy, lx, ly] of jumps) {
        const nx = x + dx, ny = y + dy;
        if (!inBounds(nx, ny)) continue;
        if (!pieces[xqKey(x + lx, y + ly)] && enemyOrEmpty(nx, ny)) {
          targets.push({ x: nx, y: ny });
        }
      }
    } else if (p.type === 'R') {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let nx = x + dx, ny = y + dy;
        while (inBounds(nx, ny)) {
          const hit = pieces[xqKey(nx, ny)];
          if (!hit) {
            targets.push({ x: nx, y: ny });
          } else {
            if (hit.color !== p.color) targets.push({ x: nx, y: ny });
            break;
          }
          nx += dx; ny += dy;
        }
      }
    } else if (p.type === 'C') {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let nx = x + dx, ny = y + dy;
        let jumped = false;
        while (inBounds(nx, ny)) {
          const hit = pieces[xqKey(nx, ny)];
          if (!jumped) {
            if (!hit) targets.push({ x: nx, y: ny });
            else jumped = true;
          } else if (hit) {
            if (hit.color !== p.color) targets.push({ x: nx, y: ny });
            break;
          }
          nx += dx; ny += dy;
        }
      }
    } else if (p.type === 'P') {
      const forward = p.color === 'r' ? -1 : 1;
      const crossed = p.color === 'r' ? y <= 4 : y >= 5;
      if (inBounds(x, y + forward) && enemyOrEmpty(x, y + forward)) {
        targets.push({ x, y: y + forward });
      }
      if (crossed) {
        for (const dx of [-1, 1]) {
          if (inBounds(x + dx, y) && enemyOrEmpty(x + dx, y)) {
            targets.push({ x: x + dx, y });
          }
        }
      }
    }
    return targets;
  }

  function isXiangqiInCheck(pieces, color) {
    let kingKey = null;
    for (const [k, p] of Object.entries(pieces)) {
      if (p.color === color && p.type === 'K') {
        kingKey = k;
        break;
      }
    }
    if (!kingKey) return false;
    if (isGeneralsFacing(pieces)) return true;
    const [kx, ky] = kingKey.split(',').map(Number);
    for (const [k, p] of Object.entries(pieces)) {
      if (p.color === color) continue;
      const moves = getXiangqiPseudoAttacks(pieces, k);
      if (moves.some((m) => m.x === kx && m.y === ky)) return true;
    }
    return false;
  }

  function getXiangqiMoves(pieces, fromKey, options = {}) {
    const p = pieces[fromKey];
    if (!p) return { legal: [], blocked: [] };
    const [x, y] = fromKey.split(',').map(Number);
    const legal = [];
    const blocked = [];
    const inBounds = (nx, ny) => nx >= 0 && nx <= 8 && ny >= 0 && ny <= 9;
    const enforceCheck = options.enforceCheck !== false;

    const tryPush = (nx, ny) => {
      const targetPiece = pieces[xqKey(nx, ny)];
      if (targetPiece && targetPiece.color === p.color) return;
      const sim = clonePieces(pieces);
      delete sim[fromKey];
      sim[xqKey(nx, ny)] = { ...p };
      if (isGeneralsFacing(sim)) {
        blocked.push({ x: nx, y: ny, reason: '不能走这里！移开后会导致“将帅直接照面”（王不见王规则）。' });
        return;
      }
      if (enforceCheck && isXiangqiInCheck(sim, p.color)) {
        blocked.push({ x: nx, y: ny, reason: '不能走这里！这步走完自家老帅/老将被将军了。' });
        return;
      }
      legal.push({ x: nx, y: ny, capture: Boolean(targetPiece) });
    };

    if (p.type === 'K') {
      const yMin = p.color === 'r' ? 7 : 0;
      const yMax = p.color === 'r' ? 9 : 2;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!inBounds(nx, ny)) continue;
        if (nx < 3 || nx > 5 || ny < yMin || ny > yMax) {
          blocked.push({ x: nx, y: ny, reason: '帅/将只能待在九宫格（3×3）皇宫里，不能出门！' });
        } else {
          tryPush(nx, ny);
        }
      }
    } else if (p.type === 'A') {
      const yMin = p.color === 'r' ? 7 : 0;
      const yMax = p.color === 'r' ? 9 : 2;
      for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 3 && nx <= 5 && ny >= yMin && ny <= yMax) tryPush(nx, ny);
      }
    } else if (p.type === 'E') {
      const yMin = p.color === 'r' ? 5 : 0;
      const yMax = p.color === 'r' ? 9 : 4;
      for (const [dx, dy] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) {
        const nx = x + dx, ny = y + dy;
        if (!inBounds(nx, ny)) continue;
        if (ny < yMin || ny > yMax) {
          blocked.push({ x: nx, y: ny, reason: '相/象是守家大臣，绝对不能越过楚河汉界！' });
          continue;
        }
        const ex = x + dx / 2, ey = y + dy / 2;
        if (pieces[xqKey(ex, ey)]) {
          blocked.push({ x: nx, y: ny, blocker: { x: ex, y: ey }, reason: '被“塞象眼”了！田字正中间有棋子挡住了去路。' });
          continue;
        }
        tryPush(nx, ny);
      }
    } else if (p.type === 'H') {
      const jumps = [
        [1, 2, 0, 1], [-1, 2, 0, 1],
        [1, -2, 0, -1], [-1, -2, 0, -1],
        [2, 1, 1, 0], [2, -1, 1, 0],
        [-2, 1, -1, 0], [-2, -1, -1, 0]
      ];
      for (const [dx, dy, lx, ly] of jumps) {
        const nx = x + dx, ny = y + dy;
        if (!inBounds(nx, ny)) continue;
        if (pieces[xqKey(x + lx, y + ly)]) {
          blocked.push({ x: nx, y: ny, blocker: { x: x + lx, y: y + ly }, reason: '被“蹩马腿”了！紧挨马脚的棋子绊住了马腿，跳不过去。' });
          continue;
        }
        tryPush(nx, ny);
      }
    } else if (p.type === 'R') {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let nx = x + dx, ny = y + dy;
        while (inBounds(nx, ny)) {
          const hit = pieces[xqKey(nx, ny)];
          if (!hit) {
            tryPush(nx, ny);
          } else {
            if (hit.color !== p.color) tryPush(nx, ny);
            break;
          }
          nx += dx; ny += dy;
        }
      }
    } else if (p.type === 'C') {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let nx = x + dx, ny = y + dy;
        let screen = null;
        while (inBounds(nx, ny)) {
          const hit = pieces[xqKey(nx, ny)];
          if (!screen) {
            if (!hit) {
              tryPush(nx, ny);
            } else {
              screen = { x: nx, y: ny };
              if (hit.color !== p.color) {
                blocked.push({ x: nx, y: ny, reason: '炮不能直接吃紧挨着的棋子！必须隔着正好 1 个“炮架”才能隔山打牛。' });
              }
            }
          } else if (hit) {
            if (hit.color !== p.color) tryPush(nx, ny);
            break;
          }
          nx += dx; ny += dy;
        }
      }
    } else if (p.type === 'P') {
      const forward = p.color === 'r' ? -1 : 1;
      const crossed = p.color === 'r' ? y <= 4 : y >= 5;
      if (inBounds(x, y + forward)) tryPush(x, y + forward);
      if (crossed) {
        if (inBounds(x - 1, y)) tryPush(x - 1, y);
        if (inBounds(x + 1, y)) tryPush(x + 1, y);
      } else {
        if (inBounds(x - 1, y)) blocked.push({ x: x - 1, y, reason: '小兵还没过楚河汉界，过河前只能往前冲，不能横走！' });
        if (inBounds(x + 1, y)) blocked.push({ x: x + 1, y, reason: '小兵还没过楚河汉界，过河前只能往前冲，不能横走！' });
      }
    }

    return { legal, blocked };
  }

  function renderXiangqi(container, state, callbacks = {}) {
    const viewW = 420;
    const viewH = 468;
    const padX = 32;
    const padY = 32;
    const cell = (viewW - padX * 2) / 8; // 44.5
    const prefix = nextId('xq');

    const px = (x) => padX + x * cell;
    const py = (y) => padY + y * cell;

    container.innerHTML = '';
    const svg = el('svg', { viewBox: `0 0 ${viewW} ${viewH}`, role: 'img', 'aria-label': '中国象棋交互棋盘' }, container);
    addWoodDefs(svg, prefix);

    // Warm parchment/sandalwood board
    el('rect', { x: 0, y: 0, width: viewW, height: viewH, rx: 14, fill: `url(#${prefix}-wood)` }, svg);
    el('rect', {
      x: padX - 6, y: padY - 6,
      width: cell * 8 + 12, height: cell * 9 + 12,
      fill: 'none', stroke: '#5a3614', 'stroke-width': 2.2
    }, svg);

    const gridG = el('g', { stroke: '#5a3614', 'stroke-width': 1.25 }, svg);
    // Horizontal lines (0..9)
    for (let y = 0; y <= 9; y++) {
      el('line', { x1: px(0), y1: py(y), x2: px(8), y2: py(y) }, gridG);
    }
    // Vertical lines (outer full, inner split by river)
    for (let x = 0; x <= 8; x++) {
      if (x === 0 || x === 8) {
        el('line', { x1: px(x), y1: py(0), x2: px(x), y2: py(9) }, gridG);
      } else {
        el('line', { x1: px(x), y1: py(0), x2: px(x), y2: py(4) }, gridG);
        el('line', { x1: px(x), y1: py(5), x2: px(x), y2: py(9) }, gridG);
      }
    }

    // Palace diagonals (X marks)
    const palaceG = el('g', { stroke: '#5a3614', 'stroke-width': 1.15, 'stroke-dasharray': '4 3', opacity: '0.85' }, svg);
    el('line', { x1: px(3), y1: py(0), x2: px(5), y2: py(2) }, palaceG);
    el('line', { x1: px(5), y1: py(0), x2: px(3), y2: py(2) }, palaceG);
    el('line', { x1: px(3), y1: py(7), x2: px(5), y2: py(9) }, palaceG);
    el('line', { x1: px(5), y1: py(7), x2: px(3), y2: py(9) }, palaceG);

    // River banner
    const riverY = (py(4) + py(5)) / 2 + 6;
    const tChu = el('text', {
      x: px(2), y: riverY, 'text-anchor': 'middle',
      fill: '#6c3e14', 'font-size': '19', 'font-weight': '700', 'font-family': 'STKaiti,KaiTi,Songti SC,serif', 'letter-spacing': '6', opacity: '0.82'
    }, svg);
    tChu.textContent = '楚 河';
    const tHan = el('text', {
      x: px(6), y: riverY, 'text-anchor': 'middle',
      fill: '#6c3e14', 'font-size': '19', 'font-weight': '700', 'font-family': 'STKaiti,KaiTi,Songti SC,serif', 'letter-spacing': '6', opacity: '0.82'
    }, svg);
    tHan.textContent = '汉 界';

    // Star/cross ticks at cannon & soldier points
    const crossSpots = [
      [1, 2], [7, 2], [1, 7], [7, 7],
      [0, 3], [2, 3], [4, 3], [6, 3], [8, 3],
      [0, 6], [2, 6], [4, 6], [6, 6], [8, 6]
    ];
    const tickG = el('g', { stroke: '#6c3e14', 'stroke-width': 1.1, fill: 'none', opacity: '0.7' }, svg);
    for (const [cx, cy] of crossSpots) {
      const gx = px(cx), gy = py(cy);
      const d = 4, l = 7;
      if (cx > 0) {
        el('path', { d: `M${gx - d - l} ${gy - d} H${gx - d} V${gy - d - l}` }, tickG);
        el('path', { d: `M${gx - d - l} ${gy + d} H${gx - d} V${gy + d + l}` }, tickG);
      }
      if (cx < 8) {
        el('path', { d: `M${gx + d + l} ${gy - d} H${gx + d} V${gy - d - l}` }, tickG);
        el('path', { d: `M${gx + d + l} ${gy + d} H${gx + d} V${gy + d + l}` }, tickG);
      }
    }

    // Highlight / last move / hint rings
    const marks = state.marks || [];
    for (const m of marks) {
      const mx = px(m.x), my = py(m.y);
      el('circle', {
        cx: mx, cy: my, r: cell * 0.46,
        fill: m.fill || 'rgba(16,185,129,0.2)',
        stroke: m.color || '#10b981',
        'stroke-width': 2.6,
        class: m.pulse ? 'svg-pulse' : ''
      }, svg);
    }

    // Legal move indicators (empty dots)
    const legal = state.legal || [];
    const blocked = state.blocked || [];
    for (const b of blocked) {
      if (b.blocker) {
        el('circle', {
          cx: px(b.blocker.x), cy: py(b.blocker.y), r: cell * 0.48,
          fill: 'none', stroke: '#f59e0b', 'stroke-width': 3, 'stroke-dasharray': '4 2'
        }, svg);
      }
      const bx = px(b.x), by = py(b.y);
      const d = 6;
      const g = el('g', { class: callbacks.onBlockedClick ? 'board-clickable' : '' }, svg);
      el('circle', { cx: bx, cy: by, r: 11, fill: 'rgba(239,68,68,0.18)', stroke: '#ef4444', 'stroke-width': 1.6 }, g);
      el('line', { x1: bx - d, y1: by - d, x2: bx + d, y2: by + d, stroke: '#dc2626', 'stroke-width': 2.3, 'stroke-linecap': 'round' }, g);
      el('line', { x1: bx + d, y1: by - d, x2: bx - d, y2: by + d, stroke: '#dc2626', 'stroke-width': 2.3, 'stroke-linecap': 'round' }, g);
      if (callbacks.onBlockedClick) {
        g.addEventListener('click', (e) => { e.stopPropagation(); callbacks.onBlockedClick(b); });
      }
    }

    // Pieces
    const pieces = state.pieces || {};
    const selected = state.selected || null;
    const pieceR = cell * 0.43;

    for (const [k, p] of Object.entries(pieces)) {
      const [x, y] = k.split(',').map(Number);
      const cx = px(x), cy = py(y);
      const isSel = selected === k;
      const isCaptureTarget = legal.some((m) => m.x === x && m.y === y && m.capture);

      const pg = el('g', { class: callbacks.onPointClick ? 'board-clickable' : '' }, svg);

      if (isSel) {
        el('circle', {
          cx, cy, r: pieceR + 4,
          fill: 'rgba(245,158,11,0.28)',
          stroke: '#f59e0b',
          'stroke-width': 2.6
        }, pg);
      }
      if (isCaptureTarget) {
        el('circle', {
          cx, cy, r: pieceR + 4,
          fill: 'rgba(239,68,68,0.25)',
          stroke: '#ef4444',
          'stroke-width': 2.8,
          class: 'svg-pulse'
        }, pg);
      }

      // Disc body
      const rimColor = p.color === 'r' ? '#c81e1e' : '#1e293b';
      el('circle', {
        cx, cy, r: pieceR,
        fill: '#fdf4df',
        stroke: '#7c4d1e',
        'stroke-width': 1.5,
        filter: `url(#${prefix}-shadow)`
      }, pg);
      el('circle', {
        cx, cy, r: pieceR - 3.2,
        fill: 'none',
        stroke: rimColor,
        'stroke-width': 1.35,
        opacity: '0.85'
      }, pg);

      const label = el('text', {
        x: cx, y: cy + 6.5,
        'text-anchor': 'middle',
        fill: rimColor,
        'font-size': '19',
        'font-weight': '800',
        'font-family': 'STKaiti,KaiTi,Songti SC,PingFang SC,serif'
      }, pg);
      label.textContent = XQ_LABELS[p.color][p.type] || p.type;

      if (callbacks.onPointClick) {
        pg.addEventListener('click', () => callbacks.onPointClick(x, y));
      }
    }

    // Empty legal move dots (on top so clickable)
    for (const m of legal) {
      if (m.capture) continue;
      const mx = px(m.x), my = py(m.y);
      const dg = el('g', { class: callbacks.onPointClick ? 'board-clickable' : '' }, svg);
      el('circle', { cx: mx, cy: my, r: cell * 0.42, fill: 'transparent' }, dg);
      el('circle', { cx: mx, cy: my, r: 7.5, fill: '#10b981', stroke: '#ffffff', 'stroke-width': 2 }, dg);
      if (callbacks.onPointClick) {
        dg.addEventListener('click', () => callbacks.onPointClick(m.x, m.y));
      }
    }

    // Arrows
    for (const a of (state.arrows || [])) {
      addArrow(svg, px(a.from[0]), py(a.from[1]), px(a.to[0]), py(a.to[1]), a.color || '#ef4444');
    }

    // Fallback clickable grid for empty spots (when needed)
    if (callbacks.onPointClick && state.allPointsClickable) {
      for (let y = 0; y <= 9; y++) {
        for (let x = 0; x <= 8; x++) {
          const k = xqKey(x, y);
          if (pieces[k] || legal.some((m) => m.x === x && m.y === y)) continue;
          const hit = el('circle', { cx: px(x), cy: py(y), r: cell * 0.38, fill: 'transparent', class: 'board-clickable' }, svg);
          hit.addEventListener('click', () => callbacks.onPointClick(x, y));
        }
      }
    }
  }

  /* ========================================================================
     3. 国际象棋 (CHESS) ENGINE & BESPOKE VECTOR SVG RENDERER
     Grid: col = 0..7 (a..h), row = 0..7 (rank 8 at top -> rank 1 at bottom)
     ======================================================================== */
  function sqToRC(sq) {
    const col = sq.charCodeAt(0) - 97;
    const row = 8 - Number(sq[1]);
    return [row, col];
  }

  function rcToSq(r, c) {
    return String.fromCharCode(97 + c) + String(8 - r);
  }

  function drawChessPieceGlyph(parent, type, color, cx, cy, size) {
    const g = el('g', {
      transform: `translate(${cx - size / 2}, ${cy - size / 2}) scale(${size / 45})`,
      'pointer-events': 'none'
    }, parent);
    const fill = color === 'w' ? '#fffef9' : '#1e2430';
    const stroke = color === 'w' ? '#1e2430' : '#f8fafc';
    const inner = color === 'w' ? '#1e2430' : '#e2e8f0';
    const sw = color === 'w' ? 1.8 : 1.5;

    if (type === 'P') {
      el('path', {
        d: 'M22.5 9c-2.2 0-4 1.8-4 4 0 1 .4 2 1 2.7-1.9 1.1-3.2 3.1-3.2 5.4 0 2 1 3.8 2.5 4.9-3 1.2-7.3 5.5-7.3 13.5h22c0-8-4.3-12.3-7.3-13.5 1.5-1.1 2.5-2.9 2.5-4.9 0-2.3-1.3-4.3-3.2-5.4.6-.7 1-1.7 1-2.7 0-2.2-1.8-4-4-4z',
        fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round'
      }, g);
    } else if (type === 'R') {
      el('path', {
        d: 'M10 39h25v-3H10v3zm2-3v-4h21v4H12zm0-22V9h4v2.5h4.5V9h4v2.5H29V9h4v5l-3 2.5v12.5l3 3H12l3-3V16.5L12 14z',
        fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round'
      }, g);
      el('line', { x1: 15, y1: 16.5, x2: 30, y2: 16.5, stroke: inner, 'stroke-width': 1.2 }, g);
      el('line', { x1: 15, y1: 29, x2: 30, y2: 29, stroke: inner, 'stroke-width': 1.2 }, g);
    } else if (type === 'N') {
      el('path', {
        d: 'M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21',
        fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round'
      }, g);
      el('path', {
        d: 'M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3',
        fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round'
      }, g);
      el('circle', { cx: 15, cy: 15.5, r: 1.2, fill: inner }, g);
    } else if (type === 'B') {
      el('path', {
        d: 'M9 36c3.4-1 10.1.4 13.5-2 3.4 2.4 10.1 1 13.5 2 0 0 1.6.5 3 2-.7 1-1.6 1-3 .5-3.4-1-10.1.5-13.5-1-3.4 1.5-10.1 0-13.5 1-1.4.5-2.3.5-3-.5 1.4-1.5 3-2 3-2z',
        fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round'
      }, g);
      el('path', {
        d: 'M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z',
        fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round'
      }, g);
      el('circle', { cx: 22.5, cy: 8, r: 2.5, fill, stroke, 'stroke-width': sw }, g);
      el('path', { d: 'M19.5 18h6M22.5 15v6', stroke: inner, 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g);
    } else if (type === 'Q') {
      el('path', {
        d: 'M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z',
        fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round'
      }, g);
      el('path', {
        d: 'M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z',
        fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round'
      }, g);
      for (const [bx, by] of [[6, 12], [14, 9], [22.5, 8], [31, 9], [39, 12]]) {
        el('circle', { cx: bx, cy: by, r: 2.1, fill, stroke, 'stroke-width': 1.4 }, g);
      }
    } else if (type === 'K') {
      el('path', { d: 'M22.5 11.6V6M20 8h5', stroke: stroke === '#f8fafc' ? '#f8fafc' : '#1e2430', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
      el('path', {
        d: 'M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5',
        fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round'
      }, g);
      el('path', {
        d: 'M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10v7z',
        fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round'
      }, g);
      el('path', { d: 'M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0', fill: 'none', stroke: inner, 'stroke-width': 1.2 }, g);
    }
  }

  function isChessSquareAttacked(pieces, targetSq, byColor) {
    const [tr, tc] = sqToRC(targetSq);
    const inB = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

    for (const [sq, p] of Object.entries(pieces)) {
      if (p.color !== byColor) continue;
      const [r, c] = sqToRC(sq);
      if (p.type === 'P') {
        const dir = byColor === 'w' ? -1 : 1;
        if (r + dir === tr && Math.abs(c - tc) === 1) return true;
      } else if (p.type === 'N') {
        const dr = Math.abs(r - tr), dc = Math.abs(c - tc);
        if ((dr === 2 && dc === 1) || (dr === 1 && dc === 2)) return true;
      } else if (p.type === 'K') {
        if (Math.max(Math.abs(r - tr), Math.abs(c - tc)) === 1) return true;
      } else {
        const dirs = [];
        if (p.type === 'R' || p.type === 'Q') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
        if (p.type === 'B' || p.type === 'Q') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
        for (const [dr, dc] of dirs) {
          let nr = r + dr, nc = c + dc;
          while (inB(nr, nc)) {
            if (nr === tr && nc === tc) return true;
            if (pieces[rcToSq(nr, nc)]) break;
            nr += dr; nc += dc;
          }
        }
      }
    }
    return false;
  }

  function getChessMoves(pieces, fromSq, meta = {}) {
    const p = pieces[fromSq];
    if (!p) return { legal: [], blocked: [] };
    const [r, c] = sqToRC(fromSq);
    const enemy = p.color === 'w' ? 'b' : 'w';
    const inB = (nr, nc) => nr >= 0 && nr < 8 && nc >= 0 && nc < 8;
    const raw = [];
    const blocked = [];

    if (p.type === 'P') {
      const dir = p.color === 'w' ? -1 : 1;
      const startRow = p.color === 'w' ? 6 : 1;
      const promoRow = p.color === 'w' ? 0 : 7;
      // 1 step forward
      if (inB(r + dir, c) && !pieces[rcToSq(r + dir, c)]) {
        raw.push({ sq: rcToSq(r + dir, c), capture: false, special: r + dir === promoRow ? 'promotion' : null });
        // 2 steps from start
        if (r === startRow && !pieces[rcToSq(r + dir * 2, c)]) {
          raw.push({ sq: rcToSq(r + dir * 2, c), capture: false, special: 'double' });
        }
      }
      // Diagonal capture & en passant
      for (const dc of [-1, 1]) {
        if (!inB(r + dir, c + dc)) continue;
        const targetSq = rcToSq(r + dir, c + dc);
        const hit = pieces[targetSq];
        if (hit && hit.color === enemy) {
          raw.push({ sq: targetSq, capture: true, special: r + dir === promoRow ? 'promotion' : null });
        } else if (meta.enPassant && meta.enPassant === targetSq) {
          raw.push({ sq: targetSq, capture: true, special: 'enPassant', captureSq: rcToSq(r, c + dc) });
        }
      }
    } else if (p.type === 'N') {
      for (const [dr, dc] of [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]]) {
        const nr = r + dr, nc = c + dc;
        if (!inB(nr, nc)) continue;
        const sq = rcToSq(nr, nc);
        const hit = pieces[sq];
        if (!hit || hit.color === enemy) raw.push({ sq, capture: Boolean(hit) });
      }
    } else if (p.type === 'K') {
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (!inB(nr, nc)) continue;
        const sq = rcToSq(nr, nc);
        const hit = pieces[sq];
        if (!hit || hit.color === enemy) raw.push({ sq, capture: Boolean(hit) });
      }
      // Castling
      if (meta.castling && !isChessSquareAttacked(pieces, fromSq, enemy)) {
        const rank = p.color === 'w' ? '1' : '8';
        if (fromSq === `e${rank}`) {
          // Kingside O-O
          if (meta.castling.includes(p.color === 'w' ? 'K' : 'k') &&
              !pieces[`f${rank}`] && !pieces[`g${rank}`] &&
              pieces[`h${rank}`] && pieces[`h${rank}`].type === 'R' && pieces[`h${rank}`].color === p.color &&
              !isChessSquareAttacked(pieces, `f${rank}`, enemy) &&
              !isChessSquareAttacked(pieces, `g${rank}`, enemy)) {
            raw.push({ sq: `g${rank}`, capture: false, special: 'castleK', rookFrom: `h${rank}`, rookTo: `f${rank}` });
          }
          // Queenside O-O-O
          if (meta.castling.includes(p.color === 'w' ? 'Q' : 'q') &&
              !pieces[`d${rank}`] && !pieces[`c${rank}`] && !pieces[`b${rank}`] &&
              pieces[`a${rank}`] && pieces[`a${rank}`].type === 'R' && pieces[`a${rank}`].color === p.color &&
              !isChessSquareAttacked(pieces, `d${rank}`, enemy) &&
              !isChessSquareAttacked(pieces, `c${rank}`, enemy)) {
            raw.push({ sq: `c${rank}`, capture: false, special: 'castleQ', rookFrom: `a${rank}`, rookTo: `d${rank}` });
          }
        }
      }
    } else {
      const dirs = [];
      if (p.type === 'R' || p.type === 'Q') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
      if (p.type === 'B' || p.type === 'Q') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
      for (const [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (inB(nr, nc)) {
          const sq = rcToSq(nr, nc);
          const hit = pieces[sq];
          if (!hit) {
            raw.push({ sq, capture: false });
          } else {
            if (hit.color === enemy) raw.push({ sq, capture: true });
            break;
          }
          nr += dr; nc += dc;
        }
      }
    }

    // Filter moves that leave own king in check
    const legal = [];
    for (const m of raw) {
      const sim = clonePieces(pieces);
      delete sim[fromSq];
      if (m.special === 'enPassant' && m.captureSq) delete sim[m.captureSq];
      if (m.rookFrom && m.rookTo) {
        sim[m.rookTo] = sim[m.rookFrom];
        delete sim[m.rookFrom];
      }
      sim[m.sq] = { color: p.color, type: m.special === 'promotion' ? 'Q' : p.type };

      let kingSq = null;
      for (const [sq, kp] of Object.entries(sim)) {
        if (kp.color === p.color && kp.type === 'K') { kingSq = sq; break; }
      }
      if (kingSq && isChessSquareAttacked(sim, kingSq, enemy)) {
        blocked.push({
          sq: m.sq,
          reason: p.type === 'K'
            ? '国王不能走到对方火力覆盖的格子里（不能送王）！'
            : '这个棋子正在替国王挡刀（被牵制），移开会让国王被将军！'
        });
      } else {
        legal.push(m);
      }
    }

    return { legal, blocked };
  }

  function renderChess(container, state, callbacks = {}) {
    const viewSize = 440;
    const pad = 22;
    const cell = (viewSize - pad * 2) / 8; // 49.5
    container.innerHTML = '';
    const svg = el('svg', { viewBox: `0 0 ${viewSize} ${viewSize}`, role: 'img', 'aria-label': '国际象棋交互棋盘' }, container);

    // Outer walnut border
    el('rect', { x: 0, y: 0, width: viewSize, height: viewSize, rx: 14, fill: '#2c221a' }, svg);

    const pieces = state.pieces || {};
    const selected = state.selected || null;
    const legal = state.legal || [];
    const blocked = state.blocked || [];
    const marks = state.marks || [];
    const markMap = {};
    for (const m of marks) markMap[m.sq] = m;

    const legalMap = {};
    for (const m of legal) legalMap[m.sq] = m;
    const blockedMap = {};
    for (const b of blocked) blockedMap[b.sq] = b;

    // 8x8 Squares
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = rcToSq(r, c);
        const x = pad + c * cell;
        const y = pad + r * cell;
        const isLight = (r + c) % 2 === 0;
        let fill = isLight ? '#f0d9b5' : '#9c6e44';
        if (selected === sq) fill = '#f6c343';
        else if (state.lastMove && (state.lastMove[0] === sq || state.lastMove[1] === sq)) {
          fill = isLight ? '#f7e58d' : '#c89b3c';
        }

        const cellG = el('g', { class: callbacks.onSquareClick ? 'board-clickable' : '' }, svg);
        el('rect', { x, y, width: cell, height: cell, fill }, cellG);

        // Custom square highlight
        const mk = markMap[sq];
        if (mk) {
          el('rect', {
            x: x + 2, y: y + 2, width: cell - 4, height: cell - 4, rx: 5,
            fill: mk.fill || 'rgba(59,130,246,0.28)',
            stroke: mk.color || '#3b82f6',
            'stroke-width': 2.6,
            class: mk.pulse ? 'svg-pulse' : ''
          }, cellG);
        }

        // Legal indicator
        const lm = legalMap[sq];
        if (lm) {
          if (lm.capture) {
            el('circle', {
              cx: x + cell / 2, cy: y + cell / 2, r: cell * 0.43,
              fill: 'none', stroke: '#ef4444', 'stroke-width': 3.5, opacity: '0.85'
            }, cellG);
          } else {
            el('circle', {
              cx: x + cell / 2, cy: y + cell / 2, r: cell * 0.16,
              fill: lm.special ? '#3b82f6' : 'rgba(16, 185, 129, 0.85)'
            }, cellG);
          }
          if (lm.special === 'castleK' || lm.special === 'castleQ') {
            const b = el('text', { x: x + cell / 2, y: y + cell - 6, 'text-anchor': 'middle', fill: '#1d4ed8', 'font-size': '9.5', 'font-weight': '800' }, cellG);
            b.textContent = '易位';
          } else if (lm.special === 'enPassant') {
            const b = el('text', { x: x + cell / 2, y: y + cell - 6, 'text-anchor': 'middle', fill: '#dc2626', 'font-size': '9.5', 'font-weight': '800' }, cellG);
            b.textContent = '过路兵';
          } else if (lm.special === 'promotion') {
            const b = el('text', { x: x + cell / 2, y: y + cell - 6, 'text-anchor': 'middle', fill: '#b45309', 'font-size': '9.5', 'font-weight': '800' }, cellG);
            b.textContent = '升变!';
          }
        }

        // Blocked square X
        const bm = blockedMap[sq];
        if (bm) {
          const cx = x + cell / 2, cy = y + cell / 2, d = 6;
          el('circle', { cx, cy, r: 10, fill: 'rgba(239,68,68,0.2)', stroke: '#ef4444', 'stroke-width': 1.5 }, cellG);
          el('line', { x1: cx - d, y1: cy - d, x2: cx + d, y2: cy + d, stroke: '#dc2626', 'stroke-width': 2 }, cellG);
          el('line', { x1: cx + d, y1: cy - d, x2: cx - d, y2: cy + d, stroke: '#dc2626', 'stroke-width': 2 }, cellG);
        }

        // Piece glyph
        const p = pieces[sq];
        if (p) {
          drawChessPieceGlyph(cellG, p.type, p.color, x + cell / 2, y + cell / 2, cell * 0.88);
        }

        if (callbacks.onSquareClick) {
          cellG.addEventListener('click', () => {
            if (bm && callbacks.onBlockedClick) callbacks.onBlockedClick(bm);
            else callbacks.onSquareClick(sq);
          });
        }
      }
    }

    // Coordinates along frame
    const coordG = el('g', { fill: '#d6c3a5', 'font-size': '11', 'font-family': 'monospace', 'font-weight': '700' }, svg);
    for (let i = 0; i < 8; i++) {
      const ft = el('text', { x: pad + i * cell + cell / 2, y: viewSize - 6, 'text-anchor': 'middle' }, coordG);
      ft.textContent = String.fromCharCode(97 + i);
      const rt = el('text', { x: 11, y: pad + i * cell + cell / 2 + 4, 'text-anchor': 'middle' }, coordG);
      rt.textContent = String(8 - i);
    }

    // Arrows
    for (const a of (state.arrows || [])) {
      const [r1, c1] = sqToRC(a.from);
      const [r2, c2] = sqToRC(a.to);
      addArrow(
        svg,
        pad + c1 * cell + cell / 2, pad + r1 * cell + cell / 2,
        pad + c2 * cell + cell / 2, pad + r2 * cell + cell / 2,
        a.color || '#3b82f6'
      );
    }
  }

  /* ========================================================================
     4. 围棋 (WEIQI / GO) REAL RULES ENGINE & 9x9 RENDERER
     ======================================================================== */
  const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function getGoGroup(grid, size, startR, startC) {
    const color = grid[startR][startC];
    if (!color) return { color: 0, stones: [], liberties: [] };
    const visited = new Set([`${startR},${startC}`]);
    const libSet = new Set();
    const stones = [];
    const liberties = [];
    const queue = [[startR, startC]];

    while (queue.length) {
      const [r, c] = queue.shift();
      stones.push([r, c]);
      for (const [dr, dc] of ORTHO) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const key = `${nr},${nc}`;
        const v = grid[nr][nc];
        if (v === 0) {
          if (!libSet.has(key)) {
            libSet.add(key);
            liberties.push([nr, nc]);
          }
        } else if (v === color && !visited.has(key)) {
          visited.add(key);
          queue.push([nr, nc]);
        }
      }
    }
    return { color, stones, liberties };
  }

  function tryGoMove(grid, size, r, c, color, koPoint = null) {
    if (r < 0 || r >= size || c < 0 || c >= size) {
      return { ok: false, reason: 'bounds', message: '落子超出棋盘范围。' };
    }
    if (grid[r][c] !== 0) {
      return { ok: false, reason: 'occupied', message: '这里已经有棋子了！点击棋子可以查看它还剩几口“气”。' };
    }
    if (koPoint && koPoint[0] === r && koPoint[1] === c) {
      return {
        ok: false,
        reason: 'ko',
        message: '⛔ 触发“打劫”禁手！不能立刻把刚才被提掉的那颗子反咬回去，必须先去别的地方下一手（找劫材）！'
      };
    }

    const next = cloneGrid(grid);
    next[r][c] = color;
    const opp = color === 1 ? 2 : 1;
    const captured = [];
    const checkedOpp = new Set();

    for (const [dr, dc] of ORTHO) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      if (next[nr][nc] !== opp) continue;
      const k = `${nr},${nc}`;
      if (checkedOpp.has(k)) continue;
      const grp = getGoGroup(next, size, nr, nc);
      for (const [sr, sc] of grp.stones) checkedOpp.add(`${sr},${sc}`);
      if (grp.liberties.length === 0) {
        for (const [sr, sc] of grp.stones) {
          next[sr][sc] = 0;
          captured.push([sr, sc]);
        }
      }
    }

    const selfGrp = getGoGroup(next, size, r, c);
    if (selfGrp.liberties.length === 0) {
      return {
        ok: false,
        reason: 'suicide',
        message: '🚫 禁入点（不能自杀）！这颗子落下去一口“气”都没有，而且也没把对方憋死，围棋规则不允许自杀哦。'
      };
    }

    // Detect Ko: captured exactly 1 stone, own group has 1 stone and 1 liberty
    let nextKo = null;
    if (captured.length === 1 && selfGrp.stones.length === 1 && selfGrp.liberties.length === 1) {
      nextKo = [captured[0][0], captured[0][1]];
    }

    return {
      ok: true,
      nextGrid: next,
      captured,
      nextKo,
      groupAfter: selfGrp
    };
  }

  function renderWeiqi(container, state, callbacks = {}) {
    const size = state.size || 9;
    const grid = state.grid || parseStoneGrid(size, state.stones || []);
    const viewSize = 440;
    const pad = 38;
    const step = (viewSize - pad * 2) / (size - 1);
    const prefix = nextId('go');

    container.innerHTML = '';
    const svg = el('svg', { viewBox: `0 0 ${viewSize} ${viewSize}`, role: 'img', 'aria-label': '围棋交互棋盘' }, container);
    addWoodDefs(svg, prefix);

    el('rect', { x: 0, y: 0, width: viewSize, height: viewSize, rx: 14, fill: `url(#${prefix}-wood)` }, svg);

    // Subtle grain
    for (let i = 1; i < 14; i++) {
      el('line', {
        x1: 0, y1: i * 33, x2: viewSize, y2: i * 33 + (i % 2 ? 3 : -3),
        stroke: '#8a5d22', 'stroke-opacity': '0.07', 'stroke-width': '1.2'
      }, svg);
    }

    // Territory shading (optional)
    for (const m of (state.marks || [])) {
      if (m.kind === 'territory-b' || m.kind === 'territory-w') {
        const cx = pad + m.c * step, cy = pad + m.r * step;
        el('rect', {
          x: cx - step * 0.24, y: cy - step * 0.24,
          width: step * 0.48, height: step * 0.48, rx: 4,
          fill: m.kind === 'territory-b' ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.84)',
          stroke: m.kind === 'territory-b' ? '#14b8a6' : '#64748b',
          'stroke-width': 1.5
        }, svg);
      }
    }

    // Grid lines
    const gridG = el('g', { stroke: '#422a0f', 'stroke-opacity': '0.82' }, svg);
    for (let i = 0; i < size; i++) {
      const pos = pad + i * step;
      const sw = (i === 0 || i === size - 1) ? 2 : 1.15;
      el('line', { x1: pad, y1: pos, x2: viewSize - pad, y2: pos, 'stroke-width': sw }, gridG);
      el('line', { x1: pos, y1: pad, x2: pos, y2: viewSize - pad, 'stroke-width': sw }, gridG);
    }

    // Coordinates
    const coordG = el('g', { fill: '#5b3b15', opacity: '0.62', 'font-size': '11', 'font-family': 'monospace', 'font-weight': '700' }, svg);
    for (let i = 0; i < size; i++) {
      const pos = pad + i * step;
      const tTop = el('text', { x: pos, y: 20, 'text-anchor': 'middle' }, coordG);
      tTop.textContent = String.fromCharCode(65 + i);
      const tLeft = el('text', { x: 16, y: pos + 4, 'text-anchor': 'middle' }, coordG);
      tLeft.textContent = String(size - i);
    }

    // Star points (9x9)
    const stars = size === 9
      ? [[2, 2], [2, 6], [4, 4], [6, 2], [6, 6]]
      : [[Math.floor(size / 2), Math.floor(size / 2)]];
    for (const [sr, sc] of stars) {
      el('circle', { cx: pad + sc * step, cy: pad + sr * step, r: 4, fill: '#3a2209' }, svg);
    }

    // Selected group highlight
    const hlStones = new Set((state.highlightStones || []).map(([r, c]) => `${r},${c}`));
    const stoneR = step * 0.44;

    // Stones
    const numMap = state.moveNumbers || {};
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const v = grid[r][c];
        if (!v) continue;
        const cx = pad + c * step;
        const cy = pad + r * step;
        const key = `${r},${c}`;

        if (hlStones.has(key)) {
          el('circle', { cx, cy, r: stoneR + 4, fill: 'none', stroke: '#14b8a6', 'stroke-width': 2.8, opacity: '0.9' }, svg);
        }

        el('circle', {
          cx, cy, r: stoneR,
          fill: v === 1 ? `url(#${prefix}-black)` : `url(#${prefix}-white)`,
          stroke: v === 1 ? '#090b10' : '#94a3b8',
          'stroke-width': v === 1 ? 0.8 : 1.1,
          filter: `url(#${prefix}-shadow)`
        }, svg);

        if (numMap[key] !== undefined) {
          const t = el('text', {
            x: cx, y: cy + 4.5,
            'text-anchor': 'middle',
            fill: v === 1 ? '#f8fafc' : '#0f172a',
            'font-size': step * 0.34,
            'font-weight': '800',
            'font-family': 'monospace'
          }, svg);
          t.textContent = String(numMap[key]);
        } else if (state.lastMove && state.lastMove[0] === r && state.lastMove[1] === c) {
          el('circle', {
            cx, cy, r: stoneR * 0.3,
            fill: 'none',
            stroke: v === 1 ? '#2dd4bf' : '#ef4444',
            'stroke-width': 2.2
          }, svg);
        }
      }
    }

    // Liberty breathing dots (气)
    for (const [lr, lc] of (state.liberties || [])) {
      const cx = pad + lc * step;
      const cy = pad + lr * step;
      el('circle', {
        cx, cy, r: step * 0.21,
        fill: '#14b8a6',
        stroke: '#ffffff',
        'stroke-width': 2,
        class: 'svg-pulse'
      }, svg);
    }

    // Ko marker
    if (state.koPoint) {
      const [kr, kc] = state.koPoint;
      const cx = pad + kc * step, cy = pad + kr * step;
      el('rect', {
        x: cx - 7, y: cy - 7, width: 14, height: 14, rx: 2,
        fill: 'rgba(239,68,68,0.2)', stroke: '#ef4444', 'stroke-width': 2.4
      }, svg);
    }

    // Custom marks (eye, false-eye, hint, forbidden, label)
    for (const m of (state.marks || [])) {
      if (m.kind === 'territory-b' || m.kind === 'territory-w') continue;
      const cx = pad + m.c * step, cy = pad + m.r * step;
      if (m.kind === 'eye' || m.kind === 'hint') {
        el('circle', {
          cx, cy, r: step * 0.34,
          fill: m.fill || 'rgba(16,185,129,0.22)',
          stroke: m.color || '#10b981',
          'stroke-width': 2.6,
          class: m.pulse ? 'svg-pulse' : ''
        }, svg);
      } else if (m.kind === 'forbidden' || m.kind === 'false-eye') {
        const d = 6.5;
        el('circle', { cx, cy, r: step * 0.32, fill: 'rgba(239,68,68,0.18)', stroke: '#ef4444', 'stroke-width': 2 }, svg);
        el('line', { x1: cx - d, y1: cy - d, x2: cx + d, y2: cy + d, stroke: '#dc2626', 'stroke-width': 2.4 }, svg);
        el('line', { x1: cx + d, y1: cy - d, x2: cx - d, y2: cy + d, stroke: '#dc2626', 'stroke-width': 2.4 }, svg);
      }
      if (m.label) {
        el('rect', { x: cx - 14, y: cy - 10, width: 28, height: 20, rx: 6, fill: m.color || '#0f766e', opacity: '0.92' }, svg);
        const t = el('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', fill: '#fff', 'font-size': '11', 'font-weight': '800' }, svg);
        t.textContent = m.label;
      }
    }

    // Arrows
    for (const a of (state.arrows || [])) {
      addArrow(svg, pad + a.from[1] * step, pad + a.from[0] * step, pad + a.to[1] * step, pad + a.to[0] * step, a.color || '#14b8a6');
    }

    // Hit targets
    if (callbacks.onIntersectionClick) {
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const hit = el('circle', {
            cx: pad + c * step, cy: pad + r * step, r: step * 0.46,
            fill: 'transparent', class: 'board-clickable'
          }, svg);
          hit.addEventListener('click', () => callbacks.onIntersectionClick(r, c));
        }
      }
    }
  }

  /* ========================================================================
     5. MINI TERM DIAGRAM RENDERER (88×88 crisp SVG for Glossary Cards)
     Supports: 'grid' (Weiqi/Gomoku 5×5), 'xq' (Xiangqi 4×4), 'chess' (Chess 4×4)
     ======================================================================== */
  function renderMiniDiagram(container, spec) {
    if (!container || !spec) return;
    const size = 96;
    const prefix = nextId('mini');
    container.innerHTML = '';
    const svg = el('svg', { viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': spec.alt || '棋形示意' }, container);

    if (spec.type === 'grid') {
      const n = spec.n || 5;
      const pad = 13;
      const step = (size - pad * 2) / (n - 1);
      addWoodDefs(svg, prefix);
      el('rect', { x: 0, y: 0, width: size, height: size, rx: 10, fill: `url(#${prefix}-wood)` }, svg);

      const g = el('g', { stroke: '#4d3314', 'stroke-opacity': '0.72' }, svg);
      for (let i = 0; i < n; i++) {
        const pos = pad + i * step;
        const hEdge = (spec.edge === 'top' && i === 0) || (spec.edge === 'bottom' && i === n - 1);
        const vEdge = (spec.edge === 'left' && i === 0) || (spec.edge === 'right' && i === n - 1);
        el('line', { x1: pad, y1: pos, x2: size - pad, y2: pos, 'stroke-width': hEdge ? 2.4 : 0.9 }, g);
        el('line', { x1: pos, y1: pad, x2: pos, y2: size - pad, 'stroke-width': vEdge ? 2.4 : 0.9 }, g);
      }

      for (const m of (spec.marks || [])) {
        const cx = pad + m.c * step, cy = pad + m.r * step;
        if (m.kind === 'x') {
          const d = 4.5;
          el('line', { x1: cx - d, y1: cy - d, x2: cx + d, y2: cy + d, stroke: '#dc2626', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, svg);
          el('line', { x1: cx + d, y1: cy - d, x2: cx - d, y2: cy + d, stroke: '#dc2626', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, svg);
        } else {
          el('circle', {
            cx, cy, r: step * 0.34,
            fill: m.fill || 'rgba(16,185,129,0.22)',
            stroke: m.color || '#10b981',
            'stroke-width': 2
          }, svg);
        }
      }

      const sr = step * 0.43;
      for (const s of (spec.stones || [])) {
        const cx = pad + s.c * step, cy = pad + s.r * step;
        const isB = s.color === 'B' || s.color === 1;
        el('circle', {
          cx, cy, r: sr,
          fill: isB ? `url(#${prefix}-black)` : `url(#${prefix}-white)`,
          stroke: isB ? '#090b10' : '#94a3b8',
          'stroke-width': 0.9
        }, svg);
        if (s.key) {
          el('circle', {
            cx, cy, r: sr * 0.46,
            fill: 'none',
            stroke: isB ? '#2dd4bf' : '#ef4444',
            'stroke-width': 2
          }, svg);
        }
        if (s.num !== undefined) {
          const t = el('text', {
            x: cx, y: cy + 3.2, 'text-anchor': 'middle',
            fill: isB ? '#ffffff' : '#0f172a',
            'font-size': '9.5', 'font-weight': '800', 'font-family': 'monospace'
          }, svg);
          t.textContent = String(s.num);
        }
      }

      for (const a of (spec.arrows || [])) {
        addArrow(svg, pad + a.from[1] * step, pad + a.from[0] * step, pad + a.to[1] * step, pad + a.to[0] * step, a.color || '#f59e0b', 2.8);
      }
    } else if (spec.type === 'xq') {
      const n = spec.n || 4;
      const pad = 16;
      const step = (size - pad * 2) / (n - 1);
      addWoodDefs(svg, prefix);
      el('rect', { x: 0, y: 0, width: size, height: size, rx: 10, fill: `url(#${prefix}-wood)` }, svg);

      const g = el('g', { stroke: '#5a3614', 'stroke-width': 0.95, 'stroke-opacity': '0.72' }, svg);
      for (let i = 0; i < n; i++) {
        const pos = pad + i * step;
        el('line', { x1: pad, y1: pos, x2: size - pad, y2: pos }, g);
        el('line', { x1: pos, y1: pad, x2: pos, y2: size - pad }, g);
      }
      if (spec.palace) {
        el('line', { x1: pad, y1: pad, x2: size - pad, y2: size - pad, stroke: '#5a3614', 'stroke-width': 0.85, 'stroke-dasharray': '3 2', opacity: '0.65' }, svg);
        el('line', { x1: size - pad, y1: pad, x2: pad, y2: size - pad, stroke: '#5a3614', 'stroke-width': 0.85, 'stroke-dasharray': '3 2', opacity: '0.65' }, svg);
      }

      for (const a of (spec.arrows || [])) {
        addArrow(svg, pad + a.from[0] * step, pad + a.from[1] * step, pad + a.to[0] * step, pad + a.to[1] * step, a.color || '#ef4444', 2.8);
      }

      const pr = step * 0.44;
      for (const p of (spec.pieces || [])) {
        const cx = pad + p.x * step, cy = pad + p.y * step;
        const rim = p.color === 'r' ? '#c81e1e' : '#1e293b';
        el('circle', { cx, cy, r: pr, fill: '#fdf4df', stroke: '#7c4d1e', 'stroke-width': 1.1 }, svg);
        el('circle', { cx, cy, r: pr - 2, fill: 'none', stroke: rim, 'stroke-width': 1 }, svg);
        const t = el('text', {
          x: cx, y: cy + 4, 'text-anchor': 'middle', fill: rim,
          'font-size': '11.5', 'font-weight': '800', 'font-family': 'STKaiti,KaiTi,Songti SC,serif'
        }, svg);
        t.textContent = p.label;
      }
    } else if (spec.type === 'chess') {
      const n = spec.n || 4;
      const pad = 4;
      const cell = (size - pad * 2) / n;
      el('rect', { x: 0, y: 0, width: size, height: size, rx: 10, fill: '#2c221a' }, svg);

      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const isLight = (r + c) % 2 === 0;
          el('rect', {
            x: pad + c * cell, y: pad + r * cell,
            width: cell, height: cell,
            fill: isLight ? '#f0d9b5' : '#9c6e44'
          }, svg);
        }
      }
      for (const m of (spec.marks || [])) {
        el('rect', {
          x: pad + m.c * cell + 1.5, y: pad + m.r * cell + 1.5,
          width: cell - 3, height: cell - 3, rx: 3,
          fill: m.fill || 'rgba(59,130,246,0.32)',
          stroke: m.color || '#3b82f6', 'stroke-width': 1.8
        }, svg);
      }
      for (const a of (spec.arrows || [])) {
        addArrow(
          svg,
          pad + a.from[1] * cell + cell / 2, pad + a.from[0] * cell + cell / 2,
          pad + a.to[1] * cell + cell / 2, pad + a.to[0] * cell + cell / 2,
          a.color || '#3b82f6', 2.8
        );
      }
      for (const p of (spec.pieces || [])) {
        drawChessPieceGlyph(svg, p.type, p.color, pad + p.c * cell + cell / 2, pad + p.r * cell + cell / 2, cell * 0.88);
      }
    }
  }

  window.ChessBoards = {
    // Shared
    createEmptyGrid,
    cloneGrid,
    clonePieces,
    parseStoneGrid,
    renderMiniDiagram,
    // Gomoku
    analyzeGomoku,
    renderGomoku,
    // Xiangqi
    xqKey,
    XQ_LABELS,
    isGeneralsFacing,
    isXiangqiInCheck,
    getXiangqiMoves,
    renderXiangqi,
    // Chess
    sqToRC,
    rcToSq,
    isChessSquareAttacked,
    getChessMoves,
    renderChess,
    // Weiqi
    getGoGroup,
    tryGoMove,
    renderWeiqi
  };
})();
