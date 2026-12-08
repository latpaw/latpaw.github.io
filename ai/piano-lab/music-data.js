/**
 * 零基础钢琴工坊 · 音乐数据与乐理核心模块
 * 覆盖 C3 (MIDI 48) ~ C6 (MIDI 84)，内置标准音名、简谱、唱名、频率、五线谱位置、
 * 趣味记忆口诀、右手建议指法、经典曲库与智能悦耳随机乐句生成器。
 */
(function (global) {
  'use strict';

  const NOTE_LETTERS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const WHITE_SEMITONES = new Set([0, 2, 4, 5, 7, 9, 11]);
  const SEMITONE_TO_DIATONIC = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]; // C=0..B=6
  const DIATONIC_TO_SEMITONE = [0, 2, 4, 5, 7, 9, 11];

  const SOLFEGE_BASE = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const JIANPU_BASE = ['1', '#1', '2', '#2', '3', '4', '#4', '5', '#5', '6', '#6', '7'];

  // 新手彩虹辅助色（按音阶 7 个音区分，支持一键开关）
  const RAINBOW_COLORS = {
    0: '#fb7185', // C - 珊瑚红
    1: '#fb7185',
    2: '#fb923c', // D - 暖橙
    3: '#fb923c',
    4: '#facc15', // E - 柠檬金
    5: '#34d399', // F - 翡翠绿
    6: '#34d399',
    7: '#38bdf8', // G - 天空蓝
    8: '#38bdf8',
    9: '#818cf8', // A - 靛紫
    10: '#818cf8',
    11: '#c084fc' // B - 丁香紫
  };

  // 电脑键盘映射（覆盖 C4 ~ E5 主演奏区，符合直觉的钢琴键排布）
  const MIDI_TO_KEY = {
    60: 'A', // C4
    61: 'W', // C#4
    62: 'S', // D4
    63: 'E', // D#4
    64: 'D', // E4
    65: 'F', // F4
    66: 'T', // F#4
    67: 'G', // G4
    68: 'Y', // G#4
    69: 'H', // A4
    70: 'U', // A#4
    71: 'J', // B4
    72: 'K', // C5
    73: 'O', // C#5
    74: 'L', // D5
    75: 'P', // D#5
    76: ';', // E5
    77: "'"  // F5
  };

  const KEY_TO_MIDI = {};
  Object.keys(MIDI_TO_KEY).forEach((m) => {
    KEY_TO_MIDI[MIDI_TO_KEY[m].toLowerCase()] = Number(m);
  });

  // 五线谱高音谱号位置中文口诀（step 以 C4 = 0 为基准）
  const TREBLE_MNEMONICS = {
    '-4': { pos: '下加三线（低音区）', tip: '接近低音谱号区域，在中央 C 往下数 4 个白键。', anchor: false },
    '-3': { pos: '下加二间（低音区）', tip: '比中央 C 低 3 个白键的 G3（低音 Sol）。', anchor: false },
    '-2': { pos: '下加二线（低音区）', tip: '比中央 C 低 2 个白键的 A3（低音 La）。', anchor: false },
    '-1': { pos: '下加一间', tip: '紧紧挂在中央 C 下面一格，就是低音 Si（B3）。', anchor: false },
    0: { pos: '下加一线 · ★ 核心锚点', tip: '最著名的「中央 C」！音符肚子被一条小短线穿过，像一串冰糖葫芦。两个黑键左边就是它！', anchor: true },
    1: { pos: '下加一间', tip: '贴在第一条线（E4）正下方，比中央 C 往右走一格就是 D（Re）。', anchor: false },
    2: { pos: '第一线（最底线）', tip: '五线谱最下面那条线！记住「一二三四五线：E-G-B-D-F」，第一线永远是 E（Mi）。', anchor: false },
    3: { pos: '第一间（FACE 的 F）', tip: '四个空格从下往上拼成英文单词 F-A-C-E，第一间就是 F（Fa），在三个黑键最左边！', anchor: false },
    4: { pos: '第二线 · ★ 核心锚点', tip: '高音谱号 𝄞 漩涡正中心圈住的线！所以高音谱号也叫「G 谱号」，第二线永远是 G（Sol）。', anchor: true },
    5: { pos: '第二间（FACE 的 A）', tip: '四个空格 F-A-C-E 的第二个字母 A（La），也是全世界的定音标准 440Hz！', anchor: false },
    6: { pos: '第三线（正中线）', tip: '五线谱最中间的线！以它为界：在这条线及以上的音符，符干通常朝下画。', anchor: false },
    7: { pos: '第三间 · ★ 核心锚点', tip: '四个空格 F-A-C-E 的 C，高八度的 C5（高音 Do）！和中央 C 隔着整整一个八度。', anchor: true },
    8: { pos: '第四线', tip: '从下往上数第 4 条线，夹在第三间 C5 和第四间 E5 中间，就是高音 D（Re）。', anchor: false },
    9: { pos: '第四间（FACE 的 E）', tip: '四个空格 F-A-C-E 的最后一个字母 E（高音 Mi）。', anchor: false },
    10: { pos: '第五线（最顶线）', tip: '五线谱最上面一条线，是高音 F（Fa），位置高，声音很清亮。', anchor: false },
    11: { pos: '上加一间', tip: '站在五线谱最顶线上面，就是高音 G（Sol）。', anchor: false },
    12: { pos: '上加一线', tip: '高音区穿糖葫芦的短线音，比顶线 F5 再高 2 个白键，是高音 A（La）。', anchor: false },
    13: { pos: '上加二间', tip: '贴在上加一线之上，是高音 B（Si）。', anchor: false },
    14: { pos: '上加二线', tip: '穿过两条上加短线，就是超高音 C6（高两个八度的 Do）！', anchor: true }
  };

  // 低音谱号常用口诀（用于大谱表参考）
  const BASS_MNEMONICS = {
    '-7': { pos: '低音第二间', tip: '低音谱号从下往上第 2 个空格，是低八度的 C3（低音 Do）。' },
    '-6': { pos: '低音第三线', tip: '低音谱表正中间那条线，是 D3（低音 Re）。' },
    '-5': { pos: '低音第三间', tip: '低音谱表第 3 个空格，是 E3（低音 Mi）。' },
    '-4': { pos: '低音第四线 · ★ 锚点', tip: '低音谱号 𝄢 右边两个小圆点夹住的线，永远是 F3（所以叫 F 谱号）！' },
    '-3': { pos: '低音第四间', tip: '低音谱表最上面一个空格，是 G3（低音 Sol）。' },
    '-2': { pos: '低音第五线', tip: '低音谱表最顶上那条线，是 A3（低音 La）。' },
    '-1': { pos: '低音上加一间', tip: '坐在低音谱表头顶上，差一格就到中央 C 了，是 B3（低音 Si）。' },
    0: { pos: '低音上加一线 · 中央 C', tip: '中央 C 是高音与低音两张谱表的桥梁！在低音谱表上加一线，在高音谱表下加一线。' }
  };

  // 右手五指基础位置建议指法（C4~G4 用 1-5 指，高音区示意顺指）
  const FINGER_HINT = {
    60: { num: 1, name: '大拇指 (1指)' },
    61: { num: 2, name: '食指 (2指 · 黑键)' },
    62: { num: 2, name: '食指 (2指)' },
    63: { num: 3, name: '中指 (3指 · 黑键)' },
    64: { num: 3, name: '中指 (3指)' },
    65: { num: 4, name: '无名指 (4指)' },
    66: { num: 4, name: '无名指 (4指 · 黑键)' },
    67: { num: 5, name: '小拇指 (5指)' },
    68: { num: 3, name: '中指 (3指 · 黑键)' },
    69: { num: 3, name: '中指/无名指 (换指)' },
    70: { num: 4, name: '无名指 (4指 · 黑键)' },
    71: { num: 4, name: '无名指 (4指)' },
    72: { num: 5, name: '小拇指 (5指) 或移位1指' },
    74: { num: 2, name: '右手上移 · 食指' },
    76: { num: 3, name: '右手上移 · 中指' },
    77: { num: 4, name: '右手上移 · 无名指' },
    79: { num: 5, name: '右手上移 · 小拇指' }
  };

  function midiToFreq(midi) {
    return +(440 * Math.pow(2, (midi - 69) / 12)).toFixed(2);
  }

  function formatJianpu(semitone, octave) {
    const base = JIANPU_BASE[semitone];
    // C4 所在八度（octave === 4）无点；高八度上方加点，低八度下方加点
    return {
      text: base,
      dotsAbove: octave > 4 ? octave - 4 : 0,
      dotsBelow: octave < 4 ? 4 - octave : 0,
      display:
        base +
        (octave === 5 ? '̇' : octave >= 6 ? '̈' : octave === 3 ? '̣' : '')
    };
  }

  function getNoteInfo(midi, preferFlat) {
    const m = Math.round(midi);
    const octave = Math.floor(m / 12) - 1;
    const semitone = ((m % 12) + 12) % 12;
    const isBlack = !WHITE_SEMITONES.has(semitone);

    // 默认用升号记谱；如果指定降号且是黑键，则将五线谱位置向上挪一格并标 ♭
    let diatonicInOctave = SEMITONE_TO_DIATONIC[semitone];
    let accidental = isBlack ? 'sharp' : null;
    let displayOctave = octave;

    if (isBlack && preferFlat) {
      accidental = 'flat';
      diatonicInOctave += 1;
      if (diatonicInOctave >= 7) {
        diatonicInOctave = 0;
        displayOctave += 1;
      }
    }

    const step = (displayOctave - 4) * 7 + diatonicInOctave; // C4 = 0
    const letterSharp = NOTE_LETTERS[semitone];
    const letterFlat = FLAT_NAMES[semitone];
    const name = `${preferFlat ? letterFlat : letterSharp}${octave}`;
    const nameSharp = `${letterSharp}${octave}`;
    const nameFlat = `${letterFlat}${octave}`;
    const jianpu = formatJianpu(semitone, octave);
    const solfege = SOLFEGE_BASE[semitone];
    const freq = midiToFreq(m);
    const color = RAINBOW_COLORS[semitone];
    const keyChar = MIDI_TO_KEY[m] || '';
    const finger = FINGER_HINT[m] || { num: 3, name: '自然顺指按压' };

    // 记忆口诀
    let trebleInfo = TREBLE_MNEMONICS[step] || {
      pos: step > 10 ? '高音加线区' : '低音加线区',
      tip: `距离中央 C ${step >= 0 ? '高' : '低'} ${Math.abs(step)} 个白键位置。`,
      anchor: false
    };

    let tip = trebleInfo.tip;
    let posLabel = trebleInfo.pos;
    if (isBlack) {
      if (accidental === 'flat') {
        const upperLetter = ['C', 'D', 'E', 'F', 'G', 'A', 'B'][diatonicInOctave];
        posLabel = `${trebleInfo.pos} + 降号 ♭`;
        tip = `带有降号 ♭（Flat）表示把 ${upperLetter}${displayOctave} 往左挪半格——按下紧邻它左边的黑键！`;
      } else {
        const lowerLetter = ['C', 'D', 'E', 'F', 'G', 'A', 'B'][diatonicInOctave];
        posLabel = `${trebleInfo.pos} + 升号 ♯`;
        tip = `带有升号 ♯（Sharp）表示把 ${lowerLetter}${octave} 往右挪半格——按下紧邻它右边的黑键！`;
      }
    }

    const bassInfo = BASS_MNEMONICS[step] || null;

    return {
      midi: m,
      octave,
      semitone,
      isBlack,
      step,
      accidental,
      name,
      nameSharp,
      nameFlat,
      letter: preferFlat ? letterFlat : letterSharp,
      jianpu,
      solfege,
      freq,
      color,
      keyChar,
      finger,
      posLabel,
      tip,
      isAnchor: !isBlack && !!trebleInfo.anchor,
      bassInfo
    };
  }

  // 预构建 C3 (48) ~ C6 (84) 快速查询表
  const NOTES_BY_MIDI = {};
  for (let m = 48; m <= 84; m++) {
    NOTES_BY_MIDI[m] = getNoteInfo(m, false);
  }

  function whiteKeyDistance(midiA, midiB) {
    const a = getNoteInfo(midiA, false);
    const b = getNoteInfo(midiB, false);
    return b.step - a.step;
  }

  // =========================================================
  // 经典验证曲目库（全部精确校验，覆盖零基础到进阶）
  // beats: 0.5=八分, 1=四分, 1.5=附点四分, 2=二分, 4=全音符
  // =========================================================
  const MELODIES = [
    {
      id: 'twinkle',
      title: '小星星',
      subtitle: 'Twinkle Twinkle · 最经典的零基础第一首',
      level: 1,
      timeSig: '4/4',
      bpm: 100,
      tags: ['只需 6 个白键', '全白键'],
      notes: [
        { midi: 60, beats: 1 }, { midi: 60, beats: 1 }, { midi: 67, beats: 1 }, { midi: 67, beats: 1 },
        { midi: 69, beats: 1 }, { midi: 69, beats: 1 }, { midi: 67, beats: 2 },
        { midi: 65, beats: 1 }, { midi: 65, beats: 1 }, { midi: 64, beats: 1 }, { midi: 64, beats: 1 },
        { midi: 62, beats: 1 }, { midi: 62, beats: 1 }, { midi: 60, beats: 2 }
      ]
    },
    {
      id: 'ode',
      title: '欢乐颂（贝多芬）',
      subtitle: 'Ode to Joy · 右手五指完全不用挪窝！',
      level: 1,
      timeSig: '4/4',
      bpm: 104,
      tags: ['纯五指 C-G', '零换指'],
      notes: [
        { midi: 64, beats: 1 }, { midi: 64, beats: 1 }, { midi: 65, beats: 1 }, { midi: 67, beats: 1 },
        { midi: 67, beats: 1 }, { midi: 65, beats: 1 }, { midi: 64, beats: 1 }, { midi: 62, beats: 1 },
        { midi: 60, beats: 1 }, { midi: 60, beats: 1 }, { midi: 62, beats: 1 }, { midi: 64, beats: 1 },
        { midi: 64, beats: 1.5 }, { midi: 62, beats: 0.5 }, { midi: 62, beats: 2 }
      ]
    },
    {
      id: 'mary',
      title: '玛丽有只小羊羔',
      subtitle: 'Mary Had a Little Lamb · 只用 4 个琴键！',
      level: 1,
      timeSig: '4/4',
      bpm: 108,
      tags: ['仅 4 个键', '极速通关'],
      notes: [
        { midi: 64, beats: 1 }, { midi: 62, beats: 1 }, { midi: 60, beats: 1 }, { midi: 62, beats: 1 },
        { midi: 64, beats: 1 }, { midi: 64, beats: 1 }, { midi: 64, beats: 2 },
        { midi: 62, beats: 1 }, { midi: 62, beats: 1 }, { midi: 62, beats: 2 },
        { midi: 64, beats: 1 }, { midi: 67, beats: 1 }, { midi: 67, beats: 2 }
      ]
    },
    {
      id: 'tigers',
      title: '两只老虎',
      subtitle: 'Frère Jacques · 熟悉到闭眼都能唱',
      level: 1,
      timeSig: '4/4',
      bpm: 108,
      tags: ['纯五指 C-G', '级进练习'],
      notes: [
        { midi: 60, beats: 1 }, { midi: 62, beats: 1 }, { midi: 64, beats: 1 }, { midi: 60, beats: 1 },
        { midi: 60, beats: 1 }, { midi: 62, beats: 1 }, { midi: 64, beats: 1 }, { midi: 60, beats: 1 },
        { midi: 64, beats: 1 }, { midi: 65, beats: 1 }, { midi: 67, beats: 2 },
        { midi: 64, beats: 1 }, { midi: 65, beats: 1 }, { midi: 67, beats: 2 }
      ]
    },
    {
      id: 'birthday',
      title: '生日快乐歌',
      subtitle: 'Happy Birthday · 学会这首随时露一手',
      level: 2,
      timeSig: '3/4',
      bpm: 104,
      tags: ['3/4 拍', '跨越 C5'],
      notes: [
        { midi: 67, beats: 0.5 }, { midi: 67, beats: 0.5 }, { midi: 69, beats: 1 }, { midi: 67, beats: 1 },
        { midi: 72, beats: 1 }, { midi: 71, beats: 2 },
        { midi: 67, beats: 0.5 }, { midi: 67, beats: 0.5 }, { midi: 69, beats: 1 }, { midi: 67, beats: 1 },
        { midi: 74, beats: 1 }, { midi: 72, beats: 2 }
      ]
    },
    {
      id: 'farewell',
      title: '送别（长亭外）',
      subtitle: '经典抒情旋律 · 练习八度大跳与附点节奏',
      level: 2,
      timeSig: '4/4',
      bpm: 84,
      tags: ['抒情慢板', '跨度 C4-C5'],
      notes: [
        { midi: 67, beats: 1 }, { midi: 64, beats: 0.5 }, { midi: 67, beats: 0.5 }, { midi: 72, beats: 2 },
        { midi: 69, beats: 1 }, { midi: 72, beats: 1 }, { midi: 67, beats: 2 },
        { midi: 67, beats: 1 }, { midi: 60, beats: 0.5 }, { midi: 62, beats: 0.5 }, { midi: 64, beats: 1 },
        { midi: 62, beats: 0.5 }, { midi: 60, beats: 0.5 }, { midi: 62, beats: 2 }
      ]
    },
    {
      id: 'jasmine',
      title: '茉莉花（主题）',
      subtitle: '中国五声调式之美 · 优美流畅',
      level: 2,
      timeSig: '4/4',
      bpm: 92,
      tags: ['五声音阶', '民族经典'],
      notes: [
        { midi: 64, beats: 1 }, { midi: 64, beats: 0.5 }, { midi: 67, beats: 0.5 },
        { midi: 69, beats: 0.5 }, { midi: 72, beats: 0.5 }, { midi: 72, beats: 0.5 }, { midi: 69, beats: 0.5 },
        { midi: 67, beats: 1 }, { midi: 67, beats: 0.5 }, { midi: 69, beats: 0.5 }, { midi: 67, beats: 2 }
      ]
    },
    {
      id: 'canon',
      title: '卡农（经典下行主题）',
      subtitle: 'Pachelbel Canon (C大调版) · 高音区识谱神器',
      level: 3,
      timeSig: '4/4',
      bpm: 88,
      tags: ['高音区', '经典下行'],
      notes: [
        { midi: 76, beats: 2 }, { midi: 74, beats: 2 },
        { midi: 72, beats: 2 }, { midi: 71, beats: 2 },
        { midi: 69, beats: 2 }, { midi: 67, beats: 2 },
        { midi: 69, beats: 2 }, { midi: 71, beats: 2 },
        { midi: 72, beats: 2 }
      ]
    }
  ];

  // =========================================================
  // 智能悦耳随机谱子生成器
  // 用级进优先 + 适度跳进 + 回归主音，让随机练习曲也真正好听！
  // =========================================================
  const DIFFICULTY_CONFIGS = {
    1: {
      id: 1,
      name: 'Lv.1 五指入门',
      desc: '只考中央 C 到 G（1-2-3-4-5），右手 5 根手指不用移动！',
      pool: [60, 62, 64, 65, 67],
      length: 8,
      maxLeapIdx: 2,
      rhythms: [1, 1, 1, 2],
      endsOn: [60, 64, 67]
    },
    2: {
      id: 2,
      name: 'Lv.2 完整八度',
      desc: '覆盖整个 C4–C5（1 到高音 1̇）8 个白键，练熟基础高音谱表。',
      pool: [60, 62, 64, 65, 67, 69, 71, 72],
      length: 10,
      maxLeapIdx: 3,
      rhythms: [1, 1, 1, 2],
      endsOn: [60, 67, 72]
    },
    3: {
      id: 3,
      name: 'Lv.3 高音跨度',
      desc: '扩展到 C4–G5（五线谱五条线全覆盖 + 上加一间），真正看谱识音。',
      pool: [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79],
      length: 12,
      maxLeapIdx: 3,
      rhythms: [1, 1, 0.5, 2],
      endsOn: [60, 67, 72]
    },
    4: {
      id: 4,
      name: 'Lv.4 黑键探险',
      desc: '在 C4–C5 中加入常见黑键（♯F、♯C、♭B），实战升降号反应力！',
      pool: [60, 61, 62, 64, 65, 66, 67, 69, 70, 71, 72],
      preferFlatMidis: new Set([70]), // Bb4
      length: 10,
      maxLeapIdx: 3,
      rhythms: [1, 1, 2],
      endsOn: [60, 67, 72]
    }
  };

  function generateRandomScore(level, customLength) {
    const cfg = DIFFICULTY_CONFIGS[level] || DIFFICULTY_CONFIGS[1];
    const pool = cfg.pool;
    const len = customLength || cfg.length;
    const notes = [];

    // 起始音从稳定的主和弦音（C / E / G）里选，听起来像一段真正的旋律
    const startCandidates = pool.filter((m) => [60, 64, 67, 72].includes(m));
    let currentMidi = startCandidates[Math.floor(Math.random() * startCandidates.length)] || pool[0];
    let currentIdx = pool.indexOf(currentMidi);

    for (let i = 0; i < len; i++) {
      if (i > 0) {
        if (i === len - 1) {
          // 最后一个音落回主音或属音，产生完整的“句号感”
          const endPool = cfg.endsOn.filter((m) => pool.includes(m));
          let best = endPool[0];
          let minD = 999;
          endPool.forEach((m) => {
            const d = Math.abs(m - currentMidi);
            if (d < minD && d > 0) {
              minD = d;
              best = m;
            }
          });
          currentMidi = best || pool[0];
          currentIdx = pool.indexOf(currentMidi);
        } else {
          // 70% 级进 (±1~2), 20% 中度跳进 (±3), 10% 重复强调
          const r = Math.random();
          let delta = 0;
          if (r < 0.12) {
            delta = 0;
          } else if (r < 0.72) {
            delta = (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.72 ? 1 : 2);
          } else {
            delta = (Math.random() < 0.5 ? -1 : 1) * Math.min(cfg.maxLeapIdx, 3);
          }

          let nextIdx = currentIdx + delta;
          if (nextIdx < 0) nextIdx = Math.min(pool.length - 1, Math.abs(delta));
          if (nextIdx >= pool.length) nextIdx = Math.max(0, pool.length - 1 - Math.abs(delta));

          // Lv.4 避免连续两个都是黑键，保持新手可读且悦耳
          if (level === 4 && !WHITE_SEMITONES.has(pool[currentIdx] % 12) && !WHITE_SEMITONES.has(pool[nextIdx] % 12)) {
            nextIdx = Math.min(pool.length - 1, nextIdx + 1);
          }

          currentIdx = nextIdx;
          currentMidi = pool[currentIdx];
        }
      }

      // 节奏排布：每 4 拍左右自然收束，最后一音用 2 拍长音
      const beats = i === len - 1 ? 2 : (i % 4 === 3 && Math.random() < 0.45 ? 2 : 1);
      const preferFlat = cfg.preferFlatMidis ? cfg.preferFlatMidis.has(currentMidi) : false;
      notes.push({ midi: currentMidi, beats, preferFlat });
    }

    const seedTag = Math.floor(100 + Math.random() * 900);
    return {
      id: `random-${level}-${seedTag}`,
      title: `随机练习曲 #${seedTag}`,
      subtitle: `${cfg.name} · ${len} 个音符 · 按准即过`,
      level,
      timeSig: '4/4',
      bpm: 96,
      isRandom: true,
      notes
    };
  }

  // =========================================================
  // 和弦与万能流行和弦进行数据（Section 3 原理实验室）
  // =========================================================
  const CHORD_TYPES = {
    major: {
      id: 'major',
      name: '大三和弦 (Major)',
      formula: '根音 + 4半音 + 3半音',
      intervals: [0, 4, 7],
      mood: '☀️ 明亮 · 开心 · 坚定',
      color: '#f5b858',
      desc: '最阳光、最稳定的和弦。大部分欢快儿歌、励志流行歌的主心骨！注意中间那个音（三音）比根音高 4 个半音。'
    },
    minor: {
      id: 'minor',
      name: '小三和弦 (Minor)',
      formula: '根音 + 3半音 + 4半音',
      intervals: [0, 3, 7],
      mood: '🌧️ 忧伤 · 温柔 · 电影感',
      color: '#60a5fa',
      desc: '仅仅把大三和弦中间那个音「往下挪 1 个半音」，情绪瞬间从大晴天变成下雨天！这就是音乐情绪开关的秘密。'
    },
    maj7: {
      id: 'maj7',
      name: '大七和弦 (Maj7)',
      formula: '根音 + 4 + 3 + 4 半音',
      intervals: [0, 4, 7, 11],
      mood: '✨ 梦幻 · 咖啡馆 · 爵士 Lo-Fi',
      color: '#c084fc',
      desc: '在大三和弦顶上再叠一个「大七度」，立刻拥有高级的都市夜景、日系 CityPop 与咖啡厅氛围。'
    },
    sus4: {
      id: 'sus4',
      name: '挂留四和弦 (Sus4)',
      formula: '根音 + 5半音 + 2半音',
      intervals: [0, 5, 7],
      mood: '🍃 悬空 · 期待 · 清澈史诗',
      color: '#34d399',
      desc: '把决定悲喜的三音暂时藏起来换成四音，像一口悬在半空的气，紧接着落回大三和弦时会有强烈的释然感！'
    },
    dim: {
      id: 'dim',
      name: '减三和弦 (Dim)',
      formula: '根音 + 3半音 + 3半音',
      intervals: [0, 3, 6],
      mood: '⚡ 紧张 · 悬疑 · 侦探片',
      color: '#fb7185',
      desc: '两个连续的小三度叠在一起，外侧构成不协和的“三全音”，常用于悬疑电影转场或强烈的情感推高！'
    }
  };

  const PROGRESSIONS = [
    {
      id: 'pop-1564',
      name: '1 - 5 - 6 - 4 · 万能流行神曲进行',
      desc: '《晴天》《平凡之路》《Let It Be》等无数金曲都在用的王牌套路：明亮出发 → 温暖上扬 → 微微抒情 → 充满希望！',
      chords: [
        { label: 'C (1级)', sub: '大三 · 阳光起点', midis: [60, 64, 67], bass: 48 },
        { label: 'G (5级)', sub: '大三 · 舒展开阔', midis: [59, 62, 67], bass: 55 },
        { label: 'Am (6级)', sub: '小三 · 淡淡感伤', midis: [60, 64, 69], bass: 57 },
        { label: 'F (4级)', sub: '大三 · 温暖托举', midis: [60, 65, 69], bass: 53 }
      ]
    },
    {
      id: 'anime-4536',
      name: '4 - 5 - 3 - 6 · 日系动漫治愈进行',
      desc: '又称“王道进行”——《千与千寻》《打上花火》及海量日漫主题曲标配，一响起就有青春夏日的微风感！',
      chords: [
        { label: 'F (4级)', sub: '大三 · 迎风起跑', midis: [60, 65, 69], bass: 53 },
        { label: 'G (5级)', sub: '大三 · 情绪推高', midis: [59, 62, 67], bass: 55 },
        { label: 'Em (3级)', sub: '小三 · 细腻心动', midis: [59, 64, 67], bass: 52 },
        { label: 'Am (6级)', sub: '小三 · 温柔余韵', midis: [60, 64, 69], bass: 57 }
      ]
    },
    {
      id: 'ballad-1645',
      name: '1 - 6 - 4 - 5 · 复古抒情老歌进行',
      desc: '上世纪 50 年代到今天的经典慢情歌结构，情绪循环自然柔和，新手随便哼几句就能即兴写歌！',
      chords: [
        { label: 'C (1级)', sub: '大三 · 安心回归', midis: [60, 64, 67], bass: 48 },
        { label: 'Am (6级)', sub: '小三 · 娓娓道来', midis: [60, 64, 69], bass: 57 },
        { label: 'F (4级)', sub: '大三 · 情感铺展', midis: [60, 65, 69], bass: 53 },
        { label: 'G (5级)', sub: '大三 · 期待回家', midis: [59, 62, 67], bass: 55 }
      ]
    }
  ];

  // 大调音阶半音公式：全-全-半-全-全-全-半
  const MAJOR_SCALE_STEPS = [0, 2, 4, 5, 7, 9, 11, 12];
  const MAJOR_STEP_LABELS = ['全', '全', '半', '全', '全', '全', '半'];

  global.MusicData = {
    NOTE_LETTERS,
    FLAT_NAMES,
    WHITE_SEMITONES,
    SEMITONE_TO_DIATONIC,
    DIATONIC_TO_SEMITONE,
    SOLFEGE_BASE,
    JIANPU_BASE,
    RAINBOW_COLORS,
    MIDI_TO_KEY,
    KEY_TO_MIDI,
    NOTES_BY_MIDI,
    MELODIES,
    DIFFICULTY_CONFIGS,
    CHORD_TYPES,
    PROGRESSIONS,
    MAJOR_SCALE_STEPS,
    MAJOR_STEP_LABELS,
    midiToFreq,
    getNoteInfo,
    whiteKeyDistance,
    generateRandomScore
  };
})(window);
