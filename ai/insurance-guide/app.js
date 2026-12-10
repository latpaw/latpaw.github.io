// 普通人保险完全避坑指南 · 全交互引擎

(() => {
  const DATA = window.INSURANCE_DATA;
  const DIAG = window.InsuranceDiagrams;

  /* =========================================================
     0. Theme Sync, Reading Progress & Nav Scroll Spy
     ========================================================= */
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const readProgress = document.getElementById('readProgress');

  function syncThemeUI() {
    const isLight = document.documentElement.dataset.theme === 'light';
    themeToggle.title = isLight ? '切换到暗色主题' : '切换到浅色主题';
    themeIcon.innerHTML = isLight
      ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
  }

  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('latpaw-theme', next);
    } catch {}
    syncThemeUI();
  });
  syncThemeUI();

  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    readProgress.style.width = `${pct.toFixed(1)}%`;

    let activeId = '';
    for (const sec of sections) {
      if (sec.offsetTop - 110 <= scrollTop) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`);
    });
  }
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* =========================================================
     1. Hero Interactive Protection Pyramid
     ========================================================= */
  const heroPyramidSlot = document.getElementById('heroPyramidSlot');
  const pyramidNote = document.getElementById('pyramidNote');
  let activePyramidLayer = 'all';

  const LAYER_NOTES = {
    all: '<strong>配置铁律：</strong>像盖房子一样从下往上买！先把国家基本医保打牢，再花几百块配齐百万医疗/西湖益联保+意外险，接着为挣钱的大人加配重疾和定寿，最后有 10 年闲钱才碰储蓄险。',
    base: '<strong>L1 · 国家基本医保（绝对必买第 1 名）：</strong>无论年龄和健康状况都能参保、终身有效。职工医保尽量别断缴，自由职业/老人/孩子务必按年交城乡居民医保，它是所有商保报销 100% 的前提！',
    commercial: '<strong>L2 · 百元高杠杆层（预算紧张也能买齐）：</strong>身体健康的年轻人花约 ¥500/年 就能配齐「20年保证续保百万医疗险 + 综合意外险」；买不了百万医疗的老人或慢性病人群，立刻用「西湖益联保/各地惠民保 + 老人意外险」接盘！',
    income: '<strong>L3 · 收入与家庭责任护盾：</strong>家庭经济支柱生大病停工 3~5 年怎么办？靠「重疾险」赔一笔现金发工资；万一极端离世房贷谁还？靠「定期寿险」兜底；有车一族同步配齐核心 4 项车险。',
    wealth: '<strong>L4 · 锦上添花与长期闲钱规划：</strong>前面三层全部配齐后，如果还有 10 年以上绝对不动的闲钱、又怕股市基金波动，再考虑 2.0% 预定利率时代的养老年金/增额终身寿/分红险，以及百元级家财险防漏水。'
  };

  function renderHeroPyramid() {
    heroPyramidSlot.innerHTML = DIAG.renderHeroPyramidSVG(activePyramidLayer);
    pyramidNote.innerHTML = LAYER_NOTES[activePyramidLayer] || LAYER_NOTES.all;
    heroPyramidSlot.querySelectorAll('.pyr-layer').forEach((g) => {
      g.addEventListener('click', () => {
        const layer = g.dataset.layer;
        activePyramidLayer = activePyramidLayer === layer ? 'all' : layer;
        renderHeroPyramid();
      });
    });
  }
  renderHeroPyramid();

  /* =========================================================
     2. INTERACTIVE LAB 01: 30-Second Family Configurator
     ========================================================= */
  const cfgState = {
    stage: 'single',
    health: 'good',
    region: 'hz',
    car: 'none',
    budget: 'normal'
  };

  document.querySelectorAll('[data-cfg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.cfg;
      const val = btn.dataset.val;
      cfgState[key] = val;
      document.querySelectorAll(`[data-cfg="${key}"]`).forEach((b) => {
        b.classList.toggle('active', b.dataset.val === val);
      });
      renderConfigurator();
    });
  });

  function renderConfigurator() {
    const { stage, health, region, car, budget } = cfgState;
    const isHz = region === 'hz';
    const localHmb = isHz ? '西湖益联保（升级版 ¥300/年，可刷医保个账）' : '当地政府指导惠民保（如沪惠保/普惠保等，约 ¥100~¥200/年）';

    let badge = '专属保障方案';
    let title = '';
    let summary = '';
    let estCost = '';
    const must = [];
    const avoid = [];
    let tip = '';

    // 1. Base Medicare always first
    must.push('<strong>基本医保（职工/城乡居民）</strong>：绝对地基，确保不断缴；先问公司 HR 是否已有免费企业补充医疗！');

    if (stage === 'parents') {
      badge = '长辈孝心防坑方案';
      title = '父母核心思路：主攻「大病住院报销 + 摔倒骨折意外」';
      summary = '55~70 岁长辈保费贵、健康告知严，绝不能硬买重疾险！把钱花在刀刃上，优先守住住院医疗和意外摔伤两大高频风险。';

      if (health === 'good') {
        must.push('<strong>20年保证续保百万医疗险</strong>（若年龄在 60 岁内且体检通过，优先首选，约 ¥1,500~¥2,600/年）');
        must.push(`<strong>${localHmb}</strong>（作为无门槛备胎，尤其 60 岁以上强烈建议连年参保不断保）`);
        estCost = '约 ¥1,800 ~ ¥3,000 / 人·年';
      } else if (health === 'mild') {
        must.push('<strong>百万医疗险（走智能核保）或 防癌医疗险</strong>（专门报销最高发的恶性肿瘤，三高/糖尿病大多也能买，约 ¥700~¥1,500/年）');
        must.push(`<strong>${localHmb}</strong>（0健康告知、带病可赔，切记年年续保别断保！）`);
        estCost = '约 ¥1,000 ~ ¥1,900 / 人·年';
      } else {
        must.push(`<strong>${localHmb}</strong>（核心主力！不限健康状况、既往症可赔、0等待期，千万连续参保别中断！）`);
        must.push('<strong>普惠型防癌医疗险（若未患癌）</strong>：针对最高发的癌症做高额报销补强（约 ¥800~¥1,600/年）');
        estCost = '约 ¥500 ~ ¥1,800 / 人·年';
      }
      must.push('<strong>老人综合意外险（约 ¥150~¥300/年）</strong>：重点看意外医疗不限社保、含骨折住院津贴与救护车费用。');

      avoid.push('<strong>坚决别给 55 岁以上父母买重疾险</strong>：极易出现“保费倒挂”（交 8 万保 10 万），杠杆极低！');
      avoid.push('<strong>坚决别买定期寿险 & 银行短期推销的分红储蓄险</strong>：父母不再承担房贷养家责任，存款也别轻易锁死 10 年以上。');
      tip = isHz
        ? '💡 杭州子女隐藏福利：你可以直接开通「浙江省医保家庭共济」，用你自己职工医保个人账户余额直接帮父母买西湖益联保，但切记看病买药一定刷父母自己的医保码！'
        : '💡 特别提醒：提醒爸妈去银行存定期时看清合同标题，凡是带“保险合同/投保人/现金价值”的都不是存款！';
    } else if (stage === 'child') {
      badge = '少儿高性价比方案';
      title = '孩子配置口诀：花 ¥1,200~¥2,500 就能拉满顶配，先把大人保齐！';
      summary = '孩子保费非常便宜，不需要花上万元买“全能教育金捆绑包”。配齐医疗+重疾+意外，剩下的钱留给大人的保障和家庭储蓄。';
      must.push('<strong>少儿百万医疗险（20年保证续保，约 ¥250~¥450/年）</strong>：覆盖少儿大病住院与院外特药。');
      must.push('<strong>少儿意外险（约 ¥60~¥100/年）</strong>：重点盯「0免赔、不限社保 100% 报销」，管摔伤烫伤猫抓狗咬；在校学生可加 ¥100 学平险兜小额住院。');
      if (health === 'chronic') {
        must.push(`<strong>${localHmb}</strong>（少儿仅 ¥100~¥200/年，若有早产/先天/住院史过不了普通商保，这是绝佳兜底）`);
        estCost = '约 ¥300 ~ ¥800 / 年';
      } else if (budget === 'tight') {
        must.push('<strong>少儿纯消费重疾险（50万保额保 30 年，约 ¥600~¥800/年）</strong>：先用几百块把成长阶段的大病保额做高！');
        estCost = '约 ¥950 ~ ¥1,300 / 年';
      } else {
        must.push('<strong>少儿纯消费重疾险（50万保额保终身，含少儿特疾翻倍，约 ¥1,800~¥2,600/年）</strong>：覆盖白血病等少儿高发重疾。');
        estCost = '约 ¥2,200 ~ ¥3,100 / 年';
      }
      avoid.push('<strong>千万别给孩子买定期寿险</strong>：国家限制未成年人身故赔付上限（0~9岁20万、10~17岁50万），孩子不是家庭经济来源！');
      avoid.push('<strong>大人没配齐前别花上万给娃买“返还重疾+教育金大礼包”</strong>：父母倒下孩子保费谁来交？');
      tip = '💡 投保少儿重疾险时，如果大人预算允许，可以勾选「投保人豁免」——万一交保费的大人发生重疾或身故，孩子保单后续保费全免、保障继续有效！';
    } else {
      // Adults: single / couple / family
      const stageNames = {
        single: '单身打工人起步方案',
        couple: '已婚/房贷支柱防护方案',
        family: '三口之家全景方案（以大人为核心）'
      };
      badge = stageNames[stage];

      if (health === 'chronic') {
        title = '已有慢性病/住院史：优先「不拒保医疗兜底 + 意外险」，严守如实告知';
        summary = '身体已有较重异常时，绝对不要隐瞒病史硬买普通商业险！先锁定 0 健康告知的普惠医疗与宽松核保产品，安全落袋为安。';
        must.push(`<strong>${localHmb}</strong>（不限既往症、带病可赔，杭州参保人务必每年连续参保！）`);
        must.push('<strong>防癌医疗险 / 宽松核保百万医疗险</strong>（若仅高血压/糖尿病，很多专病医疗和防癌医疗依然可以正常承保，约 ¥400~¥900/年）');
        must.push('<strong>综合意外险（50~100万保额，约 ¥150~¥300/年）</strong>：几乎无健康告知，含意外医疗不限社保与猝死保障。');
        if (stage !== 'single') {
          must.push('<strong>定期寿险（尝试智能核保）</strong>：定寿健康告知比医疗/重疾宽松得多，如能通过优先保 100 万覆盖房贷！');
        }
        estCost = stage === 'family' ? '大人约 ¥800~¥2,200/年（另加孩子约 ¥1,500）' : '约 ¥800 ~ ¥2,200 / 人·年';
        avoid.push('<strong>绝对不要听信“隐瞒病史熬过两年不可抗辩”</strong>：故意隐瞒已知重病会导致理赔时合法拒赔！');
        avoid.push('<strong>别盲目一家一家乱投普通百万医疗/重疾</strong>：留下多次拒保记录更麻烦，建议找专业渠道做“人工预核保”。');
      } else {
        // good or mild health
        if (budget === 'tight') {
          title = '千元以内极致杠杆：先用「医疗 + 意外」守住底线！';
          summary = '预算紧张绝不代表只能裸奔！花几百块钱就能把最要命的“住院几十万大账单 + 意外伤残猝死”两大缺口堵死。';
          must.push('<strong>20年保证续保百万医疗险（含外购药，约 ¥300~¥480/年）</strong>：专治大病住院与 DRG 院外自费药。');
          must.push('<strong>综合意外险（50~100万保额 + 猝死 + 0免赔不限社保，约 ¥150~¥300/年）</strong>：日常磕碰、猫抓狗咬、极端意外全兜底。');
          if (stage !== 'single') {
            must.push('<strong>预算稍有富余第一时间加「定期寿险」</strong>（50~100万保至60岁，女性仅约 ¥300~¥600/年）');
          }
          estCost = '约 ¥500 ~ ¥950 / 人·年';
          avoid.push('<strong>千元预算别去买“保额仅 5~10 万的返还型重疾险”</strong>：保额太低起不到作用，先把医疗和意外立稳！');
          avoid.push('<strong>坚决跳过储蓄/年金/分红险</strong>：保障都没齐前绝不碰理财险。');
        } else {
          const isRich = budget === 'rich';
          title =
            stage === 'single'
              ? '单身职场人黄金护盾：医疗 + 意外 + 纯消费重疾一步到位'
              : '家庭经济支柱完整护城河：「四大金刚」全配齐！';
          summary =
            stage === 'single'
              ? '没有房贷赡养压力前可暂不买定寿，趁年轻体健把「百万医疗 + 意外 + 重疾」低价锁定，万一生病既有钱治病又有钱养病！'
              : '夫妻互为依靠、肩扛房贷与家庭开销，必须用「百万医疗 + 意外 + 重疾 + 定期寿险」织密防护网，任何一人倒下家庭都不会崩盘。';

          must.push('<strong>20年保证续保百万医疗险（含外购药械，约 ¥350~¥500/年）</strong>：大病住院账单兜底。');
          must.push('<strong>综合意外险（100万保额 + 含猝死 + 不限社保，约 ¥280~¥300/年）</strong>：意外医疗 + 伤残 + 猝死全覆盖。');
          must.push(
            isRich
              ? '<strong>纯消费型重疾险（50万保额 · 保终身，约 ¥5,500~¥7,200/年）</strong>：大病停工期间直接赔 50 万现金发工资。'
              : '<strong>纯消费型重疾险（30~50万保额 · 保至 70 岁，约 ¥2,500~¥4,200/年）</strong>：高杠杆锁定人生挣钱黄金期。'
          );
          if (stage !== 'single') {
            must.push('<strong>定期寿险（100万保额 · 保至 60 岁，女约 ¥600 / 男约 ¥1,100/年）</strong>：覆盖房贷与育儿责任，务必指定受益人！');
          }
          if (stage === 'family') {
            must.push('<strong>同步给孩子配（约 ¥1,500~¥2,200/年）</strong>：少儿医保 + 少儿百万医疗 + 50万消费型重疾 + ¥68 少儿意外险。');
          }
          estCost = isRich
            ? stage === 'family'
              ? '全家约 ¥12,000 ~ ¥17,000 / 年'
              : '约 ¥6,500 ~ ¥9,000 / 人·年'
            : stage === 'family'
              ? '全家约 ¥7,500 ~ ¥11,000 / 年'
              : '约 ¥3,500 ~ ¥5,500 / 人·年';

          avoid.push('<strong>避开“一份保单啥都保”的返还型捆绑全家桶</strong>：保费贵一倍、保额还低，分拆投保最划算。');
          if (stage === 'single') {
            avoid.push('<strong>无房贷且父母无需你经济赡养时，可暂缓定期寿险</strong>（等背上房贷或结婚生子再加）。');
          } else {
            avoid.push('<strong>别把家庭应急流动资金放进前 5 年退保会亏本的长期理财险</strong>。');
          }
        }
      }

      if (health === 'mild') {
        tip = '💡 体检小异常操作秘籍：面对甲状腺/乳腺/肺结节、轻度脂肪肝等，投保百万医疗和重疾时务必先点在线「智能核保」（匿名不留拒保底），若某家除外可多试两家对比最优结论！';
      } else if (isHz) {
        tip = '💡 杭州参保人小贴士：如果你已经买齐 20 年保证续保百万医疗险，西湖益联保不是必买项；但若医保个账余额充足，花 ¥150 顺手买份基础版当作“百万医疗除外责任的补充备胎”也很轻松。';
      } else {
        tip = '💡 落地前第一步：先用官方「金事通」App 查清名下已有保单，再核对公司有没有免费补充医疗，避免花冤枉钱重复购买！';
      }
    }

    // Car overlay
    if (car === 'fuel') {
      must.push('<strong>🚗 燃油车车险 4 件套</strong>：交强险 + 商业三者险（200~300万）+ 车损险 + 医保外用药责任险（拒绝 4S 店乱加高价附加险及“车辆统筹”）。');
    } else if (car === 'ev') {
      must.push('<strong>⚡ 新能源车专属车险</strong>：交强险 + 三者险（300万）+ 新能源专属车损险（含三电与充电起火）+ 医保外用药责任险（有私桩可加充电桩险）。');
    }

    document.getElementById('cfgBadge').textContent = badge;
    document.getElementById('cfgEstCost').textContent = `参考年费：${estCost}`;
    document.getElementById('cfgTitle').textContent = title;
    document.getElementById('cfgSummary').textContent = summary;
    document.getElementById('cfgMustList').innerHTML = must.map((item) => `<li>${item}</li>`).join('');
    document.getElementById('cfgAvoidList').innerHTML = avoid.map((item) => `<li>${item}</li>`).join('');
    document.getElementById('cfgSpecialTip').innerHTML = tip;
  }
  renderConfigurator();

  /* =========================================================
     3. Section 02: 10 Insurance Types Encyclopedia
     ========================================================= */
  const typesGrid = document.getElementById('typesGrid');
  const typeSearch = document.getElementById('typeSearch');
  let activeTypeCat = 'all';
  const expandedTypes = new Set(['xihu', 'million-medical']);

  document.querySelectorAll('#typeFilters .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTypeCat = btn.dataset.cat;
      document.querySelectorAll('#typeFilters .pill-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.cat === activeTypeCat);
      });
      renderTypes();
    });
  });
  typeSearch.addEventListener('input', renderTypes);

  function renderTypes() {
    const q = typeSearch.value.trim().toLowerCase();
    const list = DATA.TYPES.filter((t) => {
      const catOk = activeTypeCat === 'all' || t.category === activeTypeCat;
      if (!catOk) return false;
      if (!q) return true;
      const hay = [t.name, t.badge, t.roleOneLine, t.analogy, t.fitFor, t.keywords, ...t.covers, ...t.buyTips]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    if (list.length === 0) {
      typesGrid.innerHTML = `<div class="empty-msg">没有找到包含「${typeSearch.value}」的险种，试试换个关键词（如：医保、西湖、骨折、靶向药、车险、退保）</div>`;
      return;
    }

    typesGrid.innerHTML = list
      .map((t) => {
        const isOpen = expandedTypes.has(t.id) || q.length > 0;
        return `
          <article class="type-card" data-type-id="${t.id}">
            <div class="type-top">
              <div class="type-title-wrap">
                <div class="type-icon">${t.icon}</div>
                <div>
                  <h3>${t.name}</h3>
                  <div class="type-price">${t.priceRange}</div>
                </div>
              </div>
              <span class="pill ${t.badgeTone}">${t.badge}</span>
            </div>

            <div class="type-oneline">${t.roleOneLine}</div>
            <div class="type-analogy">💡 <strong>通俗比喻：</strong>${t.analogy}</div>
            <div class="type-meta-row">
              <span><strong>赔付方式：</strong>${t.payoutType}</span>
            </div>

            <button type="button" class="type-expand-btn" data-expand="${t.id}" aria-expanded="${isOpen}">
              ${isOpen ? '收起详细拆解 ▲' : '展开保什么 / 适合谁 / 怎么买 ▼'}
            </button>

            <div class="type-details" ${isOpen ? '' : 'hidden'}>
              <div class="detail-sec">
                <h4>✅ 核心管什么？</h4>
                <ul>${t.covers.map((c) => `<li>${c}</li>`).join('')}</ul>
              </div>
              <div class="detail-sec">
                <h4>⚠️ 哪些情况不保/要注意？</h4>
                <ul>${t.doesNotCover.map((c) => `<li>${c}</li>`).join('')}</ul>
              </div>
              <div class="fit-box">
                <div class="fit-col yes"><strong>👍 最适合谁</strong>${t.fitFor}</div>
                <div class="fit-col no"><strong>🙅 谁不用买/暂缓</strong>${t.notFitFor}</div>
              </div>
              <div class="detail-sec">
                <h4>🛒 购买避坑要点</h4>
                <ul>${t.buyTips.map((c) => `<li>${c}</li>`).join('')}</ul>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    typesGrid.querySelectorAll('[data-expand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.expand;
        if (expandedTypes.has(id)) expandedTypes.delete(id);
        else expandedTypes.add(id);
        renderTypes();
      });
    });
  }
  renderTypes();

  /* =========================================================
     4. INTERACTIVE LAB 02: Medical Bill Simulator
     ========================================================= */
  const medScenarioBtns = document.getElementById('medScenarioBtns');
  const medTotalSlider = document.getElementById('medTotalSlider');
  const medTotalLabel = document.getElementById('medTotalLabel');
  const medOutsideSlider = document.getElementById('medOutsideSlider');
  const medOutsideLabel = document.getElementById('medOutsideLabel');
  const chkMillion = document.getElementById('chkMillion');
  const chkCI = document.getElementById('chkCI');
  const medWaterfallSlot = document.getElementById('medWaterfallSlot');
  const medVerdict = document.getElementById('medVerdict');

  const medState = {
    scenarioId: 'cancer',
    total: 280000,
    outsideRatio: 42,
    isCritical: true,
    medicare: 'employee',
    xihu: 'none',
    million: true,
    ci: false
  };

  medScenarioBtns.innerHTML = DATA.MEDICAL_SCENARIOS.map(
    (s) =>
      `<button type="button" class="choice-chip ${s.id === medState.scenarioId ? 'active' : ''}" data-mscene="${s.id}">${s.label}</button>`
  ).join('');

  medScenarioBtns.querySelectorAll('[data-mscene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = DATA.MEDICAL_SCENARIOS.find((x) => x.id === btn.dataset.mscene);
      if (!s) return;
      medState.scenarioId = s.id;
      medState.total = s.totalBill;
      medState.outsideRatio = s.outsideRatio;
      medState.isCritical = s.isCritical;
      medTotalSlider.value = s.totalBill;
      medOutsideSlider.value = s.outsideRatio;
      medScenarioBtns.querySelectorAll('[data-mscene]').forEach((b) => {
        b.classList.toggle('active', b.dataset.mscene === s.id);
      });
      renderMedicalSim();
    });
  });

  medTotalSlider.addEventListener('input', () => {
    medState.total = Number(medTotalSlider.value);
    medState.isCritical = medState.total >= 120000;
    renderMedicalSim();
  });

  medOutsideSlider.addEventListener('input', () => {
    medState.outsideRatio = Number(medOutsideSlider.value);
    renderMedicalSim();
  });

  document.querySelectorAll('[data-medicare]').forEach((btn) => {
    btn.addEventListener('click', () => {
      medState.medicare = btn.dataset.medicare;
      document.querySelectorAll('[data-medicare]').forEach((b) => {
        b.classList.toggle('active', b.dataset.medicare === medState.medicare);
      });
      renderMedicalSim();
    });
  });

  document.querySelectorAll('[data-xihu]').forEach((btn) => {
    btn.addEventListener('click', () => {
      medState.xihu = btn.dataset.xihu;
      document.querySelectorAll('[data-xihu]').forEach((b) => {
        b.classList.toggle('active', b.dataset.xihu === medState.xihu);
      });
      renderMedicalSim();
    });
  });

  chkMillion.addEventListener('change', () => {
    medState.million = chkMillion.checked;
    renderMedicalSim();
  });

  chkCI.addEventListener('change', () => {
    medState.ci = chkCI.checked;
    renderMedicalSim();
  });

  function renderMedicalSim() {
    medTotalLabel.textContent = `¥${medState.total.toLocaleString()}`;
    medOutsideLabel.textContent = `${medState.outsideRatio}%`;

    const total = medState.total;
    const outCatalog = Math.round(total * (medState.outsideRatio / 100));
    const inCatalog = total - outCatalog;

    // 1. Basic Medicare estimation
    let medicarePay = 0;
    if (medState.medicare === 'employee') {
      medicarePay = Math.round(Math.max(0, inCatalog - 1200) * 0.82);
    } else if (medState.medicare === 'resident') {
      medicarePay = Math.round(Math.max(0, inCatalog - 1000) * 0.65);
    }
    medicarePay = Math.min(medicarePay, inCatalog);

    const inSelf = inCatalog - medicarePay;
    const outSelf = outCatalog;
    const remAfterMedicare = inSelf + outSelf;

    // 2. Xihu Yilianbao estimation (requires basic medicare!)
    let xihuPay = 0;
    if (medState.xihu !== 'none' && medState.medicare !== 'none') {
      // R1: catalog-inside compliant self-pay over 9,000 (~72% average progressive)
      const r1 = Math.max(0, inSelf - 9000) * 0.72;
      // R2: catalog-outside reasonable self-pay over 10,000 (~65% progressive)
      const r2 = Math.max(0, outSelf - 10000) * 0.65;
      xihuPay = r1 + r2;

      if (medState.xihu === 'upgrade') {
        // 2026 Upgrade: secondary compensation over 30,000 personal burden @ 20% + surgery allowance up to 750
        const personalAfterR12 = Math.max(0, remAfterMedicare - xihuPay);
        const r5 = Math.max(0, personalAfterR12 - 30000) * 0.2;
        const allowance = total >= 20000 ? 750 : 0;
        xihuPay += r5 + allowance;
      }
      xihuPay = Math.min(Math.round(xihuPay), remAfterMedicare);
    }

    // 3. Million Medical Insurance (reimbursement-type cannot exceed remAfterMedicare!)
    let millionPay = 0;
    if (medState.million) {
      if (medState.medicare !== 'none') {
        if (xihuPay > 0) {
          // Xihu pays first via one-stop; remainder over max(10000, xihuPay) covered by Million Medical
          const eligibleAfterDeductible = Math.max(0, remAfterMedicare - Math.max(10000, xihuPay));
          millionPay = Math.min(Math.round(eligibleAfterDeductible), remAfterMedicare - xihuPay);
        } else {
          millionPay = Math.round(Math.max(0, remAfterMedicare - 10000));
        }
      } else {
        // Without basic medicare settlement, mainstream million medical drops reimbursement ratio to 60%!
        millionPay = Math.round(Math.max(0, remAfterMedicare - 10000) * 0.6);
      }
    }

    const outOfPocket = Math.max(0, total - medicarePay - xihuPay - millionPay);

    // 4. Critical Illness Cash Payout (fixed-benefit, stacks cleanly!)
    const ciTriggered = medState.ci && medState.isCritical;
    const ciCash = ciTriggered ? 500000 : 0;

    medWaterfallSlot.innerHTML = DIAG.renderMedicalWaterfallSVG({
      total,
      medicarePay,
      xihuPay,
      millionPay,
      outOfPocket,
      ciCash
    });

    // Plain-language educational verdict
    const notes = [];
    const sc = DATA.MEDICAL_SCENARIOS.find((x) => x.id === medState.scenarioId);
    if (sc && sc.totalBill === total && sc.outsideRatio === medState.outsideRatio) {
      notes.push(`<strong>场景解读：</strong>${sc.note}`);
    } else {
      notes.push(
        `<strong>账单拆分：</strong>总计 ¥${total.toLocaleString()} 中，医保目录内约 ¥${inCatalog.toLocaleString()}，目录外自费/外购药约 ¥${outCatalog.toLocaleString()}。`
      );
    }

    if (medState.medicare === 'none') {
      notes.push(
        '⚠️ <strong>未刷医保的巨大代价：</strong>不但少了国家医保报销大头，西湖益联保无法使用，连百万医疗险的报销比例也会从 100% 暴跌到 60%！这就是为什么必须「先医保、后商保」。'
      );
    }
    if (medState.xihu !== 'none' && medState.million && medState.medicare !== 'none') {
      notes.push(
        '💡 <strong>为什么西湖益联保 + 百万医疗不能赚双份钱？</strong>因为两者都是「报销型」，总报销绝不会超过你花掉的真实医院账单；实操中两者可接力互补（部分产品还可用惠民保报销额抵扣百万医疗的 1 万元免赔额）。'
      );
    }
    if (medState.ci && !medState.isCritical) {
      notes.push(
        '📌 <strong>重疾险小课堂：</strong>当前属于普通小手术或常规骨折，未达到国家 28 种重大疾病理赔标准，因此<strong>不会触发 50 万重疾赔付</strong>——小住院靠医保/意外险/医疗险，大病才动用重疾险！'
      );
    }
    if (outOfPocket >= 50000 && !medState.million && medState.xihu === 'none') {
      notes.push(
        `🚨 <strong>压力预警：</strong>仅靠基本医保，面对高额目录外自费药，个人仍需掏出 <strong>¥${outOfPocket.toLocaleString()}</strong>！试着勾上左侧的「百万医疗险」或「西湖益联保」看看对比！`
      );
    } else if (outOfPocket <= 12000 && total >= 150000) {
      notes.push(
        `✅ <strong>完美守住家庭存款：</strong>一场 ¥${total.toLocaleString()} 的大病，经过接力报销后医院账单个人仅需承担 <strong>¥${outOfPocket.toLocaleString()}</strong>，彻底避免因病返贫！`
      );
    }

    medVerdict.innerHTML = notes.join('<br><br>');
  }
  renderMedicalSim();

  /* =========================================================
     5. Section 04: Xihu Yilianbao Comparison & FAQ Switcher
     ========================================================= */
  document.getElementById('xihuTableBody').innerHTML = DATA.XIHU_COMPARE.map(
    (r) => `
      <tr>
        <td>${r.dim}</td>
        <td>${r.basic}</td>
        <td>${r.upgrade}</td>
        <td>${r.million}</td>
      </tr>
    `
  ).join('');

  const XIHU_FAQS = [
    '<strong>结论：非必须，但可按预算决定。</strong><br>如果你年轻体健、已经买齐了<strong>「20年保证续保 + 含外购药」的优质百万医疗险</strong>，百万医疗险的报销比例（100%）、起付线合并机制整体优于西湖益联保，而且两者同属报销型不能重复报两份赚差价。<br><strong>什么情况建议顺手也买？</strong>① 你的百万医疗险因为结节/既往症被<strong>除外承保</strong>了某个器官（比如甲状腺/乳腺除外），花 ¥150 买西湖益联保正好能兜住被除外的部分！② 杭州职工医保个账余额很多，¥150 不掏现金当作一层额外保险垫，也完全没毛病。',
    '<strong>结论：给 55 岁以上父母或已有慢性病的家人买，强烈建议一步到位选「升级版 ¥300」！</strong><br>一年只多花 ¥150（每天不到 5 毛钱），就能拿到 2026 升级版最关键的三大增益：① <strong>院内高额费用超额二次补偿</strong>起付线从 5 万降到了 3 万、报销比例提至 20%（真生大病能多报不少钱）；② 涵盖更丰富的 <strong>85 种创新药与博鳌海外特药</strong>（保额升至 470 万）；③ 新增住院手术津贴（250元/天，最高3天）。切记：<strong>一旦给老人买上，以后每年务必按时连续续保，千万别断保（断保重买报销比例直降 50%）！</strong>',
    '<strong>全国通用 4 步挑法（适合沪惠保、北京普惠健康保、深圳惠民保等）：</strong><br>① <strong>认准“政府指导”</strong>：一定要看清有没有当地「医保局 / 金融监管局」指导字样，避开纯商业蹭热度的山寨“XX保”。<br>② <strong>看既往症赔不赔</strong>：优先选「既往症可保可赔」的版本（哪怕既往症报销比例略低一点，也比直接免责强得多）。<br>③ <strong>看保不保医保目录外自费 & 特药</strong>：只保医保目录内的惠民保实用性大打折扣，重点看目录外自费药和肿瘤特药清单。<br>④ <strong>看是否支持医保个账扣款与一站式结算</strong>，体验差距很大！',
    '<strong>操作超简单（30 秒搞定）：</strong><br>① 先在「浙里办」App 或支付宝搜索<strong>「医保家庭共济」</strong>，把配偶、父母、子女绑定进你的共济成员名单（要求均为浙江省内基本医保参保人）。<br>② 每年底集中投保期，在微信/支付宝搜索官方<strong>「西湖益联保」</strong>公众号或小程序，选择为本人及家人投保，支付方式勾选<strong>「医保个人账户支付」</strong>即可自动划扣，不用掏银行卡现金！'
  ];

  const xihuFaqAnswer = document.getElementById('xihuFaqAnswer');
  function renderXihuFaq(idx) {
    xihuFaqAnswer.innerHTML = XIHU_FAQS[idx];
    document.querySelectorAll('#xihuFaqTabs .choice-chip').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.xfaq) === idx);
    });
  }
  document.querySelectorAll('#xihuFaqTabs .choice-chip').forEach((btn) => {
    btn.addEventListener('click', () => renderXihuFaq(Number(btn.dataset.xfaq)));
  });
  renderXihuFaq(0);

  /* =========================================================
     6. Section 05: Car Coverage SVG & Claim Worth Calculator
     ========================================================= */
  const carCoverageSlot = document.getElementById('carCoverageSlot');
  const carTypeAdvice = document.getElementById('carTypeAdvice');

  function renderCarVisual(type) {
    const isEv = type === 'ev';
    carCoverageSlot.innerHTML = DIAG.renderCarCoverageSVG(isEv);
    carTypeAdvice.innerHTML = isEv
      ? '<strong>⚡ 新能源车（纯电/混动/增程）专属提醒：</strong>必须投保「新能源汽车专属商业险」，其车损险已自动覆盖<strong>动力电池、电机、电控系统</strong>以及行驶/停放/充电全场景起火！如果你在自家车位装了私桩，可花几十元加购「自用充电桩损失险 + 责任险」；若平时总价 3 万以下老旧代步车另当别论，主流电车维修换电池极贵，<strong>车损险千万别省！</strong>'
      : '<strong>⛽ 传统燃油车推荐公式：</strong>交强险 + 商业三者险（200~300万）+ 车损险 + 医保外用药责任险（约 ¥40~¥80）。如果你开的是 <strong>8~10 年以上残值低于 3 万的老车</strong>且驾驶技术娴熟，可评估省去车损险，但<strong>交强险 + 200~300万三者险 + 医保外用药绝不能省</strong>！经常载家人朋友出行的，额外花 ¥100~¥200 买份独立的「驾乘人员意外险」比车上人员险保额高十倍！';

    document.querySelectorAll('[data-cartype]').forEach((b) => {
      b.classList.toggle('active', b.dataset.cartype === type);
    });
  }
  document.querySelectorAll('[data-cartype]').forEach((btn) => {
    btn.addEventListener('click', () => renderCarVisual(btn.dataset.cartype));
  });
  renderCarVisual('fuel');

  // Lab 04: Claim vs Self-pay Calculator
  const carPremiumSlider = document.getElementById('carPremiumSlider');
  const carPremiumLabel = document.getElementById('carPremiumLabel');
  const carDamageSlider = document.getElementById('carDamageSlider');
  const carDamageLabel = document.getElementById('carDamageLabel');
  const carCalcResult = document.getElementById('carCalcResult');
  let carNcdMode = 'clean3';

  document.querySelectorAll('[data-ncd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      carNcdMode = btn.dataset.ncd;
      document.querySelectorAll('[data-ncd]').forEach((b) => {
        b.classList.toggle('active', b.dataset.ncd === carNcdMode);
      });
      renderCarCalc();
    });
  });
  carPremiumSlider.addEventListener('input', renderCarCalc);
  carDamageSlider.addEventListener('input', renderCarCalc);

  function renderCarCalc() {
    const prem = Number(carPremiumSlider.value);
    const dmg = Number(carDamageSlider.value);
    carPremiumLabel.textContent = `¥${prem.toLocaleString()}`;
    carDamageLabel.textContent = `¥${dmg.toLocaleString()}`;

    // Practical 3-year cumulative NCD surcharge estimation
    let nextYrRate = 0.25;
    let threeYrRate = 0.55;
    let modeNote = '你目前享受深度无赔款折扣，一旦出险商业险，不仅明年保费上涨，后两年恢复到最低折扣前也会多交一笔钱。';

    if (carNcdMode === 'clean1') {
      nextYrRate = 0.22;
      threeYrRate = 0.45;
      modeNote = '去年未出险/新车首年若出险一次，明年会失去进一步下浮折扣的机会，未来 2~3 年综合多交约 45% 的年商业险保费。';
    } else if (carNcdMode === 'had1') {
      nextYrRate = 0.35;
      threeYrRate = 0.78;
      modeNote = '今年已经出过 1 次险！如果再报第 2 次商业险，次年保费系数会明显上浮（甚至取消优惠或上浮 25%+），未来 3 年累计涨价幅度非常痛！';
    }

    const estNextYearExtra = Math.round(prem * nextYrRate);
    const est3YrExtra = Math.round(prem * threeYrRate);
    const shouldClaim = dmg > est3YrExtra;
    const diff = Math.abs(dmg - est3YrExtra);

    carCalcResult.innerHTML = `
      <span class="calc-verdict-badge ${shouldClaim ? 'claim' : 'self'}">
        ${shouldClaim ? '✅ 建议：果断走保险理赔！' : '💡 建议：单方小刮擦优先考虑自费维修！'}
      </span>
      <h4 style="font-size:17px;margin-bottom:4px">
        ${
          shouldClaim
            ? `走保险预计净省约 ¥${diff.toLocaleString()}`
            : `自费维修比走保险3年综合省约 ¥${diff.toLocaleString()}`
        }
      </h4>
      <p class="small-muted">${modeNote}</p>
      <div class="calc-kpis">
        <div class="calc-kpi">
          <small>本次预估修车费</small>
          <strong style="color:var(--blue)">¥${dmg.toLocaleString()}</strong>
        </div>
        <div class="calc-kpi">
          <small>出险后未来 3 年累计约多交</small>
          <strong style="color:var(--amber)">¥${est3YrExtra.toLocaleString()}</strong>
        </div>
      </div>
      <p style="font-size:12.4px;color:var(--text-2);line-height:1.58">
        （其中明年续保预计约多交 ¥${estNextYearExtra.toLocaleString()}；各地/各保司自主定价系数略有浮动，此为经验教学估算）<br>
        🚨 <strong>绝对铁律：</strong>如果事故涉及<strong>对方人员受伤</strong>、或对方是<strong>豪车/损失金额说不清</strong>，不管看起来多轻微，<strong>立刻报警 + 报保险</strong>，绝不要私下给几百块私了，防止事后被索赔几万块！
      </p>
    `;
  }
  renderCarCalc();

  /* =========================================================
     7. Section 06: 6 Sales Channels + 10 Traps Decoder
     ========================================================= */
  document.getElementById('channelsGrid').innerHTML = DATA.CHANNELS.map(
    (c) => `
      <article class="channel-card">
        <div class="channel-head">
          <div class="channel-title"><span>${c.icon}</span><span>${c.name}</span></div>
          <span class="pill ${c.tone}">${c.tag}</span>
        </div>
        <p class="muted" style="font-size:13px">${c.who}</p>
        <div class="channel-meta"><strong>💰 利益机制：</strong>${c.howTheyEarn}</div>
        <div>
          <div style="font-size:12.4px;font-weight:750;color:var(--teal);margin-bottom:4px">👍 客观优点</div>
          <ul class="channel-list">${c.pros.map((p) => `<li>• ${p}</li>`).join('')}</ul>
        </div>
        <div>
          <div style="font-size:12.4px;font-weight:750;color:var(--rose);margin-bottom:4px">⚠️ 重点防什么</div>
          <ul class="channel-list">${c.watchOut.map((w) => `<li>• ${w}</li>`).join('')}</ul>
        </div>
        <div class="channel-advice">🛡️ 正确打交道方式：${c.advice}</div>
      </article>
    `
  ).join('');

  // 10 Traps
  const trapsGrid = document.getElementById('trapsGrid');
  const toggleAllTrapsBtn = document.getElementById('toggleAllTrapsBtn');
  const openTraps = new Set(['t1', 't2']);

  function renderTraps() {
    trapsGrid.innerHTML = DATA.TRAPS.map((t, idx) => {
      const isOpen = openTraps.has(t.id);
      return `
        <article class="trap-card ${isOpen ? 'open' : ''}" data-trap="${t.id}" tabindex="0" role="button" aria-expanded="${isOpen}">
          <div class="trap-head">
            <span class="pill ${t.severity === '高危' ? 'rose' : 'amber'}">坑 #${String(idx + 1).padStart(2, '0')} · ${t.severity} · ${t.tag}</span>
            <span class="small-muted">${isOpen ? '点击收起 ▲' : '点开照妖镜 ▼'}</span>
          </div>
          <div class="trap-pitch">${t.pitch}</div>
          <div class="trap-body" ${isOpen ? '' : 'hidden'}>
            <div class="trap-truth"><strong>🔍 背后真相：</strong>${t.truth}</div>
            <div class="trap-action"><strong>✅ 正确应对：</strong>${t.action}</div>
          </div>
        </article>
      `;
    }).join('');

    trapsGrid.querySelectorAll('[data-trap]').forEach((card) => {
      const toggle = () => {
        const id = card.dataset.trap;
        if (openTraps.has(id)) openTraps.delete(id);
        else openTraps.add(id);
        renderTraps();
      };
      card.addEventListener('click', toggle);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });

    const allOpen = openTraps.size === DATA.TRAPS.length;
    toggleAllTrapsBtn.textContent = allOpen ? '全部收起' : '全部展开真相';
  }

  toggleAllTrapsBtn.addEventListener('click', () => {
    if (openTraps.size === DATA.TRAPS.length) {
      openTraps.clear();
    } else {
      DATA.TRAPS.forEach((t) => openTraps.add(t.id));
    }
    renderTraps();
  });
  renderTraps();

  /* =========================================================
     8. Section 07: 6-Step Buying SOP & 12-Term Glossary
     ========================================================= */
  document.getElementById('buyStepsGrid').innerHTML = DATA.BUY_STEPS.map(
    (s) => `
      <div class="sop-card">
        <div class="sop-num">STEP ${s.step}</div>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
      </div>
    `
  ).join('');

  document.getElementById('glossaryGrid').innerHTML = DATA.GLOSSARY.map(
    (g) => `
      <div class="gloss-card">
        <div class="gloss-head">
          <strong>${g.term}</strong>
          <span class="pill blue">${g.tag}</span>
        </div>
        <p>${g.plain}</p>
      </div>
    `
  ).join('');

  /* =========================================================
     9. Section 08: 8-Question Anti-Scam Quiz
     ========================================================= */
  const quizContainer = document.getElementById('quizContainer');
  const quizScorePill = document.getElementById('quizScorePill');
  const quizSummary = document.getElementById('quizSummary');
  let quizAnswers = {};

  function renderQuiz() {
    const answeredCount = Object.keys(quizAnswers).length;
    let correctCount = 0;
    DATA.QUIZ.forEach((q, idx) => {
      if (quizAnswers[idx] === q.answer) correctCount++;
    });

    quizScorePill.textContent = `已作答 ${answeredCount} / ${DATA.QUIZ.length} · 答对 ${correctCount} 题`;

    quizContainer.innerHTML = DATA.QUIZ.map((q, idx) => {
      const picked = quizAnswers[idx];
      const hasPicked = picked !== undefined;
      const isRight = picked === q.answer;

      return `
        <div class="q-item">
          <div class="q-title">${q.q}</div>
          <div class="q-opts">
            ${q.options
              .map((opt, oi) => {
                let cls = 'q-opt';
                if (hasPicked) {
                  if (oi === q.answer) cls += ' correct';
                  else if (oi === picked) cls += ' wrong';
                }
                return `<button type="button" class="${cls}" data-qidx="${idx}" data-oidx="${oi}" ${hasPicked ? 'disabled' : ''}>${opt}</button>`;
              })
              .join('')}
          </div>
          ${
            hasPicked
              ? `<div class="q-explain ${isRight ? '' : 'is-wrong'}"><strong>${isRight ? '✅ 答对了！' : '❌ 差一点！'}</strong>${q.explain}</div>`
              : ''
          }
        </div>
      `;
    }).join('');

    quizContainer.querySelectorAll('.q-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.qidx);
        const oi = Number(btn.dataset.oidx);
        if (quizAnswers[qi] !== undefined) return;
        quizAnswers[qi] = oi;
        renderQuiz();
      });
    });

    if (answeredCount === DATA.QUIZ.length) {
      let rank = '🛡️ 保险防坑宗师';
      let msg = '满分/近满分！你的防忽悠功力已经超过 95% 的普通投保人，买任何保险都能一眼直击要害！';
      if (correctCount < 5) {
        rank = '🌱 避坑入门新秀';
        msg = '别急，刚才错的题正是生活里最容易花冤枉钱的地方！建议回头再看一遍红字解析，立刻功力大涨！';
      } else if (correctCount < 7) {
        rank = '🧭 清醒投保明白人';
        msg = '核心逻辑已经全部掌握！把错的那一两道细节记牢，以后面对各路推销基本不会被带节奏了。';
      }
      quizSummary.hidden = false;
      quizSummary.innerHTML = `
        <div>
          <strong style="font-size:17px">${rank} · 最终得分 ${correctCount} / ${DATA.QUIZ.length}</strong>
          <div class="muted" style="margin-top:4px">${msg}</div>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="resetQuizBtn">重新测一次 ↻</button>
      `;
      document.getElementById('resetQuizBtn').addEventListener('click', () => {
        quizAnswers = {};
        quizSummary.hidden = true;
        renderQuiz();
      });
    } else {
      quizSummary.hidden = true;
    }
  }
  renderQuiz();
})();
