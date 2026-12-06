// 佛道神仙图谱与入殿看懂指南 · 主交互逻辑
(() => {
  const deities = window.DEITY_DATA || [];
  const deityMap = new Map(deities.map((d) => [d.id, d]));
  const hallLayouts = window.HALL_LAYOUTS || {};
  const triads = window.TRIAD_GUIDES || [];
  const relationGraphs = window.RELATION_GRAPHS || {};
  const idTraits = window.IDENTIFIER_TRAITS || {};
  const confusionPairs = window.CONFUSION_PAIRS || [];
  const mudras = window.MUDRA_DATA || [];
  const quizQuestions = window.QUIZ_QUESTIONS || [];
  const novelVsReal = window.NOVEL_VS_REAL || [];
  const visualAssets = window.VISUAL_ASSETS || { gallery: [], deityImage: {}, hallImage: {} };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function tradLabel(trad) {
    if (trad === 'buddhism') return { text: '佛教', cls: 'gold' };
    if (trad === 'taoism') return { text: '道教', cls: 'jade' };
    return { text: '佛道跨界', cls: 'crimson' };
  }

  // =========================================================
  // 1. 主题切换 & 阅读进度条
  // =========================================================
  function initThemeAndProgress() {
    const toggle = $('#themeToggle');
    const icon = $('#themeIcon');

    function syncThemeIcon() {
      const isLight = document.documentElement.dataset.theme === 'light';
      icon.innerHTML = isLight
        ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
        : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
    }

    syncThemeIcon();

    toggle?.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      if (next === 'light') {
        document.documentElement.dataset.theme = 'light';
      } else {
        delete document.documentElement.dataset.theme;
      }
      try {
        localStorage.setItem('latpaw-theme', next);
      } catch {}
      syncThemeIcon();
    });

    const bar = $('#readProgress');
    const navLinks = $$('.nav-links a');
    const sections = navLinks
      .map((a) => ({ a, el: $(a.getAttribute('href')) }))
      .filter((x) => x.el);

    function onScroll() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (bar) bar.style.width = max > 0 ? `${Math.min(100, (window.scrollY / max) * 100)}%` : '0%';

      const y = window.scrollY + 120;
      let current = sections[0];
      for (const s of sections) {
        if (s.el.offsetTop <= y) current = s;
      }
      navLinks.forEach((a) => a.classList.remove('active'));
      if (current) current.a.classList.add('active');
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // =========================================================
  // 2. Hero 工笔彩塑轮播预览 + 9幅彩塑长廊 + 西游封神考据
  // =========================================================
  function initHero() {
    const heroSlides = [
      {
        src: 'images/shakyamuni-hall.jpg',
        title: '大雄宝殿 · 释迦牟尼佛',
        desc: '螺发肉髻、素袈裟无首饰、触地降魔印——进佛寺一眼辨主佛。',
        deityId: 'shakyamuni'
      },
      {
        src: 'images/sanqing.jpg',
        title: '道教三清 · 元始 / 灵宝 / 道德天尊',
        desc: '中元始托混元珠、神左灵宝捧太极、神右太上老君持羽扇。',
        deityId: 'yuanshi'
      },
      {
        src: 'images/sun-wukong.jpg',
        title: '齐天大圣孙悟空 · 斗战胜佛',
        desc: '不只是小说！福建、台湾、香港与东南亚遍布香火鼎盛的大圣庙。',
        deityId: 'sun-wukong'
      }
    ];

    let curIdx = 0;
    const img = $('#heroArtImg');
    const title = $('#heroArtTitle');
    const desc = $('#heroArtDesc');
    const stage = $('#heroArtStage');
    const tabs = $$('[data-hero-idx]');

    function showSlide(i) {
      curIdx = i;
      const s = heroSlides[i];
      if (!s || !img) return;
      img.src = s.src;
      img.alt = s.title;
      title.textContent = s.title;
      desc.textContent = s.desc;
      tabs.forEach((b) => b.classList.toggle('active', Number(b.dataset.heroIdx) === i));
    }

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => showSlide(Number(btn.dataset.heroIdx)));
    });

    stage?.addEventListener('click', () => {
      const s = heroSlides[curIdx];
      if (s?.deityId) openDeityModal(s.deityId);
    });

    showSlide(0);

    // 渲染 9 幅核心彩塑对照长廊
    const galleryGrid = $('#galleryGrid');
    if (galleryGrid && visualAssets.gallery?.length) {
      galleryGrid.innerHTML = visualAssets.gallery
        .map(
          (g) => `
        <article class="gallery-card" data-open-deity="${g.deityId}" role="button" tabindex="0">
          <div class="gallery-img-wrap">
            <img src="${esc(g.src)}" alt="${esc(g.title)}" loading="lazy">
            <span class="gallery-tag">${esc(g.tag)}</span>
          </div>
          <div class="gallery-body">
            <h3>${esc(g.title)}</h3>
            <p>${esc(g.desc)}</p>
          </div>
        </article>`
        )
        .join('');
      $$('[data-open-deity]', galleryGrid).forEach((el) => {
        const open = () => openDeityModal(el.dataset.openDeity);
        el.addEventListener('click', open);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        });
      });
    }

    // 渲染《西游记》《封神演义》高人气神仙考据区
    const novelGrid = $('#novelGrid');
    if (novelGrid && novelVsReal.length) {
      novelGrid.innerHTML = novelVsReal
        .map(
          (item) => `
        <article class="novel-card" data-open-deity="${item.id}" role="button" tabindex="0">
          <div class="novel-img">
            <img src="${esc(item.image)}" alt="${esc(item.name)}" loading="lazy">
            <span class="novel-badge">${esc(item.badge)}</span>
          </div>
          <div class="novel-body">
            <h3>${esc(item.name)}</h3>
            <div class="novel-where">📍 ${esc(item.inTemple)}</div>
            <p>${esc(item.truth)}</p>
            <div style="font-size:12px;color:var(--gold);font-weight:700;margin-top:4px">点击查看完整来历与造像特征 →</div>
          </div>
        </article>`
        )
        .join('');
      $$('[data-open-deity]', novelGrid).forEach((el) => {
        const open = () => openDeityModal(el.dataset.openDeity);
        el.addEventListener('click', open);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        });
      });
    }
  }

  // =========================================================
  // 3. 交互式殿宇中轴线平面导览
  // =========================================================
  let fpMode = 'buddhism';
  let activeHallId = 'b-daxiong';

  function renderFloorplan() {
    const layout = hallLayouts[fpMode];
    if (!layout) return;
    if (!layout.halls.some((h) => h.id === activeHallId)) {
      activeHallId = fpMode === 'buddhism' ? 'b-daxiong' : 't-sanqing';
    }

    $('#fpTip').innerHTML = `<strong>${esc(layout.name)}：</strong>${esc(layout.tip)}`;

    const svgSlot = $('#floorplanSvgSlot');
    svgSlot.innerHTML = window.TempleDiagrams.renderFloorplanSVG(fpMode, activeHallId);

    $$('.fp-hall', svgSlot).forEach((el) => {
      const handler = () => {
        activeHallId = el.dataset.hallId;
        renderFloorplan();
      };
      el.addEventListener('click', handler);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handler();
        }
      });
    });

    const hall = layout.halls.find((h) => h.id === activeHallId) || layout.halls[0];
    const stepBtns = layout.halls
      .map(
        (h) =>
          `<button class="fp-step-btn ${h.id === hall.id ? 'active' : ''}" type="button" data-step-hall="${h.id}">${esc(h.short)}</button>`
      )
      .join('');

    const deityChips = (hall.deityIds || [])
      .map((id) => deityMap.get(id))
      .filter(Boolean)
      .map(
        (d) =>
          `<button class="deity-jump-chip" type="button" data-open-deity="${d.id}">${esc(d.name)} →</button>`
      )
      .join('');

    const detail = $('#floorplanDetail');
    const hallImg = visualAssets.hallImage?.[hall.id];
    detail.innerHTML = `
      <div class="fp-step-nav">${stepBtns}</div>
      ${hallImg ? `<div class="fp-hall-banner"><img src="${esc(hallImg)}" alt="${esc(hall.name)}实景意象图" loading="lazy"></div>` : ''}
      <div class="fp-detail-head">
        <span class="pill ${fpMode === 'buddhism' ? 'gold' : 'jade'}">${esc(hall.order)}</span>
        <span class="muted" style="font-size:12px">点击下方人物查看完整典故</span>
      </div>
      <h3>${esc(hall.name)}</h3>
      <p class="fp-role">${esc(hall.role)}</p>

      <div class="fp-block">
        <strong>📍 殿内主要供奉</strong>
        <div>${hall.mainDeities.map((m) => `• ${esc(m)}`).join('<br>')}</div>
      </div>

      <div class="fp-block">
        <strong>🧭 实景站位与看点</strong>
        <div>${esc(hall.layoutDesc)}</div>
      </div>

      <div class="fp-block">
        <strong>✨ 必看隐藏彩蛋</strong>
        <div>${esc(hall.watchFor)}</div>
      </div>

      <div class="fp-block">
        <strong>📖 背后文化深意</strong>
        <div>${esc(hall.storyHint)}</div>
      </div>

      <div>
        <strong style="font-size:13px">本殿常见塑像速达：</strong>
        <div class="fp-deity-chips">${deityChips}</div>
      </div>
    `;

    $$('[data-step-hall]', detail).forEach((btn) => {
      btn.addEventListener('click', () => {
        activeHallId = btn.dataset.stepHall;
        renderFloorplan();
      });
    });

    $$('[data-open-deity]', detail).forEach((btn) => {
      btn.addEventListener('click', () => openDeityModal(btn.dataset.openDeity));
    });
  }

  function initFloorplan() {
    $$('[data-fp-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        fpMode = btn.dataset.fpMode;
        activeHallId = fpMode === 'buddhism' ? 'b-daxiong' : 't-sanqing';
        $$('[data-fp-mode]').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderFloorplan();
      });
    });
    renderFloorplan();
  }

  // =========================================================
  // 4. 三尊组合速查
  // =========================================================
  let triadFilter = 'all';

  function renderTriads() {
    const list = triads.filter((t) => triadFilter === 'all' || t.tradition === triadFilter);
    const grid = $('#triadGrid');
    grid.innerHTML = list
      .map((t) => {
        const badge = t.tradition === 'buddhism' ? '<span class="pill gold">佛教</span>' : '<span class="pill jade">道教</span>';
        return `
        <article class="triad-card">
          <div class="triad-head">
            <h3>${esc(t.title)}</h3>
            ${badge}
          </div>
          <div class="muted" style="font-size:12px;margin-bottom:10px">${esc(t.freq)}</div>
          <div class="triad-seats">
            <div class="seat">
              <div class="seat-pos">游客面向 · 左边</div>
              <div class="seat-name">${esc(t.right.name)}</div>
              <div class="seat-cue">${esc(t.right.cue)}</div>
            </div>
            <div class="seat is-center">
              <div class="seat-pos">正中 C 位主尊</div>
              <div class="seat-name">${esc(t.center.name)}</div>
              <div class="seat-cue">${esc(t.center.cue)}</div>
            </div>
            <div class="seat">
              <div class="seat-pos">游客面向 · 右边（神左尊位）</div>
              <div class="seat-name">${esc(t.left.name)}</div>
              <div class="seat-cue">${esc(t.left.cue)}</div>
            </div>
          </div>
          <p class="triad-summary">${esc(t.summary)}</p>
        </article>`;
      })
      .join('');
  }

  function initTriads() {
    $$('[data-triad-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        triadFilter = btn.dataset.triadFilter;
        $$('[data-triad-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        renderTriads();
      });
    });
    renderTriads();
  }

  // =========================================================
  // 5. 交互式神仙人物关系图谱
  // =========================================================
  let rgMode = 'buddhism';
  let rgSelectedId = 'shakyamuni';

  function renderRelationGraph() {
    const graph = relationGraphs[rgMode];
    if (!graph) return;
    if (rgSelectedId && !graph.nodes.some((n) => n.id === rgSelectedId)) {
      rgSelectedId = graph.nodes[0]?.id || null;
    }

    $('#rgTitle').textContent = graph.title;
    $('#rgSubtitle').textContent = graph.subtitle;

    const slot = $('#relationSvgSlot');
    slot.innerHTML = window.TempleDiagrams.renderRelationGraphSVG(rgMode, rgSelectedId);

    $$('.rg-node', slot).forEach((nodeEl) => {
      const select = () => {
        const id = nodeEl.dataset.nodeId;
        rgSelectedId = rgSelectedId === id ? null : id;
        renderRelationGraph();
      };
      nodeEl.addEventListener('click', select);
      nodeEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      });
    });

    const inspector = $('#rgInspector');
    if (!rgSelectedId) {
      inspector.innerHTML = `<span class="muted">👆 点击上方图谱中任意一位神佛节点，高亮其直接师徒、搭档、上下级或跨界对应关系。</span>`;
      return;
    }

    const d = deityMap.get(rgSelectedId);
    const directEdges = graph.edges.filter((e) => e.from === rgSelectedId || e.to === rgSelectedId);
    const relChips = directEdges
      .map((e) => {
        const otherId = e.from === rgSelectedId ? e.to : e.from;
        const otherNode = graph.nodes.find((n) => n.id === otherId);
        if (!otherNode) return '';
        return `<button class="btn-chip" type="button" data-rg-focus="${otherId}">${esc(otherNode.label)} · <span style="color:var(--gold)">${esc(e.label)}</span></button>`;
      })
      .join('');

    inspector.innerHTML = `
      <div style="flex:1;min-width:260px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <strong style="font-size:16px">${esc(d ? d.name : rgSelectedId)}</strong>
          ${d ? `<span class="pill ${tradLabel(d.tradition).cls}">${esc(d.categoryLabel)}</span>` : ''}
          ${d ? `<span class="muted" style="font-size:12.5px">常驻：${esc(d.hall)}</span>` : ''}
        </div>
        ${d ? `<div class="muted" style="font-size:13px;margin-top:4px">${esc(d.quickId)}</div>` : ''}
        <div class="rg-rel-list">${relChips || '<span class="muted">暂无直连边</span>'}</div>
      </div>
      ${d ? `<button class="btn btn-secondary" type="button" data-open-deity="${d.id}">查看完整典故 →</button>` : ''}
    `;

    $$('[data-rg-focus]', inspector).forEach((btn) => {
      btn.addEventListener('click', () => {
        rgSelectedId = btn.dataset.rgFocus;
        renderRelationGraph();
      });
    });

    $$('[data-open-deity]', inspector).forEach((btn) => {
      btn.addEventListener('click', () => openDeityModal(btn.dataset.openDeity));
    });
  }

  function initRelationGraph() {
    $$('[data-rg-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rgMode = btn.dataset.rgMode;
        rgSelectedId =
          rgMode === 'buddhism' ? 'shakyamuni' : rgMode === 'taoism' ? 'yuanshi' : 'guanyu';
        $$('[data-rg-mode]').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderRelationGraph();
      });
    });

    $('#rgResetBtn')?.addEventListener('click', () => {
      rgSelectedId = null;
      renderRelationGraph();
    });

    renderRelationGraph();
  }

  // =========================================================
  // 6. 10秒认神视觉识别器 + 双胞胎易混 PK
  // =========================================================
  const selectedTraitIds = new Set();

  function allTraitObjects() {
    return [...(idTraits.attire || []), ...(idTraits.props || []), ...(idTraits.specials || [])];
  }

  function renderIdentifierResults() {
    const status = $('#idStatusText');
    const resultsEl = $('#idResults');
    const allTraits = allTraitObjects();
    const picked = allTraits.filter((t) => selectedTraitIds.has(t.id));

    if (picked.length === 0) {
      status.textContent = '请点选上方至少 1 个你看到的塑像特征（可多选组合精准缩小范围）';
      resultsEl.innerHTML = `
        <div class="id-match-card" data-preset="s-lion">
          <div class="id-match-top"><h4>💡 试试点：骑青毛狮子</h4><span class="pill gold">快捷体验</span></div>
          <p>一秒锁定骑狮持剑的智慧担当——文殊菩萨。</p>
        </div>
        <div class="id-match-card" data-preset="s-three-eyes">
          <div class="id-match-top"><h4>💡 试试点：额头长第三只眼</h4><span class="pill jade">快捷体验</span></div>
          <p>立刻分辨王灵官、二郎神与斗姆元君三位三眼神仙！</p>
        </div>
      `;
      $$('[data-preset]', resultsEl).forEach((card) => {
        card.addEventListener('click', () => {
          selectedTraitIds.add(card.dataset.preset);
          renderIdentifierChips();
          renderIdentifierResults();
        });
      });
      return;
    }

    // 计算每尊神像的命中次数
    const scores = new Map();
    picked.forEach((trait) => {
      trait.matchIds.forEach((did) => {
        scores.set(did, (scores.get(did) || 0) + 1);
      });
    });

    const ranked = Array.from(scores.entries())
      .map(([id, score]) => ({ deity: deityMap.get(id), score }))
      .filter((x) => x.deity)
      .sort((a, b) => b.score - a.score);

    const exactMatches = ranked.filter((x) => x.score === picked.length);
    const displayList = exactMatches.length > 0 ? exactMatches : ranked.slice(0, 6);

    status.innerHTML =
      exactMatches.length > 0
        ? `已选 <strong>${picked.length}</strong> 项特征，精准命中 <strong>${exactMatches.length}</strong> 尊塑像：`
        : `没有同时满足全部 ${picked.length} 项的塑像，为你展示最接近的 <strong>${displayList.length}</strong> 尊候选：`;

    resultsEl.innerHTML = displayList
      .map(({ deity: d, score }) => {
        const tl = tradLabel(d.tradition);
        return `
        <div class="id-match-card" data-open-deity="${d.id}">
          <div class="id-match-top">
            <h4>${esc(d.name)}</h4>
            <div style="display:flex;gap:6px;align-items:center">
              <span class="pill ${tl.cls}">${tl.text}</span>
              <span class="pill">命中 ${score}/${picked.length}</span>
            </div>
          </div>
          <p>${esc(d.quickId)}</p>
          <div class="muted" style="font-size:12px">📍 常驻：${esc(d.hall)} · 点击查看故事与防认错提示 →</div>
        </div>`;
      })
      .join('');

    $$('[data-open-deity]', resultsEl).forEach((el) => {
      el.addEventListener('click', () => openDeityModal(el.dataset.openDeity));
    });
  }

  function renderIdentifierChips() {
    const groups = [
      { el: '#idAttireChips', list: idTraits.attire || [] },
      { el: '#idPropChips', list: idTraits.props || [] },
      { el: '#idSpecialChips', list: idTraits.specials || [] }
    ];
    groups.forEach(({ el, list }) => {
      const container = $(el);
      container.innerHTML = list
        .map(
          (t) =>
            `<button class="trait-chip ${selectedTraitIds.has(t.id) ? 'selected' : ''}" type="button" data-trait-id="${t.id}">${esc(t.label)}</button>`
        )
        .join('');
      $$('[data-trait-id]', container).forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.traitId;
          if (selectedTraitIds.has(id)) selectedTraitIds.delete(id);
          else selectedTraitIds.add(id);
          renderIdentifierChips();
          renderIdentifierResults();
        });
      });
    });
  }

  function initIdentifierAndConfusion() {
    renderIdentifierChips();
    renderIdentifierResults();

    $('#idClearBtn')?.addEventListener('click', () => {
      selectedTraitIds.clear();
      renderIdentifierChips();
      renderIdentifierResults();
    });

    const cGrid = $('#confusionGrid');
    cGrid.innerHTML = confusionPairs
      .map(
        (c) => `
      <article class="confusion-card">
        <h4>${esc(c.pair)}</h4>
        <div class="confusion-scene">常见场景：${esc(c.scene)}</div>
        <p>${esc(c.diff)}</p>
      </article>`
      )
      .join('');
  }

  // =========================================================
  // 7. 神仙人物图鉴（搜索 + 筛选 + 详情弹窗）
  // =========================================================
  let encTrad = 'all';
  let encCat = 'all';
  let encQuery = '';

  function renderEncyclopedia() {
    const q = encQuery.trim().toLowerCase();
    const filtered = deities.filter((d) => {
      if (encTrad !== 'all' && d.tradition !== encTrad) return false;
      if (encCat !== 'all' && d.category !== encCat) return false;
      if (!q) return true;
      const hay = [
        d.name,
        ...(d.alias || []),
        d.categoryLabel,
        d.rank,
        d.hall,
        d.quickId,
        d.bio,
        d.story,
        d.visual?.hair,
        d.visual?.dress,
        d.visual?.mount,
        ...(d.visual?.props || []),
        ...(d.visual?.traits || []),
        ...(d.tags || [])
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    $('#encycCount').textContent = `当前共展示 ${filtered.length} / ${deities.length} 组核心神佛塑像（点击任意卡片查看完整典故与关系网）`;

    const grid = $('#deityGrid');
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--muted)">未找到匹配“${esc(encQuery)}”的神像，试试搜：净瓶、琵琶、三清、黑脸、老虎、宝剑、莲台、算盘。</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((d) => {
        const tl = tradLabel(d.tradition);
        const traits = (d.visual?.traits || []).slice(0, 4);
        const thumb = visualAssets.deityImage?.[d.id];
        return `
        <article class="deity-card is-${d.tradition}" data-open-deity="${d.id}" tabindex="0" role="button">
          ${thumb ? `<div class="deity-thumb"><img src="${esc(thumb)}" alt="${esc(d.name)}参考图鉴" loading="lazy"></div>` : ''}
          <div class="deity-card-head">
            <h3>${esc(d.name)}</h3>
            <span class="pill ${tl.cls}">${esc(d.categoryLabel)}</span>
          </div>
          <div class="deity-alias">别称：${esc((d.alias || []).slice(0, 3).join(' · '))}</div>
          <div class="trait-mini-row">
            ${traits.map((t) => `<span class="trait-mini">${esc(t)}</span>`).join('')}
          </div>
          <p class="deity-quick">${esc(d.quickId)}</p>
          <div class="deity-meta-row">
            <span>📍 ${esc(d.hall)}</span>
            <span style="color:var(--gold);font-weight:700">详情 →</span>
          </div>
        </article>`;
      })
      .join('');

    $$('[data-open-deity]', grid).forEach((card) => {
      const open = () => openDeityModal(card.dataset.openDeity);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function initEncyclopedia() {
    const input = $('#deitySearch');
    const clearBtn = $('#deitySearchClear');

    input?.addEventListener('input', () => {
      encQuery = input.value;
      clearBtn.hidden = !encQuery;
      renderEncyclopedia();
    });

    clearBtn?.addEventListener('click', () => {
      encQuery = '';
      input.value = '';
      clearBtn.hidden = true;
      renderEncyclopedia();
      input.focus();
    });

    $$('[data-trad]').forEach((btn) => {
      btn.addEventListener('click', () => {
        encTrad = btn.dataset.trad;
        $$('[data-trad]').forEach((b) => b.classList.toggle('active', b === btn));
        renderEncyclopedia();
      });
    });

    $$('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        encCat = btn.dataset.cat;
        $$('[data-cat]').forEach((b) => b.classList.toggle('active', b === btn));
        renderEncyclopedia();
      });
    });

    renderEncyclopedia();
  }

  // =========================================================
  // 8. 详情弹窗（支持在关联人物之间无缝跳转）
  // =========================================================
  const modal = $('#deityModal');
  const modalBody = $('#modalBody');

  function openDeityModal(id) {
    const d = deityMap.get(id);
    if (!d || !modal) return;
    const tl = tradLabel(d.tradition);

    const relRows = (d.relations || [])
      .map((r) => {
        const target = deityMap.get(r.target);
        if (!target) return '';
        return `
        <div class="rel-row" data-jump-deity="${target.id}" role="button" tabindex="0">
          <div>
            <strong>${esc(target.name)}</strong>
            <span class="pill" style="margin-left:6px">${esc(r.type)}</span>
            <div class="muted" style="font-size:12.5px;margin-top:2px">${esc(r.desc)}</div>
          </div>
          <span style="color:var(--gold);font-weight:700;white-space:nowrap">跳转 →</span>
        </div>`;
      })
      .join('');

    const modalImg = visualAssets.deityImage?.[d.id];
    modalBody.innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:4px">
        <span class="pill ${tl.cls}">${tl.text}</span>
        <span class="pill">${esc(d.categoryLabel)}</span>
      </div>
      <h3 class="modal-title" id="modalTitle">${esc(d.name)}</h3>
      <div class="muted" style="font-size:13.5px;margin-bottom:4px"><strong>尊号/别称：</strong>${esc((d.alias || []).join('、'))}</div>
      <div class="muted" style="font-size:13.5px"><strong>神格与职司：</strong>${esc(d.rank)}</div>
      ${modalImg ? `<div class="modal-hero-art"><img src="${esc(modalImg)}" alt="${esc(d.name)}工笔彩塑图鉴"></div>` : ''}

      <div class="modal-section" style="border-color:var(--border-strong);background:var(--gold-soft)">
        <h4>👁️ 现场一眼认出</h4>
        <div style="font-weight:600">${esc(d.quickId)}</div>
      </div>

      <div class="modal-section">
        <h4>🎨 塑像外貌与殿内站位档案</h4>
        <div class="visual-grid">
          <div><strong>常驻殿宇：</strong>${esc(d.hall)}</div>
          <div><strong>常见站位：</strong>${esc(d.position)}</div>
          <div><strong>发型/冠冕：</strong>${esc(d.visual?.hair)}</div>
          <div><strong>服饰装扮：</strong>${esc(d.visual?.dress)}</div>
          <div><strong>标志法器：</strong>${esc((d.visual?.props || []).join('、'))}</div>
          <div><strong>坐骑/底座：</strong>${esc(d.visual?.mount)}</div>
        </div>
      </div>

      <div class="modal-section">
        <h4>📜 人物来历与核心背景</h4>
        <div>${esc(d.bio)}</div>
      </div>

      <div class="modal-section">
        <h4>🎭 必知经典故事与文化彩蛋</h4>
        <div>${esc(d.story)}</div>
      </div>

      <div class="modal-section">
        <h4>⚠️ 防认错提醒</h4>
        <div>${esc(d.confusedWith)}</div>
      </div>

      ${
        relRows
          ? `<div class="modal-section">
               <h4>🕸️ 关联神佛人物（点击直接跳转）</h4>
               <div class="rel-card-list">${relRows}</div>
             </div>`
          : ''
      }
    `;

    $$('[data-jump-deity]', modalBody).forEach((row) => {
      row.addEventListener('click', () => openDeityModal(row.dataset.jumpDeity));
    });

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeDeityModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  function initModal() {
    $('#modalCloseBtn')?.addEventListener('click', closeDeityModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeDeityModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && !modal.hidden) closeDeityModal();
    });
  }

  // =========================================================
  // 9. 手印与礼仪卡片
  // =========================================================
  function initMudras() {
    const grid = $('#mudraGrid');
    grid.innerHTML = mudras
      .map((m) => {
        const isTao = m.tradition === '道教';
        return `
        <article class="mudra-card ${isTao ? 'is-tao' : ''}">
          <div class="mudra-top">
            <div class="mudra-icon">${window.TempleDiagrams.renderMudraSVG(m.id)}</div>
            <div>
              <span class="pill ${isTao ? 'jade' : 'gold'}" style="margin-bottom:4px">${esc(m.tradition)}</span>
              <h3>${esc(m.name)}</h3>
              <div class="mudra-meaning">${esc(m.meaning)}</div>
            </div>
          </div>
          <p>${esc(m.desc)}</p>
          <div class="mudra-seen"><strong>常见于：</strong>${esc(m.seenOn)}</div>
        </article>`;
      })
      .join('');
  }

  // =========================================================
  // 10. 入殿认神 8 题实景小测验
  // =========================================================
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  function renderQuiz() {
    const box = $('#quizContainer');
    if (!box || quizQuestions.length === 0) return;

    if (quizIndex >= quizQuestions.length) {
      const ratio = quizScore / quizQuestions.length;
      const title =
        ratio >= 0.87
          ? '🏆 满殿通晓 · 寺庙道观金牌讲师'
          : ratio >= 0.62
            ? '🏮 古刹行家 · 进殿已经完全不迷路'
            : '🌱 香客入门 · 再刷一遍 10 秒识像器就通关';
      box.innerHTML = `
        <div style="text-align:center;padding:10px 0">
          <div class="pill gold" style="margin-bottom:10px">测验完成</div>
          <h3 style="font-size:24px;margin:6px 0">${title}</h3>
          <p class="muted" style="font-size:15px">本次实景认神得分：<strong>${quizScore} / ${quizQuestions.length}</strong></p>
          <div style="margin-top:18px;display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
            <button class="btn btn-primary" id="quizRestartBtn" type="button">再测一次</button>
            <a class="btn btn-secondary" href="#identifier">打开 10 秒识像器</a>
          </div>
        </div>
      `;
      $('#quizRestartBtn')?.addEventListener('click', () => {
        quizIndex = 0;
        quizScore = 0;
        quizAnswered = false;
        renderQuiz();
      });
      return;
    }

    const q = quizQuestions[quizIndex];
    box.innerHTML = `
      <div class="quiz-progress">
        <span>第 <strong>${quizIndex + 1}</strong> / ${quizQuestions.length} 题</span>
        <span>当前答对：<strong>${quizScore}</strong> 题</span>
      </div>
      <h3 class="quiz-q">${esc(q.q)}</h3>
      <div class="quiz-options">
        ${q.options
          .map(
            (opt, idx) =>
              `<button class="quiz-opt" type="button" data-opt="${idx}">${String.fromCharCode(65 + idx)}. ${esc(opt)}</button>`
          )
          .join('')}
      </div>
      <div class="quiz-explain" id="quizExplain" hidden></div>
      <div style="display:flex;justify-content:flex-end">
        <button class="btn btn-primary" id="quizNextBtn" type="button" hidden>${quizIndex === quizQuestions.length - 1 ? '查看最终评级 →' : '下一题 →'}</button>
      </div>
    `;

    $$('[data-opt]', box).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const chosen = Number(btn.dataset.opt);
        const isRight = chosen === q.answer;
        if (isRight) quizScore += 1;

        $$('[data-opt]', box).forEach((b) => {
          const i = Number(b.dataset.opt);
          b.disabled = true;
          if (i === q.answer) b.classList.add('is-correct');
          else if (i === chosen && !isRight) b.classList.add('is-wrong');
        });

        const exp = $('#quizExplain', box);
        exp.hidden = false;
        exp.innerHTML = `<strong>${isRight ? '✅ 回答正确！' : '❌ 差点就对了！'}</strong> ${esc(q.explain)}`;

        const nextBtn = $('#quizNextBtn', box);
        nextBtn.hidden = false;
        nextBtn.addEventListener('click', () => {
          quizIndex += 1;
          quizAnswered = false;
          renderQuiz();
        });
      });
    });
  }

  // =========================================================
  // Boot
  // =========================================================
  initThemeAndProgress();
  initHero();
  initFloorplan();
  initTriads();
  initRelationGraph();
  initIdentifierAndConfusion();
  initEncyclopedia();
  initModal();
  initMudras();
  renderQuiz();
})();
