(function (root) {
  'use strict';

  function buildConstraintGraph(spec) {
    const N = spec.size;
    const total = N * N;
    const units = [];
    const cellUnits = Array.from({ length: total }, () => []);

    function addUnit(cells, kind) {
      const idx = units.length;
      units.push({ kind, cells });
      for (const c of cells) cellUnits[c].push(idx);
    }

    // Rows
    for (let r = 0; r < N; r++) {
      const row = [];
      for (let c = 0; c < N; c++) row.push(r * N + c);
      addUnit(row, 'row');
    }
    // Columns
    for (let c = 0; c < N; c++) {
      const col = [];
      for (let r = 0; r < N; r++) col.push(r * N + c);
      addUnit(col, 'col');
    }
    // Boxes
    for (let br = 0; br < N; br += spec.boxRows) {
      for (let bc = 0; bc < N; bc += spec.boxCols) {
        const box = [];
        for (let r = br; r < br + spec.boxRows; r++) {
          for (let c = bc; c < bc + spec.boxCols; c++) {
            box.push(r * N + c);
          }
        }
        addUnit(box, 'box');
      }
    }

    // Extra variant regions
    if (spec.diagonal) {
      const mainDiag = [], antiDiag = [];
      for (let i = 0; i < N; i++) {
        mainDiag.push(i * N + i);
        antiDiag.push(i * N + (N - 1 - i));
      }
      addUnit(mainDiag, 'diag');
      addUnit(antiDiag, 'diag');
    }

    if (spec.windows) {
      for (const [sr, sc, h, w] of spec.windows) {
        const win = [];
        for (let r = sr; r < sr + h; r++) {
          for (let c = sc; c < sc + w; c++) {
            win.push(r * N + c);
          }
        }
        addUnit(win, 'window');
      }
    }

    const peers = Array.from({ length: total }, (_, i) => {
      const set = new Set();
      for (const uIdx of cellUnits[i]) {
        for (const c of units[uIdx].cells) {
          if (c !== i) set.add(c);
        }
      }
      return Array.from(set);
    });

    // Helper: which cells belong to highlighted extra regions (for rendering)
    const highlightCells = new Uint8Array(total);
    if (spec.diagonal) {
      for (let i = 0; i < N; i++) {
        highlightCells[i * N + i] = 1;
        highlightCells[i * N + (N - 1 - i)] = 1;
      }
    }
    if (spec.windows) {
      for (const [sr, sc, h, w] of spec.windows) {
        for (let r = sr; r < sr + h; r++) {
          for (let c = sc; c < sc + w; c++) {
            highlightCells[r * N + c] = 1;
          }
        }
      }
    }

    return { units, cellUnits, peers, highlightCells };
  }

  const RAW_VARIANTS = [
    {
      id: 'classic-4',
      name: '四宫标准',
      shortName: '4×4 四宫',
      category: '儿童启蒙',
      size: 4,
      boxRows: 2,
      boxCols: 2,
      diagonal: false,
      windows: null,
      subtitle: '1–4 数字入门，每行每列每宫不重复',
      clueRanges: [
        [9, 11], // 入门
        [7, 8],  // 简单
        [5, 6],  // 进阶
        [4, 5],  // 挑战
      ],
    },
    {
      id: 'classic-6',
      name: '六宫标准',
      shortName: '6×6 六宫',
      category: '儿童启蒙',
      size: 6,
      boxRows: 2,
      boxCols: 3,
      diagonal: false,
      windows: null,
      subtitle: '1–6 数字进阶，2×3 宫格轻松过渡',
      clueRanges: [
        [19, 22], // 入门
        [15, 18], // 简单
        [12, 14], // 进阶
        [9, 11],  // 挑战
      ],
    },
    {
      id: 'classic-9',
      name: '九宫标准',
      shortName: '9×9 标准',
      category: '经典标准',
      size: 9,
      boxRows: 3,
      boxCols: 3,
      diagonal: false,
      windows: null,
      subtitle: '1–9 经典数独，逻辑推理的纯粹乐趣',
      clueRanges: [
        [42, 46], // 入门
        [34, 39], // 简单
        [28, 32], // 进阶
        [23, 27], // 挑战
      ],
    },
    {
      id: 'diagonal-6',
      name: '六宫对角线',
      shortName: '6×6 对角线',
      category: '趣味变体',
      size: 6,
      boxRows: 2,
      boxCols: 3,
      diagonal: true,
      windows: null,
      subtitle: '行、列、宫与两条主对角线均含 1–6',
      clueRanges: [
        [17, 20], // 入门
        [13, 16], // 简单
        [10, 12], // 进阶
        [7, 9],   // 挑战
      ],
    },
    {
      id: 'diagonal-9',
      name: '九宫对角线',
      shortName: '9×9 对角线',
      category: '趣味变体',
      size: 9,
      boxRows: 3,
      boxCols: 3,
      diagonal: true,
      windows: null,
      subtitle: 'X 数独：两条大对角线同样 1–9 不重复',
      clueRanges: [
        [38, 42], // 入门
        [31, 35], // 简单
        [25, 29], // 进阶
        [20, 24], // 挑战
      ],
    },
    {
      id: 'window-9',
      name: '九宫窗口',
      shortName: '9×9 窗口',
      category: '趣味变体',
      size: 9,
      boxRows: 3,
      boxCols: 3,
      diagonal: false,
      windows: [
        [1, 1, 3, 3],
        [1, 5, 3, 3],
        [5, 1, 3, 3],
        [5, 5, 3, 3],
      ],
      subtitle: 'Windoku：四个阴影 3×3 窗口也含 1–9',
      clueRanges: [
        [36, 40], // 入门
        [29, 33], // 简单
        [23, 27], // 进阶
        [18, 22], // 挑战
      ],
    },
  ];

  const variants = RAW_VARIANTS.map(spec => ({
    ...spec,
    ...buildConstraintGraph(spec),
  }));

  const byId = Object.fromEntries(variants.map(v => [v.id, v]));
  const groups = ['儿童启蒙', '经典标准', '趣味变体'];

  // Crisp 40x40 vector thumbnail matching ai/maze's soft botanical aesthetic
  function thumbnail(id) {
    const v = byId[id] || variants[0];
    const pad = 4;
    const span = 32;
    const N = v.size;
    const cell = span / N;
    let extra = '';

    if (v.diagonal) {
      for (let i = 0; i < N; i++) {
        extra += `<rect x="${(pad + i * cell).toFixed(2)}" y="${(pad + i * cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" fill="currentColor" opacity=".18"/>`;
        const j = N - 1 - i;
        if (j !== i) {
          extra += `<rect x="${(pad + j * cell).toFixed(2)}" y="${(pad + i * cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" fill="currentColor" opacity=".18"/>`;
        }
      }
    }
    if (v.windows) {
      for (const [sr, sc, h, w] of v.windows) {
        extra += `<rect x="${(pad + sc * cell).toFixed(2)}" y="${(pad + sr * cell).toFixed(2)}" width="${(w * cell).toFixed(2)}" height="${(h * cell).toFixed(2)}" fill="currentColor" opacity=".2"/>`;
      }
    }

    let thin = '';
    let thick = '';
    for (let i = 1; i < N; i++) {
      const pos = (pad + i * cell).toFixed(2);
      // Horizontal lines
      if (i % v.boxRows === 0) thick += `M${pad} ${pos}H${pad + span}`;
      else thin += `M${pad} ${pos}H${pad + span}`;
      // Vertical lines
      if (i % v.boxCols === 0) thick += `M${pos} ${pad}V${pad + span}`;
      else thin += `M${pos} ${pad}V${pad + span}`;
    }

    return `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">${extra}<path d="${thin}" stroke="currentColor" stroke-width=".75" opacity=".42"/><path d="${thick}" stroke="currentColor" stroke-width="1.5"/><rect x="${pad}" y="${pad}" width="${span}" height="${span}" rx="2" stroke="currentColor" stroke-width="1.75"/></svg>`;
  }

  // Vector symbol paths for 4x4 and 6x6 'symbols' mode (centered at 0,0 with radius r)
  const SYMBOL_NAMES = ['圆形', '五角星', '三角', '方块', '菱形', '爱心'];
  function symbolPath(val, cx, cy, r) {
    const n = x => Number(x.toFixed(3));
    switch (val) {
      case 1: { // Circle (represented as 4-arc cubic path so PDF writer paints it identically)
        const k = r * 0.5522847498;
        return `M${n(cx + r)} ${n(cy)}C${n(cx + r)} ${n(cy + k)} ${n(cx + k)} ${n(cy + r)} ${n(cx)} ${n(cy + r)}C${n(cx - k)} ${n(cy + r)} ${n(cx - r)} ${n(cy + k)} ${n(cx - r)} ${n(cy)}C${n(cx - r)} ${n(cy - k)} ${n(cx - k)} ${n(cy - r)} ${n(cx)} ${n(cy - r)}C${n(cx + k)} ${n(cy - r)} ${n(cx + r)} ${n(cy - k)} ${n(cx + r)} ${n(cy)}Z`;
      }
      case 2: { // 5-point Star
        let d = '';
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5;
          const rad = i % 2 ? r * 0.45 : r * 1.08;
          d += `${i ? 'L' : 'M'}${n(cx + Math.cos(a) * rad)} ${n(cy + Math.sin(a) * rad)}`;
        }
        return d + 'Z';
      }
      case 3: { // Triangle
        const h = r * 1.05;
        return `M${n(cx)} ${n(cy - h)}L${n(cx + h * 0.96)} ${n(cy + h * 0.78)}L${n(cx - h * 0.96)} ${n(cy + h * 0.78)}Z`;
      }
      case 4: { // Square
        const s = r * 0.86;
        return `M${n(cx - s)} ${n(cy - s)}L${n(cx + s)} ${n(cy - s)}L${n(cx + s)} ${n(cy + s)}L${n(cx - s)} ${n(cy + s)}Z`;
      }
      case 5: { // Diamond
        const s = r * 1.06;
        return `M${n(cx)} ${n(cy - s)}L${n(cx + s * 0.85)} ${n(cy)}L${n(cx)} ${n(cy + s)}L${n(cx - s * 0.85)} ${n(cy)}Z`;
      }
      case 6: { // Heart (cubic bezier)
        const s = r * 0.98;
        return `M${n(cx)} ${n(cy + s * 0.92)}C${n(cx - s * 1.15)} ${n(cy + s * 0.22)} ${n(cx - s * 1.15)} ${n(cy - s * 0.78)} ${n(cx - s * 0.52)} ${n(cy - s * 0.86)}C${n(cx - s * 0.16)} ${n(cy - s * 0.9)} ${n(cx)} ${n(cy - s * 0.56)} ${n(cx)} ${n(cy - s * 0.42)}C${n(cx)} ${n(cy - s * 0.56)} ${n(cx + s * 0.16)} ${n(cy - s * 0.9)} ${n(cx + s * 0.52)} ${n(cy - s * 0.86)}C${n(cx + s * 1.15)} ${n(cy - s * 0.78)} ${n(cx + s * 1.15)} ${n(cy + s * 0.22)} ${n(cx)} ${n(cy + s * 0.92)}Z`;
      }
      default:
        return '';
    }
  }

  function formatLabel(val, variant, mode) {
    if (!val) return '';
    if (mode === 'symbols' && variant.size === 9) {
      return String.fromCharCode(64 + val); // A-I
    }
    return String(val);
  }

  root.SudokuVariants = { variants, byId, groups, thumbnail, symbolPath, SYMBOL_NAMES, formatLabel };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SudokuVariants;
})(typeof window !== 'undefined' ? window : globalThis);
