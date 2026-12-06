// 佛道神仙图谱与入殿看懂指南 · SVG 视觉图解生成器
// 包含：Hero 佛道双境图、可点击殿宇中轴线平面图、可点击神仙关系图谱、手印与拱手礼示意图

window.TempleDiagrams = (() => {
  // 1. Hero 视觉主图：佛道双境 · 殿宇与宇宙象征
  function renderHeroSVG() {
    return `
    <svg class="hero-svg" viewBox="0 0 540 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="佛教寺院与道教宫观双境意象图">
      <defs>
        <radialGradient id="glowGold" cx="28%" cy="46%" r="42%">
          <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="glowJade" cx="72%" cy="46%" r="42%">
          <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.30"/>
          <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="goldLine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fbbf24"/>
          <stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
        <linearGradient id="jadeLine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#5eead4"/>
          <stop offset="100%" stop-color="#0d9488"/>
        </linearGradient>
      </defs>

      <!-- 背景微光 -->
      <rect width="540" height="330" rx="16" fill="var(--svg-bg, #131110)"/>
      <rect width="540" height="330" rx="16" fill="url(#glowGold)"/>
      <rect width="540" height="330" rx="16" fill="url(#glowJade)"/>

      <!-- 细密星纬参考线 -->
      <g stroke="var(--svg-grid, rgba(255,255,255,0.06))" stroke-width="1" fill="none">
        <line x1="270" y1="22" x2="270" y2="308" stroke-dasharray="4 4"/>
        <circle cx="148" cy="148" r="96"/>
        <circle cx="148" cy="148" r="70" stroke-dasharray="3 5"/>
        <circle cx="392" cy="148" r="96"/>
        <circle cx="392" cy="148" r="70" stroke-dasharray="3 5"/>
      </g>

      <!-- 左侧：佛教 · 莲华与法轮意象 -->
      <g transform="translate(148,148)">
        <!-- 背光圆环 -->
        <circle r="54" fill="rgba(245,158,11,0.08)" stroke="url(#goldLine)" stroke-width="1.6"/>
        <!-- 八瓣莲花 -->
        <g fill="rgba(251,191,36,0.16)" stroke="#fbbf24" stroke-width="1.4">
          <path d="M0,-44 C12,-28 12,-10 0,0 C-12,-10 -12,-28 0,-44 Z"/>
          <path d="M0,-44 C12,-28 12,-10 0,0 C-12,-10 -12,-28 0,-44 Z" transform="rotate(45)"/>
          <path d="M0,-44 C12,-28 12,-10 0,0 C-12,-10 -12,-28 0,-44 Z" transform="rotate(90)"/>
          <path d="M0,-44 C12,-28 12,-10 0,0 C-12,-10 -12,-28 0,-44 Z" transform="rotate(135)"/>
          <path d="M0,-44 C12,-28 12,-10 0,0 C-12,-10 -12,-28 0,-44 Z" transform="rotate(180)"/>
          <path d="M0,-44 C12,-28 12,-10 0,0 C-12,-10 -12,-28 0,-44 Z" transform="rotate(225)"/>
          <path d="M0,-44 C12,-28 12,-10 0,0 C-12,-10 -12,-28 0,-44 Z" transform="rotate(270)"/>
          <path d="M0,-44 C12,-28 12,-10 0,0 C-12,-10 -12,-28 0,-44 Z" transform="rotate(315)"/>
        </g>
        <!-- 法轮核心 -->
        <circle r="15" fill="var(--svg-bg, #131110)" stroke="#fbbf24" stroke-width="2"/>
        <circle r="5" fill="#fbbf24"/>
      </g>

      <!-- 左侧底部：佛教大殿剪影与标签 -->
      <g transform="translate(148,248)" text-anchor="middle">
        <path d="M-54,10 L-44,-4 L44,-4 L54,10 Z M-36,-4 L-26,-16 L26,-16 L36,-4 Z" fill="rgba(251,191,36,0.18)" stroke="#f59e0b" stroke-width="1.3"/>
        <line x1="-58" y1="12" x2="58" y2="12" stroke="#f59e0b" stroke-width="1.5"/>
        <text y="34" fill="var(--svg-text, #f5efe6)" font-size="14" font-weight="700" letter-spacing="2">汉传佛教寺院</text>
        <text y="52" fill="var(--svg-muted, #a89f91)" font-size="11">佛 · 菩萨 · 罗汉 · 护法天王</text>
      </g>

      <!-- 右侧：道教 · 太极与八卦意象 -->
      <g transform="translate(392,148)">
        <!-- 八卦外框八边形 -->
        <polygon points="0,-58 41,-41 58,0 41,41 0,58 -41,41 -58,0 -41,-41" fill="rgba(45,212,191,0.06)" stroke="url(#jadeLine)" stroke-width="1.5"/>
        <!-- 太极阴阳鱼 -->
        <circle r="34" fill="var(--svg-bg, #131110)" stroke="#2dd4bf" stroke-width="1.8"/>
        <path d="M0,-34 A34,34 0 0,1 0,34 A17,17 0 0,1 0,0 A17,17 0 0,0 0,-34 Z" fill="rgba(45,212,191,0.78)"/>
        <circle cx="0" cy="-17" r="4.5" fill="var(--svg-bg, #131110)"/>
        <circle cx="0" cy="17" r="4.5" fill="#2dd4bf"/>
      </g>

      <!-- 右侧底部：道教宫观剪影与标签 -->
      <g transform="translate(392,248)" text-anchor="middle">
        <path d="M-50,10 L-40,-2 L40,-2 L50,10 Z M-28,-2 L-22,-14 L22,-14 L28,-2 Z M-12,-14 L0,-24 L12,-14 Z" fill="rgba(45,212,191,0.16)" stroke="#2dd4bf" stroke-width="1.3"/>
        <line x1="-58" y1="12" x2="58" y2="12" stroke="#2dd4bf" stroke-width="1.5"/>
        <text y="34" fill="var(--svg-text, #f5efe6)" font-size="14" font-weight="700" letter-spacing="2">道教宫观洞天</text>
        <text y="52" fill="var(--svg-muted, #a89f91)" font-size="11">三清 · 四御 · 雷部 · 仙真福神</text>
      </g>

      <!-- 中央交汇徽记 -->
      <g transform="translate(270,148)">
        <rect x="-34" y="-17" width="68" height="34" rx="17" fill="var(--svg-pill, #231d19)" stroke="#e11d48" stroke-width="1.4"/>
        <text y="4" text-anchor="middle" fill="#fda4af" font-size="11.5" font-weight="700">三教合流</text>
      </g>

      <!-- 顶部小标 -->
      <text x="20" y="28" fill="#fbbf24" font-size="10.5" font-weight="600" letter-spacing="1.5">BUDDHISM · 觉悟解脱</text>
      <text x="520" y="28" text-anchor="end" fill="#5eead4" font-size="10.5" font-weight="600" letter-spacing="1.5">TAOISM · 仙道贵生</text>
    </svg>`;
  }

  // 2. 交互式殿宇中轴线平面导览 SVG
  function renderFloorplanSVG(mode, activeHallId) {
    const isBud = mode === 'buddhism';
    const accent = isBud ? '#f59e0b' : '#14b8a6';
    const accentSoft = isBud ? 'rgba(245,158,11,0.18)' : 'rgba(20,184,166,0.18)';

    // 从下（南·山门入口）往（北·最高大殿）排布，顶部留足 42px 给方位标题
    const items = isBud
      ? [
          { id: 'b-cangjing', x: 115, y: 44, w: 230, h: 48, title: '法堂 · 藏经楼', sub: '毗卢遮那佛 / 珍藏佛经' },
          { id: 'b-daxiong', x: 92, y: 120, w: 276, h: 74, title: '大雄宝殿（核心C位）', sub: '三世佛/华严三圣 · 两侧十八罗汉 · 背后海岛观音', core: true },
          { id: 'b-side-east', x: 20, y: 132, w: 62, h: 118, title: '东配殿', sub: '伽蓝/观音', vertical: true },
          { id: 'b-side-east', x: 378, y: 132, w: 62, h: 118, title: '西配殿', sub: '祖师/地藏', vertical: true, mirror: true },
          { id: 'b-tianwang', x: 115, y: 224, w: 230, h: 64, title: '天王殿（迎客安保）', sub: '正面弥勒 · 背面韦驮 · 两侧四大天王' },
          { id: 'b-shanmen', x: 145, y: 316, w: 170, h: 46, title: '山门殿（三门）', sub: '左右哼哈二将' }
        ]
      : [
          { id: 't-sanqing', x: 92, y: 44, w: 276, h: 66, title: '三清殿 / 三清阁（至高圣殿）', sub: '中元始 · 神左灵宝 · 神右道德天尊', core: true },
          { id: 't-yuhuang', x: 108, y: 134, w: 244, h: 64, title: '玉皇殿 / 四御殿', sub: '玉皇大帝 · 四御 · 三官大帝' },
          { id: 't-side', x: 20, y: 134, w: 72, h: 126, title: '东厢配殿', sub: '财神/文昌', vertical: true },
          { id: 't-side', x: 368, y: 134, w: 72, h: 126, title: '西厢配殿', sub: '太岁/吕祖', vertical: true, mirror: true },
          { id: 't-lingguan', x: 125, y: 226, w: 210, h: 60, title: '灵官殿（镇山门）', sub: '红脸三眼王灵官 · 四大元帅' },
          { id: 't-shanmen', x: 145, y: 314, w: 170, h: 48, title: '山门 / 棂星牌坊', sub: '青龙白虎彩绘门神' }
        ];

    const blocksHtml = items
      .map((item) => {
        const isActive = item.id === activeHallId;
        const fill = isActive ? accentSoft : 'var(--svg-card, rgba(255,255,255,0.04))';
        const stroke = isActive ? accent : item.core ? 'rgba(225,29,72,0.55)' : 'var(--svg-border, rgba(255,255,255,0.15))';
        const sw = isActive ? 2.4 : 1.4;
        const cx = item.x + item.w / 2;
        const cy = item.y + item.h / 2;

        if (item.vertical) {
          return `
          <g class="fp-hall ${isActive ? 'is-active' : ''}" data-hall-id="${item.id}" role="button" tabindex="0">
            <rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
            <text x="${cx}" y="${cy - 8}" text-anchor="middle" fill="var(--svg-text, #f5efe6)" font-size="12" font-weight="700">${item.title}</text>
            <text x="${cx}" y="${cy + 12}" text-anchor="middle" fill="var(--svg-muted, #a89f91)" font-size="10">${item.sub}</text>
          </g>`;
        }

        return `
        <g class="fp-hall ${isActive ? 'is-active' : ''}" data-hall-id="${item.id}" role="button" tabindex="0">
          <rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
          ${isActive ? `<rect x="${item.x + 4}" y="${item.y + 4}" width="${item.w - 8}" height="${item.h - 8}" rx="8" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-dasharray="4 3"/>` : ''}
          <text x="${cx}" y="${cy - 5}" text-anchor="middle" fill="var(--svg-text, #f5efe6)" font-size="${item.core ? 14 : 13}" font-weight="700">${item.title}</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="var(--svg-muted, #a89f91)" font-size="10.5">${item.sub}</text>
        </g>`;
      })
      .join('');

    return `
    <svg class="floorplan-svg" viewBox="0 0 460 412" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${isBud ? '佛教寺院中轴线交互平面图' : '道教宫观中轴线交互平面图'}">
      <rect width="460" height="412" rx="16" fill="var(--svg-bg, #131110)"/>

      <!-- 坐北朝南中轴步道 -->
      <line x1="230" y1="92" x2="230" y2="378" stroke="${accent}" stroke-opacity="0.32" stroke-width="2" stroke-dasharray="5 4"/>

      <!-- 方向箭头（由南向北步入） -->
      <g fill="${accent}" opacity="0.75">
        <polygon points="230,296 224,307 236,307"/>
        <polygon points="230,203 224,214 236,214"/>
        <polygon points="230,108 224,119 236,119"/>
      </g>

      <!-- 方位标识 -->
      <text x="20" y="24" fill="var(--svg-muted, #a89f91)" font-size="11" font-weight="600">↑ 北 · 后殿（神格最高/最深处）</text>
      <text x="440" y="24" text-anchor="end" fill="${accent}" font-size="11" font-weight="600">点击任意殿宇查看塑像</text>

      ${blocksHtml}

      <!-- 底部入口提示 -->
      <g transform="translate(230,388)">
        <rect x="-86" y="-12" width="172" height="24" rx="12" fill="var(--svg-pill, #231d19)" stroke="${accent}" stroke-opacity="0.5"/>
        <text y="4" text-anchor="middle" fill="${accent}" font-size="11" font-weight="700">▲ 游客从此处（南门）步入</text>
      </g>
    </svg>`;
  }

  // 3. 交互式神仙关系网络图谱 SVG
  function renderRelationGraphSVG(mode, selectedId) {
    const graph = window.RELATION_GRAPHS[mode] || window.RELATION_GRAPHS.buddhism;
    const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));

    const groupColors = {
      buddha: { fill: 'rgba(245,158,11,0.18)', stroke: '#f59e0b', text: '#fcd34d' },
      bodhisattva: { fill: 'rgba(244,63,94,0.16)', stroke: '#fb7185', text: '#fda4af' },
      arhat: { fill: 'rgba(168,85,247,0.16)', stroke: '#c084fc', text: '#e9d5ff' },
      guardian: { fill: 'rgba(234,88,12,0.18)', stroke: '#fb923c', text: '#fed7aa' },
      sanqing: { fill: 'rgba(20,184,166,0.20)', stroke: '#2dd4bf', text: '#99f6e4' },
      siyu: { fill: 'rgba(56,189,248,0.18)', stroke: '#38bdf8', text: '#bae6fd' },
      tianzun: { fill: 'rgba(99,102,241,0.18)', stroke: '#818cf8', text: '#c7d2fe' },
      'tao-guardian': { fill: 'rgba(239,68,68,0.18)', stroke: '#f87171', text: '#fecaca' },
      immortal: { fill: 'rgba(16,185,129,0.18)', stroke: '#34d399', text: '#a7f3d0' },
      folk: { fill: 'rgba(234,179,8,0.16)', stroke: '#facc15', text: '#fef08a' },
      crossover: { fill: 'rgba(225,29,72,0.22)', stroke: '#f43f5e', text: '#fecdd3' }
    };

    // 计算与选中节点直接相连的节点与边
    const connectedIds = new Set();
    if (selectedId) {
      connectedIds.add(selectedId);
      graph.edges.forEach((e) => {
        if (e.from === selectedId) connectedIds.add(e.to);
        if (e.to === selectedId) connectedIds.add(e.from);
      });
    }

    const edgeLabels = [];
    const edgesHtml = graph.edges
      .map((e) => {
        const a = nodeMap.get(e.from);
        const b = nodeMap.get(e.to);
        if (!a || !b) return '';
        const isHit = selectedId && (e.from === selectedId || e.to === selectedId);
        const dimmed = selectedId && !isHit;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const cx = mx - dy * 0.08;
        const cy = my + dx * 0.08;
        if (isHit) {
          // 二次贝塞尔中点精确坐标，放在最顶层避免被节点遮挡
          const lx = 0.25 * a.x + 0.5 * cx + 0.25 * b.x;
          const ly = 0.25 * a.y + 0.5 * cy + 0.25 * b.y;
          const pillW = Math.max(66, e.label.length * 10.5 + 14);
          edgeLabels.push(`
            <g class="rg-edge-label" pointer-events="none">
              <rect x="${lx - pillW / 2}" y="${ly - 10}" width="${pillW}" height="20" rx="10" fill="var(--svg-bg, #131110)" stroke="var(--gold, #f59e0b)" stroke-width="1.2"/>
              <text x="${lx}" y="${ly + 3.5}" text-anchor="middle" fill="var(--gold, #f59e0b)" font-size="10" font-weight="700">${e.label}</text>
            </g>`);
        }
        return `
        <g class="rg-edge ${isHit ? 'is-hit' : ''} ${dimmed ? 'is-dim' : ''}">
          <path d="M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}" fill="none"
            stroke="${isHit ? 'var(--gold, #f59e0b)' : 'var(--svg-edge, rgba(255,255,255,0.2))'}"
            stroke-width="${isHit ? 2.4 : 1.25}"/>
        </g>`;
      })
      .join('');

    const nodesHtml = graph.nodes
      .map((n) => {
        const c = groupColors[n.group] || groupColors.buddha;
        const isSelected = n.id === selectedId;
        const isNeighbor = selectedId && connectedIds.has(n.id) && !isSelected;
        const isDimmed = selectedId && !connectedIds.has(n.id);
        const w = n.major ? 142 : 124;
        const h = 42;
        return `
        <g class="rg-node ${isSelected ? 'is-selected' : ''} ${isNeighbor ? 'is-neighbor' : ''} ${isDimmed ? 'is-dim' : ''}"
           data-node-id="${n.id}" transform="translate(${n.x},${n.y})" role="button" tabindex="0">
          ${isSelected ? `<rect x="${-w / 2 - 5}" y="${-h / 2 - 5}" width="${w + 10}" height="${h + 10}" rx="15" fill="none" stroke="${c.stroke}" stroke-width="2" stroke-opacity="0.6"/>` : ''}
          <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="11"
            fill="${isSelected ? c.stroke : 'var(--svg-node-bg, #1b1715)'}"
            stroke="${c.stroke}" stroke-width="${isSelected ? 2.2 : 1.5}"/>
          <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="11" fill="${isSelected ? 'rgba(0,0,0,0.18)' : c.fill}"/>
          <text y="-3" text-anchor="middle" fill="${isSelected ? '#111' : 'var(--svg-text, #f5efe6)'}" font-size="11.5" font-weight="700">${n.label}</text>
          <text y="12" text-anchor="middle" fill="${isSelected ? '#222' : 'var(--svg-muted, #a89f91)'}" font-size="9.5">${n.sub}</text>
        </g>`;
      })
      .join('');

    // 分层浅色横带提示（标题上方与首行节点之间留足净空）
    const bands =
      mode === 'buddhism'
        ? [
            { y: 16, h: 192, label: '第一层 · 诸佛（彻底觉悟）' },
            { y: 218, h: 194, label: '第二层 · 菩萨（大愿救度）' },
            { y: 422, h: 168, label: '第三/四层 · 弟子罗汉 & 护法天王' }
          ]
        : mode === 'taoism'
          ? [
              { y: 16, h: 108, label: '最高道统 · 三清境' },
              { y: 136, h: 218, label: '天庭行政与护法部司 · 玉帝/四御/三官/星斗/护法' },
              { y: 368, h: 222, label: '人间仙祖与百业福神 · 财神/文昌/八仙/太岁' }
            ]
          : [
              { y: 20, h: 112, label: '慈悲救苦 · 镜像同源' },
              { y: 146, h: 254, label: '护法门面 & 三教顶流 & 幽冥合流' },
              { y: 414, h: 176, label: '学业 / 健康 / 文学封神跨界' }
            ];

    const bandsHtml = bands
      .map(
        (b) => `
      <rect x="14" y="${b.y}" width="872" height="${b.h}" rx="12" fill="var(--svg-band, rgba(255,255,255,0.02))" stroke="var(--svg-grid, rgba(255,255,255,0.05))" stroke-dasharray="4 4"/>
      <text x="26" y="${b.y + 18}" fill="var(--svg-muted, #948b7e)" font-size="10.5" font-weight="600">${b.label}</text>`
      )
      .join('');

    return `
    <svg class="relation-svg" viewBox="0 0 900 606" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${graph.title}">
      <rect width="900" height="606" rx="16" fill="var(--svg-bg, #131110)"/>
      ${bandsHtml}
      ${edgesHtml}
      ${nodesHtml}
      ${edgeLabels.join('')}
    </svg>`;
  }

  // 4. 手印与道教子午诀矢量图标
  function renderMudraSVG(id) {
    const stroke = 'currentColor';
    const icons = {
      dhyana: `
        <svg viewBox="0 0 80 80" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 50 C16 64, 64 64, 68 50"/>
          <path d="M18 44 C26 56, 54 56, 62 44"/>
          <path d="M24 44 C28 36, 36 36, 40 42 C44 36, 52 36, 56 44"/>
          <circle cx="40" cy="40" r="2.6" fill="currentColor"/>
          <path d="M16 68 Q40 74 64 68" stroke-dasharray="3 3" opacity="0.5"/>
        </svg>`,
      bhumisparsha: `
        <svg viewBox="0 0 80 80" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M36 14 L36 38 L24 56 M36 38 L34 60 M42 38 L44 60 M48 38 L54 55"/>
          <path d="M30 22 C30 14, 50 14, 50 24 L50 38"/>
          <line x1="14" y1="66" x2="66" y2="66" stroke-width="2.5"/>
          <path d="M22 66 L18 72 M40 66 L40 73 M58 66 L62 72" opacity="0.55"/>
        </svg>`,
      abhaya: `
        <svg viewBox="0 0 80 80" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M28 66 L28 46 L22 36 C20 32, 24 28, 28 32 L30 36 L30 18 C30 14, 36 14, 36 18 L36 34 L38 14 C38 10, 44 10, 44 14 L44 34 L46 16 C46 12, 52 12, 52 16 L52 36 L54 22 C54 18, 60 18, 60 23 L58 48 C58 58, 50 66, 40 66 Z"/>
          <circle cx="42" cy="46" r="5" stroke-dasharray="2 2" opacity="0.65"/>
        </svg>`,
      varada: `
        <svg viewBox="0 0 80 80" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M28 14 L28 34 L22 44 C20 48, 24 52, 28 48 L30 44 L30 62 C30 66, 36 66, 36 62 L36 46 L38 66 C38 70, 44 70, 44 66 L44 46 L46 64 C46 68, 52 68, 52 64 L52 44 L54 58 C54 62, 60 62, 60 57 L58 32 C58 22, 50 14, 40 14 Z"/>
          <circle cx="42" cy="34" r="4.5" opacity="0.6"/>
        </svg>`,
      vitarka: `
        <svg viewBox="0 0 80 80" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="34" cy="36" r="7"/>
          <path d="M27 38 C23 48, 28 64, 42 64 C54 64, 58 54, 58 44 L58 24 C58 20, 52 20, 52 24 L52 38 L50 16 C50 12, 44 12, 44 16 L44 36 L42 15 C42 11, 36 11, 36 15 L36 29"/>
        </svg>`,
      ziwu: `
        <svg viewBox="0 0 80 80" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="40" cy="40" r="22"/>
          <path d="M40 18 A22 22 0 0 1 40 62 A11 11 0 0 1 40 40 A11 11 0 0 0 40 18 Z" fill="currentColor" fill-opacity="0.18"/>
          <circle cx="40" cy="29" r="3" fill="currentColor"/>
          <circle cx="40" cy="51" r="3"/>
          <path d="M14 48 C18 62, 28 68, 40 68 C52 68, 62 62, 66 48" stroke-dasharray="3 3" opacity="0.55"/>
        </svg>`
    };
    return icons[id] || icons.dhyana;
  }

  return {
    renderHeroSVG,
    renderFloorplanSVG,
    renderRelationGraphSVG,
    renderMudraSVG
  };
})();
