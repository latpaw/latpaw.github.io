// 佛道神仙图谱与入殿看懂指南 · 殿宇中轴线、组合速查、手印与逛庙实用礼仪数据

window.HALL_LAYOUTS = {
  buddhism: {
    name: '汉传佛教寺院 · 经典中轴线导览',
    subtitle: '以明清汉传丛林定式为例，从南向北逐进递进，一步步从“迎客护法”走向“终极觉悟”',
    badge: 'BUDDHIST MONASTERY · 坐北朝南中轴线',
    tip: '口诀：山门哼哈迎客来 → 天王殿前笑弥勒、后韦驮、两旁风调雨顺 → 大雄宝殿拜主佛、两侧罗汉、背后海岛观音 → 配殿按需礼拜。',
    halls: [
      {
        id: 'b-shanmen',
        order: '第一进',
        name: '山门殿（三门）',
        short: '山门',
        role: '寺院入口 · 象征“空、无相、无愿”三解脱门',
        mainDeities: ['哼哈二将（密迹金刚 / 那罗延金刚）'],
        deityIds: ['heng-ha'],
        layoutDesc: '往往开三道门洞（中门大、两侧小），门口常有石狮或放生池。殿内左右分立两位怒目露肌肉的金刚力士，一个开口喊“哈”，一个闭口憋“哼”。',
        watchFor: '注意门板：大寺庙红漆大门上通常钉满金色铜门钉（常为九行九列共81颗），几乎不画彩绘门神；跨门槛时男左女右，脚不踩门槛。',
        storyHint: '“三门”之所以叫“山门”，既因为古刹多建深山，更代表迈过这三道门便进入清净解脱之境。'
      },
      {
        id: 'b-tianwang',
        order: '第二进',
        name: '天王殿',
        short: '天王殿',
        role: '迎客与安保中心 · 寺庙的“会客厅 + 保安室”',
        mainDeities: ['正面：弥勒佛（布袋和尚）', '背面：韦驮菩萨', '左右：四大天王'],
        deityIds: ['maitreya', 'skanda', 'four-heavenly-kings'],
        layoutDesc: '布局极其固定！一抬头是笑呵呵的大肚弥勒佛；左右两侧各站两尊高大铠甲武将（四大天王）；千万别忘了绕到弥勒佛神龛背面——那儿背靠背站着面朝大雄宝殿的金甲青年韦驮菩萨！',
        watchFor: '两大必看彩蛋：①四大天王手里法器“剑、琵琶、伞、蛇(龙)”凑齐“风调雨顺”；②看韦驮手里的降魔杵姿势（横架臂弯=欢迎挂单管吃住，拄地=不接待）。',
        storyHint: '弥勒对外笑脸迎宾（慈悲包容），韦驮对内持杵护法（严守戒律），一松一紧正是丛林治寺哲学。'
      },
      {
        id: 'b-daxiong',
        order: '第三进 · 核心主殿',
        name: '大雄宝殿',
        short: '大雄宝殿',
        role: '全寺核心圣殿 · “大雄”是对释迦牟尼大智大勇的尊称',
        mainDeities: ['主尊：释迦牟尼（或横/竖三世佛、华严三圣）', '两侧：十八罗汉', '正背后：海岛观音（配善财、龙女）'],
        deityIds: ['shakyamuni', 'medicine-buddha', 'amitabha', 'manjushri', 'samantabhadra', 'kasyapa-ananda', 'eighteen-arhats', 'guanyin', 'shancai-longnu'],
        layoutDesc: '全寺最高大宏伟的殿宇。主坛可能供1尊（释迦牟尼+迦叶阿难）、3尊（横三世佛/竖三世佛/三身佛/华严三圣）或5尊（五方佛）；东西两壁端坐十八罗汉；主佛像大背板后面几乎必有一整面惊艳的“海岛观音”悬塑！',
        watchFor: '绕到大殿背后看“倒坐观音”（面朝北门）：寓意“苦海无边，回头是岸”。分辨三尊佛直接看手里拿啥：空手/触地=释迦，药钵/塔=药师，莲台=阿弥陀。',
        storyHint: '大雄宝殿里绝不只有佛，它是一幅完整的“佛国全景剧场”：佛在中央说法，弟子与罗汉聆听，菩萨行化四方。'
      },
      {
        id: 'b-side-east',
        order: '东/西配殿',
        name: '观音殿 / 地藏殿 / 药师殿',
        short: '四大菩萨配殿',
        role: '按心愿专职礼拜的功能殿宇',
        mainDeities: ['观世音菩萨', '地藏王菩萨', '文殊/普贤菩萨', '药师佛'],
        deityIds: ['guanyin', 'ksitigarbha', 'manjushri', 'samantabhadra', 'medicine-buddha'],
        layoutDesc: '大雄宝殿两侧或后院常设专殿：求平安顺遂去观音殿（或大悲殿，常见千手观音）；超度先人、消业去地藏殿（光头持锡杖+谛听）；求学业考运去文殊殿（骑青狮）；求健康延寿去药师殿。',
        watchFor: '如果看到偏殿里供着一位红脸长须拿大刀的关公，别惊讶——那是“伽蓝殿”，关公是佛教大护法！另一侧对称的往往是供奉达摩的“祖师殿”。',
        storyHint: '配殿体现了佛教“应病与药”的接引方式：众生烦恼各异，便有大悲、大智、大行、大愿四位菩萨各展所长。'
      },
      {
        id: 'b-cangjing',
        order: '最后一进',
        name: '法堂 / 藏经楼（毗卢阁）',
        short: '法堂 · 藏经楼',
        role: '讲经说法与珍藏大藏经的最高智慧之地',
        mainDeities: ['毗卢遮那佛（法身佛）或释迦牟尼涅槃卧佛', '高僧祖师'],
        deityIds: ['vairocana', 'bodhidharma'],
        layoutDesc: '多为二层楼阁：楼下为高僧升座讲经的“法堂”，楼上为收藏佛经经典的“藏经楼”，不少古刹顶层供奉“毗卢遮那佛”或珍贵的玉佛、卧佛。',
        watchFor: '佛寺中轴线越往后越静谧、越偏向“法身真理与修行实证”；如果你能静静坐下来看一眼牌匾楹联，往往能读到整座寺院的宗派渊源（禅宗、净土宗或天台宗）。',
        storyHint: '古人说“佛法僧三宝”：大雄宝殿代表佛宝，藏经楼代表法宝，禅堂僧寮代表僧宝。'
      }
    ]
  },
  taoism: {
    name: '道教宫观 · 经典中轴线导览',
    subtitle: '以全真/正一大型宫观定式为例，宛如一座层层递进的“天庭行政皇宫”，越往后神格越高',
    badge: 'TAOIST TEMPLE · 天庭仪制中轴线',
    tip: '口诀：山门青龙白虎 → 灵官殿红脸三眼王灵官镇场 → 玉皇/四御天庭中枢 → 最高处三清殿（中元始、神左灵宝、神右道德）→ 偏殿财神/文昌/吕祖/太岁/药王！',
    halls: [
      {
        id: 't-shanmen',
        order: '第一进',
        name: '山门（棂星门 / 牌坊）',
        short: '山门 · 牌坊',
        role: '仙凡分界 · 一眼认出道观的建筑密码',
        mainDeities: ['青龙孟章神君 & 白虎监兵神君（彩绘门神）'],
        deityIds: ['wushen-men'],
        layoutDesc: '道观常在门前立高大牌坊（写“洞天福地”“太极”“紫气东来”），照壁绘八卦太极或八仙图；山门两扇木门上常直接彩绘威风凛凛的青龙、白虎神将。',
        watchFor: '一眼区分道观和寺庙：建筑瓦顶与檐角常现八卦、葫芦宝顶、仙鹤、鹿与“道法自然/福生无量天尊”字样；门口香炉常刻八卦或三足鼎形。',
        storyHint: '“宫”与“观”本是古代皇家园林与观星台的称呼，寓意神仙居所如星辰高悬、观天察道。'
      },
      {
        id: 't-lingguan',
        order: '第二进',
        name: '灵官殿',
        short: '灵官殿',
        role: '道观第一道安保防线（对应佛教天王殿）',
        mainDeities: ['正中：王灵官（红脸三眼举金鞭）', '两侧：四大元帅（赵/温/马/关）或青龙白虎'],
        deityIds: ['wang-lingguan', 'zhao-gongming', 'guanyu'],
        layoutDesc: '一迈进灵官殿，迎面就是怒目圆睁、赤面三眼、高举金鞭、左手掐诀的王灵官！大殿背后有时还会背靠背供奉韦驮对应的镇殿神将或真武大帝/赵公明。',
        watchFor: '千万别把红脸举鞭的王灵官认成二郎神！抬头看对联“三眼能观天下事，一鞭惊醒世间人”，气场瞬间拉满。',
        storyHint: '王灵官专司纠察善恶，寓意入道观先正衣冠、先清心念。'
      },
      {
        id: 't-yuhuang',
        order: '第三进 · 行政中枢',
        name: '玉皇殿 / 四御殿',
        short: '玉皇殿 · 四御',
        role: '三界凌霄宝殿 · 天庭最高行政中心',
        mainDeities: ['玉皇大帝（十二旒平天冠）', '四御大帝（紫微、勾陈、南极、后土）', '三官大帝'],
        deityIds: ['jade-emperor', 'siyu-others', 'sanguan'],
        layoutDesc: '气势如皇帝金銮殿！正中端坐戴垂珠平天冠、穿明黄龙袍、手执玉笏的玉皇大帝，身旁侍立金童玉女或太白金星、四大天师；有些宫观在此进殿设“四御殿”或“三官殿”。',
        watchFor: '看神像打扮：穿帝王龙袍、戴平天冠拿玉笏的属于“天庭行政高层”（玉帝/四御/三官）；穿道袍白须飘飘的才是“最高道统”（三清）。',
        storyHint: '很多人受《西游记》影响以为玉帝排第一，其实在道观中轴线上，玉皇殿通常还在三清殿前面——因为三清才是大道本源！'
      },
      {
        id: 't-sanqing',
        order: '最高殿 · 核心圣地',
        name: '三清殿 / 三清阁',
        short: '三清殿',
        role: '道教至高无上的宇宙法则圣殿（全观最高/最后中枢）',
        mainDeities: ['正中：元始天尊（托混元珠）', '神左/游客右：灵宝天尊（捧太极图/如意）', '神右/游客左：道德天尊/太上老君（白发持扇/拂尘）'],
        deityIds: ['yuanshi', 'lingbao', 'daode'],
        layoutDesc: '全观最高规格主殿（常建在高台或二楼阁顶，寓意高居三十六天之上）。殿内端坐三位最高先天尊神，象征“道生一，一生二，二生三”——一炁化三清。',
        watchFor: '终极三清辨认术：①正中托小圆珠=元始天尊；②你站殿里往右手边看（神像左手，以左为尊）捧太极图或如意=灵宝天尊；③你往左手边看、白发白胡拿扇子或拂尘=太上老君！',
        storyHint: '三清不是三个凡人，而是“大道”在宇宙开辟、演经、教化三个阶段的具象化身，故称“一炁化三清”。'
      },
      {
        id: 't-side',
        order: '东西厢房 / 配殿群',
        name: '财神 · 文昌 · 吕祖 · 斗姆/太岁 · 药王殿',
        short: '生活百业配殿',
        role: '最烟火气的“天庭便民服务大厅”',
        mainDeities: ['赵公明 & 文财神', '文昌帝君 & 魁星', '吕洞宾 / 丘处机', '斗姆元君 & 六十太岁', '药王孙思邈 / 慈航 / 真武 / 月老'],
        deityIds: ['zhao-gongming', 'bigan', 'wenchang', 'lu-dongbin', 'wang-chongyang', 'doumu', 'taisui', 'sun-simiao', 'cihang', 'zhenwu', 'yuelao'],
        layoutDesc: '道教极其贴近中国人世俗生活的喜怒哀乐，配殿像一座分工明确的“政务服务中心”：求财进财神殿、考试进文昌殿、健康进药王殿、本命年进太岁/斗姆殿、求姻缘进月老殿、求修道智慧进吕祖/丘祖殿！',
        watchFor: '拜太岁一定要先拜正中多臂托日月的“斗姆元君”，再去拜自己出生干支对应的“本命太岁”和今年“值年太岁”。',
        storyHint: '道教讲“仙道贵生，无量度人”，既追求超越生死的成仙大道，也极其尊重并呵护老百姓当下的富足、健康与幸福。'
      }
    ]
  }
};

