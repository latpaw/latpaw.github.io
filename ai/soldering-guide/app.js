(() => {
  const D = window.MakerDiagrams;

  /* =========================================================
     0. Theme Toggle (Synced with site-wide latpaw-theme)
     ========================================================= */
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');

  function applyTheme(theme) {
    if (theme === 'light') {
      document.documentElement.dataset.theme = 'light';
      if (themeIcon) {
        themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
      }
    } else {
      delete document.documentElement.dataset.theme;
      if (themeIcon) {
        themeIcon.innerHTML = `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>`;
      }
    }
  }

  try {
    const savedTheme = localStorage.getItem('latpaw-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      applyTheme(savedTheme);
    }
  } catch {}

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem('latpaw-theme', next); } catch {}
    });
  }

  /* =========================================================
     1. Reading Progress Bar & Active Section Nav Spy
     ========================================================= */
  const progressBar = document.getElementById('readProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, (scrollTop / maxScroll) * 100).toFixed(1)}%`;
    }
    let currentId = sections[0]?.id || '';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 130) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
    });
  }
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* =========================================================
     2. Hero Bench Illustration & Tip Shape Gallery Render
     ========================================================= */
  const heroVisualSlot = document.getElementById('heroBenchSlot');
  if (heroVisualSlot) {
    heroVisualSlot.innerHTML = D.renderHeroBenchSVG();
  }

  document.querySelectorAll('[data-tip-svg]').forEach((el) => {
    el.innerHTML = D.renderTipSVG(el.dataset.tipSvg);
  });

  /* =========================================================
     3. LAB 1 — Interactive 5-Step Soldering Simulator
     ========================================================= */
  const simSteps = [
    {
      title: '双接触预热（1~1.5 秒）',
      short: '烙铁头 45° 同时贴紧铜焊盘与元件引脚',
      time: '0.0s → 1.5s',
      temp: '焊盘升至 ~310℃',
      explain: '<b>最关键一步！</b>新手最大误区是“先把锡化在烙铁头上再往板子上涂”。正确做法是让带一丁点导热锡的烙铁头，以 45° 角<b>同时贴住 PCB 焊盘和元件引脚</b>，让两个金属面同步升温。'
    },
    {
      title: '对侧送锡（1 秒）',
      short: '从烙铁对面把焊锡丝贴到引脚与焊盘交界处',
      time: '1.5s → 2.8s',
      temp: '330℃ 焊锡瞬间熔化',
      explain: '把 0.8mm 焊锡丝送到<b>焊盘与引脚的夹角处</b>（而不是直接戳烙铁头尖端）。此时焊盘本身的热量会瞬间熔化锡丝，焊锡丝内置的松香助焊剂同步爆开清洗氧化层。'
    },
    {
      title: '毛细浸润成火山口（0.5 秒）',
      short: '看到液态焊锡自然铺满一圈、呈光滑凹面立刻停手',
      time: '2.8s → 3.5s',
      temp: '合金层冶金结合',
      explain: '在助焊剂作用下，液态焊锡会像水滴渗进海绵一样沿通孔自动流满整个焊盘，形成<b>光滑微凹的火山口（Fillet）</b>。切忌贪心多喂锡堆成圆球！'
    },
    {
      title: '先撤走焊锡丝',
      short: '烙铁先别动，先把焊锡丝干净利落地抽离',
      time: '3.5s → 4.0s',
      temp: '保持熔融平滑收口',
      explain: '<b>顺序绝不能反！</b>如果先撤烙铁再撤锡丝，焊锡会在半秒内凝固，把整卷焊锡丝死死粘在电路板上。先抽锡丝，让烙铁再多抚平 0.3 秒。'
    },
    {
      title: '后撤烙铁 · 静止冷却 2 秒',
      short: '顺着引脚向上顺滑提起烙铁，手稳住别碰元件',
      time: '4.0s → 6.0s',
      temp: '跌破 183℃ 完美凝固',
      explain: '顺着引脚 45° 方向干脆提起烙铁。在焊锡从液态变为固态的那 1~2 秒内<b>绝对不要吹气、不要晃动元件</b>，否则表面会瞬间发灰起皱变成“虚焊”。'
    }
  ];

  const simStage = document.getElementById('simSvgStage');
  const simTime = document.getElementById('simTime');
  const simTemp = document.getElementById('simTemp');
  const simExplain = document.getElementById('simExplain');
  const simButtons = Array.from(document.querySelectorAll('.step-btn[data-step]'));
  const simPlayBtn = document.getElementById('simPlayBtn');

  let activeStep = 0;
  let playTimer = null;

  function setSimStep(idx) {
    activeStep = idx;
    const item = simSteps[idx];
    if (simStage) simStage.innerHTML = D.renderSolderingStepSVG(idx);
    if (simTime) simTime.textContent = item.time;
    if (simTemp) simTemp.textContent = item.temp;
    if (simExplain) simExplain.innerHTML = item.explain;
    simButtons.forEach((btn, i) => btn.classList.toggle('active', i === idx));
  }

  function stopSimAutoplay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
      if (simPlayBtn) simPlayBtn.textContent = '▶ 演示完整 5 秒标准节奏';
    }
  }

  simButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSimAutoplay();
      setSimStep(Number(btn.dataset.step));
    });
  });

  if (simPlayBtn) {
    simPlayBtn.addEventListener('click', () => {
      if (playTimer) {
        stopSimAutoplay();
        return;
      }
      setSimStep(0);
      simPlayBtn.textContent = '⏸ 停止节奏演示';
      let cursor = 0;
      playTimer = setInterval(() => {
        cursor = (cursor + 1) % simSteps.length;
        setSimStep(cursor);
      }, 1700);
    });
  }
  setSimStep(0);

  /* =========================================================
     4. LAB 2 — Starter Kit Budget Configurator
     ========================================================= */
  const KIT_TIERS = {
    entry: {
      name: '🥉 入门尝鲜档（能焊小智 / 排针 / 改线）',
      price: '≈ ¥165',
      summary: '花最少钱配齐“真正好用不劝退”的底线装备，避开 20 元垃圾木柄烙铁。',
      items: [
        { cat: '电烙铁', rec: '入门 PD65W 便携烙铁 或 国产 T12 迷你焊台（配 K 头）', price: '¥75~95', why: '一体式发热芯，10 秒升温、恒温不烧板，完胜老式 907' },
        { cat: '焊锡丝', rec: '品牌 63/37 有铅松香芯锡丝 · 线径 0.8mm (50g~100g)', price: '¥18~25', why: '千万别用买烙铁白送的杂牌锡！0.8mm 通吃 90% DIY 场景' },
        { cat: '助焊 & 清洁', rec: '纯松香一盒 + 黄铜清洁丝球（带底座）', price: '¥15', why: '比湿海绵更护烙铁头，不骤降温度，一插即净' },
        { cat: '基础手工具', rec: '防静电尖头镊子 (ESD-15) + 斜口水口钳', price: '¥18', why: '剪元件引脚、剪 3D 打印支撑、夹持贴片阻容必备' },
        { cat: '检测保命', rec: '入门数字万用表（带蜂鸣通断档即可）', price: '¥25~35', why: '上电前测 5V/3.3V 是否对地短路，省下烧三块 ESP32 的钱' }
      ]
    },
    maker: {
      name: '🥈 创客黄金档（强烈推荐 · 最适合小智 / MOSS + 3D 打印）',
      price: '≈ ¥340',
      summary: '一次到位不折腾！大热容 C245 焊大焊点如切黄油，含 3D 打印热熔螺母套装与防烟防护。',
      items: [
        { cat: '主力焊台/烙铁', rec: 'C245 桌面数显焊台 或 100W PD C245 便携烙铁（如 FNIRSI / 正点原子 / 雪驹等）', price: '¥140~190', why: '热容量远超 T12/C210，配 K 刀头 + BC2 马蹄头大小通吃，带休眠座更安全' },
        { cat: '3D 打印联动头', rec: '热熔铜螺母专用阶梯压头套装（M2/M2.5/M3/M4）', price: '¥25~35', why: '带定心导向尖，压入 3D 打印件绝不歪斜、不堵螺纹' },
        { cat: '耗材黄金组', rec: '优质 63/37 0.8mm 锡丝 + 针筒免洗助焊膏 (如 NC-559) + 2.0mm 吸锡带', price: '¥45', why: '针筒助焊膏拖焊芯片/解连锡神器；吸锡带专治焊错返工' },
        { cat: '理线与防护', rec: '自动剥线钳 + 耐高温防静电硅胶垫 + 桌面活性炭排烟扇', price: '¥75', why: '防烫坏书桌、快速剥 24/28AWG 硅胶线、吹走松香烟护肺' },
        { cat: '检测工具', rec: '自动量程数字万用表（如优利德 UT136B+ / 胜利入门款）', price: '¥60~80', why: '测通断响应极快，同时能测电压/电阻/二极管压降' }
      ]
    },
    pro: {
      name: '🥇 进阶贴片档（立创空板全手焊 / 0402 / QFN / MOSS 3板全包）',
      price: '≈ ¥620',
      summary: '在创客黄金档基础上补齐热风与贴片回流能力，能独立把嘉立创免费打样空板焊成成品。',
      items: [
        { cat: '主力焊接', rec: '创客黄金档全套（C245 焊台 + K/BC2/热熔压头 + 万用表等）', price: '¥340', why: '覆盖所有插件、飞线、接口修补与 3D 结构件热熔' },
        { cat: '贴片回流神器', rec: '迷你恒温加热台 (如 MHP30 / 65×65mm PD 加热台) 或 数显热风枪 (858D/8858)', price: '¥120~180', why: '配合嘉立创钢网 + 有铅中温锡膏，一次把整板 0603/芯片回流焊完' },
        { cat: '贴片耗材', rec: '183℃ 有铅中温针筒锡膏 + 低温锡铋(138℃ 拆焊用) + 洗板水/99%无水酒精', price: '¥45', why: '低温锡专拆顽固 Type-C/多脚排针不伤焊盘；洗板水洗净松香残留' },
        { cat: '安全调试电源', rec: '可调限流直流电源（或带电压/电流表的 USB 功率计）', price: '¥60~120', why: '限流 500mA 上电试板，就算短路也只触发保护绝不冒烟' }
      ]
    }
  };

  const kitTabs = Array.from(document.querySelectorAll('.seg-btn[data-tier]'));
  const kitTitle = document.getElementById('kitTitle');
  const kitPrice = document.getElementById('kitPrice');
  const kitDesc = document.getElementById('kitDesc');
  const kitTbody = document.getElementById('kitTbody');

  function renderKit(tierKey) {
    const t = KIT_TIERS[tierKey] || KIT_TIERS.maker;
    kitTabs.forEach((b) => b.classList.toggle('active', b.dataset.tier === tierKey));
    if (kitTitle) kitTitle.textContent = t.name;
    if (kitPrice) kitPrice.textContent = t.price;
    if (kitDesc) kitDesc.textContent = t.summary;
    if (kitTbody) {
      kitTbody.innerHTML = t.items
        .map(
          (row) => `
          <tr>
            <td><b>${row.cat}</b></td>
            <td>${row.rec}</td>
            <td><code>${row.price}</code></td>
            <td class="muted">${row.why}</td>
          </tr>`
        )
        .join('');
    }
  }

  kitTabs.forEach((btn) => btn.addEventListener('click', () => renderKit(btn.dataset.tier)));
  renderKit('maker');

  /* =========================================================
     5. LAB 3 — Smart Temperature & Scenario Advisor
     ========================================================= */
  const TEMP_SCENARIOS = {
    header: {
      label: '排针 / 直插元件',
      temps: { leaded: [320, 340], leadfree: [350, 370], lowmelt: [220, 250] },
      tip: 'K 刀头 / BC2 马蹄头',
      dwell: '2 ~ 3 秒',
      note: '先用面包板或排母把排针插正固定，先点焊两端对角 2 脚，肉眼确认垂直无歪斜后，再一口气焊完中间引脚。'
    },
    gnd: {
      label: '大面积 GND / 电源粗线',
      temps: { leaded: [350, 370], leadfree: [380, 400], lowmelt: [250, 270] },
      tip: '大号 K 头 / C3 马蹄头',
      dwell: '3 ~ 5 秒',
      note: '地线连着整片敷铜散热极快！核心秘诀不是把温度飙到 450℃，而是换热容量大、接触面积大的 K 头/马蹄头，并给焊盘多加一点助焊剂。'
    },
    smd: {
      label: '0603/0805 贴片 & SOP 芯片',
      temps: { leaded: [310, 330], leadfree: [340, 360], lowmelt: [210, 240] },
      tip: '小刀头 K / BC1 / 弯尖头',
      dwell: '1.5 ~ 2.5 秒',
      note: '先给其中一个焊盘上少量锡 → 镊子夹住元件融化该焊盘定位 → 再焊另一端 → 多引脚芯片（如 74HC595）直接涂助焊膏用 K/BC 头拖焊！'
    },
    sensitive: {
      label: 'WS2812 灯珠 / Type-C / 硅麦',
      temps: { leaded: [280, 305], leadfree: [315, 335], lowmelt: [200, 220] },
      tip: '小号 K 头 / B 尖头',
      dwell: '严格 ≤ 2 秒！',
      note: 'WS2812 塑料封装极怕高温，超 3 秒直接烫死变黑；焊完一脚停顿散热再焊下一脚！焊 INMP441 麦克风时严禁让松香或洗板水流进底部拾音孔。'
    },
    desolder: {
      label: '吸锡带拆焊 / 返修',
      temps: { leaded: [340, 360], leadfree: [365, 385], lowmelt: [230, 260] },
      tip: '宽面 K 头 / D 一字头',
      dwell: '3 ~ 4 秒（同时撤离）',
      note: '反直觉神技：老焊点化不开时，先往旧焊点上补一点有铅新锡（或低温锡）再压吸锡带！吸干后必须把烙铁和吸锡带“一起拿开”，严禁冷却粘连后硬扯撕掉焊盘！'
    },
    insert_pla: {
      label: '3D 打印 PLA 热熔螺母',
      temps: { leaded: [200, 215], leadfree: [200, 215], lowmelt: [200, 215] },
      tip: '专用热熔阶梯压头',
      dwell: '缓慢下沉 4 ~ 8 秒',
      note: 'PLA 软化点低，超过 225℃ 极易发黑糊化、螺母直接陷穿。靠烙铁自重垂直慢压，离齐平剩 0.3mm 撤铁，用平铁块压平，静置冷却 15 秒再拧螺丝。'
    },
    insert_petg: {
      label: '3D 打印 PETG 热熔螺母',
      temps: { leaded: [230, 245], leadfree: [230, 245], lowmelt: [230, 245] },
      tip: '专用热熔阶梯压头',
      dwell: '缓慢下沉 5 ~ 8 秒',
      note: 'PETG 较韧且粘度高，温度偏低会压不动，调到 235℃ 左右顺滑如黄油。同样提前 0.3mm 停手压平，严防挤出的塑料溢入内部螺纹。'
    }
  };

  let selSolder = 'leaded';
  let selScene = 'header';

  const solderChips = Array.from(document.querySelectorAll('[data-solder]'));
  const sceneChips = Array.from(document.querySelectorAll('[data-scene]'));
  const advTemp = document.getElementById('advTemp');
  const advMelt = document.getElementById('advMelt');
  const advBar = document.getElementById('advBar');
  const advTip = document.getElementById('advTip');
  const advDwell = document.getElementById('advDwell');
  const advAlloy = document.getElementById('advAlloy');
  const advNote = document.getElementById('advNote');

  const SOLDER_META = {
    leaded: { name: '63/37 有铅共晶', melt: '熔点 183℃ · 新手首选' },
    leadfree: { name: 'SAC305 无铅环保', melt: '熔点 217℃ · 需略高温' },
    lowmelt: { name: 'Sn42/Bi58 低温锡', melt: '熔点 138℃ · 仅作拆焊用' }
  };

  function updateTempAdvisor() {
    const sc = TEMP_SCENARIOS[selScene];
    const [lo, hi] = sc.temps[selSolder];
    const mid = (lo + hi) / 2;
    const isInsert = selScene.startsWith('insert_');

    solderChips.forEach((c) => c.classList.toggle('active', c.dataset.solder === selSolder));
    sceneChips.forEach((c) => c.classList.toggle('active', c.dataset.scene === selScene));

    if (advTemp) advTemp.textContent = `${lo}~${hi}℃`;
    if (advMelt) advMelt.textContent = isInsert ? '3D 打印热塑预埋（无需焊锡）' : SOLDER_META[selSolder].melt;
    if (advBar) {
      const pct = Math.max(15, Math.min(100, ((mid - 150) / (420 - 150)) * 100));
      advBar.style.width = `${pct.toFixed(0)}%`;
    }
    if (advTip) advTip.textContent = sc.tip;
    if (advDwell) advDwell.textContent = sc.dwell;
    if (advAlloy) advAlloy.textContent = isInsert ? '塑料热熔模式' : SOLDER_META[selSolder].name;
    if (advNote) advNote.textContent = sc.note;
  }

  solderChips.forEach((c) => c.addEventListener('click', () => { selSolder = c.dataset.solder; updateTempAdvisor(); }));
  sceneChips.forEach((c) => c.addEventListener('click', () => { selScene = c.dataset.scene; updateTempAdvisor(); }));
  updateTempAdvisor();

  /* =========================================================
     6. LAB 4 — Interactive Solder Joint Defect Inspector
     ========================================================= */
  const DEFECTS = [
    {
      id: 'good',
      good: true,
      badge: '标准合格',
      name: '完美火山口焊点（Good Joint）',
      look: '表面银亮光滑（无铅呈均匀哑光银灰），焊锡完整包裹引脚与整个铜焊盘，侧面呈 20°~40° 微微内凹的平滑弧面。',
      cause: '烙铁头同时加热了焊盘与引脚，温度与时间恰到好处，助焊剂充分挥发除氧化，冷却时稳固无震动。',
      fix: '无需返修！这就是你每次练习要追求的黄金标准，可以放心进入下一颗引脚。'
    },
    {
      id: 'cold',
      good: false,
      badge: '高危故障',
      name: '虚焊 / 冷焊（Cold / Disturbed Joint）',
      look: '表面暗淡发灰、像“豆腐渣”一样坑坑洼洼或起皱，严重时用手轻晃引脚就能看到微小裂纹。',
      cause: '① 烙铁温度偏低或加热时间太短，焊锡没彻底熔透；② 撤离烙铁后焊锡正在凝固的那 1 秒内，手晃动了元件或焊盘。',
      fix: '在焊点上抹一点松香/助焊膏，用 330℃ 烙铁头重新贴合加热 2 秒，看到焊锡彻底变亮融滑后再稳稳撤离、静止 2 秒！'
    },
    {
      id: 'insufficient',
      good: false,
      badge: '机械隐患',
      name: '少锡 / 浸润不足（Insufficient Solder）',
      look: '金属铜焊盘还有一圈裸露在外面，引脚根部只沾了极薄一层锡，甚至能从缝隙看到通孔。',
      cause: '送锡量太少，或焊盘没预热充分导致焊锡没能沿通孔流开。在排针/USB接口上极易插拔几次就脱焊。',
      fix: '烙铁重新贴合焊盘和引脚预热 1 秒，从对侧补送少量焊锡丝，看到焊锡铺满整个焊盘形成凹面即撤离。'
    },
    {
      id: 'excess',
      good: false,
      badge: '暗藏风险',
      name: '多锡成球（Excess Solder Ball）',
      look: '焊锡鼓成一个胖乎乎的圆水珠，完全看不出引脚轮廓，边缘向内收口。',
      cause: '送锡过多！大锡球不仅容易碰触相邻引脚引发短路，还经常掩盖底下焊盘其实根本没吃锡的假焊。',
      fix: '涂一点助焊膏，把烙铁头在铜丝球上擦干净后轻触锡球吸走多余焊锡；若锡太多，直接压上吸锡带抽走重焊。'
    },
    {
      id: 'bridge',
      good: false,
      badge: '上电必烧',
      name: '连锡桥接（Solder Bridge）',
      look: '相邻的两个或多个排针/芯片引脚被一坨金属焊锡连成了一座“锡桥”，在密集 SOP/Type-C 引脚上最常见。',
      cause: '下锡太多、烙铁头本身沾了过量残锡，或者拖焊时助焊剂烧干导致表面张力失衡。',
      fix: '① 千万别直接通电！② 在连锡处挤一点免洗助焊膏；③ 擦干 K 刀头，顺着引脚向外轻轻一“拖”，锡桥会瞬间被拉回并自然分离！'
    },
    {
      id: 'unwetted',
      good: false,
      badge: '隐蔽断路',
      name: '焊盘未吃锡（Insufficient Wetting）',
      look: '焊锡全爬到了元件引脚上抱成一团，底下的铜焊盘几乎光溜溜的，焊锡与焊盘之间甚至有黑缝。',
      cause: '新手最高发失误：烙铁只顶住了引脚，没同时压在 PCB 焊盘上！或者焊盘铜面氧化严重、缺乏助焊剂。',
      fix: '加一点助焊剂，调整烙铁角度让斜面牢牢压在“铜焊盘 + 引脚”交界处加热 2 秒，看着液态锡“啪”一下铺平到底板上。'
    },
    {
      id: 'spike',
      good: false,
      badge: '工艺瑕疵',
      name: '拉尖 / 尖刺（Solder Spike / Icicle）',
      look: '焊点顶端拉出一根尖锐的小刺或山峰，像融化的奶酪被拉丝扯起，极易刺破导线绝缘皮或扎手。',
      cause: '加热时间过长导致松香助焊剂彻底烧干蒸发，或者烙铁温度过高使液态锡表面迅速氧化变粘稠。',
      fix: '不要干烧！补一滴助焊膏（或补 1mm 新锡丝借用里面的松香），烙铁轻点 1 秒顺势平提，尖刺瞬间回缩圆润。'
    },
    {
      id: 'lifted',
      good: false,
      badge: '重度损伤',
      name: '掉焊盘 / 铜箔翘起（Lifted Pad）',
      look: 'PCB 表面金黄色的圆形铜箔整片翘起甚至扯断脱落，露出底下的暗绿色/黄褐色玻璃纤维基板。',
      cause: '温度盲目开到 400℃+ 反复炙烤，或者拆焊时焊锡还没完全化透就用钳子/吸锡带硬撬硬拔。',
      fix: '板子还能救！顺着掉焊盘原本连着的细铜走线，用美工刀轻刮掉 3mm 绿油露出亮铜，用细漆包线（或剪下的电阻脚）飞线连回元件引脚，最后点一滴 UV 胶加固。'
    }
  ];

  const defectGrid = document.getElementById('defectGrid');
  const defectSvgSlot = document.getElementById('defectSvgSlot');
  const defectTitle = document.getElementById('defectTitle');
  const defectLook = document.getElementById('defectLook');
  const defectCause = document.getElementById('defectCause');
  const defectFix = document.getElementById('defectFix');

  function selectDefect(id) {
    const item = DEFECTS.find((d) => d.id === id) || DEFECTS[0];
    document.querySelectorAll('.defect-tile').forEach((tile) => {
      tile.classList.toggle('active', tile.dataset.defect === item.id);
    });
    if (defectSvgSlot) defectSvgSlot.innerHTML = D.renderDefectSVG(item.id);
    if (defectTitle) {
      defectTitle.innerHTML = `${item.name} <span class="pill ${item.good ? 'green' : 'red'}">${item.badge}</span>`;
    }
    if (defectLook) defectLook.textContent = item.look;
    if (defectCause) defectCause.textContent = item.cause;
    if (defectFix) defectFix.textContent = item.fix;
  }

  if (defectGrid) {
    defectGrid.innerHTML = DEFECTS.map(
      (d) => `
      <button type="button" class="defect-tile ${d.good ? 'good' : 'bad'}" data-defect="${d.id}">
        <div class="status">${d.good ? '✓ PASS' : '✕ DEFECT'}</div>
        <strong>${d.name.split('（')[0]}</strong>
      </button>`
    ).join('');

    defectGrid.querySelectorAll('.defect-tile').forEach((btn) => {
      btn.addEventListener('click', () => selectDefect(btn.dataset.defect));
    });
    selectDefect('good');
  }

  /* =========================================================
     7. LAB 5 — 3D Print Heat-Set Insert & Tolerance Calculator
     ========================================================= */
  const INSERT_SPECS = {
    M2:   { od: '3.2 ~ 3.5', holeDia: '3.05', depthExtra: '+0.6', minWall: '1.2', screw: 'M2 机牙螺丝（小智/MOSS 主力）' },
    M2_5: { od: '3.5 ~ 3.8', holeDia: '3.40', depthExtra: '+0.8', minWall: '1.4', screw: 'M2.5（树莓派/常见开发板孔）' },
    M3:   { od: '4.5 ~ 4.6', holeDia: '4.20', depthExtra: '+0.8', minWall: '1.6', screw: 'M3 标准（若买到 OD 5.0mm 则开孔 4.6mm）' },
    M4:   { od: '6.0',       holeDia: '5.60', depthExtra: '+1.0', minWall: '2.0', screw: 'M4 承重云台/底座固定' }
  };

  const FILAMENT_SPECS = {
    PLA:  { ironTemp: '195~215℃', coolSec: '10~15 秒', slicer: '≥3 层墙 · ≥20% 填充', tip: 'PLA 玻璃化温度仅 60℃，严禁超过 225℃，防止瞬间碳化溢胶或螺母陷穿。' },
    PETG: { ironTemp: '225~245℃', coolSec: '15~20 秒', slicer: '≥3 层墙 · ≥25% 填充', tip: 'PETG 粘韧耐冲击，适合 MOSS 机械臂/电机支架；235℃ 左右顺滑下沉最舒服。' },
    ABS:  { ironTemp: '245~270℃', coolSec: '15~20 秒', slicer: '≥4 层墙 · ≥25% 填充', tip: 'ABS/ASA 耐高温不易软化，热熔后抗拔力极强；注意保持桌面通风排烟。' }
  };

  let selInsert = 'M2';
  let selFilament = 'PLA';

  const insertChips = Array.from(document.querySelectorAll('[data-insert]'));
  const filChips = Array.from(document.querySelectorAll('[data-filament]'));
  const calcHole = document.getElementById('calcHole');
  const calcTemp = document.getElementById('calcTemp');
  const calcWall = document.getElementById('calcWall');
  const calcDepth = document.getElementById('calcDepth');
  const calcNote = document.getElementById('calcNote');
  const calcSvgSlot = document.getElementById('calcSvgSlot');

  function updateInsertCalc() {
    const ins = INSERT_SPECS[selInsert];
    const fil = FILAMENT_SPECS[selFilament];
    insertChips.forEach((b) => b.classList.toggle('active', b.dataset.insert === selInsert));
    filChips.forEach((b) => b.classList.toggle('active', b.dataset.filament === selFilament));

    if (calcHole) calcHole.textContent = `Ø ${ins.holeDia} mm`;
    if (calcTemp) calcTemp.textContent = fil.ironTemp;
    if (calcWall) calcWall.textContent = `≥ ${ins.minWall} mm`;
    if (calcDepth) calcDepth.textContent = `螺母高 ${ins.depthExtra} mm`;
    if (calcNote) {
      calcNote.innerHTML = `<b>适配规格</b>：铜螺母常见外径 ${ins.od} mm（${ins.screw}）。<br><b>切片建议</b>：${fil.slicer}，压入后静置冷却 ${fil.coolSec}。${fil.tip}`;
    }
    if (calcSvgSlot) {
      calcSvgSlot.innerHTML = D.renderHeatInsertSVG({
        holeDia: ins.holeDia,
        minWall: ins.minWall,
        ironTemp: fil.ironTemp
      });
    }
  }

  insertChips.forEach((b) => b.addEventListener('click', () => { selInsert = b.dataset.insert; updateInsertCalc(); }));
  filChips.forEach((b) => b.addEventListener('click', () => { selFilament = b.dataset.filament; updateInsertCalc(); }));
  updateInsertCalc();

  /* =========================================================
     8. Exploded Hardware Assembly Slider
     ========================================================= */
  const explodeRange = document.getElementById('explodeRange');
  const explodePctLabel = document.getElementById('explodePct');
  const explodeSvgSlot = document.getElementById('explodeSvgSlot');

  function updateExplode() {
    const val = Number(explodeRange ? explodeRange.value : 70);
    if (explodePctLabel) explodePctLabel.textContent = `${val}%`;
    if (explodeSvgSlot) explodeSvgSlot.innerHTML = D.renderExplodedHardwareSVG(val);
  }
  if (explodeRange) {
    explodeRange.addEventListener('input', updateExplode);
  }
  updateExplode();

  /* =========================================================
     9. LocalStorage Persisted 7-Day Maker Checklist
     ========================================================= */
  const STORAGE_KEY = 'latpaw_soldering_guide_checklist_v1';
  const checks = Array.from(document.querySelectorAll('.chk input[type="checkbox"]'));
  const progBarEl = document.getElementById('chkProgBar');
  const progTextEl = document.getElementById('chkProgText');
  const resetBtn = document.getElementById('chkResetBtn');

  function loadChecks() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      checks.forEach((cb, i) => {
        const key = cb.dataset.id || `c${i}`;
        cb.checked = Boolean(saved[key]);
        cb.closest('.chk')?.classList.toggle('done', cb.checked);
      });
    } catch {}
    refreshCheckProgress();
  }

  function saveChecks() {
    const state = {};
    checks.forEach((cb, i) => {
      const key = cb.dataset.id || `c${i}`;
      state[key] = cb.checked;
      cb.closest('.chk')?.classList.toggle('done', cb.checked);
    });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    refreshCheckProgress();
  }

  function refreshCheckProgress() {
    const total = checks.length;
    const done = checks.filter((c) => c.checked).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    if (progBarEl) progBarEl.style.width = `${pct}%`;
    if (progTextEl) {
      let msg = `已完成 ${done} / ${total} 项（${pct}%）`;
      if (done === total && total > 0) msg += ' 🎉 恭喜出师！你已是真正的全栈硬件创客！';
      else if (pct >= 50) msg += ' · 进度过半，离点亮第一台 AI 硬件只有一步之遥！';
      progTextEl.textContent = msg;
    }
  }

  checks.forEach((cb) => cb.addEventListener('change', saveChecks));
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!confirm('确定要清空所有学习打卡进度吗？')) return;
      checks.forEach((cb) => {
        cb.checked = false;
        cb.closest('.chk')?.classList.remove('done');
      });
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      refreshCheckProgress();
    });
  }
  /* =========================================================
     10. Glossary / Soldering Consumables & Accessories Encyclopedia
     ========================================================= */
  const GLOSSARY_ITEMS = [
    {
      cat: 'desolder',
      icon: '🧶',
      name: '吸锡带',
      en: 'Solder Wick / Desoldering Braid',
      level: '新手必买',
      levelClass: 'green',
      what: '由极细的纯铜丝编织成的扁平铜网带，通常预浸了松香。受热后利用金属铜的毛细虹吸效应，像海绵一样把焊盘上多余的液态焊锡“吸”进铜网里。',
      howto: '① 在焊点或吸锡带前端点一点助焊膏；② 把吸锡带平压在焊点上；③ 用带少量锡的宽面 K 头/D 头压住吸锡带加热 2~3 秒；④ 看到铜网变银吸满锡后，<b>烙铁和吸锡带必须同时提起来！</b>剪掉用过的银色废段。',
      spec: '推荐宽度 2.0mm 或 2.5mm（如 Goots / 宝工 / 鹿仙子）',
      ban: '严禁先移开烙铁留下吸锡带！半秒凝固后吸锡带会死死焊在板子上，硬拽直接撕掉铜焊盘！'
    },
    {
      cat: 'clean',
      icon: '🧴',
      name: '洗板水 / 99% 无水酒精 (IPA)',
      en: 'PCB Cleaner / Isopropyl Alcohol',
      level: '强烈推荐',
      levelClass: 'blue',
      what: '用来溶解焊完后残留在 PCB 表面黄褐色、黏糊糊的松香和助焊剂。既能让电路板恢复出厂般干爽，也能避免残渣吸潮、沾灰导致高频/高阻电路（如音频、传感器）漏电或串扰。',
      howto: '① <b>确保断电且板子完全冷却</b>；② 用防静电硬毛刷或棉签蘸少量 99% IPA / 环保洗板水，在焊点周围打圈轻刷溶解松香；③ 立刻用无尘纸/干净纸巾把溶解液吸走擦干（否则挥发后又留白霜）；④ 晾干 3~5 分钟确认彻底挥发再上电。',
      spec: '日常 DIY 强烈推荐 99% 异丙醇 (IPA) 或 99.7% 无水乙醇（配按压酒精瓶 + 防静电硬毛刷）',
      ban: '① 严禁接触 INMP441 麦克风拾音孔、轻触按键缝隙、电位器、蜂鸣器与 OLED 屏幕！② 强效洗板水易溶花 ABS/树脂 3D 打印件；③ 易燃品，严禁靠近通电发红的电烙铁！'
    },
    {
      cat: 'desolder',
      icon: '💉',
      name: '手动吸锡器（吸锡泵）',
      en: 'Solder Sucker / Desoldering Pump',
      level: '强烈推荐',
      levelClass: 'blue',
      what: '一根带弹簧活塞的“真空抽气筒”。擅长清理通孔焊盘、排针、电解电容、电源插座这类锡量大的直插焊点——吸锡带吸大坨锡太费带子，先用吸锡器一抽一大半，再用吸锡带精修最省心！',
      howto: '① 按下顶部推杆上膛锁住；② 烙铁从一侧把通孔里的焊锡彻底融化（看到反面也化开）；③ 把吸锡器硅胶耐热嘴紧贴焊点另一侧；④ 迅速按下释放按钮“啪”一声抽走液态锡，再移开烙铁。',
      spec: '优先买带「耐高温软硅胶嘴」的款式（如 SS-02 同款金属筒），密封性比硬塑料嘴强 3 倍',
      ban: '定期拧开筒身倒掉里面凝固的废锡渣，否则碎锡屑会堵死活塞或掉回电路板引发短路。'
    },
    {
      cat: 'desolder',
      icon: '❄️',
      name: '低温锡（138℃ 铋锡合金）',
      en: 'Low-Melt Alloy (Sn42/Bi58)',
      level: '进阶神药',
      levelClass: 'purple',
      what: '熔点仅 138℃（普通有铅 183℃、无铅 217℃）的特种焊锡丝/膏。把它融进原本的顽固多脚焊点里，能把整排焊锡的熔点拉低且保持液态好几秒，轻松无损拆下 Type-C 母座、多脚排针和芯片！',
      howto: '① 在要拆的多脚元件所有引脚上堆涂 138℃ 低温锡，让它与原厂焊锡充分混合；② 烙铁在各引脚间快速来回扫热，所有脚同时保持熔融；③ 镊子轻轻一提元件就完整下来了；④ <b>拆完必须用吸锡带把焊盘上的低温锡彻底清理干净</b>，再换回正常焊锡焊新件！',
      spec: '买小卷 138℃ 低温锡丝（20g 就能用很久），专攻难拆件',
      ban: '铋锡合金极脆、抗震差！绝对不能拿它当主力焊锡去焊日常电路，拆完务必清理干净防污染新焊点。'
    },
    {
      cat: 'clean',
      icon: '🍯',
      name: '免洗助焊膏 & 块状松香',
      en: 'No-Clean Flux Paste & Rosin',
      level: '新手必买',
      levelClass: 'green',
      what: '焊接的“润滑剂 + 卸妆水”。金属铜暴露在空气中几分钟就会氧化，单靠焊锡丝内部那一点松香芯在补焊/拖焊时很快烧干；额外点一点助焊膏能瞬间除氧化、降低表面张力，让连锡自动分开、焊点饱满圆润。',
      howto: '① 焊完发暗、拉尖、连锡、拖焊多脚芯片（如 74HC595）或用吸锡带前，用针筒挤小米粒大小涂在焊点上；② 正常上烙铁加热 1~2 秒，焊锡立刻丝滑归位；③ 冷却后可用棉签蘸酒精擦净多余残胶。',
      spec: '首选针筒装免洗助焊膏（如正品 NC-559 / RMA-223）或十块钱一盒的固态纯松香',
      ban: '严禁购买几块钱一大盒的「强酸性五金焊油/不锈钢焊膏」！强酸带导电性，一周内腐蚀烂你的电路板！'
    },
    {
      cat: 'clean',
      icon: '🧽',
      name: '黄铜清洁丝球 & 高温海绵',
      en: 'Brass Wool & Cellulose Sponge',
      level: '新手必买',
      levelClass: 'green',
      what: '用来在焊接间隙擦掉烙铁头上发黑的助焊剂焦渣和旧锡。干净闪亮的烙铁头导热效率是发黑烙铁头的 5 倍以上。',
      howto: '① <b>黄铜丝球（推荐主力）</b>：干用无需加水，烙铁头轻轻插进去转两下即光亮如新，且不会让烙铁头瞬间降温；② <b>高温海绵</b>：务必先用清水浸湿再<b>用力挤干到“微潮不滴水”</b>，轻蹭一两下即可。',
      spec: '带加重金属底座的黄铜丝球（防拉翻），替换球 ¥3 一个',
      ban: '① 严禁用普通纸巾、湿抹布擦热烙铁头！② 千万别把海绵泡在汪水里，350℃ 烙铁骤冷极易导致表面镀铁层爆裂报废。'
    },
    {
      cat: 'clean',
      icon: '✨',
      name: '烙铁头复活膏',
      en: 'Tip Tinner / Refresher',
      level: '应急备选',
      levelClass: 'amber',
      what: '由温和活化剂 + 锡粉压成的白色小圆膏。当你忘关电源把烙铁头干烧发黑、完全“不沾锡”（焊锡像水珠一样滚落）时，它是起死回生的急救药。',
      howto: '① 把烙铁降到 300~330℃；② 将氧化发黑的烙铁头扎进复活膏里来回摩擦 2~3 秒（会冒一阵白烟，注意别吸）；③ 迅速放到黄铜丝球擦干净，立刻给烙铁头重新喂满一层新焊锡！',
      spec: '小铁盒装（约 ¥10），正常保养很少用到，备一盒救命',
      ban: '复活膏含一定化学活性剂，别当普通松香天天蘸！用完立刻擦净并厚挂一层普通焊锡保护。'
    },
    {
      cat: 'assist',
      icon: '🟨',
      name: '高温胶带（金手指 / Kapton）',
      en: 'Polyimide Kapton Tape',
      level: '强烈推荐',
      levelClass: 'blue',
      what: '茶色半透明聚酰亚胺绝缘胶带，能扛住 260℃~300℃ 高温不融化、撕下来几乎不留残胶！3D 打印与电子 DIY 双栖神器。',
      howto: '① <b>焊板保护</b>：贴住 INMP441 麦克风拾音孔防松香/酒精渗入，或热风枪吹芯片时遮挡旁边怕烫的塑料排座；② <b>电池绝缘</b>：包裹 18650 电池焊点与锂电池保护板防金属外壳短路；③ <b>临时固定</b>：把排针、小模块粘稳在桌上再焊接。',
      spec: '建议常备 10mm 和 20mm 两种宽度，一卷能用好几年',
      ban: '不要拿普通透明胶带或黑电工胶带代替高温胶带！遇热立刻熔化成一团撕不掉的黑胶泥。'
    },
    {
      cat: 'assist',
      icon: '🤲',
      name: '蓝丁胶 & PCB 夹具（第三只手）',
      en: 'Blu-Tack & Magnetic PCB Holder',
      level: '强烈推荐',
      levelClass: 'blue',
      what: '左手拿锡丝、右手拿烙铁，谁来按住乱跑的电路板和导线？除了带磁吸柱的金属夹具，老手最爱的秘密武器其实是几块钱一板的「蓝丁胶（可反复揉捏橡皮泥）」！',
      howto: '① 揪一小块蓝丁胶按在硅胶垫上，直接把两根待对接的导线、或小巧的 INMP441/OLED 模块按进去定姿，双手瞬间解放！② 焊大板或拆焊时用磁吸 PCB 夹具架空夹紧，方便正反翻面操作。',
      spec: '文具店/电商搜「蓝丁胶」¥8 + 选配带 4 颗磁吸柱的「PCB 夹具」',
      ban: '蓝丁胶只是定位辅助，不要让 350℃ 烙铁头直接扎进胶泥里（会发软发粘）；夹具鳄鱼夹务必套硅胶护套防咬破 PCB 走线。'
    },
    {
      cat: 'assist',
      icon: '🔥',
      name: '热缩管 & 剥线钳 & 硅胶线',
      en: 'Heat Shrink Tube & Silicone Wire',
      level: '新手必买',
      levelClass: 'green',
      what: '热缩管是受热收缩 50% 的绝缘套管，给裸露线头焊点穿上一层紧身绝缘衣；特软硅胶线外皮耐 200℃ 高温，烙铁不小心蹭到也不会化皮露铜，远胜发硬的 PVC 线。',
      howto: '① <b>铁律：焊接导线前先剪一段热缩管套进线里并推到远处！</b>② 用剥线钳剥出 3~4mm 铜丝、预挂锡对接焊牢；③ 把热缩管推回覆盖整个裸露焊点，用热风枪（约 150℃）或打火机外焰快速左右扫烤 2 秒收紧。',
      spec: '买一盒 1mm~6mm 混合热缩管盒装 + 24AWG & 28AWG 红黑黄蓝特软硅胶线',
      ban: '① 焊完才发现忘套热缩管只能剪掉重焊！② 用打火机烤时别停在原地猛烧，否则套管烤黑发脆。'
    },
    {
      cat: 'repair',
      icon: '🌫️',
      name: '焊锡膏（贴片回流专用）',
      en: 'Solder Paste (Sn63/Pb37 or SnBi)',
      level: '进阶贴片',
      levelClass: 'purple',
      what: '由微米级焊锡金属粉末 + 助焊剂混合成的灰色膏体（看起来像浅灰水泥）。它本身就是“泥状焊锡”，加热到熔点后会瞬间聚拢熔化成银亮焊点。',
      howto: '① 在嘉立创打样空板时顺带买一张钢网，用刮刀把锡膏均匀刷在 SMD 贴片焊盘上（少量手焊也可直接针筒点涂）；② 镊子摆好 0603 阻容与芯片；③ 放在迷你恒温加热台或用热风枪吹至熔融，元件会自动归位对齐（表面张力自对准）！',
      spec: '新手回流首选「183℃ 中温有铅针筒锡膏」，不用时放冰箱冷藏（4~10℃）延寿',
      ban: '① 切勿与「助焊膏」混淆！② 锡膏涂太多会造成芯片大面积连锡；③ 过期干硬结块的锡膏不要硬用。'
    },
    {
      cat: 'repair',
      icon: '💚',
      name: 'UV 固化绿油 + 漆包线',
      en: 'UV Solder Mask & Enamel Wire',
      level: '进阶救砖',
      levelClass: 'purple',
      what: '电路板的“皮肤移植套装”。当操作失误扯掉焊盘或刮断 PCB 走线时，用极细绝缘漆包线飞线搭桥，再涂一层 UV 绿油用紫光手电照 10 秒瞬间硬化绝缘固定。',
      howto: '① 刮开原走线 3mm 露铜 → 焊上 0.1mm 漆包线（漆包线端点直接沾锡 350℃ 烫 2 秒即可烫掉绝缘漆上锡）；② 万用表测通断确认修好；③ 薄涂一层 UV 绿油盖住飞线，用 395nm UV 紫光灯紧贴照射 10~20 秒固化。',
      spec: '针筒 UV 绿油（¥6）+ 0.1mm 直焊漆包线 + 小型 395nm UV 紫光手电',
      ban: 'UV 绿油一次不要挤成厚厚一坨！太厚紫光透不到底层会表面硬、里面稀烂，要分次薄涂固化。'
    }
  ];

  const glossaryGrid = document.getElementById('glossaryGrid');
  const glossaryCount = document.getElementById('glossaryCount');
  const glossaryFilterBtns = Array.from(document.querySelectorAll('[data-gcat]'));
  const glossarySearch = document.getElementById('glossarySearch');

  let activeGlossaryCat = 'all';

  function renderGlossary() {
    if (!glossaryGrid) return;
    const q = (glossarySearch?.value || '').trim().toLowerCase();
    const list = GLOSSARY_ITEMS.filter((item) => {
      const matchCat = activeGlossaryCat === 'all' || item.cat === activeGlossaryCat;
      if (!matchCat) return false;
      if (!q) return true;
      return `${item.name} ${item.en} ${item.what} ${item.howto} ${item.spec} ${item.ban}`
        .toLowerCase()
        .includes(q);
    });

    if (glossaryCount) {
      glossaryCount.textContent = `显示 ${list.length} / ${GLOSSARY_ITEMS.length} 项 · 点击分类或输入关键词速查`;
    }

    if (list.length === 0) {
      glossaryGrid.innerHTML = `<div class="note" style="grid-column:1/-1;margin:0">没有找到匹配「${q.replace(/[<>&"]/g, '')}」的耗材或工具，试试清空搜索或切换「全部」。</div>`;
      return;
    }

    glossaryGrid.innerHTML = list
      .map(
        (it) => `
        <article class="g-card">
          <div class="g-card-head">
            <div class="g-title-wrap">
              <div class="g-icon" aria-hidden="true">${it.icon}</div>
              <div>
                <div class="g-name">${it.name}</div>
                <span class="g-en">${it.en}</span>
              </div>
            </div>
            <span class="pill ${it.levelClass}">${it.level}</span>
          </div>
          <p class="g-what">${it.what}</p>
          <div class="g-box">
            <strong>✅ 正确用法</strong>
            ${it.howto}
          </div>
          <div class="g-box warn">
            <strong>⚠️ 踩坑禁区</strong>
            ${it.ban}
          </div>
          <div class="g-spec"><b>选购参考：</b>${it.spec}</div>
        </article>`
      )
      .join('');
  }

  glossaryFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGlossaryCat = btn.dataset.gcat;
      glossaryFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderGlossary();
    });
  });

  if (glossarySearch) {
    glossarySearch.addEventListener('input', renderGlossary);
  }
  renderGlossary();

  loadChecks();
})();
