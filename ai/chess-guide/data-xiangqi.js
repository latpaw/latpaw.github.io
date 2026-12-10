/* ==========================================================================
   中国象棋 (Xiangqi) 完整入门课程数据
   坐标系：x = 0..8（左到右），y = 0..9（黑方0..4在上，红方5..9在下）
   ========================================================================== */

(() => {
  'use strict';
  window.CHESS_DATA = window.CHESS_DATA || {};

  // 标准开局摆法辅助
  function standardXiangqiSetup() {
    return {
      '0,0': { color: 'b', type: 'R' }, '1,0': { color: 'b', type: 'H' }, '2,0': { color: 'b', type: 'E' },
      '3,0': { color: 'b', type: 'A' }, '4,0': { color: 'b', type: 'K' }, '5,0': { color: 'b', type: 'A' },
      '6,0': { color: 'b', type: 'E' }, '7,0': { color: 'b', type: 'H' }, '8,0': { color: 'b', type: 'R' },
      '1,2': { color: 'b', type: 'C' }, '7,2': { color: 'b', type: 'C' },
      '0,3': { color: 'b', type: 'P' }, '2,3': { color: 'b', type: 'P' }, '4,3': { color: 'b', type: 'P' }, '6,3': { color: 'b', type: 'P' }, '8,3': { color: 'b', type: 'P' },
      '0,9': { color: 'r', type: 'R' }, '1,9': { color: 'r', type: 'H' }, '2,9': { color: 'r', type: 'E' },
      '3,9': { color: 'r', type: 'A' }, '4,9': { color: 'r', type: 'K' }, '5,9': { color: 'r', type: 'A' },
      '6,9': { color: 'r', type: 'E' }, '7,9': { color: 'r', type: 'H' }, '8,9': { color: 'r', type: 'R' },
      '1,7': { color: 'r', type: 'C' }, '7,7': { color: 'r', type: 'C' },
      '0,6': { color: 'r', type: 'P' }, '2,6': { color: 'r', type: 'P' }, '4,6': { color: 'r', type: 'P' }, '6,6': { color: 'r', type: 'P' }, '8,6': { color: 'r', type: 'P' }
    };
  }

  window.CHESS_DATA.xiangqi = {
    id: 'xiangqi',
    name: '中国象棋',
    enName: 'XIANGQI · 楚汉攻防',
    kicker: 'GAME 02 · 古代两军渡河攻城战',
    headline: '中国象棋不是比谁吃子多，而是车马炮协同作战、把对方老帅困死在皇宫！',
    metaphorLead: '把棋盘想象成<strong>被一条大河（楚河汉界）隔开的古代两座城池</strong>：每个兵种脾气完全不同——大车像横冲直撞的战车，小马会拐弯跳但怕被绊脚，大炮必须架在别人肩膀上隔山打牛。记住：<strong>吃光对手不是目的，抓到对方皇宫里的老帅/老将立刻就赢！</strong>',
    quickFacts: [
      { label: '棋盘与落子位置', value: '9×10 线，下在【交叉点】' },
      { label: '谁先走？', value: '红棋先走（红帅对黑将）' },
      { label: '怎么算赢？', value: '将死或困毙对方老帅/老将' },
      { label: '三大主力子力', value: '车（9分）> 炮（4.5）≈ 马（4）' }
    ],

    // 01 基础知识
    basics: [
      {
        icon: '🏰',
        title: '认清棋盘的 3 个特殊地标',
        body: '① <strong>交叉点落子</strong>：棋子全放在线交点上。<br>② <strong>楚河汉界</strong>：中间空白河流，相/象绝对不能过河，小兵过河后会变强（可以横着走）。<br>③ <strong>九宫格</strong>：双方底线中间带“×”的 3×3 皇宫，帅/将和贴身保镖仕/士一辈子只能待在里面！',
        metaphor: '<b>💡 打个比方：</b>九宫格是皇帝的紫禁城，楚河汉界是护城大河，过了河才算真正打进敌国领土！'
      },
      {
        icon: '🐎',
        title: '7 种棋子的性格与威力排行',
        body: '<strong>车（战车，最强！）</strong>：横竖直冲，不限步数。<br><strong>炮（大炮）</strong>：走路和车一样，吃子必须隔着正好 1 颗“炮架”。<br><strong>马（骑兵）</strong>：走“日”字，但怕被紧贴马脚的棋子“蹩马腿”。<br><strong>相/象（守城盾）</strong>：走“田”字不过河，怕被“塞象眼”。<br><strong>仕/士（贴身卫士）</strong>：九宫格斜走 1 步。<strong>兵/卒</strong>：过河前只往前，过河后可横冲，永不后退！',
        metaphor: '<b>💡 打个比方：</b>大车是重装坦克，炮是远程狙击手（要找掩体架枪），马是轻功侠客（脚边有人会绊倒）！'
      },
      {
        icon: '👑',
        title: '将军、应将、将死与“困毙”',
        body: '如果你的棋下一步就能吃掉对方帅/将，就喊一声<strong>“将军！”</strong>，对手必须立刻救驾（躲开、垫子、或吃掉将军的棋）。如果怎么救都救不了，就是<strong>将死（赢了！）</strong>。哪怕没被将军，但对手所有棋都无合法步可走，叫<strong>困毙</strong>，在中国象棋里<strong>同样算你赢！</strong>',
        metaphor: '<b>💡 打个比方：</b>“将军”就是大喊“小心箭！”；“将死”是四面被围无处可逃；“困毙”则是把敌军彻底冻成冰雕动弹不得！'
      },
      {
        icon: '⚖️',
        title: '记清棋子身价，兑换不吃亏',
        body: '很多新手随便拿自己的“车”换对面的“马”，血亏！记住大概价值：<strong>1 个车 ≈ 2 个马或 2 个炮</strong>（车=9分，炮=4.5分，马=4分，过河兵=2分，士象=2分，未过河兵=1分）。开局炮比马猛（棋盘人多好找炮架），残局马比炮猛（棋子少了炮架难找）！',
        metaphor: '<b>💡 打个比方：</b>别拿一台大挖掘机（车）去换一辆自行车（马），也别为了吃一个小兵把自己的大车送进虎口！'
      }
    ],
    rhyme: {
      title: '象棋走法千年顺口溜',
      text: '马走日，象走田，车走直路炮翻山；士走斜线护将边，小卒一去不复返（过河才能横着窜）！'
    },

    // 02 正常人常漏掉的规则
    blindspots: [
      {
        title: '将帅不能直接“照面”（王不见王 / 飞将）',
        tag: '🔥 90%人忘掉',
        tagStyle: '',
        myth: '老帅和老将都在皇宫里待着，离得十万八千里，互相管不着。',
        truth: '如果红帅和黑将在<strong>同一条竖线上，且中间没有任何一颗棋子挡着</strong>，就会触发“飞将”！任何一方都不能走出让将帅照面的棋——而且你可以反过来利用自家老帅，远程帮大车锁死对手一列（<strong>白脸将杀法</strong>）！',
        why: '相当于老帅自带一道贯穿全场的激光视线，只要中间没掩体，谁撞到激光上谁就输！'
      },
      {
        title: '马怕“蹩马腿”，象怕“塞象眼”',
        tag: '🧒 新手常走错',
        tagStyle: 'kid',
        myth: '马像国际象棋骑士一样，可以随便跳过周围任何棋子。',
        truth: '中国象棋的马先直走一格再斜走一格：<strong>紧挨着马直走方向的那一格如果有棋子（不管是敌是友），马腿就被绊住了跳不过去！</strong>同样，象走田字时，田字正中心有棋子（塞象眼）也飞不过去！',
        why: '在下面【互动体验棋盘】里点一下“蹩马腿演示”，红色叉号立刻让你一眼秒懂！'
      },
      {
        title: '炮“不吃子时不能翻山”，吃子必须正好隔 1 颗',
        tag: '⚡ 最常吵架点',
        tagStyle: 'warn',
        myth: '炮随时可以跳棋子走路，或者隔着两颗子也能打过去。',
        truth: '炮只有在<strong>吃子</strong>时才能翻山，且中间必须<strong>不多不少正好隔 1 颗棋子</strong>（叫炮架，敌我都可以当炮架）；单纯移动走路时，一颗子也不能跳！而且炮不能直接吃紧贴着它的敌人！',
        why: '所以保护棋子防炮打的妙招之一，就是抽走炮架，或者再塞一颗子进去变成“两座山”！'
      },
      {
        title: '“困毙”在中国象棋里算输（不是平局！）',
        tag: '🔥 易与国象混淆',
        tagStyle: '',
        myth: '没在将军，对方只是没棋可走了，那应该算和棋吧？',
        truth: '<strong>大错特错！</strong>在国际象棋里这叫“逼和”（平局），但在<strong>中国象棋里叫“困毙”，无棋可走的一方直接判输！</strong>',
        why: '中国象棋把“彻底剥夺敌军行动能力”视同全歼，残局里经常用“困毙”巧胜！'
      },
      {
        title: '禁止“长将、长捉”赖皮循环',
        tag: '⚡ 比赛必知',
        tagStyle: 'warn',
        myth: '我打不过你，但我用大车一直追着你老将左一将、右一将，赖个和棋！',
        truth: '规则规定<strong>“长将不变作负”</strong>！如果一直不停单方面重复将军（或一直死追同一颗无保护的棋子），逼着棋局死循环，主动一直追的那一方<strong>必须变招，不变就判输！</strong>',
        why: '这样才不会出现快输的人靠耍赖循环把赢棋磨成平局的情况。'
      },
      {
        title: '小兵过河后不能后退，到底线变成“老兵”',
        tag: '🧒 孩子常问',
        tagStyle: 'kid',
        myth: '小兵冲到底线是不是像国际象棋那样能变大车？或者可以退回来？',
        truth: '中国象棋的兵/卒<strong>永远不能后退，到达底线也不能升变</strong>，只能沿着底线左右横着走（俗称“老兵”或“底兵”，威力反而变小了！）。所以别随便把好好的过河兵推到底线去！',
        why: '过河兵最猛的位置是在对方“宫顶线”和“花心”（倒数第二、三排），一兵能顶半个车！'
      }
    ],

    // 03 互动体验棋盘实验室
    lab: {
      title: '象棋走法 & 特殊限制互动台',
      hint: '点击下方任意棋子或特殊规则按钮，再点击棋盘上的红棋（可直接拖动走步！），绿色圆点是合法落点，红色叉号会告诉你为什么不能走！',
      presets: [
        {
          id: 'xq-horse',
          label: '🐎 马 & 蹩马腿',
          title: '马走“日”字，小心“蹩马腿”！',
          desc: '点击红马（位置在正中）：上方紧贴着一颗黑卒，所以往上跳的两个“日”字出现了<strong>红色叉号（被绊住马腿）</strong>！而往左、右、下方向都没有马腿阻挡，可以自由飞跃（绿色点）！点击红叉还能看原因，也可以走动红马测试！',
          bullets: [
            '口诀：<strong>先直一格，再斜一格</strong>，直走那格有人就跳不过去！',
            '实战中，故意把一颗子顶在对方马脚前，就能把敌人的快马锁成“木头马”！'
          ],
          selected: '4,5',
          pieces: {
            '4,0': { color: 'b', type: 'K' },
            '5,9': { color: 'r', type: 'K' },
            '4,5': { color: 'r', type: 'H' },
            '4,4': { color: 'b', type: 'P' },
            '2,4': { color: 'b', type: 'C' },
            '6,6': { color: 'b', type: 'P' }
          }
        },
        {
          id: 'xq-cannon',
          label: '💣 炮：隔山打牛',
          title: '炮走路如车，吃子必须正好隔 1 座山！',
          desc: '选中红炮：往上看，隔着黑卒（炮架）可以直接打掉后面的<strong>黑马（红圈）</strong>！但不能直接吃紧挨着的黑卒（红叉），也不能连跨两颗子去吃更后面的子！',
          bullets: [
            '炮架可以是<strong>自己的棋</strong>，也可以是<strong>对手的棋</strong>！',
            '点击红炮吃掉上方的黑马试试看，听听清脆的木头落子声！'
          ],
          selected: '4,6',
          pieces: {
            '3,0': { color: 'b', type: 'K' },
            '5,9': { color: 'r', type: 'K' },
            '4,6': { color: 'r', type: 'C' },
            '4,4': { color: 'b', type: 'P' },
            '4,2': { color: 'b', type: 'H' },
            '6,6': { color: 'r', type: 'P' },
            '8,6': { color: 'b', type: 'R' }
          }
        },
        {
          id: 'xq-elephant',
          label: '🐘 相/象：田字不过河',
          title: '相走“田”字、怕塞象眼、绝不过河！',
          desc: '点击红相（在河边）：想往上飞过楚河汉界？出现<strong>红叉</strong>（相不能过河！）。想往右下飞？田字中心有颗黑卒<strong>塞住了象眼</strong>也飞不过去！只有左下方的田字是畅通的！',
          bullets: [
            '因为相/象不能过河，所以它天生是<strong>纯防守盾牌</strong>，负责保护自家中路与底线。',
            '两个相互相照应叫“连环象”，非常结实！'
          ],
          selected: '4,5',
          pieces: {
            '3,0': { color: 'b', type: 'K' },
            '5,9': { color: 'r', type: 'K' },
            '4,5': { color: 'r', type: 'E' },
            '5,6': { color: 'b', type: 'P' }
          }
        },
        {
          id: 'xq-facing',
          label: '👀 将帅不见面',
          title: '王不见王！移开挡箭牌就会“送将”！',
          desc: '看看正中竖线：黑将和红帅正在同一列，中间只隔着一颗红炮！现在选中这颗红炮——你会发现它<strong>不能往左或往右移开</strong>（全是红叉），只能在这条竖线上前后移动，否则将帅直接照面犯规！',
          bullets: [
            '如果中间挡着的是<strong>对手的棋</strong>，对手同样不敢把它移开——这招叫“借帅牵制”！',
            '点击红叉看看系统给你的规则提示。'
          ],
          selected: '4,5',
          pieces: {
            '4,0': { color: 'b', type: 'K' },
            '4,9': { color: 'r', type: 'K' },
            '4,5': { color: 'r', type: 'C' },
            '2,3': { color: 'b', type: 'P' }
          }
        },
        {
          id: 'xq-pawn',
          label: '🛡️ 兵/卒：过河变身',
          title: '过河前只能往前冲，过河后解锁横走！',
          desc: '棋盘上有两颗红兵：一颗还在自家河内（左下方），点它看——左右都是红叉，<strong>只能往前走 1 步</strong>；另一颗已经过了楚河（右上方），点它看——前、左、右 3 个方向都能攻（还是不能退）！',
          bullets: [
            '俗话说“小卒过河顶大车”，过河兵贴近对手九宫格时威力巨大！',
            '千万别把它白推到最底线变成只能左右晃的“老兵”。'
          ],
          selected: '2,6',
          pieces: {
            '3,0': { color: 'b', type: 'K' },
            '5,9': { color: 'r', type: 'K' },
            '2,6': { color: 'r', type: 'P' },
            '6,3': { color: 'r', type: 'P' }
          }
        },
        {
          id: 'xq-full',
          label: '🪵 标准开局全盘试走',
          title: '标准 32 子开局摆法（可点选任意红棋试走）',
          desc: '这就是中国象棋的标准开局阵型！点任何一颗红子（车马相仕帅炮兵），就能直接看到它开局第一步能走去哪、哪些子被挡住了，顺便记牢摆棋位置！',
          bullets: [
            '摆棋口诀（从左到右底线）：<strong>车、马、相、仕、帅、仕、相、马、车</strong>，完全左右对称！',
            '记住：炮在倒数第 3 排（第 2 列和第 8 列），五个兵隔一格排在倒数第 4 排！'
          ],
          selected: '1,7',
          pieces: standardXiangqiSetup()
        }
      ]
    },

    // 04 三阶段系统玩法 + 演示
    phases: [
      {
        step: 'PHASE 01 · 开局（前 10 回合）',
        title: '出动大子，抢占好位置',
        goal: '🎯 目标：尽快把“车、马、炮”三大主力全部派上战场，绝不窝在家里睡觉！',
        points: [
          '<strong>第一铁律：尽快出车！</strong>“三步不出车，必定要输棋”。先把车旁的马跳出去，再把大车开到河口或肋道（第 4/6 列）。',
          '<strong>抢占中路或稳固中路</strong>：红棋最经典的第一步是“当头炮”（炮二平五），直接瞄准黑方中卒和老将！',
          '<strong>别重复走同一个子</strong>：开局一个棋子走两三步，别人已经出了 3 个大子，你兵力就落后啦！'
        ]
      },
      {
        step: 'PHASE 02 · 中盘（战术配合）',
        title: '联合作战，制造双重威胁',
        goal: '🎯 目标：让车马炮互相照应，利用“捉双、牵制、兑子”赚取优势。',
        points: [
          '<strong>绝不单打独斗</strong>：一根大车单枪匹马很难将死有士象保护的老将，必须车+炮、车+马联手！',
          '<strong>子力领先就简明兑子</strong>：如果你多了一个大子，主动拿车换掉对手的大车，对手就没反扑机会了。',
          '<strong>保护中路，补好士象</strong>：看到对手架起当头炮，记得及时跳正马、补一手士或象把皇宫大门关紧。'
        ]
      },
      {
        step: 'PHASE 03 · 残局（基础杀法）',
        title: '巧借老帅，练熟 5 大基本杀招',
        goal: '🎯 目标：背会几种“必杀阵型”，以后看见机会就能秒杀对手！',
        points: [
          '<strong>双车错</strong>：两台大车交替将军，像剪刀一样把对方老将逼死在底线。',
          '<strong>重炮杀 / 闷宫杀</strong>：两门炮叠在同一条线上，让对手无子可垫！',
          '<strong>卧槽马 / 挂角马 + 车</strong>：快马先卡死老将退路，大车一锤定音！',
          '<strong>白脸将 / 铁门栓</strong>：把自家老帅挪出来对齐敌将，隔空封死对方逃生通道！'
        ]
      }
    ],
    playbooks: [
      {
        id: 'xq-zhongpao',
        label: '🔥 经典开局：中炮对屏风马',
        title: '全中国最经典的开局！6 步看懂什么是“有章法地出兵”',
        summary: '告别开局乱推小兵、乱飞象！看看红方“中炮直攻”和黑方“屏风马稳守”是如何步步为营、迅速出动全部主力的。',
        steps: [
          {
            label: '标准开局',
            note: '红棋先走。新手最容易犯的错是开局先乱走边兵或飞象——看看正规高手第一步怎么抢中路！',
            pieces: standardXiangqiSetup()
          },
          {
            label: '第1步：红“当头炮”',
            note: '红棋<strong>炮二平五</strong>（右边大炮平移到正中）！隔着红中兵直接瞄准黑方中卒和老将，气势十足！',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['7,7']; delete p['7,7']; return p; })(),
            arrows: [{ from: [7, 7], to: [4, 7], color: '#ef4444' }, { from: [4, 7], to: [4, 3], color: '#f59e0b' }]
          },
          {
            label: '第2步：黑跳正马护中卒',
            note: '黑棋不慌不忙，<strong>马8进7</strong>跳正马！这匹马正好保护着中间的黑卒，红炮要是敢吃，黑马就能反吃红炮！',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['7,7']; delete p['7,7']; p['6,2'] = p['7,0']; delete p['7,0']; return p; })(),
            arrows: [{ from: [7, 0], to: [6, 2], color: '#3b82f6' }]
          },
          {
            label: '第3步：红跳正马准备出车',
            note: '红棋<strong>马二进三</strong>！好处有两个：① 保护红中兵；② <strong>腾开右角道路，下一手大车马上就能开出去！</strong>',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['7,7']; delete p['7,7']; p['6,2'] = p['7,0']; delete p['7,0']; p['6,7'] = p['7,9']; delete p['7,9']; return p; })(),
            arrows: [{ from: [7, 9], to: [6, 7], color: '#ef4444' }]
          },
          {
            label: '第4步：黑挺卒活马',
            note: '黑棋<strong>卒7进1</strong>！把马头前的卒子往前推一格，既开通了自己黑马前进的路（不怕被蹩马腿），还压制了红马！',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['7,7']; delete p['7,7']; p['6,2'] = p['7,0']; delete p['7,0']; p['6,7'] = p['7,9']; delete p['7,9']; p['6,4'] = p['6,3']; delete p['6,3']; return p; })(),
            arrows: [{ from: [6, 3], to: [6, 4], color: '#3b82f6' }]
          },
          {
            label: '第5步：红亮大车抢要道！',
            note: '红棋<strong>车一平二</strong>！大车立刻出洞，占据了畅通无阻的“直车”大道，随时准备冲过河去压制敌人！',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['7,7']; delete p['7,7']; p['6,2'] = p['7,0']; delete p['7,0']; p['6,7'] = p['7,9']; delete p['7,9']; p['6,4'] = p['6,3']; delete p['6,3']; p['7,9'] = p['8,9']; delete p['8,9']; return p; })(),
            arrows: [{ from: [8, 9], to: [7, 9], color: '#ef4444' }, { from: [7, 9], to: [7, 3], color: '#f59e0b' }]
          },
          {
            label: '第6步：黑成“屏风马”阵！',
            note: '黑棋另一匹马也跳上来（<strong>马2进3</strong>）！两匹马像屏风一样牢牢护住中路，这就是鼎鼎大名的<strong>“中炮对屏风马”</strong>——双方大子井然有序，完全不是瞎走！',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['7,7']; delete p['7,7']; p['6,2'] = p['7,0']; delete p['7,0']; p['6,7'] = p['7,9']; delete p['7,9']; p['6,4'] = p['6,3']; delete p['6,3']; p['7,9'] = p['8,9']; delete p['8,9']; p['2,2'] = p['1,0']; delete p['1,0']; return p; })(),
            arrows: [{ from: [1, 0], to: [2, 2], color: '#3b82f6' }]
          }
        ]
      },
      {
        id: 'xq-shuangche',
        label: '⚔️ 必学杀法：双车错楼梯杀',
        title: '拿到两台大车怎么必赢？3 步学会“双车错”！',
        summary: '很多新手残局多两个车还追着对方老将满场乱跑。用“一台封楼层、一台去将军”的电梯法，3 步稳稳绝杀！',
        steps: [
          {
            label: '初始残局',
            note: '红方有两台大车，黑将躲在二楼（中间排）。记住口诀：<strong>一车封路，一车将军，交替把敌将赶到底线！</strong>',
            pieces: { '4,1': { color: 'b', type: 'K' }, '1,2': { color: 'r', type: 'R' }, '2,4': { color: 'r', type: 'R' }, '5,9': { color: 'r', type: 'K' } }
          },
          {
            label: '第1步：后车平到二楼将军！',
            note: '红车从下面直接杀到二楼（y=1）将军！因为另一台红车已经封死了三楼（y=2），黑将只能被迫退到最底线！',
            pieces: { '4,1': { color: 'b', type: 'K' }, '1,2': { color: 'r', type: 'R' }, '2,1': { color: 'r', type: 'R' }, '5,9': { color: 'r', type: 'K' } },
            arrows: [{ from: [2, 4], to: [2, 1], color: '#ef4444' }]
          },
          {
            label: '第2步：黑将被迫退到底线',
            note: '黑将无路可走，只能乖乖退到最顶上的底线（y=0）。注意此时二楼已经被红车牢牢锁死！',
            pieces: { '4,0': { color: 'b', type: 'K' }, '1,2': { color: 'r', type: 'R' }, '2,1': { color: 'r', type: 'R' }, '5,9': { color: 'r', type: 'K' } },
            arrows: [{ from: [4, 1], to: [4, 0], color: '#3b82f6' }]
          },
          {
            label: '第3步：另一台车直插底线，绝杀！',
            note: '后方那台红车直接冲到底线（y=0）将军！一台封死二楼、一台扫射底线，黑将插翅难飞——这就是威力无穷的<strong>双车错</strong>！',
            pieces: { '4,0': { color: 'b', type: 'K' }, '1,0': { color: 'r', type: 'R' }, '2,1': { color: 'r', type: 'R' }, '5,9': { color: 'r', type: 'K' } },
            arrows: [{ from: [1, 2], to: [1, 0], color: '#10b981' }]
          }
        ]
      },
      {
        id: 'xq-mahoupao',
        label: '💣 经典成语杀法：马后炮',
        title: '天天挂在嘴边的成语“马后炮”，在棋盘上原来这么致命！',
        summary: '一匹马卡死对方老将左右两条路，一门炮蹲在马屁股后面借马当炮架将军——两颗轻子就能秒杀老将！',
        steps: [
          {
            label: '初始残局：马炮配合蓄势',
            note: '黑将站在底线正中 (4,0)。红方有一匹马在 (3,4) 和一门炮在 (1,5)，看看红棋怎样 2 步织成必杀“马后炮”！',
            pieces: { '4,0': { color: 'b', type: 'K' }, '0,3': { color: 'b', type: 'P' }, '3,4': { color: 'r', type: 'H' }, '1,5': { color: 'r', type: 'C' }, '5,9': { color: 'r', type: 'K' } }
          },
          {
            label: '第1步：红马跳中路 (4,2) 锁死左右！',
            note: '红马一跃跳到 <strong>(4,2)</strong>！别小看这一步——红马像张开两只大钳子，死死锁住了黑将左边 (3,0) 和右边 (5,0) 两个逃生格！',
            pieces: { '4,0': { color: 'b', type: 'K' }, '0,3': { color: 'b', type: 'P' }, '4,2': { color: 'r', type: 'H' }, '1,5': { color: 'r', type: 'C' }, '5,9': { color: 'r', type: 'K' } },
            arrows: [{ from: [3, 4], to: [4, 2], color: '#ef4444' }, { from: [4, 2], to: [3, 0], color: '#f59e0b' }, { from: [4, 2], to: [5, 0], color: '#f59e0b' }]
          },
          {
            label: '第2步：黑方没察觉，随手挺边卒',
            note: '黑方如果以为红马没将军、悠闲地推了一步边卒，灾难就立刻降临了！',
            pieces: { '4,0': { color: 'b', type: 'K' }, '0,4': { color: 'b', type: 'P' }, '4,2': { color: 'r', type: 'H' }, '1,5': { color: 'r', type: 'C' }, '5,9': { color: 'r', type: 'K' } },
            arrows: [{ from: [0, 3], to: [0, 4], color: '#3b82f6' }]
          },
          {
            label: '第3步：红炮平到马后 (4,5)——马后炮绝杀！',
            note: '红炮平移到红马身后 <strong>(4,5)</strong>，借红马当炮架轰击黑将！黑将往左往右会被红马踩死，往前一步仍在炮口之下——这就是大名鼎鼎的<strong>马后炮绝杀</strong>！',
            pieces: { '4,0': { color: 'b', type: 'K' }, '0,4': { color: 'b', type: 'P' }, '4,2': { color: 'r', type: 'H' }, '4,5': { color: 'r', type: 'C' }, '5,9': { color: 'r', type: 'K' } },
            arrows: [{ from: [1, 5], to: [4, 5], color: '#10b981' }, { from: [4, 5], to: [4, 0], color: '#ef4444' }]
          }
        ]
      },
      {
        id: 'xq-feixiang',
        label: '🛡️ 稳健开局：飞相局（太极打法）',
        title: '不喜欢开局就硬碰硬？试试大师最爱的“飞相局”！',
        summary: '除了猛攻的“当头炮”，中国象棋还有温和稳健的“飞相局”和“仙人指路”。先把自家中路大门关紧，再伺机反击！',
        steps: [
          {
            label: '标准开局',
            note: '很多孩子觉得一上来架中炮太容易乱成一锅粥。看看胡荣华等特级大师最擅长的稳健起手——飞相局！',
            pieces: standardXiangqiSetup()
          },
          {
            label: '第1步：红“相三进五”（飞相！）',
            note: '红棋第一步先把右相飞到中路 <strong>(4,7)</strong>！一举把自家中路城墙筑得铁桶一般，不怕对手架中炮猛砸！',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['6,9']; delete p['6,9']; return p; })(),
            arrows: [{ from: [6, 9], to: [4, 7], color: '#ef4444' }]
          },
          {
            label: '第2步：黑架中炮反客为主',
            note: '黑棋见红方求稳，果断走“炮2平5”架起中炮想抢主动权。',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['6,9']; delete p['6,9']; p['4,2'] = p['7,2']; delete p['7,2']; return p; })(),
            arrows: [{ from: [7, 2], to: [4, 2], color: '#3b82f6' }]
          },
          {
            label: '第3步：红跳正马准备出车',
            note: '红棋淡定走<strong>马二进三</strong>，既保护中兵，又为右路大车让出通道！',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['6,9']; delete p['6,9']; p['4,2'] = p['7,2']; delete p['7,2']; p['6,7'] = p['7,9']; delete p['7,9']; return p; })(),
            arrows: [{ from: [7, 9], to: [6, 7], color: '#ef4444' }]
          },
          {
            label: '第4步：黑跳正马护中',
            note: '黑棋走<strong>马8进7</strong>，准备把黑车开出来压制。',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['6,9']; delete p['6,9']; p['4,2'] = p['7,2']; delete p['7,2']; p['6,7'] = p['7,9']; delete p['7,9']; p['6,2'] = p['7,0']; delete p['7,0']; return p; })(),
            arrows: [{ from: [7, 0], to: [6, 2], color: '#3b82f6' }]
          },
          {
            label: '第5步：红亮直车 + 仕角炮阵成！',
            note: '红棋<strong>车一平二</strong>把主力大车开上大路！自家中路铜墙铁壁、大车蓄势待发，接下来再跳左马、架士角炮，后发制人非常舒服！',
            pieces: (() => { const p = standardXiangqiSetup(); p['4,7'] = p['6,9']; delete p['6,9']; p['4,2'] = p['7,2']; delete p['7,2']; p['6,7'] = p['7,9']; delete p['7,9']; p['6,2'] = p['7,0']; delete p['7,0']; p['7,9'] = p['8,9']; delete p['8,9']; return p; })(),
            arrows: [{ from: [8, 9], to: [7, 9], color: '#10b981' }, { from: [7, 9], to: [7, 3], color: '#f59e0b' }]
          }
        ]
      }
    ],

    // 04.5 常用专有词与行话图鉴
    glossary: [
      {
        term: '当头炮（中炮）',
        sub: 'Central Cannon · 第一开局',
        cat: '常用开局',
        plain: '把炮平移到正中第 5 条竖线上，隔着中兵直接瞄准对手老将！',
        metaphor: '开局直接把重型大炮架在城门正中央，气势拉满！',
        diagram: { type: 'xq', n: 4, pieces: [{ x: 1, y: 0, color: 'b', label: '将' }, { x: 1, y: 2, color: 'r', label: '兵' }, { x: 1, y: 3, color: 'r', label: '炮' }], arrows: [{ from: [1, 3], to: [1, 0], color: '#ef4444' }] }
      },
      {
        term: '屏风马',
        sub: 'Screen Horses · 防守铁阵',
        cat: '常用开局',
        plain: '把两匹马都跳到正中偏两侧（3路和7路），双马互相照应死守中兵！',
        metaphor: '像客厅里立起两扇结实的木屏风，专门克制对手的当头炮！',
        diagram: { type: 'xq', n: 4, pieces: [{ x: 1, y: 1, color: 'b', label: '卒' }, { x: 0, y: 2, color: 'b', label: '马' }, { x: 2, y: 2, color: 'b', label: '马' }], arrows: [{ from: [0, 2], to: [1, 1], color: '#3b82f6' }, { from: [2, 2], to: [1, 1], color: '#3b82f6' }] }
      },
      {
        term: '仙人指路',
        sub: 'Pawn Opening · 试探奇招',
        cat: '常用开局',
        plain: '开局第一步轻轻把 3 路或 7 路小兵往前推一格（兵七进一），先看对手反应再定战术。',
        metaphor: '像派一名侦察兵探探路，既帮自己的马开路，又不暴露底牌！',
        diagram: { type: 'xq', n: 4, pieces: [{ x: 1, y: 1, color: 'r', label: '兵' }, { x: 1, y: 3, color: 'r', label: '马' }], arrows: [{ from: [1, 2], to: [1, 1], color: '#f59e0b' }] }
      },
      {
        term: '马后炮',
        sub: 'Horse-Cannon Mate · 成语杀法',
        cat: '经典杀法',
        plain: '马卡在对方将前封锁左右退路，炮藏在马背后借马当炮架将军绝杀！',
        metaphor: '生活中的“马后炮”说的就是事后才反应过来，棋盘上可是真必杀！',
        diagram: { type: 'xq', n: 4, palace: true, pieces: [{ x: 1, y: 0, color: 'b', label: '将' }, { x: 1, y: 2, color: 'r', label: '马' }, { x: 1, y: 3, color: 'r', label: '炮' }], arrows: [{ from: [1, 3], to: [1, 0], color: '#ef4444' }] }
      },
      {
        term: '卧槽马',
        sub: 'Crouching Horse · 绝杀据点',
        cat: '经典杀法',
        plain: '把马跳到对方底线前倒数第 2 排、紧贴九宫格两侧的绝佳位置直接将军！',
        metaphor: '像猛虎潜伏在皇宫墙角，一步将军还能逼敌将露脸被车吃！',
        diagram: { type: 'xq', n: 4, palace: true, pieces: [{ x: 2, y: 0, color: 'b', label: '将' }, { x: 0, y: 1, color: 'r', label: '马' }], arrows: [{ from: [0, 1], to: [2, 0], color: '#ef4444' }] }
      },
      {
        term: '沉底炮 / 闷宫',
        sub: 'Bottom Cannon · 窒息战术',
        cat: '经典杀法',
        plain: '把炮开到对手最底线牵制士象，或者用炮把老将闷死在自家双士中间！',
        metaphor: '把敌军堵在没窗户的小黑屋里，自家士象反而变成堵门的石头！',
        diagram: { type: 'xq', n: 4, palace: true, pieces: [{ x: 1, y: 0, color: 'b', label: '将' }, { x: 0, y: 0, color: 'b', label: '士' }, { x: 2, y: 0, color: 'b', label: '士' }, { x: 3, y: 0, color: 'r', label: '炮' }], arrows: [{ from: [3, 0], to: [1, 0], color: '#ef4444' }] }
      },
      {
        term: '抽将（抽子）',
        sub: 'Discovered Check · 顺手牵羊',
        cat: '战术行话',
        plain: '移开一颗棋子露出背后的车或炮“将军”，同时移开的那颗子趁对手救驾时白吃对方大子！',
        metaphor: '声东击西——喊一声“着火啦”，趁对手去救火把他的宝箱端走！',
        diagram: { type: 'xq', n: 4, pieces: [{ x: 1, y: 0, color: 'b', label: '将' }, { x: 3, y: 2, color: 'b', label: '车' }, { x: 1, y: 2, color: 'r', label: '马' }, { x: 1, y: 3, color: 'r', label: '车' }], arrows: [{ from: [1, 2], to: [3, 2], color: '#10b981' }, { from: [1, 3], to: [1, 0], color: '#ef4444' }] }
      },
      {
        term: '空头炮',
        sub: 'Hollow Cannon · 中路重炮',
        cat: '战术行话',
        plain: '中路炮和对方老将之间竟然一颗棋子也没有！随时随便插进一颗子就能立刻将军！',
        metaphor: '拿一把没上膛但瞄准脑门的枪，只要随时塞一颗子弹（炮架）就立刻开火！',
        diagram: { type: 'xq', n: 4, pieces: [{ x: 1, y: 0, color: 'b', label: '将' }, { x: 1, y: 3, color: 'r', label: '炮' }], arrows: [{ from: [1, 3], to: [1, 0], color: '#f59e0b' }] }
      },
      {
        term: '肋道 & 巡河',
        sub: 'Key Files · 黄金要道',
        cat: '战术行话',
        plain: '“肋道”是九宫格左右两条竖线（第4/6列）；“巡河”是紧贴自家楚河边那条横线！大车占这里最威风！',
        metaphor: '肋道是直通敌国皇宫的高速公路，巡河线是防卫领土的护城河堤！',
        diagram: { type: 'xq', n: 4, pieces: [{ x: 1, y: 2, color: 'r', label: '车' }], arrows: [{ from: [1, 2], to: [1, 0], color: '#ef4444' }, { from: [1, 2], to: [3, 2], color: '#10b981' }] }
      },
      {
        term: '先手 & 兑子',
        sub: 'Tempo & Trade · 大局观',
        cat: '战术行话',
        plain: '“先手”指走完逼对手必须应付的棋；“兑子”指拿同等价值的棋互换（多子领先时爱兑车简化局面！）。',
        metaphor: '打篮球领先 20 分时控球消耗时间，象棋多子时主动换光大车稳稳赢！',
        diagram: { type: 'xq', n: 4, pieces: [{ x: 1, y: 1, color: 'b', label: '车' }, { x: 1, y: 3, color: 'r', label: '车' }], arrows: [{ from: [1, 3], to: [1, 1], color: '#3b82f6' }] }
      }
    ],

    // 05 实用技巧
    threeQuestions: [
      { q: '对手刚才那一步，瞄准了我哪个棋子或老帅？', detail: '象棋最怕“走一步漏看对方炮架/马跳”！先看敌人的车马炮现在打到哪，有没有暗藏将军！' },
      { q: '我家里还有大车、大马在睡大觉吗？', detail: '如果自家大车还在角落发呆，优先把它开出来！兵力多一个人打仗，胜率翻倍！' },
      { q: '我这颗棋走过去，有没有“队友保护”？', detail: '别让马、炮孤零零冲过河！如果冲过去被对方免费白吃，就像白送给敌军一把大宝剑！' }
    ],
    habits: [
      {
        title: '坏习惯 1：大车蹲在角落里舍不得出动',
        bad: '❌ 随手乱下：开局推半天小兵、飞来飞去走象，10 回合过去两台大车还一动不动窝在家里。',
        good: '✅ 系统思路：牢记“车是象棋之王”，开局前 5 步一定要想办法把至少一台大车开上大路！'
      },
      {
        title: '坏习惯 2：爱走“边马”把自己关进墙角',
        bad: '❌ 随手乱下：跳马时往最外边线跳（边马），结果一匹马只能看 2 个点，还老被对手卡死。',
        good: '✅ 系统思路：优先往中间跳<strong>“正马”</strong>（比如红马二进三），一匹马能照看 4 个以上关键点，进退自如！'
      },
      {
        title: '坏习惯 3：贪吃一个小兵，丢了一门大炮',
        bad: '❌ 随手乱下：看见对面一个没人保的小卒，兴奋地用炮打过去，结果回头被对方大车把炮捉死！',
        good: '✅ 系统思路：吃子前算清“身价账”和“退路”——用 4.5 分的炮换 1 分的卒还丢了阵型，是大亏特亏！'
      },
      {
        title: '坏习惯 4：中门大开，完全不管老帅安全',
        bad: '❌ 随手乱下：对方当头炮已经架在正中，自己还在边路忙着吃小兵，结果被对手闷宫或铁门栓瞬间秒杀。',
        good: '✅ 系统思路：随时留一只眼睛盯着自家九宫格！适时补一手士、连好双象，先把城墙筑牢再冲锋！'
      }
    ],

    // 06 互动棋盘闯关（4关）
    puzzles: [
      {
        id: 'xq-p1',
        title: '第 1 关：重炮绝杀！隔山打牛的神威',
        stars: '⭐',
        turnLabel: '红棋先走，一步绝杀！',
        prompt: '黑将躲在两个黑士中间觉得很安全。但红方有一门炮已经埋伏在中路当“炮架”！请移动另一门红炮，打出<strong>重炮绝杀</strong>！',
        pieces: {
          '4,0': { color: 'b', type: 'K' },
          '3,0': { color: 'b', type: 'A' },
          '5,0': { color: 'b', type: 'A' },
          '4,2': { color: 'r', type: 'C' },
          '1,3': { color: 'r', type: 'C' },
          '5,9': { color: 'r', type: 'K' }
        },
        solutions: [{ from: '1,3', to: '4,3' }],
        hint: '把左边的红炮（x=1, y=3）平移到正中竖线，紧贴在另一门红炮身后！',
        hintFrom: '1,3',
        hintTo: '4,3',
        successText: '💥 绝妙重炮杀！后炮借着前炮将军，黑士就算垫到中间，也会瞬间变成前炮的炮架——横竖都是死，无解绝杀！',
        wrongText: '这步还没把黑将逼死哦！提示：两门炮叠在同一条中线上，威力才会翻倍！'
      },
      {
        id: 'xq-p2',
        title: '第 2 关：白脸将！借用“王不见王”规则绝杀',
        stars: '⭐⭐',
        turnLabel: '红棋先走，一步绝杀！',
        prompt: '黑将躲在皇宫左角，只有一台红车能抓死它吗？<strong>能！</strong>看看中路正下方的红帅——它正在用“将帅不能照面”的激光封锁整个中路！快用大车完成绝杀！',
        pieces: {
          '3,0': { color: 'b', type: 'K' },
          '0,6': { color: 'b', type: 'P' },
          '1,4': { color: 'r', type: 'R' },
          '4,9': { color: 'r', type: 'K' }
        },
        solutions: [{ from: '1,4', to: '3,4' }],
        hint: '把红车平移到黑将所在的同一条竖线上将军！注意千万别冲到底线横着将，那样黑将会往下逃！',
        hintFrom: '1,4',
        hintTo: '3,4',
        successText: '👑 太酷了！这就是象棋独有的<strong>“白脸将”</strong>！红车锁死左列，红帅隔着整张棋盘用“将帅照面”锁死中列，黑将一步也逃不掉！',
        wrongText: '差一点！如果横着将军，黑将会往下溜到二楼；想想哪条线能让黑将既退不了、又不敢往右躲进红帅视线？'
      },
      {
        id: 'xq-p3',
        title: '第 3 关：卧槽马！轻功一跃直取敌酋',
        stars: '⭐⭐⭐',
        turnLabel: '红棋先走，一步绝杀！',
        prompt: '红车已经提前牢牢锁住了左路（第 4 竖线），黑将右边和下面又被自家黑士堵住。请用红马使出大名鼎鼎的<strong>“卧槽马”</strong>，一跳绝杀！',
        pieces: {
          '4,0': { color: 'b', type: 'K' },
          '5,0': { color: 'b', type: 'A' },
          '4,1': { color: 'b', type: 'A' },
          '3,5': { color: 'r', type: 'R' },
          '1,3': { color: 'r', type: 'H' },
          '5,9': { color: 'r', type: 'K' }
        },
        solutions: [{ from: '1,3', to: '2,1' }],
        hint: '选中红马，找找哪个“日”字落点紧挨着黑方皇宫外侧、落下去刚好对着黑将形成一个“日”字将军？',
        hintFrom: '1,3',
        hintTo: '2,1',
        successText: '🐎 卧槽马绝杀！红马跳到 (2,1) 卧槽位，直接将军；黑将往左逃有红车守株待兔，往右往下全是自家士堵死，漂亮配合！',
        wrongText: '这步不是绝杀哦！试试点击红马，看看哪个落点一跳过去就能立刻“将军”黑将！'
      },
      {
        id: 'xq-p4',
        title: '第 4 关：双车错！学会千万别选错车',
        stars: '⭐⭐⭐⭐',
        turnLabel: '红棋先走，一步绝杀！',
        prompt: '黑将已经被逼到底线了！红方有两台大车，但<strong>只有移动正确的那一台</strong>才能一步将死，动错车反而会放虎归山！请果断出击！',
        pieces: {
          '4,0': { color: 'b', type: 'K' },
          '6,6': { color: 'b', type: 'P' },
          '2,1': { color: 'r', type: 'R' },
          '1,3': { color: 'r', type: 'R' },
          '5,9': { color: 'r', type: 'K' }
        },
        solutions: [{ from: '1,3', to: '1,0' }],
        hint: '二楼那台红车正在辛苦把守楼道口千万别动！把下面另一台红车直接开到最顶上的底线！',
        hintFrom: '1,3',
        hintTo: '1,0',
        successText: '🏆 满分通关！二楼的红车稳稳守住出口，另一台车直插底线完成“双车错”绝杀！以后残局多出两台车，你再也不会把赢棋下丢了！',
        wrongText: '哎呀，要是把二楼守门的车挪开了，黑将立刻就顺着楼梯逃下来啦！想想该动哪台车？'
      }
    ]
  };
})();