// 大雄宝殿 & 三清殿 常见“三尊组合”速查表（进殿最容易懵的痛点）
window.TRIAD_GUIDES = [
  {
    id: 'heng-sanshi',
    tradition: 'buddhism',
    title: '横三世佛（空间三方）',
    freq: '大雄宝殿最常见 · 约占 65%',
    center: { name: '释迦牟尼佛', cue: '娑婆世界 · 常作触地印/禅定印/说法印' },
    left: { name: '药师佛（佛左 / 游客右）', cue: '东方净琉璃世界 · 左手托药钵或小宝塔' },
    right: { name: '阿弥陀佛（佛右 / 游客左）', cue: '西方极乐世界 · 双手捧莲台或作接引印' },
    summary: '横向跨越“东、中、西”三大空间世界，分别解决“现世健康延寿（药师）+ 此岸觉悟修行（释迦）+ 来世往生净土（阿弥陀）”。'
  },
  {
    id: 'shu-sanshi',
    tradition: 'buddhism',
    title: '竖三世佛（时间三世）',
    freq: '大雄宝殿常见 · 约占 20%',
    center: { name: '释迦牟尼佛', cue: '现在佛 · 当前时代教主' },
    left: { name: '燃灯古佛（佛左 / 游客右）', cue: '过去佛 · 曾为释迦牟尼授记' },
    right: { name: '弥勒佛（佛右 / 游客左）', cue: '未来佛 · 注意这里多为庄严佛相而非大肚像' },
    summary: '纵向贯穿“过去、现在、未来”三个时间维度，象征佛法无始无终、代代相传。'
  },
  {
    id: 'huayan-sansheng',
    tradition: 'buddhism',
    title: '华严三圣（佛 + 双菩萨）',
    freq: '华严/禅宗大殿常见',
    center: { name: '释迦牟尼 / 毗卢遮那佛', cue: '法界中尊 · 螺发袈裟' },
    left: { name: '文殊菩萨（佛左 / 游客右）', cue: '大智 · 骑青毛狮子、持宝剑/经卷' },
    right: { name: '普贤菩萨（佛右 / 游客左）', cue: '大行 · 骑六牙白象、持玉如意' },
    summary: '一眼最好认的组合！中间一尊素净佛像，两边各一尊戴宝冠的华丽菩萨，只要看见一头狮子一头白象，立刻锁定华严三圣！'
  },
  {
    id: 'xifang-sansheng',
    tradition: 'buddhism',
    title: '西方三圣（净土宗核心）',
    freq: '净土寺庙 / 念佛堂必见',
    center: { name: '阿弥陀佛', cue: '西方极乐教主 · 接引印/莲台' },
    left: { name: '观世音菩萨（佛左 / 游客右）', cue: '大悲 · 净瓶柳枝、头冠正中镶小佛像' },
    right: { name: '大势至菩萨（佛右 / 游客左）', cue: '大智 · 手持莲花、头冠正中镶小宝瓶' },
    summary: '净土宗标配！区分左右两位双胞胎般的菩萨，只需要盯紧头冠正中央：小佛像=观音，小宝瓶=大势至。'
  },
  {
    id: 'sanqing-triad',
    tradition: 'taoism',
    title: '三清道祖（一炁化三清）',
    freq: '道观最高主殿必见',
    center: { name: '玉清 · 元始天尊', cue: '手托混元圆珠 · 象征宇宙开辟（道宝）' },
    left: { name: '上清 · 灵宝天尊（神左 / 游客右）', cue: '手捧太极图或玉如意 · 象征演说经法（经宝）' },
    right: { name: '太清 · 道德天尊（神右 / 游客左）', cue: '白发白须持羽扇/拂尘 · 即太上老君（师宝）' },
    summary: '牢记道教“以神像自身左为尊”！所以面对三清殿站着时，你右边的是老二灵宝，左边的是老三太上老君。'
  },
  {
    id: 'sanguan-triad',
    tradition: 'taoism',
    title: '三官大帝（天·地·水）',
    freq: '道观三官殿必见',
    center: { name: '上元 · 天官大帝', cue: '正月十五元宵诞辰 · 天官赐福' },
    left: { name: '中元 · 地官大帝（神左 / 游客右）', cue: '七月十五中元诞辰 · 地官赦罪' },
    right: { name: '下元 · 水官大帝（神右 / 游客左）', cue: '十月十五下元诞辰 · 水官解厄' },
    summary: '三位全穿帝王朝服戴冕旒冠、手执玉笏，区别于穿道袍的三清；分别对应中国传统上元、中元、下元三大节日！'
  }
];

