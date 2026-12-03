(function () {
  'use strict';

  const V = window.SudokuVariants;
  const E = window.SudokuEngine;
  const D = window.SudokuDocument;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const STORAGE = 'little-sudoku-club-v1';

  const iconPaths = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    'arrow-right': '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-left': '<path d="m15 6-6 6 6 6"/>',
    'chevron-right': '<path d="m9 6 6 6-6 6"/>',
    x: '<path d="m6 6 12 12M6 18 18 6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    'check-circle': '<circle cx="12" cy="12" r="8.5"/><path d="m8 12 3 3 5-6"/>',
    sliders: '<path d="M4 6h8m4 0h4M4 12h3m4 0h9M4 18h10m4 0h2"/><path d="M12 3v6M7 9v6m7 0v6"/>',
    sparkles: '<path d="m12 3 2.7 6.3L21 12l-6.3 2.7L12 21l-2.7-6.3L3 12l6.3-2.7L12 3ZM20 2v4m-2-2h4M3 19v3m-1.5-1.5h3"/>',
    shuffle: '<path d="m17 3 4 4-4 4m0 2 4 4-4 4M3 7h3c4 0 8 10 12 10h3M3 17h3c1.7 0 3.4-2.1 5-4.5M13 9c1.7-1.3 3.3-2 5-2h3"/>',
    refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.2 6.3A8 8 0 0 1 20 12M4 12a8 8 0 0 0 13.8 5.7"/>',
    file: '<path d="M14 3H5v18h14V8l-5-5Zm0 0v5h5M8 13h8m-8 4h5"/>',
    heart: '<path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/>',
    printer: '<path d="M6 9V3h12v6M6 17H4V9h16v8h-2M6 14h12v7H6v-7Z"/><path d="M17 11h.01"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    'layout-one': '<rect x="4" y="3" width="16" height="18" rx="1"/>',
    'layout-two': '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 12h16"/>',
    'layout-four': '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 12h16M12 3v18"/>',
    'layout-six': '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 9h16M4 15h16M12 3v18"/>',
    'grid-classic': '<rect x="4" y="4" width="16" height="16"/><path d="M12 4v16M4 12h16"/>',
    'grid-rounded': '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 4v16M4 12h16"/>',
    'grid-shaded': '<rect x="4" y="4" width="16" height="16" rx="1.5"/><rect x="4" y="4" width="8" height="8" fill="currentColor" opacity=".25" stroke="none"/><rect x="12" y="12" width="8" height="8" fill="currentColor" opacity=".25" stroke="none"/><path d="M12 4v16M4 12h16"/>',
    eye: '<path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    lightbulb: '<path d="M8 17c0-3-3-3-3-7a7 7 0 0 1 14 0c0 4-3 4-3 7H8Zm1 3h6M12 3V1M2 5 0 4m22 1 2-1"/>',
    undo: '<path d="M3 10h11a6 6 0 0 1 0 12M3 10l5-5M3 10l5 5"/>',
    play: '<polygon points="7 5 19 12 7 19 7 5"/>',
    eraser: '<path d="m7 21-4.3-4.3a2 2 0 0 1 0-2.8L13.5 3.1a2 2 0 0 1 2.8 0l4.6 4.6a2 2 0 0 1 0 2.8L12.5 19H7Z"/><path d="M22 21H7"/>',
    pencil: '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  };

  function icon(name, className = '') {
    return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.sparkles}</svg>`;
  }

  function hydrateIcons(container = document) {
    container.querySelectorAll('[data-icon]').forEach(el => {
      el.innerHTML = icon(el.dataset.icon);
    });
  }

  function seed() {
    if (window.crypto?.getRandomValues) return crypto.getRandomValues(new Uint32Array(1))[0];
    return Math.floor(Math.random() * 4294967296);
  }

  function newItem(variant = 'classic-9', difficulty = 1, mode = 'standard') {
    return { id: `sudoku-${seed().toString(36)}`, variant, difficulty, mode, seed: seed() };
  }

  const MAX_PAGES = 20;
  const MAX_ITEMS = 120;

  function defaults() {
    return {
      version: 1,
      title: '我的数独练习纸',
      perPage: 4,
      gridStyle: 'classic',
      minimal: false,
      ink: true,
      nameLine: true,
      answerPages: false,
      items: [
        newItem('classic-4', 0, 'standard'),
        newItem('classic-6', 1, 'standard'),
        newItem('classic-9', 1, 'standard'),
        newItem('diagonal-9', 2, 'standard'),
        newItem('classic-4', 1, 'standard'),
        newItem('classic-6', 2, 'standard'),
        newItem('classic-9', 2, 'standard'),
        newItem('window-9', 2, 'standard'),
      ],
    };
  }

  function readState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE));
      if (!saved || saved.version !== 1 || !Array.isArray(saved.items) || !saved.items.length) return defaults();
      const items = saved.items
        .slice(0, MAX_ITEMS)
        .filter(item => item && V.byId[item.variant])
        .map(item => ({
          id: typeof item.id === 'string' && /^sudoku-[a-z0-9]+$/.test(item.id) ? item.id : `sudoku-${seed().toString(36)}`,
          variant: item.variant,
          difficulty: [0, 1, 2, 3].includes(item.difficulty) ? item.difficulty : 1,
          mode: E.MODES.some(m => m.id === item.mode) ? item.mode : 'standard',
          seed: Number.isFinite(item.seed) ? (item.seed >>> 0) : seed(),
        }));
      if (!items.length) return defaults();
      return {
        version: 1,
        title: typeof saved.title === 'string' ? saved.title.slice(0, 24) : '我的数独练习纸',
        perPage: [1, 2, 4, 6].includes(saved.perPage) ? saved.perPage : 4,
        gridStyle: D.normalizeStyle(saved.gridStyle),
        minimal: saved.minimal === true,
        ink: saved.ink !== false,
        nameLine: saved.nameLine !== false,
        answerPages: saved.answerPages === true,
        items,
      };
    } catch (_) {
      return defaults();
    }
  }

  let state = readState();
  let selected = 0;
  let page = 0;
  let showAnswer = false;
  let previewMode = 'single'; // 'single' | 'all'
  let variantTarget = 0;
  let batchDifficulty = 1;
  let exportBusy = false;
  let activeView = 'workshop'; // 'workshop' | 'play'
  let printMode = 'workshop'; // 'workshop' | 'play-single'

  const cache = new Map();

  function save() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
    } catch (_) {
      /* Ignore storage quota / private mode errors */
    }
  }

  function buildPuzzle(item) {
    const key = `${item.variant}:${item.difficulty}:${item.seed}`;
    if (!cache.has(key)) {
      const generated = E.generate(item);
      const check = E.validate(generated);
      if (!check.valid) throw new Error(`数独校验失败：${check.errors.join('、')}`);
      cache.set(key, generated);
    }
    return { ...cache.get(key), ...item };
  }

  function getPuzzles() {
    return state.items.map(buildPuzzle);
  }

  function options() {
    return {
      title: state.title,
      perPage: state.perPage,
      gridStyle: state.gridStyle,
      minimal: state.minimal,
      ink: state.ink,
      nameLine: state.nameLine,
    };
  }

  let toastTimer;
  function toast(message, error = false) {
    const element = $('#toast');
    element.innerHTML = icon(error ? 'lightbulb' : 'check-circle') + `<span>${D.escape(message)}</span>`;
    element.className = `toast visible${error ? ' error' : ''}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      element.classList.remove('visible');
    }, error ? 5500 : 3000);
  }

  // ---------------- Workshop View ----------------

  function pageCount() {
    return Math.max(1, Math.ceil(state.items.length / state.perPage));
  }

  function renderList() {
    const pages = pageCount();
    $('#page-count').value = pages;
    $('[data-action="decrease-pages"]').disabled = pages <= 1;
    $('[data-action="increase-pages"]').disabled = pages >= MAX_PAGES || state.items.length >= MAX_ITEMS;
    $$('[data-quick-pages]').forEach(btn => {
      const target = Number(btn.dataset.quickPages);
      const isExact = pages === target && state.items.length === target * state.perPage;
      btn.classList.toggle('active', isExact);
      btn.setAttribute('aria-pressed', isExact);
      btn.disabled = target * state.perPage > MAX_ITEMS;
    });

    $('#puzzle-count').value = state.items.length;
    $('#puzzle-count-label').textContent = String(state.items.length).padStart(2, '0');
    $('[data-action="decrease"]').disabled = state.items.length <= 1;
    $('[data-action="increase"]').disabled = state.items.length >= MAX_ITEMS;

    const quickSpecs = [
      { id: 'classic-4', label: '4宫' },
      { id: 'classic-6', label: '6宫' },
      { id: 'classic-9', label: '9宫' },
    ];

    $('#sudoku-list').innerHTML = state.items
      .map((item, index) => {
        const variant = V.byId[item.variant];
        const diff = E.DIFFICULTIES[item.difficulty];
        const modeObj = E.MODES.find(m => m.id === item.mode) || E.MODES[0];
        const active = selected === index;
        const pageIdx = Math.floor(index / state.perPage);
        const isPageStart = pages > 1 && index % state.perPage === 0;
        const pageEnd = Math.min(state.items.length, (pageIdx + 1) * state.perPage);
        const divider = isPageStart
          ? `<button type="button" class="list-page-divider" data-jump-page="${pageIdx}"><span>第 ${pageIdx + 1} 页</span><small>第 ${String(index + 1).padStart(2, '0')}–${String(pageEnd).padStart(2, '0')} 题</small></button>`
          : '';

        return `${divider}
          <article class="sudoku-item${active ? ' active' : ''}" data-index="${index}">
            <div class="sudoku-item-top">
              <button type="button" class="variant-thumb" data-action="pick-variant" data-index="${index}" aria-label="为第${index + 1}道数独选择规格，当前${variant.name}">
                ${V.thumbnail(item.variant)}
              </button>
              <button type="button" class="sudoku-item-summary" data-action="expand" data-index="${index}" aria-expanded="${active}" aria-controls="editor-${index}">
                <span class="sudoku-item-name"><span class="item-index">${String(index + 1).padStart(2, '0')}</span>${variant.name}</span>
                <span class="sudoku-item-meta">${diff.name}<i class="mini-dot"></i>${modeObj.name}</span>
              </button>
              <div class="item-tools">
                <button type="button" class="icon-button" data-action="play-item" data-index="${index}" aria-label="在线试玩第${index + 1}道数独" title="在线试玩这道题">${icon('play')}</button>
                <button type="button" class="icon-button" data-action="refresh-item" data-index="${index}" aria-label="换一道新的第${index + 1}道数独" title="换一道新题">${icon('refresh')}</button>
                <button type="button" class="icon-button chevron-button${active ? ' active' : ''}" data-action="expand" data-index="${index}" aria-expanded="${active}" aria-controls="editor-${index}" aria-label="${active ? '收起' : '展开'}第${index + 1}道数独设置">${icon('chevron-down')}</button>
              </div>
            </div>
            <div class="sudoku-item-editor" id="editor-${index}"${active ? '' : ' hidden'}>
              <div class="editor-label-row">
                <span>宫格规格</span>
                <button type="button" class="text-button" data-action="pick-variant" data-index="${index}">更多变体 ${icon('arrow-up-right')}</button>
              </div>
              <div class="spec-options" role="group" aria-label="第${index + 1}道数独快捷规格">
                ${quickSpecs
                  .map(
                    sp => `<button type="button" data-quick-variant="${sp.id}" data-index="${index}" class="${item.variant === sp.id ? 'active' : ''}" aria-pressed="${item.variant === sp.id}">${sp.label}</button>`
                  )
                  .join('')}
                <button type="button" data-action="pick-variant" data-index="${index}" class="${!quickSpecs.some(s => s.id === item.variant) ? 'active' : ''}" title="对角线与窗口变体">变体</button>
              </div>
              <div class="editor-label-row spaced">
                <span>难度</span>
              </div>
              <div class="difficulty-options" role="group" aria-label="第${index + 1}道数独难度">
                ${E.DIFFICULTIES.map(
                  (d, value) => `<button type="button" data-difficulty="${value}" data-index="${index}" class="${item.difficulty === value ? 'active' : ''}" aria-pressed="${item.difficulty === value}" title="${d.hint}">${d.name}</button>`
                ).join('')}
              </div>
              <div class="mode-field">
                <label for="mode-${index}">显示样式</label>
                <select id="mode-${index}" data-mode="${index}">
                  ${E.MODES.map(mode => `<option value="${mode.id}"${item.mode === mode.id ? ' selected' : ''}>${mode.name}</option>`).join('')}
                </select>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function currentScene() {
    const puzzles = getPuzzles();
    const count = Math.ceil(puzzles.length / state.perPage);
    page = Math.max(0, Math.min(page, count - 1));
    return D.makeScene(puzzles.slice(page * state.perPage, (page + 1) * state.perPage), options(), page, count, showAnswer);
  }

  function renderPreview(animate = false) {
    const puzzles = getPuzzles();
    const count = Math.ceil(puzzles.length / state.perPage);
    page = Math.max(0, Math.min(page, count - 1));
    const answerCount = state.answerPages ? count : 0;
    const totalPrintPages = count + answerCount;

    $('#paper-details').hidden = state.minimal;
    $('#print-btn-label').textContent = totalPrintPages > 1 ? `打印全部 (${totalPrintPages} 页)` : '打印 (1 页)';
    $('#print-summary').textContent = `${state.items.length} 道数独 · ${count} 张练习纸${answerCount ? ` + ${answerCount} 张答案` : ''} · 共 ${totalPrintPages} 页 A4 可一键同时打印`;

    $$('[data-layout]').forEach(btn => {
      const active = Number(btn.dataset.layout) === state.perPage;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active);
    });
    $$('[data-grid-style]').forEach(btn => {
      const active = btn.dataset.gridStyle === state.gridStyle;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active);
    });
    $$('[data-preview-mode]').forEach(btn => {
      const active = btn.dataset.previewMode === previewMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active);
    });
    $('#show-solution').checked = showAnswer;

    const isMulti = previewMode === 'all';
    $('#single-preview-pane').hidden = isMulti;
    $('#multi-preview-pane').hidden = !isMulti;

    if (isMulti) {
      const allScenes = state.answerPages
        ? D.makeScenes(puzzles, options(), true)
        : Array.from({ length: count }, (_, p) =>
            D.makeScene(puzzles.slice(p * state.perPage, (p + 1) * state.perPage), options(), p, count, showAnswer)
          );
      $('#multi-preview-hint').textContent = `共 ${allScenes.length} 页 A4${state.answerPages ? `（前 ${count} 页练习纸 + 后 ${count} 页答案）` : ''}，点击「打印全部」或「下载 PDF」将一次性输出全部页面（点击任意缩略页可放大查看）`;
      $('#multi-preview-grid').innerHTML = allScenes
        .map((sc, idx) => {
          const isCurrent = !sc.answer && sc.pageIndex === page;
          return `
            <button type="button" class="multi-page-card${isCurrent ? ' is-current' : ''}" data-open-page="${sc.pageIndex}" data-open-answer="${sc.answer ? '1' : '0'}" aria-label="查看${sc.answer ? '答案' : ''}第${sc.pageIndex + 1}页">
              <div class="multi-page-thumb">${D.toSVG(sc, false)}</div>
              <div class="multi-page-label">
                <span>${sc.answer ? `答案 · 第 ${sc.pageIndex + 1} 页` : `第 ${sc.pageIndex + 1} 页`}</span>
                ${sc.answer ? '<span class="ans-tag">答案</span>' : `<span>#${idx + 1}</span>`}
              </div>
            </button>
          `;
        })
        .join('');
    } else {
      const scene = D.makeScene(puzzles.slice(page * state.perPage, (page + 1) * state.perPage), options(), page, count, showAnswer);
      $('#paper').innerHTML = D.toSVG(scene, true);
      $('#page-indicator').innerHTML = `第 <strong>${page + 1}</strong> 页 <span>/ ${count}</span>`;
      $('[data-action="prev-page"]').disabled = page === 0;
      $('[data-action="next-page"]').disabled = page >= count - 1;
      $('#page-pills').innerHTML =
        count > 1
          ? Array.from({ length: count }, (_, idx) => `<button type="button" class="page-pill${idx === page ? ' active' : ''}" data-jump-page="${idx}" aria-label="跳转到第${idx + 1}页">${idx + 1}</button>`).join('')
          : '';
      if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        $('#paper').classList.remove('is-updating');
        requestAnimationFrame(() => $('#paper').classList.add('is-updating'));
      }
    }
  }

  function renderAll(animate = false) {
    renderList();
    renderPreview(animate);
    if (activeView === 'play') renderPlayQueue();
    save();
  }

  function goToItem(index) {
    page = Math.floor(index / state.perPage);
  }

  function setCount(value) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      $('#puzzle-count').value = state.items.length;
      return;
    }
    const count = Math.max(1, Math.min(MAX_ITEMS, Math.round(parsed)));
    if (count !== parsed) toast(`一次可以生成 1～${MAX_ITEMS} 道数独`);
    const original = state.items.length;
    if (count > original) {
      // Clone existing page pattern (variants/difficulties/modes) with fresh unique seeds
      const template = state.items.slice(0, Math.min(original, state.perPage));
      for (let i = original; i < count; i++) {
        const ref = template[i % template.length];
        state.items.push(newItem(ref.variant, ref.difficulty, ref.mode));
      }
    } else {
      state.items = state.items.slice(0, count);
    }
    if (selected >= count) selected = count - 1;
    renderAll(count !== original);
  }

  function setPages(value) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      $('#page-count').value = pageCount();
      return;
    }
    const maxAllowedPages = Math.min(MAX_PAGES, Math.floor(MAX_ITEMS / state.perPage));
    const targetPages = Math.max(1, Math.min(maxAllowedPages, Math.round(parsed)));
    if (targetPages !== parsed) toast(`当前每页 ${state.perPage} 题，最多支持 ${maxAllowedPages} 页`);
    const targetCount = targetPages * state.perPage;
    setCount(targetCount);
    toast(`已准备好 ${targetPages} 页（共 ${targetCount} 道数独），可直接同时打印`);
  }

  function randomItems() {
    const pool = V.variants.map(v => v.id);
    state.items = state.items.map((item, idx) => {
      const variant = pool[(Math.floor(Math.random() * pool.length) + idx) % pool.length];
      const difficulty = Math.floor(Math.random() * 4);
      const mode = Math.random() < 0.72 ? 'standard' : Math.random() < 0.5 ? 'notes' : 'symbols';
      return { ...item, variant, difficulty, mode, seed: seed() };
    });
    showAnswer = false;
    page = 0;
    cache.clear();
    renderAll(true);
    toast('已为你随机搭配好 4/6/9 宫与变体数独！');
  }

  function openDialog(id) {
    const dialog = document.getElementById(id);
    if (dialog && !dialog.open) dialog.showModal();
  }

  function renderVariantDialog() {
    const currentId = state.items[variantTarget]?.variant;
    $('#variant-dialog-body').innerHTML = V.groups
      .map(group => {
        const list = V.variants.filter(v => v.category === group);
        return `
          <section>
            <div class="variant-group-title">${group}</div>
            <div class="variant-grid">
              ${list
                .map(
                  v => `
                <button type="button" class="variant-choice${currentId === v.id ? ' active' : ''}" data-pick-variant-id="${v.id}" aria-pressed="${currentId === v.id}">
                  ${V.thumbnail(v.id)}
                  <strong>${v.name}</strong>
                  <small>${v.subtitle}</small>
                </button>`
                )
                .join('')}
            </div>
          </section>
        `;
      })
      .join('');
  }

  function pickVariant(index) {
    variantTarget = index;
    renderVariantDialog();
    openDialog('variant-dialog');
  }

  function applyVariant(variantId, index = variantTarget) {
    const item = state.items[index];
    if (!item || !V.byId[variantId]) return;
    item.variant = variantId;
    item.seed = seed();
    selected = index;
    goToItem(index);
    const dialog = $('#variant-dialog');
    if (dialog.open) dialog.close();
    renderAll(true);
    toast(`第 ${index + 1} 道已切换为「${V.byId[variantId].name}」`);
  }

  function initStaticSelects() {
    const batchOptions = V.variants.map(v => `<option value="${v.id}">${v.shortName} · ${v.name}</option>`).join('');
    $('#batch-variant').innerHTML = `<option value="__keep__">保持每题当前规格不变</option>${batchOptions}`;
  }

  function renderBatch() {
    $('#batch-difficulties').innerHTML = E.DIFFICULTIES.map(
      (diff, index) => `<button type="button" data-batch-difficulty="${index}" class="${batchDifficulty === index ? 'active' : ''}" aria-pressed="${batchDifficulty === index}">${diff.name}</button>`
    ).join('');
  }

  // ---------------- Print & Export ----------------

  const filename = () => (state.title || '我的数独练习纸').replace(/[<>:"/\\|?*\x00-\x1F]/g, '').slice(0, 40) || '数独练习纸';

  async function exportPDF() {
    if (exportBusy) return;
    exportBusy = true;
    const button = $('#download-pdf');
    const original = button.innerHTML;
    button.disabled = true;
    button.innerHTML = icon('download') + '<span>正在准备…</span>';
    try {
      const name = filename();
      const scenes = D.makeScenes(getPuzzles(), options(), state.answerPages);
      const pdf = await D.createPDF(scenes, (done, total) => {
        button.innerHTML = icon('download') + `<span>导出 ${done}/${total}</span>`;
      });
      D.download(pdf, `${name}.pdf`);
      toast(`PDF 已准备好，共 ${scenes.length} 页 A4`);
    } catch (error) {
      console.error(error);
      toast(error.message || 'PDF 导出失败，请重试', true);
    } finally {
      exportBusy = false;
      button.disabled = false;
      button.innerHTML = original;
    }
  }

  async function exportPNG(button) {
    if (button.disabled) return;
    button.disabled = true;
    try {
      await D.downloadPNG(currentScene(), `${filename()}${showAnswer ? '-答案' : ''}-第${page + 1}页.png`);
      toast('本页图片已准备好 · 2480 × 3508 像素');
    } catch (error) {
      console.error(error);
      toast(error.message || '图片导出失败，请重试', true);
    } finally {
      button.disabled = false;
    }
  }

  function preparePrint() {
    let scenes;
    if (printMode === 'play-single' && play.puzzle) {
      scenes = D.makeScenes([play.puzzle], { ...options(), perPage: 1, minimal: false }, state.answerPages);
    } else {
      scenes = D.makeScenes(getPuzzles(), options(), state.answerPages);
    }
    $('#print-root').innerHTML = scenes.map(scene => `<div class="print-page">${D.toSVG(scene)}</div>`).join('');
  }

  async function triggerPrint(mode = 'workshop') {
    printMode = mode;
    preparePrint();
    if (document.fonts?.ready) await document.fonts.ready;
    requestAnimationFrame(() => {
      window.print();
    });
  }

  // ---------------- Interactive Play Mode ----------------

  const play = {
    puzzle: null,
    values: [],
    notes: [],
    history: [],
    selectedCell: -1,
    notesMode: false,
    seconds: 0,
    timerId: null,
    completed: false,
    sourceItemIndex: 0,
    hintedCell: -1,
  };

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function stopPlayTimer() {
    if (play.timerId) {
      clearInterval(play.timerId);
      play.timerId = null;
    }
  }

  function startPlayTimer() {
    stopPlayTimer();
    play.timerId = setInterval(() => {
      if (activeView === 'play' && !play.completed) {
        play.seconds++;
        $('#play-timer').textContent = formatTime(play.seconds);
      }
    }, 1000);
  }

  function loadPlayPuzzle(puzzleObj, sourceIndex = -1) {
    play.puzzle = puzzleObj;
    play.values = puzzleObj.puzzle.slice();
    play.notes = Array.from({ length: puzzleObj.puzzle.length }, () => new Set());
    play.history = [];
    play.selectedCell = puzzleObj.puzzle.findIndex(v => v === 0);
    if (play.selectedCell < 0) play.selectedCell = 0;
    play.notesMode = false;
    play.seconds = 0;
    play.completed = false;
    play.sourceItemIndex = sourceIndex;
    play.hintedCell = -1;

    $('#play-timer').textContent = '00:00';
    startPlayTimer();
    renderPlayAll();
  }

  function startPlayFromItem(index) {
    const item = state.items[index] || state.items[0];
    if (!item) return;
    loadPlayPuzzle(buildPuzzle(item), index);
  }

  function startPlayCustom(variantId, difficulty) {
    const sameVariant = play.puzzle && play.puzzle.variant === variantId;
    const mode = sameVariant ? play.puzzle.mode : 'standard';
    const item = newItem(variantId, difficulty, mode);
    loadPlayPuzzle(E.generate(item), -1);
  }

  function setView(viewName) {
    activeView = viewName;
    const isPlay = viewName === 'play';
    $('#workshop-view').hidden = isPlay;
    $('#play-view').hidden = !isPlay;
    $$('.nav-tab').forEach(btn => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active);
    });
    if (isPlay) {
      if (!play.puzzle) startPlayFromItem(selected >= 0 ? selected : 0);
      else renderPlayAll();
    }
  }

  function pushPlayHistory() {
    play.history.push({
      values: play.values.slice(),
      notes: play.notes.map(set => new Set(set)),
    });
    if (play.history.length > 100) play.history.shift();
  }

  function inputPlayValue(val) {
    if (!play.puzzle || play.completed) return;
    const idx = play.selectedCell;
    if (idx < 0 || play.puzzle.puzzle[idx] !== 0) return;

    const variant = V.byId[play.puzzle.variant];
    if (val > variant.size) return;

    pushPlayHistory();
    play.hintedCell = -1;

    if (val === 0) {
      play.values[idx] = 0;
      play.notes[idx].clear();
    } else if (play.notesMode) {
      play.values[idx] = 0;
      if (play.notes[idx].has(val)) play.notes[idx].delete(val);
      else play.notes[idx].add(val);
    } else {
      if (play.values[idx] === val) {
        play.values[idx] = 0;
      } else {
        play.values[idx] = val;
        play.notes[idx].clear();
        // Auto-clear matching candidate note in peers
        for (const p of variant.peers[idx]) {
          play.notes[p].delete(val);
        }
      }
    }

    checkPlayCompletion();
    renderPlayBoard();
    renderPlayPad();
  }

  function checkPlayCompletion() {
    if (!play.puzzle) return;
    const total = play.values.length;
    const filled = play.values.every(v => v !== 0);
    if (!filled) return;
    const conflicts = E.findConflicts(play.puzzle.variant, play.values);
    if (conflicts.size === 0) {
      play.completed = true;
      stopPlayTimer();
      const diff = E.DIFFICULTIES[play.puzzle.difficulty];
      const variant = V.byId[play.puzzle.variant];
      $('#play-complete-meta').textContent = `${variant.name} · ${diff.name} · 用时 ${formatTime(play.seconds)}`;
      $('#play-complete-banner').hidden = false;
      toast('恭喜！数独挑战成功！');
    }
  }

  function undoPlay() {
    if (!play.history.length || play.completed) return;
    const snap = play.history.pop();
    play.values = snap.values;
    play.notes = snap.notes;
    play.hintedCell = -1;
    renderPlayBoard();
    renderPlayPad();
  }

  function givePlayHint() {
    if (!play.puzzle || play.completed) return;
    const hint = E.getHint(play.puzzle, play.values);
    if (!hint) return;
    pushPlayHistory();
    const variant = V.byId[play.puzzle.variant];
    play.selectedCell = hint.index;
    play.values[hint.index] = hint.value;
    play.notes[hint.index].clear();
    for (const p of variant.peers[hint.index]) play.notes[p].delete(hint.value);
    play.hintedCell = hint.index;
    checkPlayCompletion();
    renderPlayBoard();
    renderPlayPad();
    toast(hint.kind === 'fix' ? '已帮你修正一处冲突格' : '已为你填入一格逻辑提示');
  }

  function renderPlayMeta() {
    if (!play.puzzle) return;
    const variant = V.byId[play.puzzle.variant];
    const diff = E.DIFFICULTIES[play.puzzle.difficulty];
    const shortLabels = {
      'classic-4': '4宫',
      'classic-6': '6宫',
      'classic-9': '9宫',
      'diagonal-6': '6宫对角',
      'diagonal-9': '9宫对角',
      'window-9': '9宫窗口',
    };
    $('#play-heading').textContent = `${variant.name} · ${diff.name}`;
    $('#play-subtitle').textContent = variant.subtitle;
    $('#play-variants').innerHTML = V.variants.map(
      v => `<button type="button" data-play-variant="${v.id}" class="${variant.id === v.id ? 'active' : ''}" aria-pressed="${variant.id === v.id}" title="${v.name}">${shortLabels[v.id] || v.shortName}</button>`
    ).join('');
    $('#play-difficulties').innerHTML = E.DIFFICULTIES.map(
      (d, idx) => `<button type="button" data-play-diff="${idx}" class="${play.puzzle.difficulty === idx ? 'active' : ''}" aria-pressed="${play.puzzle.difficulty === idx}">${d.name}</button>`
    ).join('');
    $('#play-notes-btn').classList.toggle('active', play.notesMode);
    $('#play-notes-btn').setAttribute('aria-pressed', play.notesMode);
    $('#play-complete-banner').hidden = !play.completed;
  }

  function renderPlayBoard() {
    if (!play.puzzle) return;
    const variant = V.byId[play.puzzle.variant];
    const N = variant.size;
    const board = $('#play-board');
    const conflicts = E.findConflicts(variant.id, play.values);
    const sel = play.selectedCell;
    const selVal = sel >= 0 ? play.values[sel] : 0;
    const peerSet = sel >= 0 ? new Set(variant.peers[sel]) : new Set();
    const useShapes = play.puzzle.mode === 'symbols' && N <= 6;

    const fontMap = { 4: '34px', 6: '26px', 9: '21px' };
    const noteFontMap = { 4: '13px', 6: '11px', 9: '9.5px' };
    board.style.setProperty('--grid-n', N);
    board.style.setProperty('--cell-font', fontMap[N] || '21px');
    board.style.setProperty('--note-cols', variant.boxCols);
    board.style.setProperty('--note-rows', variant.boxRows);
    board.style.setProperty('--note-font', noteFontMap[N] || '9.5px');

    let remaining = 0;
    let html = '';
    for (let i = 0; i < N * N; i++) {
      const r = Math.floor(i / N);
      const c = i % N;
      const given = play.puzzle.puzzle[i] !== 0;
      const val = play.values[i];
      if (!val) remaining++;

      const classes = ['play-cell'];
      if (given) classes.push('given');
      if ((c + 1) % variant.boxCols === 0 && c < N - 1) classes.push('box-right');
      if ((r + 1) % variant.boxRows === 0 && r < N - 1) classes.push('box-bottom');
      if (c === N - 1) classes.push('edge-right');
      if (r === N - 1) classes.push('edge-bottom');
      if (variant.highlightCells[i]) classes.push('region-hl');
      if (peerSet.has(i)) classes.push('peer');
      if (selVal && val === selVal && i !== sel) classes.push('same-val');
      if (i === sel) classes.push('selected');
      if (conflicts.has(i)) classes.push('conflict');
      if (i === play.hintedCell) classes.push('hinted');

      let content = '';
      if (val) {
        if (useShapes) {
          content = `<svg class="cell-shape" viewBox="-12 -12 24 24" aria-label="${V.SYMBOL_NAMES[val - 1]}"><path d="${V.symbolPath(val, 0, 0, 8.5)}" fill="currentColor"/></svg>`;
        } else {
          content = V.formatLabel(val, variant, play.puzzle.mode);
        }
      } else if (play.notes[i].size) {
        let noteSpans = '';
        for (let d = 1; d <= N; d++) {
          const text = play.notes[i].has(d) ? (useShapes ? d : V.formatLabel(d, variant, play.puzzle.mode)) : '';
          noteSpans += `<span>${text}</span>`;
        }
        content = `<div class="cell-notes">${noteSpans}</div>`;
      }

      html += `<button type="button" class="${classes.join(' ')}" data-cell="${i}" role="gridcell" aria-label="第${r + 1}行第${c + 1}列${val ? '，' + V.formatLabel(val, variant, play.puzzle.mode) : '，空'}">${content}</button>`;
    }

    board.innerHTML = html;
    $('#play-remaining').textContent = remaining;
    $('#play-conflicts').textContent = conflicts.size;
    $('#play-conflict-pill').hidden = conflicts.size === 0;
  }

  function renderPlayPad() {
    if (!play.puzzle) return;
    const variant = V.byId[play.puzzle.variant];
    const N = variant.size;
    const useShapes = play.puzzle.mode === 'symbols' && N <= 6;
    const counts = new Int32Array(N + 1);
    for (const v of play.values) if (v) counts[v]++;

    const pad = $('#play-pad');
    pad.className = `play-pad${N === 4 ? ' pad-4' : ''}`;
    pad.innerHTML = Array.from({ length: N }, (_, idx) => {
      const val = idx + 1;
      const left = Math.max(0, N - counts[val]);
      const inner = useShapes
        ? `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${V.symbolPath(val, 0, 0, 8.5)}" fill="currentColor"/></svg>`
        : `<span>${V.formatLabel(val, variant, play.puzzle.mode)}</span>`;
      return `<button type="button" class="pad-btn${left === 0 ? ' completed' : ''}" data-pad="${val}" aria-label="填入${useShapes ? V.SYMBOL_NAMES[val - 1] : V.formatLabel(val, variant, play.puzzle.mode)}">${inner}<small>剩 ${left}</small></button>`;
    }).join('');
  }

  function renderPlayQueue() {
    $('#play-queue').innerHTML = state.items
      .map((item, idx) => {
        const variant = V.byId[item.variant];
        const diff = E.DIFFICULTIES[item.difficulty];
        const active = play.sourceItemIndex === idx;
        return `<button type="button" class="queue-item${active ? ' active' : ''}" data-play-queue="${idx}"><span>${String(idx + 1).padStart(2, '0')} · ${variant.name}</span><small>${diff.name}</small></button>`;
      })
      .join('');
  }

  function renderPlayAll() {
    renderPlayMeta();
    renderPlayBoard();
    renderPlayPad();
    renderPlayQueue();
  }

  // ---------------- Event Listeners ----------------

  document.addEventListener('click', event => {
    const close = event.target.closest('[data-close]');
    if (close) {
      document.getElementById(close.dataset.close)?.close();
      return;
    }

    const viewTab = event.target.closest('[data-view]');
    if (viewTab) {
      setView(viewTab.dataset.view);
      return;
    }

    const layout = event.target.closest('[data-layout]');
    if (layout) {
      state.perPage = Number(layout.dataset.layout);
      page = 0;
      renderAll(true);
      return;
    }

    const previewModeBtn = event.target.closest('[data-preview-mode]');
    if (previewModeBtn) {
      previewMode = previewModeBtn.dataset.previewMode;
      renderPreview(true);
      return;
    }

    const quickPages = event.target.closest('[data-quick-pages]');
    if (quickPages && !quickPages.disabled) {
      setPages(Number(quickPages.dataset.quickPages));
      return;
    }

    const jumpPage = event.target.closest('[data-jump-page]');
    if (jumpPage) {
      page = Number(jumpPage.dataset.jumpPage);
      previewMode = 'single';
      renderPreview(true);
      return;
    }

    const openPage = event.target.closest('[data-open-page]');
    if (openPage) {
      page = Number(openPage.dataset.openPage);
      showAnswer = openPage.dataset.openAnswer === '1';
      previewMode = 'single';
      renderPreview(true);
      return;
    }

    const gridStyle = event.target.closest('[data-grid-style]');
    if (gridStyle) {
      state.gridStyle = gridStyle.dataset.gridStyle;
      renderPreview(true);
      save();
      return;
    }

    const quickVar = event.target.closest('[data-quick-variant]');
    if (quickVar) {
      const idx = Number(quickVar.dataset.index);
      applyVariant(quickVar.dataset.quickVariant, idx);
      return;
    }

    const pickVarId = event.target.closest('[data-pick-variant-id]');
    if (pickVarId) {
      applyVariant(pickVarId.dataset.pickVariantId, variantTarget);
      return;
    }

    const difficulty = event.target.closest('[data-difficulty]');
    if (difficulty) {
      const index = Number(difficulty.dataset.index);
      state.items[index].difficulty = Number(difficulty.dataset.difficulty);
      goToItem(index);
      renderAll(true);
      $(`[data-difficulty="${difficulty.dataset.difficulty}"][data-index="${index}"]`)?.focus({ preventScroll: true });
      return;
    }

    const batch = event.target.closest('[data-batch-difficulty]');
    if (batch) {
      batchDifficulty = Number(batch.dataset.batchDifficulty);
      renderBatch();
      $(`[data-batch-difficulty="${batchDifficulty}"]`)?.focus();
      return;
    }

    const cellBtn = event.target.closest('[data-cell]');
    if (cellBtn) {
      play.selectedCell = Number(cellBtn.dataset.cell);
      renderPlayBoard();
      return;
    }

    const padBtn = event.target.closest('[data-pad]');
    if (padBtn) {
      inputPlayValue(Number(padBtn.dataset.pad));
      return;
    }

    const playVar = event.target.closest('[data-play-variant]');
    if (playVar && play.puzzle) {
      startPlayCustom(playVar.dataset.playVariant, play.puzzle.difficulty);
      return;
    }

    const playDiff = event.target.closest('[data-play-diff]');
    if (playDiff && play.puzzle) {
      startPlayCustom(play.puzzle.variant, Number(playDiff.dataset.playDiff));
      return;
    }

    const queueBtn = event.target.closest('[data-play-queue]');
    if (queueBtn) {
      startPlayFromItem(Number(queueBtn.dataset.playQueue));
      return;
    }

    const action = event.target.closest('[data-action]');
    if (!action || action.disabled) return;
    const index = Number(action.dataset.index);

    switch (action.dataset.action) {
      case 'increase-pages': setPages(pageCount() + 1); break;
      case 'decrease-pages': setPages(pageCount() - 1); break;
      case 'increase': setCount(state.items.length + 1); break;
      case 'decrease': setCount(state.items.length - 1); break;
      case 'expand':
        selected = selected === index ? -1 : index;
        renderList();
        break;
      case 'pick-variant':
        pickVariant(index);
        break;
      case 'play-item':
        startPlayFromItem(index);
        setView('play');
        break;
      case 'refresh-item':
        state.items[index].seed = seed();
        goToItem(index);
        renderAll(true);
        toast(`第 ${index + 1} 道数独已换成新题`);
        break;
      case 'generate':
        state.items.forEach(item => {
          item.seed = seed();
        });
        showAnswer = false;
        cache.clear();
        renderAll(true);
        toast('全新数独已生成，每道题均通过唯一解校验！');
        break;
      case 'random':
        randomItems();
        break;
      case 'batch':
        batchDifficulty = state.items[0].difficulty;
        $('#batch-variant').value = '__keep__';
        $('#batch-mode').value = state.items[0].mode;
        $('#batch-refresh').checked = false;
        renderBatch();
        openDialog('batch-dialog');
        break;
      case 'guide':
        openDialog('guide-dialog');
        break;
      case 'prev-page':
        page--;
        renderPreview(true);
        break;
      case 'next-page':
        page++;
        renderPreview(true);
        break;
      case 'pdf':
        exportPDF();
        break;
      case 'png':
        exportPNG(action);
        break;
      case 'print':
        triggerPrint('workshop');
        break;
      case 'print-current':
        triggerPrint('play-single');
        break;
      case 'play-new':
        if (play.puzzle) startPlayCustom(play.puzzle.variant, play.puzzle.difficulty);
        break;
      case 'play-undo':
        undoPlay();
        break;
      case 'play-erase':
        inputPlayValue(0);
        break;
      case 'play-notes':
        play.notesMode = !play.notesMode;
        renderPlayMeta();
        break;
      case 'play-hint':
        givePlayHint();
        break;
      case 'play-reset':
        if (play.puzzle) loadPlayPuzzle(play.puzzle, play.sourceItemIndex);
        break;
    }
  });

  // Keyboard support for interactive play mode
  document.addEventListener('keydown', event => {
    if (activeView !== 'play' || !play.puzzle) return;
    if (event.target.matches('input, select, textarea') || document.querySelector('dialog[open]')) return;

    const variant = V.byId[play.puzzle.variant];
    const N = variant.size;

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      undoPlay();
      return;
    }

    if (event.key === 'n' || event.key === 'N') {
      event.preventDefault();
      play.notesMode = !play.notesMode;
      renderPlayMeta();
      return;
    }

    if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
      event.preventDefault();
      inputPlayValue(0);
      return;
    }

    if (/^[1-9]$/.test(event.key)) {
      const num = Number(event.key);
      if (num <= N) {
        event.preventDefault();
        inputPlayValue(num);
      }
      return;
    }

    if (play.puzzle.mode === 'symbols' && N === 9 && /^[a-iA-I]$/.test(event.key)) {
      event.preventDefault();
      inputPlayValue(event.key.toUpperCase().charCodeAt(0) - 64);
      return;
    }

    const sel = play.selectedCell < 0 ? 0 : play.selectedCell;
    const r = Math.floor(sel / N);
    const c = sel % N;
    if (event.key === 'ArrowUp') { event.preventDefault(); play.selectedCell = ((r + N - 1) % N) * N + c; renderPlayBoard(); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); play.selectedCell = ((r + 1) % N) * N + c; renderPlayBoard(); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); play.selectedCell = r * N + ((c + N - 1) % N); renderPlayBoard(); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); play.selectedCell = r * N + ((c + 1) % N); renderPlayBoard(); }
  });

  $('#page-count').addEventListener('change', event => setPages(event.target.value));
  $('#page-count').addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      setPages(event.target.value);
      event.target.blur();
    }
  });

  $('#puzzle-count').addEventListener('change', event => setCount(event.target.value));
  $('#puzzle-count').addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      setCount(event.target.value);
      event.target.blur();
    }
  });

  $('#sheet-title').value = state.title;
  $('#sheet-title').addEventListener('input', event => {
    state.title = event.target.value;
    renderPreview();
    save();
  });

  for (const [selector, key] of [
    ['#minimal-mode', 'minimal'],
    ['#ink-mode', 'ink'],
    ['#name-line', 'nameLine'],
    ['#answer-pages', 'answerPages'],
  ]) {
    $(selector).checked = state[key];
    $(selector).addEventListener('change', event => {
      state[key] = event.target.checked;
      renderPreview();
      save();
    });
  }

  $('#show-solution').addEventListener('change', event => {
    showAnswer = event.target.checked;
    renderPreview(true);
  });

  document.addEventListener('change', event => {
    if (event.target.matches('[data-mode]')) {
      const index = Number(event.target.dataset.mode);
      state.items[index].mode = event.target.value;
      goToItem(index);
      renderAll(true);
      $(`#mode-${index}`)?.focus({ preventScroll: true });
    }
  });

  $('#batch-form').addEventListener('submit', event => {
    event.preventDefault();
    const chosenVariant = $('#batch-variant').value;
    const chosenMode = $('#batch-mode').value;
    const refresh = $('#batch-refresh').checked;

    state.items.forEach(item => {
      if (chosenVariant !== '__keep__' && V.byId[chosenVariant]) item.variant = chosenVariant;
      item.difficulty = batchDifficulty;
      item.mode = chosenMode;
      if (refresh) item.seed = seed();
    });
    if (refresh) cache.clear();
    $('#batch-dialog').close();
    renderAll(true);
    toast(`已更新全部 ${state.items.length} 道数独`);
  });

  $$('dialog').forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
          dialog.close();
        }
      }
    });
    dialog.addEventListener('close', () => {
      if (dialog.id === 'variant-dialog') {
        $(`[data-action="pick-variant"][data-index="${variantTarget}"]`)?.focus({ preventScroll: true });
      }
    });
  });

  window.addEventListener('beforeprint', preparePrint);
  window.addEventListener('afterprint', () => {
    printMode = 'workshop';
  });

  initStaticSelects();
  hydrateIcons();
  renderAll();
})();
