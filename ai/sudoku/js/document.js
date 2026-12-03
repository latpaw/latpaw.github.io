(function (root) {
  'use strict';

  const Variants = root.SudokuVariants || (typeof require === 'function' ? require('./variants.js') : null);
  const Engine = root.SudokuEngine || (typeof require === 'function' ? require('./sudoku.js') : null);

  const PAGE = { width: 210, height: 297 };
  const GRID_STYLES = ['classic', 'rounded', 'shaded'];
  const normalizeStyle = style => (GRID_STYLES.includes(style) ? style : 'classic');
  const n = value => Number(value.toFixed(3));
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const path = (scene, d, stroke = '#292f2b', width = 0.3, fill = 'none', dash) =>
    scene.elements.push({ type: 'path', d, stroke, width, fill, dash });
  const text = (scene, value, x, y, size, color = '#292f2b', weight = 400, anchor = 'start', bg = '#ffffff') =>
    scene.elements.push({ type: 'text', value: String(value), x, y, size, color, weight, anchor, bg });
  const circle = (scene, x, y, radius, fill, stroke = 'none', width = 0.25) =>
    scene.elements.push({ type: 'circle', x, y, radius, fill, stroke, width });
  const line = (scene, x1, y1, x2, y2, color = '#dde0d9', width = 0.22, dash) =>
    path(scene, `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, color, width, 'none', dash);

  function rectPath(x, y, w, h, r = 0) {
    if (!r || r <= 0) {
      return `M${n(x)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w)} ${n(y + h)}L${n(x)} ${n(y + h)}Z`;
    }
    const rad = Math.min(r, w / 2, h / 2);
    const k = rad * 0.5522847498;
    return [
      `M${n(x + rad)} ${n(y)}`,
      `L${n(x + w - rad)} ${n(y)}`,
      `C${n(x + w - rad + k)} ${n(y)} ${n(x + w)} ${n(y + rad - k)} ${n(x + w)} ${n(y + rad)}`,
      `L${n(x + w)} ${n(y + h - rad)}`,
      `C${n(x + w)} ${n(y + h - rad + k)} ${n(x + w - rad + k)} ${n(y + h)} ${n(x + w - rad)} ${n(y + h)}`,
      `L${n(x + rad)} ${n(y + h)}`,
      `C${n(x + rad - k)} ${n(y + h)} ${n(x)} ${n(y + h - rad + k)} ${n(x)} ${n(y + h - rad)}`,
      `L${n(x)} ${n(y + rad)}`,
      `C${n(x)} ${n(y + rad - k)} ${n(x + rad - k)} ${n(y)} ${n(x + rad)} ${n(y)}Z`,
    ].join('');
  }

  function starPath(x, y, radius) {
    return Array.from({ length: 10 }, (_, i) => {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? radius * 0.46 : radius;
      return `${i ? 'L' : 'M'}${n(x + Math.cos(angle) * r)} ${n(y + Math.sin(angle) * r)}`;
    }).join('') + 'Z';
  }

  function drawBoard(scene, item, box, options = {}) {
    const variant = Variants.byId[item.variant] || Variants.byId['classic-9'];
    const N = variant.size;
    const style = normalizeStyle(options.gridStyle);
    const ink = options.ink !== false;
    const answer = Boolean(options.answer);
    const useShapes = item.mode === 'symbols' && N <= 6;
    const legendSpace = useShapes ? Math.max(5.5, Math.min(8.5, box.h * 0.085)) : 0;

    const availW = box.w;
    const availH = Math.max(10, box.h - legendSpace);
    const boardSize = Math.min(availW, availH);
    const ox = box.x + (availW - boardSize) / 2;
    const oy = box.y + (availH - boardSize) / 2;
    const cell = boardSize / N;
    const outerRadius = style === 'rounded' ? Math.min(2.6, cell * 0.22) : 0;

    // 1. Shaded box tint (checkerboard boxes) + track exact cell background for seamless PDF text
    const cellBg = new Array(N * N).fill('#ffffff');
    if (style === 'shaded') {
      const boxFill = ink ? '#f2f2f2' : '#f1f4ec';
      const boxColsCount = N / variant.boxCols;
      const boxRowsCount = N / variant.boxRows;
      for (let br = 0; br < boxRowsCount; br++) {
        for (let bc = 0; bc < boxColsCount; bc++) {
          if ((br + bc) % 2 === 1) {
            const bx = ox + bc * variant.boxCols * cell;
            const by = oy + br * variant.boxRows * cell;
            path(scene, rectPath(bx, by, variant.boxCols * cell, variant.boxRows * cell), 'none', 0, boxFill);
            for (let r = br * variant.boxRows; r < (br + 1) * variant.boxRows; r++) {
              for (let c = bc * variant.boxCols; c < (bc + 1) * variant.boxCols; c++) {
                cellBg[r * N + c] = boxFill;
              }
            }
          }
        }
      }
    }

    // 2. Variant region highlights (diagonals / windows)
    const regionFill = ink ? '#ebebeb' : '#eaf0e1';
    if (variant.diagonal) {
      for (let i = 0; i < N; i++) {
        path(scene, rectPath(ox + i * cell, oy + i * cell, cell, cell), 'none', 0, regionFill);
        cellBg[i * N + i] = regionFill;
        const j = N - 1 - i;
        if (j !== i) {
          path(scene, rectPath(ox + j * cell, oy + i * cell, cell, cell), 'none', 0, regionFill);
          cellBg[i * N + j] = regionFill;
        }
      }
      // Subtle diagonal guide lines behind numbers
      const diagStroke = ink ? '#c4c4c4' : '#b7c7ab';
      line(scene, ox + cell * 0.14, oy + cell * 0.14, ox + boardSize - cell * 0.14, oy + boardSize - cell * 0.14, diagStroke, 0.22, [1.2, 1.4]);
      line(scene, ox + boardSize - cell * 0.14, oy + cell * 0.14, ox + cell * 0.14, oy + boardSize - cell * 0.14, diagStroke, 0.22, [1.2, 1.4]);
    }
    if (variant.windows) {
      for (const [sr, sc, h, w] of variant.windows) {
        const wx = ox + sc * cell;
        const wy = oy + sr * cell;
        path(scene, rectPath(wx, wy, w * cell, h * cell), 'none', 0, regionFill);
        for (let r = sr; r < sr + h; r++) {
          for (let c = sc; c < sc + w; c++) {
            cellBg[r * N + c] = regionFill;
          }
        }
      }
    }

    // 3. Candidate pencil-guide dots in 'notes' mode for empty cells (when not showing answer)
    if (item.mode === 'notes' && !answer) {
      const subRows = variant.boxRows;
      const subCols = variant.boxCols;
      const dotR = Math.max(0.18, Math.min(0.36, cell * 0.032));
      const dotColor = ink ? '#d4d4d4' : '#cbd3c4';
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (item.puzzle[r * N + c] !== 0) continue;
          const cx0 = ox + c * cell;
          const cy0 = oy + r * cell;
          for (let sr = 0; sr < subRows; sr++) {
            for (let sc = 0; sc < subCols; sc++) {
              const dx = cx0 + ((sc + 0.5) / subCols) * cell;
              const dy = cy0 + ((sr + 0.5) / subRows) * cell;
              circle(scene, dx, dy, dotR, dotColor);
            }
          }
        }
      }
    }

    // 4. Thin inner cell lines & thick box lines
    const thinWidth = Math.max(0.16, Math.min(0.28, cell * 0.022));
    const thickWidth = Math.max(0.45, Math.min(0.75, cell * 0.055));
    const outerWidth = Math.max(0.58, Math.min(0.95, cell * 0.068));
    const thinColor = style === 'rounded' ? '#c5ccc1' : '#b7bfb4';
    const thickColor = '#272d29';

    let thinD = '';
    let thickD = '';
    for (let i = 1; i < N; i++) {
      const y = n(oy + i * cell);
      const x = n(ox + i * cell);
      if (i % variant.boxRows === 0) thickD += `M${n(ox)} ${y}L${n(ox + boardSize)} ${y}`;
      else thinD += `M${n(ox)} ${y}L${n(ox + boardSize)} ${y}`;

      if (i % variant.boxCols === 0) thickD += `M${x} ${n(oy)}L${x} ${n(oy + boardSize)}`;
      else thinD += `M${x} ${n(oy)}L${x} ${n(oy + boardSize)}`;
    }
    if (thinD) path(scene, thinD, thinColor, thinWidth);

    // Subtle dashed border for Windoku windows so they stand out even in low-toner print
    if (variant.windows) {
      const winStroke = ink ? '#8c8c8c' : '#8da580';
      for (const [sr, sc, h, w] of variant.windows) {
        const inset = Math.max(0.35, cell * 0.05);
        path(
          scene,
          rectPath(ox + sc * cell + inset, oy + sr * cell + inset, w * cell - inset * 2, h * cell - inset * 2),
          winStroke,
          0.26,
          'none',
          [1.2, 1.0]
        );
      }
    }

    if (thickD) path(scene, thickD, thickColor, thickWidth);
    path(scene, rectPath(ox, oy, boardSize, boardSize, outerRadius), thickColor, outerWidth);

    // 5. Cell numbers or geometric shapes
    const givenColor = '#232b26';
    const ansColor = ink ? '#7a7a7a' : '#4a7a58';
    const fontSize = cell * (N === 4 ? 0.56 : N === 6 ? 0.58 : 0.6);

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const idx = r * N + c;
        const given = item.puzzle[idx];
        const val = given || (answer ? item.solution[idx] : 0);
        if (!val) continue;

        const cx = ox + (c + 0.5) * cell;
        const cy = oy + (r + 0.5) * cell;
        const isGiven = given !== 0;

        if (useShapes) {
          const sr = cell * 0.28;
          const d = Variants.symbolPath(val, cx, cy, sr);
          if (isGiven) {
            path(scene, d, givenColor, Math.max(0.35, cell * 0.03), givenColor);
          } else {
            path(scene, d, ansColor, Math.max(0.38, cell * 0.035), ink ? '#ededed' : '#e6f0e8');
          }
        } else {
          const label = Variants.formatLabel(val, variant, item.mode);
          text(
            scene,
            label,
            cx,
            cy + fontSize * 0.35,
            fontSize,
            isGiven ? givenColor : ansColor,
            isGiven ? 700 : 500,
            'middle',
            cellBg[idx]
          );
        }
      }
    }

    // 6. Shape legend strip below board for 4x4/6x6 symbols mode
    if (useShapes) {
      const ly = oy + boardSize + legendSpace * 0.62;
      const itemGap = Math.min(12, boardSize / (N + 1.5));
      const totalSpan = itemGap * (N - 1);
      const startX = ox + (boardSize - totalSpan) / 2;
      const iconR = Math.min(2.1, legendSpace * 0.27);
      const legendStroke = ink ? '#555555' : '#586d57';
      text(scene, '可用图形：', startX - itemGap * 0.65, ly + iconR * 0.35, Math.min(2.6, legendSpace * 0.36), '#7b8276', 400, 'end');
      for (let v = 1; v <= N; v++) {
        path(scene, Variants.symbolPath(v, startX + (v - 1) * itemGap, ly, iconR), legendStroke, 0.28, legendStroke);
      }
    }

    scene.boardMetrics.push({ id: item.id, cellSizeMM: cell, size: N, boardSizeMM: boardSize });
  }

  function makeScene(puzzles, options, pageIndex, pageTotal, answer = false) {
    const minimal = options.minimal !== false;
    const perPage = Number(options.perPage) || 4;
    const compact = perPage === 6;
    const scene = { ...PAGE, elements: [], boardMetrics: [], answer, pageIndex, pageTotal, minimal };

    if (!minimal) {
      const title = (options.title || '我的数独练习纸').slice(0, 24);
      text(scene, 'LITTLE SUDOKU CLUB', 8, 9.8, 2.6, '#647267', 600);
      text(scene, answer ? `${title} · 答案` : title, 8, 20.5, title.length > 17 ? 4.6 : 5.5, '#253e2e', 700);
      if (options.nameLine && !answer) {
        text(scene, '姓名：________    日期：________', 202, 28, 2.75, '#626a62', 400, 'end');
      }
      text(
        scene,
        answer ? '参考答案 · 浅色为填入的答案' : '每行、每列、每宫数字不重复，拿起铅笔开始推理吧！',
        8,
        28,
        2.7,
        '#73796e'
      );
      line(scene, 8, 32, 202, 32, '#c9d1c6', 0.32);
    }

    const columns = perPage >= 4 ? 2 : 1;
    const count = Math.min(puzzles.length, perPage);
    const rows = Math.max(1, Math.ceil(count / columns));
    const margin = minimal ? 8 : 10;
    const top = minimal ? 8 : 37;
    const contentWidth = PAGE.width - margin * 2;
    const contentHeight = minimal ? 281 : 243;
    const colGap = columns === 2 ? 7 : 0;
    const rowGap = rows > 1 ? (minimal ? 6 : 5) : 0;
    const slotHeight = (contentHeight - rowGap * (rows - 1)) / rows;

    for (let i = 0; i < count; i++) {
      const item = puzzles[i];
      const row = Math.floor(i / columns);
      const col = i % columns;
      const itemsInRow = Math.min(columns, count - row * columns);
      const slotWidth = (contentWidth - colGap * (itemsInRow - 1)) / itemsInRow;
      const x = margin + col * (slotWidth + colGap);
      const y = top + row * (slotHeight + rowGap);

      if (minimal) {
        drawBoard(scene, item, { x: x + 0.5, y: y + 0.5, w: slotWidth - 1, h: slotHeight - 1 }, { ...options, answer });
        continue;
      }

      const variant = Variants.byId[item.variant] || Variants.byId['classic-9'];
      const diff = Engine.DIFFICULTIES[item.difficulty] || Engine.DIFFICULTIES[0];
      const number = pageIndex * perPage + i + 1;

      circle(scene, x + 3, y + 2.2, 2.9, '#f0f2ec');
      text(scene, String(number).padStart(2, '0'), x + 3, y + 3.1, 2.45, '#52664e', 600, 'middle');
      text(scene, variant.name, x + 8.2, y + 3.3, perPage >= 4 ? 3.4 : 3.9, '#303b31', 600);
      text(scene, `${diff.name} · ${item.clues} 提示`, x + slotWidth, y + 3.1, 2.5, '#797d70', 400, 'end');

      const headerH = compact ? 7.5 : 10.5;
      const footerH = compact ? 1.5 : 7.5;
      if (!compact) {
        const sub = item.mode === 'symbols' && variant.size === 9
          ? '填入字母 A–I，每行每列每宫不重复。'
          : variant.subtitle;
        text(scene, sub, x, y + 8.6, perPage >= 4 ? 2.25 : 2.6, '#777d72');
      }

      drawBoard(
        scene,
        item,
        { x: x + 0.5, y: y + headerH, w: slotWidth - 1, h: slotHeight - headerH - footerH },
        { ...options, answer }
      );

      if (!answer && !compact) {
        text(scene, '完成用时：____分', x, y + slotHeight - 2.6, 2.25, '#8a8e83', 400, 'start');
        text(scene, '我完成啦！', x + slotWidth - 7.5, y + slotHeight - 2.6, 2.25, '#8a8e83', 400, 'end');
        path(scene, starPath(x + slotWidth - 3.2, y + slotHeight - 3.4, 2.0), '#a4aa9d', 0.22, '#fff');
      }

      if (row < rows - 1) {
        line(scene, x, y + slotHeight + rowGap * 0.5, x + slotWidth, y + slotHeight + rowGap * 0.5, '#d7dbd2', 0.2, [1.3, 1.5]);
      }
    }

    if (!minimal) {
      line(scene, 8, 284, 202, 284, '#d7dcd1');
      text(scene, '小小数字工坊  ·  用逻辑点亮纸上时光', 8, 291, 2.45, '#91968a');
      text(
        scene,
        `${answer ? '答案 ' : ''}${String(pageIndex + 1).padStart(2, '0')} / ${String(pageTotal).padStart(2, '0')}`,
        202,
        291,
        2.6,
        '#818a79',
        400,
        'end'
      );
    }

    // Ink-saver grayscale conversion matching ai/maze
    if (options.ink) {
      for (const element of scene.elements) {
        for (const field of ['color', 'fill', 'stroke', 'bg']) {
          const color = element[field];
          if (!color || color === 'none') continue;
          let hex = color.slice(1);
          if (hex.length === 3) hex = [...hex].map(c => c + c).join('');
          const channels = hex.match(/../g).map(c => parseInt(c, 16));
          const gray = Math.round(channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722)
            .toString(16)
            .padStart(2, '0');
          element[field] = '#' + gray.repeat(3);
        }
      }
    }

    return scene;
  }

  function makeScenes(puzzles, options, withAnswers = false) {
    const count = Math.ceil(puzzles.length / options.perPage);
    const pages = [];
    for (let p = 0; p < count; p++) {
      pages.push(makeScene(puzzles.slice(p * options.perPage, (p + 1) * options.perPage), options, p, count));
    }
    if (withAnswers) {
      for (let p = 0; p < count; p++) {
        pages.push(makeScene(puzzles.slice(p * options.perPage, (p + 1) * options.perPage), options, p, count, true));
      }
    }
    return pages;
  }

  function toSVG(scene, accessible = false) {
    const elements = scene.elements.map(el => {
      if (el.type === 'text') {
        return `<text x="${n(el.x)}" y="${n(el.y)}" font-size="${n(el.size)}" fill="${el.color}" font-weight="${el.weight}" text-anchor="${el.anchor}">${escape(el.value)}</text>`;
      }
      if (el.type === 'circle') {
        return `<circle cx="${n(el.x)}" cy="${n(el.y)}" r="${n(el.radius)}" fill="${el.fill}" stroke="${el.stroke}" stroke-width="${el.width}"/>`;
      }
      return `<path d="${el.d}" fill="${el.fill}" stroke="${el.stroke}" stroke-width="${el.width}"${el.dash ? ` stroke-dasharray="${el.dash.join(' ')}"` : ''}/>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="210mm" height="297mm" font-family="'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',Arial,sans-serif" stroke-linecap="round" stroke-linejoin="round"${accessible ? ` role="img" aria-label="${scene.answer ? '答案' : '数独'}第${scene.pageIndex + 1}页"` : ''}><rect width="210" height="297" fill="white"/>${elements}</svg>`;
  }

  async function toCanvas(scene, dpi = 300) {
    if (document.fonts?.ready) await document.fonts.ready;
    const svg = toSVG(scene);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const image = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('图片渲染失败，请重试'));
        img.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(210 / 25.4 * dpi);
      canvas.height = Math.round(297 / 25.4 * dpi);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('浏览器无法创建图片画布');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  async function pngWithDPI(blob, dpi) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const view = new DataView(bytes.buffer);
    const chunk = new Uint8Array(21);
    const chunkView = new DataView(chunk.buffer);
    chunkView.setUint32(0, 9);
    chunk.set([112, 72, 89, 115], 4); // pHYs
    const pixelsPerMetre = Math.round(dpi / 0.0254);
    chunkView.setUint32(8, pixelsPerMetre);
    chunkView.setUint32(12, pixelsPerMetre);
    chunk[16] = 1;
    let crc = 0xffffffff;
    for (const byte of chunk.subarray(4, 17)) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    chunkView.setUint32(17, (crc ^ 0xffffffff) >>> 0);
    const pieces = [bytes.subarray(0, 8)];
    for (let offset = 8; offset < bytes.length;) {
      const end = offset + view.getUint32(offset) + 12;
      const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
      if (type !== 'pHYs') pieces.push(bytes.subarray(offset, end));
      if (type === 'IHDR') pieces.push(chunk);
      offset = end;
    }
    return new Blob(pieces, { type: 'image/png' });
  }

  async function downloadPNG(scene, filename) {
    const canvas = await toCanvas(scene);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('图片导出失败，请重试');
    download(await pngWithDPI(blob, 300), filename);
  }

  // Vector PDF writer (board lines & vector shapes stay sharp vectors; text labels
  // are rasterized and deduplicated across identical digits/labels for tiny, fast PDFs)
  const PT = 72 / 25.4;
  const encoder = new TextEncoder();
  const px = value => n(value * PT);
  const py = value => n((297 - value) * PT);

  function rgb(hex) {
    const value = hex.replace('#', '');
    const full = value.length === 3 ? [...value].map(c => c + c).join('') : value;
    return full.match(/../g).map(c => n(parseInt(c, 16) / 255)).join(' ');
  }

  function paint(el) {
    let s = 'q\n';
    if (el.fill !== 'none') s += `${rgb(el.fill)} rg\n`;
    if (el.stroke !== 'none') s += `${rgb(el.stroke)} RG\n${px(el.width)} w\n1 J 1 j\n`;
    s += `[${(el.dash || []).map(px).join(' ')}] 0 d\n`;
    if (el.type === 'circle') {
      const x = px(el.x), y = py(el.y), r = px(el.radius), k = r * 0.5522847498;
      s += `${n(x + r)} ${y} m\n${n(x + r)} ${n(y + k)} ${n(x + k)} ${n(y + r)} ${x} ${n(y + r)} c\n${n(x - k)} ${n(y + r)} ${n(x - r)} ${n(y + k)} ${n(x - r)} ${y} c\n${n(x - r)} ${n(y - k)} ${n(x - k)} ${n(y - r)} ${x} ${n(y - r)} c\n${n(x + k)} ${n(y - r)} ${n(x + r)} ${n(y - k)} ${n(x + r)} ${y} c\nh\n`;
    } else {
      const tokens = el.d.match(/[MLCZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
      for (let i = 0; i < tokens.length;) {
        const op = tokens[i++];
        if (op === 'Z') s += 'h\n';
        else if (op === 'C') {
          s += `${px(Number(tokens[i++]))} ${py(Number(tokens[i++]))} ${px(Number(tokens[i++]))} ${py(Number(tokens[i++]))} ${px(Number(tokens[i++]))} ${py(Number(tokens[i++]))} c\n`;
        } else {
          s += `${px(Number(tokens[i++]))} ${py(Number(tokens[i++]))} ${op === 'M' ? 'm' : 'l'}\n`;
        }
      }
    }
    s += el.fill !== 'none' ? (el.stroke !== 'none' ? 'B\n' : 'f\n') : 'S\n';
    return s + 'Q\n';
  }

  function renderTextGlyph(el) {
    const density = 10;
    const fontSize = el.size * density;
    const pad = 2;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('浏览器无法创建 PDF 文本');
    const font = `${el.weight} ${fontSize}px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",Arial,sans-serif`;
    ctx.font = font;
    const metrics = ctx.measureText(el.value);
    const ascent = Math.ceil(metrics.actualBoundingBoxAscent || fontSize);
    const descent = Math.ceil(metrics.actualBoundingBoxDescent || fontSize * 0.25);
    canvas.width = Math.max(1, Math.ceil(metrics.width) + pad * 2);
    canvas.height = Math.max(1, ascent + descent + pad * 2);
    ctx.fillStyle = el.bg || '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = font;
    ctx.fillStyle = el.color;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(el.value, pad, pad + ascent);

    const base64 = canvas.toDataURL('image/jpeg', 0.95).split(',')[1];
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));

    return {
      bytes,
      width: canvas.width,
      height: canvas.height,
      w: canvas.width / density,
      h: canvas.height / density,
      textWidth: metrics.width / density,
      ascent: ascent / density,
      pad: pad / density,
    };
  }

  async function createPDF(scenes, onProgress = () => {}) {
    if (document.fonts?.ready) await document.fonts.ready;
    const objects = [null, null];
    const add = value => {
      objects.push(value);
      return objects.length;
    };
    const stream = (dictionary, bytes) => [
      encoder.encode(`<< ${dictionary} /Length ${bytes.length} >>\nstream\n`),
      bytes,
      encoder.encode('\nendstream'),
    ];

    const glyphCache = new Map();
    const pageIds = [];

    for (let i = 0; i < scenes.length; i++) {
      let content = '';
      const pageImages = new Map();

      for (const el of scenes[i].elements) {
        if (el.type !== 'text') {
          content += paint(el);
          continue;
        }
        const bg = el.bg || '#ffffff';
        const key = `${el.value}|${n(el.size)}|${el.color}|${el.weight}|${bg}`;
        let cached = glyphCache.get(key);
        if (!cached) {
          const glyph = renderTextGlyph(el);
          const imageId = add(
            stream(
              `/Type /XObject /Subtype /Image /Width ${glyph.width} /Height ${glyph.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`,
              glyph.bytes
            )
          );
          cached = { imageId, glyph };
          glyphCache.set(key, cached);
        }

        let name = pageImages.get(cached.imageId);
        if (!name) {
          name = `Im${pageImages.size + 1}`;
          pageImages.set(cached.imageId, name);
        }
        const { glyph } = cached;
        const anchorOffset = el.anchor === 'end' ? glyph.textWidth : el.anchor === 'middle' ? glyph.textWidth / 2 : 0;
        const gx = el.x - anchorOffset - glyph.pad;
        const gy = el.y - glyph.ascent - glyph.pad;
        content += `q\n${px(glyph.w)} 0 0 ${px(glyph.h)} ${px(gx)} ${py(gy + glyph.h)} cm\n/${name} Do\nQ\n`;
      }

      let resources = '';
      for (const [imageId, name] of pageImages.entries()) {
        resources += `/${name} ${imageId} 0 R `;
      }

      const contentId = add(stream('', encoder.encode(content)));
      pageIds.push(
        add(
          `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${px(210)} ${px(297)}] /Resources << /XObject << ${resources} >> >> /Contents ${contentId} 0 R >>`
        )
      );
      onProgress(i + 1, scenes.length);
      await new Promise(resolve => setTimeout(resolve, 0));
    }

    objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
    objects[1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    const chunks = [encoder.encode('%PDF-1.4\n% Little Sudoku Club\n')];
    const offsets = [0];
    let offset = chunks[0].length;
    objects.forEach((object, index) => {
      offsets.push(offset);
      const pieces = [
        encoder.encode(`${index + 1} 0 obj\n`),
        ...(Array.isArray(object) ? object : [encoder.encode(object)]),
        encoder.encode('\nendobj\n'),
      ];
      for (const piece of pieces) {
        chunks.push(piece);
        offset += piece.length;
      }
    });
    const xrefOffset = offset;
    const xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets
      .slice(1)
      .map(o => `${String(o).padStart(10, '0')} 00000 n \n`)
      .join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    chunks.push(encoder.encode(xref));
    return new Blob(chunks, { type: 'application/pdf' });
  }

  root.SudokuDocument = {
    PAGE,
    GRID_STYLES,
    normalizeStyle,
    makeScene,
    makeScenes,
    toSVG,
    toCanvas,
    createPDF,
    downloadPNG,
    download,
    escape,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SudokuDocument;
})(typeof window !== 'undefined' ? window : globalThis);