// 关系图谱数据（供 SVG 互动网络使用，预留充足层高与节点间距，避免标签与分组标题重叠）
window.RELATION_GRAPHS = {
  buddhism: {
    title: '汉传佛教核心神系关系网',
    subtitle: '以“佛（觉悟者）→ 菩萨（大愿实践者）→ 罗汉/祖师（修行榜样）→ 护法（安保总队）”四层展开',
    nodes: [
      { id: 'vairocana', label: '毗卢遮那佛', sub: '法身佛', group: 'buddha', x: 450, y: 74 },
      { id: 'dipankara', label: '燃灯古佛', sub: '过去佛', group: 'buddha', x: 255, y: 82 },
      { id: 'maitreya', label: '弥勒佛', sub: '未来佛 · 天王殿', group: 'buddha', x: 645, y: 82 },
      { id: 'medicine-buddha', label: '药师佛', sub: '东方延寿', group: 'buddha', x: 185, y: 174 },
      { id: 'shakyamuni', label: '释迦牟尼佛', sub: '娑婆教主 · C位', group: 'buddha', x: 450, y: 174, major: true },
      { id: 'amitabha', label: '阿弥陀佛', sub: '西方极乐', group: 'buddha', x: 715, y: 174 },

      { id: 'kasyapa-ananda', label: '迦叶 · 阿难', sub: '一老一少弟子', group: 'arhat', x: 96, y: 318 },
      { id: 'manjushri', label: '文殊菩萨', sub: '大智 · 青狮', group: 'bodhisattva', x: 242, y: 318 },
      { id: 'samantabhadra', label: '普贤菩萨', sub: '大行 · 白象', group: 'bodhisattva', x: 388, y: 318 },
      { id: 'ksitigarbha', label: '地藏王菩萨', sub: '大愿 · 谛听', group: 'bodhisattva', x: 534, y: 318 },
      { id: 'guanyin', label: '观世音菩萨', sub: '大悲 · 净瓶', group: 'bodhisattva', x: 682, y: 318, major: true },
      { id: 'mahasthamaprapta', label: '大势至菩萨', sub: '冠中宝瓶', group: 'bodhisattva', x: 822, y: 268 },
      { id: 'shancai-longnu', label: '善财 · 龙女', sub: '观音胁侍', group: 'bodhisattva', x: 805, y: 382 },

      { id: 'eighteen-arhats', label: '十八罗汉', sub: '常住护法尊者', group: 'arhat', x: 115, y: 472 },
      { id: 'bodhidharma', label: '达摩祖师', sub: '禅宗初祖', group: 'arhat', x: 265, y: 472 },
      { id: 'jigong', label: '济公活佛', sub: '降龙应化', group: 'arhat', x: 115, y: 554 },
      { id: 'heng-ha', label: '哼哈二将', sub: '山门力士', group: 'guardian', x: 365, y: 554 },
      { id: 'four-heavenly-kings', label: '四大天王', sub: '风调雨顺', group: 'guardian', x: 455, y: 472 },
      { id: 'skanda', label: '韦驮菩萨', sub: '天王殿背靠弥勒', group: 'guardian', x: 615, y: 472 },
      { id: 'guanyu', label: '伽蓝菩萨(关公)', sub: '护法搭档', group: 'crossover', x: 760, y: 540 }
    ],
    edges: [
      { from: 'vairocana', to: 'shakyamuni', label: '三身一体' },
      { from: 'dipankara', to: 'shakyamuni', label: '过去授记' },
      { from: 'shakyamuni', to: 'maitreya', label: '授记未来佛' },
      { from: 'medicine-buddha', to: 'shakyamuni', label: '横三世' },
      { from: 'amitabha', to: 'shakyamuni', label: '横三世' },
      { from: 'shakyamuni', to: 'manjushri', label: '华严左胁侍' },
      { from: 'shakyamuni', to: 'samantabhadra', label: '华严右胁侍' },
      { from: 'manjushri', to: 'samantabhadra', label: '智行搭档' },
      { from: 'shakyamuni', to: 'ksitigarbha', label: '嘱托度幽冥' },
      { from: 'amitabha', to: 'guanyin', label: '西方三圣' },
      { from: 'amitabha', to: 'mahasthamaprapta', label: '西方三圣' },
      { from: 'guanyin', to: 'shancai-longnu', label: '左右侍者' },
      { from: 'shakyamuni', to: 'kasyapa-ananda', label: '常随弟子' },
      { from: 'kasyapa-ananda', to: 'bodhidharma', label: '禅宗法脉' },
      { from: 'shakyamuni', to: 'eighteen-arhats', label: '嘱托护法' },
      { from: 'eighteen-arhats', to: 'jigong', label: '降龙化身' },
      { from: 'maitreya', to: 'skanda', label: '天王殿背靠背' },
      { from: 'four-heavenly-kings', to: 'skanda', label: '增长天王麾下' },
      { from: 'skanda', to: 'guanyu', label: '左右双护法' },
      { from: 'heng-ha', to: 'four-heavenly-kings', label: '山门→天王殿' }
    ]
  },
  taoism: {
    title: '道教神仙谱系与天庭架构网',
    subtitle: '“最高道统（三清）→ 天庭行政中枢（玉帝·四御·三官·护法）→ 人间仙祖与百业福神”',
    nodes: [
      { id: 'lingbao', label: '灵宝天尊', sub: '神左 · 太极图', group: 'sanqing', x: 220, y: 80 },
      { id: 'yuanshi', label: '元始天尊', sub: '三清C位 · 混元珠', group: 'sanqing', x: 450, y: 74, major: true },
      { id: 'daode', label: '道德天尊(太上老君)', sub: '神右 · 老子化现', group: 'sanqing', x: 685, y: 80, major: true },

      { id: 'doumu', label: '斗姆元君', sub: '北斗众星之母', group: 'tianzun', x: 105, y: 215 },
      { id: 'siyu-others', label: '四御大帝', sub: '紫微·勾陈·南极·后土', group: 'siyu', x: 255, y: 205 },
      { id: 'jade-emperor', label: '玉皇大帝', sub: '三界行政总管', group: 'siyu', x: 450, y: 205, major: true },
      { id: 'xiwangmu', label: '西王母', sub: '瑶池女仙之宗', group: 'tianzun', x: 650, y: 205 },
      { id: 'zhang-daoling', label: '张道陵天师', sub: '正一道创始 · 骑虎', group: 'immortal', x: 795, y: 295 },

      { id: 'zhenwu', label: '真武大帝', sub: '武当战神 · 踩龟蛇', group: 'tao-guardian', x: 225, y: 312 },
      { id: 'sanguan', label: '三官大帝', sub: '赐福·赦罪·解厄', group: 'tianzun', x: 395, y: 312 },
      { id: 'wang-lingguan', label: '王灵官', sub: '道观第一殿护法', group: 'tao-guardian', x: 565, y: 312 },

      { id: 'taisui', label: '六十太岁星君', sub: '值年流年神', group: 'folk', x: 105, y: 455 },
      { id: 'zhang-sanfeng', label: '张三丰', sub: '武当宗师', group: 'immortal', x: 220, y: 545 },
      { id: 'zhao-gongming', label: '赵公明', sub: '黑虎武财神', group: 'folk', x: 345, y: 455 },
      { id: 'wenchang', label: '文昌 · 魁星', sub: '学业考运', group: 'folk', x: 500, y: 455 },
      { id: 'sun-simiao', label: '药王孙思邈', sub: '祛病医神', group: 'folk', x: 375, y: 548 },
      { id: 'chenghuang', label: '城隍 · 土地', sub: '基层守护神', group: 'folk', x: 530, y: 548 },
      { id: 'lu-dongbin', label: '吕洞宾(吕祖)', sub: '全真五祖 · 背剑', group: 'immortal', x: 665, y: 455 },
      { id: 'wang-chongyang', label: '王重阳/丘处机', sub: '全真七子', group: 'immortal', x: 685, y: 548 },
      { id: 'eight-immortals', label: '八仙天团', sub: '暗八仙 · 众生相', group: 'immortal', x: 805, y: 468 }
    ],
    edges: [
      { from: 'yuanshi', to: 'lingbao', label: '一炁化三清' },
      { from: 'yuanshi', to: 'daode', label: '一炁化三清' },
      { from: 'yuanshi', to: 'jade-emperor', label: '道统→行政' },
      { from: 'jade-emperor', to: 'siyu-others', label: '天庭最高内阁' },
      { from: 'jade-emperor', to: 'xiwangmu', label: '先天尊神(非夫妻)' },
      { from: 'siyu-others', to: 'doumu', label: '星辰系统' },
      { from: 'doumu', to: 'taisui', label: '统辖六十太岁' },
      { from: 'jade-emperor', to: 'sanguan', label: '三界考校' },
      { from: 'jade-emperor', to: 'wang-lingguan', label: '雷部护法' },
      { from: 'jade-emperor', to: 'zhenwu', label: '敕封镇北方' },
      { from: 'zhenwu', to: 'zhang-sanfeng', label: '武当法脉' },
      { from: 'daode', to: 'zhang-daoling', label: '授正一道法' },
      { from: 'zhang-daoling', to: 'sanguan', label: '三官信仰' },
      { from: 'daode', to: 'lu-dongbin', label: '丹道宗脉' },
      { from: 'lu-dongbin', to: 'eight-immortals', label: '八仙核心' },
      { from: 'lu-dongbin', to: 'wang-chongyang', label: '传法开全真' },
      { from: 'wang-lingguan', to: 'zhao-gongming', label: '四大元帅同僚' },
      { from: 'jade-emperor', to: 'wenchang', label: '司掌文运' },
      { from: 'sanguan', to: 'chenghuang', label: '考校基层' },
      { from: 'zhenwu', to: 'sun-simiao', label: '道医修真' }
    ]
  },
  crossover: {
    title: '儒释道三教交汇与“跨界神明”解密图',
    subtitle: '看懂为什么寺庙和道观常出现“同一位神仙”或“分工高度对称的岗位”',
    nodes: [
      { id: 'guanyin', label: '观世音菩萨', sub: '佛教大悲', group: 'buddha', x: 215, y: 94, major: true },
      { id: 'cihang', label: '慈航真人', sub: '道教十二金仙', group: 'crossover', x: 685, y: 94, major: true },

      { id: 'skanda', label: '韦驮菩萨', sub: '寺庙门面护法', group: 'guardian', x: 195, y: 222 },
      { id: 'wang-lingguan', label: '王灵官', sub: '道观门面护法', group: 'tao-guardian', x: 705, y: 222 },
      { id: 'guanyu', label: '关公 / 伽蓝 / 伏魔大帝', sub: '三教唯一通吃顶流', group: 'crossover', x: 450, y: 256, major: true },

      { id: 'ksitigarbha', label: '地藏王菩萨', sub: '入地狱救度', group: 'bodhisattva', x: 195, y: 344 },
      { id: 'ten-kings-hell', label: '东岳大帝 · 十殿阎罗', sub: '泰山+印度地狱合流', group: 'crossover', x: 450, y: 358, major: true },
      { id: 'chenghuang', label: '城隍爷', sub: '本地阴间市长', group: 'folk', x: 705, y: 344 },

      { id: 'manjushri', label: '文殊菩萨', sub: '佛教求智慧学业', group: 'bodhisattva', x: 155, y: 472 },
      { id: 'wenchang', label: '文昌 · 魁星', sub: '道教求考试功名', group: 'folk', x: 355, y: 472 },
      { id: 'medicine-buddha', label: '药师佛', sub: '佛教求健康延寿', group: 'buddha', x: 560, y: 472 },
      { id: 'sun-simiao', label: '药王孙思邈', sub: '道教求祛病安康', group: 'folk', x: 765, y: 472 },

      { id: 'four-heavenly-kings', label: '毗沙门(多闻天王)', sub: '佛经原型父亲', group: 'guardian', x: 165, y: 554 },
      { id: 'li-jing', label: '托塔天王李靖', sub: '毗沙门+唐名将合体', group: 'crossover', x: 375, y: 554 },
      { id: 'nezha', label: '哪吒三太子', sub: '佛经出身→中坛元帅', group: 'crossover', x: 575, y: 554 },
      { id: 'sun-wukong', label: '孙悟空 · 齐天大圣', sub: '闽越猴神+斗战胜佛', group: 'crossover', x: 775, y: 554, major: true }
    ],
    edges: [
      { from: 'guanyin', to: 'cihang', label: '佛道同源镜像' },
      { from: 'skanda', to: 'wang-lingguan', label: '进门护法对应岗' },
      { from: 'skanda', to: 'guanyu', label: '寺庙左右护法' },
      { from: 'wang-lingguan', to: 'guanyu', label: '道教护法元帅' },
      { from: 'ksitigarbha', to: 'ten-kings-hell', label: '救度 vs 审判' },
      { from: 'ten-kings-hell', to: 'chenghuang', label: '冥界上下级' },
      { from: 'manjushri', to: 'wenchang', label: '佛道学业对应' },
      { from: 'medicine-buddha', to: 'sun-simiao', label: '佛道健康对应' },
      { from: 'four-heavenly-kings', to: 'li-jing', label: '托塔原型演化' },
      { from: 'li-jing', to: 'nezha', label: '封神父子' },
      { from: 'nezha', to: 'sun-wukong', label: '民间战神搭档' }
    ]
  }
};

