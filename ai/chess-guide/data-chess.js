/* ==========================================================================
   国际象棋 (Chess) 完整入门课程数据
   坐标系：a1..h8，标准棋盘 (a8 为左上浅色格，h1 为右下浅色格)
   ========================================================================== */

(() => {
  'use strict';
  window.CHESS_DATA = window.CHESS_DATA || {};

  function standardChessSetup() {
    const p = {};
    const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    for (let i = 0; i < 8; i++) {
      p[`${files[i]}8`] = { color: 'b', type: back[i] };
      p[`${files[i]}7`] = { color: 'b', type: 'P' };
      p[`${files[i]}2`] = { color: 'w', type: 'P' };
      p[`${files[i]}1`] = { color: 'w', type: back[i] };
    }
    return p;
  }

  function applyMoves(base, moves) {
    const p = {};
    for (const [k, v] of Object.entries(base)) p[k] = { ...v };
    for (const m of moves) {
      const [from, to, extra] = m;
      p[to] = { ...p[from] };
      delete p[from];
      if (extra && extra.rookFrom) {
        p[extra.rookTo] = { ...p[extra.rookFrom] };
        delete p[extra.rookFrom];
      }
      if (extra && extra.promote) {
        p[to].type = extra.promote;
      }
    }
    return p;
  }

  window.CHESS_DATA.chess = {
    id: 'chess',
    name: '国际象棋',
    enName: 'CHESS · 王座风云',
    kicker: 'GAME 03 · 立体奇幻王国保卫战',
    headline: '国际象棋是一场“全能皇后 + 城堡骑士”协同作战的王国战役，每个小兵都藏着逆袭变皇后的梦想！',
    metaphorLead: '把棋盘想象成<strong>一座 8×8 的中世纪黑白城堡战场</strong>：没有楚河汉界，也没有九宫格限制！<strong>国王可以满场走</strong>，<strong>皇后像超级女英雄</strong>横竖斜通吃，<strong>骑士能直接飞跃任何人的头顶</strong>，连最弱的小兵只要冲到敌方底线就能华丽变身大皇后！',
    quickFacts: [
      { label: '棋盘与落子位置', value: '8×8 黑白格，下在【方格内】' },
      { label: '摆棋铁口诀', value: '右下角是白格，后站同色格！' },
      { label: '谁先走？', value: '白棋先走（白后站 d1 白格）' },
      { label: '怎么算赢？', value: '将杀（Checkmate）对方国王' }
    ],

    // 01 基础知识
    basics: [
      {
        icon: '👗',
        title: '3 秒绝不摆错棋盘的“穿裙子口诀”',
        body: '① 先摆棋盘：保证每个人<strong>右手边最底下的格子是浅色（白格 h1）</strong>。<br>② 再摆王和后：<strong>白皇后穿白裙子站白格（d1），黑皇后穿黑裙子站黑格（d8）</strong>！国王站在皇后旁边。其余从外往里对称：车、马、象！',
        metaphor: '<b>💡 打个比方：</b>皇后最爱美，衣服颜色一定要和脚底下的地板配成一套（白后站白格、黑后站黑格）！'
      },
      {
        icon: '♛',
        title: '6 种棋子性格与分值排行',
        body: '<strong>皇后（9分，最强！）</strong>：横、竖、斜随便走几格。<br><strong>车/城堡（5分）</strong>：横竖直冲，和中国象棋一样猛。<br><strong>象/主教（3分）</strong>：斜线狂飙（一辈子只走同一种颜色的格子！）。<br><strong>马/骑士（3分）</strong>：走“L”字（日字），<strong>能直接跳过任何棋子，绝不蹩马腿！</strong><br><strong>兵（1分）</strong>：直走斜吃，有三大神奇隐藏技能！<br><strong>国王（无价）</strong>：周围八个方向各走 1 格，绝不能送进敌人口袋。',
        metaphor: '<b>💡 打个比方：</b>皇后 = 车 + 象合体的超级英雄；骑士 = 骑飞马的侠客，直接从城墙顶飞过去！'
      },
      {
        icon: '⚔️',
        title: '将军（Check）、将杀（Checkmate）与和棋',
        body: '攻击对方国王时叫<strong>将军</strong>，对手必须用 3 招之一救驾（<strong>逃</strong>：国王走开；<strong>挡</strong>：派兵挡在中间；<strong>吃</strong>：吃掉将军的棋）。三招都做不到就是<strong>将杀（赢了！）</strong>。如果没被将军却无路可走，则是<strong>逼和（平局）</strong>！',
        metaphor: '<b>💡 打个比方：</b>救国王三口诀——<strong>“跑、挡、吃”</strong>！三招全失灵，国王只能交出王冠！'
      },
      {
        icon: '✨',
        title: '必须掌握的三大“隐藏神技”',
        body: '① <strong>王车易位</strong>：一回合同时动国王和城堡，把国王藏进角落！<br>② <strong>小兵底线升变</strong>：小兵冲到对面底线，立刻变身成皇后（或车/象/马）！<br>③ <strong>吃过路兵</strong>：对手小兵第一步连冲 2 格正好溜到你身边时，你能在下一回合顺手斜吃把它“绊倒”！',
        metaphor: '<b>💡 打个比方：</b>这三大规则就像游戏里的“隐藏大招”，学会了立刻超越 80% 的业余玩家！'
      }
    ],
    rhyme: {
      title: '国际象棋记牢顺口溜',
      text: '右下白格后同色，车直象斜后全能；骑士跳 L 不蹩腿，小兵直走斜吃人；早做易位藏国王，冲到底线变皇后！'
    },

    // 02 正常人常漏掉的规则
    blindspots: [
      {
        title: '王车易位（Castling）的 4 个隐藏条件！',
        tag: '🔥 90%人记不全',
        tagStyle: '',
        myth: '只要王和车中间没棋，随时都可以王车易位躲将军。',
        truth: '国王向车移动 2 格、车越过国王站它旁边，但必须同时满足 4 个条件：① <strong>王和这台车开局以来都没动过</strong>；② 中间没有其他棋子；③ <strong>国王当前没有被将军</strong>；④ 国王经过和落脚的格子<strong>不能正被对方攻击</strong>！',
        why: '易位是“提前筑墙躲进避难所”，不能等已经着火（被将军）或者穿过敌军火线时才逃跑！'
      },
      {
        title: '吃过路兵（En Passant）：只能立刻触发一次！',
        tag: '🔥 顶级冷门规则',
        tagStyle: '',
        myth: '小兵只有对方停在斜前方一格才能斜吃，对方连冲两格越过去我就没办法了。',
        truth: '当你的兵已经走到第 5 排（黑兵第 4 排），对手相邻列的小兵<strong>第一步连冲 2 格</strong>正好停在你身边时，你可以在<strong>紧接着的这一手</strong>斜着走过去吃掉它（就像它只走了 1 格一样）！注意：如果这步你不吃，以后就不能再补吃啦！',
        why: '这个规则专门防止小兵靠“第一步走两格”作弊偷溜过敌人的防线，就像趁你冲刺偷偷绊一脚！'
      },
      {
        title: '小兵升变：场上已经有皇后，还能再变第二个皇后！',
        tag: '🧒 孩子最惊喜',
        tagStyle: 'kid',
        myth: '小兵走到底线只能换回自己被吃掉的棋子，如果皇后还在场上就不能变皇后。',
        truth: '<strong>完全不受被吃棋子限制！</strong>哪怕你场上已经有一个皇后，小兵冲到底线依然可以再变出第 2 个、甚至第 3 个皇后（平时没备用皇后可以把吃掉的车倒扣过来当皇后用）！',
        why: '这也是为什么残局哪怕只多一个能冲到底线的“通路兵”，就能逆天翻盘！'
      },
      {
        title: '逼和（Stalemate）算平局，不是赢！（和中国象棋相反！）',
        tag: '⚡ 最容易气哭',
        tagStyle: 'warn',
        myth: '我把对手吃得只剩一个光杆国王，他一步合法棋都走不了了，我赢啦！',
        truth: '如果对方<strong>当前没有被将军</strong>，但轮到他走时<strong>没有任何一步合法棋可走</strong>，在国际象棋里叫<strong>逼和（平局）</strong>！你多出三个皇后也只能握手言和！',
        why: '残局围剿光杆国王时，每走一步一定要检查：“我是不是每次都在将军，或者给他留了一格能动？”千万别手滑送平局！'
      },
      {
        title: '小兵是“直着走、斜着吃”，前面有人反而走不动！',
        tag: '🧒 新手常走错',
        tagStyle: 'kid',
        myth: '小兵往前走 1 格，那迎面撞到敌人也能直接往前吃吧？',
        truth: '不行！小兵手里拿着两把斜向长矛：<strong>走路只能正前方（直走）</strong>，只要正前方有棋子就顶死了动弹不得；<strong>吃子只能吃左前方或右前方 1 格（斜吃）</strong>！',
        why: '正因为小兵直走被顶住、斜着互相保护，所以两排小兵顶在一起才形成了经典的“兵链战壕”！'
      },
      {
        title: '白后站白格、黑后站黑格，棋盘横竖放反全盘错！',
        tag: '⚡ 摆棋必查',
        tagStyle: 'warn',
        myth: '正方形棋盘四个方向看起来都一样，随便怎么放都行。',
        truth: '如果棋盘转错 90 度（右下角变成黑格），左右翼和王后位置全都会乱套。记住：<strong>White on Right（右下白格）</strong> + <strong>Queen on her own color（后站同色格）</strong>！',
        why: '只要养成摆棋前先瞄一眼右下角的习惯，一辈子都不会摆错棋盘！'
      }
    ],

    // 03 互动体验棋盘实验室
    lab: {
      title: '国际象棋走法 & 三大隐藏神技互动台',
      hint: '切换不同棋子或特殊神技，直接点击棋盘上的白棋试试走法（可以直接完成易位、吃过路兵和底线升变哦）！',
      presets: [
        {
          id: 'ch-castle',
          label: '👑 王车易位体验',
          title: '亲手试一试“王车易位（Castling）”！',
          desc: '现在白王（e1）和白车（h1、a1）都没动过，中间干干净净，国王也没被将军！点击<strong>白王 e1</strong>，看看左右两个标着蓝色<strong>“易位”</strong>的格子——点 g1（短易位）或 c1（长易位），国王和城堡会一瞬间神奇换位！',
          bullets: [
            '短易位（王翼）：王走 2 格到 g1，h1 车跳到 f1，最常用也最安全！',
            '长易位（后翼）：王走 2 格到 c1，a1 车跳到 d1。'
          ],
          selected: 'e1',
          meta: { castling: 'KQ' },
          pieces: {
            'e1': { color: 'w', type: 'K' },
            'h1': { color: 'w', type: 'R' },
            'a1': { color: 'w', type: 'R' },
            'f2': { color: 'w', type: 'P' },
            'g2': { color: 'w', type: 'P' },
            'h2': { color: 'w', type: 'P' },
            'e8': { color: 'b', type: 'K' },
            'a8': { color: 'b', type: 'R' }
          }
        },
        {
          id: 'ch-enpassant',
          label: '⚡ 吃过路兵体验',
          title: '亲手体验最神秘规则：“吃过路兵（En Passant）”！',
          desc: '假设上一手黑兵刚从 <strong>d7 一下子冲 2 格到 d5</strong>，正好停在白兵 e5 旁边！点一下<strong>白兵 e5</strong>，你会看到斜上方空格 d6 出现了红色的<strong>“过路兵”</strong>标记——点进去，白兵会斜跨到 d6，顺手把身边的黑兵 d5 绊倒吃掉！',
          bullets: [
            '记住：这个机会<strong>只在对手刚冲两格的紧接着下一手有效</strong>，错过就没啦！',
            '吃过路兵是国际象棋里唯一一种“落脚格里原本没敌人，却吃掉旁边敌人”的走法！'
          ],
          selected: 'e5',
          meta: { enPassant: 'd6' },
          pieces: {
            'e5': { color: 'w', type: 'P' },
            'd5': { color: 'b', type: 'P' },
            'e1': { color: 'w', type: 'K' },
            'e8': { color: 'b', type: 'K' }
          }
        },
        {
          id: 'ch-promo',
          label: '🌟 小兵底线升变',
          title: '草根逆袭：小兵冲到第 8 排瞬间变皇后！',
          desc: '白方小兵一路过关斩将已经冲到了 <strong>e7</strong>！点击白兵 e7，再点击前方标着<strong>“升变!”</strong>的 e8 格，亲眼看看小兵华丽变身成为全能大皇后！',
          bullets: [
            '99% 的情况选升变成<strong>皇后（9分）</strong>，哪怕你场上已经有一个皇后也完全可以！',
            '少数特殊局面为了避免逼和或立即马将军，也可以选升变成车、象或骑士（低升变）。'
          ],
          selected: 'e7',
          meta: {},
          pieces: {
            'e7': { color: 'w', type: 'P' },
            'd1': { color: 'w', type: 'Q' },
            'e1': { color: 'w', type: 'K' },
            'a8': { color: 'b', type: 'K' }
          }
        },
        {
          id: 'ch-knight-queen',
          label: '🐴 骑士跳子 vs 👑 皇后全能',
          title: '对比感受：会飞檐走壁的骑士 & 八方通吃的皇后',
          desc: '点击中央的<strong>白骑士（c4）</strong>，它周围围满了棋子却照样能直接飞跃过去（绝不蹩马腿！）；再点一下<strong>白皇后（f4）</strong>，看看她像太阳一样向横、竖、斜 8 个方向射出的恐怖火力网！',
          bullets: [
            '骑士每跳一步，脚下的格子颜色一定会从<strong>白变黑</strong>或<strong>黑变白</strong>！',
            '记住：别因为皇后厉害就开局一个人冲太前面，被对手的小兵小马轮流追着打会很惨！'
          ],
          selected: 'c4',
          meta: {},
          pieces: {
            'c4': { color: 'w', type: 'N' },
            'c5': { color: 'w', type: 'P' },
            'd4': { color: 'b', type: 'P' },
            'b4': { color: 'b', type: 'P' },
            'c3': { color: 'w', type: 'P' },
            'f4': { color: 'w', type: 'Q' },
            'e1': { color: 'w', type: 'K' },
            'e8': { color: 'b', type: 'K' }
          }
        },
        {
          id: 'ch-stalemate',
          label: '🤝 逼和（陷阱警告！）',
          title: '警钟长鸣：千万别把必胜棋走成“逼和”！',
          desc: '看看这个局面：黑方只剩角落里的孤王 a8，白方有国王和皇后。现在轮到黑棋走——点一下<strong>黑王 a8</strong>看看！黑王<strong>现在并没有被将军</strong>，但周围三个红叉全被白后和白王封死了，无合法棋可走 → <strong>裁判宣布：平局（逼和）！</strong>',
          bullets: [
            '如果刚才白后不走 c7，而是走到 b7 或 a7 贴脸将军，就是稳稳的将杀获胜！',
            '这和中国象棋的“困毙算赢”<strong>完全相反</strong>，千万记牢！'
          ],
          selected: 'a8',
          meta: {},
          pieces: {
            'a8': { color: 'b', type: 'K' },
            'c7': { color: 'w', type: 'Q' },
            'b6': { color: 'w', type: 'K' }
          }
        },
        {
          id: 'ch-full',
          label: '🪵 标准开局全盘试走',
          title: '标准 32 子摆法（右下白格 h1，白后站白格 d1！）',
          desc: '点击任意白兵（注意第一步能选走 1 格或 2 格！）或两匹白骑士（开局唯一能直接跳出来的两个大子！），感受标准国际象棋第一步。',
          bullets: [
            '看看最右下角 h1 是不是浅色白格？再看 d1 白后是不是稳稳站在白格里？',
            '开局最推荐第一步：把国王前面的兵推两格（<strong>e2 → e4</strong>）或皇后前面的兵推两格（<strong>d2 → d4</strong>）！'
          ],
          selected: 'e2',
          meta: { castling: 'KQkq' },
          pieces: standardChessSetup()
        }
      ]
    },

    // 04 三阶段系统玩法 + 演示
    phases: [
      {
        step: 'PHASE 01 · 开局（前 8~10 回合）',
        title: '黄金四原则，步步都是好棋',
        goal: '🎯 目标：占领中心 4 格、快速派出马和象、尽早王车易位！',
        points: [
          '<strong>① 占领中心（e4/d4/e5/d5）</strong>：棋盘正中间 4 格就像十字路口制高点，先推中心兵站稳脚跟！',
          '<strong>② 快出轻子（先马后象）</strong>：尽量在前 6 步把两匹马和两个象都派到中间参与战斗，别重复走同一个棋子！',
          '<strong>③ 尽早王车易位</strong>：把国王藏到角落 3 个小兵后面，同时把城堡连上线！',
          '<strong>④ 别过早乱冲皇后</strong>：开局太早把皇后冲出去，会被对手的马、象、兵一边追着打一边免费出子！'
        ]
      },
      {
        step: 'PHASE 02 · 中盘（4 大必杀战术）',
        title: '用战术组合白赚对手的棋子',
        goal: '🎯 目标：不再盲目乱换子，学会用“捉双、牵制、串击、闪击”以小博大！',
        points: [
          '<strong>捉双（Fork）</strong>：一颗棋同时攻击对方两颗大子（骑士最擅长“皇家捉双”同时咬国王和皇后！）。',
          '<strong>牵制（Pin）</strong>：用象、车或皇后把敌方一颗子钉死在国王/皇后前面，让它像被施了定身术不敢动！',
          '<strong>串击（Skewer）</strong>：先攻击价值更高的大子（如国王），逼它躲开后吃掉藏在它身后的车或后！',
          '<strong>保护好“无根子”</strong>：随时检查自己有没有孤零零没人保护的棋子，防止被对手顺手牵羊！'
        ]
      },
      {
        step: 'PHASE 03 · 残局（国王变战士 & 升变）',
        title: '国王勇敢上前，护送小兵升变！',
        goal: '🎯 目标：激活国王 + 推通路兵冲底线 + 用楼梯杀将杀！',
        points: [
          '<strong>残局国王不再怕危险</strong>：双方皇后换掉后，国王要勇敢走到棋盘中心帮小兵开路、抢吃对手小兵！',
          '<strong>制造“通路兵”</strong>：前面和左右相邻列都没对手小兵阻拦的小兵叫通路兵，护送它冲到第 8 排变皇后就能赢！',
          '<strong>记牢“双车楼梯杀”</strong>：像中国象棋双车错一样，两台车一步步把敌王逼到底线将杀，同时<strong>时刻小心别走成逼和！</strong>'
        ]
      }
    ],
    playbooks: [
      {
        id: 'ch-italian',
        label: '🌟 最推荐开局：意大利开局',
        title: '完美示范开局黄金四原则！7 步学会大师级起手',
        summary: '不知第一步怎么下？把这套“占中心 → 出马 → 出象 → 王车易位”背下来，无论和谁下开局都不吃亏！',
        steps: [
          {
            label: '标准开局',
            note: '白棋先走。记住目标：<strong>占中心、出马象、早易位、不动皇后</strong>！',
            pieces: standardChessSetup()
          },
          {
            label: '1. e4（白抢中心！）',
            note: '白兵直接推进两格到 <strong>e4</strong>！一举三得：占领正中心 + 打开白格象的斜线 + 打开皇后的通道！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4']]),
            lastMove: ['e2', 'e4'],
            arrows: [{ from: 'e2', to: 'e4', color: '#3b82f6' }]
          },
          {
            label: '1... e5（黑抢中心）',
            note: '黑棋立刻针锋相对推进 <strong>e5</strong>，不让白棋独霸棋盘正中央！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5']]),
            lastMove: ['e7', 'e5'],
            arrows: [{ from: 'e7', to: 'e5', color: '#f59e0b' }]
          },
          {
            label: '2. Nf3（出马兼进攻！）',
            note: '白骑士跳到 <strong>f3</strong>！好在哪里？一方面把大子派到中心附近，另一方面直接瞄准黑兵 e5，逼黑棋应战！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3']]),
            lastMove: ['g1', 'f3'],
            arrows: [{ from: 'g1', to: 'f3', color: '#3b82f6' }, { from: 'f3', to: 'e5', color: '#ef4444' }]
          },
          {
            label: '2... Nc6（出马兼防守！）',
            note: '黑骑士跳到 <strong>c6</strong>！既派出了新战士，又稳稳保护了 e5 兵，一举两得！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6']]),
            lastMove: ['b8', 'c6'],
            arrows: [{ from: 'b8', to: 'c6', color: '#f59e0b' }]
          },
          {
            label: '3. Bc4（意大利象！）',
            note: '白格象滑到 <strong>c4</strong>，整条斜线直指黑方最脆弱的 <strong>f7 格</strong>（开局时 f7 只有黑王一个人看守）！这就是著名的<strong>意大利开局</strong>！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6'], ['f1', 'c4']]),
            lastMove: ['f1', 'c4'],
            arrows: [{ from: 'f1', to: 'c4', color: '#3b82f6' }, { from: 'c4', to: 'f7', color: '#ef4444' }]
          },
          {
            label: '3... Bc5（黑也出象）',
            note: '黑棋同样派出黑格象到 <strong>c5</strong> 控制中心斜线，准备王车易位！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6'], ['f1', 'c4'], ['f8', 'c5']]),
            lastMove: ['f8', 'c5'],
            arrows: [{ from: 'f8', to: 'c5', color: '#f59e0b' }]
          },
          {
            label: '4. O-O（完美王车易位！）',
            note: '才第 4 步，白棋已经完成<strong>王车易位</strong>！国王躲在 3 个小兵的温暖城堡里，白车来到中心 f1 准备参战——这就是标准教科书级开局！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6'], ['f1', 'c4'], ['f8', 'c5'], ['e1', 'g1', { rookFrom: 'h1', rookTo: 'f1' }]]),
            lastMove: ['e1', 'g1'],
            arrows: [{ from: 'e1', to: 'g1', color: '#10b981' }, { from: 'h1', to: 'f1', color: '#10b981' }]
          }
        ]
      },
      {
        id: 'ch-anti-scholar',
        label: '🛡️ 新手必防：粉碎“四步学者杀”',
        title: '对手开局就出皇后偷袭？4 招冷静反杀“学者杀”！',
        summary: '学校里和网上新手最爱用“四步将杀（学者杀）”欺负萌新！看懂这套化解套路，以后对手一敢早出皇后，你就能追着他皇后满场打！',
        steps: [
          {
            label: '1. e4 e5',
            note: '双方正常抢占中心。接下来看看爱偷袭的对手怎么早早派出皇后！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5']])
          },
          {
            label: '2. Qh5?!（警报！白后偷袭）',
            note: '白皇后第 2 步就跑到 h5，同时瞄准 <strong>e5 兵</strong> 和 <strong>f7 弱点</strong>！千万别慌，也<strong>千万别马上推 g6</strong>（不然白后直接 Qxe5+ 吃兵又吃车）！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5'], ['d1', 'h5']]),
            lastMove: ['d1', 'h5'],
            arrows: [{ from: 'h5', to: 'e5', color: '#ef4444' }, { from: 'h5', to: 'f7', color: '#ef4444' }]
          },
          {
            label: '2... Nc6!（第一步：冷静护兵）',
            note: '黑棋先跳马 <strong>Nc6</strong>！稳稳保住 e5 兵，不让白皇后占到任何便宜，顺便派出了一匹好马！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5'], ['d1', 'h5'], ['b8', 'c6']]),
            lastMove: ['b8', 'c6'],
            arrows: [{ from: 'c6', to: 'e5', color: '#10b981' }]
          },
          {
            label: '3. Bc4（威胁下一步 Qxf7#！）',
            note: '白棋派出 c4 象，联手白皇后瞄准 f7！如果黑棋大意乱走，下一步白后吃 f7 就瞬间“四步绝杀”了！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5'], ['d1', 'h5'], ['b8', 'c6'], ['f1', 'c4']]),
            lastMove: ['f1', 'c4'],
            marks: [{ sq: 'f7', color: '#ef4444', fill: 'rgba(239,68,68,0.28)', pulse: true }]
          },
          {
            label: '3... g6!（第二步：推兵赶皇后！）',
            note: '现在 e5 已经有骑士保护啦！黑棋果断推 <strong>g6</strong>，既切断了白皇后去 f7 的路线，还逼得大皇后必须灰溜溜逃跑！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5'], ['d1', 'h5'], ['b8', 'c6'], ['f1', 'c4'], ['g7', 'g6']]),
            lastMove: ['g7', 'g6'],
            arrows: [{ from: 'g6', to: 'h5', color: '#10b981' }]
          },
          {
            label: '4. Qf3 Nf6!（第三步：彻底锁死！）',
            note: '白皇后退到 f3 还不死心想瞄准 f7？黑棋轻轻一跳 <strong>Nf6</strong> 挡在通道上！偷袭彻底破产：黑棋两匹马都出动了，白棋只有皇后白跑了两步！',
            pieces: applyMoves(standardChessSetup(), [['e2', 'e4'], ['e7', 'e5'], ['d1', 'h5'], ['b8', 'c6'], ['f1', 'c4'], ['g7', 'g6'], ['h5', 'f3'], ['g8', 'f6']]),
            lastMove: ['g8', 'f6'],
            arrows: [{ from: 'g8', to: 'f6', color: '#10b981' }]
          }
        ]
      },
      {
        id: 'ch-opera-game',
        label: '🏆 世界第一名局：歌剧院对局（1858）',
        title: '保罗·莫菲经典 17 步名局：什么是“快出子 + 惊天弃皇后绝杀”！',
        summary: '1858 年巴黎歌剧院包厢里下出的全史最经典教学名局！白棋用极致的出子速度压得黑棋喘不过气，最后竟然故意送掉大皇后完成绝杀，孩子看了都会欢呼！',
        steps: (() => {
          const m = [
            ['e2', 'e4'], ['e7', 'e5'],
            ['g1', 'f3'], ['d7', 'd6'],
            ['d2', 'd4'], ['c8', 'g4'],
            ['d4', 'e5'], ['g4', 'f3'],
            ['d1', 'f3'], ['d6', 'e5'],
            ['f1', 'c4'], ['g8', 'f6'],
            ['f3', 'b3'], ['d8', 'e7'],
            ['b1', 'c3'], ['c7', 'c6'],
            ['c1', 'g5'], ['b7', 'b5'],
            ['c3', 'b5'], ['c6', 'b5'],
            ['c4', 'b5'], ['b8', 'd7'],
            ['e1', 'c1', { rookFrom: 'a1', rookTo: 'd1' }], ['a8', 'd8'],
            ['d1', 'd7'], ['d8', 'd7'],
            ['h1', 'd1'], ['e7', 'e6'],
            ['b5', 'd7'], ['f6', 'd7'],
            ['b3', 'b8'], ['d7', 'b8'],
            ['d1', 'd8']
          ];
          const at = (k) => applyMoves(standardChessSetup(), m.slice(0, k));
          return [
            {
              label: '1~5 回合：白棋飞快抢中心与出子',
              note: '经过 1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5：黑棋过早用象换掉了白马，白皇后顺势出动控制中路！',
              pieces: at(10),
              lastMove: ['d6', 'e5']
            },
            {
              label: '6. Bc4 Nf6 7. Qb3!（一招捉双！）',
              note: '白棋先出象瞄准 f7，紧接着白后走 <strong>Qb3</strong>，同时瞄准 f7（绝杀威胁）和 b7 兵！黑棋只能被迫用皇后走到 e7 护 f7，却顺手把自己 f8 象彻底堵死在家里！',
              pieces: at(14),
              lastMove: ['d8', 'e7'],
              arrows: [{ from: 'b3', to: 'f7', color: '#ef4444' }, { from: 'b3', to: 'b7', color: '#f59e0b' }]
            },
            {
              label: '8~9 回合：不贪吃小兵，继续快出子！',
              note: '莫菲根本懒得去吃 b7 小兵，直接 <strong>8.Nc3 c6 9.Bg5 b5?</strong>！白棋所有轻子全出来了，黑王还傻傻停在正中央没易位！',
              pieces: at(18),
              lastMove: ['b7', 'b5'],
              arrows: [{ from: 'c1', to: 'g5', color: '#3b82f6' }]
            },
            {
              label: '10. Nxb5!!（第一波弃马爆破！）',
              note: '黑棋以为推 b5 能赶走白象？莫菲直接<strong>弃掉骑士吃掉 b5 兵</strong>！黑兵反吃后，白象 Bxb5+ 将军，顺势把黑马钉死（牵制）在 d7 格动弹不得！',
              pieces: at(22),
              lastMove: ['b8', 'd7'],
              arrows: [{ from: 'b5', to: 'e8', color: '#ef4444' }]
            },
            {
              label: '12. O-O-O!（长易位把大车派上前线！）',
              note: '白棋一步<strong>后翼长易位（O-O-O）</strong>！不仅保护了白王，还把 a1 大车瞬间开到 d1 竖线上，对着被牵制的黑马 d7 狂轰滥炸！',
              pieces: at(24),
              lastMove: ['a8', 'd8'],
              arrows: [{ from: 'd1', to: 'd7', color: '#ef4444' }]
            },
            {
              label: '13. Rxd7!! Rxd7 14. Rd1!（弃车换双牵制！）',
              note: '白车直接硬吃 d7 黑马！黑车吃回来后，白棋把另一台大车 h1 补到 d1——此时黑车 d7 被死死钉在黑王前面，黑方右翼两颗子从头到尾都没出过门！',
              pieces: at(28),
              lastMove: ['e7', 'e6'],
              arrows: [{ from: 'd1', to: 'd7', color: '#ef4444' }]
            },
            {
              label: '16. Qb8+!!（载入史册的惊天弃皇后！）',
              note: '15.Bxd7+ Nxd7 后，全场最震撼的一步来了——白皇后直接冲进虎口 <strong>Qb8+!!</strong> 主动把 9 分大皇后送给黑马吃！为什么？为了把看守 d8 格的唯一黑马引走！',
              pieces: at(31),
              lastMove: ['b3', 'b8'],
              marks: [{ sq: 'b8', color: '#f59e0b', fill: 'rgba(245,158,11,0.32)', pulse: true }],
              arrows: [{ from: 'b3', to: 'b8', color: '#f59e0b' }]
            },
            {
              label: '16... Nxb8 17. Rd8#（绝世歌剧院杀！）',
              note: '黑马别无选择吃掉白皇后，d8 通道瞬间洞开！白车长驱直入 <strong>17. Rd8#</strong>，有 g5 白象远程保护，黑王无路可逃！记住这场名局教给我们的真理：<strong>出子快 + 协作好，胜过一切贪吃！</strong>',
              pieces: at(33),
              lastMove: ['d1', 'd8'],
              arrows: [{ from: 'd1', to: 'd8', color: '#10b981' }, { from: 'g5', to: 'd8', color: '#3b82f6' }]
            }
          ];
        })()
      },
      {
        id: 'ch-fried-liver',
        label: '🔥 经典进攻：煎肝进攻（瞄准 f7！）',
        title: '新手最爱学的超刺激快攻：双马防御“煎肝攻击”！',
        summary: '名字听起来就让人流口水（意大利语 Fegatello）！白棋联手骑士和主教突袭黑方最薄弱的 f7，甚至敢弃马把黑王拖到棋盘中央晒太阳！',
        steps: (() => {
          const m = [
            ['e2', 'e4'], ['e7', 'e5'],
            ['g1', 'f3'], ['b8', 'c6'],
            ['f1', 'c4'], ['g8', 'f6'],
            ['f3', 'g5'], ['d7', 'd5'],
            ['e4', 'd5'], ['f6', 'd5'],
            ['g5', 'f7'], ['e8', 'f7'],
            ['d1', 'f3']
          ];
          const at = (k) => applyMoves(standardChessSetup(), m.slice(0, k));
          return [
            {
              label: '1~3 回合：双马防御',
              note: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6。黑棋第 3 步没有出象，而是选择跳马 Nf6 攻击白兵 e4。',
              pieces: at(6),
              lastMove: ['g8', 'f6']
            },
            {
              label: '4. Ng5!（马象联手瞄准 f7！）',
              note: '白骑士突然前冲 <strong>Ng5</strong>！现在白马（g5）和白象（c4）两双眼睛同时死死盯着只有黑王看守的 <strong>f7 格</strong>！',
              pieces: at(7),
              lastMove: ['f3', 'g5'],
              marks: [{ sq: 'f7', color: '#ef4444', fill: 'rgba(239,68,68,0.28)', pulse: true }],
              arrows: [{ from: 'g5', to: 'f7', color: '#ef4444' }, { from: 'c4', to: 'f7', color: '#ef4444' }]
            },
            {
              label: '4... d5 5. exd5 Nxd5?（黑棋踩进大陷阱！）',
              note: '黑棋推 d5 挡住白象斜线是唯一正招；白兵吃掉 d5 后，黑棋如果贪心地用马直接吃回 d5（正确应走 Na5），就正好撞上了<strong>煎肝大炮</strong>！',
              pieces: at(10),
              lastMove: ['f6', 'd5']
            },
            {
              label: '6. Nxf7!!（煎肝弃马炸开皇宫！）',
              note: '白马直接吃掉 f7，同时捉住黑皇后 d8 和黑车 h8！黑王只能被迫亲手吃掉白马，把自己暴露在光天化日之下！',
              pieces: at(12),
              lastMove: ['e8', 'f7'],
              arrows: [{ from: 'g5', to: 'f7', color: '#f59e0b' }]
            },
            {
              label: '7. Qf3+!（捉双将军！把黑王拖出来打！）',
              note: '白皇后立刻冲到 <strong>f3 将军</strong>，同时联手 c4 象一起猛攻中间那匹失去保护的 d5 黑马！黑王无论退还是上前，白棋攻势如潮水般涌来！',
              pieces: at(13),
              lastMove: ['d1', 'f3'],
              arrows: [{ from: 'f3', to: 'f7', color: '#ef4444' }, { from: 'f3', to: 'd5', color: '#10b981' }, { from: 'c4', to: 'd5', color: '#10b981' }]
            }
          ];
        })()
      },
      {
        id: 'ch-tactics-trio',
        label: '📌 三大核心战术：牵制 · 串击 · 闪击',
        title: '除了捉双，国际象棋还有哪 3 个天天能用到的白赚棋子大招？',
        summary: '点开这 3 步示范，一眼看透国际象棋最核心的三大组合战术——学会它们，对手的皇后和大车经常白白送进你兜里！',
        steps: [
          {
            label: '战术①：绝对牵制（Pin）——定身术！',
            note: '看白象 b5 沿着斜线盯着黑马 c6 和它身后的黑王 e8！黑马 c6 就像中了定身术<strong>一步也不能动</strong>（移开就送王犯规！）。白棋下一步直接派兵或大子围殴这匹冻僵的黑马！',
            pieces: { 'e8': { color: 'b', type: 'K' }, 'c6': { color: 'b', type: 'N' }, 'b5': { color: 'w', type: 'B' }, 'e1': { color: 'w', type: 'K' } },
            marks: [{ sq: 'c6', color: '#ef4444', fill: 'rgba(239,68,68,0.28)', pulse: true }],
            arrows: [{ from: 'b5', to: 'e8', color: '#ef4444' }]
          },
          {
            label: '战术②：串击（Skewer）——穿糖葫芦！',
            note: '串击正好是“反过来的牵制”！白车直接冲到 <strong>a8 将军黑王 e8</strong>，黑王不得不躲开，结果暴露了藏在它身后同排的 <strong>黑皇后 h8</strong>——下一步白车直接白吃黑皇后！',
            pieces: { 'e8': { color: 'b', type: 'K' }, 'h8': { color: 'b', type: 'Q' }, 'a8': { color: 'w', type: 'R' }, 'e1': { color: 'w', type: 'K' } },
            lastMove: ['a1', 'a8'],
            arrows: [{ from: 'a8', to: 'e8', color: '#ef4444' }, { from: 'e8', to: 'h8', color: '#f59e0b' }]
          },
          {
            label: '战术③：闪击（Discovered Attack）——掀开帘子放大炮！',
            note: '原本白象 e4 挡在白车 e1 和黑皇后 e8 中间。现在白象突然飞到 <strong>h7 将军黑王 g8</strong>！黑王必须先应付白象将军，同时白车 e1 的炮口突然掀开，下一手白吃掉无处可逃的黑皇后 e8！',
            pieces: { 'g8': { color: 'b', type: 'K' }, 'e8': { color: 'b', type: 'Q' }, 'h7': { color: 'w', type: 'B' }, 'e1': { color: 'w', type: 'R' }, 'g1': { color: 'w', type: 'K' } },
            lastMove: ['e4', 'h7'],
            arrows: [{ from: 'e4', to: 'h7', color: '#3b82f6' }, { from: 'e1', to: 'e8', color: '#10b981' }]
          }
        ]
      }
    ],

    // 04.5 常用专有词与行话图鉴
    glossary: [
      {
        term: '捉双（Fork）',
        sub: 'Fork · 一石二鸟',
        cat: '战术招式',
        plain: '用一颗棋子同时攻击对方两颗（或更多）高价值棋子，对手一次只能救一个！',
        metaphor: '像一把两齿叉子同时叉住两块牛排，骑士最擅长同时叉住国王和皇后！',
        diagram: { type: 'chess', n: 4, pieces: [{ r: 0, c: 0, color: 'b', type: 'K' }, { r: 0, c: 2, color: 'b', type: 'Q' }, { r: 2, c: 1, color: 'w', type: 'N' }], arrows: [{ from: [2, 1], to: [0, 0], color: '#ef4444' }, { from: [2, 1], to: [0, 2], color: '#ef4444' }] }
      },
      {
        term: '牵制（Pin）',
        sub: 'Pin · 定身大法',
        cat: '战术招式',
        plain: '长程子（车/象/后）把敌方一颗弱子钉在它背后的国王或皇后前面，让弱子不敢动！',
        metaphor: '像拿一根大头针把小纸条钉在墙上，只要背后是国王就彻底动弹不得！',
        diagram: { type: 'chess', n: 4, pieces: [{ r: 0, c: 3, color: 'b', type: 'K' }, { r: 1, c: 2, color: 'b', type: 'N' }, { r: 3, c: 0, color: 'w', type: 'B' }], arrows: [{ from: [3, 0], to: [0, 3], color: '#ef4444' }] }
      },
      {
        term: '串击（Skewer）',
        sub: 'Skewer · 穿糖葫芦',
        cat: '战术招式',
        plain: '先攻击排在前面的大子（如国王），逼它闪开后吃掉藏在它身后的大车或皇后！',
        metaphor: '拿烤串签子一箭穿心，前面大哥一闪身，后面二哥直接遭殃！',
        diagram: { type: 'chess', n: 4, pieces: [{ r: 1, c: 0, color: 'w', type: 'R' }, { r: 1, c: 2, color: 'b', type: 'K' }, { r: 1, c: 3, color: 'b', type: 'Q' }], arrows: [{ from: [1, 0], to: [1, 3], color: '#f59e0b' }] }
      },
      {
        term: '闪击 / 闪将',
        sub: 'Discovered Attack · 暗箭难防',
        cat: '战术招式',
        plain: '移开前面一颗棋子，瞬间让藏在它身后的车、象或后露出火力攻击敌人！',
        metaphor: '前面的人突然闪身让开，背后藏着的大炮瞬间开火，最容易同时吃两份！',
        diagram: { type: 'chess', n: 4, pieces: [{ r: 0, c: 1, color: 'b', type: 'Q' }, { r: 3, c: 1, color: 'w', type: 'R' }, { r: 1, c: 3, color: 'w', type: 'B' }], arrows: [{ from: [2, 1], to: [1, 3], color: '#3b82f6' }, { from: [3, 1], to: [0, 1], color: '#10b981' }] }
      },
      {
        term: '王车易位（Castling）',
        sub: 'O-O / O-O-O · 双子换位',
        cat: '特殊规则',
        plain: '一回合内国王向车走 2 格、车越过国王站旁边。短易位记作 O-O，长易位记作 O-O-O！',
        metaphor: '国王躲进温暖的小城堡，同时把强壮的城塔派到战场正中央！',
        diagram: { type: 'chess', n: 4, pieces: [{ r: 2, c: 0, color: 'w', type: 'K' }, { r: 2, c: 3, color: 'w', type: 'R' }], arrows: [{ from: [2, 0], to: [2, 2], color: '#10b981' }, { from: [2, 3], to: [2, 1], color: '#3b82f6' }] }
      },
      {
        term: '吃过路兵',
        sub: 'En Passant · 趁你冲刺绊一脚',
        cat: '特殊规则',
        plain: '对方小兵第一步连冲 2 格停在你兵旁边时，你下一手立刻可以斜跨到它身后格把它吃掉！',
        metaphor: '专门治“连跳两格想偷溜”的小兵，记住只有紧接着的那一手有效！',
        diagram: { type: 'chess', n: 4, pieces: [{ r: 2, c: 1, color: 'w', type: 'P' }, { r: 2, c: 2, color: 'b', type: 'P' }], marks: [{ r: 1, c: 2, color: '#ef4444' }], arrows: [{ from: [2, 1], to: [1, 2], color: '#ef4444' }] }
      },
      {
        term: '底线升变',
        sub: 'Promotion · 小兵逆袭',
        cat: '特殊规则',
        plain: '小兵一路走到对方底线（第 8 / 第 1 排），立刻变身成皇后（或车/象/马）！',
        metaphor: '像小蝌蚪游到终点变身超级英雄，场上已有皇后也能再变第二个！',
        diagram: { type: 'chess', n: 4, pieces: [{ r: 1, c: 1, color: 'w', type: 'P' }, { r: 0, c: 1, color: 'w', type: 'Q' }], arrows: [{ from: [1, 1], to: [0, 1], color: '#f59e0b' }] }
      },
      {
        term: '通路兵（Passed Pawn）',
        sub: 'Passed Pawn · 残局之王',
        cat: '战略概念',
        plain: '正前方和左右相邻两列都没有任何对手小兵阻拦的小兵，一路畅通直奔升变！',
        metaphor: '已经甩开所有防守球员的单刀前锋，对手必须派大将回防才能拦住它！',
        diagram: { type: 'chess', n: 4, pieces: [{ r: 2, c: 2, color: 'w', type: 'P' }, { r: 1, c: 0, color: 'b', type: 'P' }], arrows: [{ from: [2, 2], to: [0, 2], color: '#10b981' }] }
      },
      {
        term: '呼吸窗（Luft）',
        sub: 'Luft · 防底线杀神器',
        cat: '战略概念',
        plain: '易位后把国王前面的边兵往前推 1 格（如 h2→h3），给国王留出一个逃生出口！',
        metaphor: '给国王的小房子开一扇逃生小窗，再也不怕被对手大车一招“走廊底线杀”闷死！',
        diagram: { type: 'chess', n: 4, pieces: [{ r: 3, c: 2, color: 'w', type: 'K' }, { r: 2, c: 1, color: 'w', type: 'P' }, { r: 2, c: 2, color: 'w', type: 'P' }, { r: 1, c: 3, color: 'w', type: 'P' }], marks: [{ r: 2, c: 3, color: '#10b981' }] }
      },
      {
        term: '逼和（Stalemate）',
        sub: 'Stalemate · 煮熟鸭子飞了',
        cat: '特殊规则',
        plain: '没被将军，但轮到走棋的一方一步合法棋都走不了——国际象棋判平局！',
        metaphor: '和象棋“困毙算输”刚好相反！残局领先很多时千万别手滑送平局！',
        diagram: { type: 'chess', n: 4, pieces: [{ r: 0, c: 0, color: 'b', type: 'K' }, { r: 1, c: 2, color: 'w', type: 'Q' }, { r: 2, c: 1, color: 'w', type: 'K' }], marks: [{ r: 0, c: 1, color: '#ef4444' }, { r: 1, c: 0, color: '#ef4444' }] }
      }
    ],

    // 05 实用技巧
    threeQuestions: [
      { q: '对手刚才那一步，是在威胁吃我、将军还是设陷阱？', detail: '比如看到对手把象架到 c4、皇后冲到 h5，立刻警觉 f7 弱点！先识破对手意图再出招！' },
      { q: '有没有“将军、吃子、威胁”这三大强手？', detail: '高手算棋永远按顺序查 CCA：<strong>Checks（将军）→ Captures（吃子）→ Attacks（进攻）</strong>，最容易一眼发现绝杀或白赚大子！' },
      { q: '我走完这步，我的棋子站在那安全吗？', detail: '用“数保护法”检查：盯着那个格子的对手有几个？我方保护它的有几个？别白白把大子送进敌人口袋！' }
    ],
    habits: [
      {
        title: '坏习惯 1：开局第 2 步就把皇后冲出去满场追人',
        bad: '❌ 随手乱下：觉得皇后最强，一开局就单枪匹马冲过去乱吃小兵，结果被对手的马象兵轮流追着赶，自己其他子全没出。',
        good: '✅ 系统思路：皇后是“终极王牌”，等马、象先占好位置、国王易位安全后，再让皇后登场收割！'
      },
      {
        title: '坏习惯 2：把马跳到棋盘最边缘（a/h 列）',
        bad: '❌ 随手乱下：把骑士跳到边角 a3 或 h3，结果它只能控制 3~4 个格子（放在中心能控制 8 个格子！）。',
        good: '✅ 系统思路：国际象棋名言<strong>“骑士在边，威力减半（A knight on the rim is dim）”</strong>，尽量让骑士跳向中心！'
      },
      {
        title: '坏习惯 3：把国王裸奔在正中央一直不易位',
        bad: '❌ 随手乱下：中间兵都换光了，国王还呆在 e1 正中间当活靶子，被对手大车直接一枪穿心。',
        good: '✅ 系统思路：前 10 步内尽量完成王车易位！早易位 = 给国王盖好防空洞 + 免费派出一台大车！'
      },
      {
        title: '坏习惯 4：赢太多时胡乱围国王，手滑送出“逼和”',
        bad: '❌ 随手乱下：多出两个皇后太兴奋，随手走一步没将军、却把对方光杆国王所有路都堵死，煮熟的鸭子变成平局！',
        good: '✅ 系统思路：残局最后几步，要么<strong>每一步都保持“将军”</strong>，要么亲眼数一遍对方国王是不是还有一格能动！'
      }
    ],

    // 06 互动棋盘闯关（4关）
    puzzles: [
      {
        id: 'ch-p1',
        title: '第 1 关：走廊杀！最经典的底线一步绝杀',
        stars: '⭐',
        turnLabel: '白棋先走，一步将杀！',
        prompt: '黑王躲在自己三个小兵后面，以为盖了一堵安全墙——其实却把自己锁进了<strong>没留窗户的死胡同</strong>！用你的白车一剑封喉！',
        meta: {},
        pieces: {
          'g8': { color: 'b', type: 'K' },
          'f7': { color: 'b', type: 'P' },
          'g7': { color: 'b', type: 'P' },
          'h7': { color: 'b', type: 'P' },
          'd1': { color: 'w', type: 'R' },
          'g1': { color: 'w', type: 'K' },
          'f2': { color: 'w', type: 'P' },
          'g2': { color: 'w', type: 'P' },
          'h2': { color: 'w', type: 'P' }
        },
        solutions: [{ from: 'd1', to: 'd8' }],
        hint: '点一下白车 d1，看看一路直冲到对方最顶上的第 8 排会发生什么？',
        hintFrom: 'd1',
        hintTo: 'd8',
        successText: '💥 完美“底线杀（Back-Rank Mate）”！黑王前面被自家三个小兵堵死无路可逃！顺便记住防守秘诀：中局时顺手把边兵推一格（h7→h6），给国王留扇“呼吸窗”！',
        wrongText: '这步还没将杀黑王哦！想想怎么利用白车直冲底线的超长射程？'
      },
      {
        id: 'ch-p2',
        title: '第 2 关：王后贴脸杀！有队友罩着就不怕被吃',
        stars: '⭐⭐',
        turnLabel: '白棋先走，一步将杀！',
        prompt: '白格象（c4）和白皇后（f3）正联手盯着黑方最脆弱的 <strong>f7 格</strong>！快把皇后派上去完成经典的“贴脸绝杀”——因为有象保护，黑王根本不敢吃皇后！',
        meta: {},
        pieces: {
          'e8': { color: 'b', type: 'K' },
          'd8': { color: 'b', type: 'Q' },
          'f8': { color: 'b', type: 'B' },
          'd7': { color: 'b', type: 'P' },
          'e5': { color: 'b', type: 'P' },
          'f7': { color: 'b', type: 'P' },
          'c6': { color: 'b', type: 'N' },
          'e1': { color: 'w', type: 'K' },
          'f3': { color: 'w', type: 'Q' },
          'c4': { color: 'w', type: 'B' },
          'e4': { color: 'w', type: 'P' }
        },
        solutions: [{ from: 'f3', to: 'f7' }],
        hint: '用白皇后（f3）直接吃掉黑王斜前方的黑兵 f7！别用象吃，用象吃黑王能逃到 e7！',
        hintFrom: 'f3',
        hintTo: 'f7',
        successText: '👑 漂亮绝杀（Qxf7#）！白后贴脸封死了黑王所有逃生格，白格象在远处牢牢保护着白后让黑王不敢碰——这就是大名鼎鼎的“学者杀”终结技！',
        wrongText: '提示：要让白皇后亲自冲到 f7 贴脸将军，白格象留在 c4 远程当保镖！'
      },
      {
        id: 'ch-p3',
        title: '第 3 关：骑士“皇家捉双”！一跳同时咬住王和后',
        stars: '⭐⭐⭐',
        turnLabel: '白棋先走，赢下黑方大皇后！',
        prompt: '白棋只剩一匹骑士，对面却还有可怕的黑皇后！但黑王（e8）和黑后（g8）站位太不小心了——找出一个神奇的格子，让白马一跳同时<strong>将军黑王 + 攻击黑后</strong>！',
        meta: {},
        pieces: {
          'e8': { color: 'b', type: 'K' },
          'g8': { color: 'b', type: 'Q' },
          'a7': { color: 'b', type: 'P' },
          'b7': { color: 'b', type: 'P' },
          'h7': { color: 'b', type: 'P' },
          'e4': { color: 'w', type: 'N' },
          'e1': { color: 'w', type: 'K' }
        },
        solutions: [{ from: 'e4', to: 'f6' }],
        hint: '点击白骑士 e4，看看它能跳的格子里，哪个格子正好在黑王 e8 和黑后 g8 的正下方中间？',
        hintFrom: 'e4',
        hintTo: 'f6',
        successText: '🐎 帅爆了！骑士跳到 <strong>f6</strong> 发动“皇家捉双（Royal Fork）”！黑王被将军必须先逃命，下一步白马就能白白吃掉价值 9 分的黑皇后，瞬间大翻盘！',
        wrongText: '这步没能同时咬住国王和皇后哦！试试点一下 e4 的白骑士，看看 f6 这个神奇的 L 字交汇点！'
      },
      {
        id: 'ch-p4',
        title: '第 4 关：隐藏神技实战！小兵一步“升变绝杀”',
        stars: '⭐⭐⭐⭐',
        turnLabel: '白棋先走，一步升变将杀！',
        prompt: '黑方有一台大车在下面虎视眈眈，但白方的小兵已经悄悄摸到了距离底线仅一步之遥的 <strong>e7</strong>！让小兵迈出最后一步，华丽变身大皇后直接绝杀！',
        meta: {},
        pieces: {
          'h8': { color: 'b', type: 'K' },
          'g7': { color: 'b', type: 'P' },
          'h7': { color: 'b', type: 'P' },
          'a2': { color: 'b', type: 'R' },
          'e7': { color: 'w', type: 'P' },
          'g1': { color: 'w', type: 'K' }
        },
        solutions: [{ from: 'e7', to: 'e8' }],
        hint: '点击白兵 e7，勇敢推上最顶排的 e8 格！',
        hintFrom: 'e7',
        hintTo: 'e8',
        successText: '🏆 逆袭绝杀（e8=Q#）！不起眼的 1 分小兵踏上第 8 排瞬间升变成 9 分大皇后，直接沿着第 8 排将杀被自家小兵困住的黑王！',
        wrongText: '别忘了白兵 e7 已经到敌方家门口啦！推进到底线就能触发“升变”神技！'
      }
    ]
  };
})();
