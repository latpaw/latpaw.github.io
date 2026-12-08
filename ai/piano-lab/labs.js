/**
 * 零基础钢琴工坊 · Section 03 音乐与声学原理互动实验室
 * 1. 声波示波器：频率、八度 2:1 翻倍、协和度与拍频
 * 2. 十二平均律与「全全半全全全半」任意大调生成器
 * 3. 和弦情绪调色盘 & 万能流行和弦进行机
 * 4. 节拍与律动实验器（4/4、3/4、2/4、6/8）
 */
(function (global) {
  'use strict';

  /* =========================================================
     LAB 1 · 声波示波器与八度/协和度实验
     ========================================================= */
  function initWaveLab() {
    const canvas = document.getElementById('waveCanvas');
    const presetWrap = document.getElementById('wavePresets');
    const infoTitle = document.getElementById('waveTitle');
    const infoDesc = document.getElementById('waveDesc');
    const infoRatio = document.getElementById('waveRatio');
    const btnPlayPure = document.getElementById('wavePlayPure');
    const btnPlayPiano = document.getElementById('wavePlayPiano');
    if (!canvas || !presetWrap) return;

    const PRESETS = [
      {
        id: 'single',
        label: '单音 C4',
        midis: [60],
        ratio: '1 : 1 · 261.63 Hz',
        title: '单音 C4（中央 C）—— 声音本质是空气的规律振动',
        desc: '琴弦每秒来回振动 261.63 次（261.63 Hz），推动空气形成平滑的正弦波。振动越快，音调越高；振动越慢，声音越低沉。'
      },
      {
        id: 'octave',
        label: '纯八度 C4+C5 (1:2)',
        midis: [60, 72],
        ratio: '1 : 2 · 频率精确翻倍',
        title: '为什么低音 Do 和高音 Do 听起来像「同一个音」？',
        desc: '观察波形：C5 (523.25 Hz) 的频率正好是 C4 (261.63 Hz) 的 2 倍！每当低音完成 1 个波峰，高音刚好完成 2 个波峰，波峰严丝合缝地锁在一起——这就是“八度循环”的物理奇迹！'
      },
      {
        id: 'fifth',
        label: '纯五度 C4+G4 (2:3)',
        midis: [60, 67],
        ratio: '2 : 3 · 极致和谐',
        title: '纯五度（Do + Sol）—— 宇宙中最和谐的搭档',
        desc: 'C4 与 G4 的频率比极接近 2:3（约 1.498 倍）。叠加后的合成波形（金色曲线）周期清晰规整，人耳听起来宽广、稳重、充满力量感！'
      },
      {
        id: 'third',
        label: '大三度 C4+E4 (4:5)',
        midis: [60, 64],
        ratio: '4 : 5 · 甜美温暖',
        title: '大三度（Do + Mi）—— 开心和弦的灵魂密码',
        desc: '频率比约为 4:5，叠加波形饱满而富有色彩。把大三度加上纯五度（C + E + G），就是最经典的 C 大三和弦！'
      },
      {
        id: 'clash',
        label: '小二度 C4+C♯4 (刺耳拍频)',
        midis: [60, 61],
        ratio: '15 : 16 · 剧烈干涉',
        title: '为什么相邻的半音同时按下去会觉得「打架、刺耳」？',
        desc: '两个频率太接近（261.6Hz vs 277.2Hz），波峰与波谷反复错位、相互抵消又叠加，形成忽大忽小的“拍频震颤”（看合成波的剧烈起伏！），这就是电影配乐制造惊悚紧张感的原理。'
      }
    ];

    let active = PRESETS[1]; // 默认展示最令人恍然大悟的「纯八度 1:2」
    let phase = 0;

    function renderPresets() {
      presetWrap.innerHTML = '';
      PRESETS.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lab-chip' + (p.id === active.id ? ' is-active' : '');
        btn.textContent = p.label;
        btn.addEventListener('click', () => {
          active = p;
          renderPresets();
          syncText();
          playCurrent('piano');
        });
        presetWrap.appendChild(btn);
      });
    }

    function syncText() {
      infoTitle.textContent = active.title;
      infoDesc.textContent = active.desc;
      infoRatio.textContent = active.ratio;
    }

    function playCurrent(mode) {
      if (mode === 'pure') {
        active.midis.forEach((m) => {
          global.PianoAudio.playPureTone(global.MusicData.midiToFreq(m), 1.15);
        });
      } else {
        global.PianoAudio.playChord(active.midis, { duration: 1.35, velocity: 0.68, strum: 0.03 });
      }
    }

    if (btnPlayPure) btnPlayPure.addEventListener('click', () => playCurrent('pure'));
    if (btnPlayPiano) btnPlayPiano.addEventListener('click', () => playCurrent('piano'));

    const ctx = canvas.getContext('2d');
    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const w = Math.round(rect.width * dpr);
        const h = Math.round(rect.height * dpr);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }

        ctx.clearRect(0, 0, w, h);
        const isLight = document.documentElement.dataset.theme === 'light';

        // 中心基准轴与网格
        ctx.strokeStyle = isLight ? 'rgba(22,27,38,0.09)' : 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();

        const baseFreq = global.MusicData.midiToFreq(active.midis[0]);
        const freqs = active.midis.map((m) => global.MusicData.midiToFreq(m));
        const cyclesOnScreen = 3.2;
        const amp = h * (freqs.length > 1 ? 0.19 : 0.28);

        // 单个分波
        const colors = ['#38bdf8', '#fb7185'];
        freqs.forEach((f, i) => {
          const rel = f / baseFreq;
          ctx.strokeStyle = colors[i % colors.length];
          ctx.lineWidth = (freqs.length > 1 ? 1.8 : 2.8) * dpr;
          ctx.globalAlpha = freqs.length > 1 ? 0.65 : 0.95;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 2) {
            const t = (x / w) * cyclesOnScreen * Math.PI * 2;
            const y = h / 2 - Math.sin(t * rel - phase * rel) * amp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });

        // 叠加合成波（双音时显示金色干涉波形）
        if (freqs.length > 1) {
          ctx.strokeStyle = '#f5b858';
          ctx.lineWidth = 2.8 * dpr;
          ctx.globalAlpha = 0.98;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 2) {
            const t = (x / w) * cyclesOnScreen * Math.PI * 2;
            let sum = 0;
            freqs.forEach((f) => {
              const rel = f / baseFreq;
              sum += Math.sin(t * rel - phase * rel);
            });
            const y = h / 2 - (sum / freqs.length) * (h * 0.34);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      phase += 0.032;
      requestAnimationFrame(draw);
    }

    renderPresets();
    syncText();
    requestAnimationFrame(draw);
  }

  /* =========================================================
     LAB 2 · 十二平均律与「全-全-半-全-全-全-半」大调生成器
     ========================================================= */
  function initScaleLab() {
    const rootWrap = document.getElementById('scaleRoots');
    const formulaWrap = document.getElementById('scaleFormula');
    const pianoSlot = document.getElementById('scalePianoSlot');
    const insightEl = document.getElementById('scaleInsight');
    const btnPlay = document.getElementById('scalePlayBtn');
    if (!rootWrap || !pianoSlot) return;

    const ROOTS = [
      { semi: 0, label: 'C 大调', note: 'C' },
      { semi: 7, label: 'G 大调', note: 'G' },
      { semi: 2, label: 'D 大调', note: 'D' },
      { semi: 5, label: 'F 大调', note: 'F' },
      { semi: 9, label: 'A 大调', note: 'A' },
      { semi: 4, label: 'E 大调', note: 'E' },
      { semi: 10, label: 'B♭ 大调', note: 'B♭' },
      { semi: 6, label: 'F♯ 大调', note: 'F♯' }
    ];

    let selectedRoot = ROOTS[0];
    let playTimers = [];

    const piano = new global.PianoKeyboard(pianoSlot, {
      startMidi: 60,
      endMidi: 83, // C4 ~ B5（确保从任何根音起都能完整展示 1 个八度大调音阶）
      showPitch: true,
      showJianpu: false,
      showKeys: false,
      showRainbow: false,
      compact: true,
      onNoteOn: () => {}
    });

    function getScaleMidis(semi) {
      const base = 60 + semi;
      return global.MusicData.MAJOR_SCALE_STEPS.map((offset) => base + offset);
    }

    function render() {
      rootWrap.innerHTML = '';
      ROOTS.forEach((r) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lab-chip' + (r.semi === selectedRoot.semi ? ' is-active' : '');
        btn.textContent = r.label;
        btn.addEventListener('click', () => {
          stopPlay();
          selectedRoot = r;
          render();
          playScale();
        });
        rootWrap.appendChild(btn);
      });

      const midis = getScaleMidis(selectedRoot.semi);
      const solfege = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', '高Do'];
      const blackCount = midis.slice(0, 7).filter((m) => global.MusicData.getNoteInfo(m).isBlack).length;

      // 高亮音阶琴键
      piano.setHighlights(
        midis.map((m, idx) => ({
          midi: m,
          type: idx === 0 || idx === 7 ? 'selected' : 'scale',
          badge: idx === 0 ? '1·根' : String((idx % 7) + 1)
        }))
      );

      // 渲染 全-全-半-全-全-全-半 链条
      const steps = global.MusicData.MAJOR_STEP_LABELS;
      let html = '';
      midis.forEach((m, idx) => {
        const info = global.MusicData.getNoteInfo(m, selectedRoot.semi === 5 || selectedRoot.semi === 10);
        html += `<span class="scale-node ${info.isBlack ? 'is-black-note' : ''}"><b>${info.letter.replace('#', '♯')}</b><small>${solfege[idx]}</small></span>`;
        if (idx < steps.length) {
          const isHalf = steps[idx] === '半';
          html += `<span class="scale-step ${isHalf ? 'is-half' : 'is-whole'}">${steps[idx]}</span>`;
        }
      });
      formulaWrap.innerHTML = html;

      if (selectedRoot.semi === 0) {
        insightEl.innerHTML = '<strong>为什么 C 大调全是白键？</strong> 因为白键本身在 E–F（3–4）和 B–C（7–1）之间天生就没有黑键（相差 1 个半音），其余白键中间夹着黑键（相差 2 个半音 = 1 全音），刚好天然严丝合缝地满足 <b>「全-全-半-全-全-全-半」</b>！';
      } else {
        insightEl.innerHTML = `<strong>${selectedRoot.label} 需要用到 ${blackCount} 个黑键！</strong> 把起点换到 ${selectedRoot.note} 后，为了继续保持动听的「全-全-半-全-全-全-半」距离，就必须借用 ${blackCount} 个黑键来修正间距——这就是乐谱开头「调号（几个♯或♭）」的真正来源！`;
      }
    }

    function stopPlay() {
      playTimers.forEach((t) => clearTimeout(t));
      playTimers = [];
    }

    function playScale() {
      stopPlay();
      const midis = getScaleMidis(selectedRoot.semi);
      midis.forEach((m, i) => {
        const tid = setTimeout(() => {
          global.PianoAudio.playNote(m, { duration: i === midis.length - 1 ? 0.85 : 0.34, velocity: 0.78 });
          piano.flashKey(m, 260, 'is-pressed');
        }, i * 240);
        playTimers.push(tid);
      });
    }

    if (btnPlay) btnPlay.addEventListener('click', playScale);
    render();
  }

  /* =========================================================
     LAB 3 · 和弦情绪调色盘 & 万能流行和弦进行机
     ========================================================= */
  function initChordLab() {
    const typeWrap = document.getElementById('chordTypes');
    const rootWrap = document.getElementById('chordRoots');
    const pianoSlot = document.getElementById('chordPianoSlot');
    const moodBadge = document.getElementById('chordMood');
    const formulaText = document.getElementById('chordFormula');
    const descText = document.getElementById('chordDesc');
    const btnBlock = document.getElementById('chordPlayBlock');
    const btnArp = document.getElementById('chordPlayArp');

    const progTabs = document.getElementById('progTabs');
    const progDesc = document.getElementById('progDesc');
    const progCards = document.getElementById('progCards');
    const btnProgLoop = document.getElementById('progLoopBtn');

    if (!typeWrap || !pianoSlot) return;

    const ROOTS = [
      { midi: 60, name: 'C' },
      { midi: 62, name: 'D' },
      { midi: 64, name: 'E' },
      { midi: 65, name: 'F' },
      { midi: 67, name: 'G' },
      { midi: 69, name: 'A' }
    ];

    let activeTypeId = 'major';
    let activeRoot = ROOTS[0];

    const piano = new global.PianoKeyboard(pianoSlot, {
      startMidi: 60,
      endMidi: 83,
      showPitch: true,
      showJianpu: false,
      showKeys: false,
      showRainbow: false,
      compact: true
    });

    function getChordMidis() {
      const def = global.MusicData.CHORD_TYPES[activeTypeId];
      return def.intervals.map((iv) => activeRoot.midi + iv);
    }

    function playCurrentChord(strum) {
      const midis = getChordMidis();
      global.PianoAudio.playChord(midis, { strum: strum || 0, duration: 1.25, velocity: 0.66 });
      midis.forEach((m, i) => {
        setTimeout(() => piano.flashKey(m, 550, 'is-pressed'), i * (strum ? strum * 1000 : 0));
      });
    }

    function renderBuilder() {
      typeWrap.innerHTML = '';
      Object.values(global.MusicData.CHORD_TYPES).forEach((ct) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lab-chip' + (ct.id === activeTypeId ? ' is-active' : '');
        btn.textContent = ct.name;
        btn.addEventListener('click', () => {
          activeTypeId = ct.id;
          renderBuilder();
          playCurrentChord(0.035);
        });
        typeWrap.appendChild(btn);
      });

      rootWrap.innerHTML = '';
      ROOTS.forEach((r) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mini-pill' + (r.midi === activeRoot.midi ? ' is-active' : '');
        btn.textContent = `根音 ${r.name}`;
        btn.addEventListener('click', () => {
          activeRoot = r;
          renderBuilder();
          playCurrentChord(0.035);
        });
        rootWrap.appendChild(btn);
      });

      const def = global.MusicData.CHORD_TYPES[activeTypeId];
      const midis = getChordMidis();
      const noteNames = midis.map((m) => global.MusicData.getNoteInfo(m).letter.replace('#', '♯')).join(' + ');

      moodBadge.textContent = def.mood;
      moodBadge.style.borderColor = def.color;
      moodBadge.style.color = def.color;
      formulaText.textContent = `${activeRoot.name} ${def.name} = ${noteNames}（${def.formula}）`;
      descText.textContent = def.desc;

      piano.setHighlights(
        midis.map((m, idx) => ({
          midi: m,
          type: idx === 0 ? 'selected' : 'chord',
          badge: idx === 0 ? '根音' : (idx === 1 ? '悲喜音' : `${idx + 1}音`)
        }))
      );
    }

    if (btnBlock) btnBlock.addEventListener('click', () => playCurrentChord(0));
    if (btnArp) btnArp.addEventListener('click', () => playCurrentChord(0.095));
    renderBuilder();

    // Part B: 万能流行和弦进行体验机
    if (!progTabs || !progCards) return;
    let activeProg = global.MusicData.PROGRESSIONS[0];
    let loopTimer = null;
    let loopStep = 0;

    function playProgChord(chord, cardEl) {
      const notes = [chord.bass, ...chord.midis];
      global.PianoAudio.playChord(notes, { strum: 0.04, duration: 1.3, velocity: 0.62 });
      // 同时在上方小键盘高亮展示和弦组成音
      piano.setHighlights(chord.midis.map((m) => ({ midi: m, type: 'chord' })));
      progCards.querySelectorAll('.prog-card').forEach((c) => c.classList.remove('is-playing'));
      if (cardEl) cardEl.classList.add('is-playing');
    }

    function stopLoop() {
      if (loopTimer) {
        clearInterval(loopTimer);
        loopTimer = null;
      }
      if (btnProgLoop) btnProgLoop.textContent = '▶ 自动循环伴奏';
      progCards.querySelectorAll('.prog-card').forEach((c) => c.classList.remove('is-playing'));
    }

    function startLoop() {
      stopLoop();
      loopStep = 0;
      btnProgLoop.textContent = '⏹ 停止伴奏';
      const trigger = () => {
        const cards = progCards.querySelectorAll('.prog-card');
        const idx = loopStep % activeProg.chords.length;
        playProgChord(activeProg.chords[idx], cards[idx]);
        loopStep++;
      };
      trigger();
      loopTimer = setInterval(trigger, 1280);
    }

    function renderProg() {
      progTabs.innerHTML = '';
      global.MusicData.PROGRESSIONS.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lab-chip' + (p.id === activeProg.id ? ' is-active' : '');
        btn.textContent = p.name;
        btn.addEventListener('click', () => {
          stopLoop();
          activeProg = p;
          renderProg();
        });
        progTabs.appendChild(btn);
      });

      progDesc.textContent = activeProg.desc;
      progCards.innerHTML = '';
      activeProg.chords.forEach((ch) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'prog-card';
        card.innerHTML = `<b>${ch.label}</b><span>${ch.sub}</span><small>${ch.midis.map((m) => global.MusicData.getNoteInfo(m).letter).join(' · ')}</small>`;
        card.addEventListener('click', () => {
          stopLoop();
          playProgChord(ch, card);
        });
        progCards.appendChild(card);
      });
    }

    if (btnProgLoop) {
      btnProgLoop.addEventListener('click', () => {
        if (loopTimer) stopLoop();
        else startLoop();
      });
    }
    renderProg();
  }

  /* =========================================================
     LAB 4 · 节拍与律动实验室（4/4 vs 3/4 vs 2/4 vs 6/8）
     ========================================================= */
  function initBeatLab() {
    const meterWrap = document.getElementById('beatMeters');
    const dotsWrap = document.getElementById('beatDots');
    const bpmSlider = document.getElementById('beatBpm');
    const bpmOut = document.getElementById('beatBpmVal');
    const descEl = document.getElementById('beatDesc');
    const toggleBtn = document.getElementById('beatToggleBtn');
    if (!meterWrap || !dotsWrap) return;

    const METERS = [
      { id: '4/4', name: '4/4 拍 · 流行/摇滚', pattern: ['强', '弱', '次强', '弱'], desc: '最常见的节拍！每小节 4 拍，像走路一样稳健：嘭-哒-次-哒。90% 的流行歌、《小星星》《欢乐颂》都是它！' },
      { id: '3/4', name: '3/4 拍 · 圆舞曲华尔兹', pattern: ['强', '弱', '弱'], desc: '自带旋转跳舞的感觉！每小节 3 拍：嘭-恰-恰。《生日快乐歌》和古典华尔兹就是典型代表。' },
      { id: '2/4', name: '2/4 拍 · 进行曲', pattern: ['强', '弱'], desc: '干脆利落、昂首挺胸的「一二一」节奏！每小节 2 拍，常见于儿歌、舞曲与进行曲。' },
      { id: '6/8', name: '6/8 拍 · 浪漫摇篮曲', pattern: ['强', '弱', '弱', '次强', '弱', '弱'], desc: '像坐在摇晃的小船上，温柔又连绵！每小节 6 个八分音符，分成两组三连律动。' }
    ];

    let activeMeter = METERS[0];
    let bpm = 96;
    let running = false;
    let timer = null;
    let step = 0;

    function renderMeters() {
      meterWrap.innerHTML = '';
      METERS.forEach((m) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lab-chip' + (m.id === activeMeter.id ? ' is-active' : '');
        btn.textContent = m.name;
        btn.addEventListener('click', () => {
          activeMeter = m;
          step = 0;
          renderMeters();
          renderDots();
          if (running) restart();
        });
        meterWrap.appendChild(btn);
      });
      descEl.textContent = activeMeter.desc;
    }

    function renderDots() {
      dotsWrap.innerHTML = '';
      activeMeter.pattern.forEach((strength, idx) => {
        const el = document.createElement('div');
        el.className = 'beat-dot ' + (strength === '强' ? 'is-strong' : strength === '次强' ? 'is-mid' : 'is-weak');
        el.innerHTML = `<b>${idx + 1}</b><span>${strength}</span>`;
        dotsWrap.appendChild(el);
      });
    }

    function tick() {
      const dots = dotsWrap.querySelectorAll('.beat-dot');
      const idx = step % activeMeter.pattern.length;
      const strength = activeMeter.pattern[idx];
      dots.forEach((d, i) => d.classList.toggle('is-now', i === idx));

      if (strength === '强') {
        global.PianoAudio.playMetronome(true);
        global.PianoAudio.playNote(48, { duration: 0.25, velocity: 0.45 });
      } else if (strength === '次强') {
        global.PianoAudio.playMetronome(false);
        global.PianoAudio.playNote(55, { duration: 0.2, velocity: 0.35 });
      } else {
        global.PianoAudio.playMetronome(false);
      }
      step++;
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
      running = false;
      toggleBtn.textContent = '▶ 启动节拍体验';
      dotsWrap.querySelectorAll('.beat-dot').forEach((d) => d.classList.remove('is-now'));
    }

    function restart() {
      if (timer) clearInterval(timer);
      running = true;
      toggleBtn.textContent = '⏹ 停止节拍';
      const ms = activeMeter.id === '6/8' ? (60000 / bpm) * 0.55 : 60000 / bpm;
      tick();
      timer = setInterval(tick, ms);
    }

    if (bpmSlider) {
      bpmSlider.addEventListener('input', () => {
        bpm = Number(bpmSlider.value) || 96;
        bpmOut.textContent = `${bpm} BPM`;
        if (running) restart();
      });
    }

    toggleBtn.addEventListener('click', () => {
      if (running) stop();
      else restart();
    });

    renderMeters();
    renderDots();
  }

  /* =========================================================
     LAB 5 · 听音辨高：绝对音高 vs 相对音高 + 现实声音对照
     ========================================================= */
  function initEarLab(opts) {
    const sectionEl = document.getElementById('ear-lab');
    const pianoSlot = document.getElementById('earPianoSlot');
    const modeBtns = document.querySelectorAll('[data-ear-mode]');
    const tierBtns = document.querySelectorAll('[data-ear-tier]');
    const playBtn = document.getElementById('earPlayBtn');
    const nextBtn = document.getElementById('earNextBtn');
    const revealBtn = document.getElementById('earRevealBtn');
    const coachEl = document.getElementById('earCoachBar');
    const relStatEl = document.getElementById('earRelStat');
    const absStatEl = document.getElementById('earAbsStat');
    const streakEl = document.getElementById('earStreak');
    const realGrid = document.getElementById('realSoundsGrid');
    const realExplain = document.getElementById('realSoundExplain');
    const realCompareBtn = document.getElementById('realComparePianoBtn');
    if (!pianoSlot) return;

    const TIERS = {
      1: { name: '经典三音 (Do / Mi / Sol)', pool: [60, 64, 67] },
      2: { name: '五指音阶 (1-2-3-4-5)', pool: [60, 62, 64, 65, 67] },
      3: { name: '完整八度 (C4–C5)', pool: [60, 62, 64, 65, 67, 69, 71, 72] }
    };

    const INTERVAL_TIPS = {
      60: '同度（1 → 1）：和基准音 C4 一模一样，没有高低变化！',
      62: '大二度（1 → 2）：往上迈一小步，就像《两只老虎》开头的「两-只」！',
      64: '大三度（1 → 3）：明亮温暖的跳跃，就是阳光大三和弦的前两个音！',
      65: '纯四度（1 → 4）：坚定上扬，就像《婚礼进行曲》或《义勇军进行曲》开头！',
      67: '纯五度（1 → 5）：最宽广和谐的搭档，就像《小星星》里「一闪 → 一闪」的跳高！',
      69: '大六度（1 → 6）：舒展抒情的大跳，常见于浪漫流行歌副歌！',
      71: '大七度（1 → 7）：只差半步就冲上高音 Do，带着强烈的向上牵引力！',
      72: '纯八度（1 → 1̇）：频率精准翻倍（1:2），听起来像“同一个音高了一层楼”！'
    };

    let mode = 'relative'; // 'relative' | 'absolute'
    let tier = 1;
    let targetMidi = 67;
    let answered = false;
    let firstTry = true;
    let playTimers = [];
    let streak = 0;
    const scoreStats = {
      relative: { hit: 0, total: 0 },
      absolute: { hit: 0, total: 0 }
    };

    const piano = new global.PianoKeyboard(pianoSlot, {
      startMidi: 60,
      endMidi: 72, // C4 ~ C5 单八度宽大琴键，极易听音点选
      showPitch: true,
      showJianpu: true,
      showKeys: true,
      showRainbow: true,
      compact: true,
      onNoteOn: (midi) => handleGuess(midi)
    });

    if (opts && opts.onRegisterKeyboard) {
      opts.onRegisterKeyboard('ear', sectionEl, piano);
    }

    function clearTimers() {
      playTimers.forEach((t) => clearTimeout(t));
      playTimers = [];
    }

    function pickQuestion(autoPlay) {
      clearTimers();
      const pool = TIERS[tier].pool;
      // 相对音高模式避免频繁连续抽到同一个音
      let candidates = pool.filter((m) => m !== targetMidi);
      if (mode === 'relative' && pool.length > 2) {
        // 尽量以非基准音为主，偶发基准音 Do 考验耳朵
        if (Math.random() < 0.85) {
          const nonRoot = candidates.filter((m) => m !== 60);
          if (nonRoot.length) candidates = nonRoot;
        }
      }
      targetMidi = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
      answered = false;
      firstTry = true;

      syncAnchorHighlight();
      if (autoPlay) {
        playQuestion();
      } else {
        setCoach('neutral', mode === 'relative'
          ? '🎧 点击「🔊 播放本题」：会先给你听基准音 C4 (Do)，再放出神秘音，凭听觉距离在下方按下对应琴键！'
          : '🎯 绝对音高挑战已就绪：点击「🔊 播放本题」，将【不给任何基准音】直接播放神秘音，感受凭空盲猜有多难！');
      }
    }

    function syncAnchorHighlight() {
      if (mode === 'relative') {
        piano.setHighlights([{ midi: 60, type: 'selected', badge: '基准Do' }]);
      } else {
        piano.setHighlights([]);
      }
    }

    function playQuestion() {
      clearTimers();
      if (mode === 'relative') {
        setCoach('neutral', '🔊 正在播放：先听基准音 C4 (Do) → 再听神秘音……听出来是哪个键了吗？请直接按下面琴键！');
        global.PianoAudio.playNote(60, { duration: 0.62, velocity: 0.78 });
        piano.flashKey(60, 520, 'is-pressed');
        playTimers.push(setTimeout(() => {
          global.PianoAudio.playNote(targetMidi, { duration: 0.85, velocity: 0.82 });
        }, 720));
      } else {
        setCoach('neutral', '🔊 无基准音盲听！刚才响起的是哪一个琴键？凭直觉按下试试看（也可随时重听）。');
        global.PianoAudio.playNote(targetMidi, { duration: 0.9, velocity: 0.82 });
      }
    }

    function handleGuess(midi) {
      if (answered) return;
      const guessed = global.MusicData.getNoteInfo(midi);
      const target = global.MusicData.getNoteInfo(targetMidi);

      if (midi === targetMidi) {
        answered = true;
        if (firstTry) {
          scoreStats[mode].hit++;
          scoreStats[mode].total++;
          streak++;
        }
        updateStatsUI();

        const hl = [{ midi: targetMidi, type: 'correct', badge: '✓ 答对' }];
        if (mode === 'relative' && targetMidi !== 60) {
          hl.push({ midi: 60, type: 'selected', badge: '基准Do' });
        }
        piano.setHighlights(hl);

        const extraTip = mode === 'relative'
          ? (INTERVAL_TIPS[targetMidi] || '')
          : `凭空盲听直接命中 ${target.name}（${target.freq} Hz）！是不是很有成就感？`;
        setCoach('good', `🎉 答对啦！正是 ${target.name}（简谱 ${target.jianpu.display} · ${target.solfege}）！${extraTip}`);
      } else {
        if (firstTry) {
          scoreStats[mode].total++;
          firstTry = false;
          streak = 0;
          updateStatsUI();
        }
        const dir = targetMidi > midi ? '偏低了，神秘音在【右边更高】的位置' : '偏高了，神秘音在【左边更低】的位置';
        const hl = [{ midi, type: 'wrong', badge: targetMidi > midi ? '偏低→' : '←偏高' }];
        if (mode === 'relative') {
          hl.push({ midi: 60, type: 'selected', badge: '基准Do' });
        }
        piano.setHighlights(hl);
        setCoach('warn', `👂 差一点！你按的是 ${guessed.name} (${guessed.jianpu.display} ${guessed.solfege})，${dir}——再试一个键，或点「🔊 重听本题」对比！`);
      }
    }

    function revealAnswer() {
      clearTimers();
      if (!answered && firstTry) {
        scoreStats[mode].total++;
        streak = 0;
        updateStatsUI();
      }
      answered = true;
      const target = global.MusicData.getNoteInfo(targetMidi);
      const hl = [{ midi: targetMidi, type: 'hint', badge: `答案 ${target.jianpu.display}` }];
      if (mode === 'relative' && targetMidi !== 60) {
        hl.push({ midi: 60, type: 'selected', badge: '基准Do' });
      }
      piano.setHighlights(hl);

      // 连续播放基准音 + 答案音，让耳朵记住这段距离
      if (mode === 'relative') {
        global.PianoAudio.playNote(60, { duration: 0.52, velocity: 0.74 });
        piano.flashKey(60, 420, 'is-pressed');
        playTimers.push(setTimeout(() => {
          global.PianoAudio.playNote(targetMidi, { duration: 0.85, velocity: 0.82 });
          piano.flashKey(targetMidi, 620, 'is-pressed');
        }, 560));
      } else {
        global.PianoAudio.playNote(targetMidi, { duration: 0.85, velocity: 0.82 });
        piano.flashKey(targetMidi, 620, 'is-pressed');
      }

      setCoach('neutral', `👀 揭晓答案：${target.name}（简谱 ${target.jianpu.display} · ${target.solfege}）。${INTERVAL_TIPS[targetMidi] || ''} 点「🎲 下一题」继续练耳朵！`);
    }

    function setCoach(tone, text) {
      if (!coachEl) return;
      coachEl.dataset.tone = tone;
      coachEl.textContent = text;
    }

    function updateStatsUI() {
      if (relStatEl) {
        const s = scoreStats.relative;
        relStatEl.textContent = s.total ? `${s.hit}/${s.total} (${Math.round((s.hit / s.total) * 100)}%)` : '待挑战';
      }
      if (absStatEl) {
        const s = scoreStats.absolute;
        absStatEl.textContent = s.total ? `${s.hit}/${s.total} (${Math.round((s.hit / s.total) * 100)}%)` : '待挑战';
      }
      if (streakEl) streakEl.textContent = String(streak);
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.earMode;
        modeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        pickQuestion(true);
      });
    });

    tierBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        tier = Number(btn.dataset.earTier) || 1;
        tierBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        pickQuestion(true);
      });
    });

    if (playBtn) playBtn.addEventListener('click', () => playQuestion());
    if (nextBtn) nextBtn.addEventListener('click', () => pickQuestion(true));
    if (revealBtn) revealBtn.addEventListener('click', () => revealAnswer());

    pickQuestion(false);
    updateStatsUI();

    // Part B: 现实世界声音 ↔ 钢琴键对照玩具
    if (!realGrid || !realExplain) return;

    const REAL_SOUNDS = [
      {
        id: 'elevator',
        icon: '🛗',
        name: '电梯到达「叮咚」',
        badge: '乐音 · E5 → C5',
        isPitch: true,
        compareMidis: [76, 72],
        explain: '<strong>对应钢琴键：E5 (高音 Mi) → C5 (高音 Do)！</strong> 这是生活中最常见的大三度下行音程，音高非常稳定清晰，一听就能在钢琴上原样弹出来。'
      },
      {
        id: 'hum50',
        icon: '🔌',
        name: '交流电低频嗡鸣',
        badge: '乐音 · 50Hz ≈ G1',
        isPitch: true,
        compareMidis: [31], // G1 (49.0 Hz)
        explain: '<strong>对应钢琴键：超低音 G1（49.0 Hz）！</strong> 国内市电频率是 50 Hz，老式音响、变压器的嗡嗡底噪恰好离低音 G1 只差 1 Hz，听上去几乎就是同一颗低音键！'
      },
      {
        id: 'microwave',
        icon: '📡',
        name: '微波炉「叮！」',
        badge: '乐音 · 2093Hz = C7',
        isPitch: true,
        compareMidis: [96], // C7
        explain: '<strong>对应钢琴键：超高音 C7（2093 Hz）！</strong> 很多家电提示音都刻意调成清脆的高八度 C 或 A，因为高频纯音穿透力强、在厨房嘈杂声里最容易被耳朵抓到。'
      },
      {
        id: 'mosquito',
        icon: '🦟',
        name: '蚊子耳边嗡嗡飞',
        badge: '连续滑音 · A4~C5 之间',
        isPitch: true,
        compareMidis: [69, 71, 72],
        explain: '<strong>落在 A4 (440Hz) ~ C5 (523Hz) 之间滑行！</strong> 蚊子每秒振翅 440～520 次，但频率会随飞行速度<strong>连续滑动</strong>——所以常常停在两个钢琴键的“缝隙中间”，这就是现实声音连续、而钢琴键离散的区别！'
      },
      {
        id: 'glass',
        icon: '🥛',
        name: '敲三个不同水量的水杯',
        badge: '乐音 · G5 → E5 → C5',
        isPitch: true,
        compareMidis: [79, 76, 72],
        explain: '<strong>对应钢琴键：G5 → E5 → C5（水越多，振动越慢，音越低）！</strong> 只要给玻璃杯精确加水调节共振频率，就能组装出一套“水杯钢琴”演奏《小星星》！'
      },
      {
        id: 'rain',
        icon: '🌧️',
        name: '下雨沙沙声 / 鼓掌',
        badge: '噪音 · ❌ 无对应琴键',
        isPitch: false,
        compareMidis: [],
        explain: '<strong>❌ 在钢琴上找不到对应按键！</strong> 下雨、鼓掌、撕纸属于「噪音」，它由成千上万个杂乱无章的频率同时混在一起，没有稳定的单一主频，所以耳朵只能听出“沙沙清脆”或“闷沉”，却唱不出它的 Do Re Mi。'
      }
    ];

    let selectedReal = REAL_SOUNDS[0];

    function renderRealSounds() {
      realGrid.innerHTML = '';
      REAL_SOUNDS.forEach((item) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'real-sound-card' + (item.id === selectedReal.id ? ' is-active' : '') + (!item.isPitch ? ' is-noise' : '');
        card.innerHTML = `
          <span class="rs-icon">${item.icon}</span>
          <b>${item.name}</b>
          <small class="rs-badge ${item.isPitch ? 'is-tone' : 'is-noise'}">${item.badge}</small>
        `;
        card.addEventListener('click', () => {
          selectedReal = item;
          renderRealSounds();
          syncRealInfo();
          global.PianoAudio.playRealWorldSound(item.id);
        });
        realGrid.appendChild(card);
      });
    }

    function syncRealInfo() {
      realExplain.innerHTML = selectedReal.explain;
      if (realCompareBtn) {
        if (selectedReal.compareMidis.length > 0) {
          realCompareBtn.hidden = false;
          realCompareBtn.textContent = `🎹 弹钢琴对应的音（${selectedReal.badge.split('·')[1].trim()}）`;
        } else {
          realCompareBtn.hidden = true;
        }
      }
    }

    if (realCompareBtn) {
      realCompareBtn.addEventListener('click', () => {
        selectedReal.compareMidis.forEach((m, i) => {
          setTimeout(() => {
            global.PianoAudio.playNote(m, { duration: 0.72, velocity: 0.78 });
            if (piano.keyEls.has(m)) piano.flashKey(m, 420, 'is-pressed');
          }, i * 360);
        });
      });
    }

    renderRealSounds();
    syncRealInfo();
  }

  global.TheoryLabs = {
    initAll(opts) {
      initWaveLab();
      initScaleLab();
      initChordLab();
      initBeatLab();
      initEarLab(opts);
    }
  };
})(window);