// 10秒认神 · 视觉特征标签库
window.IDENTIFIER_TRAITS = {
  attire: [
    { id: 'buddha-look', label: '螺发肉髻 · 素袈裟无首饰', hint: '几乎必是佛祖', matchIds: ['shakyamuni', 'amitabha', 'medicine-buddha', 'dipankara', 'vairocana'] },
    { id: 'bodhisattva-look', label: '宝冠璎珞 · 飘带华服', hint: '菩萨或女仙', matchIds: ['guanyin', 'manjushri', 'samantabhadra', 'mahasthamaprapta', 'cihang'] },
    { id: 'monk-look', label: '光头穿僧衣 / 戴毗卢帽', hint: '弥勒/地藏/罗汉/弟子/达摩/玄奘', matchIds: ['maitreya', 'ksitigarbha', 'kasyapa-ananda', 'eighteen-arhats', 'bodhidharma', 'jigong', 'xuanzang'] },
    { id: 'armor-look', label: '武将铠甲 · 威猛怒目', hint: '四大天王/韦驮/王灵官/关公/赵公明/二郎神/真武/大圣/李靖', matchIds: ['four-heavenly-kings', 'skanda', 'heng-ha', 'guanyu', 'wang-lingguan', 'zhenwu', 'zhao-gongming', 'erlang', 'nezha', 'sun-wukong', 'zhu-bajie', 'li-jing', 'leigong-dianmu'] },
    { id: 'taoist-robe', label: '道冠束发 · 仙袍拂尘', hint: '三清/太乙/吕祖/张天师/八仙/太白/药王/姜子牙', matchIds: ['yuanshi', 'lingbao', 'daode', 'zhang-daoling', 'lu-dongbin', 'eight-immortals', 'wang-chongyang', 'zhang-sanfeng', 'sun-simiao', 'cihang', 'taiyi', 'taibai', 'jiang-ziya'] },
    { id: 'emperor-look', label: '帝王平天冠 / 文武官服笏板', hint: '玉帝/四御/三官/阎罗/文昌/文财神/城隍/太岁/龙王/灶王', matchIds: ['jade-emperor', 'siyu-others', 'sanguan', 'ten-kings-hell', 'bigan', 'wenchang', 'chenghuang', 'taisui', 'mazu', 'zhongkui', 'xiwangmu', 'bixia', 'dragon-king', 'zaowang'] }
  ],
  props: [
    { id: 'p-vase', label: '玉净瓶 / 杨柳枝', matchIds: ['guanyin', 'cihang', 'taiyi'] },
    { id: 'p-bowl', label: '药钵 / 托宝塔', matchIds: ['medicine-buddha', 'li-jing', 'four-heavenly-kings'] },
    { id: 'p-lotus', label: '捧莲台 / 莲花', matchIds: ['amitabha', 'mahasthamaprapta', 'samantabhadra'] },
    { id: 'p-staff', label: '锡杖 / 禅杖 / 宝珠', matchIds: ['ksitigarbha', 'shancai-longnu', 'xuanzang'] },
    { id: 'p-sword', label: '宝剑', matchIds: ['manjushri', 'four-heavenly-kings', 'zhenwu', 'zhang-daoling', 'lu-dongbin', 'zhongkui', 'taiyi'] },
    { id: 'p-ruyi', label: '玉如意', matchIds: ['samantabhadra', 'lingbao', 'xiwangmu', 'bigan', 'wenchang', 'cihang', 'mazu'] },
    { id: 'p-orb', label: '圆珠(混元珠) / 太极图', matchIds: ['yuanshi', 'lingbao'] },
    { id: 'p-fan', label: '羽扇 / 蒲扇 / 拂尘', matchIds: ['daode', 'jigong', 'eight-immortals', 'lu-dongbin', 'zhang-sanfeng', 'wang-chongyang', 'taibai'] },
    { id: 'p-whip', label: '金鞭 / 打神鞭 / 降魔杵', matchIds: ['wang-lingguan', 'zhao-gongming', 'skanda', 'heng-ha', 'wushen-men', 'jiang-ziya'] },
    { id: 'p-instrument', label: '琵琶 / 宝伞 / 蛇(龙)', matchIds: ['four-heavenly-kings'] },
    { id: 'p-gold', label: '金元宝 / 大算盘 / 红线', matchIds: ['zhao-gongming', 'bigan', 'chenghuang', 'yuelao'] },
    { id: 'p-gourd', label: '葫芦 / 寿桃 / 毛笔', matchIds: ['jigong', 'eight-immortals', 'sun-simiao', 'fulushou', 'wenchang'] },
    { id: 'p-tablet', label: '玉笏(奏板) / 生死簿 / 大刀', matchIds: ['jade-emperor', 'siyu-others', 'sanguan', 'ten-kings-hell', 'mazu', 'bixia', 'guanyu', 'erlang', 'dragon-king', 'zaowang'] },
    { id: 'p-wukong', label: '金箍棒 / 钉耙 / 锤凿镜 / 风火轮', matchIds: ['sun-wukong', 'zhu-bajie', 'leigong-dianmu', 'nezha', 'maitreya'] }
  ],
  specials: [
    { id: 's-lion', label: '骑青毛狮子 / 九头狮子', matchIds: ['manjushri', 'taiyi'] },
    { id: 's-elephant', label: '骑六牙白象', matchIds: ['samantabhadra'] },
    { id: 's-tiger', label: '骑老虎 / 身旁卧虎', matchIds: ['zhao-gongming', 'zhang-daoling', 'sun-simiao', 'eighteen-arhats'] },
    { id: 's-turtle', label: '披头散发 · 光脚踩乌龟和蛇', matchIds: ['zhenwu'] },
    { id: 's-three-eyes', label: '额头长第三只眼', matchIds: ['wang-lingguan', 'erlang', 'doumu'] },
    { id: 's-multi-arms', label: '多头多臂 / 千手', matchIds: ['guanyin', 'doumu', 'nezha', 'zhu-bajie'] },
    { id: 's-monkey-bird', label: '猴相金箍 / 鸟嘴长翅膀 / 龙头', matchIds: ['sun-wukong', 'leigong-dianmu', 'dragon-king'] },
    { id: 's-red-face', label: '红脸大胡子', matchIds: ['guanyu', 'wang-lingguan'] },
    { id: 's-black-face', label: '黑脸大胡子', matchIds: ['zhao-gongming', 'wushen-men'] },
    { id: 's-fat-belly', label: '光头大肚子笑呵呵', matchIds: ['maitreya'] },
    { id: 's-high-forehead', label: '超高凸起大脑门', matchIds: ['fulushou'] },
    { id: 's-diting', label: '神兽谛听 / 哮天犬 / 四不像', matchIds: ['ksitigarbha', 'erlang', 'jiang-ziya'] },
    { id: 's-behind-hall', label: '站在大殿背面 / 背靠弥勒', matchIds: ['guanyin', 'shancai-longnu', 'skanda'] },
    { id: 's-crowd', label: '18尊或60尊排满大殿', matchIds: ['eighteen-arhats', 'taisui'] },
    { id: 's-ox', label: '骑青牛 / 踩芦苇 / 背竹经箧', matchIds: ['daode', 'bodhidharma', 'wenchang', 'guanyin', 'xuanzang'] }
  ]
};

