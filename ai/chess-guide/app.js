/* ==========================================================================
   零基础玩棋全书 · 交互控制器、音效引擎、闯关进度与四大棋盘实验室联动
   ========================================================================== */

(() => {
  'use strict';

  const GAME_ORDER = ['gomoku', 'xiangqi', 'chess', 'weiqi'];
  const STORAGE_SOLVED = 'chess-guide-solved-v1';
  const STORAGE_SOUND = 'chess-guide-sound-v1';
  const STORAGE_THEME = 'latpaw-theme';

  const B = window.ChessBoards;
  const DATA = window.CHESS_DATA;

  let activeGame = 'gomoku';
  let soundEnabled = true;
  let solvedSet = new Set();
  let autoPlayTimer = null;
  let audioCtx = null;

  /* ------------------------------------------------------------------------
     1. Sound Engine (Procedural Web Audio Wooden Clack & Chimes)
     ------------------------------------------------------------------------ */
  function getAudioCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playClack() {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Short resonant wooden tap
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {}
  }

  function playSuccess() {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.16, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.3);
      });
    } catch {}
  }

  function playBlocked() {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(125, now + 0.12);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    } catch {}
  }

  /* ------------------------------------------------------------------------
     2. Storage & Global UI Helpers
     ------------------------------------------------------------------------ */
  function loadPrefs() {
    try {
      const savedSolved = JSON.parse(localStorage.getItem(STORAGE_SOLVED) || '[]');
      if (Array.isArray(savedSolved)) solvedSet = new Set(savedSolved);
      const savedSound = localStorage.getItem(STORAGE_SOUND);
      if (savedSound === 'off') soundEnabled = false;
    } catch {}
  }

  function saveSolved() {
    try {
      localStorage.setItem(STORAGE_SOLVED, JSON.stringify([...solvedSet]));
    } catch {}
  }

  function updateSoundUI() {
    const icon = document.getElementById('soundIcon');
    const label = document.getElementById('soundLabel');
    if (icon) icon.textContent = soundEnabled ? '🔊' : '🔇';
    if (label) label.textContent = soundEnabled ? '音效' : '静音';
  }

  function updateProgressUI() {
    let total = 0;
    let totalSolved = 0;
    for (const gid of GAME_ORDER) {
      const puzzles = DATA[gid].puzzles || [];
      const done = puzzles.filter((p) => solvedSet.has(p.id)).length;
      total += puzzles.length;
      totalSolved += done;
      const badge = document.querySelector(`[data-tab-progress="${gid}"]`);
      if (badge) {
        badge.textContent = `${done}/${puzzles.length}`;
        badge.classList.toggle('all-done', done === puzzles.length && puzzles.length > 0);
      }
    }
    const gText = document.getElementById('globalProgressText');
    if (gText) gText.textContent = `${totalSolved}/${total}`;
  }

  function updateThemeIcon() {
    const isLight = document.documentElement.dataset.theme === 'light';
    const svg = document.getElementById('themeIcon');
    if (!svg) return;
    svg.innerHTML = isLight
      ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
  }

  function clearAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /* ------------------------------------------------------------------------
     3. Render Active Game Tab Shell
     ------------------------------------------------------------------------ */
  function renderGameStage(gameId) {
    clearAutoPlay();
    activeGame = gameId;
    document.body.dataset.game = gameId;
    const g = DATA[gameId];

    // Sync active styles on tabs & hero picker
    document.querySelectorAll('[data-game-tab]').forEach((btn) => {
      const on = btn.dataset.gameTab === gameId;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('[data-pick-game]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pickGame === gameId);
    });

    const stage = document.getElementById('gameStage');
    stage.innerHTML = `
      <div class="wrap">
        <!-- Game Banner -->
        <section class="game-banner">
          <div>
            <div class="banner-kicker">${esc(g.kicker)}</div>
            <h2>${esc(g.headline)}</h2>
            <p class="metaphor-lead">${g.metaphorLead}</p>
          </div>
          <div class="quick-facts">
            ${g.quickFacts.map((f) => `
              <div class="fact-box">
                <span>${esc(f.label)}</span>
                <strong>${esc(f.value)}</strong>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- 01 规则与比喻 -->
        <section class="stage-section" id="sec-basics">
          <div class="section-head">
            <span class="section-num">01</span>
            <div>
              <h2>${esc(g.name)}基础知识：用故事和比喻一分钟入门</h2>
              <p class="section-sub">先建立画面感，再记细节。下面 4 张卡片覆盖了棋盘、棋子、胜负和核心概念。</p>
            </div>
          </div>
          <div class="grid-2">
            ${g.basics.map((b) => `
              <article class="card">
                <h3><span>${b.icon}</span>${esc(b.title)}</h3>
                <p>${b.body}</p>
                <div class="metaphor-box">${b.metaphor}</div>
              </article>
            `).join('')}
          </div>
          <div class="rhyme-banner">
            <div>
              <div class="rhyme-label">🎵 ${esc(g.rhyme.title)}</div>
              <div class="rhyme-lines">${esc(g.rhyme.text)}</div>
            </div>
            <a class="btn btn-secondary btn-sm" href="#sec-lab">去互动棋盘验证 →</a>
          </div>
        </section>

        <!-- 02 常漏规则补齐 -->
        <section class="stage-section" id="sec-blindspots">
          <div class="section-head">
            <span class="section-num">02</span>
            <div>
              <h2>“以为自己会，其实常漏掉”的 ${g.blindspots.length} 条关键规则</h2>
              <p class="section-sub">大多数人下棋靠模糊印象，结果经常和对手吵起来或莫名其妙吃大亏。一次把规则盲区全补齐！</p>
            </div>
          </div>
          <div class="grid-2">
            ${g.blindspots.map((bs) => `
              <article class="blindspot-card">
                <div class="blindspot-top">
                  <h3>${esc(bs.title)}</h3>
                  <span class="bs-tag ${bs.tagStyle || ''}">${esc(bs.tag)}</span>
                </div>
                <div class="bs-myth">${esc(bs.myth)}</div>
                <div class="bs-truth">${bs.truth}</div>
                <div class="bs-why">💡 <strong>为什么要这样规定？</strong>${esc(bs.why)}</div>
              </article>
            `).join('')}
          </div>
        </section>

        <!-- 03 互动体验棋盘 -->
        <section class="stage-section" id="sec-lab">
          <div class="section-head">
            <span class="section-num">03</span>
            <div>
              <h2>${esc(g.lab.title)}</h2>
              <p class="section-sub">${esc(g.lab.hint)}</p>
            </div>
          </div>
          <div class="interactive-panel" id="labPanel"></div>
        </section>

        <!-- 04 系统玩法（三阶段 + 互动分步棋谱） -->
        <section class="stage-section" id="sec-playbook">
          <div class="section-head">
            <span class="section-num">04</span>
            <div>
              <h2>告别“随便乱下”！${esc(g.name)}三阶段系统玩法与经典名局</h2>
              <p class="section-sub">把一盘棋拆成开局、中盘、残局/收官三段，再跟着下方 <strong>${g.playbooks.length} 套经典棋局与常用方法</strong> 一步步看懂高手怎么下！</p>
            </div>
          </div>
          <div class="phases-grid">
            ${g.phases.map((ph) => `
              <article class="phase-card">
                <div class="phase-step">${esc(ph.step)}</div>
                <h3>${esc(ph.title)}</h3>
                <div class="phase-goal">${ph.goal}</div>
                <ul class="phase-list">
                  ${ph.points.map((pt) => `<li>${pt}</li>`).join('')}
                </ul>
              </article>
            `).join('')}
          </div>
          <div class="interactive-panel" id="playbookPanel"></div>
        </section>

        <!-- 05 常用专有词与行话图鉴 -->
        <section class="stage-section" id="sec-glossary">
          <div class="section-head">
            <span class="section-num">05</span>
            <div>
              <h2>${esc(g.name)}常用专有词与棋形图鉴（听懂行话不懵圈！）</h2>
              <p class="section-sub">看棋赛、听老师讲棋总听到一堆神秘单字和术语？每个词都配了<strong>迷你棋形图 + 大白话比喻</strong>，一秒看懂！</p>
            </div>
          </div>
          <div id="glossaryHost"></div>
        </section>

        <!-- 06 实用技巧与戒乱下 -->
        <section class="stage-section" id="sec-tips">
          <div class="section-head">
            <span class="section-num">06</span>
            <div>
              <h2>马上见效的实用技巧：落子前三问 &amp; 戒掉 4 个随手坏习惯</h2>
              <p class="section-sub">下棋变强最快的办法不是死背套路，而是每走一步前停 3 秒按清单检查一遍！</p>
            </div>
          </div>
          <div class="three-q-banner">
            <div class="three-q-head">
              <h3>🧠 ${esc(g.name)}「落子前三问」思维清单</h3>
              <span class="panel-hint">孩子和新手每一步照着问 3 秒，立刻少送一半棋！</span>
            </div>
            <div class="three-q-grid">
              ${g.threeQuestions.map((tq, idx) => `
                <div class="q-box">
                  <div class="q-num">QUESTION 0${idx + 1}</div>
                  <strong>${esc(tq.q)}</strong>
                  <p>${tq.detail}</p>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="grid-2">
            ${g.habits.map((h) => `
              <article class="habit-card">
                <h3>${esc(h.title)}</h3>
                <div class="habit-bad">${h.bad}</div>
                <div class="habit-good">${h.good}</div>
              </article>
            `).join('')}
          </div>
        </section>

        <!-- 07 趣味棋盘实战闯关 -->
        <section class="stage-section" id="sec-puzzles">
          <div class="section-head">
            <span class="section-num">07</span>
            <div>
              <h2>${esc(g.name)}趣味棋盘闯关（共 ${g.puzzles.length} 关）</h2>
              <p class="section-sub">光看不练假把式！直接在棋盘上点出你的妙手，看看你刚才学的规则和技巧掌握了多少！</p>
            </div>
          </div>
          <div class="interactive-panel" id="puzzlePanel"></div>
        </section>
      </div>
    `;

    // Mount the 4 interactive modules for this tab
    mountLab(gameId, document.getElementById('labPanel'));
    mountPlaybook(gameId, document.getElementById('playbookPanel'));
    mountGlossary(gameId, document.getElementById('glossaryHost'));
    mountPuzzles(gameId, document.getElementById('puzzlePanel'));
  }

  /* ------------------------------------------------------------------------
     3.5 GLOSSARY MODULE (Filterable Visual Term Cards with Mini-Board SVGs)
     ------------------------------------------------------------------------ */
  function mountGlossary(gameId, host) {
    if (!host) return;
    const items = DATA[gameId].glossary || [];
    const cats = ['全部', ...new Set(items.map((x) => x.cat))];
    let activeCat = '全部';

    function render() {
      const filtered = activeCat === '全部' ? items : items.filter((x) => x.cat === activeCat);
      host.innerHTML = `
        <div class="glossary-toolbar">
          <div class="chip-row" id="glossaryFilterChips">
            ${cats.map((c) => {
              const cnt = c === '全部' ? items.length : items.filter((x) => x.cat === c).length;
              return `<button type="button" class="chip-btn ${c === activeCat ? 'active' : ''}" data-gl-cat="${esc(c)}">${esc(c)} (${cnt})</button>`;
            }).join('')}
          </div>
          <span class="panel-hint">带亮圈或箭头的是这一招的关键落子</span>
        </div>
        <div class="glossary-grid">
          ${filtered.map((item, idx) => `
            <article class="glossary-card">
              <div class="glossary-mini" id="glMini-${idx}"></div>
              <div class="glossary-body">
                <div class="glossary-head">
                  <h3>${esc(item.term)}</h3>
                  <span class="gl-cat">${esc(item.cat)}</span>
                </div>
                <div class="glossary-sub">${esc(item.sub)}</div>
                <p class="glossary-plain">${item.plain}</p>
                <div class="glossary-meta">💡 ${esc(item.metaphor)}</div>
              </div>
            </article>
          `).join('')}
        </div>
      `;

      host.querySelectorAll('[data-gl-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.glCat;
          playClack();
          render();
        });
      });

      filtered.forEach((item, idx) => {
        const slot = host.querySelector(`#glMini-${idx}`);
        if (slot && item.diagram) {
          B.renderMiniDiagram(slot, { ...item.diagram, alt: item.term });
        }
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     4. INTERACTIVE LAB MODULE (Tailored per Game!)
     ------------------------------------------------------------------------ */
  function mountLab(gameId, panel) {
    const g = DATA[gameId];
    const presets = g.lab.presets;
    let presetIdx = 0;

    // Shared layout shell
    panel.innerHTML = `
      <div class="panel-header">
        <div class="panel-title">
          <span class="panel-badge">INTERACTIVE LAB</span>
          <span>${esc(g.lab.title)}</span>
        </div>
        <span class="panel-hint">可直接在棋盘上点击操作</span>
      </div>
      <div class="lab-layout">
        <div class="board-wrap">
          <div class="board-frame" id="labBoardFrame"></div>
          <div class="board-toolbar" id="labToolbar"></div>
        </div>
        <div class="controls-col">
          <div>
            <div class="chip-group-label">选择演示主题 / 模式</div>
            <div class="chip-row" id="labPresetChips"></div>
          </div>
          <div class="info-readout" id="labReadout"></div>
          <div class="feedback-box" id="labFeedback"></div>
        </div>
      </div>
    `;

    const boardFrame = panel.querySelector('#labBoardFrame');
    const toolbar = panel.querySelector('#labToolbar');
    const presetChips = panel.querySelector('#labPresetChips');
    const readout = panel.querySelector('#labReadout');
    const feedback = panel.querySelector('#labFeedback');

    let initPreset = () => {};

    function renderChips() {
      presetChips.innerHTML = presets.map((p, i) => `
        <button type="button" class="chip-btn ${i === presetIdx ? 'active' : ''}" data-preset-idx="${i}">
          ${esc(p.label)}
        </button>
      `).join('');
      presetChips.querySelectorAll('[data-preset-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          presetIdx = Number(btn.dataset.presetIdx);
          initPreset();
        });
      });
    }

    function setReadout(preset) {
      readout.innerHTML = `
        <h4>${esc(preset.title)}</h4>
        <p>${preset.desc}</p>
        <ul class="mini-bullets">
          ${(preset.bullets || []).map((li) => `<li>${li}</li>`).join('')}
        </ul>
      `;
    }

    function setFeedback(html, cls = '') {
      feedback.className = `feedback-box ${cls}`;
      feedback.innerHTML = html;
    }

    /* ----- GOMOKU LAB ----- */
    if (gameId === 'gomoku') {
      let grid, size, nextColor, history, mode; // mode: 'alt' | 'B' | 'W'
      mode = 'alt';

      initPreset = () => {
        renderChips();
        const p = presets[presetIdx];
        setReadout(p);
        size = p.size || 11;
        grid = B.parseStoneGrid(size, p.stones || []);
        nextColor = p.nextColor || 1;
        history = [];
        renderBoard(p.marks || []);
        updateAnalysisFeedback('💡 点击棋盘上任意空交叉点试下，系统会实时播报活三、冲四、双杀与胜负！');
      }

      function updateAnalysisFeedback(defaultMsg) {
        const res = B.analyzeGomoku(grid, size);
        const curName = nextColor === 1 ? '⚫ 黑棋' : '⚪ 白棋';
        if (res.winner) {
          const wName = res.winner === 1 ? '⚫ 黑棋' : '⚪ 白棋';
          const isOver = res.overlines.some((o) => o.color === res.winner);
          setFeedback(
            isOver && res.winner === 1
              ? `⚠️ <strong>${wName} 连成 6 颗以上（长连）！</strong>休闲自由规则算黑胜；但在<strong>专业禁手规则</strong>下，黑棋长连是禁手犯规哦！`
              : `🎉 <strong>五连珠！${wName} 获胜！</strong>你可以点“悔一步”或“重来”继续研究！`,
            'is-success'
          );
          return;
        }
        const b = res.threats[1];
        const w = res.threats[2];
        const notes = [];
        if (b.openFour) notes.push('⚫黑棋出现 <strong>活四（必胜！）</strong>');
        else if (b.rushFour && b.openThree) notes.push('⚫黑棋打出 <strong>冲四活三（无解双杀！）</strong>');
        else if (b.openThree >= 2) notes.push('⚫黑棋出现 <strong>双活三</strong>（自由规则必胜 / 专业规则为黑棋三三禁手）');
        else {
          if (b.rushFour) notes.push(`⚫黑棋有 ${b.rushFour} 个<strong>冲四</strong>（白棋必挡！）`);
          if (b.openThree) notes.push(`⚫黑棋有 ${b.openThree} 个<strong>活三</strong>`);
        }
        if (w.openFour) notes.push('⚪白棋出现 <strong>活四（必胜！）</strong>');
        else if (w.rushFour && w.openThree) notes.push('⚪白棋打出 <strong>冲四活三（必胜！）</strong>');
        else if (w.openThree >= 2) notes.push('⚪白棋出现 <strong>双活三（白棋无禁手，必胜！）</strong>');
        else {
          if (w.rushFour) notes.push(`⚪白棋有 ${w.rushFour} 个<strong>冲四</strong>（黑棋必挡！）`);
          if (w.openThree) notes.push(`⚪白棋有 ${w.openThree} 个<strong>活三</strong>`);
        }
        if (notes.length) {
          setFeedback(`🔍 <strong>实时棋形识别：</strong>${notes.join('；')}。当前轮到 ${curName}。`, 'is-warn');
        } else {
          setFeedback(defaultMsg || `当前轮到 <strong>${curName}</strong> 落子。试试看能不能搭出活三或冲四！`);
        }
      }

      function renderBoard(presetMarks = []) {
        const res = B.analyzeGomoku(grid, size);
        const last = history.length ? history[history.length - 1] : null;
        B.renderGomoku(boardFrame, {
          size,
          grid,
          lastMove: last ? [last.r, last.c] : null,
          winLine: res.winLine,
          marks: history.length === 0 ? presetMarks : []
        }, {
          onIntersectionClick: (r, c) => {
            if (grid[r][c] !== 0) {
              playBlocked();
              return;
            }
            const resBefore = B.analyzeGomoku(grid, size);
            if (resBefore.winner) {
              setFeedback('本盘已经五连分出胜负啦！点击【悔一步】或【重置】继续体验。', 'is-success');
              return;
            }
            const col = mode === 'alt' ? nextColor : (mode === 'B' ? 1 : 2);
            grid[r][c] = col;
            history.push({ r, c, col });
            if (mode === 'alt') nextColor = col === 1 ? 2 : 1;
            const resAfter = B.analyzeGomoku(grid, size);
            if (resAfter.winner) playSuccess();
            else playClack();
            renderBoard([]);
            updateAnalysisFeedback();
          }
        });

        toolbar.innerHTML = `
          <span class="board-status-pill">当前执子：${nextColor === 1 ? '⚫ 黑棋' : '⚪ 白棋'}</span>
          <div class="chip-row">
            <button type="button" class="btn btn-secondary btn-sm" id="gmUndo">↩ 悔一步</button>
            <button type="button" class="btn btn-secondary btn-sm" id="gmReset">🔄 重置</button>
          </div>
        `;
        toolbar.querySelector('#gmUndo').addEventListener('click', () => {
          if (!history.length) return;
          const lastMove = history.pop();
          grid[lastMove.r][lastMove.c] = 0;
          nextColor = lastMove.col;
          playClack();
          renderBoard(history.length === 0 ? (presets[presetIdx].marks || []) : []);
          updateAnalysisFeedback();
        });
        toolbar.querySelector('#gmReset').addEventListener('click', () => {
          playClack();
          initPreset();
        });
      }

      initPreset();
      return;
    }

    /* ----- XIANGQI LAB ----- */
    if (gameId === 'xiangqi') {
      let pieces, selected;

      initPreset = () => {
        renderChips();
        const p = presets[presetIdx];
        setReadout(p);
        pieces = B.clonePieces(p.pieces);
        selected = p.selected || null;
        renderBoard();
        setFeedback('💡 点击任意红棋/黑棋查看所有<strong>绿色合法落点</strong>与<strong>红色叉号禁走原因</strong>；直接点击绿色点就能体验走子！');
      }

      function renderBoard() {
        const moveInfo = selected && pieces[selected]
          ? B.getXiangqiMoves(pieces, selected, { enforceCheck: true })
          : { legal: [], blocked: [] };

        B.renderXiangqi(boardFrame, {
          pieces,
          selected,
          legal: moveInfo.legal,
          blocked: moveInfo.blocked
        }, {
          onBlockedClick: (b) => {
            playBlocked();
            setFeedback(`⛔ <strong>为什么不能走这里？</strong>${esc(b.reason)}`, 'is-error');
          },
          onPointClick: (x, y) => {
            const k = B.xqKey(x, y);
            const targetLegal = moveInfo.legal.find((m) => m.x === x && m.y === y);
            if (selected && targetLegal) {
              const moved = pieces[selected];
              const captured = pieces[k];
              delete pieces[selected];
              pieces[k] = moved;
              selected = k;
              playClack();
              renderBoard();
              const name = B.XQ_LABELS[moved.color][moved.type];
              if (captured) {
                const capName = B.XQ_LABELS[captured.color][captured.type];
                setFeedback(`💥 <strong>${moved.color === 'r' ? '红' : '黑'}${name}</strong> 吃掉了 <strong>${captured.color === 'r' ? '红' : '黑'}${capName}</strong>！继续点击其他棋子或点“重置”恢复示范局面。`, 'is-success');
              } else {
                setFeedback(`🪵 移动了 <strong>${moved.color === 'r' ? '红' : '黑'}${name}</strong>！现在可以看到它在新位置上的合法走法与限制。`);
              }
              return;
            }
            if (pieces[k]) {
              selected = k;
              playClack();
              renderBoard();
              const p = pieces[k];
              const nm = B.XQ_LABELS[p.color][p.type];
              const info = B.getXiangqiMoves(pieces, k, { enforceCheck: true });
              setFeedback(`🎯 已选中 <strong>${p.color === 'r' ? '红' : '黑'}${nm}</strong>：共有 <strong>${info.legal.length}</strong> 个合法落点${info.blocked.length ? `，以及 <strong>${info.blocked.length}</strong> 个受限红叉（点击红叉可看详细规则！）` : ''}。`);
            }
          }
        });

        toolbar.innerHTML = `
          <div class="legend-row">
            <span class="legend-item"><i class="legend-dot" style="background:#10b981"></i>可走</span>
            <span class="legend-item"><i class="legend-dot" style="background:#ef4444"></i>可吃 / 规则拦截×</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="xqReset">🔄 重置局面</button>
        `;
        toolbar.querySelector('#xqReset').addEventListener('click', () => {
          playClack();
          initPreset();
        });
      }

      initPreset();
      return;
    }

    /* ----- CHESS LAB ----- */
    if (gameId === 'chess') {
      let pieces, selected, meta;

      initPreset = () => {
        renderChips();
        const p = presets[presetIdx];
        setReadout(p);
        pieces = B.clonePieces(p.pieces);
        meta = { ...(p.meta || {}) };
        selected = p.selected || null;
        renderBoard();
        if (p.id === 'ch-stalemate') {
          setFeedback('⚠️ 看黑王 a8：四周全是红色叉号（无法移动），但黑王此刻<strong>并未被将军</strong>——这就是国际象棋的<strong>逼和（平局）</strong>！', 'is-warn');
        } else {
          setFeedback('💡 点击任意棋子查看合法走法，再点击目标格子亲手完成易位、吃过路兵或升变！');
        }
      }

      function renderBoard() {
        const moveInfo = selected && pieces[selected]
          ? B.getChessMoves(pieces, selected, meta)
          : { legal: [], blocked: [] };

        B.renderChess(boardFrame, {
          pieces,
          selected,
          legal: moveInfo.legal,
          blocked: moveInfo.blocked
        }, {
          onBlockedClick: (b) => {
            playBlocked();
            setFeedback(`⛔ <strong>为什么不能走 ${esc(b.sq)}？</strong>${esc(b.reason)}`, 'is-error');
          },
          onSquareClick: (sq) => {
            const targetLegal = moveInfo.legal.find((m) => m.sq === sq);
            if (selected && targetLegal) {
              const moved = { ...pieces[selected] };
              delete pieces[selected];
              let msg = `🪵 移动到了 <strong>${sq}</strong>！`;
              let cls = '';
              if (targetLegal.special === 'castleK' || targetLegal.special === 'castleQ') {
                pieces[targetLegal.rookTo] = pieces[targetLegal.rookFrom];
                delete pieces[targetLegal.rookFrom];
                meta.castling = '';
                msg = `👑 <strong>王车易位成功！</strong>国王一步滑进安全区（${sq}），城堡同时跃过国王来到 ${targetLegal.rookTo} 准备战斗！`;
                cls = 'is-success';
                playSuccess();
              } else if (targetLegal.special === 'enPassant') {
                delete pieces[targetLegal.captureSq];
                meta.enPassant = null;
                msg = `⚡ <strong>吃过路兵成功！</strong>白兵斜跨到 ${sq}，顺手把擦身而过的黑兵（${targetLegal.captureSq}）绊倒吃掉了！`;
                cls = 'is-success';
                playSuccess();
              } else if (targetLegal.special === 'promotion') {
                moved.type = 'Q';
                msg = `🌟 <strong>底线升变成功！</strong>小兵修成正果，瞬间变身成为 9 分全能大皇后（即使场上已经有皇后也可以再变一个）！`;
                cls = 'is-success';
                playSuccess();
              } else {
                playClack();
              }
              pieces[sq] = moved;
              selected = sq;
              renderBoard();
              setFeedback(msg, cls);
              return;
            }
            if (pieces[sq]) {
              selected = sq;
              playClack();
              renderBoard();
              const info = B.getChessMoves(pieces, sq, meta);
              if (info.legal.length === 0 && info.blocked.length > 0) {
                setFeedback(`⚠️ <strong>${sq} 上的棋子一步合法棋都走不了！</strong>点击红色叉号可看拦截原因。`, 'is-warn');
              } else {
                setFeedback(`🎯 已选中 <strong>${sq}</strong>：共有 <strong>${info.legal.length}</strong> 个合法落点（绿点可走，红圈可吃，蓝色文字为特殊神技！）。`);
              }
            }
          }
        });

        toolbar.innerHTML = `
          <div class="legend-row">
            <span class="legend-item"><i class="legend-dot" style="background:#10b981"></i>可走</span>
            <span class="legend-item"><i class="legend-dot" style="background:#3b82f6"></i>易位/升变</span>
            <span class="legend-item"><i class="legend-dot" style="background:#ef4444"></i>可吃/禁走</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="chReset">🔄 重置局面</button>
        `;
        toolbar.querySelector('#chReset').addEventListener('click', () => {
          playClack();
          initPreset();
        });
      }

      initPreset();
      return;
    }

    /* ----- WEIQI (GO) LAB ----- */
    if (gameId === 'weiqi') {
      let size, grid, nextColor, koPoint, history, capturedB, capturedW, inspectPos;

      initPreset = () => {
        renderChips();
        const p = presets[presetIdx];
        setReadout(p);
        size = p.size || 9;
        grid = B.parseStoneGrid(size, p.stones || []);
        nextColor = p.nextColor || 1;
        koPoint = null;
        history = [];
        capturedB = 0; // black captured white stones
        capturedW = 0; // white captured black stones
        inspectPos = p.inspect || null;
        renderBoard(p.marks || []);
        if (inspectPos && grid[inspectPos[0]][inspectPos[1]]) {
          const grp = B.getGoGroup(grid, size, inspectPos[0], inspectPos[1]);
          setFeedback(`🫁 正在查看中央黑子的“气”：这块棋共 <strong>${grp.stones.length}</strong> 颗，拥有 <strong>${grp.liberties.length}</strong> 口气（青色发光圆点）！点击其他棋子可对比气数，点击空点直接落子！`);
        } else {
          setFeedback(`💡 当前轮到 <strong>${nextColor === 1 ? '⚫ 黑棋' : '⚪ 白棋'}</strong>。点击空交叉点落子，点击已有棋子可随时查看它的呼吸孔（气）！`);
        }
      }

      function renderBoard(presetMarks = []) {
        let liberties = [];
        let highlightStones = [];
        if (inspectPos && grid[inspectPos[0]][inspectPos[1]]) {
          const grp = B.getGoGroup(grid, size, inspectPos[0], inspectPos[1]);
          liberties = grp.liberties;
          highlightStones = grp.stones;
        }
        const last = history.length ? history[history.length - 1] : null;
        B.renderWeiqi(boardFrame, {
          size,
          grid,
          lastMove: last && last.r !== null ? [last.r, last.c] : null,
          liberties,
          highlightStones,
          koPoint,
          marks: history.length === 0 ? presetMarks : []
        }, {
          onIntersectionClick: (r, c) => {
            // Clicking an existing stone inspects its group & liberties!
            if (grid[r][c] !== 0) {
              inspectPos = [r, c];
              const grp = B.getGoGroup(grid, size, r, c);
              playClack();
              renderBoard(history.length === 0 ? (presets[presetIdx].marks || []) : []);
              const cName = grp.color === 1 ? '⚫ 黑棋' : '⚪ 白棋';
              const warn = grp.liberties.length === 1 ? ' ⚠️ 只剩最后 1 口气（被打吃了）！' : '';
              setFeedback(`🫁 <strong>查气模式：</strong>这块${cName}共有 <strong>${grp.stones.length}</strong> 颗连在一起，还剩 <strong>${grp.liberties.length}</strong> 口呼吸孔（青色亮点）！${warn}`, grp.liberties.length === 1 ? 'is-warn' : '');
              return;
            }

            const res = B.tryGoMove(grid, size, r, c, nextColor, koPoint);
            if (!res.ok) {
              playBlocked();
              setFeedback(res.message, 'is-error');
              return;
            }

            history.push({
              r, c,
              prevGrid: B.cloneGrid(grid),
              prevKo: koPoint,
              prevColor: nextColor,
              prevCapB: capturedB,
              prevCapW: capturedW
            });

            grid = res.nextGrid;
            koPoint = res.nextKo;
            inspectPos = [r, c];
            const playedName = nextColor === 1 ? '⚫ 黑棋' : '⚪ 白棋';
            if (res.captured.length > 0) {
              if (nextColor === 1) capturedB += res.captured.length;
              else capturedW += res.captured.length;
              playSuccess();
            } else {
              playClack();
            }

            nextColor = nextColor === 1 ? 2 : 1;
            const nextName = nextColor === 1 ? '⚫ 黑棋' : '⚪ 白棋';
            renderBoard([]);

            if (res.captured.length > 0) {
              const koTip = koPoint ? ' ♻️ <strong>注意：此时触发“打劫”，对手不能立刻回提刚才那个红框空点！</strong>' : '';
              setFeedback(`💥 <strong>提子成功！</strong>${playedName} 堵死了对手最后一口气，一口气提掉 <strong>${res.captured.length}</strong> 颗子！${koTip} 下一手轮到 ${nextName}。`, 'is-success');
            } else {
              setFeedback(`🪵 ${playedName} 落子成功（当前这块棋有 <strong>${res.groupAfter.liberties.length}</strong> 口气）。下一手轮到 <strong>${nextName}</strong>。`);
            }
          }
        });

        toolbar.innerHTML = `
          <span class="board-status-pill">${nextColor === 1 ? '⚫ 黑先' : '⚪ 白先'} · 提子 ⚫${capturedB} : ⚪${capturedW}</span>
          <div class="chip-row">
            <button type="button" class="btn btn-secondary btn-sm" id="goPass">⏭ 停一手</button>
            <button type="button" class="btn btn-secondary btn-sm" id="goUndo">↩ 悔一步</button>
            <button type="button" class="btn btn-secondary btn-sm" id="goReset">🔄 重置</button>
          </div>
        `;
        toolbar.querySelector('#goPass').addEventListener('click', () => {
          history.push({
            r: null, c: null,
            prevGrid: B.cloneGrid(grid),
            prevKo: koPoint,
            prevColor: nextColor,
            prevCapB: capturedB,
            prevCapW: capturedW
          });
          const who = nextColor === 1 ? '⚫ 黑棋' : '⚪ 白棋';
          koPoint = null; // passing clears ko!
          nextColor = nextColor === 1 ? 2 : 1;
          playClack();
          renderBoard([]);
          setFeedback(`⏭ <strong>${who} 选择停一手（Pass）！</strong>打劫限制自动解除，轮到 <strong>${nextColor === 1 ? '⚫ 黑棋' : '⚪ 白棋'}</strong> 落子。`);
        });
        toolbar.querySelector('#goUndo').addEventListener('click', () => {
          if (!history.length) return;
          const prev = history.pop();
          grid = prev.prevGrid;
          koPoint = prev.prevKo;
          nextColor = prev.prevColor;
          capturedB = prev.prevCapB;
          capturedW = prev.prevCapW;
          inspectPos = null;
          playClack();
          renderBoard(history.length === 0 ? (presets[presetIdx].marks || []) : []);
          setFeedback(`↩ 已悔回一步，当前轮到 <strong>${nextColor === 1 ? '⚫ 黑棋' : '⚪ 白棋'}</strong>。`);
        });
        toolbar.querySelector('#goReset').addEventListener('click', () => {
          playClack();
          initPreset();
        });
      }

      initPreset();
    }
  }

  /* ------------------------------------------------------------------------
     5. STEP-BY-STEP PLAYBOOK THEATER
     ------------------------------------------------------------------------ */
  function mountPlaybook(gameId, panel) {
    const playbooks = DATA[gameId].playbooks || [];
    let pbIdx = 0;
    let stepIdx = 0;

    panel.innerHTML = `
      <div class="panel-header">
        <div class="panel-title">
          <span class="panel-badge">STEP PLAYBOOK</span>
          <span>互动分步棋谱剧场</span>
        </div>
        <span class="panel-hint">跟着箭头和讲解一步步看懂高手思路</span>
      </div>
      <div class="lab-layout">
        <div class="board-wrap">
          <div class="board-frame" id="pbBoardFrame"></div>
          <div class="board-toolbar">
            <div class="step-controls">
              <button type="button" class="btn btn-secondary btn-sm" id="pbPrev">◀ 上一步</button>
              <button type="button" class="btn btn-primary btn-sm" id="pbNext">下一步 ▶</button>
              <button type="button" class="btn btn-secondary btn-sm" id="pbAuto">▶ 自动播</button>
              <button type="button" class="btn btn-secondary btn-sm" id="pbReset">↺</button>
            </div>
            <span class="step-counter" id="pbCounter">1 / 1</span>
          </div>
        </div>
        <div class="controls-col">
          <div>
            <div class="chip-group-label">选择教学棋谱</div>
            <div class="chip-row" id="pbChips"></div>
          </div>
          <div class="info-readout" id="pbHeaderInfo"></div>
          <div class="feedback-box is-warn" id="pbStepNote"></div>
          <div class="step-timeline" id="pbTimeline"></div>
        </div>
      </div>
    `;

    const boardFrame = panel.querySelector('#pbBoardFrame');
    const pbChips = panel.querySelector('#pbChips');
    const pbHeaderInfo = panel.querySelector('#pbHeaderInfo');
    const pbStepNote = panel.querySelector('#pbStepNote');
    const pbTimeline = panel.querySelector('#pbTimeline');
    const pbCounter = panel.querySelector('#pbCounter');
    const btnPrev = panel.querySelector('#pbPrev');
    const btnNext = panel.querySelector('#pbNext');
    const btnAuto = panel.querySelector('#pbAuto');
    const btnReset = panel.querySelector('#pbReset');

    function stopAuto() {
      clearAutoPlay();
      btnAuto.textContent = '▶ 自动播';
    }

    function render() {
      const pb = playbooks[pbIdx];
      const steps = pb.steps;
      const cur = steps[stepIdx];

      pbChips.innerHTML = playbooks.map((p, i) => `
        <button type="button" class="chip-btn ${i === pbIdx ? 'active' : ''}" data-pb-idx="${i}">
          ${esc(p.label)}
        </button>
      `).join('');
      pbChips.querySelectorAll('[data-pb-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          stopAuto();
          pbIdx = Number(b.dataset.pbIdx);
          stepIdx = 0;
          playClack();
          render();
        });
      });

      pbHeaderInfo.innerHTML = `
        <h4>${esc(pb.title)}</h4>
        <p>${esc(pb.summary)}</p>
      `;
      pbStepNote.innerHTML = `<strong>${esc(cur.label)}：</strong>${cur.note}`;
      pbCounter.textContent = `${stepIdx + 1} / ${steps.length}`;
      btnPrev.disabled = stepIdx === 0;
      btnNext.disabled = stepIdx === steps.length - 1;

      pbTimeline.innerHTML = steps.map((s, i) => `
        <button type="button" class="step-item ${i === stepIdx ? 'active' : ''}" data-step-idx="${i}">
          <span class="step-idx">${i + 1}</span>
          <span class="step-item-body">
            <strong>${esc(s.label)}</strong>
          </span>
        </button>
      `).join('');
      pbTimeline.querySelectorAll('[data-step-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          stopAuto();
          stepIdx = Number(b.dataset.stepIdx);
          playClack();
          render();
        });
      });

      // Render board for current game
      if (gameId === 'gomoku') {
        const moveNumbers = {};
        if (pb.id === 'gomoku-open') {
          (cur.stones || []).forEach((st, idx) => { moveNumbers[`${st.r},${st.c}`] = idx + 1; });
        }
        B.renderGomoku(boardFrame, {
          size: pb.size || 11,
          stones: cur.stones || [],
          lastMove: cur.lastMove,
          arrows: cur.arrows,
          marks: cur.marks,
          moveNumbers
        });
      } else if (gameId === 'xiangqi') {
        B.renderXiangqi(boardFrame, {
          pieces: cur.pieces || {},
          arrows: cur.arrows,
          marks: cur.marks
        });
      } else if (gameId === 'chess') {
        B.renderChess(boardFrame, {
          pieces: cur.pieces || {},
          lastMove: cur.lastMove,
          arrows: cur.arrows,
          marks: cur.marks
        });
      } else if (gameId === 'weiqi') {
        B.renderWeiqi(boardFrame, {
          size: pb.size || 9,
          stones: cur.stones || [],
          lastMove: cur.lastMove,
          arrows: cur.arrows,
          marks: cur.marks,
          moveNumbers: cur.moveNumbers
        });
      }
    }

    btnPrev.addEventListener('click', () => {
      stopAuto();
      if (stepIdx > 0) { stepIdx--; playClack(); render(); }
    });
    btnNext.addEventListener('click', () => {
      stopAuto();
      const max = playbooks[pbIdx].steps.length - 1;
      if (stepIdx < max) { stepIdx++; playClack(); render(); }
    });
    btnReset.addEventListener('click', () => {
      stopAuto();
      stepIdx = 0;
      playClack();
      render();
    });
    btnAuto.addEventListener('click', () => {
      if (autoPlayTimer) {
        stopAuto();
        return;
      }
      const max = playbooks[pbIdx].steps.length - 1;
      if (stepIdx >= max) stepIdx = 0;
      btnAuto.textContent = '⏸ 暂停';
      render();
      autoPlayTimer = setInterval(() => {
        const curMax = playbooks[pbIdx].steps.length - 1;
        if (stepIdx < curMax) {
          stepIdx++;
          playClack();
          render();
        } else {
          stopAuto();
        }
      }, 1750);
    });

    render();
  }

  /* ------------------------------------------------------------------------
     6. INTERACTIVE PUZZLES MODULE (4 Puzzles per Game = 16 Total)
     ------------------------------------------------------------------------ */
  function mountPuzzles(gameId, panel) {
    const puzzles = DATA[gameId].puzzles || [];
    let pIdx = 0;
    let showHint = false;
    let stateSolvedNow = false;
    let selected = null;
    let boardState = null;

    panel.innerHTML = `
      <div class="panel-header">
        <div class="panel-title">
          <span class="panel-badge">CHALLENGE</span>
          <span>动手实战闯关 · 边玩边记住</span>
        </div>
        <span class="panel-hint" id="pzHeaderProgress"></span>
      </div>
      <div class="lab-layout">
        <div class="board-wrap">
          <div class="board-frame" id="pzBoardFrame"></div>
          <div class="board-toolbar" id="pzToolbar"></div>
        </div>
        <div class="controls-col">
          <div>
            <div class="chip-group-label">选择关卡（难度递增）</div>
            <div class="chip-row" id="pzChips"></div>
          </div>
          <div class="info-readout" id="pzPromptBox"></div>
          <div class="puzzle-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="pzHintBtn">💡 看提示</button>
            <button type="button" class="btn btn-secondary btn-sm" id="pzAnswerBtn">👀 看答案</button>
            <button type="button" class="btn btn-secondary btn-sm" id="pzRetryBtn">🔄 重试</button>
            <button type="button" class="btn btn-primary btn-sm" id="pzNextBtn" style="display:none">下一关 →</button>
          </div>
          <div class="feedback-box" id="pzFeedback"></div>
        </div>
      </div>
    `;

    const boardFrame = panel.querySelector('#pzBoardFrame');
    const pzToolbar = panel.querySelector('#pzToolbar');
    const pzHeaderProgress = panel.querySelector('#pzHeaderProgress');
    const pzChips = panel.querySelector('#pzChips');
    const pzPromptBox = panel.querySelector('#pzPromptBox');
    const pzFeedback = panel.querySelector('#pzFeedback');
    const btnHint = panel.querySelector('#pzHintBtn');
    const btnAnswer = panel.querySelector('#pzAnswerBtn');
    const btnRetry = panel.querySelector('#pzRetryBtn');
    const btnNext = panel.querySelector('#pzNextBtn');

    function setPzFeedback(html, cls = '') {
      pzFeedback.className = `feedback-box ${cls}`;
      pzFeedback.innerHTML = html;
    }

    function loadPuzzle(idx) {
      pIdx = idx;
      showHint = false;
      stateSolvedNow = false;
      selected = null;
      const pz = puzzles[pIdx];

      if (gameId === 'gomoku' || gameId === 'weiqi') {
        boardState = {
          size: pz.size,
          grid: B.parseStoneGrid(pz.size, pz.stones),
          lastMove: null,
          winLine: [],
          inspectPos: null
        };
      } else {
        boardState = {
          pieces: B.clonePieces(pz.pieces),
          lastMove: null
        };
      }

      btnNext.style.display = 'none';
      renderPuzzleUI();
      setPzFeedback(
        gameId === 'gomoku' || gameId === 'weiqi'
          ? '👇 直接点击棋盘上的空交叉点落子解答！'
          : '👇 先点击你要移动的棋子，再点击目标落点完成解答！'
      );
    }

    function markSolved() {
      const pz = puzzles[pIdx];
      stateSolvedNow = true;
      solvedSet.add(pz.id);
      saveSolved();
      updateProgressUI();
      playSuccess();
      setPzFeedback(pz.successText, 'is-success');
      if (pIdx < puzzles.length - 1) {
        btnNext.style.display = 'inline-flex';
      }
      renderPuzzleChips();
    }

    function renderPuzzleChips() {
      const done = puzzles.filter((p) => solvedSet.has(p.id)).length;
      pzHeaderProgress.textContent = `当前棋种已通关 ${done} / ${puzzles.length}`;
      pzChips.innerHTML = puzzles.map((p, i) => `
        <button type="button" class="chip-btn ${i === pIdx ? 'active' : ''} ${solvedSet.has(p.id) ? 'solved' : ''}" data-pz-idx="${i}">
          第 ${i + 1} 关 ${p.stars}
        </button>
      `).join('');
      pzChips.querySelectorAll('[data-pz-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          playClack();
          loadPuzzle(Number(b.dataset.pzIdx));
        });
      });
    }

    function renderPuzzleUI() {
      const pz = puzzles[pIdx];
      renderPuzzleChips();
      pzPromptBox.innerHTML = `
        <h4>${esc(pz.title)} <span class="puzzle-stars">${pz.stars}</span></h4>
        <p>${pz.prompt}</p>
      `;
      pzToolbar.innerHTML = `<span class="board-status-pill">${esc(pz.turnLabel)}</span>`;
      renderPuzzleBoard();
    }

    function renderPuzzleBoard() {
      const pz = puzzles[pIdx];

      if (gameId === 'gomoku') {
        const marks = showHint && pz.hintMark && !stateSolvedNow ? [pz.hintMark] : [];
        B.renderGomoku(boardFrame, {
          size: boardState.size,
          grid: boardState.grid,
          lastMove: boardState.lastMove,
          winLine: boardState.winLine,
          marks
        }, {
          onIntersectionClick: (r, c) => {
            if (stateSolvedNow || boardState.grid[r][c] !== 0) return;
            const isRight = pz.solutions.some(([sr, sc]) => sr === r && sc === c);
            if (isRight) {
              boardState.grid[r][c] = pz.playerColor;
              boardState.lastMove = [r, c];
              const res = B.analyzeGomoku(boardState.grid, boardState.size);
              boardState.winLine = res.winLine;
              renderPuzzleBoard();
              markSolved();
            } else {
              playBlocked();
              setPzFeedback(`🤔 ${pz.wrongText}`, 'is-error');
            }
          }
        });
      } else if (gameId === 'weiqi') {
        const marks = showHint && pz.hintMark && !stateSolvedNow ? [pz.hintMark] : [];
        let liberties = [];
        let highlightStones = [];
        if (boardState.inspectPos && boardState.grid[boardState.inspectPos[0]][boardState.inspectPos[1]]) {
          const grp = B.getGoGroup(boardState.grid, boardState.size, boardState.inspectPos[0], boardState.inspectPos[1]);
          liberties = grp.liberties;
          highlightStones = grp.stones;
        }
        B.renderWeiqi(boardFrame, {
          size: boardState.size,
          grid: boardState.grid,
          lastMove: boardState.lastMove,
          liberties,
          highlightStones,
          marks
        }, {
          onIntersectionClick: (r, c) => {
            if (stateSolvedNow) return;
            if (boardState.grid[r][c] !== 0) {
              boardState.inspectPos = [r, c];
              const grp = B.getGoGroup(boardState.grid, boardState.size, r, c);
              playClack();
              renderPuzzleBoard();
              setPzFeedback(`🫁 这块${grp.color === 1 ? '黑' : '白'}棋共有 ${grp.stones.length} 颗，当前还剩 <strong>${grp.liberties.length}</strong> 口气！`);
              return;
            }
            const isRight = pz.solutions.some(([sr, sc]) => sr === r && sc === c);
            if (isRight) {
              const res = B.tryGoMove(boardState.grid, boardState.size, r, c, pz.playerColor, null);
              if (res.ok) {
                boardState.grid = res.nextGrid;
                boardState.lastMove = [r, c];
                boardState.inspectPos = null;
              }
              renderPuzzleBoard();
              markSolved();
            } else {
              playBlocked();
              const check = B.tryGoMove(boardState.grid, boardState.size, r, c, pz.playerColor, null);
              if (!check.ok) {
                setPzFeedback(check.message, 'is-error');
              } else {
                setPzFeedback(`🤔 ${pz.wrongText}`, 'is-error');
              }
            }
          }
        });
      } else if (gameId === 'xiangqi') {
        const moveInfo = selected && boardState.pieces[selected]
          ? B.getXiangqiMoves(boardState.pieces, selected, { enforceCheck: true })
          : { legal: [], blocked: [] };
        const arrows = [];
        const marks = [];
        if (showHint && !stateSolvedNow && pz.hintFrom && pz.hintTo) {
          const [fx, fy] = pz.hintFrom.split(',').map(Number);
          const [tx, ty] = pz.hintTo.split(',').map(Number);
          marks.push({ x: fx, y: fy, color: '#f59e0b', pulse: true });
          arrows.push({ from: [fx, fy], to: [tx, ty], color: '#10b981' });
        }
        B.renderXiangqi(boardFrame, {
          pieces: boardState.pieces,
          selected,
          legal: stateSolvedNow ? [] : moveInfo.legal,
          blocked: stateSolvedNow ? [] : moveInfo.blocked,
          arrows,
          marks
        }, {
          onBlockedClick: (b) => {
            playBlocked();
            setPzFeedback(`⛔ ${esc(b.reason)}`, 'is-error');
          },
          onPointClick: (x, y) => {
            if (stateSolvedNow) return;
            const k = B.xqKey(x, y);
            const targetLegal = moveInfo.legal.find((m) => m.x === x && m.y === y);
            if (selected && targetLegal) {
              const isRight = pz.solutions.some((s) => s.from === selected && s.to === k);
              if (isRight) {
                boardState.pieces[k] = boardState.pieces[selected];
                delete boardState.pieces[selected];
                selected = null;
                renderPuzzleBoard();
                markSolved();
              } else {
                playBlocked();
                selected = null;
                renderPuzzleBoard();
                setPzFeedback(`🤔 ${pz.wrongText}`, 'is-error');
              }
              return;
            }
            if (boardState.pieces[k] && boardState.pieces[k].color === 'r') {
              selected = k;
              playClack();
              renderPuzzleBoard();
            }
          }
        });
      } else if (gameId === 'chess') {
        const moveInfo = selected && boardState.pieces[selected]
          ? B.getChessMoves(boardState.pieces, selected, pz.meta || {})
          : { legal: [], blocked: [] };
        const arrows = [];
        const marks = [];
        if (showHint && !stateSolvedNow && pz.hintFrom && pz.hintTo) {
          marks.push({ sq: pz.hintFrom, color: '#f59e0b', pulse: true });
          arrows.push({ from: pz.hintFrom, to: pz.hintTo, color: '#10b981' });
        }
        B.renderChess(boardFrame, {
          pieces: boardState.pieces,
          selected,
          lastMove: boardState.lastMove,
          legal: stateSolvedNow ? [] : moveInfo.legal,
          blocked: stateSolvedNow ? [] : moveInfo.blocked,
          arrows,
          marks
        }, {
          onBlockedClick: (b) => {
            playBlocked();
            setPzFeedback(`⛔ ${esc(b.reason)}`, 'is-error');
          },
          onSquareClick: (sq) => {
            if (stateSolvedNow) return;
            const targetLegal = moveInfo.legal.find((m) => m.sq === sq);
            if (selected && targetLegal) {
              const isRight = pz.solutions.some((s) => s.from === selected && s.to === sq);
              if (isRight) {
                const moved = { ...boardState.pieces[selected] };
                if (targetLegal.special === 'promotion') moved.type = 'Q';
                delete boardState.pieces[selected];
                boardState.pieces[sq] = moved;
                boardState.lastMove = [selected, sq];
                selected = null;
                renderPuzzleBoard();
                markSolved();
              } else {
                playBlocked();
                selected = null;
                renderPuzzleBoard();
                setPzFeedback(`🤔 ${pz.wrongText}`, 'is-error');
              }
              return;
            }
            if (boardState.pieces[sq] && boardState.pieces[sq].color === 'w') {
              selected = sq;
              playClack();
              renderPuzzleBoard();
            }
          }
        });
      }
    }

    btnHint.addEventListener('click', () => {
      if (stateSolvedNow) return;
      showHint = true;
      playClack();
      renderPuzzleBoard();
      setPzFeedback(`💡 <strong>小提示：</strong>${esc(puzzles[pIdx].hint)}`, 'is-warn');
    });

    btnAnswer.addEventListener('click', () => {
      const pz = puzzles[pIdx];
      if (stateSolvedNow) return;
      if (gameId === 'gomoku') {
        const [r, c] = pz.solutions[0];
        boardState.grid[r][c] = pz.playerColor;
        boardState.lastMove = [r, c];
        boardState.winLine = B.analyzeGomoku(boardState.grid, boardState.size).winLine;
      } else if (gameId === 'weiqi') {
        const [r, c] = pz.solutions[0];
        const res = B.tryGoMove(boardState.grid, boardState.size, r, c, pz.playerColor, null);
        if (res.ok) {
          boardState.grid = res.nextGrid;
          boardState.lastMove = [r, c];
        }
      } else if (gameId === 'xiangqi') {
        const { from, to } = pz.solutions[0];
        boardState.pieces[to] = boardState.pieces[from];
        delete boardState.pieces[from];
        selected = null;
      } else if (gameId === 'chess') {
        const { from, to } = pz.solutions[0];
        const moved = { ...boardState.pieces[from] };
        if (moved.type === 'P' && (to.endsWith('8') || to.endsWith('1'))) moved.type = 'Q';
        delete boardState.pieces[from];
        boardState.pieces[to] = moved;
        boardState.lastMove = [from, to];
        selected = null;
      }
      stateSolvedNow = true;
      playClack();
      renderPuzzleBoard();
      setPzFeedback(`👀 <strong>标准答案演示：</strong>${pz.successText}（点击【重试】可以自己再走一遍赢取通关勾选！）`, 'is-warn');
    });

    btnRetry.addEventListener('click', () => {
      playClack();
      loadPuzzle(pIdx);
    });

    btnNext.addEventListener('click', () => {
      if (pIdx < puzzles.length - 1) {
        playClack();
        loadPuzzle(pIdx + 1);
      }
    });

    loadPuzzle(0);
  }

  /* ------------------------------------------------------------------------
     7. Bootstrapping & Global Event Listeners
     ------------------------------------------------------------------------ */
  function selectGame(gameId, scrollToTabs = false) {
    if (!DATA[gameId]) return;
    if (location.hash !== `#${gameId}`) {
      history.replaceState(null, '', `#${gameId}`);
    }
    renderGameStage(gameId);
    if (scrollToTabs) {
      const anchor = document.getElementById('gameTabsAnchor');
      if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function init() {
    loadPrefs();
    updateSoundUI();
    updateThemeIcon();
    updateProgressUI();

    // Determine initial game tab from URL hash
    const hash = location.hash.replace('#', '').trim().toLowerCase();
    const initial = GAME_ORDER.includes(hash) ? hash : 'gomoku';
    renderGameStage(initial);

    // Main Game Tab buttons
    document.querySelectorAll('[data-game-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playClack();
        selectGame(btn.dataset.gameTab, false);
      });
    });

    // Hero Quick Picker cards
    document.querySelectorAll('[data-pick-game]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playClack();
        selectGame(btn.dataset.pickGame, true);
      });
    });

    // Sound Toggle
    document.getElementById('soundToggle')?.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      try { localStorage.setItem(STORAGE_SOUND, soundEnabled ? 'on' : 'off'); } catch {}
      updateSoundUI();
      if (soundEnabled) playClack();
    });

    // Theme Toggle
    document.getElementById('themeToggle')?.addEventListener('click', () => {
      const root = document.documentElement;
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      if (next === 'light') root.dataset.theme = 'light';
      else delete root.dataset.theme;
      try { localStorage.setItem(STORAGE_THEME, next); } catch {}
      updateThemeIcon();
    });

    // Reset Progress
    document.getElementById('resetProgressBtn')?.addEventListener('click', () => {
      solvedSet.clear();
      saveSolved();
      updateProgressUI();
      renderGameStage(activeGame);
    });

    // Reading Progress Bar
    const bar = document.getElementById('readProgress');
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      if (bar) bar.style.width = `${pct}%`;
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
