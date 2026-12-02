(() => {
  const D = window.PrintDiagrams;

  /* =========================================================
     0. Theme Toggle (Synced with latpaw-theme)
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
    const saved = localStorage.getItem('latpaw-theme');
    if (saved === 'light' || saved === 'dark') applyTheme(saved);
  } catch {}

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem('latpaw-theme', next); } catch {}
    });
  }

  /* =========================================================
     1. Reading Progress & Nav Spy
     ========================================================= */
  const progressBar = document.getElementById('readProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function updateScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, (scrollTop / maxScroll) * 100).toFixed(1)}%`;
    }
    let cur = sections[0]?.id || '';
    for (const s of sections) {
      if (s.getBoundingClientRect().top <= 130) cur = s.id;
    }
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${cur}`));
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  /* =========================================================
     2. Hero Printer SVG
     ========================================================= */
  const heroSlot = document.getElementById('heroPrinterSlot');
  if (heroSlot) heroSlot.innerHTML = D.renderHeroPrinterSVG();

  /* =========================================================
     3. LAB 01 — Personal Route Decision Finder
     ========================================================= */
  const qState = { goal: 'gift', budget: 'mid', env: 'study' };

  const routeTag = document.getElementById('routeTag');
  const routeTitle = document.getElementById('routeTitle');
  const routeDesc = document.getElementById('routeDesc');
  const routeMachine = document.getElementById('routeMachine');
  const routeColor = document.getElementById('routeColor');
  const routeFilament = document.getElementById('routeFilament');
  const routeFirst = document.getElementById('routeFirst');

  function updateRoute() {
    document.querySelectorAll('[data-q]').forEach((btn) => {
      btn.classList.toggle('active', qState[btn.dataset.q] === btn.dataset.val);
    });

    let rec;
    if (qState.env === 'pet' || qState.budget === 'high') {
      if (qState.goal === 'gift' || qState.goal === 'figure') {
        rec = {
          tag: '封箱多色主力路线 · 最省心安全',
          title: '封箱式 CoreXY 机型 + 密封多色系统（如拓竹 P1S Combo）',
          desc: '全封闭透明门能防止小朋友或猫咪误触 220℃ 喷头与热床，同时自带活性炭过滤与减噪；密封式 AMS 兼作耗材防潮箱，直接一键打印 4 色定制礼物、多色铭牌与桌宠外壳。',
          machine: '封箱多色 Combo（约 ¥4,200~5,500）',
          color: '4 色自动换料 + 拆件拼装',
          filament: 'PLA / PETG（兼可打 ABS/ASA）',
          first: '用 MakerLab 打一个 4 色定制名牌灯箱或双色宠物牌'
        };
      } else {
        rec = {
          tag: '封箱实用/创客全能路线',
          title: '封箱式主机（单机起步，日后随时加装多色盒）',
          desc: '如果你的核心诉求是居家收纳、修补配件或小智/MOSS 电子外壳，封箱机能稳打耐热韧性好的 PETG/ABS，也更防尘安静；若预算充裕直接上 Combo，多色还能实现“PLA + PETG 互相做零间隙易撕支撑”神技！',
          machine: '拓竹 P1S / 创想 K1C 等封箱机',
          color: '单色主力 / 选配 AMS 防潮多色',
          filament: '哑光 PLA+ & 耐用 PETG',
          first: '测量抽屉尺寸，打一套 Gridfinity 模块化收纳盒'
        };
      }
    } else if (qState.budget === 'low') {
      rec = {
        tag: '高性价比单色尝鲜路线 · 零压力入坑',
        title: '静音桌面单色机（如拓竹 A1 mini 单机）+ 巧用分层换色',
        desc: '千元级就能获得全自动调平与超静音体验！别小看单色机：通过「切片暂停手动换料」照样能零废料打双色浮雕字牌/钥匙扣，打复杂彩色模型则用「分盘拆件拼装」或白色 PLA + 丙烯马克笔手涂。',
        machine: '拓竹 A1 mini 单机（约 ¥1,000~1,300）',
        color: '单色 + Z轴分层换色 / 拆件拼装',
        filament: '基础 PLA + 哑光白 PLA（浮雕神器）',
        first: '用 MakerLab 做一个刻自己名字的双色钥匙扣或透光照片浮雕'
      };
    } else if (qState.goal === 'gift' || qState.goal === 'figure') {
      rec = {
        tag: '桌面多色定制黄金路线 · 快乐感拉满',
        title: '开放式高速机 + 4 色供料 Combo（如拓竹 A1 / A1 mini Combo）',
        desc: '最适合个人定制礼物、趣味手办、多色挂件！Combo 套餐比单买便宜不少。记得配合“一盘多打”和“冲刷排入填充”技巧，把多色换料废料压到最低。',
        machine: '拓竹 A1 mini Combo / A1 Combo（约 ¥2,000~3,200）',
        color: '4 色自动换料（AMS lite / CFS）',
        filament: '哑光 PLA（黑/白/红/蓝/黄 基础色）',
        first: '同盘拼打 4 个多色个性化定制冰箱贴送朋友'
      };
    } else {
      rec = {
        tag: '全能单色主力路线 · 空间与尺寸均衡',
        title: '标准 256mm³ 桌面单色机（如拓竹 A1 单机 / 创想 Hi）',
        desc: '做家居收纳（Gridfinity）、键盘架或小智/MOSS 电子外壳，最看重 256mm³ 的实用大尺寸与极低耗材损耗。单色机零废料、速度飞快，将来真想玩多色还能随时加购多色扩展组件。',
        machine: '256mm³ 开放式单机（约 ¥1,800~2,400）',
        color: '单色高效打印 + 拆件多色拼装',
        filament: 'PLA+ 主力 + 1 卷 PETG（结构受力件）',
        first: '用卡尺量尺寸，打印一个严丝合缝的手机/耳机/硬件支架'
      };
    }

    if (routeTag) routeTag.textContent = rec.tag;
    if (routeTitle) routeTitle.textContent = rec.title;
    if (routeDesc) routeDesc.textContent = rec.desc;
    if (routeMachine) routeMachine.textContent = rec.machine;
    if (routeColor) routeColor.textContent = rec.color;
    if (routeFilament) routeFilament.textContent = rec.filament;
    if (routeFirst) routeFirst.textContent = rec.first;
  }

  document.querySelectorAll('[data-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      qState[btn.dataset.q] = btn.dataset.val;
      updateRoute();
    });
  });
  updateRoute();

  /* =========================================================
     4. LAB 02 — Mono vs Multi-Color Waste & Cost Simulator
     ========================================================= */
  let mcMode = 'ams';
  const mcModes = Array.from(document.querySelectorAll('[data-mcmode]'));
  const mcCountSlider = document.getElementById('mcCount');
  const mcCountLabel = document.getElementById('mcCountLabel');
  const mcOptCheck = document.getElementById('mcOpt');
  const mcOptWrap = document.getElementById('mcOptWrap');
  const mcSvgSlot = document.getElementById('mcSvgSlot');
  const mcTimeEl = document.getElementById('mcTime');
  const mcWasteEl = document.getElementById('mcWaste');
  const mcCostEl = document.getElementById('mcCost');
  const mcTipEl = document.getElementById('mcTip');

  function updateMcSim() {
    const count = Number(mcCountSlider ? mcCountSlider.value : 1);
    const optimized = Boolean(mcOptCheck && mcOptCheck.checked);
    if (mcCountLabel) mcCountLabel.textContent = `${count} 件`;
    mcModes.forEach((b) => b.classList.toggle('active', b.dataset.mcmode === mcMode));
    if (mcOptWrap) mcOptWrap.style.opacity = mcMode === 'ams' ? '1' : '0.45';

    const unitWeight = 22; // 22g custom 4-color keychain/desk charm
    const pricePerGram = 0.07; // ¥70 / kg standard PLA
    let modelG = unitWeight * count;
    let wasteG = 0;
    let hours = 0;
    let modeLabel = '';
    let tip = '';

    if (mcMode === 'mono') {
      wasteG = 0;
      hours = +(0.65 * count).toFixed(1);
      modeLabel = '纯单色打印';
      tip = '零废料、速度最快、表面最光滑！如果想要色彩，可以选白色 PLA 打完后用「丙烯马克笔」5 分钟自由手绘上色。';
    } else if (mcMode === 'layer') {
      wasteG = 2; // tiny manual swap purge
      hours = +(0.72 * count + 0.15).toFixed(1);
      modeLabel = '单色 Z 轴暂停分层换色';
      tip = '没有多色机也能玩！在切片软件里按层高插入「暂停」指令手动换线，几乎零废料就能打出立体双色/三色铭牌、钥匙扣和冰箱贴（仅限水平分层配色）。';
    } else if (mcMode === 'split') {
      modelG = 23 * count; // +1g for snap pins
      wasteG = 0;
      hours = +(0.82 * count + 0.25).toFixed(1);
      modeLabel = '拆件分盘单色拼装';
      tip = '资深玩家最推崇的“高颜值零废料”大法！像 MOSS 机器人外壳、手办眼睛/饰条分盘单色打印再用卡扣或胶水拼装，废料直接归零，单块失败还能单独补打。';
    } else {
      // AMS multi-color (~60 swaps across layers: fixed purge & prime tower per plate!)
      wasteG = optimized ? 34 : 74;
      const swapHours = optimized ? 1.4 : 2.1;
      hours = +(0.7 * count + swapHours).toFixed(1);
      modeLabel = optimized ? 'AMS 多色（已开省料优化）' : 'AMS 多色（默认未优化）';
      if (count === 1 && !optimized) {
        tip = '⚠️ 震撼真相：单打 1 个复杂多色小件且不优化时，换色冲刷废料（74g）竟然比模型本身（22g）还重 3 倍！试试拖动滑块「同盘多打几件」或勾选上方省料优化！';
      } else if (count >= 4) {
        tip = `✨ 摊薄神技生效！同盘打 ${count} 件产生的换色次数和打 1 件完全相同，废料被 ${count} 件平摊，单件成本瞬间大降！送朋友定制小礼物务必一盘拼满再打。`;
      } else {
        tip = '✅ 开启「冲刷系数 0.65 + 冲刷排入内部填充」后废料直接砍半！注意黑换白等深浅切换不要把冲刷系数压太低，以免白色发灰串色。';
      }
    }

    const totalG = modelG + wasteG;
    const costPerUnit = ((totalG * pricePerGram) / count).toFixed(1);

    if (mcSvgSlot) {
      mcSvgSlot.innerHTML = D.renderPurgeChartSVG({
        modelG,
        wasteG,
        totalG,
        hours,
        costPerUnit,
        modeLabel,
        count
      });
    }
    if (mcTimeEl) mcTimeEl.textContent = `${hours} 小时`;
    if (mcWasteEl) mcWasteEl.textContent = `${wasteG} g`;
    if (mcCostEl) mcCostEl.textContent = `¥${costPerUnit} / 件`;
    if (mcTipEl) mcTipEl.textContent = tip;
  }

  mcModes.forEach((b) => b.addEventListener('click', () => { mcMode = b.dataset.mcmode; updateMcSim(); }));
  if (mcCountSlider) mcCountSlider.addEventListener('input', updateMcSim);
  if (mcOptCheck) mcOptCheck.addEventListener('change', updateMcSim);
  updateMcSim();

  /* =========================================================
     5. LAB 03 — Personal DIY Equipment Configurator
     ========================================================= */
  const EQUIP_KITS = {
    mono_entry: {
      title: '🟢 单色极简入门档（书桌角落 · 零门槛尝鲜）',
      price: '≈ ¥1,250 ~ 1,550',
      desc: '用一台咖啡机的预算体验现代高速自动调平 3D 打印，静音小巧，适合先验证兴趣、打日常小件与双色分层定制。',
      rows: [
        { cat: '主机', item: '入门高速桌面单色机（如拓竹 A1 mini 单机，打印尺寸 180mm³）', price: '¥1,000~1,250', note: '全自动调平 + 静音校准，告别老式手拧螺母调平噩梦' },
        { cat: '耗材起步', item: '2~3 卷基础/哑光 PLA（推荐哑光白 + 炭黑 + 1 个你喜欢的彩色）', price: '¥130~180', note: '先从最省心的 PLA 入手，白色还能直接打透光浮雕照片！' },
        { cat: '防潮收纳', item: '带密封条塑料米桶/储物箱 + 变色硅胶干燥剂包', price: '¥35', note: '拆封不打的耗材立刻放进去防吸潮拉丝' },
        { cat: '必买小工具', item: '数显游标卡尺 + 斜口水口钳 + 去毛刺修边刀 + 401 瞬干胶', price: '¥75', note: '游标卡尺是个人定制配件的灵魂！水口钳专拆支撑' }
      ]
    },
    mono_pro: {
      title: '🔵 单色大尺寸实用档（收纳 / 硬件外壳 / 工程件主力）',
      price: '≈ ¥2,200 ~ 3,500',
      desc: '256mm³ 黄金尺寸几乎通吃 95% 网上开源模型，兼顾 PLA 外观件与耐摔耐热的 PETG/TPU 功能件。',
      rows: [
        { cat: '主机', item: '256mm³ 高速单色机（如拓竹 A1 单机 / P1S 单机 / 创想 K1C 等）', price: '¥1,800~3,100', note: '想打 ABS/ASA 或家里有猫娃优先选封箱款（如 P1S / K1C）' },
        { cat: '多材质耗材', item: 'PLA+ 2 卷 + PETG 1 卷（结构挂钩/外壳）+ TPU 95A 1 卷（减震软壳）', price: '¥240~300', note: '不同材质互补：PLA 好看，PETG 抗摔，TPU 有弹性' },
        { cat: '耗材烘干盒', item: '单卷/双卷主动加热耗材烘干机（最高 65~70℃）', price: '¥120~180', note: '打 PETG/TPU 或身处南方潮湿地区必备，彻底告别拉丝起泡' },
        { cat: '工具升级', item: '卡尺 + 水口钳 + 修边刀 + 丙烯马克笔套装（给单色件手绘上色）', price: '¥120', note: '配合电烙铁和 M2/M3 热熔螺母，轻松手搓小智/MOSS 硬件！' }
      ]
    },
    multi_desk: {
      title: '🩷 桌面多色定制套装（潮玩 / 礼物 / 彩牌快乐感天花板）',
      price: '≈ ¥2,200 ~ 3,300',
      desc: '直接上原厂多色 Combo 套餐，4 种颜色全自动无缝切换，适合做定制礼品、多色手办、冰箱贴与彩色铭牌。',
      rows: [
        { cat: '多色主机套', item: '开放式高速机 + 4 色供料 Combo（如拓竹 A1 mini Combo / A1 Combo）', price: '¥1,950~2,950', note: '买 Combo 套餐通常比后期单独补买多色扩展省几百元' },
        { cat: '多色耗材包', item: '4~6 卷哑光 PLA（白、黑、正红、天蓝、明黄、皮肤/灰色）', price: '¥260~360', note: '哑光 PLA 隐藏层纹效果一流，拼色高级感满满' },
        { cat: '防潮与废料', item: '开放式多色架防潮罩（或密封箱）+ 自打一个“接屎盒”', price: '¥40', note: 'AMS lite 为开放架，长时间不打建议拆下放密封箱防受潮' },
        { cat: '基础小工具', item: '游标卡尺 + 水口钳 + 修边刀 + 洗洁精（洗 PEI 板去手油）', price: '¥75', note: '多色打完偶尔有小毛边，修边刀一刮即平' }
      ]
    },
    multi_enclosed: {
      title: '🟣 封箱全能多色套装（家庭安全 · 一步到位终极体验）',
      price: '≈ ¥4,500 ~ 6,200+',
      desc: '封箱防尘降噪防误触 + 密封式 AMS 自动换色兼防潮，还能玩“PLA+PETG 零间隙易剥离支撑”黑科技！',
      rows: [
        { cat: '封箱多色套', item: 'CoreXY 全封闭多色套装（如拓竹 P1S Combo / 创想 K2 / 多色封箱机）', price: '¥4,200~5,500', note: '密封多色盒自带干燥剂槽，耗材放里面半个月都干爽' },
        { cat: '进阶耗材库', item: '4 色哑光 PLA + 1 卷 PETG（兼做 PLA 支撑界面层）+ 工程料备选', price: '¥320~420', note: 'PLA 与 PETG 互相不粘连，设成支撑接触面撕完底面如镜子般平整！' },
        { cat: '烘干与通风', item: '双卷烘干盒 + 硅胶防震垫（放桌下减振降噪）', price: '¥180', note: '打 ABS/ASA 时配合排风管引到窗外更安心' },
        { cat: '造物工具箱', item: '卡尺 + 水口钳 + 修边刀 + 磁铁(6×2mm) + 热熔螺母套装', price: '¥140', note: '磁吸 Gridfinity 收纳、电子外壳、复杂多色机甲通通拿下' }
      ]
    }
  };

  const eqTabs = Array.from(document.querySelectorAll('.seg-btn[data-eq]'));
  const eqTitle = document.getElementById('eqTitle');
  const eqPrice = document.getElementById('eqPrice');
  const eqDesc = document.getElementById('eqDesc');
  const eqTbody = document.getElementById('eqTbody');

  function renderEquip(key) {
    const k = EQUIP_KITS[key] || EQUIP_KITS.multi_desk;
    eqTabs.forEach((b) => b.classList.toggle('active', b.dataset.eq === key));
    if (eqTitle) eqTitle.textContent = k.title;
    if (eqPrice) eqPrice.textContent = k.price;
    if (eqDesc) eqDesc.textContent = k.desc;
    if (eqTbody) {
      eqTbody.innerHTML = k.rows
        .map(
          (r) => `
          <tr>
            <td><b>${r.cat}</b></td>
            <td>${r.item}</td>
            <td><code>${r.price}</code></td>
            <td class="muted">${r.note}</td>
          </tr>`
        )
        .join('');
    }
  }
  eqTabs.forEach((b) => b.addEventListener('click', () => renderEquip(b.dataset.eq)));
  renderEquip('multi_desk');

  /* =========================================================
     6. LAB 04 — Slicer 5-Parameter Visualizer
     ========================================================= */
  const sState = { layer: 0.2, walls: 2, infill: 15, support: 'tree', brim: false };

  const slicerSvgSlot = document.getElementById('slicerSvgSlot');
  const mTime = document.getElementById('mTime');
  const mMat = document.getElementById('mMat');
  const mFin = document.getElementById('mFin');
  const mStr = document.getElementById('mStr');
  const bTime = document.getElementById('bTime');
  const bMat = document.getElementById('bMat');
  const bFin = document.getElementById('bFin');
  const bStr = document.getElementById('bStr');
  const slicerAdvice = document.getElementById('slicerAdvice');

  function updateSlicer() {
    document.querySelectorAll('[data-sp]').forEach((btn) => {
      const k = btn.dataset.sp;
      const v = btn.dataset.val;
      const active =
        k === 'brim'
          ? String(sState.brim) === v
          : k === 'support'
            ? sState.support === v
            : Number(v) === sState[k];
      btn.classList.toggle('active', active);
    });

    if (slicerSvgSlot) slicerSvgSlot.innerHTML = D.renderSlicerPreviewSVG(sState);

    // Heuristic educational metrics (0..100)
    const timeMult = +(
      (0.2 / sState.layer) *
      (1 + (sState.walls - 2) * 0.14) *
      (1 + (sState.infill - 15) * 0.004) *
      (sState.support === 'grid' ? 1.2 : sState.support === 'tree' ? 1.12 : 1)
    ).toFixed(2);
    const matPct = Math.min(100, Math.round(28 + sState.walls * 10 + sState.infill * 0.45 + (sState.support === 'grid' ? 14 : sState.support === 'tree' ? 8 : 0)));
    const finPct = sState.layer <= 0.08 ? 98 : sState.layer <= 0.12 ? 88 : sState.layer <= 0.16 ? 76 : sState.layer <= 0.2 ? 62 : 40;
    const strPct = Math.min(100, Math.round(25 + sState.walls * 18 + Math.min(sState.infill, 50) * 0.45));
    const timeBar = Math.min(100, Math.round(timeMult * 36));

    if (mTime) mTime.textContent = `${timeMult}× 基准耗时`;
    if (mMat) mMat.textContent = `${matPct}% 相对用料`;
    if (mFin) mFin.textContent = finPct >= 85 ? '极细腻（近乎无层纹）' : finPct >= 70 ? '外观光滑' : finPct >= 55 ? '标准实用' : '较粗（草稿验证）';
    if (mStr) mStr.textContent = strPct >= 80 ? '高强度承重' : strPct >= 62 ? '结实耐用' : '日常摆件够用';

    if (bTime) bTime.style.width = `${timeBar}%`;
    if (bMat) bMat.style.width = `${matPct}%`;
    if (bFin) bFin.style.width = `${finPct}%`;
    if (bStr) bStr.style.width = `${strPct}%`;

    let tip = '';
    if (sState.infill === 100 && sState.layer <= 0.12) {
      tip = '💡 当前参数非常适合打印「透光浮雕照片（Lithophane）」！极细层高 + 100% 实心能让照片明暗过渡极其细腻。';
    } else if (sState.walls >= 3 && sState.infill <= 25) {
      tip = '✅ 黄金结构配方！3~4 层外墙 + 15~25% 陀螺仪填充，强度远超“2 墙 + 50% 填充”，还省料省时间，非常适合挂钩、支架和 3D 打印外壳。';
    } else if (sState.support === 'none') {
      tip = '⚠️ 当前关闭了支撑：如果模型有大于 50° 的悬空（如图中右侧横臂），底部会塌成面条！遇到悬空务必开启「树状支撑」。';
    } else if (sState.brim) {
      tip = '🛡️ 已开启 Brim 底面裙边：给接触面积小、瘦高或容易翘边的大平面模型增加一圈“抓地脚掌”，打完用修边刀 5 秒刮掉即可。';
    } else {
      tip = '👍 最百搭的新手日常参数：0.20mm 层高 + 2~3 墙 + 15% 填充 + 树状支撑，90% 的家居小物与玩具直接套用就非常稳！';
    }
    if (slicerAdvice) slicerAdvice.textContent = tip;
  }

  document.querySelectorAll('[data-sp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.sp;
      const v = btn.dataset.val;
      if (k === 'brim') sState.brim = v === 'true';
      else if (k === 'support') sState.support = v;
      else sState[k] = Number(v);
      updateSlicer();
    });
  });
  updateSlicer();

  /* =========================================================
     7. LAB 05 — Print Failure Diagnostic ER
     ========================================================= */
  const FAILURES = [
    {
      id: 'spaghetti',
      code: 'TOP 1 高发',
      name: '首层脱落 / 满盘“炒面”',
      look: '打印到一半模型从热床上松脱移位，喷嘴在空中持续吐丝，最后绕成一大团塑料面条（Spaghetti）。',
      cause: '① PEI 打印板沾了手指油脂导致抓地力归零；② 模型底面接触面积太小没开 Brim 裙边；③ 悬空处忘了开支撑。',
      fix: '取下 PEI 钢板用「洗洁精 + 温水」彻底洗去手油并擦干（千万别只用酒精擦！）；小底面模型开启 Brim 裙边，并且前 2 分钟盯紧首层粘牢再走开！'
    },
    {
      id: 'warping',
      code: '大件常客',
      name: '边角翘边（Warping）',
      look: '打印方盒子或大平板时，四个角慢慢向上翘起脱离热床，成品底面不平像香蕉。',
      cause: '房间有空调冷风/窗户穿堂风直吹导致塑料冷却收缩不均；或热床温度偏低、角落粘附力不够。',
      fix: '① 避开空调与风扇直吹（封箱机优势就在此）；② 切片开启「外侧 5~8mm Brim 裙边」压住边角；③ 确认 PLA 热床 55~65℃、PETG 热床 70~80℃，必要时涂一层固体胶棒。'
    },
    {
      id: 'stringing',
      code: '外观杀手',
      name: '满身蜘蛛网拉丝（Stringing）',
      look: '模型的两个立柱或缝隙之间牵着一根根像蜘蛛网一样的细塑料丝，PETG 尤其明显。',
      cause: '80% 是耗材吸水受潮，内部水汽把熔融塑料顶出喷嘴；其次是喷嘴温度偏高或回抽设置不足。',
      fix: '先把耗材放进烘干机烘 4~6 小时（PLA 50℃ / PETG 65℃）！已经打出来的小细丝别用手抠，用热风枪或打火机外焰 0.5 秒快速扫过瞬间回缩消失！'
    },
    {
      id: 'moisture',
      code: '隐形元凶',
      name: '耗材受潮起泡 / 咔嚓脆断',
      look: '打印时听到喷嘴发出轻微“噼啪”水汽爆裂声，模型表面布满麻点气泡，或者料丝拿在手里轻轻一弯直接脆断。',
      cause: 'PLA/PETG/TPU 暴露在空气中（尤其南方梅雨季湿度 >55%）持续吸水，220℃ 高温下水分瞬间汽化破坏塑料分子链。',
      fix: '用耗材烘干盒彻底烘干后再打；平时不打印的耗材立刻装进带干燥剂的密封箱或真空袋里！'
    },
    {
      id: 'overhang',
      code: '结构塌陷',
      name: '悬垂底面像面条塌陷',
      look: '模型手臂、下巴、桥接底面等悬空区域一团乱丝下垂，表面极粗糙。',
      cause: 'FDM 塑料是挤出来靠下方托住的，超过 45°~55° 的悬空没有支撑就会受重力下坠。',
      fix: '切片软件中勾选「启用支撑 → 类型选树状（自动）」，并适当放慢悬垂打印速度、开满模型冷却风扇；若有多色系统，把支撑界面层设成不同材质（PLA 配 PETG）底面光滑如镜！'
    },
    {
      id: 'bleed',
      code: '多色专属',
      name: '多色串色 / 浅色发灰脏污',
      look: '白色或黄色模型在黑色/深红图案齐平的那几层，出现了一圈淡淡的灰色污带。',
      cause: '黑换白时为了省料把「冲刷系数」调得太低（如 <0.5），或者勾选了“冲刷入内部填充”但模型白色外墙太薄导致里面深色透了出来。',
      fix: '单独把“深色 → 浅色”的冲刷体积调回默认（或 0.8~1.0）；浅色薄壁模型（如白色手办）取消勾选「冲刷至对象填充」，避免内衬透黑。'
    },
    {
      id: 'tolerance',
      code: '定制必踩',
      name: '卡扣装不进 / 圆孔缩水',
      look: '自己画的 10mm 轴死活塞不进 10mm 孔，或者打印的手机壳、电路板壳紧到掰断都卡不进去。',
      cause: '热熔塑料挤出时会向两侧略微膨胀，圆孔打印又会轻微向内收缩，FDM 绝对不能按“零公差”建模！',
      fix: '建模时活动配合留 `+0.2~0.3mm` 间隙，紧配卡扣留 `+0.15mm`；在切片软件里开启「X-Y 孔洞尺寸补偿 `+0.1mm`」，大件打印前先切一小块花 10 分钟试配！'
    },
    {
      id: 'layerlines',
      code: '颜值扣分',
      name: '层纹明显 / 侧面波浪振纹',
      look: '模型侧面有一圈圈粗糙台阶感，或者转角后跟着几道淡淡的波浪鬼影（Ringing）。',
      cause: '层高选了较粗的 0.28mm；打印机放在摇晃的轻薄书桌上高速狂震；或换了位置后没重新跑振动补偿。',
      fix: '外观件将层高降到 `0.16mm` 或 `0.12mm` 并选用「哑光 PLA」（天生遮层纹神器！）；把打印机挪到稳固厚重的桌面上并重新运行一次机器自带的「振动补偿校准」。'
    }
  ];

  const failGrid = document.getElementById('failGrid');
  const failSvgSlot = document.getElementById('failSvgSlot');
  const failTitle = document.getElementById('failTitle');
  const failLook = document.getElementById('failLook');
  const failCause = document.getElementById('failCause');
  const failFix = document.getElementById('failFix');

  function selectFailure(id) {
    const f = FAILURES.find((x) => x.id === id) || FAILURES[0];
    document.querySelectorAll('.defect-tile').forEach((t) => t.classList.toggle('active', t.dataset.fid === f.id));
    if (failSvgSlot) failSvgSlot.innerHTML = D.renderFailureSVG(f.id);
    if (failTitle) failTitle.innerHTML = `${f.name} <span class="pill red">${f.code}</span>`;
    if (failLook) failLook.textContent = f.look;
    if (failCause) failCause.textContent = f.cause;
    if (failFix) failFix.textContent = f.fix;
  }

  if (failGrid) {
    failGrid.innerHTML = FAILURES.map(
      (f) => `
      <button type="button" class="defect-tile" data-fid="${f.id}">
        <div class="tag-sm">${f.code}</div>
        <strong>${f.name.split('（')[0]}</strong>
      </button>`
    ).join('');
    failGrid.querySelectorAll('.defect-tile').forEach((b) => {
      b.addEventListener('click', () => selectFailure(b.dataset.fid));
    });
    selectFailure('spaghetti');
  }

  /* =========================================================
     8. 7-Day Starter Checklist (LocalStorage Persisted)
     ========================================================= */
  const STORE_KEY = 'latpaw_3dprint_guide_checklist_v1';
  const chks = Array.from(document.querySelectorAll('.chk input[type="checkbox"]'));
  const progBarEl = document.getElementById('chkProgBar');
  const progTextEl = document.getElementById('chkProgText');
  const resetBtn = document.getElementById('chkResetBtn');

  function refreshChks() {
    const total = chks.length;
    const done = chks.filter((c) => c.checked).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    if (progBarEl) progBarEl.style.width = `${pct}%`;
    if (progTextEl) {
      let txt = `已完成 ${done} / ${total} 项（${pct}%）`;
      if (done === total && total > 0) txt += ' 🎉 恭喜解锁家庭桌面造物自由！';
      else if (pct >= 50) txt += ' · 你已经越过最难的新手门槛了！';
      progTextEl.textContent = txt;
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    chks.forEach((cb, i) => {
      const id = cb.dataset.id || `p${i}`;
      cb.checked = Boolean(saved[id]);
      cb.closest('.chk')?.classList.toggle('done', cb.checked);
    });
  } catch {}
  refreshChks();

  chks.forEach((cb) => {
    cb.addEventListener('change', () => {
      const state = {};
      chks.forEach((c, i) => {
        const id = c.dataset.id || `p${i}`;
        state[id] = c.checked;
        c.closest('.chk')?.classList.toggle('done', c.checked);
      });
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
      refreshChks();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!confirm('确定要清空所有 3D 打印上手打卡进度吗？')) return;
      chks.forEach((c) => {
        c.checked = false;
        c.closest('.chk')?.classList.remove('done');
      });
      try { localStorage.removeItem(STORE_KEY); } catch {}
      refreshChks();
    });
  }
  /* =========================================================
     9. Post-Processing 3-Tier Switcher (Sanding / Polishing / Painting)
     ========================================================= */
  const PP_TIERS = {
    lazy: {
      title: '🥉 L1 懒人直出档（0 打磨 · 靠好耗材与参数直接出片）',
      sub: '适合：家居收纳盒、支架、功能结构件、以及本身纹理感就很酷的摆件（覆盖 90% 日常需求）。',
      badges: ['耗时 3~5 分钟', '零粉尘零异味', '额外花费 ¥0'],
      steps: [
        { k: 'STEP 01', t: '打印前选对“自带滤镜”的耗材', d: '选「哑光 PLA（Matte）」或「闪光星空/木纹/大理石 PLA」，这类耗材表面漫反射极强，肉眼几乎看不清层纹！' },
        { k: 'STEP 02', t: '切片压低层高 + 开变层高', d: '外观件将层高设为 0.16mm（甚至 0.12mm），弧面顶部开启切片软件的「可变层高」一键磨平“等高线”台阶。' },
        { k: 'STEP 03', t: '水口钳拆支撑 + 修边刀顺滑倒角', d: '用斜口水口钳拆干净树状支撑，修边刀沿着底部 Brim 边轻轻一刮，瞬间去掉毛刺。' },
        { k: 'STEP 04', t: '0.5 秒热风去拉丝', d: '如果表面有几根细小拉丝，拿热风枪（或打火机外焰）远距离 0.5 秒快速一扫，细丝瞬间回缩消失！' }
      ],
      tools: '仅需随手小工具：斜口水口钳 + 去毛刺修边刀（无需砂纸、无需油漆）。',
      warn: '打火机扫拉丝千万别停在原地烤超过 1 秒，否则白色 PLA 表面会发黄熏黑或变形！'
    },
    marker: {
      title: '🥈 L2 居家丙烯手涂档（书桌友好 · 无毒无臭玩出动漫感）',
      sub: '适合：单色白色/浅灰打印的卡通手办、宠物模型、立体徽章、个性化定制小礼物。',
      badges: ['耗时 20~60 分钟', '卧室/书桌可用', '耗材投入 ≈ ¥35'],
      steps: [
        { k: 'STEP 01', t: '用白色或浅灰色 PLA 打印', d: '浅色底材发色最正！如果表面有明显支撑疤痕，用 400 目水砂纸蘸水稍微修平几下即可（其余光滑面甚至可以免磨）。' },
        { k: 'STEP 02', t: '防渗色小秘诀（可选但超实用）', d: '直接往裸露层纹上涂水彩/马克笔容易顺着缝隙轻微渗色。薄喷一层水性消光底漆，或采用「干笔薄涂 2~3 遍」即可彻底防渗！' },
        { k: 'STEP 03', t: '丙烯马克笔分层上色 + 漫画勾线', d: '先用粗头丙烯马克笔铺大面积底色（晾干 5 分钟再叠第二层），再用 0.7mm 极细黑笔勾勒眼睛与边线，立刻呈现二次元手绘质感！' },
        { k: 'STEP 04', t: '封层保护漆防手汗蹭掉', d: '彻底晾干后，刷一层水性哑光保护油（或阳台薄喷一遍消光保护漆），把玩再久也不掉色！' }
      ],
      tools: '高遮盖力丙烯马克笔套装（软头/细头如派司克/恩米）+ 400 目水砂纸 + 水性消光保护漆。',
      warn: '别买廉价透明水彩笔！必须选「高遮盖力丙烯颜料/丙烯马克笔」，深浅色才能互相完美覆盖不露底色。'
    },
    pro: {
      title: '🥇 L3 手办级水磨喷漆档（彻底消除层纹 · 工业烤漆/模型质感）',
      sub: '适合：钢铁侠头盔、流浪地球 550W MOSS 外壳精修、高质量展示雕塑与收藏级手办。',
      badges: ['耗时 3~8 小时', '需阳台通风操作', '成品媲美注塑手办'],
      steps: [
        { k: 'STEP 01', t: '粗磨修形（180 → 240 目水磨）', d: '先铲平支撑印记和拼缝高低差；用 180~240 目水砂纸蘸水打磨，把肉眼明显的粗层纹压平。' },
        { k: 'STEP 02', t: '填缝补土 + 喷高填充水补土', d: '大接缝用模型牙膏补土/AB补土填平；全件去阳台薄喷 1~2 遍「高填充灰水补土（500~1000目）」，它会自动填满细微层纹并暴露所有瑕疵。' },
        { k: 'STEP 03', t: '逐级水磨精抛（400 → 800 → 1500目）', d: '水补土彻底干透后，按 400→800→1200~2000 目蘸水打磨，直到摸起来像鸡蛋壳般丝滑！若有漏出凹坑就再补喷一次水补土复磨。' },
        { k: 'STEP 04', t: '分色遮盖 + 少量多次喷漆封层', d: '贴模型分色胶带遮盖不同区域；喷罐距离 15~20cm 扫喷（宁薄勿厚防流挂），干透后喷「消光漆（高级磨砂）」或「亮光清漆（镜面烤漆）」封层！' }
      ],
      tools: '水砂纸套装（240/400/800/1500/2000 目）+ 模型牙膏补土 + 水补土喷罐 + 模型分色遮盖带 + 郡仕/优速达水性漆或喷罐 + 防尘口罩。',
      warn: '① 全程务必蘸水湿磨（防 PLA 受热融化 & 防吸入粉尘）；② 喷罐与水补土有挥发气味，必须在室外阳台/抽风箱操作并戴口罩，严禁在密闭卧室直接喷漆！'
    }
  };

  const ppBtns = Array.from(document.querySelectorAll('[data-pp]'));
  const ppTitle = document.getElementById('ppTitle');
  const ppSub = document.getElementById('ppSub');
  const ppBadges = document.getElementById('ppBadges');
  const ppSteps = document.getElementById('ppSteps');
  const ppTools = document.getElementById('ppTools');
  const ppWarn = document.getElementById('ppWarn');

  function renderPostProcess(key) {
    const t = PP_TIERS[key] || PP_TIERS.marker;
    ppBtns.forEach((b) => b.classList.toggle('active', b.dataset.pp === key));
    if (ppTitle) ppTitle.textContent = t.title;
    if (ppSub) ppSub.textContent = t.sub;
    if (ppBadges) {
      ppBadges.innerHTML = t.badges.map((b, i) => `<span class="pill ${i === 0 ? 'pink' : i === 1 ? 'green' : 'cyan'}">${b}</span>`).join('');
    }
    if (ppSteps) {
      ppSteps.innerHTML = t.steps
        .map(
          (s) => `
          <div class="pp-step">
            <span class="pp-step-num">${s.k}</span>
            <b>${s.t}</b>
            <p>${s.d}</p>
          </div>`
        )
        .join('');
    }
    if (ppTools) ppTools.textContent = t.tools;
    if (ppWarn) ppWarn.textContent = t.warn;
  }

  ppBtns.forEach((b) => b.addEventListener('click', () => renderPostProcess(b.dataset.pp)));
  renderPostProcess('marker');

})();