// 《西游记》《封神演义》高人气神仙 vs 真实寺庙道观大揭秘
window.NOVEL_VS_REAL = [
  {
    id: 'sun-wukong',
    name: '孙悟空（齐天大圣 / 斗战胜佛）',
    inTemple: '民间大圣庙香火超旺 · 正统大佛寺少见',
    badge: '福建/港台/东南亚真实有庙',
    image: 'images/sun-wukong.jpg',
    truth: '普通大佛寺大雄宝殿里确实没有孙悟空（因为三世佛体系早于明代《西游记》定型）。但在福建顺昌宝山、福州、台湾、香港和东南亚，遍布香火极旺的“齐天大圣庙”！闽越猴神信仰甚至比吴承恩还早两百年。'
  },
  {
    id: 'zhu-bajie',
    name: '猪八戒（正统北极天蓬大元帅）',
    inTemple: '道教真有本尊 · 帅到不敢认！',
    badge: '北极四圣之首',
    image: 'images/guanyu-zhao.jpg',
    truth: '正统道教里真有“北极天蓬大元帅”，而且在北极四圣里排第一（比真武大帝还靠前！），原本是三头六臂、手持神斧宝剑的顶级降魔战神！只是被《西游记》幽默改编成了猪八戒，闽台甚至还有专拜天蓬求餐饮兴旺的小庙。'
  },
  {
    id: 'xuanzang',
    name: '唐僧（大唐玄奘大师）',
    inTemple: '名刹有专殿 · 切勿和地藏搞混',
    badge: '历史真实孤勇学霸',
    image: 'images/ksitigarbha.jpg',
    truth: '真实玄奘绝非软弱书生，而是孤身西行五万里、译经 1335 卷的孤勇巨匠！西安大慈恩寺大雁塔、兴教寺均有其纪念像。但记住：一般寺庙里戴“唐僧帽（毗卢帽）”端坐持锡杖的是地藏王菩萨，不是唐僧！'
  },
  {
    id: 'taiyi',
    name: '太乙真人（太乙救苦天尊）',
    inTemple: '道观真有救苦殿 · 骑九头狮子！',
    badge: '道教至高六御之一',
    image: 'images/sanqing.jpg',
    truth: '电影里搞笑的哪吒师父“太乙真人”，在正统道教中可是神格极高的“东极青华大帝 / 太乙救苦天尊”！常驻道观救苦殿，骑着霸气的九头狮子（《西游记》大妖九灵元圣的真身），主司寻声救苦与度亡。'
  },
  {
    id: 'li-jing',
    name: '托塔天王李靖 & 哪吒三太子',
    inTemple: '佛道合流顶流 · 闽台太子庙超火',
    badge: '毗沙门天王 + 唐名将',
    image: 'images/tianwang-hall.jpg',
    truth: '托塔李靖源自佛教北方多闻（毗沙门）天王与唐初名将李靖合体；哪吒原本是毗沙门天王三子，经本土化成为道教威风凛凛的“中坛元帅”（太子庙在福建、台湾与东南亚极其普及，许多车主爱拜他保佑行车平安）。'
  },
  {
    id: 'jiang-ziya',
    name: '姜子牙、八仙与三清座次真相',
    inTemple: '三清高于玉帝 · 别按小说排辈分',
    badge: '宗教体系考据',
    image: 'images/eight-immortals.jpg',
    truth: '《西游记》把太上老君写成炼丹配角、《封神演义》把灵宝天尊演义成通天教主，皆属文学创作！现实中道教“三清”神格远高于玉帝；姜子牙则主要供奉于山东临淄太公祠与民间“姜太公在此百无禁忌”习俗中。'
  }
];

