(function (root) {
  'use strict';

  const Variants = root.SudokuVariants || (typeof require === 'function' ? require('./variants.js') : null);

  const DIFFICULTIES = [
    { name: '入门', hint: '提示充足，轻松上手', maxTechTarget: 1 },
    { name: '简单', hint: '基础排除，循序渐进', maxTechTarget: 2 },
    { name: '进阶', hint: '需要观察与组合推理', maxTechTarget: 3 },
    { name: '挑战', hint: '最少提示，深度逻辑推演', maxTechTarget: 5 },
  ];

  const MODES = [
    { id: 'standard', name: '标准数字', description: '在空格中填入数字，使每行、每列、每宫不重复。' },
    { id: 'notes', name: '候选草稿', description: '空格带有淡灰草稿定位格，方便用铅笔记录候选数。' },
    { id: 'symbols', name: '趣味符号', description: '四/六宫使用几何图形启蒙，九宫使用 A–I 字母数独。' },
  ];

  function random(seed) {
    let a = seed >>> 0;
    return () => {
      a += 0x6D2B79F5;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function bitCount(x) {
    let c = 0;
    while (x) {
      x &= x - 1;
      c++;
    }
    return c;
  }

  function lowestBitIndex(mask) {
    return 31 - Math.clz32(mask & -mask);
  }

  function generateSolution(variant, rng) {
    const N = variant.size;
    const total = N * N;
    const fullMask = (1 << N) - 1;
    const { cellUnits, units } = variant;

    for (let attempt = 0; attempt < 40; attempt++) {
      const board = new Uint8Array(total);
      const unitUsed = new Int32Array(units.length);
      let steps = 0;
      const stepLimit = N === 9 ? 5000 : 1000;

      function fill(filledCount) {
        if (filledCount === total) return true;
        if (++steps > stepLimit) return false;

        // Pick empty cell with minimum remaining values (MRV)
        let bestCell = -1;
        let bestMask = 0;
        let bestCount = N + 1;
        for (let i = 0; i < total; i++) {
          if (board[i] !== 0) continue;
          let used = 0;
          const cu = cellUnits[i];
          for (let k = 0; k < cu.length; k++) used |= unitUsed[cu[k]];
          const avail = fullMask & ~used;
          if (avail === 0) return false;
          const cnt = bitCount(avail);
          if (cnt < bestCount) {
            bestCount = cnt;
            bestCell = i;
            bestMask = avail;
            if (cnt === 1) break;
          }
        }

        // Collect candidate values and shuffle
        const vals = [];
        let m = bestMask;
        while (m) {
          const bit = m & -m;
          vals.push(lowestBitIndex(bit) + 1);
          m ^= bit;
        }
        if (vals.length > 1) shuffle(vals, rng);

        const cu = cellUnits[bestCell];
        for (let vi = 0; vi < vals.length; vi++) {
          const v = vals[vi];
          const bit = 1 << (v - 1);
          board[bestCell] = v;
          for (let k = 0; k < cu.length; k++) unitUsed[cu[k]] |= bit;
          if (fill(filledCount + 1)) return true;
          board[bestCell] = 0;
          for (let k = 0; k < cu.length; k++) unitUsed[cu[k]] &= ~bit;
        }
        return false;
      }

      if (fill(0)) return board;
    }
    throw new Error(`无法生成 ${variant.name} 终盘`);
  }

  function countSolutions(variant, board, limit = 2) {
    const N = variant.size;
    const total = N * N;
    const fullMask = (1 << N) - 1;
    const { cellUnits, units } = variant;
    const work = new Uint8Array(board);
    const unitUsed = new Int32Array(units.length);

    let emptyCount = 0;
    for (let i = 0; i < total; i++) {
      const v = work[i];
      if (v === 0) {
        emptyCount++;
      } else {
        const bit = 1 << (v - 1);
        const cu = cellUnits[i];
        for (let k = 0; k < cu.length; k++) {
          if (unitUsed[cu[k]] & bit) return 0; // Invalid board
          unitUsed[cu[k]] |= bit;
        }
      }
    }

    let solutions = 0;

    function search(rem) {
      if (rem === 0) {
        solutions++;
        return;
      }
      let bestCell = -1;
      let bestMask = 0;
      let bestCount = N + 1;
      for (let i = 0; i < total; i++) {
        if (work[i] !== 0) continue;
        let used = 0;
        const cu = cellUnits[i];
        for (let k = 0; k < cu.length; k++) used |= unitUsed[cu[k]];
        const avail = fullMask & ~used;
        if (avail === 0) return;
        const cnt = bitCount(avail);
        if (cnt < bestCount) {
          bestCount = cnt;
          bestCell = i;
          bestMask = avail;
          if (cnt === 1) break;
        }
      }

      const cu = cellUnits[bestCell];
      let m = bestMask;
      while (m) {
        const bit = m & -m;
        const v = lowestBitIndex(bit) + 1;
        m ^= bit;
        work[bestCell] = v;
        for (let k = 0; k < cu.length; k++) unitUsed[cu[k]] |= bit;
        search(rem - 1);
        work[bestCell] = 0;
        for (let k = 0; k < cu.length; k++) unitUsed[cu[k]] &= ~bit;
        if (solutions >= limit) return;
      }
    }

    search(emptyCount);
    return solutions;
  }

  // Human-style logical solver to grade true solving difficulty
  function gradePuzzle(variant, puzzle, maxAllowedTech = 4) {
    const N = variant.size;
    const total = N * N;
    const fullMask = (1 << N) - 1;
    const { units, peers, cellUnits } = variant;

    const board = new Uint8Array(puzzle);
    const cands = new Int32Array(total);
    let emptyCount = 0;

    for (let i = 0; i < total; i++) {
      if (board[i] === 0) {
        cands[i] = fullMask;
        emptyCount++;
      } else {
        cands[i] = 0;
      }
    }
    for (let i = 0; i < total; i++) {
      if (board[i] !== 0) {
        const bit = 1 << (board[i] - 1);
        const p = peers[i];
        for (let k = 0; k < p.length; k++) cands[p[k]] &= ~bit;
      }
    }

    function place(cell, bit) {
      board[cell] = lowestBitIndex(bit) + 1;
      cands[cell] = 0;
      emptyCount--;
      const p = peers[cell];
      for (let k = 0; k < p.length; k++) cands[p[k]] &= ~bit;
    }

    let nakedSingles = 0;
    let hiddenSingles = 0;
    let lockedSteps = 0;
    let pairSteps = 0;
    let maxTech = 1;

    while (emptyCount > 0) {
      let progressed = false;

      // 1. Naked singles
      for (let i = 0; i < total; i++) {
        const m = cands[i];
        if (m && (m & (m - 1)) === 0) {
          place(i, m);
          nakedSingles++;
          progressed = true;
        }
      }
      if (progressed) continue;
      if (maxAllowedTech < 2) break;

      // 2. Hidden singles in any unit
      for (let u = 0; u < units.length && !progressed; u++) {
        const cells = units[u].cells;
        for (let d = 0; d < N; d++) {
          const bit = 1 << d;
          let count = 0;
          let target = -1;
          for (let k = 0; k < cells.length; k++) {
            const c = cells[k];
            if (cands[c] & bit) {
              count++;
              target = c;
              if (count > 1) break;
            }
          }
          if (count === 1) {
            place(target, bit);
            hiddenSingles++;
            if (maxTech < 2) maxTech = 2;
            progressed = true;
            break;
          }
        }
      }
      if (progressed) continue;
      if (maxAllowedTech < 3) break;

      // 3. Locked Candidates (Pointing / Claiming between intersecting units)
      for (let u = 0; u < units.length && !progressed; u++) {
        const cells = units[u].cells;
        for (let d = 0; d < N; d++) {
          const bit = 1 << d;
          const holders = [];
          for (let k = 0; k < cells.length; k++) {
            if (cands[cells[k]] & bit) holders.push(cells[k]);
          }
          if (holders.length < 2 || holders.length > 3) continue;
          // Find another unit containing all holders
          const sharedUnits = cellUnits[holders[0]];
          for (let s = 0; s < sharedUnits.length; s++) {
            const otherU = sharedUnits[s];
            if (otherU === u) continue;
            const otherCells = units[otherU].cells;
            let allIn = true;
            for (let h = 1; h < holders.length; h++) {
              if (!cellUnits[holders[h]].includes(otherU)) {
                allIn = false;
                break;
              }
            }
            if (!allIn) continue;
            let eliminated = false;
            for (let k = 0; k < otherCells.length; k++) {
              const oc = otherCells[k];
              if (!holders.includes(oc) && (cands[oc] & bit)) {
                cands[oc] &= ~bit;
                eliminated = true;
              }
            }
            if (eliminated) {
              lockedSteps++;
              if (maxTech < 3) maxTech = 3;
              progressed = true;
              break;
            }
          }
          if (progressed) break;
        }
      }
      if (progressed) continue;
      if (maxAllowedTech < 4) break;

      // 4. Naked Pairs
      for (let u = 0; u < units.length && !progressed; u++) {
        const cells = units[u].cells;
        const pairs = [];
        for (let k = 0; k < cells.length; k++) {
          const c = cells[k];
          if (cands[c] && bitCount(cands[c]) === 2) pairs.push(c);
        }
        for (let a = 0; a < pairs.length && !progressed; a++) {
          for (let b = a + 1; b < pairs.length; b++) {
            const mask = cands[pairs[a]];
            if (mask !== cands[pairs[b]]) continue;
            let eliminated = false;
            for (let k = 0; k < cells.length; k++) {
              const oc = cells[k];
              if (oc !== pairs[a] && oc !== pairs[b] && (cands[oc] & mask)) {
                cands[oc] &= ~mask;
                eliminated = true;
              }
            }
            if (eliminated) {
              pairSteps++;
              if (maxTech < 4) maxTech = 4;
              progressed = true;
              break;
            }
          }
        }
      }
      if (!progressed) break;
    }

    const solvedByLogic = emptyCount === 0;
    if (!solvedByLogic) maxTech = 5;
    const logicScore = nakedSingles + hiddenSingles * 3 + lockedSteps * 10 + pairSteps * 16 + (solvedByLogic ? 0 : 40 + emptyCount * 2);
    return { solvedByLogic, maxTech, nakedSingles, hiddenSingles, lockedSteps, pairSteps, remaining: emptyCount, logicScore };
  }

  function digPuzzle(variant, solution, difficulty, rng) {
    const N = variant.size;
    const total = N * N;
    const [minClues, maxClues] = variant.clueRanges[difficulty];
    const targetClues = minClues + Math.floor(rng() * (maxClues - minClues + 1));

    const puzzle = new Uint8Array(solution);
    let clues = total;

    // Build 180-degree symmetric cell pairs for balanced, book-grade layout
    const pairIndices = [];
    const seen = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (seen[i]) continue;
      const mirror = total - 1 - i;
      seen[i] = 1;
      seen[mirror] = 1;
      pairIndices.push(i === mirror ? [i] : [i, mirror]);
    }
    shuffle(pairIndices, rng);

    const logicCap = difficulty === 0 ? 1 : difficulty === 1 ? 2 : 0;

    // Pass 1: symmetric removal
    for (let p = 0; p < pairIndices.length && clues > targetClues; p++) {
      const group = pairIndices[p];
      if (clues - group.length < minClues) continue;
      const backup = group.map(idx => puzzle[idx]);
      for (const idx of group) puzzle[idx] = 0;

      let ok = countSolutions(variant, puzzle, 2) === 1;
      if (ok && logicCap > 0) {
        const g = gradePuzzle(variant, puzzle, logicCap);
        if (!g.solvedByLogic) ok = false;
      }

      if (ok) {
        clues -= group.length;
      } else {
        for (let k = 0; k < group.length; k++) puzzle[group[k]] = backup[k];
      }
    }

    // Pass 2: single-cell removal if still above targetClues (for tighter 进阶/挑战 targets)
    if (clues > targetClues) {
      const singles = [];
      for (let i = 0; i < total; i++) if (puzzle[i] !== 0) singles.push(i);
      shuffle(singles, rng);
      for (let s = 0; s < singles.length && clues > targetClues; s++) {
        const idx = singles[s];
        const backup = puzzle[idx];
        puzzle[idx] = 0;
        let ok = countSolutions(variant, puzzle, 2) === 1;
        if (ok && logicCap > 0) {
          const g = gradePuzzle(variant, puzzle, logicCap);
          if (!g.solvedByLogic) ok = false;
        }
        if (ok) {
          clues--;
        } else {
          puzzle[idx] = backup;
        }
      }
    }

    const grade = gradePuzzle(variant, puzzle, 4);
    return { puzzle, clues, grade, targetClues };
  }

  function generate(config) {
    const variant = Variants.byId[config.variant] || Variants.byId['classic-9'];
    const difficulty = Math.min(3, Math.max(0, Number(config.difficulty) || 0));
    const seed = Number.isFinite(config.seed) ? (config.seed >>> 0) : 1;
    const mode = MODES.some(m => m.id === config.mode) ? config.mode : 'standard';

    const trials = variant.id === 'window-9' && difficulty >= 2 ? 2 : variant.size === 9 ? (difficulty >= 2 ? 3 : 2) : 3;
    let best = null;
    let bestScore = Infinity;

    for (let t = 0; t < trials; t++) {
      const rng = random((seed + t * 2654435761) >>> 0);
      const solution = generateSolution(variant, rng);
      const result = digPuzzle(variant, solution, difficulty, rng);

      const [minC, maxC] = variant.clueRanges[difficulty];
      const midC = (minC + maxC) / 2;
      const clueErr = Math.abs(result.clues - midC);
      const techTarget = DIFFICULTIES[difficulty].maxTechTarget;
      let score = clueErr * 2;

      if (difficulty === 0) {
        score += (result.grade.maxTech - 1) * 12 + result.grade.hiddenSingles * 0.6;
      } else if (difficulty === 1) {
        score += Math.abs(result.grade.maxTech - 2) * 8 + (result.grade.hiddenSingles === 0 ? 5 : 0);
      } else if (difficulty === 2) {
        score += Math.abs(result.grade.maxTech - techTarget) * 6 - result.grade.hiddenSingles * 0.2;
      } else {
        // Challenge: reward fewer clues and deeper logic
        score = result.clues * 2.5 - result.grade.maxTech * 6 - result.grade.logicScore * 0.12;
      }

      if (score < bestScore) {
        bestScore = score;
        best = {
          id: config.id || `sudoku-${seed.toString(36)}`,
          variant: variant.id,
          size: variant.size,
          boxRows: variant.boxRows,
          boxCols: variant.boxCols,
          difficulty,
          mode,
          seed,
          puzzle: Array.from(result.puzzle),
          solution: Array.from(solution),
          clues: result.clues,
          grade: result.grade,
        };
      }
    }

    return best;
  }

  function validate(item) {
    const errors = [];
    const variant = Variants.byId[item.variant];
    if (!variant) return { valid: false, errors: ['未知的数独规格'] };
    const N = variant.size;
    const total = N * N;
    if (!Array.isArray(item.puzzle) || item.puzzle.length !== total) errors.push('题目尺寸错误');
    if (!Array.isArray(item.solution) || item.solution.length !== total) errors.push('答案尺寸错误');
    if (errors.length) return { valid: false, errors };

    const fullMask = (1 << N) - 1;
    for (let u = 0; u < variant.units.length; u++) {
      let seen = 0;
      for (const idx of variant.units[u].cells) {
        const v = item.solution[idx];
        if (v < 1 || v > N) {
          errors.push('答案数值越界');
          break;
        }
        seen |= 1 << (v - 1);
      }
      if (seen !== fullMask) {
        errors.push(`区域约束不满足 (${variant.units[u].kind})`);
        break;
      }
    }

    for (let i = 0; i < total; i++) {
      if (item.puzzle[i] !== 0 && item.puzzle[i] !== item.solution[i]) {
        errors.push('题目与答案不一致');
        break;
      }
    }

    if (!errors.length && countSolutions(variant, item.puzzle, 2) !== 1) {
      errors.push('不满足唯一解');
    }

    return { valid: !errors.length, errors: [...new Set(errors)], clues: item.clues };
  }

  // Helper for interactive play: compute conflicting cell indices for current board state
  function findConflicts(variantId, values) {
    const variant = Variants.byId[variantId];
    if (!variant) return new Set();
    const conflicts = new Set();
    for (const unit of variant.units) {
      const seen = new Map();
      for (const idx of unit.cells) {
        const v = values[idx];
        if (!v) continue;
        if (seen.has(v)) {
          conflicts.add(idx);
          conflicts.add(seen.get(v));
        } else {
          seen.set(v, idx);
        }
      }
    }
    return conflicts;
  }

  // Helper for interactive play: get one logical hint cell
  function getHint(item, values) {
    const variant = Variants.byId[item.variant];
    if (!variant) return null;
    const total = variant.size * variant.size;
    // First check if user has any wrong entry
    for (let i = 0; i < total; i++) {
      if (item.puzzle[i] === 0 && values[i] !== 0 && values[i] !== item.solution[i]) {
        return { index: i, value: item.solution[i], kind: 'fix' };
      }
    }
    // Prefer an empty cell with fewest current candidates
    const fullMask = (1 << variant.size) - 1;
    let best = -1;
    let bestCount = variant.size + 1;
    for (let i = 0; i < total; i++) {
      if (values[i] !== 0) continue;
      let used = 0;
      for (const p of variant.peers[i]) {
        if (values[p]) used |= 1 << (values[p] - 1);
      }
      const cnt = bitCount(fullMask & ~used);
      if (cnt < bestCount) {
        bestCount = cnt;
        best = i;
      }
    }
    if (best === -1) return null;
    return { index: best, value: item.solution[best], kind: 'fill' };
  }

  root.SudokuEngine = {
    DIFFICULTIES,
    MODES,
    random,
    generateSolution,
    countSolutions,
    gradePuzzle,
    generate,
    validate,
    findConflicts,
    getHint,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SudokuEngine;
})(typeof window !== 'undefined' ? window : globalThis);
