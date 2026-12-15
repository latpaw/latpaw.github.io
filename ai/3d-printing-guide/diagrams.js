// Crisp inline SVG renderers for the Personal 3D Printing Guide

window.PrintDiagrams = (() => {
  /**
   * 1. Hero Desktop FDM Printer + 4-Color AMS Unit Illustration
   */
  function renderHeroPrinterSVG() {
    return `
      <svg viewBox="0 0 470 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="个人桌面FDM 3D打印机与4色自动换料系统示意">
        <defs>
          <linearGradient id="bedGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
          <linearGradient id="frameGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#475569"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
          <radialGradient id="nozzleHeat" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.85"/>
            <stop offset="60%" stop-color="#f97316" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Desk surface -->
        <rect x="12" y="12" width="446" height="276" rx="14" fill="#0f172a" stroke="#24334b" stroke-width="1.4"/>
        <line x1="24" y1="256" x2="446" y2="256" stroke="#334155" stroke-width="2"/>

        <!-- Left: 4-Spool Multi-Color AMS Unit -->
        <g transform="translate(30, 82)">
          <rect x="0" y="72" width="124" height="96" rx="10" fill="#172033" stroke="#475569" stroke-width="1.3"/>
          <!-- 4 Filament Spools -->
          <rect x="10" y="18" width="22" height="64" rx="5" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.2"/>
          <rect x="38" y="18" width="22" height="64" rx="5" fill="#f472b6" stroke="#fbcfe8" stroke-width="1.2"/>
          <rect x="66" y="18" width="22" height="64" rx="5" fill="#fbbf24" stroke="#fef08a" stroke-width="1.2"/>
          <rect x="94" y="18" width="22" height="64" rx="5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
          <!-- Spool rims -->
          <line x1="21" y1="22" x2="21" y2="78" stroke="#0284c7" stroke-width="2" opacity="0.5"/>
          <line x1="49" y1="22" x2="49" y2="78" stroke="#be185d" stroke-width="2" opacity="0.5"/>
          <line x1="77" y1="22" x2="77" y2="78" stroke="#b45309" stroke-width="2" opacity="0.5"/>
          <line x1="105" y1="22" x2="105" y2="78" stroke="#94a3b8" stroke-width="2" opacity="0.5"/>
          <!-- Status LEDs -->
          <circle cx="21" cy="100" r="3" fill="#34d399"/>
          <circle cx="49" cy="100" r="3" fill="#475569"/>
          <circle cx="77" cy="100" r="3" fill="#475569"/>
          <circle cx="105" cy="100" r="3" fill="#475569"/>
          <text x="62" y="128" text-anchor="middle" fill="#cbd5e1" font-family="SF Mono, monospace" font-size="10" font-weight="700">AMS / 4色供料</text>
          <text x="62" y="145" text-anchor="middle" fill="#64748b" font-size="9.5">自动切换 · 防潮密封</text>
        </g>

        <!-- 4 PTFE Bowden Tubes curving into printhead -->
        <g fill="none" stroke-width="2.2" opacity="0.88">
          <path d="M51 100 C51 42 238 30 282 106" stroke="#38bdf8"/>
          <path d="M79 100 C79 48 244 36 286 106" stroke="#f472b6" opacity="0.65"/>
          <path d="M107 100 C107 54 250 42 290 106" stroke="#fbbf24" opacity="0.65"/>
          <path d="M135 100 C135 60 256 48 294 106" stroke="#e2e8f0" opacity="0.55"/>
        </g>

        <!-- Right: Modern Desktop Printer Gantry -->
        <g transform="translate(184, 52)">
          <!-- Vertical Z Pillars -->
          <rect x="14" y="10" width="16" height="190" rx="4" fill="url(#frameGrad)" stroke="#64748b"/>
          <rect x="218" y="10" width="16" height="190" rx="4" fill="url(#frameGrad)" stroke="#64748b"/>
          <!-- Top crossbar -->
          <rect x="12" y="4" width="224" height="14" rx="4" fill="#334155" stroke="#64748b"/>
          <!-- X-axis linear rail -->
          <rect x="22" y="64" width="204" height="16" rx="3" fill="#1e293b" stroke="#94a3b8"/>
          <line x1="26" y1="72" x2="222" y2="72" stroke="#38bdf8" stroke-width="1.5" opacity="0.6"/>

          <!-- Printhead / Toolhead -->
          <g transform="translate(80, 50)">
            <rect x="0" y="0" width="52" height="54" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
            <circle cx="26" cy="24" r="13" fill="#0f172a" stroke="#64748b"/>
            <circle cx="26" cy="24" r="4" fill="#38bdf8"/>
            <!-- Hotend nozzle -->
            <path d="M21 54 L31 54 L28 66 L24 66 Z" fill="#f59e0b" stroke="#fde68a"/>
            <circle cx="26" cy="68" r="16" fill="url(#nozzleHeat)"/>
          </g>

          <!-- Printed Multi-Color Custom Object sitting on PEI Plate -->
          <g transform="translate(66, 118)">
            <!-- Base layer (White/Cyan/Pink striped custom desk gadget) -->
            <rect x="6" y="42" width="104" height="22" rx="4" fill="#e2e8f0" stroke="#94a3b8"/>
            <rect x="14" y="22" width="88" height="20" rx="3" fill="#38bdf8" stroke="#7dd3fc"/>
            <rect x="24" y="4" width="68" height="18" rx="3" fill="#f472b6" stroke="#fbcfe8"/>
            <!-- Layer striations -->
            <g stroke="#0f172a" stroke-width="0.8" opacity="0.25">
              <line x1="8" y1="50" x2="108" y2="50"/>
              <line x1="8" y1="57" x2="108" y2="57"/>
              <line x1="16" y1="30" x2="100" y2="30"/>
              <line x1="16" y1="36" x2="100" y2="36"/>
              <line x1="26" y1="11" x2="90" y2="11"/>
            </g>
          </g>

          <!-- Textured PEI Build Plate -->
          <rect x="28" y="182" width="192" height="10" rx="3" fill="#d97706" stroke="#fde68a" stroke-width="1.1"/>
          <rect x="8" y="192" width="232" height="16" rx="5" fill="url(#bedGrad)" stroke="#64748b"/>
          <text x="124" y="203" text-anchor="middle" fill="#cbd5e1" font-family="SF Mono, monospace" font-size="9">PEI 磁吸热床 · 60℃ · 自动调平</text>
        </g>

        <!-- Small Prime Tower sitting cleanly on right edge of PEI plate -->
        <rect x="376" y="198" width="22" height="36" rx="2" fill="#334155" stroke="#94a3b8"/>
        <rect x="376" y="210" width="22" height="8" fill="#38bdf8"/>
        <rect x="376" y="222" width="22" height="6" fill="#f472b6"/>
        <text x="387" y="191" text-anchor="middle" fill="#cbd5e1" font-size="8.5">擦料塔</text>
      </svg>
    `;
  }

  /**
   * 2. Mono vs Multi-Color Material & Waste Breakdown SVG Chart
   */
  function renderPurgeChartSVG(stats) {
    // stats: { modelG, wasteG, totalG, hours, costPerUnit, modeLabel, count }
    const maxRef = Math.max(stats.totalG, 60);
    const barMaxW = 300;
    const modelW = Math.max(8, Math.round((stats.modelG / maxRef) * barMaxW));
    const wasteW = stats.wasteG > 0 ? Math.max(8, Math.round((stats.wasteG / maxRef) * barMaxW)) : 0;
    const wastePct = stats.totalG > 0 ? Math.round((stats.wasteG / stats.totalG) * 100) : 0;

    return `
      <svg viewBox="0 0 460 225" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="单色与多色耗材用料与废料比例图">
        <rect width="460" height="225" rx="12" fill="#0d1320"/>
        <text x="20" y="30" fill="#f8fafc" font-size="13.5" font-weight="700">${stats.modeLabel}（同盘 ${stats.count} 件）</text>
        <text x="440" y="30" text-anchor="end" fill="#94a3b8" font-family="SF Mono, monospace" font-size="11.5">总消耗 ${stats.totalG}g</text>

        <!-- Bar 1: Model Net Weight -->
        <text x="20" y="68" fill="#cbd5e1" font-size="12">有效模型用料</text>
        <rect x="115" y="54" width="${barMaxW}" height="22" rx="6" fill="#1e293b"/>
        <rect x="115" y="54" width="${modelW}" height="22" rx="6" fill="#34d399"/>
        <text x="${123 + modelW}" y="69" fill="#34d399" font-family="SF Mono, monospace" font-size="12" font-weight="700">${stats.modelG}g</text>

        <!-- Bar 2: Purge & Tower Waste -->
        <text x="20" y="114" fill="#cbd5e1" font-size="12">换色废料/擦料塔</text>
        <rect x="115" y="100" width="${barMaxW}" height="22" rx="6" fill="#1e293b"/>
        ${
          wasteW > 0
            ? `<rect x="115" y="100" width="${wasteW}" height="22" rx="6" fill="#f472b6"/>`
            : ''
        }
        <text x="${123 + wasteW}" y="115" fill="${wasteW > 0 ? '#f472b6' : '#34d399'}" font-family="SF Mono, monospace" font-size="12" font-weight="700">${stats.wasteG}g (${wastePct}%)</text>

        <!-- Stacked Ratio Strip -->
        <text x="20" y="158" fill="#94a3b8" font-size="11.5">整盘有效利用率</text>
        <rect x="20" y="168" width="420" height="16" rx="8" fill="#1e293b"/>
        <rect x="20" y="168" width="${Math.round(((100 - wastePct) / 100) * 420)}" height="16" rx="8" fill="#34d399"/>
        ${
          wastePct > 0
            ? `<rect x="${20 + Math.round(((100 - wastePct) / 100) * 420)}" y="168" width="${Math.max(4, Math.round((wastePct / 100) * 420))}" height="16" rx="4" fill="#f472b6"/>`
            : ''
        }

        <text x="20" y="206" fill="#34d399" font-family="SF Mono, monospace" font-size="11.5">■ 成品占比 ${100 - wastePct}%</text>
        <text x="200" y="206" fill="#f472b6" font-family="SF Mono, monospace" font-size="11.5">■ 废料占比 ${wastePct}%</text>
        <text x="440" y="206" text-anchor="end" fill="#fbbf24" font-family="SF Mono, monospace" font-size="11.5">均摊 ≈ ¥${stats.costPerUnit}/件</text>
      </svg>
    `;
  }

  /**
   * 3. Interactive Slicer Cross-Section Visualizer
   */
  function renderSlicerPreviewSVG({ layer, walls, infill, support, brim }) {
    // Visual step spacing based on layer height (0.08..0.28)
    const stepPx = layer <= 0.1 ? 4 : layer <= 0.16 ? 7 : layer <= 0.2 ? 10 : 14;
    const wallPx = walls * 6;

    // Generate horizontal layer lines on the model exterior
    let layerLines = '';
    for (let y = 56; y < 206; y += stepPx) {
      layerLines += `<line x1="120" y1="${y}" x2="260" y2="${y}" stroke="#0f172a" stroke-width="1" opacity="0.45"/>`;
    }

    // Generate infill pattern inside inner core
    const ix1 = 120 + wallPx;
    const ix2 = 260 - wallPx;
    const iy1 = 56 + wallPx;
    const iy2 = 206 - wallPx;
    let infillSvg = '';
    if (infill >= 100) {
      infillSvg = `<rect x="${ix1}" y="${iy1}" width="${ix2 - ix1}" height="${iy2 - iy1}" fill="#38bdf8" opacity="0.82"/>`;
    } else {
      const gap = infill <= 10 ? 22 : infill <= 15 ? 16 : 11;
      for (let x = ix1; x < ix2; x += gap) {
        infillSvg += `<line x1="${x}" y1="${iy1}" x2="${x}" y2="${iy2}" stroke="#38bdf8" stroke-width="1.3" opacity="0.65"/>`;
      }
      for (let y = iy1; y < iy2; y += gap) {
        infillSvg += `<line x1="${ix1}" y1="${y}" x2="${ix2}" y2="${y}" stroke="#38bdf8" stroke-width="1.3" opacity="0.65"/>`;
      }
    }

    // Overhang arm on the right + Support rendering
    let supportSvg = '';
    if (support === 'tree') {
      supportSvg = `
        <path d="M318 206 C318 164 294 146 286 116 M318 206 C322 166 336 144 342 116" fill="none" stroke="#34d399" stroke-width="8" stroke-linecap="round" opacity="0.72"/>
        <path d="M276 114 L352 114" stroke="#34d399" stroke-width="3" stroke-dasharray="4 3"/>
        <text x="320" y="196" text-anchor="middle" fill="#34d399" font-size="10" font-weight="700">树状支撑(易掰)</text>
      `;
    } else if (support === 'grid') {
      supportSvg = `
        <rect x="272" y="114" width="84" height="92" fill="#fbbf24" fill-opacity="0.16" stroke="#fbbf24" stroke-dasharray="4 3"/>
        <g stroke="#fbbf24" stroke-width="1.2" opacity="0.65">
          <line x1="286" y1="114" x2="286" y2="206"/><line x1="300" y1="114" x2="300" y2="206"/>
          <line x1="314" y1="114" x2="314" y2="206"/><line x1="328" y1="114" x2="328" y2="206"/>
          <line x1="342" y1="114" x2="342" y2="206"/>
        </g>
        <text x="314" y="196" text-anchor="middle" fill="#fbbf24" font-size="10" font-weight="700">传统网格支撑</text>
      `;
    } else {
      supportSvg = `
        <path d="M274 114 Q294 128 314 118 Q334 132 354 116" fill="none" stroke="#f87171" stroke-width="2.2" stroke-dasharray="3 3"/>
        <text x="316" y="146" text-anchor="middle" fill="#f87171" font-size="10">无支撑：悬空易塌丝!</text>
      `;
    }

    // Brim flange
    const brimSvg = brim
      ? `<rect x="86" y="204" width="208" height="5" rx="2" fill="#f472b6" opacity="0.85"/>
         <text x="78" y="201" text-anchor="end" fill="#f472b6" font-size="10">Brim裙边</text>`
      : '';

    return `
      <svg viewBox="0 0 430 245" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="切片参数内部剖面可视化">
        <rect width="430" height="245" rx="12" fill="#0d1320"/>
        <!-- PEI Bed -->
        <rect x="24" y="209" width="382" height="10" rx="3" fill="#b45309" stroke="#fbbf24"/>
        ${brimSvg}

        <!-- Support under right overhang -->
        ${supportSvg}

        <!-- Main Model Body Cutaway -->
        <!-- Outer wall shell -->
        <rect x="120" y="54" width="140" height="154" rx="4" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.4"/>
        <!-- Inner hollow background -->
        <rect x="${ix1}" y="${iy1}" width="${ix2 - ix1}" height="${iy2 - iy1}" fill="#0f172a"/>
        <!-- Infill pattern -->
        ${infillSvg}
        <!-- Exterior horizontal layer lines preview (left strip) -->
        ${layerLines}

        <!-- Overhang Arm (90 degree bridge/overhang) -->
        <rect x="260" y="84" width="102" height="28" rx="4" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.4"/>
        <text x="311" y="102" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="600">悬空结构</text>

        <!-- Annotations -->
        <text x="20" y="28" fill="#38bdf8" font-family="SF Mono, monospace" font-size="11.5" font-weight="700">LAYER ${layer.toFixed(2)}mm · ${walls} 墙 · ${infill}% 填充</text>
        <line x1="120" y1="44" x2="${ix1}" y2="44" stroke="#fbbf24" stroke-width="2"/>
        <text x="120" y="39" fill="#fbbf24" font-size="10">墙厚(${walls}层)</text>
        <text x="190" y="236" text-anchor="middle" fill="#94a3b8" font-size="10.5">加墙层数比猛加填充更提升强度、也更省耗材</text>
      </svg>
    `;
  }

  /**
   * 4. 8 Classic 3D Print Failures SVG Diagrams
   */
  function renderFailureSVG(id) {
    const bg = `<rect width="420" height="230" rx="12" fill="#0d1320"/>
                <rect x="30" y="182" width="360" height="12" rx="3" fill="#b45309" stroke="#fbbf24"/>`;
    const map = {
      spaghetti: `
        ${bg}
        <g fill="none" stroke="#38bdf8" stroke-width="2.2" opacity="0.85">
          <path d="M120 180 C100 130 220 90 160 150 C140 175 260 170 240 110 C220 60 310 100 280 156 C250 190 170 110 210 84"/>
          <path d="M150 176 C190 120 130 70 230 120 C290 150 200 190 290 130" stroke="#f472b6" stroke-width="1.8"/>
        </g>
        <rect x="194" y="42" width="32" height="24" rx="4" fill="#334155" stroke="#94a3b8"/>
        <path d="M206 66 L214 66 L210 76 Z" fill="#f59e0b"/>
        <text x="20" y="28" fill="#f87171" font-family="SF Mono, monospace" font-size="12" font-weight="700">ERROR · 首层脱落 / 满盘炒面</text>
        <text x="210" y="216" text-anchor="middle" fill="#cbd5e1" font-size="11.5">模型半路松脱，喷嘴在空中持续吐丝绕成一团</text>
      `,
      warping: `
        ${bg}
        <path d="M90 156 Q140 182 210 182 Q280 182 330 156 L326 106 L94 106 Z" fill="#38bdf8" fill-opacity="0.85" stroke="#7dd3fc" stroke-width="1.5"/>
        <path d="M90 178 L90 162" stroke="#f87171" stroke-width="2.5"/>
        <path d="M330 178 L330 162" stroke="#f87171" stroke-width="2.5"/>
        <text x="72" y="172" text-anchor="end" fill="#f87171" font-size="11">翘边</text>
        <text x="348" y="172" fill="#f87171" font-size="11">翘边</text>
        <text x="20" y="28" fill="#f87171" font-family="SF Mono, monospace" font-size="12" font-weight="700">ERROR · 边角翘曲 (Warping)</text>
        <text x="210" y="216" text-anchor="middle" fill="#cbd5e1" font-size="11.5">冷却收缩把四角拉离热床，底面变弯</text>
      `,
      stringing: `
        ${bg}
        <rect x="108" y="72" width="44" height="110" rx="4" fill="#38bdf8" stroke="#bae6fd"/>
        <rect x="268" y="72" width="44" height="110" rx="4" fill="#38bdf8" stroke="#bae6fd"/>
        <g stroke="#e2e8f0" stroke-width="1.3" opacity="0.75">
          <line x1="152" y1="86" x2="268" y2="90"/>
          <line x1="152" y1="102" x2="268" y2="98"/>
          <line x1="152" y1="120" x2="268" y2="126"/>
          <line x1="152" y1="138" x2="268" y2="134"/>
          <line x1="152" y1="158" x2="268" y2="162"/>
        </g>
        <text x="20" y="28" fill="#fbbf24" font-family="SF Mono, monospace" font-size="12" font-weight="700">WARN · 蜘蛛网拉丝 (Stringing)</text>
        <text x="210" y="216" text-anchor="middle" fill="#cbd5e1" font-size="11.5">空驶移动时热嘴漏料，常见于耗材受潮或温度偏高</text>
      `,
      moisture: `
        ${bg}
        <rect x="115" y="70" width="190" height="112" rx="6" fill="#0284c7" stroke="#7dd3fc"/>
        <!-- Pits, zits and bubbles -->
        <g fill="#f8fafc" opacity="0.85">
          <circle cx="145" cy="96" r="3.5"/><circle cx="176" cy="112" r="4"/><circle cx="212" cy="88" r="3"/>
          <circle cx="248" cy="108" r="4.5"/><circle cx="278" cy="92" r="3.2"/><circle cx="164" cy="148" r="3.8"/>
          <circle cx="228" cy="154" r="4.2"/><circle cx="268" cy="142" r="3.4"/>
        </g>
        <text x="20" y="28" fill="#f87171" font-family="SF Mono, monospace" font-size="12" font-weight="700">ERROR · 耗材受潮起泡/发脆</text>
        <text x="210" y="216" text-anchor="middle" fill="#cbd5e1" font-size="11.5">水分在 220℃ 喷嘴汽化爆开，表面麻点且一掰就断</text>
      `,
      overhang: `
        ${bg}
        <rect x="96" y="78" width="90" height="104" rx="4" fill="#38bdf8" stroke="#bae6fd"/>
        <path d="M186 78 L322 78 L322 104 Q295 128 268 108 Q242 134 214 110 Q200 124 186 108 Z" fill="#38bdf8" stroke="#f87171" stroke-width="1.6"/>
        <text x="20" y="28" fill="#f87171" font-family="SF Mono, monospace" font-size="12" font-weight="700">ERROR · 悬垂底面塌陷拉面</text>
        <text x="210" y="216" text-anchor="middle" fill="#cbd5e1" font-size="11.5">大角度悬空处塑料在重力下垂落，需开启树状支撑</text>
      `,
      bleed: `
        ${bg}
        <rect x="115" y="70" width="190" height="112" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
        <rect x="115" y="102" width="190" height="24" fill="#1e293b"/>
        <!-- Gray bleed band above black band -->
        <rect x="115" y="88" width="190" height="14" fill="#94a3b8" opacity="0.72"/>
        <text x="315" y="99" fill="#f472b6" font-size="10.5">← 串色发灰</text>
        <text x="20" y="28" fill="#f472b6" font-family="SF Mono, monospace" font-size="12" font-weight="700">WARN · 多色串色 / 浅色脏污</text>
        <text x="210" y="216" text-anchor="middle" fill="#cbd5e1" font-size="11.5">黑换白冲刷体积不足，残留深色颜料污染白色层</text>
      `,
      tolerance: `
        ${bg}
        <rect x="82" y="106" width="110" height="76" rx="4" fill="#334155" stroke="#94a3b8"/>
        <rect x="116" y="106" width="42" height="44" fill="#0d1320" stroke="#f87171" stroke-width="1.6"/>
        <rect x="228" y="92" width="110" height="90" rx="4" fill="#38bdf8" fill-opacity="0.85" stroke="#bae6fd"/>
        <rect x="260" y="144" width="46" height="38" fill="#38bdf8" stroke="#f87171" stroke-width="1.6"/>
        <text x="137" y="98" text-anchor="middle" fill="#f87171" font-size="11">孔 9.85mm</text>
        <text x="283" y="84" text-anchor="middle" fill="#f87171" font-size="11">柱 10.10mm</text>
        <text x="20" y="28" fill="#fbbf24" font-family="SF Mono, monospace" font-size="12" font-weight="700">WARN · 卡扣装不进 / 孔径缩水</text>
        <text x="210" y="216" text-anchor="middle" fill="#cbd5e1" font-size="11.5">热熔挤出膨胀导致画 10mm 对 10mm 必然塞不进去</text>
      `,
      layerlines: `
        ${bg}
        <rect x="120" y="70" width="180" height="112" rx="4" fill="#0284c7" stroke="#7dd3fc"/>
        <g stroke="#0f172a" stroke-width="2.4" opacity="0.65">
          <line x1="120" y1="84" x2="300" y2="84"/><line x1="122" y1="98" x2="302" y2="98"/>
          <line x1="118" y1="112" x2="298" y2="112"/><line x1="122" y1="126" x2="302" y2="126"/>
          <line x1="119" y1="140" x2="299" y2="140"/><line x1="121" y1="154" x2="301" y2="154"/>
          <line x1="120" y1="168" x2="300" y2="168"/>
        </g>
        <text x="20" y="28" fill="#fbbf24" font-family="SF Mono, monospace" font-size="12" font-weight="700">WARN · 明显层纹 / 错位振纹</text>
        <text x="210" y="216" text-anchor="middle" fill="#cbd5e1" font-size="11.5">层高偏粗、桌面晃动或未跑共振补偿导致表面不均</text>
      `
    };
    return `<svg viewBox="0 0 420 230" xmlns="http://www.w3.org/2000/svg">${map[id] || map.spaghetti}</svg>`;
  }

  /**
   * 5. Bambu Studio 3-Tier Configuration & G-code Pipeline Diagram
   */
  function renderBambuHierarchySVG() {
    return `
      <svg viewBox="0 0 880 235" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bambu Studio 三层配置架构与G-code生成流程">
        <defs>
          <linearGradient id="bsFlow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="50%" stop-color="#34d399"/>
            <stop offset="100%" stop-color="#f472b6"/>
          </linearGradient>
          <marker id="bsArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#64748b"/>
          </marker>
        </defs>

        <rect width="880" height="235" rx="14" fill="#0d1320"/>
        <text x="22" y="28" fill="#94a3b8" font-family="SF Mono, monospace" font-size="11" font-weight="700">BAMBU STUDIO LEFT PANEL ARCHITECTURE // 从上到下 3 层配置 → 最终切片 G-CODE</text>

        <!-- Tier 1: Printer -->
        <g transform="translate(22, 46)">
          <rect width="194" height="148" rx="12" fill="#131d31" stroke="#38bdf8" stroke-width="1.5"/>
          <rect x="0" y="0" width="194" height="30" rx="12" fill="rgba(56,189,248,0.16)"/>
          <rect x="0" y="18" width="194" height="12" fill="rgba(56,189,248,0.16)"/>
          <text x="12" y="20" fill="#38bdf8" font-size="12" font-weight="700">① 打印机配置 Printer</text>
          <text x="12" y="52" fill="#e2e8f0" font-size="11.5" font-weight="600">管「硬件与动作剧本」</text>
          <text x="12" y="73" fill="#94a3b8" font-size="10.8">• 打印尺寸 &amp; 喷嘴(0.2~0.8)</text>
          <text x="12" y="92" fill="#94a3b8" font-size="10.8">• 回抽长度 / Z 抬升</text>
          <text x="12" y="111" fill="#94a3b8" font-size="10.8">• 速度 / 加速度上限</text>
          <text x="12" y="132" fill="#fbbf24" font-size="10.8" font-weight="600">★ 起始/结束/换层 G-code</text>
        </g>

        <line x1="220" y1="120" x2="246" y2="120" stroke="#64748b" stroke-width="2" marker-end="url(#bsArrow)"/>

        <!-- Tier 2: Filament -->
        <g transform="translate(252, 46)">
          <rect width="194" height="148" rx="12" fill="#131d31" stroke="#34d399" stroke-width="1.5"/>
          <rect x="0" y="0" width="194" height="30" rx="12" fill="rgba(52,211,153,0.16)"/>
          <rect x="0" y="18" width="194" height="12" fill="rgba(52,211,153,0.16)"/>
          <text x="12" y="20" fill="#34d399" font-size="12" font-weight="700">② 耗材丝配置 Filament</text>
          <text x="12" y="52" fill="#e2e8f0" font-size="11.5" font-weight="600">管「熔化、粘附与冷却」</text>
          <text x="12" y="73" fill="#94a3b8" font-size="10.8">• 喷嘴温度 / 各板热床温</text>
          <text x="12" y="92" fill="#94a3b8" font-size="10.8">• 流量比例 &amp; 压力提前 K</text>
          <text x="12" y="111" fill="#94a3b8" font-size="10.8">• 最大体积速度 (mm³/s)</text>
          <text x="12" y="132" fill="#34d399" font-size="10.8" font-weight="600">★ 冷却风扇(部件/侧吹/排风)</text>
        </g>

        <line x1="450" y1="120" x2="476" y2="120" stroke="#64748b" stroke-width="2" marker-end="url(#bsArrow)"/>

        <!-- Tier 3: Process -->
        <g transform="translate(482, 46)">
          <rect width="206" height="148" rx="12" fill="#131d31" stroke="#f472b6" stroke-width="1.5"/>
          <rect x="0" y="0" width="206" height="30" rx="12" fill="rgba(244,114,182,0.16)"/>
          <rect x="0" y="18" width="206" height="12" fill="rgba(244,114,182,0.16)"/>
          <text x="12" y="20" fill="#f472b6" font-size="12" font-weight="700">③ 工艺配置 Process</text>
          <text x="12" y="52" fill="#e2e8f0" font-size="11.5" font-weight="600">管「模型怎么切片成型」</text>
          <text x="12" y="73" fill="#94a3b8" font-size="10.8">• 质量：层高 / 接缝 / 熨烫 / 公差</text>
          <text x="12" y="92" fill="#94a3b8" font-size="10.8">• 强度：墙数 / 填充密度与图案</text>
          <text x="12" y="111" fill="#94a3b8" font-size="10.8">• 速度 / 支撑 / 裙边 / 冲刷</text>
          <text x="12" y="132" fill="#f472b6" font-size="10.8" font-weight="600">★ 支持 全局 / 对象 / 修改器覆写</text>
        </g>

        <line x1="692" y1="120" x2="718" y2="120" stroke="#64748b" stroke-width="2" marker-end="url(#bsArrow)"/>

        <!-- Output: G-code / 3MF -->
        <g transform="translate(724, 54)">
          <rect width="134" height="132" rx="12" fill="#172033" stroke="url(#bsFlow)" stroke-width="1.8"/>
          <text x="67" y="30" text-anchor="middle" fill="#f8fafc" font-family="SF Mono, monospace" font-size="12" font-weight="700">.gcode.3mf</text>
          <line x1="16" y1="42" x2="118" y2="42" stroke="#334155"/>
          <text x="16" y="62" fill="#38bdf8" font-family="SF Mono, monospace" font-size="10">G28 ; 回零</text>
          <text x="16" y="79" fill="#34d399" font-family="SF Mono, monospace" font-size="10">M109 S220</text>
          <text x="16" y="96" fill="#f472b6" font-family="SF Mono, monospace" font-size="10">G1 X.. E..</text>
          <text x="16" y="113" fill="#fbbf24" font-family="SF Mono, monospace" font-size="10">M400 U1 ; 停</text>
        </g>

        <!-- Bottom tip strip -->
        <text x="22" y="218" fill="#cbd5e1" font-size="11.5">💡 优先级记忆法：<tspan fill="#38bdf8" font-weight="700">打印机</tspan>定安全底线 → <tspan fill="#34d399" font-weight="700">耗材丝</tspan>定温控与流量 → <tspan fill="#f472b6" font-weight="700">工艺(全局→对象→修改器)</tspan>精细覆写每个零件！</text>
      </svg>
    `;
  }

  return {
    renderHeroPrinterSVG,
    renderPurgeChartSVG,
    renderSlicerPreviewSVG,
    renderFailureSVG,
    renderBambuHierarchySVG
  };
})();