// 核心 9 幅工笔彩塑插画映射（全部对应本地已优化的高清图）
window.VISUAL_ASSETS = {
  gallery: [
    { src: 'images/shakyamuni-hall.jpg', title: '大雄宝殿 · 释迦牟尼佛', tag: '佛教主殿', desc: '螺发肉髻、素袈裟无首饰、右手触地降魔印，端坐金色莲台之上。', deityId: 'shakyamuni' },
    { src: 'images/guanyin.jpg', title: '海岛观音 · 净瓶杨柳', tag: '大悲菩萨', desc: '白衣飘带、宝冠藏小佛像，立于南海碧波莲浪之上寻声救苦。', deityId: 'guanyin' },
    { src: 'images/manjushri-samantabhadra.jpg', title: '文殊骑青狮 × 普贤骑白象', tag: '双像防认错', desc: '左文殊大智持剑骑青毛狮子，右普贤大行持如意骑白象。', deityId: 'manjushri' },
    { src: 'images/tianwang-hall.jpg', title: '天王殿 · 弥勒与四大天王', tag: '风调雨顺', desc: '进门笑脸布袋弥勒，两侧明甲持剑、琵琶、宝伞、缠龙的四大天王。', deityId: 'four-heavenly-kings' },
    { src: 'images/ksitigarbha.jpg', title: '地藏王菩萨与神兽谛听', tag: '大愿菩萨', desc: '戴五佛毗卢帽、穿僧衣袈裟、持九环锡杖与明珠，脚旁卧谛听。', deityId: 'ksitigarbha' },
    { src: 'images/sanqing.jpg', title: '道教三清 · 元始/灵宝/道德', tag: '道教至高', desc: '中元始托混元珠、神左灵宝捧太极如意、神右老君白发持扇拂尘。', deityId: 'yuanshi' },
    { src: 'images/guanyu-zhao.jpg', title: '关圣帝君 × 武财神赵公明', tag: '忠义与招财', desc: '左关公红脸绿袍金甲提大刀；右赵公明黑脸骑黑虎举铁鞭托元宝。', deityId: 'guanyu' },
    { src: 'images/sun-wukong.jpg', title: '齐天大圣孙悟空 · 斗战胜佛', tag: '大圣庙金身', desc: '凤翅金箍、锁子甲红披风、扛如意金箍棒，闽台港及东南亚香火极旺。', deityId: 'sun-wukong' },
    { src: 'images/eight-immortals.jpg', title: '八仙过海 · 吕洞宾与群仙', tag: '人间仙真', desc: '背剑吕祖、铁拐葫芦、荷花芭蕉扇，男女老少贫富皆可修仙。', deityId: 'eight-immortals' }
  ],
  deityImage: {
    shakyamuni: 'images/shakyamuni-hall.jpg',
    amitabha: 'images/shakyamuni-hall.jpg',
    'medicine-buddha': 'images/shakyamuni-hall.jpg',
    dipankara: 'images/shakyamuni-hall.jpg',
    vairocana: 'images/shakyamuni-hall.jpg',
    'kasyapa-ananda': 'images/shakyamuni-hall.jpg',
    'eighteen-arhats': 'images/shakyamuni-hall.jpg',
    bodhidharma: 'images/shakyamuni-hall.jpg',
    guanyin: 'images/guanyin.jpg',
    mahasthamaprapta: 'images/guanyin.jpg',
    'shancai-longnu': 'images/guanyin.jpg',
    cihang: 'images/guanyin.jpg',
    mazu: 'images/guanyin.jpg',
    bixia: 'images/guanyin.jpg',
    xiwangmu: 'images/guanyin.jpg',
    manjushri: 'images/manjushri-samantabhadra.jpg',
    samantabhadra: 'images/manjushri-samantabhadra.jpg',
    maitreya: 'images/tianwang-hall.jpg',
    'four-heavenly-kings': 'images/tianwang-hall.jpg',
    skanda: 'images/tianwang-hall.jpg',
    'heng-ha': 'images/tianwang-hall.jpg',
    'li-jing': 'images/tianwang-hall.jpg',
    ksitigarbha: 'images/ksitigarbha.jpg',
    'ten-kings-hell': 'images/ksitigarbha.jpg',
    xuanzang: 'images/ksitigarbha.jpg',
    chenghuang: 'images/ksitigarbha.jpg',
    yuanshi: 'images/sanqing.jpg',
    lingbao: 'images/sanqing.jpg',
    daode: 'images/sanqing.jpg',
    taiyi: 'images/sanqing.jpg',
    'jade-emperor': 'images/sanqing.jpg',
    'siyu-others': 'images/sanqing.jpg',
    sanguan: 'images/sanqing.jpg',
    doumu: 'images/sanqing.jpg',
    taibai: 'images/sanqing.jpg',
    'wang-chongyang': 'images/sanqing.jpg',
    'zhang-sanfeng': 'images/sanqing.jpg',
    guanyu: 'images/guanyu-zhao.jpg',
    'zhao-gongming': 'images/guanyu-zhao.jpg',
    'wang-lingguan': 'images/guanyu-zhao.jpg',
    zhenwu: 'images/guanyu-zhao.jpg',
    'zhang-daoling': 'images/guanyu-zhao.jpg',
    'zhu-bajie': 'images/guanyu-zhao.jpg',
    'leigong-dianmu': 'images/guanyu-zhao.jpg',
    erlang: 'images/guanyu-zhao.jpg',
    zhongkui: 'images/guanyu-zhao.jpg',
    'wushen-men': 'images/guanyu-zhao.jpg',
    taisui: 'images/guanyu-zhao.jpg',
    'dragon-king': 'images/guanyu-zhao.jpg',
    'sun-wukong': 'images/sun-wukong.jpg',
    nezha: 'images/sun-wukong.jpg',
    'eight-immortals': 'images/eight-immortals.jpg',
    'lu-dongbin': 'images/eight-immortals.jpg',
    jigong: 'images/eight-immortals.jpg',
    'sun-simiao': 'images/eight-immortals.jpg',
    'jiang-ziya': 'images/eight-immortals.jpg',
    fulushou: 'images/eight-immortals.jpg',
    bigan: 'images/eight-immortals.jpg',
    wenchang: 'images/eight-immortals.jpg',
    yuelao: 'images/eight-immortals.jpg',
    zaowang: 'images/eight-immortals.jpg'
  },
  hallImage: {
    'b-shanmen': 'images/tianwang-hall.jpg',
    'b-tianwang': 'images/tianwang-hall.jpg',
    'b-daxiong': 'images/shakyamuni-hall.jpg',
    'b-side-east': 'images/guanyin.jpg',
    'b-cangjing': 'images/manjushri-samantabhadra.jpg',
    't-shanmen': 'images/guanyu-zhao.jpg',
    't-lingguan': 'images/guanyu-zhao.jpg',
    't-yuhuang': 'images/sanqing.jpg',
    't-sanqing': 'images/sanqing.jpg',
    't-side': 'images/eight-immortals.jpg'
  }
};

