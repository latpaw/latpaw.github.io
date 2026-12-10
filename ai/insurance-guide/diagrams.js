// Crisp, theme-aware inline SVG visualizations for the Insurance Guide

window.InsuranceDiagrams = (() => {
  /**
   * 1. Hero 4-Layer Family Protection Pyramid SVG (Interactive Highlight)
   */
  function renderHeroPyramidSVG(activeLayer = 'all') {
    const layers = [
      {
        id: 'wealth',
        y: 18,
        h: 48,
        x1: 112,
        x2: 358,
        x3: 378,
        x4: 92,
        color: '#f59e0b',
        fill: 'rgba(245, 158, 11, 0.24)',
        stroke: '#fbbf24',
        title: 'L4 · 锦上添花（闲钱规划）',
        sub: '储蓄年金 · 分红险 · 家财险'
      },
      {
        id: 'income',
        y: 74,
        h: 52,
        x1: 88,
        x2: 382,
        x3: 404,
        x4: 66,
        color: '#a78bfa',
        fill: 'rgba(167, 139, 250, 0.24)',
        stroke: '#c4b5fd',
        title: 'L3 · 收入与责任护盾',
        sub: '重疾险(停工工资) · 定期寿险(房贷) · 车险'
      },
      {
        id: 'commercial',
        y: 134,
        h: 54,
        x1: 62,
        x2: 408,
        x3: 430,
        x4: 40,
        color: '#38bdf8',
        fill: 'rgba(56, 189, 248, 0.24)',
        stroke: '#7dd3fc',
        title: 'L2 · 百元高杠杆必配层',
        sub: '百万医疗险(20年续保) · 西湖益联保 · 意外险'
      },
      {
        id: 'base',
        y: 196,
        h: 56,
        x1: 36,
        x2: 434,
        x3: 452,
        x4: 18,
        color: '#2dd4bf',
        fill: 'rgba(45, 212, 191, 0.26)',
        stroke: '#5eead4',
        title: 'L1 · 国家基本医保（绝对地基）',
        sub: '职工医保 / 城乡居民医保 · 无门槛终身兜底'
      }
    ];

    const shapes = layers
      .map((l) => {
        const isDim = activeLayer !== 'all' && activeLayer !== l.id;
        const opacity = isDim ? 0.68 : 1;
        const strokeW = activeLayer === l.id ? 2.5 : 1.5;
        const midY = l.y + l.h / 2;
        return `
          <g class="pyr-layer" data-layer="${l.id}" style="cursor:pointer;opacity:${opacity};transition:opacity .22s ease">
            <polygon points="${l.x1},${l.y} ${l.x2},${l.y} ${l.x3},${l.y + l.h} ${l.x4},${l.y + l.h}"
              fill="${l.fill}" stroke="${l.stroke}" stroke-width="${strokeW}" stroke-linejoin="round"/>
            <text x="235" y="${midY - 3}" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">${l.title}</text>
            <text x="235" y="${midY + 14}" text-anchor="middle" fill="#dbe5f2" font-size="10.4">${l.sub}</text>
          </g>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 470 268" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="普通家庭四层保险金字塔配置模型">
        <defs>
          <linearGradient id="pyrBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#111a2c"/>
            <stop offset="100%" stop-color="#0b111d"/>
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="462" height="260" rx="14" fill="url(#pyrBg)" stroke="#23324a" stroke-width="1.2"/>
        ${shapes}
      </svg>
    `;
  }

  /**
   * 2. Dynamic Medical Bill Reimbursement Breakdown SVG (Lab 02)
   */
  function renderMedicalWaterfallSVG(res) {
    // res: { total, medicarePay, xihuPay, millionPay, outOfPocket, ciCash, netBalance }
    const total = Math.max(res.total, 1);
    const barX = 24;
    const barW = 452;
    const barY = 58;
    const barH = 38;

    const segs = [
      { label: '基本医保', val: res.medicarePay, color: '#2dd4bf', textColor: '#042f2e' },
      { label: '西湖益联保', val: res.xihuPay, color: '#38bdf8', textColor: '#082f49' },
      { label: '百万医疗险', val: res.millionPay, color: '#818cf8', textColor: '#1e1b4b' },
      { label: '个人自掏', val: res.outOfPocket, color: '#fb7185', textColor: '#4c0519' }
    ].filter((s) => s.val > 0);

    let cursorX = barX;
    const barRects = segs
      .map((s) => {
        const w = Math.max(4, (s.val / total) * barW);
        const rx = cursorX;
        cursorX += w;
        const pct = Math.round((s.val / total) * 100);
        const showInnerText = w >= 54;
        return `
          <rect x="${rx.toFixed(1)}" y="${barY}" width="${w.toFixed(1)}" height="${barH}" fill="${s.color}"/>
          ${
            showInnerText
              ? `<text x="${(rx + w / 2).toFixed(1)}" y="${barY + 23}" text-anchor="middle" fill="${s.textColor}" font-size="10.5" font-weight="700">${pct}%</text>`
              : ''
          }
        `;
      })
      .join('');

    // Legend row
    const legendItems = [
      { label: '基本医保报销', val: res.medicarePay, color: '#2dd4bf' },
      { label: '西湖益联保', val: res.xihuPay, color: '#38bdf8' },
      { label: '百万医疗险', val: res.millionPay, color: '#818cf8' },
      { label: '医院账单自掏', val: res.outOfPocket, color: '#fb7185' }
    ];

    const legendSvg = legendItems
      .map((item, idx) => {
        const lx = 24 + idx * 114;
        return `
          <g transform="translate(${lx}, 114)">
            <rect x="0" y="0" width="9" height="9" rx="2.5" fill="${item.color}"/>
            <text x="14" y="8.5" fill="#94a3b8" font-size="9.5">${item.label}</text>
            <text x="0" y="26" fill="#f8fafc" font-size="12.5" font-weight="700" font-family="SF Mono, monospace">¥${Math.round(item.val).toLocaleString()}</text>
          </g>
        `;
      })
      .join('');

    // Critical Illness overlay bar if ciCash > 0
    const ciSection =
      res.ciCash > 0
        ? `
          <rect x="24" y="160" width="452" height="44" rx="10" fill="rgba(245, 158, 11, 0.14)" stroke="#f59e0b" stroke-width="1.2"/>
          <text x="38" y="178" fill="#fde68a" font-size="10.5" font-weight="700">💰 重疾险触发（定额给付，与医疗报销完美叠加）</text>
          <text x="38" y="195" fill="#cbd5e1" font-size="10">直接赔付现金 ¥${res.ciCash.toLocaleString()} → 抵扣自掏后，净结余 <tspan fill="#34d399" font-weight="700">¥${Math.round(res.ciCash - res.outOfPocket).toLocaleString()}</tspan> 用于康复与 3~5 年生活费！</text>
        `
        : `
          <rect x="24" y="160" width="452" height="44" rx="10" fill="rgba(148, 163, 184, 0.08)" stroke="#334155" stroke-width="1"/>
          <text x="38" y="179" fill="#94a3b8" font-size="10.5" font-weight="600">💡 提示：目前未触发/未勾选重疾险给付现金</text>
          <text x="38" y="195" fill="#64748b" font-size="9.8">若生大病停工 2~3 年没收入，即便医院账单报完了，房贷和生活费仍需靠重疾险或家庭存款兜底。</text>
        `;

    return `
      <svg viewBox="0 0 500 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="医疗账单分摊与报销结构图">
        <rect x="6" y="6" width="488" height="208" rx="14" fill="#0d1422" stroke="#23324a" stroke-width="1.2"/>
        <text x="24" y="34" fill="#cbd5e1" font-size="11.5" font-weight="700">总医疗账单：¥${Math.round(res.total).toLocaleString()}</text>
        <text x="476" y="34" text-anchor="end" fill="#5eead4" font-size="10.5" font-family="SF Mono, monospace">综合报销率 ${Math.round(((total - res.outOfPocket) / total) * 100)}%</text>
        <clipPath id="medBarClip">
          <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="8"/>
        </clipPath>
        <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="8" fill="#1e293b"/>
        <g clip-path="url(#medBarClip)">
          ${barRects}
        </g>
        ${legendSvg}
        ${ciSection}
      </svg>
    `;
  }

  /**
   * 3. Car Insurance Coverage Zone Diagram SVG (Section 06)
   */
  function renderCarCoverageSVG(isEv = false) {
    return `
      <svg viewBox="0 0 520 226" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="车险核心保障分工示意图">
        <rect x="6" y="6" width="508" height="214" rx="14" fill="#0d1422" stroke="#23324a" stroke-width="1.2"/>
        <!-- Road strip -->
        <rect x="20" y="138" width="480" height="44" rx="8" fill="#172033" stroke="#263449"/>
        <line x1="34" y1="160" x2="486" y2="160" stroke="#475569" stroke-width="1.6" stroke-dasharray="10 8"/>

        <!-- Own Car (Left) -->
        <g transform="translate(46, 114)">
          <rect x="0" y="14" width="112" height="32" rx="9" fill="${isEv ? '#0ea5e9' : '#3b82f6'}" stroke="#bae6fd" stroke-width="1.2"/>
          <path d="M22 14 L34 2 L80 2 L94 14 Z" fill="${isEv ? '#38bdf8' : '#60a5fa'}" stroke="#bae6fd" stroke-width="1.2"/>
          <circle cx="26" cy="46" r="9" fill="#0f172a" stroke="#94a3b8" stroke-width="2.2"/>
          <circle cx="86" cy="46" r="9" fill="#0f172a" stroke="#94a3b8" stroke-width="2.2"/>
          <text x="56" y="34" text-anchor="middle" fill="#082f49" font-size="10" font-weight="800">${isEv ? '⚡ 我的新能源车' : '我的爱车'}</text>
        </g>

        <!-- Impact burst -->
        <g transform="translate(206, 128)">
          <polygon points="0,-16 5,-5 16,-4 7,3 11,14 0,7 -11,14 -7,3 -16,-4 -5,-5" fill="#fb7185" opacity="0.88"/>
        </g>

        <!-- Other Party Car + Pedestrian (Right) -->
        <g transform="translate(256, 116)">
          <rect x="0" y="12" width="106" height="30" rx="8" fill="#f59e0b" stroke="#fde68a" stroke-width="1.2"/>
          <path d="M18 12 L30 2 L76 2 L88 12 Z" fill="#fbbf24" stroke="#fde68a" stroke-width="1.2"/>
          <circle cx="24" cy="42" r="8.5" fill="#0f172a" stroke="#cbd5e1" stroke-width="2"/>
          <circle cx="82" cy="42" r="8.5" fill="#0f172a" stroke="#cbd5e1" stroke-width="2"/>
          <text x="53" y="31" text-anchor="middle" fill="#451a03" font-size="10" font-weight="800">对方豪车/财物</text>
        </g>
        <g transform="translate(418, 108)">
          <circle cx="16" cy="12" r="8" fill="#f43f5e"/>
          <rect x="8" y="23" width="16" height="24" rx="5" fill="#fb7185"/>
          <text x="16" y="61" text-anchor="middle" fill="#fda4af" font-size="9.5" font-weight="700">对方伤者</text>
        </g>

        <!-- Top Callout Boxes -->
        <g transform="translate(24, 20)">
          <rect x="0" y="0" width="164" height="66" rx="10" fill="rgba(56, 189, 248, 0.14)" stroke="#38bdf8" stroke-width="1.2"/>
          <text x="12" y="21" fill="#7dd3fc" font-size="11" font-weight="700">① 车损险（保自己车）</text>
          <text x="12" y="38" fill="#cbd5e1" font-size="9.2">${isEv ? '含三电系统/停放充电起火' : '已打包盗抢/玻璃/自燃/涉水'}</text>
          <text x="12" y="53" fill="#94a3b8" font-size="9">自带不计免赔 + 找不到第三方</text>
          <line x1="78" y1="66" x2="78" y2="92" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="3 2"/>
        </g>

        <g transform="translate(202, 20)">
          <rect x="0" y="0" width="294" height="66" rx="10" fill="rgba(245, 158, 11, 0.14)" stroke="#f59e0b" stroke-width="1.2"/>
          <text x="12" y="21" fill="#fde68a" font-size="11" font-weight="700">② 交强险 + 商业三者险（200~300万）+ 医保外用药</text>
          <text x="12" y="38" fill="#cbd5e1" font-size="9.2">交强险先赔（财损仅2000/人伤20万）→ 超出部分由三者险兜底！</text>
          <text x="12" y="53" fill="#fda4af" font-size="9">★ 几十元加购「医保外用药险」：对方用进口钢板/自费药也能报！</text>
          <line x1="120" y1="66" x2="120" y2="92" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="3 2"/>
          <line x1="232" y1="66" x2="232" y2="88" stroke="#fb7185" stroke-width="1.2" stroke-dasharray="3 2"/>
        </g>

        <text x="24" y="206" fill="#94a3b8" font-size="9.4">💡 记住：车内坐着自己家人/朋友，走的是「车上人员险」或更划算的「驾乘意外险」，不属于三者险！</text>
      </svg>
    `;
  }

  return {
    renderHeroPyramidSVG,
    renderMedicalWaterfallSVG,
    renderCarCoverageSVG
  };
})();
