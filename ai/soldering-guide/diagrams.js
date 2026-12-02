// Precision SVG renderers for the Soldering & 3D-Printing Maker Guide
// All diagrams are pure crisp inline SVG with zero external dependencies.

window.MakerDiagrams = (() => {
  /**
   * 1. Interactive 5-Step Soldering Cross-Section Animator
   * Renders PCB substrate, plated copper pad/barrel, component lead,
   * iron tip (angled 45°), solder wire feed, flux vapor, and molten fillet.
   */
  function renderSolderingStepSVG(stepIndex) {
    // stepIndex: 0..4
    const configs = [
      {
        ironTransform: 'translate(-22, -26)',
        ironGlow: 0.55,
        wireTransform: 'translate(75, -52)',
        wireOpacity: 0.25,
        filletScale: 0,
        filletOpacity: 0,
        heatRings: 0.45,
        fluxOpacity: 0,
        padColor: '#d97706',
        leadGlow: 0.25,
        time: '0.0s — 1.5s',
        temp: '240℃ → 310℃',
        badge: 'STEP 1 · 双接触预热'
      },
      {
        ironTransform: 'translate(0, 0)',
        ironGlow: 0.9,
        wireTransform: 'translate(0, 0)',
        wireOpacity: 1,
        filletScale: 0.52,
        filletOpacity: 0.9,
        heatRings: 0.9,
        fluxOpacity: 0.85,
        padColor: '#f59e0b',
        leadGlow: 0.85,
        time: '1.5s — 2.8s',
        temp: '330℃ (已熔融)',
        badge: 'STEP 2 · 送锡至对侧'
      },
      {
        ironTransform: 'translate(2, 0)',
        ironGlow: 1,
        wireTransform: 'translate(18, -14)',
        wireOpacity: 0.85,
        filletScale: 1,
        filletOpacity: 1,
        heatRings: 1,
        fluxOpacity: 1,
        padColor: '#fbbf24',
        leadGlow: 1,
        time: '2.8s — 3.5s',
        temp: '330℃ (充分浸润)',
        badge: 'STEP 3 · 形成光滑火山口'
      },
      {
        ironTransform: 'translate(2, -1)',
        ironGlow: 0.85,
        wireTransform: 'translate(92, -62)',
        wireOpacity: 0.2,
        filletScale: 1,
        filletOpacity: 1,
        heatRings: 0.75,
        fluxOpacity: 0.5,
        padColor: '#f59e0b',
        leadGlow: 0.75,
        time: '3.5s — 4.0s',
        temp: '325℃ (先撤锡丝)',
        badge: 'STEP 4 · 先撤焊锡丝'
      },
      {
        ironTransform: 'translate(-78, -66)',
        ironGlow: 0.3,
        wireTransform: 'translate(105, -72)',
        wireOpacity: 0,
        filletScale: 1,
        filletOpacity: 1,
        heatRings: 0,
        fluxOpacity: 0.15,
        padColor: '#d97706',
        leadGlow: 0,
        time: '4.0s — 6.0s',
        temp: '183℃↓ (静止凝固)',
        badge: 'STEP 5 · 后撤烙铁·静置2秒'
      }
    ];

    const c = configs[stepIndex] || configs[0];

    return `
      <svg viewBox="0 0 560 310" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="焊接五步剖面示意图">
        <defs>
          <linearGradient id="pcbGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#14532d"/>
            <stop offset="100%" stop-color="#0b351c"/>
          </linearGradient>
          <linearGradient id="fr4Grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3f4d36"/>
            <stop offset="100%" stop-color="#2a3524"/>
          </linearGradient>
          <linearGradient id="copperGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#b45309"/>
            <stop offset="50%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
          <linearGradient id="solderGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f8fafc"/>
            <stop offset="45%" stop-color="#cbd5e1"/>
            <stop offset="100%" stop-color="#64748b"/>
          </linearGradient>
          <linearGradient id="ironGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#94a3b8"/>
            <stop offset="55%" stop-color="#475569"/>
            <stop offset="100%" stop-color="#fb923c"/>
          </linearGradient>
          <radialGradient id="heatGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fb923c" stop-opacity="0.75"/>
            <stop offset="60%" stop-color="#f59e0b" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Background technical grid -->
        <rect width="560" height="310" rx="12" fill="#0d121c"/>
        <g stroke="#1e293b" stroke-width="0.8" opacity="0.65">
          <line x1="0" y1="60" x2="560" y2="60"/>
          <line x1="0" y1="120" x2="560" y2="120"/>
          <line x1="0" y1="180" x2="560" y2="180"/>
          <line x1="0" y1="240" x2="560" y2="240"/>
          <line x1="140" y1="0" x2="140" y2="310"/>
          <line x1="280" y1="0" x2="280" y2="310"/>
          <line x1="420" y1="0" x2="420" y2="310"/>
        </g>

        <!-- Status badge top-left -->
        <rect x="16" y="14" width="212" height="28" rx="8" fill="#172033" stroke="#334155"/>
        <text x="28" y="32" fill="#fbbf24" font-family="SF Mono, monospace" font-size="11.5" font-weight="700">${c.badge}</text>

        <!-- Heat radiation halo around pad -->
        <circle cx="280" cy="212" r="76" fill="url(#heatGlow)" opacity="${c.heatRings}"/>

        <!-- PCB Board Cross-section (FR4 + Green Solder Mask) -->
        <rect x="34" y="218" width="218" height="46" rx="4" fill="url(#fr4Grad)" stroke="#4d5e43"/>
        <rect x="308" y="218" width="218" height="46" rx="4" fill="url(#fr4Grad)" stroke="#4d5e43"/>
        <!-- Top & Bottom Solder Mask -->
        <rect x="34" y="212" width="188" height="7" rx="2" fill="url(#pcbGrad)"/>
        <rect x="338" y="212" width="188" height="7" rx="2" fill="url(#pcbGrad)"/>
        <rect x="34" y="263" width="188" height="7" rx="2" fill="url(#pcbGrad)"/>
        <rect x="338" y="263" width="188" height="7" rx="2" fill="url(#pcbGrad)"/>

        <!-- Plated Through-Hole Copper Pad + Barrel -->
        <rect x="220" y="210" width="120" height="9" rx="2" fill="${c.padColor}" stroke="#fcd34d" stroke-opacity="0.4"/>
        <rect x="252" y="218" width="6" height="48" fill="url(#copperGrad)"/>
        <rect x="302" y="218" width="6" height="48" fill="url(#copperGrad)"/>
        <rect x="224" y="263" width="112" height="8" rx="2" fill="#b45309"/>

        <!-- Component Lead (Pin) going through hole -->
        <rect x="270" y="88" width="20" height="184" rx="4" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1"/>
        <rect x="274" y="92" width="5" height="176" rx="2" fill="#e2e8f0" opacity="0.55"/>
        <!-- Pin thermal glow -->
        <rect x="270" y="148" width="20" height="76" fill="#fb923c" opacity="${c.leadGlow * 0.35}"/>

        <!-- Molten / Solidified Solder Fillet (Volcano concave shape!) -->
        <g transform="translate(280, 212) scale(${c.filletScale}) translate(-280, -212)" opacity="${c.filletOpacity}">
          <!-- Left concave fillet -->
          <path d="M222 212 C250 210 264 188 270 144 L270 212 Z" fill="url(#solderGrad)"/>
          <!-- Right concave fillet -->
          <path d="M338 212 C310 210 296 188 290 144 L290 212 Z" fill="url(#solderGrad)"/>
          <!-- Through-hole capillary fill -->
          <rect x="258" y="212" width="12" height="52" fill="#cbd5e1"/>
          <rect x="290" y="212" width="12" height="52" fill="#cbd5e1"/>
          <!-- Specular highlights showing shiny eutectic finish -->
          <path d="M236 206 C254 202 263 185 267 160" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
          <path d="M324 206 C306 202 297 185 293 160" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
        </g>

        <!-- Rosin Flux Wisps -->
        <g opacity="${c.fluxOpacity}" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round">
          <path d="M250 180 C244 162 256 146 248 124" opacity="0.55"/>
          <path d="M308 176 C318 158 304 138 314 116" opacity="0.45"/>
          <path d="M286 154 C294 134 278 118 288 96" opacity="0.35"/>
        </g>

        <!-- Soldering Iron Tip (45° angled blade/chisel contacting BOTH pad and lead) -->
        <g transform="${c.ironTransform}">
          <!-- Iron barrel -->
          <path d="M74 68 L208 164 L188 192 L54 96 Z" fill="#334155" stroke="#64748b" stroke-width="1.4"/>
          <line x1="88" y1="82" x2="196" y2="160" stroke="#94a3b8" stroke-width="2" opacity="0.45"/>
          <!-- Heated tip bevel -->
          <path d="M208 164 L268 202 L262 211 L188 192 Z" fill="url(#ironGrad)" stroke="#fdba74" stroke-width="1.2"/>
          <!-- Glowing tip contact edge -->
          <circle cx="264" cy="206" r="10" fill="#fb923c" opacity="${c.ironGlow * 0.55}"/>
          <text x="92" y="64" fill="#fbbf24" font-family="PingFang SC, sans-serif" font-size="11.5" font-weight="600">烙铁头 (45° 同时贴紧焊盘+引脚)</text>
        </g>

        <!-- Solder Wire coming from opposite side -->
        <g transform="${c.wireTransform}" opacity="${c.wireOpacity}">
          <path d="M468 88 L294 198" stroke="#cbd5e1" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M468 88 L294 198" stroke="#f8fafc" stroke-width="2" stroke-linecap="round"/>
          <!-- Melting droplet at wire tip -->
          <circle cx="294" cy="198" r="5" fill="#e2e8f0"/>
          <text x="382" y="76" fill="#e2e8f0" font-family="PingFang SC, sans-serif" font-size="11.5" font-weight="600">0.8mm 焊锡丝 (对侧送入)</text>
        </g>

        <!-- Technical Labels -->
        <g font-family="PingFang SC, sans-serif" font-size="11" fill="#94a3b8">
          <text x="48" y="246">PCB 基板 (FR-4)</text>
          <text x="378" y="246">绿油阻焊层 + 镀铜通孔</text>
          <text x="298" y="106" fill="#cbd5e1">元件引脚</text>
          <text x="280" y="297" text-anchor="middle" fill="#2dd4a0" font-family="SF Mono, monospace">理想浸润角 20°~40° · 凹面光泽</text>
        </g>
      </svg>
    `;
  }

  /**
   * 2. Soldering Iron Tip Shape SVGs
   */
  function renderTipSVG(type) {
    const shapes = {
      K: `
        <svg viewBox="0 0 220 70" xmlns="http://www.w3.org/2000/svg">
          <rect x="14" y="22" width="110" height="26" rx="4" fill="#475569" stroke="#94a3b8"/>
          <path d="M124 22 L198 14 L182 48 L124 48 Z" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.2"/>
          <line x1="182" y1="48" x2="198" y2="14" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
          <text x="16" y="64" fill="#94a3b8" font-size="10.5" font-family="SF Mono, monospace">刀刃接触面大 · 储热极强</text>
        </svg>`,
      BC: `
        <svg viewBox="0 0 220 70" xmlns="http://www.w3.org/2000/svg">
          <rect x="14" y="22" width="115" height="26" rx="4" fill="#475569" stroke="#94a3b8"/>
          <path d="M129 22 L188 26 L176 46 L129 48 Z" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.2"/>
          <ellipse cx="182" cy="36" rx="5" ry="11" transform="rotate(28 182 36)" fill="#f59e0b" stroke="#fde68a"/>
          <text x="16" y="64" fill="#94a3b8" font-size="10.5" font-family="SF Mono, monospace">斜切椭圆面 · 拖焊排针超稳</text>
        </svg>`,
      B: `
        <svg viewBox="0 0 220 70" xmlns="http://www.w3.org/2000/svg">
          <rect x="14" y="23" width="115" height="24" rx="4" fill="#475569" stroke="#94a3b8"/>
          <path d="M129 23 L194 33 C198 34 198 36 194 37 L129 47 Z" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.2"/>
          <circle cx="194" cy="35" r="3.5" fill="#f59e0b"/>
          <text x="16" y="64" fill="#94a3b8" font-size="10.5" font-family="SF Mono, monospace">圆锥通用头 · 常规直插点焊</text>
        </svg>`,
      I: `
        <svg viewBox="0 0 220 70" xmlns="http://www.w3.org/2000/svg">
          <rect x="14" y="25" width="115" height="20" rx="4" fill="#475569" stroke="#94a3b8"/>
          <path d="M129 25 L202 34.2 L202 35.8 L129 45 Z" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.1"/>
          <circle cx="202" cy="35" r="2.2" fill="#f87171"/>
          <text x="16" y="64" fill="#f87171" font-size="10.5" font-family="SF Mono, monospace">针尖极细 · 散热快新手易刮痧</text>
        </svg>`,
      INSERT: `
        <svg viewBox="0 0 220 70" xmlns="http://www.w3.org/2000/svg">
          <rect x="14" y="22" width="102" height="26" rx="4" fill="#475569" stroke="#94a3b8"/>
          <rect x="116" y="18" width="28" height="34" rx="3" fill="#d97706" stroke="#fde68a"/>
          <rect x="144" y="26" width="28" height="18" rx="2" fill="#f59e0b" stroke="#fde68a"/>
          <rect x="172" y="30" width="24" height="10" rx="2" fill="#fbbf24"/>
          <text x="16" y="64" fill="#2dd4a0" font-size="10.5" font-family="SF Mono, monospace">阶梯定心导向 · 3D打印压螺母神器</text>
        </svg>`
    };
    return shapes[type] || shapes.K;
  }

  /**
   * 3. Solder Joint Defect Microscope Cutaway SVGs
   */
  function renderDefectSVG(defectId) {
    const baseBoard = `
      <rect width="420" height="240" rx="12" fill="#0d121c"/>
      <g stroke="#1e293b" stroke-width="0.7" opacity="0.6">
        <line x1="0" y1="60" x2="420" y2="60"/>
        <line x1="0" y1="120" x2="420" y2="120"/>
        <line x1="0" y1="180" x2="420" y2="180"/>
        <line x1="140" y1="0" x2="140" y2="240"/>
        <line x1="280" y1="0" x2="280" y2="240"/>
      </g>
    `;

    // Standard single-pin board helper
    const singlePad = (lifted = false) => `
      <rect x="30" y="168" width="360" height="38" rx="4" fill="#323f2b" stroke="#47593d"/>
      <rect x="30" y="162" width="110" height="7" rx="2" fill="#14532d"/>
      <rect x="280" y="162" width="110" height="7" rx="2" fill="#14532d"/>
      ${
        lifted
          ? `<path d="M140 162 L182 146 L238 148 L280 162 L280 169 L238 156 L182 154 L140 169 Z" fill="#d97706" stroke="#f87171" stroke-width="1.2"/>`
          : `<rect x="140" y="161" width="140" height="8" rx="2" fill="#d97706"/>`
      }
      <rect x="200" y="48" width="20" height="170" rx="4" fill="#94a3b8" stroke="#e2e8f0"/>
    `;

    const bodies = {
      good: `
        ${baseBoard}
        ${singlePad()}
        <path d="M144 162 C176 160 192 138 200 94 L200 162 Z" fill="#cbd5e1"/>
        <path d="M276 162 C244 160 228 138 220 94 L220 162 Z" fill="#cbd5e1"/>
        <path d="M158 156 C178 152 190 136 196 110" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M262 156 C242 152 230 136 224 110" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
        <text x="20" y="28" fill="#2dd4a0" font-family="SF Mono, monospace" font-size="12" font-weight="700">PASS · 银亮凹面火山口 · 完美浸润</text>
        <text x="122" y="226" fill="#2dd4a0" font-size="11.5" font-family="PingFang SC, sans-serif">两侧呈光滑凹弧，覆盖 100% 焊盘</text>
      `,
      cold: `
        ${baseBoard}
        ${singlePad()}
        <path d="M158 162 C154 146 168 124 180 116 C188 106 194 98 200 96 L200 162 Z" fill="#64748b" stroke="#94a3b8" stroke-dasharray="3 2"/>
        <path d="M262 162 C266 144 252 126 238 118 C230 108 226 102 220 98 L220 162 Z" fill="#64748b" stroke="#94a3b8" stroke-dasharray="3 2"/>
        <path d="M170 144 L188 136 L178 126 M246 146 L232 132 L244 122" fill="none" stroke="#334155" stroke-width="2"/>
        <circle cx="176" cy="150" r="2.5" fill="#1e293b"/>
        <circle cx="242" cy="148" r="2.8" fill="#1e293b"/>
        <text x="20" y="28" fill="#f87171" font-family="SF Mono, monospace" font-size="12" font-weight="700">FAIL · 虚焊 / 冷焊 (豆腐渣表面)</text>
        <text x="96" y="226" fill="#f87171" font-size="11.5" font-family="PingFang SC, sans-serif">灰暗粗糙有微裂纹，一碰即脱或时通时断</text>
      `,
      insufficient: `
        ${baseBoard}
        ${singlePad()}
        <path d="M180 162 C192 160 197 150 200 138 L200 162 Z" fill="#94a3b8"/>
        <path d="M240 162 C228 160 223 150 220 138 L220 162 Z" fill="#94a3b8"/>
        <line x1="145" y1="154" x2="176" y2="154" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>
        <line x1="244" y1="154" x2="275" y2="154" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>
        <text x="20" y="28" fill="#f87171" font-family="SF Mono, monospace" font-size="12" font-weight="700">FAIL · 少锡 / 浸润不足</text>
        <text x="96" y="226" fill="#fbbf24" font-size="11.5" font-family="PingFang SC, sans-serif">铜焊盘大片裸露，插拔排针易受力断裂</text>
      `,
      excess: `
        ${baseBoard}
        ${singlePad()}
        <path d="M150 162 C132 130 156 82 200 80 L220 80 C264 82 288 130 270 162 Z" fill="#cbd5e1" stroke="#e2e8f0"/>
        <ellipse cx="182" cy="112" rx="14" ry="8" transform="rotate(-24 182 112)" fill="#ffffff" opacity="0.6"/>
        <text x="20" y="28" fill="#f87171" font-family="SF Mono, monospace" font-size="12" font-weight="700">FAIL · 焊锡过多成圆球 (大包)</text>
        <text x="84" y="226" fill="#fbbf24" font-size="11.5" font-family="PingFang SC, sans-serif">外凸成水珠状，掩盖内部假焊且易碰触邻脚</text>
      `,
      bridge: `
        ${baseBoard}
        <rect x="30" y="168" width="360" height="38" rx="4" fill="#323f2b" stroke="#47593d"/>
        <rect x="30" y="162" width="76" height="7" rx="2" fill="#14532d"/>
        <rect x="314" y="162" width="76" height="7" rx="2" fill="#14532d"/>
        <rect x="110" y="161" width="72" height="8" rx="2" fill="#d97706"/>
        <rect x="238" y="161" width="72" height="8" rx="2" fill="#d97706"/>
        <rect x="138" y="54" width="16" height="162" rx="3" fill="#94a3b8" stroke="#e2e8f0"/>
        <rect x="266" y="54" width="16" height="162" rx="3" fill="#94a3b8" stroke="#e2e8f0"/>
        <!-- Solder bridge connecting both pins! -->
        <path d="M114 162 C122 126 138 112 154 118 C184 128 236 128 266 118 C282 112 298 126 306 162 Z" fill="#cbd5e1" stroke="#f87171" stroke-width="2"/>
        <text x="174" y="146" fill="#dc2626" font-family="SF Mono, monospace" font-size="12" font-weight="800">SHORT!</text>
        <text x="20" y="28" fill="#f87171" font-family="SF Mono, monospace" font-size="12" font-weight="700">FAIL · 连锡桥接 (相邻引脚短路)</text>
        <text x="86" y="226" fill="#f87171" font-size="11.5" font-family="PingFang SC, sans-serif">上电即烧芯片！涂助焊膏用干净K头一拖即分</text>
      `,
      unwetted: `
        ${baseBoard}
        ${singlePad()}
        <!-- Solder ball stuck ONLY on pin, gap above pad -->
        <path d="M174 152 C172 122 184 98 200 96 L220 96 C236 98 248 122 246 152 C230 157 190 157 174 152 Z" fill="#cbd5e1"/>
        <line x1="150" y1="159" x2="270" y2="159" stroke="#f87171" stroke-width="2.5" stroke-dasharray="5 3"/>
        <text x="20" y="28" fill="#f87171" font-family="SF Mono, monospace" font-size="12" font-weight="700">FAIL · 焊盘未吃锡 (假焊悬空)</text>
        <text x="72" y="226" fill="#f87171" font-size="11.5" font-family="PingFang SC, sans-serif">只烫了引脚没烫焊盘，锡悬在针上与底板断开</text>
      `,
      spike: `
        ${baseBoard}
        ${singlePad()}
        <path d="M148 162 C174 154 188 122 198 62 L204 114 L220 112 L248 76 C244 124 256 152 272 162 Z" fill="#cbd5e1" stroke="#fbbf24" stroke-width="1.3"/>
        <text x="20" y="28" fill="#fbbf24" font-family="SF Mono, monospace" font-size="12" font-weight="700">WARN · 拉尖 / 尖刺 (助焊剂烧干)</text>
        <text x="82" y="226" fill="#fbbf24" font-size="11.5" font-family="PingFang SC, sans-serif">加热太久助焊剂挥发完，补一点松香重烫即圆润</text>
      `,
      lifted: `
        ${baseBoard}
        ${singlePad(true)}
        <path d="M168 150 C186 144 196 126 200 100 L220 100 C224 126 234 144 252 150 Z" fill="#94a3b8"/>
        <path d="M150 166 L168 156 M254 156 L270 166" stroke="#f87171" stroke-width="2"/>
        <text x="20" y="28" fill="#f87171" font-family="SF Mono, monospace" font-size="12" font-weight="700">FAIL · 掉焊盘 / 铜箔翘起</text>
        <text x="78" y="226" fill="#f87171" font-size="11.5" font-family="PingFang SC, sans-serif">温度过高或拆焊硬撬导致铜皮脱胶，需刮绿油飞线</text>
      `
    };

    return `<svg viewBox="0 0 420 240" xmlns="http://www.w3.org/2000/svg">${bodies[defectId] || bodies.good}</svg>`;
  }

  /**
   * 4. Heat-Set Insert Cutaway Diagram (Dynamic measurements)
   */
  function renderHeatInsertSVG(data) {
    return `
      <svg viewBox="0 0 420 264" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="3D打印热熔螺母预埋剖面图">
        <rect width="420" height="264" rx="12" fill="#0d121c"/>
        <!-- 3D Printed Part Cutaway (PLA / PETG) -->
        <path d="M40 108 L162 108 L162 212 L258 212 L258 108 L380 108 L380 232 L40 232 Z" fill="#1e293b" stroke="#475569" stroke-width="1.5"/>
        <!-- FDM Layer lines texture -->
        <g stroke="#334155" stroke-width="1" opacity="0.65">
          <line x1="42" y1="124" x2="160" y2="124"/><line x1="260" y1="124" x2="378" y2="124"/>
          <line x1="42" y1="140" x2="160" y2="140"/><line x1="260" y1="140" x2="378" y2="140"/>
          <line x1="42" y1="156" x2="160" y2="156"/><line x1="260" y1="156" x2="378" y2="156"/>
          <line x1="42" y1="172" x2="160" y2="172"/><line x1="260" y1="172" x2="378" y2="172"/>
          <line x1="42" y1="188" x2="160" y2="188"/><line x1="260" y1="188" x2="378" y2="188"/>
          <line x1="42" y1="204" x2="160" y2="204"/><line x1="260" y1="204" x2="378" y2="204"/>
        </g>

        <!-- Molten plastic grip zone flowing into brass knurls -->
        <rect x="155" y="110" width="12" height="82" rx="3" fill="#2dd4a0" opacity="0.28"/>
        <rect x="253" y="110" width="12" height="82" rx="3" fill="#2dd4a0" opacity="0.28"/>

        <!-- Brass Heat-Set Insert with Knurled Walls -->
        <rect x="164" y="110" width="92" height="80" rx="3" fill="#d97706" stroke="#fde68a" stroke-width="1.4"/>
        <!-- Inner threaded bore -->
        <rect x="184" y="110" width="52" height="80" fill="#0f172a"/>
        <!-- Internal thread grooves -->
        <g stroke="#f59e0b" stroke-width="1.4" opacity="0.85">
          <line x1="184" y1="122" x2="236" y2="126"/>
          <line x1="184" y1="134" x2="236" y2="138"/>
          <line x1="184" y1="146" x2="236" y2="150"/>
          <line x1="184" y1="158" x2="236" y2="162"/>
          <line x1="184" y1="170" x2="236" y2="174"/>
          <line x1="184" y1="182" x2="236" y2="186"/>
        </g>
        <!-- External knurl teeth -->
        <g stroke="#78350f" stroke-width="2">
          <line x1="164" y1="120" x2="176" y2="128"/>
          <line x1="164" y1="134" x2="176" y2="142"/>
          <line x1="164" y1="158" x2="176" y2="166"/>
          <line x1="164" y1="172" x2="176" y2="180"/>
          <line x1="256" y1="120" x2="244" y2="128"/>
          <line x1="256" y1="134" x2="244" y2="142"/>
          <line x1="256" y1="158" x2="244" y2="166"/>
          <line x1="256" y1="172" x2="244" y2="180"/>
        </g>

        <!-- Stepped Soldering Iron Tip hovering aligned -->
        <path d="M188 18 L232 18 L232 58 L224 58 L224 88 L216 96 L204 96 L196 88 L196 58 L188 58 Z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.2"/>
        <path d="M210 98 L210 107" stroke="#fbbf24" stroke-width="2" stroke-dasharray="2 2"/>
        <text x="242" y="42" fill="#fbbf24" font-family="SF Mono, monospace" font-size="11.5" font-weight="700">${data.ironTemp}</text>
        <text x="242" y="58" fill="#94a3b8" font-size="11">靠自重慢压 · 严禁猛按</text>

        <!-- Bottom Overflow Reserve Gap -->
        <rect x="164" y="191" width="92" height="20" fill="#2dd4a0" opacity="0.16" stroke="#2dd4a0" stroke-dasharray="3 2"/>
        <text x="210" y="205" text-anchor="middle" fill="#2dd4a0" font-family="SF Mono, monospace" font-size="10">溢料余量 +0.8mm</text>

        <!-- Dimension Callouts -->
        <!-- Hole Diameter -->
        <line x1="162" y1="92" x2="258" y2="92" stroke="#60a5fa" stroke-width="1.4"/>
        <line x1="162" y1="87" x2="162" y2="104" stroke="#60a5fa" stroke-width="1.2"/>
        <line x1="258" y1="87" x2="258" y2="104" stroke="#60a5fa" stroke-width="1.2"/>
        <text x="150" y="88" text-anchor="end" fill="#60a5fa" font-family="SF Mono, monospace" font-size="11.5" font-weight="700">孔径 Ø${data.holeDia}mm</text>

        <!-- Wall Thickness -->
        <line x1="68" y1="156" x2="156" y2="156" stroke="#a78bfa" stroke-width="1.3"/>
        <text x="112" y="150" text-anchor="middle" fill="#a78bfa" font-family="SF Mono, monospace" font-size="10.5">壁厚 ≥${data.minWall}mm</text>

        <!-- Flush rule -->
        <text x="210" y="252" text-anchor="middle" fill="#cbd5e1" font-size="11">提示：距表面剩 0.3mm 撤离烙铁，趁余温用平面金属块压平</text>
      </svg>
    `;
  }

  /**
   * 5. Interactive Exploded View of a 3D-Printed AI Smart Hardware (Xiaozhi / MOSS style)
   */
  function renderExplodedHardwareSVG(spreadPct) {
    // spreadPct: 0..100
    const s = spreadPct / 100;
    const dy1 = Math.round(-44 * s); // Top shell
    const dy2 = Math.round(-22 * s); // Display + Mic Foam
    const dy3 = Math.round(0);       // Main PCB (anchor)
    const dy4 = Math.round(24 * s);  // Speaker + Battery + JST Harness
    const dy5 = Math.round(48 * s);  // Bottom shell + M2 heat-set inserts

    return `
      <svg viewBox="0 0 840 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="3D打印外壳与PCB电路板机电装配爆炸图">
        <defs>
          <linearGradient id="shellTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
          <linearGradient id="pcbBoard" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#065f46"/>
            <stop offset="100%" stop-color="#064e3b"/>
          </linearGradient>
        </defs>

        <rect width="840" height="420" rx="14" fill="#0d121c"/>

        <!-- Vertical alignment guide dashed axes (4 corners) -->
        <g stroke="#334155" stroke-width="1.2" stroke-dasharray="4 4" opacity="${0.35 + 0.55 * s}">
          <line x1="245" y1="${95 + dy1}" x2="245" y2="${308 + dy5}"/>
          <line x1="595" y1="${95 + dy1}" x2="595" y2="${308 + dy5}"/>
        </g>

        <!-- LAYER 5: Bottom 3D Printed Shell + M2 Brass Heat-Set Inserts -->
        <g transform="translate(0, ${dy5})">
          <polygon points="220,285 420,248 620,285 420,322" fill="url(#shellTop)" stroke="#64748b" stroke-width="1.5"/>
          <polygon points="220,285 420,322 420,342 220,305" fill="#1e293b" stroke="#475569"/>
          <polygon points="620,285 420,322 420,342 620,305" fill="#0f172a" stroke="#475569"/>
          <!-- M2 Brass Heat-set inserts at 4 mounting posts -->
          <circle cx="268" cy="285" r="6" fill="#f59e0b" stroke="#fde68a"/>
          <circle cx="572" cy="285" r="6" fill="#f59e0b" stroke="#fde68a"/>
          <circle cx="420" cy="260" r="5.5" fill="#f59e0b" stroke="#fde68a"/>
          <circle cx="420" cy="310" r="5.5" fill="#f59e0b" stroke="#fde68a"/>
          <!-- Type-C recessed cutout flush on front-right wall -->
          <polygon points="504,313 540,306 540,315 504,322" fill="#020617" stroke="#60a5fa" stroke-width="1.3"/>
          <text x="645" y="302" fill="#fbbf24" font-size="13" font-weight="700">⑤ 3D 打印底壳 + 热熔螺母</text>
          <text x="645" y="320" fill="#94a3b8" font-size="11.5">4颗 M2 铜螺母 + Type-C 减薄开孔</text>
        </g>

        <!-- LAYER 4: Acoustic Speaker Chamber + 18650 Battery + JST Silicone Wires -->
        <g transform="translate(0, ${dy4})">
          <!-- Speaker cavity -->
          <ellipse cx="348" cy="252" rx="46" ry="18" fill="#1e293b" stroke="#2dd4a0" stroke-width="1.4"/>
          <ellipse cx="348" cy="249" rx="22" ry="9" fill="#0f172a" stroke="#94a3b8"/>
          <!-- 18650 Battery cylinder -->
          <rect x="435" y="236" width="108" height="28" rx="14" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.3"/>
          <rect x="539" y="243" width="8" height="14" rx="2" fill="#e2e8f0"/>
          <text x="488" y="254" text-anchor="middle" fill="#eff6ff" font-family="SF Mono, monospace" font-size="10.5" font-weight="700">18650 3.7V</text>
          <!-- Silicone wire harness -->
          <path d="M394 248 C410 242 420 236 435 244" fill="none" stroke="#f87171" stroke-width="2.5"/>
          <path d="M394 252 C410 248 420 242 435 250" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="30" y="250" fill="#60a5fa" font-size="13" font-weight="700">④ 腔体喇叭 + 电池仓</text>
          <text x="30" y="268" fill="#94a3b8" font-size="11.5">JST-PH2.0 插头 + 24AWG 硅胶线</text>
        </g>

        <!-- LAYER 3: Main PCB (ESP32-S3 + MAX98357A + Headers) -->
        <g transform="translate(0, ${dy3})">
          <polygon points="236,204 420,170 604,204 420,238" fill="url(#pcbBoard)" stroke="#2dd4a0" stroke-width="1.6"/>
          <!-- ESP32-S3 Metallic Shield Can -->
          <polygon points="366,196 420,184 474,196 420,208" fill="#cbd5e1" stroke="#f8fafc"/>
          <text x="420" y="200" text-anchor="middle" fill="#0f172a" font-family="SF Mono, monospace" font-size="9.5" font-weight="800">ESP32-S3</text>
          <!-- Pin header rows -->
          <g fill="#fbbf24">
            <circle cx="290" cy="204" r="3"/><circle cx="304" cy="207" r="3"/><circle cx="318" cy="210" r="3"/><circle cx="332" cy="213" r="3"/>
            <circle cx="510" cy="204" r="3"/><circle cx="524" cy="201" r="3"/><circle cx="538" cy="198" r="3"/>
          </g>
          <!-- Mounting holes aligned to brass inserts -->
          <circle cx="268" cy="204" r="4.5" fill="#0d121c" stroke="#f59e0b" stroke-width="1.5"/>
          <circle cx="572" cy="204" r="4.5" fill="#0d121c" stroke="#f59e0b" stroke-width="1.5"/>
          <text x="645" y="204" fill="#2dd4a0" font-size="13" font-weight="700">③ 核心焊接 PCB 主板</text>
          <text x="645" y="222" fill="#94a3b8" font-size="11.5">单边留 +0.3mm 间隙 · 严丝合缝定位孔</text>
        </g>

        <!-- LAYER 2: OLED Display + WS2812 MOSS Red Eye + INMP441 Mic with Foam Seal -->
        <g transform="translate(0, ${dy2})">
          <!-- OLED Screen -->
          <polygon points="348,148 418,134 488,148 418,162" fill="#0f172a" stroke="#60a5fa" stroke-width="1.6"/>
          <text x="418" y="151" text-anchor="middle" fill="#60a5fa" font-family="SF Mono, monospace" font-size="9.5">OLED / MOSS EYE</text>
          <!-- Red Eye LED -->
          <circle cx="496" cy="148" r="7" fill="#ef4444" stroke="#fca5a5"/>
          <!-- Mic + Acoustic foam ring -->
          <ellipse cx="326" cy="150" rx="14" ry="7" fill="#475569" stroke="#fbbf24" stroke-dasharray="3 2"/>
          <circle cx="326" cy="150" r="3.5" fill="#f8fafc"/>
          <text x="30" y="148" fill="#a78bfa" font-size="13" font-weight="700">② 屏幕 / 红眼 / 硅麦密封</text>
          <text x="30" y="166" fill="#94a3b8" font-size="11.5">泡棉圈贴紧拾音孔，隔绝机身回声</text>
        </g>

        <!-- LAYER 1: Top 3D Printed Shell + Lenses & Acoustic Port -->
        <g transform="translate(0, ${dy1})">
          <polygon points="220,104 420,68 620,104 420,140" fill="url(#shellTop)" stroke="#94a3b8" stroke-width="1.6"/>
          <polygon points="220,104 420,140 420,154 220,118" fill="#1e293b" stroke="#64748b"/>
          <polygon points="620,104 420,140 420,154 620,118" fill="#0f172a" stroke="#64748b"/>
          <!-- Window cutout -->
          <polygon points="354,104 418,92 482,104 418,116" fill="#0b1120" stroke="#60a5fa" stroke-width="1.2"/>
          <!-- Mic acoustic port -->
          <circle cx="326" cy="106" r="3" fill="#020617" stroke="#fbbf24"/>
          <text x="645" y="102" fill="#f8fafc" font-size="13" font-weight="700">① 3D 打印顶盖外壳</text>
          <text x="645" y="120" fill="#94a3b8" font-size="11.5">0.16mm 层高 · Ø1.8mm 拾音孔 + 视窗</text>
        </g>
      </svg>
    `;
  }

  /**
   * 6. Hero Workbench Isometric-Style Technical Illustration
   */
  function renderHeroBenchSVG() {
    return `
      <svg viewBox="0 0 460 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="创客焊接与3D打印桌面工作台示意">
        <defs>
          <linearGradient id="matGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#172538"/>
            <stop offset="100%" stop-color="#0f1926"/>
          </linearGradient>
          <linearGradient id="heroPcb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#067a56"/>
            <stop offset="100%" stop-color="#054e38"/>
          </linearGradient>
          <radialGradient id="sparkGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.9"/>
            <stop offset="50%" stop-color="#f97316" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Silicone Soldering Mat -->
        <rect x="14" y="14" width="432" height="272" rx="14" fill="url(#matGrad)" stroke="#2c415e" stroke-width="1.4"/>
        <!-- Mat parts compartments -->
        <g fill="#121e2e" stroke="#253852" stroke-width="1">
          <rect x="28" y="28" width="66" height="34" rx="6"/>
          <rect x="102" y="28" width="66" height="34" rx="6"/>
          <rect x="176" y="28" width="66" height="34" rx="6"/>
        </g>
        <!-- Tiny M2 brass inserts sitting in compartment 1 -->
        <circle cx="48" cy="45" r="5" fill="#d97706" stroke="#fde68a"/>
        <circle cx="64" cy="45" r="5" fill="#d97706" stroke="#fde68a"/>
        <circle cx="78" cy="45" r="5" fill="#d97706" stroke="#fde68a"/>
        <text x="61" y="75" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="SF Mono, monospace">M2 热熔螺母</text>

        <!-- Rosin / Flux box in compartment 2 -->
        <rect x="118" y="34" width="34" height="22" rx="4" fill="#92400e" stroke="#fbbf24"/>
        <text x="135" y="48" text-anchor="middle" fill="#fef3c7" font-size="8.5" font-family="SF Mono, monospace">FLUX</text>
        <text x="135" y="75" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="SF Mono, monospace">松香助焊膏</text>

        <!-- Solder Spool in compartment 3 -->
        <circle cx="209" cy="45" r="13" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>
        <circle cx="209" cy="45" r="5" fill="#0f172a"/>
        <text x="209" y="75" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="SF Mono, monospace">63/37 0.8mm</text>

        <!-- 3D Printed MOSS-style Housing Shell (Top Right) -->
        <g transform="translate(278, 28)">
          <rect x="0" y="0" width="150" height="96" rx="12" fill="#1e293b" stroke="#64748b" stroke-width="1.4"/>
          <rect x="12" y="12" width="76" height="50" rx="6" fill="#0b1120" stroke="#38bdf8" stroke-width="1.2"/>
          <text x="50" y="36" text-anchor="middle" fill="#38bdf8" font-family="SF Mono, monospace" font-size="10">XIAOZHI</text>
          <text x="50" y="50" text-anchor="middle" fill="#2dd4a0" font-family="SF Mono, monospace" font-size="9">550W · READY</text>
          <!-- MOSS Red Eye -->
          <circle cx="118" cy="37" r="18" fill="#111827" stroke="#ef4444" stroke-width="1.5"/>
          <circle cx="118" cy="37" r="9" fill="#ef4444"/>
          <circle cx="115" cy="34" r="3" fill="#fecaca"/>
          <text x="75" y="83" text-anchor="middle" fill="#cbd5e1" font-size="10" font-family="SF Mono, monospace">3D PRINTED SHELL (PLA+)</text>
        </g>

        <!-- Custom ESP32-S3 PCB in center-left -->
        <g transform="translate(46, 108)">
          <rect x="0" y="0" width="212" height="148" rx="10" fill="url(#heroPcb)" stroke="#2dd4a0" stroke-width="1.6"/>
          <!-- PCB Copper Traces -->
          <g stroke="#10b981" stroke-width="1.4" fill="none" opacity="0.65">
            <path d="M22 24 L60 24 L74 38 L74 68"/>
            <path d="M22 38 L52 38 L66 52 L66 76"/>
            <path d="M148 64 L184 64 L184 114"/>
            <path d="M148 78 L174 78 L174 126"/>
          </g>
          <!-- Corner mounting holes -->
          <circle cx="14" cy="14" r="5" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>
          <circle cx="198" cy="14" r="5" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>
          <circle cx="14" cy="134" r="5" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>
          <circle cx="198" cy="134" r="5" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>
          <!-- ESP32-S3 Module -->
          <rect x="64" y="34" width="84" height="62" rx="5" fill="#cbd5e1" stroke="#f8fafc"/>
          <text x="106" y="61" text-anchor="middle" fill="#0f172a" font-family="SF Mono, monospace" font-size="11" font-weight="800">ESP32-S3</text>
          <text x="106" y="76" text-anchor="middle" fill="#334155" font-family="SF Mono, monospace" font-size="9">N16R8</text>
          <!-- Type-C port on left edge -->
          <rect x="-6" y="56" width="22" height="32" rx="4" fill="#94a3b8" stroke="#e2e8f0"/>
          <!-- Pin Header Row being soldered -->
          <rect x="40" y="114" width="132" height="18" rx="3" fill="#0f172a" stroke="#334155"/>
          <g fill="#fbbf24">
            <circle cx="54" cy="123" r="4"/><circle cx="72" cy="123" r="4"/><circle cx="90" cy="123" r="4"/>
            <circle cx="108" cy="123" r="4"/><circle cx="126" cy="123" r="4"/><circle cx="144" cy="123" r="4"/><circle cx="162" cy="123" r="4"/>
          </g>
          <!-- Shiny soldered joints on first 5 pins -->
          <g fill="#e2e8f0">
            <circle cx="54" cy="123" r="3"/><circle cx="72" cy="123" r="3"/><circle cx="90" cy="123" r="3"/><circle cx="108" cy="123" r="3"/>
          </g>
        </g>

        <!-- Active Soldering Point Glow -->
        <circle cx="172" cy="231" r="28" fill="url(#sparkGlow)"/>

        <!-- C245 Digital Soldering Iron Pen reaching pad -->
        <g>
          <!-- Handle -->
          <path d="M398 152 L420 176 L278 228 L266 206 Z" fill="#334155" stroke="#94a3b8" stroke-width="1.3"/>
          <!-- OLED mini readout on iron handle -->
          <rect x="336" y="176" width="44" height="14" rx="3" transform="rotate(-20 336 176)" fill="#020617" stroke="#60a5fa"/>
          <text x="360" y="180" text-anchor="middle" transform="rotate(-20 360 180)" fill="#38bdf8" font-family="SF Mono, monospace" font-size="8.5" font-weight="700">330°C</text>
          <!-- Metal collar & K-tip -->
          <path d="M266 206 L278 228 L174 233 L172 229 Z" fill="#cbd5e1" stroke="#fdba74"/>
          <circle cx="172" cy="231" r="4" fill="#fb923c"/>
        </g>

        <!-- Silicone wire connecting PCB to Shell -->
        <path d="M258 140 C294 140 296 124 316 124" fill="none" stroke="#f87171" stroke-width="2.2" stroke-dasharray="4 2"/>
      </svg>
    `;
  }

  return {
    renderSolderingStepSVG,
    renderTipSVG,
    renderDefectSVG,
    renderHeatInsertSVG,
    renderExplodedHardwareSVG,
    renderHeroBenchSVG
  };
})();