// 常见混淆“双胞胎塑像”终极PK清单
window.CONFUSION_PAIRS = [
  {
    pair: '观世音菩萨 vs 大势至菩萨',
    scene: '西方三圣（阿弥陀佛左右）',
    diff: '盯紧头冠正中央：头冠里镶着一尊【小佛像】的是观音；头冠里镶着一只【小宝瓶】的是大势至。'
  },
  {
    pair: '文殊菩萨 vs 普贤菩萨',
    scene: '华严三圣（大雄宝殿主佛左右）',
    diff: '记住四字口诀“狮智象行”：骑【青毛狮子】拿宝剑经书=文殊（大智）；骑【六牙白象】拿如意=普贤（大行）。'
  },
  {
    pair: '药师佛 vs 阿弥陀佛 vs 释迦牟尼',
    scene: '大雄宝殿“横三世佛”',
    diff: '全都是螺发袈裟，看手部秒分：手空/触地印/禅定印=【释迦牟尼】；左手托药钵或小塔=【药师佛】；捧莲台或手下垂接引=【阿弥陀佛】。'
  },
  {
    pair: '王灵官 vs 二郎神',
    scene: '额头都有“第三只眼”',
    diff: '【王灵官】红脸大胡子怒目、举金色钢鞭、坐镇道观第一进灵官殿；【二郎神】俊朗白面、持三尖两刃刀、脚边带哮天犬。'
  },
  {
    pair: '元始 vs 灵宝 vs 道德天尊',
    scene: '道观最高主殿“三清殿”',
    diff: '正中托小圆珠(混元珠)=【元始】；你面向神像的右手边（神左）捧太极图/如意=【灵宝】；你左手边白发白须拿扇/拂尘=【太上老君】。'
  },
  {
    pair: '斗姆元君 vs 千手观音',
    scene: '都是多手臂女神像',
    diff: '在道观看到多头八臂、双手举【太阳与月亮】且常管太岁殿的=【斗姆元君】；在佛寺看到几十上百只手臂、掌心有眼=【千手观音】。'
  },
  {
    pair: '骑老虎的三位大神',
    scene: '道观财神殿 / 天师殿 / 药王殿',
    diff: '黑脸铠甲拿铁鞭元宝骑黑虎=【赵公明】；穿八卦道袍拿剑印骑猛虎=【张天师】；慈祥白须老医仙拿葫芦、老虎乖乖趴脚边=【药王孙思邈】。'
  },
  {
    pair: '三清殿 vs 三官殿',
    scene: '道观里都是“三尊并坐”',
    diff: '穿道袍、长须飘逸、托圆珠/太极/扇子的是宇宙至高【三清】；全戴帝王平天冠、穿朝服捧玉笏的是【三官大帝】（天官赐福/地官赦罪/水官解厄）。'
  }
];

