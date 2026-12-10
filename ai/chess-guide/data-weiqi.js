/* ==========================================================================
   围棋 (Weiqi / Go) 完整入门课程数据
   采用 9×9 启蒙标准盘 (r = 0..8, c = 0..8)，真实算气/提子/禁入点/打劫规则
   ========================================================================== */

(() => {
  'use strict';
  window.CHESS_DATA = window.CHESS_DATA || {};

  window.CHESS_DATA.weiqi = {
    id: 'weiqi',
    name: '围棋',
    enName: 'WEIQI · 黑白手谈',
    kicker: 'GAME 04 · 在大草原上插旗圈牧场的东方智慧',
    headline: '围棋的目标不是把对手吃光，而是一场“用栅栏圈出更大牧场”的占领大赛！',
    metaphorLead: '很多新手一学围棋就拼命追着吃子，其实完全跑偏啦！把棋盘想象成<strong>一片肥沃的大草原</strong>，黑白棋子就像<strong>木栅栏柱子</strong>——落下去就不会再走路，谁最后围出来的草地（地盘）面积最大，谁就是大赢家！吃子只是为了<strong>保住自己的栅栏、拆掉对手的围墙</strong>！',
    quickFacts: [
      { label: '棋盘与落子位置', value: '9/13/19 路，下在【交叉点】' },
      { label: '谁先走？', value: '黑棋先走（终局黑棋贴目）' },
      { label: '怎么算赢？', value: '谁围出的地盘（空+活子）更大' },
      { label: '孩子启蒙强烈推荐', value: '先玩 9×9 吃子棋，再进 13/19 路' }
    ],

    // 01 基础知识
    basics: [
      {
        icon: '🫁',
        title: '第一核心概念：“气”就是棋子的呼吸孔！',
        body: '每一颗棋子紧挨着的<strong>上、下、左、右</strong>（不含斜角！）的空交叉点，叫做它的<strong>“气”</strong>。一颗子在棋盘中间有 4 口气，在边上有 3 口气，在角上只有 2 口气。同色棋子横竖连在一起就变成一家人，<strong>共用所有的呼吸孔！</strong>只要一口气都不剩（0 气），就会被“憋死”提下棋盘！',
        metaphor: '<b>💡 打个比方：</b>棋子像在水里游泳的小鱼，旁边的空交叉点就是它的<strong>换气孔</strong>！敌人把所有换气孔全堵死，小鱼就被抓上岸（提子）啦！'
      },
      {
        icon: '👀',
        title: '第二核心概念：“两只真眼” = 永远杀不死的活棋！',
        body: '既然不能自杀（禁入点），如果我用一圈棋子在里面围出<strong>两个独立的空洞（两只真眼）</strong>，对手无论往哪只眼里填子，都因为另一只眼还在“呼吸”而提不掉我，反而是对手自杀！所以<strong>拥有两只真眼的棋，一辈子都是不死之身！</strong>',
        metaphor: '<b>💡 打个比方：</b>一座城堡如果有<strong>两扇独立的逃生门</strong>，敌人一次只能堵一扇，永远憋不死里面的士兵！只有一扇门就会被堵死！'
      },
      {
        icon: '🏡',
        title: '第三核心概念：金角、银边、草肚皮！',
        body: '同样想围出一片草地：在<strong>墙角（角）</strong>只需筑两面墙（另外两面借棋盘边！），省一半木头；在<strong>墙边（边）</strong>要筑三面墙；在<strong>正中间（腹/肚皮）</strong>四面漏风，要筑四面墙最费子！所以开局永远先抢四个角，再占四条边，最后才往中间发展！',
        metaphor: '<b>💡 打个比方：</b>就像在房间里用积木圈一块游乐场——靠着墙角围最省积木，在客厅正中间围最费力！'
      },
      {
        icon: '🧮',
        title: '新手最迷茫的问题：什么时候算下完？怎么数谁赢？',
        body: '当棋盘上<strong>所有边界都围严实、再下在哪儿都没法扩大地盘</strong>时，双方依次说“停一手（Pass）”就结束啦！把死在对方地盘里的子拿掉，然后数谁占的地盘（空交叉点 + 活棋子）多。因为黑棋先走占便宜，正规中国规则下 19 路棋盘黑棋要<strong>贴 3 又 3/4 子（7.5 目）</strong>才算赢（185 颗算黑胜）！',
        metaphor: '<b>💡 打个比方：</b>就像两家邻居把篱笆全部修合拢、再也没空地可抢了，拿尺子一量谁家院子更大，先动手圈地的黑家要让给白家半个小花坛（贴目）！'
      }
    ],
    rhyme: {
      title: '围棋启蒙黄金顺口溜',
      text: '棋子靠气来呼吸，连成一片不分离；角最省子边其次，金角银边草肚皮；两只真眼永不死，打劫要先找借口！'
    },

    // 02 正常人常漏掉的规则
    blindspots: [
      {
        title: '“斜着挨着”不算连接！只有上下左右才算连在一起',
        tag: '🧒 孩子最常错',
        tagStyle: 'kid',
        myth: '两颗黑子斜角挨着，它们已经手拉手连成一块了吧？',
        truth: '<strong>斜角不算连接！</strong>只有沿着棋盘线条<strong>上、下、左、右直接相连</strong>的同色棋子才算连成一块、共享呼吸孔。斜角之间留着“断点”，对手一刀插进去就能把你切成两半！',
        why: '就像走格子路只能沿着马路走，不能穿墙斜跨——斜着的两颗子只是“邻居”，还没牵手！'
      },
      {
        title: '不能自杀（禁入点），但“反提吃子”例外！',
        tag: '🔥 90%新手迷糊',
        tagStyle: '',
        myth: '四面都是白棋的空洞，黑棋绝对永远不能下进去！',
        truth: '围棋确实禁止“下进去一口气都没有的自杀手”。<strong>但有一个重要例外：</strong>如果你下进去的那一瞬间，能<strong>先把周围一口气的对方棋子憋死提掉</strong>，那你落子后就立刻多出了新呼吸孔——这就不是自杀，而是合法的<strong>“反提”！</strong>',
        why: '先结算“能不能吃掉对手”，再看自己有没有气！下面第 2 关闯关专门带你亲手试一试！'
      },
      {
        title: '“打劫（Ko）”规则：不能立刻反咬回去！',
        tag: '⚡ 95%人完全不懂',
        tagStyle: 'warn',
        myth: '你吃我一颗子，我立刻再下回那个空洞吃你一颗子，咱们循环到天荒地老！',
        truth: '为了防止棋局无限原地死循环，规则规定了<strong>打劫规则</strong>：当对手刚提掉你一颗子形成“互咬”局面时，你<strong>不能马上在同一手提回去</strong>！你必须先去棋盘别处下一手（找个对手不得不理你的大威胁，叫<strong>“找劫材”</strong>），等对手去别处应了一步，你下一轮才能提回来！',
        why: '就像两个小朋友抢一颗糖，裁判规定：“你不能马上抢回来，必须先去拍一下门口的柱子，才能回来抢！”'
      },
      {
        title: '真眼 vs 假眼：不是所有空洞都能救命！',
        tag: '🔥 活棋关键',
        tagStyle: '',
        myth: '我围出了两个小洞洞，不管周围角上有没有敌人，我都已经活棋了吧？',
        truth: '判断“真眼”看它的<strong>四个斜角（虎口角）</strong>：在棋盘中间，眼睛的 4 个斜角至少要有 <strong>3 个是自己人</strong>（边上至少 2 个），才是真眼！如果斜角被敌人占了一半，对手就能一步把你的眼变成“假眼”戳破！',
        why: '真眼是坚固的钢筋屋顶，假眼是纸糊的洞，敌人轻轻一捅就塌了！'
      },
      {
        title: '千万别往自己已经围好的地盘里乱填子！',
        tag: '🧒 孩子常犯',
        tagStyle: 'kid',
        myth: '反正这是我的地盘，我把里面全填满黑棋不是更稳吗？',
        truth: '在围棋里，<strong>地盘里的空交叉点本来就算你的分</strong>（甚至在日本规则里每自填一颗子还白亏 1 分，还会不小心把自己原本的两只真眼填成一只眼导致整块棋死掉）！只要边界封牢、两眼足够，绝不要在自家院子里瞎填棋子！',
        why: '院子围好栅栏就是你的了，往院子里堆满石头反而没地方住，还可能把自己活活闷死！'
      },
      {
        title: '别一上来就用 19×19 大棋盘折磨新手和孩子！',
        tag: '🧒 启蒙秘籍',
        tagStyle: 'kid',
        myth: '学围棋一定要买 19×19 标准大棋盘，一盘下两小时才正规。',
        truth: '19 路棋盘有 361 个点，新手下 10 分钟就晕了！全世界围棋老师公认的最佳路径是：<strong>① 9×9 吃子棋（先吃 3 颗赢）→ ② 9×9 完整围地盘 → ③ 13×13 过渡 → ④ 19×19 大战！</strong>',
        why: '9 路棋盘 10 分钟就能下完一盘完整的围棋，所有规则（气、提子、打劫、两眼、数地盘）100% 一模一样！'
      }
    ],

    // 03 互动体验棋盘实验室（9×9 真实围棋引擎！）
    lab: {
      title: '9×9 真实围棋体验盘（实时显示“气”与自动提子！）',
      hint: '点击空交叉点落子（真实算气/自动提子/拦截自杀与打劫！），点击棋盘上任意已有的棋子，立刻点亮它整块棋的“呼吸孔（气）”！',
      presets: [
        {
          id: 'go-liberty',
          label: '🫁 点棋子数“气”',
          title: '认识“气”：中间 4 气、边上 3 气、角上只有 2 气！',
          desc: '棋盘上放了 3 处黑棋：<strong>角落（A9）</strong>、<strong>边上（E9）</strong>、<strong>正中间（E5）</strong>，还有右下角<strong>手拉手的两颗白子</strong>！分别点一下它们，看看亮起来的青色圆点（呼吸孔）各有几口！再试试用白棋把角落黑子的 2 口气全堵死把它吃掉！',
          bullets: [
            '两颗白子连在一起后，原本各自 4 口气合起来变成共享 <strong>6 口气</strong>，更不容易死！',
            '点击任意空位继续落子，系统会自动判断提子！'
          ],
          size: 9,
          nextColor: 2,
          inspect: [4, 4],
          stones: [
            { r: 0, c: 0, color: 'B' },
            { r: 0, c: 4, color: 'B' },
            { r: 4, c: 4, color: 'B' },
            { r: 6, c: 5, color: 'W' },
            { r: 6, c: 6, color: 'W' }
          ]
        },
        {
          id: 'go-suicide',
          label: '🚫 禁入点 vs 反提',
          title: '亲手测试：为什么左边不能自杀，右边却能反吃？',
          desc: '看棋盘左边 <strong>B5</strong>：四面全是白棋且白棋外面还有好多气，你点 B5 下黑棋，系统会立刻拦住你（🚫 不能自杀！）。再看棋盘右边 <strong>G5</strong>：虽然四面也是白棋，但上面那颗白子 G6 只剩 1 口气了——点 G5 试试，黑棋不仅没自杀，还反手把 G6 白子吃掉了！',
          bullets: [
            '记住判断口诀：<strong>“先看能不能吃掉别人，能吃就不算自杀！”</strong>',
            '快用鼠标分别点一下左边的红叉 B5 和右边的绿圈 G5 亲眼验证！'
          ],
          size: 9,
          nextColor: 1,
          stones: [
            // Left: pure suicide spot at (4,1) = B5
            { r: 3, c: 1, color: 'W' }, { r: 5, c: 1, color: 'W' }, { r: 4, c: 0, color: 'W' }, { r: 4, c: 2, color: 'W' },
            // Right: legal counter-capture at (4,6) = G5 (captures W at (3,6))
            { r: 3, c: 6, color: 'W' }, { r: 5, c: 6, color: 'W' }, { r: 4, c: 5, color: 'W' }, { r: 4, c: 7, color: 'W' },
            { r: 2, c: 6, color: 'B' }, { r: 3, c: 5, color: 'B' }, { r: 3, c: 7, color: 'B' }
          ],
          marks: [
            { r: 4, c: 1, kind: 'forbidden' },
            { r: 4, c: 6, kind: 'eye', color: '#10b981', label: '反提', pulse: true }
          ]
        },
        {
          id: 'go-ko',
          label: '♻️ 亲手体验“打劫”',
          title: '95% 的人听不懂的“打劫”，点两下瞬间秒懂！',
          desc: '看正中间这个经典的对称图形！① 现在轮黑棋：点击 <strong>F5（绿色圈）</strong>，黑棋吃掉白棋 E5！② 紧接着轮白棋：试着立刻点回刚才被吃掉的 <strong>E5</strong> 反咬回去——看看系统会不会弹出红框拦住你！白棋必须先在棋盘别处下一手（找劫材），下一轮才能提回来！',
          bullets: [
            '这就是防止双方原地互咬一万年的<strong>打劫（Ko）规则</strong>！',
            '打劫时在别处制造大威胁逼对手防守，叫做<strong>“寻劫”</strong>，是围棋最刺激的心理战！'
          ],
          size: 9,
          nextColor: 1,
          stones: [
            { r: 3, c: 4, color: 'B' }, { r: 5, c: 4, color: 'B' }, { r: 4, c: 3, color: 'B' },
            { r: 4, c: 4, color: 'W' },
            { r: 3, c: 5, color: 'W' }, { r: 5, c: 5, color: 'W' }, { r: 4, c: 6, color: 'W' }
          ],
          marks: [
            { r: 4, c: 5, kind: 'eye', color: '#10b981', label: '提劫', pulse: true }
          ]
        },
        {
          id: 'go-eyes',
          label: '👀 两只真眼（不死之身）',
          title: '亲自试试杀不死它！为什么“两只真眼”永不死？',
          desc: '左上角黑棋虽然外面被白棋团团包围，但里面有 <strong>A9 和 C9 两只独立的真眼</strong>！现在轮到白棋，你试着去点 A9 或 C9 想把黑棋吃掉——无论点哪一只眼，都会触发“禁入点”被拦住！因为白棋永远不可能同一回合同时填掉两只眼！',
          bullets: [
            '对比右下角：那块黑棋只有 <strong>1 只眼（I1）</strong>！轮白棋去点 I1，轰的一声整块黑棋直接被全部提光！',
            '亲手点左上（杀不死）和右下（一击全灭），这辈子都不会忘记“两眼活棋”！'
          ],
          size: 9,
          nextColor: 2,
          stones: [
            // Top-left: alive with 2 true eyes at (0,0) and (0,2)
            { r: 0, c: 1, color: 'B' }, { r: 0, c: 3, color: 'B' },
            { r: 1, c: 0, color: 'B' }, { r: 1, c: 1, color: 'B' }, { r: 1, c: 2, color: 'B' }, { r: 1, c: 3, color: 'B' },
            { r: 2, c: 0, color: 'W' }, { r: 2, c: 1, color: 'W' }, { r: 2, c: 2, color: 'W' }, { r: 2, c: 3, color: 'W' },
            { r: 1, c: 4, color: 'W' }, { r: 0, c: 4, color: 'W' },
            // Bottom-right: dead with only 1 eye at (8,8)
            { r: 7, c: 8, color: 'B' }, { r: 7, c: 7, color: 'B' }, { r: 8, c: 7, color: 'B' },
            { r: 6, c: 8, color: 'W' }, { r: 6, c: 7, color: 'W' }, { r: 7, c: 6, color: 'W' }, { r: 8, c: 6, color: 'W' }
          ],
          marks: [
            { r: 0, c: 0, kind: 'eye', color: '#10b981', label: '眼1' },
            { r: 0, c: 2, kind: 'eye', color: '#10b981', label: '眼2' },
            { r: 8, c: 8, kind: 'forbidden', label: '单眼' }
          ]
        },
        {
          id: 'go-sandbox',
          label: '🪵 9×9 自由对弈盘',
          title: '9×9 完整规则自由体验盘（陪孩子下吃子棋神器！）',
          desc: '直接交替落黑白子，完全执行真实围棋规则（算气、提子、禁自杀、打劫）！建议和孩子先玩<strong>“吃子棋”</strong>：谁先吃掉对方 3 颗子就算赢，10 分钟一盘超级开心！',
          bullets: [
            '随时点击棋盘上任意已有棋子，都会高亮显示它整块棋还剩几口“气”！',
            '点击“停一手(Pass)”或“清空重来”随时切换练习。'
          ],
          size: 9,
          nextColor: 1,
          stones: []
        }
      ]
    },

    // 04 三阶段系统玩法 + 演示
    phases: [
      {
        step: 'PHASE 01 · 布局（开局圈框架）',
        title: '先占角、再占边、最后往中腹走',
        goal: '🎯 目标：像搭帐篷先钉四个角桩一样，用最少的棋子框出最大潜力地盘！',
        points: [
          '<strong>开局下在“三线”和“四线”</strong>：从棋盘边缘往里数第 3 线（实地线）和第 4 线（势力线，含星位）是黄金地带！',
          '<strong>千万别一开局下在一线/二线</strong>：太贴边被对手按在墙角，围不出地盘！',
          '<strong>先占空角，再挂角/守角</strong>：自己还没角就先抢空角，四角全被占完后，再去打扰对手的角或加固自己的角！'
        ]
      },
      {
        step: 'PHASE 02 · 中盘（接触战与攻防）',
        title: '连成一家，切断对手，学会基础吃子手筋',
        goal: '🎯 目标：保护自己的棋不断裂、做出两眼，同时寻找机会切断对手弱棋！',
        points: [
          '<strong>常用好棋形</strong>：长（紧贴往前）、跳（隔一格直走）、小飞（走日字）、虎口（保护断点）。',
          '<strong>五大必学吃子绝招</strong>：打吃（剩 1 口气）、双打吃（同时叫吃两块）、门吃（关门堵口）、征子（扭羊头一路追进墙角）、枷吃（大网兜住）！',
          '<strong>学会“弃子”</strong>：一两颗被围死的废子别硬救！越救死得越多，果断放弃去别处抢更大的地盘！'
        ]
      },
      {
        step: 'PHASE 03 · 官子（把边界缝严实）',
        title: '封好篱笆口，别漏风也别自填',
        goal: '🎯 目标：沿着黑白交界处抢占最大的“收官”边界点，直到无空可争。',
        points: [
          '<strong>先抢“双先官子”</strong>（你下能赚且对手也想抢的边线缺口），再收单方面的小边角。',
          '<strong>盯紧自己的“断点”</strong>：收官时检查边界有没有斜角断点，别被对手最后一刻钻进自家后院！',
          '<strong>双方确认死活后停一手</strong>：所有边界闭环就停棋数地盘，绝不在自家完好院子里乱填子！'
        ]
      }
    ],
    playbooks: [
      {
        id: 'go-corner-edge',
        label: '🏡 一眼秒懂：金角银边草肚皮',
        title: '用数字说话！为什么同样围 4 格地盘，角最划算？',
        summary: '口说无凭，咱们在 9×9 棋盘上同时在角、边、中间各围一块一样大的小草地，数一数分别要花几颗木栅栏！',
        size: 9,
        steps: [
          {
            label: '第一步：在“角”上围 4 格草地',
            note: '看左上角：借用两条天然棋盘边界，黑棋只用了 <strong>5 颗子</strong>，就稳稳圈出了 <strong>4 格草地</strong>（青色小方块）！性价比拉满！',
            stones: [
              { r: 0, c: 2, color: 'B' }, { r: 1, c: 2, color: 'B' }, { r: 2, c: 2, color: 'B' },
              { r: 2, c: 1, color: 'B' }, { r: 2, c: 0, color: 'B' }
            ],
            marks: [
              { r: 0, c: 0, kind: 'territory-b' }, { r: 0, c: 1, kind: 'territory-b' },
              { r: 1, c: 0, kind: 'territory-b' }, { r: 1, c: 1, kind: 'territory-b' }
            ]
          },
          {
            label: '第二步：在“边”上围 4 格草地',
            note: '看右下方边线：只借到一条边，白棋需要花 <strong>7 颗子</strong>才能围住同样的 4 格草地——比角上多花了 2 颗子！这就是“银边”！',
            stones: [
              { r: 0, c: 2, color: 'B' }, { r: 1, c: 2, color: 'B' }, { r: 2, c: 2, color: 'B' },
              { r: 2, c: 1, color: 'B' }, { r: 2, c: 0, color: 'B' },
              { r: 6, c: 3, color: 'W' }, { r: 6, c: 4, color: 'W' }, { r: 6, c: 5, color: 'W' }, { r: 6, c: 6, color: 'W' },
              { r: 7, c: 3, color: 'W' }, { r: 8, c: 3, color: 'W' }, { r: 7, c: 6, color: 'W' }, { r: 8, c: 6, color: 'W' }
            ],
            marks: [
              { r: 0, c: 0, kind: 'territory-b' }, { r: 0, c: 1, kind: 'territory-b' },
              { r: 1, c: 0, kind: 'territory-b' }, { r: 1, c: 1, kind: 'territory-b' },
              { r: 7, c: 4, kind: 'territory-w' }, { r: 7, c: 5, kind: 'territory-w' },
              { r: 8, c: 4, kind: 'territory-w' }, { r: 8, c: 5, kind: 'territory-w' }
            ]
          },
          {
            label: '第三步：对比 9 路标准抢角开局！',
            note: '明白原理后，看 9×9 实战前 4 手的经典走法：黑白双方轮流抢占四个<strong>星位（3-3 点）</strong>，像大将军占据四座要塞，再去展开中盘战斗！',
            stones: [
              { r: 2, c: 2, color: 'B' }, { r: 6, c: 6, color: 'W' },
              { r: 2, c: 6, color: 'B' }, { r: 6, c: 2, color: 'W' }
            ],
            moveNumbers: { '2,2': 1, '6,6': 2, '2,6': 3, '6,2': 4 }
          }
        ]
      },
      {
        id: 'go-ladder',
        label: '🐑 必学吃子：征子（扭羊头）！',
        title: '孩子最爱的吃子绝招：一路斜着把对手“赶进墙角”！',
        summary: '只要白棋一直只剩 2 口气，黑棋每次从一侧打吃，白棋只能像爬楼梯一样斜着“扭羊头”逃跑，最后撞死在棋盘边缘！',
        size: 9,
        steps: [
          {
            label: '初始局面：白子只剩 2 口气',
            note: '看左下白子 C3：它左边和下边被黑棋围住，只剩上方 C4 和右方 D3 这 <strong>2 口气</strong>。黑棋怎么一路把它赶死？',
            stones: [
              { r: 6, c: 2, color: 'W' },
              { r: 6, c: 1, color: 'B' }, { r: 7, c: 2, color: 'B' }, { r: 5, c: 1, color: 'B' }
            ],
            marks: [{ r: 6, c: 3, kind: 'eye', color: '#10b981', label: '打吃' }]
          },
          {
            label: '第1手：黑 D3 打吃！（逼白往上逃）',
            note: '黑棋下在右边 <strong>D3</strong> 打吃！白棋立刻只剩上方 C4 一口气，被迫往上逃跑！',
            stones: [
              { r: 6, c: 2, color: 'W' },
              { r: 6, c: 1, color: 'B' }, { r: 7, c: 2, color: 'B' }, { r: 5, c: 1, color: 'B' },
              { r: 6, c: 3, color: 'B' }
            ],
            lastMove: [6, 3]
          },
          {
            label: '第2手：白 C4 逃跑（依然只有 2 气！）',
            note: '白棋长到 C4，因为黑棋早就埋伏了 B4，白棋两颗子合起来依然只有 <strong>2 口气</strong>（C5 和 D4）！',
            stones: [
              { r: 6, c: 2, color: 'W' }, { r: 5, c: 2, color: 'W' },
              { r: 6, c: 1, color: 'B' }, { r: 7, c: 2, color: 'B' }, { r: 5, c: 1, color: 'B' }, { r: 6, c: 3, color: 'B' }
            ],
            lastMove: [5, 2]
          },
          {
            label: '第3手：黑 C5 盖帽打吃！（逼白往右逃）',
            note: '黑棋立刻从上面 C5 打吃！白棋又只剩右边 D4 一口气，只能乖乖往右拐弯逃！',
            stones: [
              { r: 6, c: 2, color: 'W' }, { r: 5, c: 2, color: 'W' },
              { r: 6, c: 1, color: 'B' }, { r: 7, c: 2, color: 'B' }, { r: 5, c: 1, color: 'B' }, { r: 6, c: 3, color: 'B' },
              { r: 4, c: 2, color: 'B' }
            ],
            lastMove: [4, 2]
          },
          {
            label: '第4~6手：左右交替扭羊头，撞墙全灭！',
            note: '白 D4 → 黑 E4 打吃 → 白 D5 → 黑 D6 打吃！像锯齿楼梯一样斜着一路追到棋盘最顶上，白棋撞墙无路可逃全部被提光！（⚠️ 小提醒：征子前要先沿着 45° 斜线看一眼，前方有没有对方的接应子“引征”哦！）',
            stones: [
              { r: 6, c: 2, color: 'W' }, { r: 5, c: 2, color: 'W' }, { r: 5, c: 3, color: 'W' }, { r: 4, c: 3, color: 'W' },
              { r: 6, c: 1, color: 'B' }, { r: 7, c: 2, color: 'B' }, { r: 5, c: 1, color: 'B' }, { r: 6, c: 3, color: 'B' },
              { r: 4, c: 2, color: 'B' }, { r: 5, c: 4, color: 'B' }, { r: 3, c: 3, color: 'B' }
            ],
            lastMove: [3, 3],
            arrows: [{ from: [4, 3], to: [0, 7], color: '#ef4444' }]
          }
        ]
      },
      {
        id: 'go-net-door',
        label: '🕸️ 常用吃子：枷吃（撒大网）& 门吃',
        title: '征子不行时怎么办？学会像渔夫一样“松松撒一张大网（枷吃）”！',
        summary: '很多新手抓子只会紧贴着追着打吃，结果反而把对手赶跑了！看看高手怎么隔一格轻轻落一子（枷吃），让白棋往哪钻都是死路！',
        size: 9,
        steps: [
          {
            label: '初始局面：白子被围剩 2 气',
            note: '正中间白子 E5 剩下右方 F5 和下方 E4 两口气。黑棋如果直接紧贴打吃会很乱——看看隔着斜角轻飘飘撒网有多帅！',
            stones: [
              { r: 4, c: 4, color: 'W' },
              { r: 3, c: 4, color: 'B' }, { r: 4, c: 3, color: 'B' }, { r: 3, c: 5, color: 'B' }, { r: 5, c: 3, color: 'B' }
            ],
            marks: [{ r: 5, c: 5, kind: 'eye', color: '#10b981', label: '枷!', pulse: true }]
          },
          {
            label: '第1手：黑 F4 “枷吃”（松松罩住！）',
            note: '黑棋不挨着白子，反而隔开斜角落在 <strong>F4</strong>！就像渔夫在出口撒了一张大渔网，看似留了两个小洞，其实全是死胡同！',
            stones: [
              { r: 4, c: 4, color: 'W' },
              { r: 3, c: 4, color: 'B' }, { r: 4, c: 3, color: 'B' }, { r: 3, c: 5, color: 'B' }, { r: 5, c: 3, color: 'B' },
              { r: 5, c: 5, color: 'B' }
            ],
            lastMove: [5, 5]
          },
          {
            label: '第2~3手：白往右钻 F5，黑 G5 关大门（门吃！）',
            note: '白棋想从右边 F5 钻出去？黑棋立刻迎面在 <strong>G5</strong> 把门砰地关上！现在两颗白子只剩下方 E4 一口气！',
            stones: [
              { r: 4, c: 4, color: 'W' }, { r: 4, c: 5, color: 'W' },
              { r: 3, c: 4, color: 'B' }, { r: 4, c: 3, color: 'B' }, { r: 3, c: 5, color: 'B' }, { r: 5, c: 3, color: 'B' },
              { r: 5, c: 5, color: 'B' }, { r: 4, c: 6, color: 'B' }
            ],
            lastMove: [4, 6]
          },
          {
            label: '第4~5手：白再钻 E4，黑 E3 彻底封杀！',
            note: '白棋绝望地往下面 E4 爬，正好撞进另一扇铁门——黑棋 E3 一落，3 颗白子全部 0 气被提光！记住：<strong>不紧逼、隔一格罩住叫“枷”，迎面关上门叫“门吃”！</strong>',
            stones: [
              { r: 3, c: 4, color: 'B' }, { r: 4, c: 3, color: 'B' }, { r: 3, c: 5, color: 'B' }, { r: 5, c: 3, color: 'B' },
              { r: 5, c: 5, color: 'B' }, { r: 4, c: 6, color: 'B' }, { r: 6, c: 4, color: 'B' }
            ],
            lastMove: [6, 4],
            marks: [{ r: 4, c: 4, kind: 'eye', color: '#10b981', label: '全吃' }]
          }
        ]
      },
      {
        id: 'go-snapback',
        label: '💥 神奇手筋：扑与倒扑（故意送吃反吞！）',
        title: '最让孩子拍案叫绝的魔术：故意送 1 颗给对手吃，反手一口吞 3 颗！',
        summary: '围棋里有一种超级聪明的“钓鱼手筋”叫倒扑——看黑棋如何先往白棋虎口里塞一颗“毒苹果”，白棋刚咬下去就整片全军覆没！',
        size: 9,
        steps: [
          {
            label: '初始局面：两颗白子还剩 2 口气',
            note: '看 D6 和 E6 这两颗被围的白子：它们还有 D5 和 E5 两口气。如果黑棋直接下 D5，白棋下 E5 连回家就跑掉啦！黑棋有奇招！',
            stones: [
              { r: 3, c: 3, color: 'W' }, { r: 3, c: 4, color: 'W' },
              { r: 4, c: 5, color: 'W' }, { r: 5, c: 4, color: 'W' },
              { r: 2, c: 3, color: 'B' }, { r: 3, c: 2, color: 'B' }, { r: 2, c: 4, color: 'B' },
              { r: 3, c: 5, color: 'B' }, { r: 4, c: 2, color: 'B' }, { r: 5, c: 3, color: 'B' }
            ],
            marks: [{ r: 4, c: 4, kind: 'eye', color: '#f59e0b', label: '扑!', pulse: true }]
          },
          {
            label: '第1手：黑 E5 “扑”！（主动送一颗毒苹果！）',
            note: '黑棋竟然大胆跳进白棋三面环绕的 <strong>E5</strong>（这一招叫“扑”）！虽然黑子自己只剩 1 口气，但同时把 D6、E6 两颗白子也逼得只剩 D5 一口气！',
            stones: [
              { r: 3, c: 3, color: 'W' }, { r: 3, c: 4, color: 'W' },
              { r: 4, c: 5, color: 'W' }, { r: 5, c: 4, color: 'W' },
              { r: 2, c: 3, color: 'B' }, { r: 3, c: 2, color: 'B' }, { r: 2, c: 4, color: 'B' },
              { r: 3, c: 5, color: 'B' }, { r: 4, c: 2, color: 'B' }, { r: 5, c: 3, color: 'B' },
              { r: 4, c: 4, color: 'B' }
            ],
            lastMove: [4, 4]
          },
          {
            label: '第2手：白 D5 贪吃提掉黑子——掉进陷阱！',
            note: '白棋高兴地走 D5 把黑子 E5 提掉了！但仔细数一数：刚吃饱的这 <strong>3 颗白子（D6、E6、D5）</strong>合起来竟然只剩 E5 这一口气！而且因为是 3 颗子，<strong>不算打劫</strong>！',
            stones: [
              { r: 3, c: 3, color: 'W' }, { r: 3, c: 4, color: 'W' }, { r: 4, c: 3, color: 'W' },
              { r: 4, c: 5, color: 'W' }, { r: 5, c: 4, color: 'W' },
              { r: 2, c: 3, color: 'B' }, { r: 3, c: 2, color: 'B' }, { r: 2, c: 4, color: 'B' },
              { r: 3, c: 5, color: 'B' }, { r: 4, c: 2, color: 'B' }, { r: 5, c: 3, color: 'B' }
            ],
            lastMove: [4, 3],
            marks: [{ r: 4, c: 4, kind: 'eye', color: '#10b981', label: '反吃', pulse: true }]
          },
          {
            label: '第3手：黑 E5 立刻反提——“倒扑”一口吞 3 颗！',
            note: '黑棋马上再落回 E5，轰隆一声把刚才 3 颗白子连锅端全吃光！这就是围棋最帅的魔术手筋——<strong>扑与倒扑（Snapback）</strong>！',
            stones: [
              { r: 4, c: 5, color: 'W' }, { r: 5, c: 4, color: 'W' },
              { r: 2, c: 3, color: 'B' }, { r: 3, c: 2, color: 'B' }, { r: 2, c: 4, color: 'B' },
              { r: 3, c: 5, color: 'B' }, { r: 4, c: 2, color: 'B' }, { r: 5, c: 3, color: 'B' },
              { r: 4, c: 4, color: 'B' }
            ],
            lastMove: [4, 4]
          }
        ]
      },
      {
        id: 'go-mini-game',
        label: '🏯 9路完整小对局：布局→战斗→圈地',
        title: '新手最想看懂的一盘棋：从第 1 手到围好牧场全流程示范！',
        summary: '很多新手懂了单颗吃子，却不知道“一盘完整的围棋怎么展开”。看这盘 12 手 9×9 标准小对局，顺便亲眼认识“占角、挂角、扳、长、虎”！',
        size: 9,
        steps: [
          {
            label: '第1~2手：抢占中心与星位',
            note: '9 路小棋盘里，黑 1 先占天元附近 <strong>E5</strong>（或星位），白 2 占右上角星位 <strong>G7</strong> 抢好地盘！',
            stones: [{ r: 4, c: 4, color: 'B' }, { r: 2, c: 6, color: 'W' }],
            moveNumbers: { '4,4': 1, '2,6': 2 }
          },
          {
            label: '第3~4手：各自抢占空角',
            note: '黑 3 占左下角星位 <strong>C3</strong>，白 4 占左上角星位 <strong>C7</strong>！前四手先把棋盘的大框架（金角）瓜分完毕！',
            stones: [
              { r: 4, c: 4, color: 'B' }, { r: 2, c: 6, color: 'W' },
              { r: 6, c: 2, color: 'B' }, { r: 2, c: 2, color: 'W' }
            ],
            moveNumbers: { '4,4': 1, '2,6': 2, '6,2': 3, '2,2': 4 }
          },
          {
            label: '第5~6手：黑“小飞”围下边，白“长”连上方！',
            note: '黑 5 走 G3 与 C3 呼应准备围下边大草地；白 6 走 E7 把左上和右上两颗白子连成一片大牧场！',
            stones: [
              { r: 4, c: 4, color: 'B' }, { r: 2, c: 6, color: 'W' },
              { r: 6, c: 2, color: 'B' }, { r: 2, c: 2, color: 'W' },
              { r: 6, c: 6, color: 'B' }, { r: 2, c: 4, color: 'W' }
            ],
            moveNumbers: { '4,4': 1, '2,6': 2, '6,2': 3, '2,2': 4, '6,6': 5, '2,4': 6 }
          },
          {
            label: '第7~10手：中盘接触战（靠、扳、长、虎！）',
            note: '黑 7 走 <strong>E6</strong> 贴上去试探（叫“靠/长”）；白 8 走 <strong>D6</strong> 拐弯挡住（叫“扳”）；黑 9 顺势 <strong>D5</strong> 伸出（叫“长”）；白 10 走 <strong>F6</strong> 挡住右边——双方正式划出南北分界线！',
            stones: [
              { r: 4, c: 4, color: 'B' }, { r: 2, c: 6, color: 'W' },
              { r: 6, c: 2, color: 'B' }, { r: 2, c: 2, color: 'W' },
              { r: 6, c: 6, color: 'B' }, { r: 2, c: 4, color: 'W' },
              { r: 3, c: 4, color: 'B' }, { r: 3, c: 3, color: 'W' },
              { r: 4, c: 3, color: 'B' }, { r: 3, c: 5, color: 'W' }
            ],
            moveNumbers: { '3,4': 7, '3,3': 8, '4,3': 9, '3,5': 10 }
          },
          {
            label: '第11~14手：封口收官，黑白大牧场清晰可见！',
            note: '双方沿着左右两边把围墙修到棋盘边（黑走 B5、G5；白走 B6、H6）。你看：<strong>上方一整片全是白棋牧场，下方一整片全是黑棋牧场</strong>——边界全闭环后停一手数空，这就是完整的一盘围棋！',
            stones: [
              { r: 4, c: 4, color: 'B' }, { r: 2, c: 6, color: 'W' },
              { r: 6, c: 2, color: 'B' }, { r: 2, c: 2, color: 'W' },
              { r: 6, c: 6, color: 'B' }, { r: 2, c: 4, color: 'W' },
              { r: 3, c: 4, color: 'B' }, { r: 3, c: 3, color: 'W' },
              { r: 4, c: 3, color: 'B' }, { r: 3, c: 5, color: 'W' },
              { r: 4, c: 1, color: 'B' }, { r: 3, c: 1, color: 'W' },
              { r: 4, c: 6, color: 'B' }, { r: 3, c: 7, color: 'W' },
              { r: 4, c: 0, color: 'B' }, { r: 3, c: 0, color: 'W' },
              { r: 4, c: 7, color: 'B' }, { r: 3, c: 8, color: 'W' },
              { r: 4, c: 8, color: 'B' }, { r: 4, c: 2, color: 'B' }, { r: 3, c: 2, color: 'W' }, { r: 3, c: 6, color: 'W' }, { r: 4, c: 5, color: 'B' }
            ],
            marks: [
              { r: 1, c: 1, kind: 'territory-w' }, { r: 1, c: 4, kind: 'territory-w' }, { r: 1, c: 7, kind: 'territory-w' },
              { r: 6, c: 4, kind: 'territory-b' }, { r: 7, c: 2, kind: 'territory-b' }, { r: 7, c: 6, kind: 'territory-b' }
            ]
          }
        ]
      }
    ],

    // 04.5 围棋常用专有词与行话图鉴（16大必懂行话 + 5×5 迷你棋形图！）
    glossary: [
      {
        term: '长（zhǎng）',
        sub: 'Extend · 往前伸展',
        cat: '基础行棋',
        plain: '紧贴着自己原本的棋子，沿着直线往前多走 1 格！通常用来增加自己的“气”或把棋接厚。',
        metaphor: '像小树苗顺着枝干往前多长出一节，越长越壮、气越多越不怕被围！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 2, color: 'W' }, { r: 3, c: 2, color: 'B' }, { r: 3, c: 3, color: 'B', key: true }], arrows: [{ from: [3, 2], to: [3, 3], color: '#14b8a6' }] }
      },
      {
        term: '扳（bān）',
        sub: 'Hane · 拐弯拦头',
        cat: '基础行棋',
        plain: '在紧贴对手棋子的状态下，斜着拐到对手的“前面（头顶）”挡住它去路！',
        metaphor: '就像伸出一只手臂，把正往前冲的对手一把拦腰拐住不让他再往前跑！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 1, color: 'W' }, { r: 2, c: 2, color: 'W' }, { r: 3, c: 1, color: 'B' }, { r: 3, c: 2, color: 'B' }, { r: 2, c: 3, color: 'B', key: true }], arrows: [{ from: [3, 2], to: [2, 3], color: '#f59e0b' }] }
      },
      {
        term: '立（lì）',
        sub: 'Stand / Descend · 往边直落',
        cat: '基础行棋',
        plain: '紧贴自己棋子朝着棋盘边缘（一线/二线）笔直“站下去”一格，用来守住边角地盘或扩大眼位！',
        metaphor: '像竖起一根结实的门柱，直插到边线上把院门堵死！',
        diagram: { type: 'grid', n: 5, edge: 'bottom', stones: [{ r: 2, c: 2, color: 'B' }, { r: 3, c: 2, color: 'B', key: true }, { r: 2, c: 3, color: 'W' }], arrows: [{ from: [2, 2], to: [3, 2], color: '#14b8a6' }] }
      },
      {
        term: '跳（关）',
        sub: 'One-Space Jump · 轻灵快跑',
        cat: '基础行棋',
        plain: '和自己棋子在同一直线上<strong>隔开 1 个空点</strong>落子（隔 2 格叫“大跳”）。',
        metaphor: '步子比“长”大一倍！像轻轻一跃跳过小水坑，跑得快又不容易被切断！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 3, c: 2, color: 'B' }, { r: 1, c: 2, color: 'B', key: true }], arrows: [{ from: [3, 2], to: [1, 2], color: '#14b8a6' }] }
      },
      {
        term: '飞（小飞 / 大飞）',
        sub: 'Knight Move · 像马走日',
        cat: '基础行棋',
        plain: '像中国象棋“马走日”一样斜着迈出去！横 1 竖 2 叫“小飞”，横 1 竖 3 叫“大飞”。',
        metaphor: '圈地盘速度超快，像展开翅膀轻盈飞出去占领大牧场！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 3, c: 1, color: 'B' }, { r: 2, c: 3, color: 'B', key: true }], arrows: [{ from: [3, 1], to: [2, 3], color: '#f59e0b' }] }
      },
      {
        term: '尖（斜步）',
        sub: 'Diagonal · 最稳斜连',
        cat: '基础行棋',
        plain: '紧挨着自己棋子的<strong>斜角 1 格</strong>落子。',
        metaphor: '像脚尖轻轻往前点一步，既能悄悄扩张地盘，又极难被对手一刀切断！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 3, c: 1, color: 'B' }, { r: 2, c: 2, color: 'B', key: true }], arrows: [{ from: [3, 1], to: [2, 2], color: '#14b8a6' }] }
      },
      {
        term: '虎 / 虎口',
        sub: 'Tiger’s Mouth · 张嘴等猎物',
        cat: '基础行棋',
        plain: '三颗同色子围成一个三面环绕的小缺口，看起来像一只张开嘴的老虎！',
        metaphor: '对手要是敢把头伸进虎口，立刻“咔嚓”一口咬死（提子），也是最结实的护断点好形！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 1, c: 2, color: 'B' }, { r: 2, c: 1, color: 'B' }, { r: 3, c: 2, color: 'B', key: true }], marks: [{ r: 2, c: 2, color: '#ef4444' }] }
      },
      {
        term: '断 & 粘（接）',
        sub: 'Cut & Connect · 切瓜与缝合',
        cat: '基础行棋',
        plain: '“断”是插进对手斜角缝隙把敌军一分为二；“粘（接）”是把自己的两块棋紧紧连成一家！',
        metaphor: '俗话说“棋从断处生”——把敌人切成两半分别欺负，把自己缝紧抱团取暖！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 1, c: 2, color: 'W' }, { r: 2, c: 1, color: 'W' }, { r: 2, c: 2, color: 'B', key: true }, { r: 1, c: 1, color: 'B' }], marks: [{ r: 2, c: 2, color: '#ef4444' }] }
      },
      {
        term: '打吃（叫吃）',
        sub: 'Atari · 最后通牒',
        cat: '吃子手法',
        plain: '下一手把对手某块棋逼到<strong>只剩最后 1 口气</strong>，下一步就要提掉它！',
        metaphor: '相当于围棋里的“将军！”——大喊一声“你只剩一口气啦，快救！”',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 2, color: 'W' }, { r: 1, c: 2, color: 'B' }, { r: 2, c: 1, color: 'B' }, { r: 3, c: 2, color: 'B', key: true }], marks: [{ r: 2, c: 3, color: '#ef4444' }] }
      },
      {
        term: '征子（扭羊头）',
        sub: 'Ladder · 阶梯追杀',
        cat: '吃子手法',
        plain: '不断左右交替打吃只有 2 气的对手，逼它像楼梯一样斜着逃跑直到撞死在棋盘边！',
        metaphor: '像牧羊人挥鞭子把小羊一路斜着赶进墙角！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 3, c: 1, color: 'W' }, { r: 2, c: 1, color: 'W' }, { r: 3, c: 0, color: 'B' }, { r: 4, c: 1, color: 'B' }, { r: 2, c: 0, color: 'B' }, { r: 3, c: 2, color: 'B' }, { r: 1, c: 1, color: 'B', key: true }], arrows: [{ from: [2, 1], to: [0, 3], color: '#ef4444' }] }
      },
      {
        term: '门吃（关门吃）',
        sub: 'Door Capture · 迎面关门',
        cat: '吃子手法',
        plain: '对手试图往某个缺口逃跑时，直接在它正前方挡住出口，让它无路可逃！',
        metaphor: '小偷刚要钻出大门，你迎面“砰”地把门关上直接抓个正着！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 2, color: 'W' }, { r: 1, c: 2, color: 'B' }, { r: 3, c: 2, color: 'B' }, { r: 1, c: 3, color: 'B' }, { r: 3, c: 3, color: 'B' }, { r: 2, c: 1, color: 'B', key: true }], marks: [{ r: 2, c: 3, color: '#ef4444' }] }
      },
      {
        term: '枷吃（盖大网）',
        sub: 'Net / Geta · 松松罩住',
        cat: '吃子手法',
        plain: '不紧贴对手，而是在斜角隔一格轻轻落子，把对手所有逃生方向统统罩进大网！',
        metaphor: '抓蝴蝶不一定要用手硬捏，拿捕蝶网远远一扣反而一只都跑不掉！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 2, color: 'W' }, { r: 1, c: 2, color: 'B' }, { r: 2, c: 1, color: 'B' }, { r: 1, c: 3, color: 'B' }, { r: 3, c: 1, color: 'B' }, { r: 3, c: 3, color: 'B', key: true }] }
      },
      {
        term: '扑 & 倒扑',
        sub: 'Throw-in & Snapback · 毒苹果',
        cat: '吃子手法',
        plain: '“扑”是主动送 1 颗子给对手吃来紧对手的气；对手刚吃下却只剩 1 气被你反手一口全吞叫“倒扑”！',
        metaphor: '故意喂给大鱼一颗藏着钩子的诱饵，一口拉起整条大鱼！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 1, c: 1, color: 'W' }, { r: 1, c: 2, color: 'W' }, { r: 2, c: 3, color: 'W' }, { r: 3, c: 2, color: 'W' }, { r: 0, c: 1, color: 'B' }, { r: 1, c: 0, color: 'B' }, { r: 0, c: 2, color: 'B' }, { r: 1, c: 3, color: 'B' }, { r: 2, c: 0, color: 'B' }, { r: 3, c: 1, color: 'B' }, { r: 2, c: 2, color: 'B', key: true }] }
      },
      {
        term: '接不归',
        sub: 'Shortage of Liberties · 回不了家',
        cat: '吃子手法',
        plain: '对手想把被叫吃的子连回大部队，但连上去的一瞬间整块棋还是只剩 1 气（甚至没气），根本接不回来！',
        metaphor: '就像门已经快关死，伸脚硬挤进去结果全家一起被夹在门缝里！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 1, c: 2, color: 'W' }, { r: 2, c: 2, color: 'W' }, { r: 2, c: 3, color: 'W' }, { r: 0, c: 2, color: 'B' }, { r: 1, c: 1, color: 'B' }, { r: 2, c: 1, color: 'B' }, { r: 3, c: 2, color: 'B' }, { r: 3, c: 3, color: 'B' }, { r: 2, c: 4, color: 'B' }, { r: 1, c: 3, color: 'B', key: true }] }
      },
      {
        term: '打劫 & 劫材',
        sub: 'Ko Fight · 先拍柱子再抢糖',
        cat: '局势术语',
        plain: '双方互相提 1 颗子的循环局面叫“打劫”；被提方不能立刻提回，必须先在别处制造大威胁（找劫材）！',
        metaphor: '两人抢一颗糖，规则说不能立刻反抢，必须先去别处喊一声“你看那边！”',
        diagram: { type: 'grid', n: 5, stones: [{ r: 1, c: 2, color: 'B' }, { r: 3, c: 2, color: 'B' }, { r: 2, c: 1, color: 'B' }, { r: 2, c: 2, color: 'W' }, { r: 1, c: 3, color: 'W' }, { r: 3, c: 3, color: 'W' }, { r: 2, c: 4, color: 'W' }], marks: [{ r: 2, c: 3, color: '#ef4444' }] }
      },
      {
        term: '手筋 & 官子',
        sub: 'Tesuji & Endgame · 妙招与收尾',
        cat: '局势术语',
        plain: '“手筋”指局部最巧妙的一招妙手（反义词叫“俗手”即笨招）；“官子”指最后收紧地盘边界的收官阶段！',
        metaphor: '手筋像武林绝学四两拨千斤；官子就像最后把牧场篱笆的每一道缝隙都钉严实！',
        diagram: { type: 'grid', n: 5, edge: 'right', stones: [{ r: 1, c: 2, color: 'W' }, { r: 2, c: 2, color: 'W' }, { r: 3, c: 2, color: 'B' }, { r: 4, c: 2, color: 'B' }, { r: 2, c: 3, color: 'B', key: true }], arrows: [{ from: [3, 2], to: [2, 3], color: '#10b981' }] }
      }
    ],

    // 05 实用技巧
    threeQuestions: [
      { q: '棋盘上有没有哪块棋（我的或对手的）只剩 1 口气了？', detail: '只剩 1 口气叫“叫吃/打吃”！如果那是重要棋子，赶紧长气救命；如果是对手的要害，赶紧一举提掉！' },
      { q: '我刚才那块棋有“断点”或“孤单没眼”的危险吗？', detail: '俗话说“棋从断处生”——随时看看自己的大部队是不是连在一起、或者已经有空间做两只眼！' },
      { q: '现在棋盘上最大的“空地（角和边）”在哪里？', detail: '局部安稳之后，立刻抬起头看整张棋盘！不要在一块已经死掉或很小的角落里纠缠，去抢最大的地盘！' }
    ],
    habits: [
      {
        title: '坏习惯 1：像“贪吃蛇”一样只盯着吃一颗废子',
        bad: '❌ 随手乱下：为了吃掉对手边缘 1 颗无关紧要的子，连续花了 4 手棋去追，结果对手趁机把另外三个大角全占了！',
        good: '✅ 系统思路：时刻记住围棋是<strong>圈地比赛</strong>！吃子是为了抢地盘、救大龙；一颗不重要的小子吃不吃无所谓，抢占大场更值钱！'
      },
      {
        title: '坏习惯 2：紧紧贴着对手一颗颗硬撞（愚形乱粘）',
        bad: '❌ 随手乱下：每次都贴在对手棋子旁边硬挤，把自己的棋挤成一坨实心大疙瘩（愚形），效率极低！',
        good: '✅ 系统思路：学会保持呼吸感——用<strong>跳、小飞、虎口</strong>等轻灵步法，用更少的棋子圈出更大的牧场！'
      },
      {
        title: '坏习惯 3：死棋不肯放手，越救送得越多',
        bad: '❌ 随手乱下：一颗子已经掉进对手重重包围圈了，还是拼命往里填子想救它，结果从死 1 颗变成死 8 颗！',
        good: '✅ 系统思路：学会高手最帅的心法——<strong>“弃子”</strong>！发现救不活或者救的代价太大，果断舍弃，转身去别处抢先手！'
      },
      {
        title: '坏习惯 4：开局就往棋盘最中心（天元）堆一堆子',
        bad: '❌ 随手乱下：受五子棋影响，一上来就在正中间下成一团，结果四面漏风一格地盘都没围住！',
        good: '✅ 系统思路：五子棋抢中心，<strong>围棋抢四角！</strong>先占四个星位/小目，再向四边展开，最后自然围向中间！'
      }
    ],

    // 06 互动棋盘闯关（4关）
    puzzles: [
      {
        id: 'go-p1',
        title: '第 1 关：吃子第一课！堵住最后一口“气”',
        stars: '⭐',
        turnLabel: '轮到黑棋落子，提掉 2 颗白子！',
        prompt: '棋盘中间的两颗白子已经被黑棋包围得水泄不通，只剩下最后 <strong>1 口呼吸孔</strong>啦！快点一下那个空交叉点，亲眼看它们被全部提走！',
        size: 9,
        playerColor: 1,
        stones: [
          { r: 4, c: 4, color: 'W' }, { r: 4, c: 5, color: 'W' },
          { r: 3, c: 4, color: 'B' }, { r: 3, c: 5, color: 'B' },
          { r: 4, c: 3, color: 'B' }, { r: 5, c: 4, color: 'B' }, { r: 5, c: 5, color: 'B' }
        ],
        solutions: [[4, 6]],
        hint: '点一下白棋看看它的青色呼吸孔在哪，或者直接看右边紧贴白子的空交叉点 G5！',
        hintMark: { r: 4, c: 6, kind: 'hint', color: '#10b981', pulse: true },
        successText: '💥 轰！两颗白子最后一口气被封死，瞬间全部被提下棋盘！这就是围棋“无气则提”的最基本规则！',
        wrongText: '这步还没堵住白棋最后的呼吸孔哦！试试找紧挨着右边那颗白子（F5）的空点！'
      },
      {
        id: 'go-p2',
        title: '第 2 关：绝处逢生！看似禁入点，实为“反提”！',
        stars: '⭐⭐',
        turnLabel: '轮到黑棋落子，反提吃掉白子！',
        prompt: '正中间那个空洞 <strong>E5</strong> 四面都是白棋！新手一看以为是“禁入点”不敢下——但仔细数一数上面那颗白子（E6）还有几口气？勇敢点下去试试！',
        size: 9,
        playerColor: 1,
        stones: [
          { r: 3, c: 4, color: 'W' }, { r: 5, c: 4, color: 'W' }, { r: 4, c: 3, color: 'W' }, { r: 4, c: 5, color: 'W' },
          { r: 2, c: 4, color: 'B' }, { r: 3, c: 3, color: 'B' }, { r: 3, c: 5, color: 'B' }
        ],
        solutions: [[4, 4]],
        hint: '上面那颗白子 E6 只剩正下方 E5 这一口气！大胆把黑子落进正中心 E5！',
        hintMark: { r: 4, c: 4, kind: 'hint', color: '#10b981', pulse: true },
        successText: '⚡ 太酷了！因为落进 E5 的瞬间先把白子 E6 憋死了，所以这不是自杀，而是合法的<strong>“反提”</strong>！这下彻底分清禁入点和反提啦！',
        wrongText: '别害怕正中间那个“白棋虎口” E5！看看上面那颗白子 E6 是不是只剩 E5 这一口气了？'
      },
      {
        id: 'go-p3',
        title: '第 3 关：不死之身！一子变出“两只真眼”',
        stars: '⭐⭐⭐',
        turnLabel: '轮到黑棋落子，做出两眼活棋！',
        prompt: '左上角黑棋被白棋团团围住，里面只剩一条 3 格长的空房（A9-B9-C9）。请问黑棋下在哪一点，才能把房间一分为二，变成永不死的<strong>两只真眼</strong>？',
        size: 9,
        playerColor: 1,
        stones: [
          { r: 1, c: 0, color: 'B' }, { r: 1, c: 1, color: 'B' }, { r: 1, c: 2, color: 'B' }, { r: 1, c: 3, color: 'B' }, { r: 0, c: 3, color: 'B' },
          { r: 2, c: 0, color: 'W' }, { r: 2, c: 1, color: 'W' }, { r: 2, c: 2, color: 'W' }, { r: 2, c: 3, color: 'W' }, { r: 1, c: 4, color: 'W' }, { r: 0, c: 4, color: 'W' }
        ],
        solutions: [[0, 1]],
        hint: '把 3 格长房间切成左右两个独立小房间，隔断墙应该砌在正中间哪一格？',
        hintMark: { r: 0, c: 1, kind: 'hint', color: '#10b981', pulse: true },
        successText: '👀 活棋成功！下在正中间 B9 后，左上角立刻分出 A9 和 C9 两只独立真眼！白棋永远无法同时堵住两扇逃生门，这块黑棋彻底活了！',
        wrongText: '如果下在两头，剩下的只是一个 2 格的“大单眼”，白棋填进去就能把你整块吃光！想想隔断墙该砌在正中间哪一点？'
      },
      {
        id: 'go-p4',
        title: '第 4 关：敌之要点即我之要点！一招“破眼杀棋”',
        stars: '⭐⭐⭐⭐',
        turnLabel: '轮到黑棋落子，点破白棋两眼！',
        prompt: '刚刚第 3 关你学会了做活“直三”！现在角色互换：右下角的白棋正准备下在正中间做出两只真眼逃生！快抢先一步<strong>点杀要害</strong>，让白棋永远做不出两只眼！',
        size: 9,
        playerColor: 1,
        stones: [
          { r: 7, c: 8, color: 'W' }, { r: 7, c: 7, color: 'W' }, { r: 7, c: 6, color: 'W' }, { r: 7, c: 5, color: 'W' }, { r: 8, c: 5, color: 'W' },
          { r: 6, c: 8, color: 'B' }, { r: 6, c: 7, color: 'B' }, { r: 6, c: 6, color: 'B' }, { r: 6, c: 5, color: 'B' }, { r: 7, c: 4, color: 'B' }, { r: 8, c: 4, color: 'B' }
        ],
        solutions: [[8, 7]],
        hint: '围棋名言：“敌之要点，即我之要点！”白棋最想下在底线哪一点来把空房一分为二？你就抢先占掉那一点！',
        hintMark: { r: 8, c: 7, kind: 'hint', color: '#ef4444', pulse: true },
        successText: '🏆 围棋大师级思维！抢先点进 H1 正中央，白棋立刻再也分不出两只眼，哪怕回头把你这颗黑子吃掉也只剩 1 只单眼，整块白棋难逃覆灭！',
        wrongText: '要是你不抢占最中间那一点，白棋下一步下在 H1 立刻就活成两只真眼啦！记住：对手最想走的地方，就是你要抢的地方！'
      }
    ]
  };
})();
