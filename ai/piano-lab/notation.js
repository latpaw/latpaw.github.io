/**
 * 零基础钢琴工坊 · 矢量五线谱 + 简谱双模渲染器
 * - 纯 SVG 绘制高音谱号 / 低音谱号 / 加线 / 升降号 / 附点 / 八分符尾 / 小节线
 * - 支持交互式「点谱找键」探索器（含锚点、FACE、五线口诀图层）
 * - 支持多音符乐句渲染器（供慢速逐音跟弹与钢琴闯关游戏共用）
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs, text) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const k in attrs) {
        if (attrs[k] !== undefined && attrs[k] !== null) {
          el.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (text !== undefined) el.textContent = text;
    return el;
  }

  /**
   * 矢量高音谱号（G谱号）：漩涡中心严格锁定在第二线 G4 (e4Y - lineGap)
   */
  function drawTrebleClef(parent, cx, e4Y, gap) {
    const g = svgEl('g', {
      class: 'staff-clef staff-treble-clef',
      transform: `translate(${cx}, ${e4Y - gap * 2}) scale(${gap / 14})`
    });
    // 坐标系原点在第三线 B4 中心，每条线间距 14px，G4 在 y = +14，E4 在 y = +28，F5 在 y = -28
    const path = svgEl('path', {
      d: [
        'M 2 14',
        'C 9 14, 13 9, 12 3',
        'C 11 -3, 3 -6, -3 -2',
        'C -10 2, -11 13, -5 20',
        'C 1 26, 12 24, 15 16',
        'C 18 7, 13 -4, 3 -12',
        'C -5 -19, -9 -28, -5 -38',
        'C -2 -45, 5 -47, 7 -41',
        'C 9 -34, 2 -23, -1 -10',
        'L -4 34',
        'C -5 41, -11 43, -14 39',
        'C -16 36, -14 32, -10 32'
      ].join(' '),
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.65',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    });
    const dot = svgEl('circle', { cx: '-10.5', cy: '35', r: '3.1', fill: 'currentColor' });
    g.appendChild(path);
    g.appendChild(dot);
    parent.appendChild(g);
  }

  /**
   * 矢量低音谱号（F谱号）：右侧两点严格夹住第四线 F3 (topLineY + gap)
   */
  function drawBassClef(parent, cx, topLineY, gap) {
    const g = svgEl('g', {
      class: 'staff-clef staff-bass-clef',
      transform: `translate(${cx}, ${topLineY + gap}) scale(${gap / 14})`
    });
    // 原点在第四线 F3 (topLineY + 14)
    const hook = svgEl('path', {
      d: 'M -8 -2 C -8 -11, 2 -15, 9 -10 C 16 -5, 16 8, 7 18 C 1 25, -6 29, -11 31',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.9',
      'stroke-linecap': 'round'
    });
    const head = svgEl('circle', { cx: '-7.5', cy: '-1', r: '4.2', fill: 'currentColor' });
    const dotTop = svgEl('circle', { cx: '20', cy: '-5.5', r: '2.3', fill: 'currentColor' });
    const dotBot = svgEl('circle', { cx: '20', cy: '5.5', r: '2.3', fill: 'currentColor' });
    g.appendChild(hook);
    g.appendChild(head);
    g.appendChild(dotTop);
    g.appendChild(dotBot);
    parent.appendChild(g);
  }

  /**
   * 依据步长绘制加线（如中央 C4 下加一线、A5 上加一线、C6 上加二线等）
   */
  function drawLedgerLines(parent, x, step, yForStep, clef, strokeColor) {
    const halfW = 14;
    if (clef === 'treble') {
      // 高音谱表 5 线在 step 2, 4, 6, 8, 10
      if (step <= 0) {
        for (let s = 0; s >= step; s -= 2) {
          const y = yForStep(s);
          parent.appendChild(svgEl('line', {
            x1: x - halfW, y1: y, x2: x + halfW, y2: y,
            stroke: strokeColor || 'currentColor',
            'stroke-width': '1.6',
            class: 'staff-ledger-line'
          }));
        }
      } else if (step >= 12) {
        for (let s = 12; s <= step; s += 2) {
          const y = yForStep(s);
          parent.appendChild(svgEl('line', {
            x1: x - halfW, y1: y, x2: x + halfW, y2: y,
            stroke: strokeColor || 'currentColor',
            'stroke-width': '1.6',
            class: 'staff-ledger-line'
          }));
        }
      }
    } else if (clef === 'bass') {
      // 低音谱表 5 线在 step -10(G2), -8(B2), -6(D3), -4(F3), -2(A3)
      if (step >= 0) {
        for (let s = 0; s <= step; s += 2) {
          const y = yForStep(s);
          parent.appendChild(svgEl('line', {
            x1: x - halfW, y1: y, x2: x + halfW, y2: y,
            stroke: strokeColor || 'currentColor',
            'stroke-width': '1.6',
            class: 'staff-ledger-line'
          }));
        }
      } else if (step <= -12) {
        for (let s = -12; s >= step; s -= 2) {
          const y = yForStep(s);
          parent.appendChild(svgEl('line', {
            x1: x - halfW, y1: y, x2: x + halfW, y2: y,
            stroke: strokeColor || 'currentColor',
            'stroke-width': '1.6',
            class: 'staff-ledger-line'
          }));
        }
      }
    }
  }

  /**
   * 绘制单个音符（符头、符干、附点、八分符尾、升降号、加线）
   */
  function drawNoteGlyph(parent, opts) {
    const {
      x, y, step, beats = 1, accidental = null,
      color = 'currentColor', hollowFill = 'var(--svg-bg, #10141f)',
      clef = 'treble', yForStep, showStem = true, scale = 1
    } = opts;

    const g = svgEl('g', { class: 'staff-note-glyph' });

    if (yForStep) {
      drawLedgerLines(g, x, step, yForStep, clef, 'var(--staff-line, rgba(255,255,255,0.45))');
    }

    // 升降号
    if (accidental === 'sharp' || accidental === 'flat') {
      const accTxt = svgEl('text', {
        x: x - 18 * scale,
        y: y + 5 * scale,
        fill: color,
        'font-size': 18 * scale,
        'font-weight': '700',
        'text-anchor': 'middle',
        class: 'staff-accidental'
      }, accidental === 'sharp' ? '♯' : '♭');
      g.appendChild(accTxt);
    }

    const isHollow = beats >= 2;
    const isWhole = beats >= 4;
    const rx = (isWhole ? 9.4 : 8.2) * scale;
    const ry = 6.1 * scale;

    const head = svgEl('ellipse', {
      cx: x,
      cy: y,
      rx,
      ry,
      transform: isWhole ? '' : `rotate(-18 ${x} ${y})`,
      fill: isHollow ? hollowFill : color,
      stroke: color,
      'stroke-width': isHollow ? 2.4 * scale : 1.5 * scale
    });
    g.appendChild(head);

    // 符干（全音符不画符干；高音谱表 B4/step 6 及以上朝下，其余朝上）
    if (showStem && !isWhole) {
      const midStep = clef === 'bass' ? -6 : 6;
      const stemDown = step >= midStep;
      const stemLen = 34 * scale;
      const sx = stemDown ? x - rx + 1.1 : x + rx - 1.1;
      const sy1 = stemDown ? y + 2 : y - 2;
      const sy2 = stemDown ? y + stemLen : y - stemLen;

      g.appendChild(svgEl('line', {
        x1: sx, y1: sy1, x2: sx, y2: sy2,
        stroke: color,
        'stroke-width': 2.1 * scale,
        'stroke-linecap': 'round'
      }));

      // 八分音符小尾巴
      if (beats <= 0.5) {
        const flagPath = stemDown
          ? `M ${sx} ${sy2} C ${sx + 9} ${sy2 - 5}, ${sx + 13} ${sy2 - 14}, ${sx + 7} ${sy2 - 22}`
          : `M ${sx} ${sy2} C ${sx + 9} ${sy2 + 5}, ${sx + 13} ${sy2 + 14}, ${sx + 7} ${sy2 + 22}`;
        g.appendChild(svgEl('path', {
          d: flagPath,
          fill: 'none',
          stroke: color,
          'stroke-width': 2.3 * scale,
          'stroke-linecap': 'round'
        }));
      }
    }

    // 附点（如 1.5 拍附点四分音符）
    if (beats === 1.5 || beats === 3) {
      const dotY = step % 2 === 0 ? y - 3.5 : y;
      g.appendChild(svgEl('circle', {
        cx: x + rx + 6 * scale,
        cy: dotY,
        r: 2.6 * scale,
        fill: color
      }));
    }

    parent.appendChild(g);
    return g;
  }

  /**
   * 1B 交互式「点谱找键」双谱探索器
   * 支持：
   * - 高音谱表 / 大谱表（高音+低音）切换
   * - 口诀高亮图层：none / anchors / face / lines
   * - 点击任意线或间直接定位到琴键并发声
   */
  function renderExplorerStaff(container, options) {
    if (!container) return;
    const opts = options || {};
    const activeMidi = opts.activeMidi != null ? opts.activeMidi : 60;
    const preferFlat = !!opts.preferFlat;
    const grandStaff = !!opts.grandStaff;
    const overlay = opts.overlay || 'anchors'; // 'none' | 'anchors' | 'face' | 'lines'
    const rainbow = opts.rainbow !== false;
    const onPickMidi = opts.onPickMidi;

    const noteInfo = global.MusicData.getNoteInfo(activeMidi, preferFlat);
    const width = 560;
    const gap = 14;
    const stepH = gap / 2;
    const height = grandStaff ? 278 : 194;
    const trebleE4Y = 122; // 高音谱表第一线 E4
    const bassA3Y = 186;   // 大谱表低音谱表第五线 A3 (step = -2)

    const trebleY = (step) => trebleE4Y - (step - 2) * stepH;
    const bassY = (step) => bassA3Y - (step - (-2)) * stepH;

    const useBass = grandStaff && noteInfo.step < 0;
    const activeClef = useBass ? 'bass' : 'treble';
    const activeYFn = useBass ? bassY : trebleY;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${width} ${height}`,
      class: 'explorer-staff-svg',
      role: 'img',
      'aria-label': `五线谱实时对照：当前音符 ${noteInfo.name}`
    });

    const leftX = 28;
    const rightX = width - 24;

    // 绘制高音谱表 5 条线 (step 2,4,6,8,10)
    const staffLinesGroup = svgEl('g', { class: 'staff-lines' });
    for (let i = 0; i < 5; i++) {
      const y = trebleE4Y - i * gap;
      staffLinesGroup.appendChild(svgEl('line', {
        x1: leftX, y1: y, x2: rightX, y2: y,
        stroke: 'var(--staff-line, rgba(255,255,255,0.3))',
        'stroke-width': '1.35'
      }));
    }

    // 如果开启大谱表，绘制低音谱表 5 条线及左侧大括弧竖线
    if (grandStaff) {
      for (let i = 0; i < 5; i++) {
        const y = bassA3Y + i * gap;
        staffLinesGroup.appendChild(svgEl('line', {
          x1: leftX, y1: y, x2: rightX, y2: y,
          stroke: 'var(--staff-line, rgba(255,255,255,0.3))',
          'stroke-width': '1.35'
        }));
      }
      staffLinesGroup.appendChild(svgEl('line', {
        x1: leftX, y1: trebleE4Y - 4 * gap, x2: leftX, y2: bassA3Y + 4 * gap,
        stroke: 'var(--staff-line-strong, rgba(255,255,255,0.5))',
        'stroke-width': '2.4'
      }));
      // 中央 C 桥梁虚线提示
      const bridgeY = (trebleE4Y + bassA3Y) / 2;
      staffLinesGroup.appendChild(svgEl('text', {
        x: rightX - 6, y: bridgeY + 4,
        fill: 'var(--muted)',
        'font-size': '10.5',
        'text-anchor': 'end'
      }, '← 中央 C 桥梁区 →'));
    }
    svg.appendChild(staffLinesGroup);

    // 谱号
    drawTrebleClef(svg, leftX + 34, trebleE4Y, gap);
    if (grandStaff) {
      drawBassClef(svg, leftX + 32, bassA3Y, gap);
    }

    // 谱表口诀图层（锚点 / FACE / 五条线）—— 整齐排布在右侧，绝不与中央激活音符重叠
    const overlayGroup = svgEl('g', { class: 'staff-overlay-layer' });
    if (overlay === 'anchors') {
      const anchors = [
        { step: 0, label: 'C4 · 下加一线 (Do)', color: '#fb7185', clef: 'treble' },
        { step: 4, label: 'G4 · 二线 (谱号中心)', color: '#38bdf8', clef: 'treble' },
        { step: 7, label: 'C5 · 第三间 (高音Do)', color: '#34d399', clef: 'treble' }
      ];
      if (grandStaff) {
        anchors.push({ step: -4, label: 'F3 · 低音四线 (两点夹)', color: '#f5b858', clef: 'bass' });
      }
      anchors.forEach((a) => {
        const yFn = a.clef === 'bass' ? bassY : trebleY;
        const ay = yFn(a.step);
        overlayGroup.appendChild(svgEl('line', {
          x1: leftX + 68, y1: ay, x2: rightX, y2: ay,
          stroke: a.color,
          'stroke-width': a.step === 0 ? '1.3' : '2',
          'stroke-dasharray': a.step === 0 ? '4 4' : 'none',
          opacity: '0.3'
        }));
        const pillW = 148;
        const px = rightX - pillW - 4;
        overlayGroup.appendChild(svgEl('rect', {
          x: px, y: ay - 9.5, width: pillW, height: 19, rx: 9.5,
          fill: 'var(--svg-bg, #0f1420)', stroke: a.color, 'stroke-width': '1.2'
        }));
        overlayGroup.appendChild(svgEl('rect', {
          x: px, y: ay - 9.5, width: pillW, height: 19, rx: 9.5,
          fill: a.color, opacity: '0.16'
        }));
        overlayGroup.appendChild(svgEl('text', {
          x: px + pillW / 2, y: ay + 3.6,
          fill: a.color, 'font-size': '10.5', 'font-weight': '700', 'text-anchor': 'middle'
        }, a.label));
      });
    } else if (overlay === 'face') {
      const spaces = [
        { step: 3, letter: 'F', zh: '一间 Fa', color: '#34d399', x: 404 },
        { step: 5, letter: 'A', zh: '二间 La', color: '#818cf8', x: 404 },
        { step: 7, letter: 'C', zh: '三间 Do', color: '#fb7185', x: 404 },
        { step: 9, letter: 'E', zh: '四间 Mi', color: '#facc15', x: 404 }
      ];
      spaces.forEach((s) => {
        const sy = trebleY(s.step);
        overlayGroup.appendChild(svgEl('rect', {
          x: leftX + 68, y: sy - stepH + 1, width: rightX - leftX - 68, height: gap - 2,
          fill: s.color, opacity: '0.11'
        }));
        overlayGroup.appendChild(svgEl('circle', {
          cx: s.x, cy: sy, r: 8.5, fill: s.color
        }));
        overlayGroup.appendChild(svgEl('text', {
          x: s.x, y: sy + 3.5, fill: '#0b0e14', 'font-size': '10.5', 'font-weight': '800', 'text-anchor': 'middle'
        }, s.letter));
        overlayGroup.appendChild(svgEl('text', {
          x: s.x + 14, y: sy + 3.5, fill: s.color, 'font-size': '10.5', 'font-weight': '700'
        }, s.zh));
      });
    } else if (overlay === 'lines') {
      const lines = [
        { step: 2, letter: 'E', zh: '一线 Mi', color: '#facc15', x: 396 },
        { step: 4, letter: 'G', zh: '二线 Sol', color: '#38bdf8', x: 396 },
        { step: 6, letter: 'B', zh: '三线 Si', color: '#c084fc', x: 396 },
        { step: 8, letter: 'D', zh: '四线 Re', color: '#fb923c', x: 396 },
        { step: 10, letter: 'F', zh: '五线 Fa', color: '#34d399', x: 396 }
      ];
      lines.forEach((l) => {
        const ly = trebleY(l.step);
        overlayGroup.appendChild(svgEl('line', {
          x1: leftX + 68, y1: ly, x2: rightX, y2: ly,
          stroke: l.color, 'stroke-width': '2', opacity: '0.42'
        }));
        overlayGroup.appendChild(svgEl('circle', {
          cx: l.x, cy: ly, r: 7.5, fill: l.color
        }));
        overlayGroup.appendChild(svgEl('text', {
          x: l.x, y: ly + 3.2, fill: '#0b0e14', 'font-size': '9.8', 'font-weight': '800', 'text-anchor': 'middle'
        }, l.letter));
        overlayGroup.appendChild(svgEl('text', {
          x: l.x + 13, y: ly + 3.2, fill: l.color, 'font-size': '10', 'font-weight': '700'
        }, l.zh));
      });
    }
    svg.appendChild(overlayGroup);

    // 可点击的「点谱找键」热区（每一条线与每一个间都能点！）
    const noteX = 188;
    const hitGroup = svgEl('g', { class: 'staff-hit-zones' });
    const clickableSteps = grandStaff
      ? [
          { step: -7, midi: 48, clef: 'bass' }, { step: -6, midi: 50, clef: 'bass' },
          { step: -5, midi: 52, clef: 'bass' }, { step: -4, midi: 53, clef: 'bass' },
          { step: -3, midi: 55, clef: 'bass' }, { step: -2, midi: 57, clef: 'bass' },
          { step: -1, midi: 59, clef: 'bass' },
          { step: 0, midi: 60, clef: 'treble' }, { step: 1, midi: 62, clef: 'treble' },
          { step: 2, midi: 64, clef: 'treble' }, { step: 3, midi: 65, clef: 'treble' },
          { step: 4, midi: 67, clef: 'treble' }, { step: 5, midi: 69, clef: 'treble' },
          { step: 6, midi: 71, clef: 'treble' }, { step: 7, midi: 72, clef: 'treble' },
          { step: 8, midi: 74, clef: 'treble' }, { step: 9, midi: 76, clef: 'treble' },
          { step: 10, midi: 77, clef: 'treble' }, { step: 11, midi: 79, clef: 'treble' },
          { step: 12, midi: 81, clef: 'treble' }, { step: 13, midi: 83, clef: 'treble' },
          { step: 14, midi: 84, clef: 'treble' }
        ]
      : [
          { step: 0, midi: 60, clef: 'treble' }, { step: 1, midi: 62, clef: 'treble' },
          { step: 2, midi: 64, clef: 'treble' }, { step: 3, midi: 65, clef: 'treble' },
          { step: 4, midi: 67, clef: 'treble' }, { step: 5, midi: 69, clef: 'treble' },
          { step: 6, midi: 71, clef: 'treble' }, { step: 7, midi: 72, clef: 'treble' },
          { step: 8, midi: 74, clef: 'treble' }, { step: 9, midi: 76, clef: 'treble' },
          { step: 10, midi: 77, clef: 'treble' }, { step: 11, midi: 79, clef: 'treble' },
          { step: 12, midi: 81, clef: 'treble' }, { step: 13, midi: 83, clef: 'treble' },
          { step: 14, midi: 84, clef: 'treble' }
        ];

    clickableSteps.forEach((item) => {
      const yFn = item.clef === 'bass' ? bassY : trebleY;
      const y = yFn(item.step);
      const zone = svgEl('rect', {
        x: leftX + 66,
        y: y - stepH / 2,
        width: rightX - leftX - 66,
        height: stepH,
        fill: 'transparent',
        class: 'staff-hit-row',
        'data-midi': item.midi
      });
      const info = global.MusicData.getNoteInfo(item.midi, false);
      const title = svgEl('title', null, `点击试听：${info.name} (${info.solfege} / 简谱 ${info.jianpu.display}) · ${info.posLabel}`);
      zone.appendChild(title);
      zone.addEventListener('click', () => {
        if (onPickMidi) onPickMidi(item.midi);
      });
      hitGroup.appendChild(zone);
    });
    svg.appendChild(hitGroup);

    // 悬停预览引导
    const hintText = svgEl('text', {
      x: leftX + 74,
      y: 18,
      fill: 'var(--muted)',
      'font-size': '11'
    }, '👆 直接点击五线谱的任意一条线或空格，下方对应琴键会立刻亮起！');
    svg.appendChild(hintText);

    // 当前高亮激活音符
    const activeY = activeYFn(noteInfo.step);
    const noteColor = rainbow ? noteInfo.color : 'var(--gold, #f5b858)';

    // 柔和脉冲光晕
    svg.appendChild(svgEl('circle', {
      cx: noteX, cy: activeY, r: 19,
      fill: noteColor, opacity: '0.18',
      class: 'staff-active-halo'
    }));
    svg.appendChild(svgEl('circle', {
      cx: noteX, cy: activeY, r: 13,
      fill: 'none', stroke: noteColor, 'stroke-width': '1.5', opacity: '0.55'
    }));

    drawNoteGlyph(svg, {
      x: noteX,
      y: activeY,
      step: noteInfo.step,
      beats: 1,
      accidental: noteInfo.accidental,
      color: noteColor,
      clef: activeClef,
      yForStep: activeYFn,
      showStem: true,
      scale: 1.12
    });

    // 右侧直接标注音名 + 简谱，所见即所得
    svg.appendChild(svgEl('text', {
      x: noteX + 24,
      y: activeY + 5,
      fill: noteColor,
      'font-size': '14',
      'font-weight': '800'
    }, `${noteInfo.name} · ${noteInfo.solfege} (${noteInfo.jianpu.display})`));

    // 左下方显示当前同步简谱小角标
    const jpY = height - 16;
    svg.appendChild(svgEl('text', {
      x: leftX + 12,
      y: jpY,
      fill: 'var(--muted)',
      'font-size': '11.5',
      'font-weight': '600'
    }, `同步简谱：`));
    svg.appendChild(svgEl('text', {
      x: leftX + 74,
      y: jpY,
      fill: noteColor,
      'font-size': '15',
      'font-weight': '800',
      'font-family': 'var(--mono)'
    }, `${noteInfo.jianpu.display} (${noteInfo.solfege})`));

    container.innerHTML = '';
    container.appendChild(svg);
  }

  /**
   * 渲染多音符序列乐谱（支持双显 / 纯五线谱 / 纯简谱、状态着色、小节线、实时光标滚动）
   */
  function renderSequenceScore(container, score, opts) {
    if (!container || !score || !score.notes) return;
    const options = opts || {};
    const notationMode = options.notationMode || 'both'; // 'both' | 'staff' | 'jianpu'
    const activeIndex = options.activeIndex != null ? options.activeIndex : -1;
    const statuses = options.statuses || [];
    const showNoteNames = !!options.showNoteNames;
    const rainbow = options.rainbow !== false;
    const compact = !!options.compact;
    const onNoteClick = options.onNoteClick;

    const notes = score.notes;
    const gap = compact ? 11 : 13;
    const stepH = gap / 2;
    const spacing = compact ? 44 : 58;
    const startX = notationMode === 'jianpu' ? 48 : (compact ? 82 : 104);
    const paddingRight = 40;

    // 计算小节线位置（默认 4/4 每 4 拍，3/4 每 3 拍）
    const beatsPerBar = score.timeSig === '3/4' ? 3 : 4;
    const positions = [];
    const barLineXs = [];
    let curX = startX;
    let barBeats = 0;

    notes.forEach((n, idx) => {
      positions.push(curX);
      barBeats += n.beats || 1;
      const nextStep = (n.beats >= 2 ? spacing * 1.18 : n.beats <= 0.5 ? spacing * 0.86 : spacing);
      if (barBeats >= beatsPerBar - 0.001 && idx < notes.length - 1) {
        barLineXs.push(curX + nextStep * 0.52);
        curX += nextStep + (compact ? 12 : 18);
        barBeats = 0;
      } else {
        curX += nextStep;
      }
    });

    const totalWidth = Math.max(compact ? 420 : 540, curX + paddingRight);
    const showStaff = notationMode !== 'jianpu';
    const showJianpu = notationMode !== 'staff';

    const e4Y = compact ? 92 : 106;
    const staffTop = e4Y - 4 * gap;
    const staffBottom = e4Y;
    const jianpuY = showStaff ? e4Y + (compact ? 44 : 52) : 56;
    const totalHeight = showStaff
      ? (showJianpu ? jianpuY + (showNoteNames ? 36 : 24) : e4Y + (showNoteNames ? 46 : 36))
      : (showNoteNames ? 106 : 92);

    const yForStep = (step) => e4Y - (step - 2) * stepH;

    const svg = svgEl('svg', {
      width: totalWidth,
      height: totalHeight,
      viewBox: `0 0 ${totalWidth} ${totalHeight}`,
      class: 'sequence-score-svg'
    });

    // 绘制五线谱背景线条与谱号、拍号
    if (showStaff) {
      const leftX = 18;
      const rightX = totalWidth - 18;
      for (let i = 0; i < 5; i++) {
        const y = e4Y - i * gap;
        svg.appendChild(svgEl('line', {
          x1: leftX, y1: y, x2: rightX, y2: y,
          stroke: 'var(--staff-line, rgba(255,255,255,0.28))',
          'stroke-width': '1.25'
        }));
      }

      drawTrebleClef(svg, leftX + 24, e4Y, gap);

      // 拍号（4/4 或 3/4）
      const [num, den] = (score.timeSig || '4/4').split('/');
      const tsX = leftX + (compact ? 54 : 62);
      svg.appendChild(svgEl('text', {
        x: tsX, y: staffTop + gap * 1.68,
        fill: 'var(--text-2)', 'font-size': compact ? '14' : '17',
        'font-weight': '800', 'text-anchor': 'middle', 'font-family': 'Georgia, serif'
      }, num));
      svg.appendChild(svgEl('text', {
        x: tsX, y: staffTop + gap * 3.65,
        fill: 'var(--text-2)', 'font-size': compact ? '14' : '17',
        'font-weight': '800', 'text-anchor': 'middle', 'font-family': 'Georgia, serif'
      }, den));

      // 小节线
      barLineXs.forEach((bx) => {
        svg.appendChild(svgEl('line', {
          x1: bx, y1: staffTop, x2: bx, y2: staffBottom,
          stroke: 'var(--staff-line-strong, rgba(255,255,255,0.4))',
          'stroke-width': '1.3'
        }));
      });

      // 终止双竖线
      svg.appendChild(svgEl('line', {
        x1: rightX - 6, y1: staffTop, x2: rightX - 6, y2: staffBottom,
        stroke: 'var(--staff-line-strong, rgba(255,255,255,0.5))',
        'stroke-width': '1.4'
      }));
      svg.appendChild(svgEl('line', {
        x1: rightX, y1: staffTop, x2: rightX, y2: staffBottom,
        stroke: 'var(--staff-line-strong, rgba(255,255,255,0.65))',
        'stroke-width': '3.2'
      }));
    } else {
      // 纯简谱模式：画小节竖线
      barLineXs.forEach((bx) => {
        svg.appendChild(svgEl('line', {
          x1: bx, y1: jianpuY - 22, x2: bx, y2: jianpuY + 12,
          stroke: 'var(--staff-line-strong, rgba(255,255,255,0.3))',
          'stroke-width': '1.4'
        }));
      });
    }

    // 逐个渲染音符列
    notes.forEach((n, idx) => {
      const info = global.MusicData.getNoteInfo(n.midi, !!n.preferFlat);
      const x = positions[idx];
      const status = statuses[idx] || 'pending';
      const isActive = idx === activeIndex;

      let noteColor = rainbow ? info.color : 'var(--text)';
      if (status === 'correct') noteColor = '#34d399';
      else if (status === 'wrong') noteColor = '#fb7185';
      else if (isActive) noteColor = rainbow ? info.color : '#f5b858';
      else if (activeIndex >= 0 && idx > activeIndex) {
        noteColor = rainbow ? info.color : 'var(--text)';
      }

      const colG = svgEl('g', {
        class: `score-note-col ${isActive ? 'is-active' : ''} is-${status}`,
        'data-index': idx
      });

      // 激活列背景高光 + 顶部小三角指示器
      if (isActive) {
        colG.appendChild(svgEl('rect', {
          x: x - 21,
          y: 8,
          width: 42,
          height: totalHeight - 14,
          rx: 12,
          fill: noteColor,
          opacity: '0.13',
          stroke: noteColor,
          'stroke-width': '1.4',
          'stroke-opacity': '0.55',
          class: 'score-cursor-box'
        }));
        colG.appendChild(svgEl('polygon', {
          points: `${x - 6},12 ${x + 6},12 ${x},20`,
          fill: noteColor,
          class: 'score-cursor-arrow'
        }));
      }

      // 五线谱音符
      if (showStaff) {
        const y = yForStep(info.step);
        drawNoteGlyph(colG, {
          x,
          y,
          step: info.step,
          beats: n.beats || 1,
          accidental: info.accidental,
          color: noteColor,
          clef: 'treble',
          yForStep,
          showStem: true,
          scale: compact ? 0.86 : 0.96
        });
      }

      // 简谱数字 + 高低音点 + 增减时线
      if (showJianpu) {
        const jp = info.jianpu;
        const fontSize = showStaff ? (compact ? 15 : 17) : 24;
        const jpTxt = svgEl('text', {
          x,
          y: jianpuY,
          fill: noteColor,
          'font-size': fontSize,
          'font-weight': '800',
          'text-anchor': 'middle',
          'font-family': 'var(--mono)'
        }, jp.text);
        colG.appendChild(jpTxt);

        // 高音点
        for (let d = 0; d < jp.dotsAbove; d++) {
          colG.appendChild(svgEl('circle', {
            cx: x,
            cy: jianpuY - fontSize - 2 - d * 5,
            r: 2.1,
            fill: noteColor
          }));
        }
        // 低音点
        for (let d = 0; d < jp.dotsBelow; d++) {
          colG.appendChild(svgEl('circle', {
            cx: x,
            cy: jianpuY + 6 + d * 5,
            r: 2.1,
            fill: noteColor
          }));
        }
        // 八分音符下划线
        if ((n.beats || 1) <= 0.5) {
          colG.appendChild(svgEl('line', {
            x1: x - 7, y1: jianpuY + 5, x2: x + 7, y2: jianpuY + 5,
            stroke: noteColor, 'stroke-width': '1.8'
          }));
        }
        // 二分 / 全音符延时横线 "-"
        if ((n.beats || 1) >= 2) {
          colG.appendChild(svgEl('text', {
            x: x + 15,
            y: jianpuY - 1,
            fill: noteColor,
            'font-size': fontSize - 2,
            'font-weight': '700',
            opacity: '0.75'
          }, n.beats >= 4 ? '---' : '-'));
        }
        // 附点
        if (n.beats === 1.5) {
          colG.appendChild(svgEl('circle', {
            cx: x + 11, cy: jianpuY - 4, r: 2, fill: noteColor
          }));
        }
      }

      // 可选：音名提示（如 C4）
      if (showNoteNames) {
        const nameY = showJianpu ? jianpuY + 20 : e4Y + 34;
        colG.appendChild(svgEl('text', {
          x,
          y: nameY,
          fill: isActive ? noteColor : 'var(--muted)',
          'font-size': '10.5',
          'font-weight': '700',
          'text-anchor': 'middle',
          'font-family': 'var(--mono)'
        }, info.name));
      }

      // 已弹对的小绿勾
      if (status === 'correct') {
        colG.appendChild(svgEl('text', {
          x,
          y: 22,
          fill: '#34d399',
          'font-size': '12',
          'font-weight': '800',
          'text-anchor': 'middle'
        }, '✓'));
      }

      if (onNoteClick) {
        colG.style.cursor = 'pointer';
        colG.addEventListener('click', () => onNoteClick(idx, n));
      }

      svg.appendChild(colG);
    });

    container.innerHTML = '';
    container.appendChild(svg);

    // 若容器支持横向滚动，平滑将当前激活音符居中
    if (activeIndex >= 0 && positions[activeIndex] != null && container.scrollWidth > container.clientWidth) {
      const targetScroll = Math.max(0, positions[activeIndex] - container.clientWidth * 0.42);
      container.scrollTo({ left: targetScroll, behavior: 'smooth' });
    }
  }

  global.Notation = {
    drawTrebleClef,
    drawBassClef,
    drawNoteGlyph,
    renderExplorerStaff,
    renderSequenceScore
  };
})(window);