// 手印与道教礼仪数据
window.MUDRA_DATA = [
  {
    id: 'dhyana',
    name: '禅定印（定印）',
    tradition: '佛教',
    meaning: '专注内观 · 心无杂念',
    desc: '双手仰掌叠放于盘坐的双腿之上（常右手压左手），两拇指指尖轻触，象征释迦牟尼在菩提树下禅思入定，内心寂静圆满。',
    seenOn: '释迦牟尼佛、阿弥陀佛坐像'
  },
  {
    id: 'bhumisparsha',
    name: '触地印（降魔印）',
    tradition: '佛教',
    meaning: '大地作证 · 降伏心魔',
    desc: '左手横置左膝托钵或仰掌，右手自然覆于右膝、五指下垂触碰大地，再现佛陀成道前召唤大地女神作证、击退魔王的瞬间。',
    seenOn: '释迦牟尼佛最经典坐像'
  },
  {
    id: 'abhaya',
    name: '施无畏印',
    tradition: '佛教',
    meaning: '免除恐惧 · 给予安心',
    desc: '右手屈臂举于胸前，五指自然舒展、掌心朝外，仿佛对迎面而来的众生温和说：“别怕，一切有我在，放下焦虑。”',
    seenOn: '释迦牟尼、观音立像、大佛常见'
  },
  {
    id: 'varada',
    name: '与愿印（施愿印）',
    tradition: '佛教',
    meaning: '满众生愿 · 慈悲施与',
    desc: '手掌自然下垂、掌心朝外展开，常与右手施无畏印组合出现，象征佛菩萨顺应并满足众生清净善良的心愿；若拇指与食指/中指相捻下垂，即为阿弥陀佛“接引印”。',
    seenOn: '阿弥陀佛接引像、观音菩萨'
  },
  {
    id: 'vitarka',
    name: '说法印（转法轮印）',
    tradition: '佛教',
    meaning: '讲经说法 · 传播智慧',
    desc: '拇指与食指（或中指/无名指）相捻成圆环，其余手指自然舒展，有时双手于胸前上下相对，象征佛陀在鹿野苑初转法轮、宣讲佛法。',
    seenOn: '释迦牟尼、燃灯佛、文殊菩萨'
  },
  {
    id: 'ziwu',
    name: '道教拱手礼（子午诀）',
    tradition: '道教',
    meaning: '怀抱太极 · 阴阳调和',
    desc: '进道观行礼别双手合十哦！道教标准礼仪叫“抱拳/子午诀”：左手拇指掐无名指根（子位），右手拇指穿入左手虎口掐中指尖（午位），左手大拇指压外包住右手（左阳抱右阴），胸前作揖——手掌里刚好构成一个“太极八卦”！',
    seenOn: '道长及香客进道观礼拜专用'
  }
];

// 实景逛庙小测验（8 道趣味场景题）
window.QUIZ_QUESTIONS = [
  {
    q: '你走进一座寺庙的大雄宝殿，看见中间佛像两侧各坐一位戴宝冠的菩萨：左边那位骑着青毛狮子，右边那位骑着六牙白象。他们分别是谁？',
    options: [
      '观世音菩萨 与 大势至菩萨',
      '文殊菩萨 与 普贤菩萨',
      '地藏王菩萨 与 弥勒菩萨',
      '药师佛 与 阿弥陀佛'
    ],
    answer: 1,
    explain: '口诀“狮智象行”！骑青狮的是大智文殊菩萨，骑六牙白象的是大行普贤菩萨，与中尊佛像组成“华严三圣”。'
  },
  {
    q: '你在寺庙天王殿绕到笑呵呵的弥勒佛背后，看见一位穿金甲的年轻武将双手合十，把一根金色降魔杵横架在双臂弯上。他是谁？这个姿势有什么暗号？',
    options: [
      '王灵官；表示今日闭门谢客',
      '二郎神；表示正在降妖',
      '韦驮菩萨；表示这是十方丛林大庙，免费接待云游僧人吃住（挂单）',
      '增长天王；表示祈求风调雨顺'
    ],
    answer: 2,
    explain: '弥勒背后永远是护法韦驮菩萨！降魔杵横架臂弯=欢迎挂单、免费吃住；杵尖拄地=小庙不接待挂单。'
  },
  {
    q: '你走进道观第一座殿，迎面一位红脸大胡子武将，额头睁着第三只眼，右手高举一根金色钢鞭。朋友指着他说“快看二郎神！”你该怎么专业纠正他？',
    options: [
      '这是道教首席镇山门护法“王灵官”，二郎神是白面拿三尖两刃刀带哮天犬',
      '朋友说得对，道观第一殿都是二郎神',
      '这是赵公明，他只是今天没骑黑虎',
      '这是四大天王里的广目天王'
    ],
    answer: 0,
    explain: '道观第一进几乎必是灵官殿！红脸三眼举金鞭的是王灵官（“三眼能观天下事，一鞭惊醒世间人”）。'
  },
  {
    q: '你站在道观最高处的“三清殿”，面对三位白须飘飘的大尊神，其中坐在你【左手边】、银发雪须拿着羽扇或拂尘的是哪位？',
    options: [
      '元始天尊',
      '灵宝天尊',
      '道德天尊（太上老君）',
      '玉皇大帝'
    ],
    answer: 2,
    explain: '道教以神像自身左为尊！正中托混元珠=元始天尊；你右手边（神像左）捧太极图/如意=灵宝天尊；你左手边（神像右）白发持扇/拂尘=道德天尊（太上老君）！'
  },
  {
    q: '你在大雄宝殿看到三尊长得很像的螺发佛像：正中佛右手触地，你右手边那尊左手托着小药钵，左手边那尊双手捧着莲台。这是什么组合？',
    options: [
      '竖三世佛（燃灯、释迦、弥勒）',
      '横三世佛（药师、释迦、阿弥陀）',
      '西方三圣（阿弥陀、观音、大势至）',
      '三官大帝（天官、地官、水官）'
    ],
    answer: 1,
    explain: '这是大雄宝殿最常见的“横三世佛”：中释迦牟尼、东方药师佛（托药钵/宝塔）、西方阿弥陀佛（捧莲台）。'
  },
  {
    q: '你在道观看到一尊极其霸气的神像：不戴帽子披头散发、光着双脚、脚底下踩着一只乌龟和一条大蛇。他是谁？',
    options: [
      '张道陵天师',
      '真武大帝（玄天上帝）',
      '吕洞宾',
      '东岳大帝'
    ],
    answer: 1,
    explain: '披头散发 + 光脚 + 脚踩玄武龟蛇 + 七星剑，全宇宙独一份的造型，必是武当山主神真武大帝！'
  },
  {
    q: '你在道观太岁殿正中间看到一尊多头八臂、双手高举太阳和月亮的女神像，她其实是？',
    options: [
      '佛教的千手观音借住在这里',
      '西王母的战斗形态',
      '道教北斗众星之母“斗姆元君”，也是六十太岁的顶头上司',
      '碧霞元君（泰山奶奶）'
    ],
    answer: 2,
    explain: '在道观看到多面八臂托日月的女神就是斗姆元君！拜太岁时记得先拜她这位大老板。'
  },
  {
    q: '进了寺庙发现配殿里居然供奉着红脸长须拿大刀的关公！对此最准确的解释是？',
    options: [
      '寺庙盖错了，把道观的财神搬进来了',
      '关公是佛教正式编制的护法“伽蓝菩萨”，常与韦驮分守寺院左右',
      '那是四大天王里的东方持国天王',
      '那是十八罗汉里的降龙罗汉'
    ],
    answer: 1,
    explain: '关公是儒释道三教通吃的唯一顶流：儒称武圣、道称伏魔大帝/武财神、佛称伽蓝菩萨（相传于玉泉山皈依智顗大师）。'
  }
];
