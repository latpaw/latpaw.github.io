/* ==========================================================================
   五子棋 (Gomoku / Renju) 完整入门课程数据
   ========================================================================== */

(() => {
  'use strict';
  window.CHESS_DATA = window.CHESS_DATA || {};

  window.CHESS_DATA.gomoku = {
    id: 'gomoku',
    name: '五子棋',
    enName: 'GOMOKU · 连珠攻防',
    kicker: 'GAME 01 · 5分钟上手的“连连看抢五连”',
    headline: '五子棋不是傻傻拼谁连得快，而是“一手同时威胁两个方向”的立体陷阱战！',
    metaphorLead: '把五子棋想象成<strong>在木头格子纸上画“五颗糖葫芦”的比赛</strong>：谁先把 5 颗同色珠子串成一条直线（横、竖、斜都行）就立刻获胜。但高手从不只串一根糖葫芦，而是像织蜘蛛网一样，<strong>同时架起两根糖葫芦</strong>，让对手顾头不顾尾！',
    quickFacts: [
      { label: '正规棋盘与落子位置', value: '15×15 线，下在【交叉点】' },
      { label: '谁先走？', value: '黑棋先走（通常第一手天元）' },
      { label: '怎么算赢？', value: '横/竖/斜先连成 5 颗同色子' },
      { label: '孩子启蒙建议', value: '4 岁+即可玩，10 分钟一局' }
    ],

    // 01 基础知识
    basics: [
      {
        icon: '📍',
        title: '棋子落在“十字路口”，不是格子里！',
        body: '正规五子棋用 <strong>15×15</strong> 的棋盘（和围棋一样下在<strong>线条交叉点</strong>上）。正中间那个小黑点叫<strong>天元</strong>，就像城市正中心的广场，四通八达，第一步黑棋通常下在这里。',
        metaphor: '<b>💡 打个比方：</b>棋盘线像纵横交错的大马路，棋子就像站在<strong>十字路口</strong>指挥交通的小警察，而不是躲在房子（方格）里面。'
      },
      {
        icon: '📏',
        title: '四个方向都能连成 5 颗',
        body: '黑棋和白棋轮流各下一颗，落子后<strong>不会移动，也不会被吃掉</strong>。只要你的同色棋子在<strong>横着、竖着、左斜、右斜</strong>任意一个方向连成 5 颗，马上喊“五连！”直接获胜。',
        metaphor: '<b>💡 打个比方：</b>就像用一根看不见的竹签串起 5 颗糖葫芦——横着串、竖着串、斜着串都算数！'
      },
      {
        icon: '⚔️',
        title: '读懂 4 个核心棋形：活二、活三、冲四、活四',
        body: '<strong>活三</strong>：3 颗连一起，两头都是空的，不堵下一步就会变成必胜的“活四”。<br><strong>冲四</strong>：已经有 4 颗威胁，但只有 1 个口能连五，对手<strong>必须立刻去堵</strong>。<br><strong>活四</strong>：4 颗连一起，两头全空，对手一次只能堵一边，<strong>100% 必胜！</strong>',
        metaphor: '<b>💡 打个比方：</b>“冲四”像朝对手射了一支箭（他必须举盾挡）；“活四”像左右同时射来两支箭，盾牌只有一面，躲无可躲！'
      },
      {
        icon: '⚖️',
        title: '自由规则 vs 专业禁手规则',
        body: '平时和孩子/朋友玩，用<strong>自由规则</strong>（谁先连 5 颗或超过 5 颗都算赢，最开心！）。但数学家证明：如果不加限制，先走的黑棋按固定走法几乎必赢！所以正式比赛会给黑棋加上<strong>“禁手”限制</strong>（不能走三三、四四、长连），白棋则完全没有禁手。',
        metaphor: '<b>💡 打个比方：</b>黑棋因为先出发太占便宜，专业比赛就像让跑得快的大哥哥背个小书包（禁手），比赛才更公平刺激！'
      }
    ],
    rhyme: {
      title: '五子棋新手必背顺口溜',
      text: '下在交叉点，黑先占天元；有四赶紧连，敌四马上拦；见三莫发呆，双杀赢棋快！'
    },

    // 02 正常人常漏掉的规则
    blindspots: [
      {
        title: '棋子下在交叉点，不是下在方格里',
        tag: '🧒 孩子最常错',
        tagStyle: 'kid',
        myth: '把黑白棋子一颗颗摆进小方格子里（像井字棋一样）。',
        truth: '五子棋和围棋一样，必须落在线条相交的<strong>交叉点</strong>上！这样才能利用“天元”和星位判断对称与斜线。',
        why: '如果下在格子里，正规 15×15 棋盘就会变成 14×14，而且和真正的五子棋/围棋棋盘星位完全对不上。'
      },
      {
        title: '“跳活三”和“跳冲四”也是致命威胁！',
        tag: '🔥 90%新手漏看',
        tagStyle: '',
        myth: '以为只有紧挨着的 ●●● 才算活三，中间隔一个空的 ●●_● 没危险。',
        truth: '中间空一格的 <strong>●●_●（跳活三）</strong> 和 <strong>●●_●●（跳冲四）</strong> 同样要命！比如 ●●_● 如果你不堵中间那个空，对手填进去立刻变成无解的活四！',
        why: '很多新手输棋不是没看到连成排的棋，而是漏看了中间夹着一个空位的“断头糖葫芦”。'
      },
      {
        title: '长连（连成 6 颗以上）到底算赢还是算输？',
        tag: '⚡ 最常吵架点',
        tagStyle: 'warn',
        myth: '连成 6 颗、7 颗肯定比 5 颗更厉害，一定赢！',
        truth: '<strong>开局前先约好规则！</strong>① 休闲/亲子<strong>自由规则</strong>：长连算赢；② 正式<strong>禁手规则（连珠）</strong>：白棋长连算赢，但<strong>黑棋走成长连算犯规（长连禁手）直接判负！</strong>',
        why: '先手黑棋如果故意留个缺口，一子填成 6 颗在正规比赛是算自爆的，提前说好规则就不会吵架。'
      },
      {
        title: '禁手只限制黑棋，白棋永远没有禁手！',
        tag: '🔥 规则盲区',
        tagStyle: '',
        myth: '听说五子棋不能走“双活三”，那白棋也不能走双活三吧？',
        truth: '错！<strong>三三禁手、四四禁手、长连禁手统统只针对先手的黑棋</strong>。后手的白棋可以放心地走出双活三、双四甚至长连来反杀！',
        why: '禁手是为了平衡黑棋先走一步的巨大优势；如果双方都禁手，那黑棋还是占先手便宜。'
      },
      {
        title: '斜线比横竖线更难防，最容易被偷袭！',
        tag: '🧒 实战盲点',
        tagStyle: 'kid',
        myth: '只盯着横排和竖排有没有 3 颗、4 颗。',
        truth: '人类眼睛天生擅长看横线和竖线，却最容易忽略 <strong>45° 斜线</strong>！其实高手 70% 的致胜棋形都是靠斜线组合出来的。',
        why: '落子前专门斜着扫一眼棋盘，能立刻躲掉一半以上的“莫名其妙就输了”。'
      },
      {
        title: '“眠三”（一头被堵的 3 颗）不用急着堵！',
        tag: '⚡ 效率关键',
        tagStyle: 'warn',
        myth: '只要看到对手有 3 颗连在一起，不管三七二十一先堵再说。',
        truth: '如果对手的 3 颗有一头已经被你（或棋盘边）堵住了（叫<strong>眠三</strong>），它下一步最多变成“冲四”，你到时候再挡也来得及！盲目去堵眠三会白白丢掉进攻主动权。',
        why: '把宝贵的一步棋省下来自己进攻，才是从“随便玩”进阶到“会下棋”的分水岭。'
      }
    ],

    // 03 互动棋盘实验室配置
    lab: {
      title: '五子棋形识别 & 自由体验棋盘',
      hint: '点击预设棋形看懂活三/冲四/双杀，或切到“自由落子”亲手试下，系统会实时播报棋形威胁！',
      presets: [
        {
          id: 'open3',
          label: '🔥 活三 vs 跳活三',
          title: '活三 & 跳活三（必须立刻防守！）',
          desc: '看棋盘上方是紧挨着的<strong>连活三</strong>（3颗连着、两头空）；下方是中间隔了一格的<strong>跳活三</strong>。只要对方不管，下一手填成活四就无解了！试着在空位点击下白棋挡一挡。',
          bullets: [
            '连活三：两头空位都可以堵，但堵完往往对方还能斜着继续攻。',
            '跳活三：<strong>一定要优先堵中间那个空洞！</strong>只堵外边的话，对方填中间一样变冲四。'
          ],
          size: 11,
          nextColor: 2,
          stones: [
            { r: 3, c: 4, color: 'B' }, { r: 3, c: 5, color: 'B' }, { r: 3, c: 6, color: 'B' },
            { r: 7, c: 3, color: 'B' }, { r: 7, c: 4, color: 'B' }, { r: 7, c: 6, color: 'B' }
          ],
          marks: [
            { r: 3, c: 3, kind: 'ring', color: '#f59e0b', label: '活' },
            { r: 3, c: 7, kind: 'ring', color: '#f59e0b', label: '活' },
            { r: 7, c: 5, kind: 'ring', color: '#ef4444', label: '急', pulse: true }
          ]
        },
        {
          id: 'open4',
          label: '💥 活四（必胜神形）',
          title: '活四 = 左右夹击，对手必输！',
          desc: '黑棋中间已经有 4 颗连成一条线，且左右两边（D6 和 I6）都是空的！白棋一次只能堵一个口，黑棋立刻从另一边连成五颗获胜。',
          bullets: [
            '所以五子棋的终极目的之一，就是设法走出<strong>活四</strong>！',
            '试试把白棋下在 D6 或 I6，看看黑棋是不是立刻就能在另一头连五。'
          ],
          size: 11,
          nextColor: 2,
          stones: [
            { r: 5, c: 4, color: 'B' }, { r: 5, c: 5, color: 'B' }, { r: 5, c: 6, color: 'B' }, { r: 5, c: 7, color: 'B' },
            { r: 4, c: 4, color: 'W' }, { r: 6, c: 6, color: 'W' }, { r: 4, c: 7, color: 'W' }
          ],
          marks: [
            { r: 5, c: 3, kind: 'ring', color: '#10b981', label: '赢', pulse: true },
            { r: 5, c: 8, kind: 'ring', color: '#10b981', label: '赢', pulse: true }
          ]
        },
        {
          id: 'four3',
          label: '👑 冲四活三（无敌双杀）',
          title: '冲四活三：连专业禁手都允许的教科书绝杀！',
          desc: '看绿色圆圈位置 <strong>F6</strong>：黑棋只要下在 F6，横排立刻形成<strong>冲四</strong>（逼白棋必须去堵 G6），同时斜排形成<strong>活三</strong>！等白棋去救横排，黑棋斜排直接变活四锁定胜局！',
          bullets: [
            '点击绿色高亮的 F6 亲眼看系统播报“冲四 + 活三”双杀！',
            '因为冲四活三不是三三也不是四四，<strong>在专业禁手规则下黑棋也能合法使用！</strong>'
          ],
          size: 11,
          nextColor: 1,
          stones: [
            { r: 5, c: 1, color: 'W' }, { r: 5, c: 2, color: 'B' }, { r: 5, c: 3, color: 'B' }, { r: 5, c: 4, color: 'B' },
            { r: 3, c: 7, color: 'B' }, { r: 4, c: 6, color: 'B' },
            { r: 4, c: 4, color: 'W' }, { r: 6, c: 5, color: 'W' }, { r: 3, c: 5, color: 'W' }
          ],
          marks: [
            { r: 5, c: 5, kind: 'hint', color: '#10b981', label: '杀', pulse: true }
          ]
        },
        {
          id: 'forbidden',
          label: '⛔ 禁手演示（三三）',
          title: '什么是黑棋的“三三禁手”？',
          desc: '红色叉号 F6 点进去后，黑棋会同时形成横、竖两条活三（双活三）。在<strong>休闲自由规则</strong>下这是超强必胜招；但在<strong>专业比赛规则</strong>里，这叫做黑棋的“三三禁手”，黑棋不能下这里！',
          bullets: [
            '如果是<strong>白棋</strong>走出同样的双活三，完全合法！',
            '给孩子启蒙时先玩自由规则，等熟练后再引入禁手挑战。'
          ],
          size: 11,
          nextColor: 1,
          stones: [
            { r: 5, c: 3, color: 'B' }, { r: 5, c: 4, color: 'B' },
            { r: 3, c: 5, color: 'B' }, { r: 4, c: 5, color: 'B' },
            { r: 4, c: 4, color: 'W' }, { r: 6, c: 6, color: 'W' }, { r: 4, c: 6, color: 'W' }
          ],
          marks: [
            { r: 5, c: 5, kind: 'forbidden' }
          ]
        },
        {
          id: 'sandbox',
          label: '🪵 空白自由对弈盘',
          title: '11×11 自由体验棋盘（自动识别活三/冲四/五连）',
          desc: '直接点棋盘交替落黑白子，可以和身边的孩子或朋友现场来一盘！每落一子，下方状态栏会自动检测是否出现了活三、冲四、活四或五连获胜。',
          bullets: [
            '试试第一手黑棋下在正中间的<strong>天元</strong>（黑点），白棋紧贴着下在旁边斜角！',
            '点击下方“悔一步”或“清空重来”随时重新练习。'
          ],
          size: 11,
          nextColor: 1,
          stones: [],
          marks: []
        }
      ]
    },

    // 04 三阶段系统玩法 + 互动演示棋谱
    phases: [
      {
        step: 'PHASE 01 · 开局（前 6~8 手）',
        title: '抢占中心，斜行抱团',
        goal: '🎯 目标：把棋子连成一片“根据地”，绝不东一颗西一颗乱撒芝麻。',
        points: [
          '黑棋第一步直接占<strong>天元</strong>（中心点），四面都能展开进攻。',
          '前几步多用<strong>斜着紧贴</strong>（斜活二），因为斜线能同时向横、竖、斜四个方向生出枝丫！',
          '白棋后手千万别跑太远，要<strong>紧贴黑棋</strong>下，一边破坏黑棋连片，一边借力搭自己的阵型。'
        ]
      },
      {
        step: 'PHASE 02 · 中盘（攻守转换）',
        title: '攻守结合，攒“活二”造交叉点',
        goal: '🎯 目标：每走一步尽量既挡住对手，又连上自己（一石二鸟）。',
        points: [
          '最强的防守叫<strong>“反先防守”</strong>：挡住对手活三的同时，顺手让自己连成活二或活三！',
          '多造几个<strong>活二</strong>（两颗连一起、两头空），把它们布置在同一个交叉点周围，随时一子变双杀。',
          '对手没走成活三或冲四时，别傻傻跟在屁股后面瞎堵，要果断抢先进攻！'
        ]
      },
      {
        step: 'PHASE 03 · 终局（连续冲四绝杀）',
        title: '一鼓作气，连冲带活锁定胜局',
        goal: '🎯 目标：算清“冲四 → 逼你挡 → 再冲四活三”的连续技！',
        points: [
          '像打组合拳一样：先用<strong>冲四</strong>强迫对手按你的剧本去挡，把你的棋子“免费”铺到关键位置。',
          '最后一拳打出<strong>冲四活三</strong>或<strong>活四</strong>，对手无论怎么挡都必败！',
          '注意留神对手也在偷偷攒反杀：你一停手，对手可能先连成冲四赢走。'
        ]
      }
    ],
    playbooks: [
      {
        id: 'gomoku-open',
        label: '🌟 经典开局：浦月/花月式斜攻',
        title: '开局怎么下不散乱？看“紧贴中心 + 抢斜线”示范',
        summary: '告别东一颗西一颗！看看高手前 7 步如何紧紧围绕中心，一步步把棋子织成一张进攻网。',
        size: 11,
        baseStones: [],
        steps: [
          {
            label: '开局空盘',
            note: '11×11 教学棋盘，正中央的黑点就是“天元”。点击【下一步】看黑棋如何开局！',
            stones: []
          },
          {
            label: '第1手：黑占天元',
            note: '黑棋第一步抢占正中心 <strong>F6（天元）</strong>。就像占领山顶，上下左右斜角 8 个方向都能发力！',
            stones: [{ r: 5, c: 5, color: 'B' }],
            lastMove: [5, 5]
          },
          {
            label: '第2手：白紧贴斜角',
            note: '白棋贴身下在斜角 <strong>G7</strong>（经典“花月/浦月”斜指开局思路），既靠拢中心，又不让黑棋舒服往右下铺开。',
            stones: [{ r: 5, c: 5, color: 'B' }, { r: 4, c: 6, color: 'W' }],
            lastMove: [4, 6]
          },
          {
            label: '第3手：黑走斜活二',
            note: '黑棋下 <strong>G5</strong>，和天元形成漂亮的“斜活二”，同时瞄准了右方和下方两片开阔地！',
            stones: [{ r: 5, c: 5, color: 'B' }, { r: 4, c: 6, color: 'W' }, { r: 6, c: 6, color: 'B' }],
            lastMove: [6, 6]
          },
          {
            label: '第4手：白棋贴防兼连接',
            note: '白棋下 <strong>E7</strong>，既挡住黑棋往左上延展斜线，又和自己的 G7 隔一格呼应（暗藏跳二）！',
            stones: [{ r: 5, c: 5, color: 'B' }, { r: 4, c: 6, color: 'W' }, { r: 6, c: 6, color: 'B' }, { r: 4, c: 4, color: 'W' }],
            lastMove: [4, 4]
          },
          {
            label: '第5手：黑落 F5 织三角网',
            note: '黑棋下 <strong>F5</strong>！妙在哪里？它同时和 F6 组成<strong>竖活二</strong>，又和 G5 组成<strong>横活二</strong>！一个小小的“直角三角形”，暗藏两条进攻线！',
            stones: [
              { r: 5, c: 5, color: 'B' }, { r: 4, c: 6, color: 'W' }, { r: 6, c: 6, color: 'B' },
              { r: 4, c: 4, color: 'W' }, { r: 6, c: 5, color: 'B' }
            ],
            lastMove: [6, 5],
            arrows: [{ from: [6, 5], to: [6, 8], color: '#f59e0b' }, { from: [6, 5], to: [3, 5], color: '#f59e0b' }]
          },
          {
            label: '第6手：白抢 F7 兼顾攻守',
            note: '白棋立刻下在 <strong>F7</strong>！一举两得：既堵住了黑棋竖向扩张，自己又在上方连成横排 <strong>活三</strong>（E7-F7-G7），反过来逼黑棋防守！这就是高手最爱的“以攻代守”！',
            stones: [
              { r: 5, c: 5, color: 'B' }, { r: 4, c: 6, color: 'W' }, { r: 6, c: 6, color: 'B' },
              { r: 4, c: 4, color: 'W' }, { r: 6, c: 5, color: 'B' }, { r: 4, c: 5, color: 'W' }
            ],
            lastMove: [4, 5],
            marks: [{ r: 4, c: 3, kind: 'ring', color: '#ef4444', label: '防' }, { r: 4, c: 7, kind: 'ring', color: '#ef4444', label: '防' }]
          }
        ]
      },
      {
        id: 'gomoku-combo',
        label: '⚡ 组合拳：先冲四、再冲四活三',
        title: '怎么把局面一招打穿？看“连续冲四 + 4-3 绝杀”',
        summary: '新手常常有好棋却下散了。看看黑棋如何利用一次“免费冲四”铺路，紧接着打出无法防守的冲四活三！',
        size: 11,
        baseStones: [],
        steps: [
          {
            label: '实战中盘局面',
            note: '现在轮到黑棋走。黑棋在左上方和斜线都有子力，白棋虽然零散，但如果不趁机连攻，白棋马上会来捣乱！',
            stones: [
              { r: 5, c: 2, color: 'B' }, { r: 5, c: 3, color: 'B' }, { r: 5, c: 4, color: 'B' },
              { r: 3, c: 7, color: 'B' }, { r: 4, c: 6, color: 'B' },
              { r: 5, c: 1, color: 'W' }, { r: 4, c: 4, color: 'W' }, { r: 6, c: 5, color: 'W' }, { r: 3, c: 5, color: 'W' }, { r: 7, c: 7, color: 'W' }
            ]
          },
          {
            label: '第1步：黑落 F6，冲四活三！',
            note: '黑棋精准落在交汇点 <strong>F6</strong>！横排瞬间形成<strong>冲四</strong>（C6-D6-E6-F6），同时斜排形成<strong>活三</strong>（F6-G7-H8）！',
            stones: [
              { r: 5, c: 2, color: 'B' }, { r: 5, c: 3, color: 'B' }, { r: 5, c: 4, color: 'B' },
              { r: 3, c: 7, color: 'B' }, { r: 4, c: 6, color: 'B' },
              { r: 5, c: 1, color: 'W' }, { r: 4, c: 4, color: 'W' }, { r: 6, c: 5, color: 'W' }, { r: 3, c: 5, color: 'W' }, { r: 7, c: 7, color: 'W' },
              { r: 5, c: 5, color: 'B' }
            ],
            lastMove: [5, 5],
            marks: [{ r: 5, c: 6, kind: 'ring', color: '#ef4444', label: '必堵' }],
            arrows: [{ from: [5, 2], to: [5, 6], color: '#ef4444' }, { from: [3, 7], to: [6, 4], color: '#10b981' }]
          },
          {
            label: '第2步：白被迫挡 G6',
            note: '因为黑棋横排已经 4 颗，白棋<strong>别无选择</strong>，只能先去堵 G6，根本来不及管斜线！',
            stones: [
              { r: 5, c: 2, color: 'B' }, { r: 5, c: 3, color: 'B' }, { r: 5, c: 4, color: 'B' },
              { r: 3, c: 7, color: 'B' }, { r: 4, c: 6, color: 'B' },
              { r: 5, c: 1, color: 'W' }, { r: 4, c: 4, color: 'W' }, { r: 6, c: 5, color: 'W' }, { r: 3, c: 5, color: 'W' }, { r: 7, c: 7, color: 'W' },
              { r: 5, c: 5, color: 'B' }, { r: 5, c: 6, color: 'W' }
            ],
            lastMove: [5, 6]
          },
          {
            label: '第3步：黑落 E5，变出无解活四！',
            note: '黑棋笑纳大礼，落在 <strong>E5</strong>，斜排连成两头全空的<strong>活四</strong>！白棋无论堵左下 D4 还是右上 I9，黑棋下一步必连五颗获胜！',
            stones: [
              { r: 5, c: 2, color: 'B' }, { r: 5, c: 3, color: 'B' }, { r: 5, c: 4, color: 'B' },
              { r: 3, c: 7, color: 'B' }, { r: 4, c: 6, color: 'B' },
              { r: 5, c: 1, color: 'W' }, { r: 4, c: 4, color: 'W' }, { r: 6, c: 5, color: 'W' }, { r: 3, c: 5, color: 'W' }, { r: 7, c: 7, color: 'W' },
              { r: 5, c: 5, color: 'B' }, { r: 5, c: 6, color: 'W' }, { r: 6, c: 4, color: 'B' }
            ],
            lastMove: [6, 4],
            marks: [{ r: 2, c: 8, kind: 'ring', color: '#10b981', label: '赢', pulse: true }, { r: 7, c: 3, kind: 'ring', color: '#10b981', label: '赢', pulse: true }]
          }
        ]
      },
      {
        id: 'gomoku-counter',
        label: '🛡️ 常用方法：反先防守（以攻代守）',
        title: '高手防守从不“傻挡”！看一招怎么既堵住对手、又反客为主',
        summary: '对手走出活三时，很多新手随便挑一边一堵了事，结果一直挨打。看看白棋如何挑“能连上自己子”的那一头去挡，瞬间抢回进攻主动权！',
        size: 11,
        baseStones: [],
        steps: [
          {
            label: '黑棋走出横排活三',
            note: '黑棋刚刚在横排连成活三（E6-F6-G6），两头 D6 和 H6 都是空的！现在轮到白棋防守：<strong>堵左边 D6 还是堵右边 H6？</strong>',
            stones: [
              { r: 5, c: 4, color: 'B' }, { r: 5, c: 5, color: 'B' }, { r: 5, c: 6, color: 'B' },
              { r: 3, c: 7, color: 'W' }, { r: 4, c: 7, color: 'W' }, { r: 6, c: 5, color: 'W' }
            ],
            marks: [{ r: 5, c: 3, kind: 'ring', color: '#94a3b8', label: '左' }, { r: 5, c: 7, kind: 'ring', color: '#10b981', label: '右!', pulse: true }]
          },
          {
            label: '妙招：白挡右边 H6（一石二鸟！）',
            note: '白棋精准挡在 <strong>H6</strong>！神奇的事情发生了：不仅一口堵死了黑棋横排活三，同时还和自己上面的 H8、H7 瞬间连成了<strong>竖排活三</strong>！',
            stones: [
              { r: 5, c: 4, color: 'B' }, { r: 5, c: 5, color: 'B' }, { r: 5, c: 6, color: 'B' },
              { r: 3, c: 7, color: 'W' }, { r: 4, c: 7, color: 'W' }, { r: 6, c: 5, color: 'W' },
              { r: 5, c: 7, color: 'W' }
            ],
            lastMove: [5, 7],
            arrows: [{ from: [3, 7], to: [6, 7], color: '#10b981' }]
          },
          {
            label: '攻守逆转！黑棋被迫回头防守',
            note: '原本黑棋还在得意进攻，现在反过来必须赶紧去挡白棋 H9 或 H5！这就是五子棋最核心的实用技巧——<strong>反先防守（防中带攻）</strong>！',
            stones: [
              { r: 5, c: 4, color: 'B' }, { r: 5, c: 5, color: 'B' }, { r: 5, c: 6, color: 'B' },
              { r: 3, c: 7, color: 'W' }, { r: 4, c: 7, color: 'W' }, { r: 6, c: 5, color: 'W' },
              { r: 5, c: 7, color: 'W' }, { r: 6, c: 7, color: 'B' }
            ],
            lastMove: [6, 7]
          }
        ]
      },
      {
        id: 'gomoku-bagua',
        label: '🎯 经典阵型：八卦阵（马步控盘）',
        title: '为什么老手爱走“象棋马步（日字）”？揭秘五子棋八卦阵！',
        summary: '如果所有棋子都紧挨着堆在一起，很容易被对手两颗子一堵就死。学会用“马步（日字）”排兵布阵，既能把对手的路线切得支离破碎，又留出无数连接口！',
        size: 11,
        baseStones: [],
        steps: [
          {
            label: '中心马步起手',
            note: '黑棋占天元 F6 后，在周围按<strong>“日字（马步）”</strong>间隔落子（如 D7、G8），像洒下了一张大渔网！',
            stones: [
              { r: 5, c: 5, color: 'B' }, { r: 4, c: 3, color: 'B' }, { r: 3, c: 6, color: 'B' },
              { r: 4, c: 5, color: 'W' }, { r: 5, c: 4, color: 'W' }
            ],
            arrows: [{ from: [5, 5], to: [4, 3], color: '#f59e0b' }, { from: [5, 5], to: [3, 6], color: '#f59e0b' }]
          },
          {
            label: '织成八卦马步网！',
            note: '再补上右侧 <strong>H5</strong> 和下方 <strong>E4</strong>，你会发现：白棋无论想横连、竖连还是斜连，最多排到 3 颗就一头撞在黑棋的马步桩子上！',
            stones: [
              { r: 5, c: 5, color: 'B' }, { r: 4, c: 3, color: 'B' }, { r: 3, c: 6, color: 'B' },
              { r: 6, c: 7, color: 'B' }, { r: 7, c: 4, color: 'B' },
              { r: 4, c: 5, color: 'W' }, { r: 5, c: 4, color: 'W' }, { r: 6, c: 5, color: 'W' }, { r: 5, c: 6, color: 'W' }
            ],
            marks: [{ r: 4, c: 6, kind: 'ring', color: '#10b981', label: '联' }, { r: 6, c: 4, kind: 'ring', color: '#10b981', label: '联' }]
          },
          {
            label: '一子串联爆发！',
            note: '而黑棋只要在中间缝隙（比如 G7）一落子，就能瞬间把周围原本散开的“马步桩子”全串成斜线与横线的多层攻势！这就是著名的<strong>八卦马步阵</strong>！',
            stones: [
              { r: 5, c: 5, color: 'B' }, { r: 4, c: 3, color: 'B' }, { r: 3, c: 6, color: 'B' },
              { r: 6, c: 7, color: 'B' }, { r: 7, c: 4, color: 'B' }, { r: 4, c: 6, color: 'B' },
              { r: 4, c: 5, color: 'W' }, { r: 5, c: 4, color: 'W' }, { r: 6, c: 5, color: 'W' }, { r: 5, c: 6, color: 'W' }
            ],
            lastMove: [4, 6],
            arrows: [{ from: [3, 6], to: [6, 6], color: '#10b981' }, { from: [4, 6], to: [7, 3], color: '#f59e0b' }]
          }
        ]
      }
    ],

    // 04.5 常用专有词与行话图鉴
    glossary: [
      {
        term: '天元 / 星位',
        sub: 'Tianyuan · 基础坐标',
        cat: '基础棋形',
        plain: '正中间的黑点叫“天元”，四周的四个小黑点叫“星位”。',
        metaphor: '就像城市正中心的钟楼广场，第一手占天元四通八达。',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 2, color: 'B', key: true }], marks: [{ r: 2, c: 2, color: '#f59e0b' }] }
      },
      {
        term: '活二 / 斜活二',
        sub: 'Open Two · 进攻种子',
        cat: '基础棋形',
        plain: '2 颗同色棋子连在一起，且两头开阔能继续生长成活三。斜着连的叫“斜活二”，最灵活！',
        metaphor: '进攻的小嫩芽，场上同时攒 2~3 个活二，随时就能交叉开花。',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 2, color: 'B' }, { r: 3, c: 3, color: 'B', key: true }], marks: [{ r: 1, c: 1, color: '#10b981' }, { r: 4, c: 4, color: '#10b981' }] }
      },
      {
        term: '活三 & 跳活三',
        sub: 'Open Three · 必须防守',
        cat: '进攻杀招',
        plain: '连成 3 颗且两头空（●●●），或中间隔 1 格（●●_●）。如果不堵，下一步就变成必胜的活四！',
        metaphor: '已经拉满弓弦的箭，看到对手出活三必须马上举盾挡！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 0, color: 'B' }, { r: 2, c: 1, color: 'B' }, { r: 2, c: 3, color: 'B', key: true }], marks: [{ r: 2, c: 2, color: '#ef4444' }] }
      },
      {
        term: '眠三（死三）',
        sub: 'Sleepy Three · 暂不用急堵',
        cat: '基础棋形',
        plain: '虽然有 3 颗连一起，但其中一头已经被对手（或棋盘边）堵死了。',
        metaphor: '打瞌睡的狮子——它下一步顶多变冲四，别浪费宝贵的一步急着去堵它！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 0, color: 'W' }, { r: 2, c: 1, color: 'B' }, { r: 2, c: 2, color: 'B' }, { r: 2, c: 3, color: 'B' }], marks: [{ r: 2, c: 4, color: '#94a3b8' }] }
      },
      {
        term: '冲四 / 跳冲四',
        sub: 'Rush Four · 强制先手',
        cat: '进攻杀招',
        plain: '再补 1 颗就能连五，但只有 1 个落点能连五。对手这一步必须无条件去堵！',
        metaphor: '像喊“将！”一样，逼对手按你的剧本走，用来免费铺路接组合拳！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 0, color: 'B' }, { r: 2, c: 1, color: 'B' }, { r: 2, c: 3, color: 'B' }, { r: 2, c: 4, color: 'B' }], marks: [{ r: 2, c: 2, color: '#ef4444' }] }
      },
      {
        term: '活四',
        sub: 'Open Four · 100% 必胜',
        cat: '进攻杀招',
        plain: '4 颗连成一条线且两头全是空的，对手一次只能堵一头，下一手必然连五获胜！',
        metaphor: '左右两支箭同时射出，盾牌只有一面，绝杀锁胜！',
        diagram: { type: 'grid', n: 6, stones: [{ r: 3, c: 1, color: 'B' }, { r: 3, c: 2, color: 'B' }, { r: 3, c: 3, color: 'B' }, { r: 3, c: 4, color: 'B', key: true }], marks: [{ r: 3, c: 0, color: '#10b981' }, { r: 3, c: 5, color: '#10b981' }] }
      },
      {
        term: '冲四活三（4-3）',
        sub: 'Four-Three · 教科书绝杀',
        cat: '进攻杀招',
        plain: '一子落下同时走出一个冲四和一个活三。对手被迫挡冲四，活三立刻变活四赢棋！',
        metaphor: '连专业禁手比赛里黑棋也能合法使用的终极必杀技！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 0, color: 'W' }, { r: 2, c: 1, color: 'B' }, { r: 2, c: 2, color: 'B' }, { r: 2, c: 3, color: 'B', key: true }, { r: 1, c: 3, color: 'B' }, { r: 3, c: 3, color: 'B' }], marks: [{ r: 2, c: 4, color: '#ef4444' }, { r: 0, c: 3, color: '#10b981' }] }
      },
      {
        term: '三三禁手 / 长连',
        sub: 'Forbidden Move · 仅限黑棋',
        cat: '专业规则',
        plain: '正式连珠规则里，黑棋不能一子同时走出两条活三（三三）、两条四（四四）或 6 颗以上（长连）。',
        metaphor: '黑棋先走太占便宜，专业赛给大哥哥背上的“平衡小书包”；白棋永远无禁手！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 1, color: 'B' }, { r: 2, c: 3, color: 'B' }, { r: 1, c: 2, color: 'B' }, { r: 3, c: 2, color: 'B' }], marks: [{ r: 2, c: 2, kind: 'x' }] }
      },
      {
        term: '八卦阵（马步）',
        sub: 'Horse-Step Net · 控盘神阵',
        cat: '防守布局',
        plain: '棋子之间保持象棋“马走日”的间隔排列，既防住对手四面连线，自己又能随时穿针引线。',
        metaphor: '像在草地上错落插满梅花桩，对手怎么跑都绕不开你！',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 2, color: 'B' }, { r: 1, c: 0, color: 'B' }, { r: 0, c: 3, color: 'B' }, { r: 3, c: 4, color: 'B' }, { r: 4, c: 1, color: 'B' }] }
      },
      {
        term: '先手 / 反先防守',
        sub: 'Initiative · 攻防转换',
        cat: '防守布局',
        plain: '“先手”是逼对手必须回应的主动步；“反先”是在挡住对手进攻的同时自己连成活三反客为主！',
        metaphor: '高手接住别人一拳的同时顺势还了一拳，绝不站在原地干挨打。',
        diagram: { type: 'grid', n: 5, stones: [{ r: 2, c: 0, color: 'B' }, { r: 2, c: 1, color: 'B' }, { r: 2, c: 2, color: 'B' }, { r: 1, c: 3, color: 'W' }, { r: 3, c: 3, color: 'W' }, { r: 2, c: 3, color: 'W', key: true }] }
      }
    ],

    // 05 实用技巧与戒乱下
    threeQuestions: [
      { q: '我能立刻连五，或对手有四要赢了吗？', detail: '最高优先级！先看自己有没有一步直接赢，再看对手有没有冲四（包括跳冲四）！' },
      { q: '对手有没有活三，或我能直接打出冲四活三吗？', detail: '第二优先级！如果自己没有连续冲四必杀，就必须赶紧管住对手的活三（尤其是斜线和跳活三）！' },
      { q: '有没有一颗“既挡他、又连我”的交叉好点？', detail: '第三优先级！尽量找自己棋子和对手棋子延长线的交点落子，一步顶两步！' }
    ],
    habits: [
      {
        title: '坏习惯 1：只顾埋头排自己的一条长龙',
        bad: '❌ 随手乱下：盯着自己那 2 颗子一直往一边排，结果被对手轻松一堵，自己完全没看对手背后已经连成 4 颗！',
        good: '✅ 系统思路：五子棋就像“你一拳我一拳”，每次落子前先扫描对手刚落那颗子的 4 个方向，再布局自己两条交叉线。'
      },
      {
        title: '坏习惯 2：把棋下在紧贴棋盘最边缘',
        bad: '❌ 随手乱下：觉得中间人多，躲到边角去偷偷排 5 颗。',
        good: '✅ 系统思路：棋盘边角就像死胡同，根本伸展不开！高手都在中间空旷处互相纠缠，谁占中心谁的选择多一倍。'
      },
      {
        title: '坏习惯 3：一看见对手有“眠三”就急着堵',
        bad: '❌ 随手乱下：对手 3 颗已经被堵死一头了，还是忍不住再去把另一头也堵死，结果永远被动挨打。',
        good: '✅ 系统思路：眠三还构不成必杀威胁！趁对手还没形成活三，大胆在别处展开自己的进攻，逼对手来防你！'
      },
      {
        title: '坏习惯 4：手里捏着“单冲四”乱放掉',
        bad: '❌ 随手乱下：一凑够 3 颗就立刻往前冲 4，被对手轻松一挡变成死棋，白白把弹药打光了。',
        good: '✅ 系统思路：把冲四当成“秘密武器”先藏着！等旁边再搭好一条活二，把冲四和活三组合起来一起发威，直接一击必杀！'
      }
    ],

    // 06 互动棋盘闯关（4关）
    puzzles: [
      {
        id: 'gomoku-p1',
        title: '第 1 关：眼疾手快！先防还是先赢？',
        stars: '⭐',
        turnLabel: '轮到黑棋落子',
        prompt: '白棋上方已经摆出了吓人的活三！很多新手会条件反射去堵白棋……先慢着，仔细扫一眼黑棋自己的阵型，你能<strong>一步直接获胜</strong>吗？',
        size: 11,
        playerColor: 1,
        stones: [
          { r: 3, c: 3, color: 'W' }, { r: 3, c: 4, color: 'W' }, { r: 3, c: 5, color: 'W' },
          { r: 6, c: 3, color: 'B' }, { r: 6, c: 4, color: 'B' }, { r: 6, c: 6, color: 'B' }, { r: 6, c: 7, color: 'B' },
          { r: 5, c: 4, color: 'W' }, { r: 4, c: 6, color: 'B' }
        ],
        solutions: [[6, 5]],
        hint: '别只盯着白棋！看看第 5 排（从下往上数第 5 条横线）黑棋的“跳冲四”中间缺了哪一颗？',
        hintMark: { r: 6, c: 5, kind: 'hint', color: '#f59e0b', pulse: true },
        successText: '🎉 太敏锐了！黑棋下在 F5 直接把“跳冲四”连成 5 颗绝杀获胜！记住落子第一问：<strong>永远先看自己能不能直接赢！</strong>',
        wrongText: '哎呀，这步没能直接赢，白棋下一步可就要把上方活三变成无解活四啦！再仔细看看下方横排的黑棋～'
      },
      {
        id: 'gomoku-p2',
        title: '第 2 关：救命之选！识破白棋的“跳冲四”',
        stars: '⭐⭐',
        turnLabel: '轮到黑棋落子',
        prompt: '黑棋下面有漂亮的活三，看起来好想立刻冲四进攻！但是等等——白棋悄悄藏了一个<strong>致命的跳冲四</strong>，不堵这一手立刻就输！快找出唯一救命点！',
        size: 11,
        playerColor: 1,
        stones: [
          { r: 4, c: 3, color: 'W' }, { r: 4, c: 4, color: 'W' }, { r: 4, c: 6, color: 'W' }, { r: 4, c: 7, color: 'W' },
          { r: 6, c: 4, color: 'B' }, { r: 6, c: 5, color: 'B' }, { r: 6, c: 6, color: 'B' },
          { r: 5, c: 5, color: 'B' }, { r: 3, c: 5, color: 'W' }
        ],
        solutions: [[4, 5]],
        hint: '看看上方横排那四颗隔开的白子（D7、E7、G7、H7），中间空着哪个十字路口？',
        hintMark: { r: 4, c: 5, kind: 'hint', color: '#ef4444', pulse: true },
        successText: '🛡️ 惊险救命！白棋 D7-E7-_-G7-H7 是最容易漏看的“跳冲四”，堵住正中间 F7 才化解了危机！下完后轮到咱们继续反攻！',
        wrongText: '危险！如果你下这里，白棋立刻填进 F7 就直接连成 5 颗赢走啦！一定要先防住对方的“冲四”！'
      },
      {
        id: 'gomoku-p3',
        title: '第 3 关：一子织双网！走出“双活三”',
        stars: '⭐⭐⭐',
        turnLabel: '轮到黑棋落子（自由规则）',
        prompt: '现在用亲子最常玩的自由规则：请找出棋盘上最神奇的那个<strong>交叉黄金点</strong>，只落 1 颗黑子，就同时变出两条“活三”，让白棋顾头不顾尾！',
        size: 11,
        playerColor: 1,
        stones: [
          { r: 5, c: 3, color: 'B' }, { r: 5, c: 4, color: 'B' },
          { r: 3, c: 5, color: 'B' }, { r: 4, c: 5, color: 'B' },
          { r: 4, c: 4, color: 'W' }, { r: 6, c: 6, color: 'W' }, { r: 4, c: 6, color: 'W' }, { r: 6, c: 4, color: 'W' }
        ],
        solutions: [[5, 5]],
        hint: '把横排那 2 颗黑子和竖排那 2 颗黑子往中间延长，它们正好撞在哪个天元点上？',
        hintMark: { r: 5, c: 5, kind: 'hint', color: '#10b981', pulse: true },
        successText: '⚡ 漂亮！一子落下，横排、竖排同时冒出两条活三（双活三）！白棋只能挡一条，另一条必成活四！（顺便记住：专业比赛里黑棋禁止三三，白棋可以放心用哦！）',
        wrongText: '这一步只连出了一条线，白棋轻松一堵就化解啦。试试找那两条黑线交汇的中心点！'
      },
      {
        id: 'gomoku-p4',
        title: '第 4 关：教科书绝杀！打出“冲四活三”',
        stars: '⭐⭐⭐⭐',
        turnLabel: '轮到黑棋落子（专业规则同样合法！）',
        prompt: '黑棋横排已经蓄力 3 颗（左头被白堵住），右上方斜线还埋伏了 2 颗。请一剑封喉，找出能<strong>同时形成冲四 + 活三</strong>的必胜神点！',
        size: 11,
        playerColor: 1,
        stones: [
          { r: 5, c: 1, color: 'W' }, { r: 5, c: 2, color: 'B' }, { r: 5, c: 3, color: 'B' }, { r: 5, c: 4, color: 'B' },
          { r: 3, c: 7, color: 'B' }, { r: 4, c: 6, color: 'B' },
          { r: 4, c: 4, color: 'W' }, { r: 6, c: 5, color: 'W' }, { r: 3, c: 5, color: 'W' }
        ],
        solutions: [[5, 5]],
        hint: '看看横排 C6-D6-E6 往右延伸，和斜排 H8-G7 往左下延伸，交在哪个点？',
        hintMark: { r: 5, c: 5, kind: 'hint', color: '#10b981', pulse: true },
        successText: '🏆 大师级一击！F6 同时造出横排“冲四”和斜排“活三”！白棋被迫堵 G6 后，黑棋斜排 E5 一落就是活四必胜，而且在正式禁手规则里完全合法！',
        wrongText: '差一点点！如果只造冲四或只造活三，白棋一堵就没事了。找那个把横排 3 颗和斜排 2 颗同时串起来的点！'
      }
    ]
  };
})();
