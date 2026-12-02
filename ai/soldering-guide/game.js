// Interactive Soldering Bench Mini-Game (Xiaozhi AI & 550W MOSS Hardware Modules)
// Pure HTML5 Canvas + Web Audio API synthesis, zero external dependencies.

(() => {
  const canvas = document.getElementById('solderGameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // UI Elements
  const levelBtns = Array.from(document.querySelectorAll('[data-glevel]'));
  const toolBtns = Array.from(document.querySelectorAll('[data-gtool]'));
  const tempSlider = document.getElementById('gameTempSlider');
  const tempReadout = document.getElementById('gameTempVal');
  const tempHint = document.getElementById('gameTempHint');
  const scoreEl = document.getElementById('gameScore');
  const progressEl = document.getElementById('gamePadProg');
  const missionEl = document.getElementById('gameMissionText');
  const feedbackEl = document.getElementById('gameFeedback');
  const powerBtn = document.getElementById('gamePowerBtn');
  const resetBtn = document.getElementById('gameResetBtn');
  const soundBtn = document.getElementById('gameSoundBtn');

  const W = 760;
  const H = 430;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ctx.scale(DPR, DPR);

  /* =========================================================
     Lightweight Web Audio Synthesizer (Zero External Files)
     ========================================================= */
  let audioCtx = null;
  let soundOn = true;

  function ensureAudio() {
    if (!soundOn) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.12, type = 'sine', vol = 0.08, delay = 0) {
    const ac = ensureAudio();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function playPerfectSFX() {
    playTone(587.3, 0.11, 'triangle', 0.09, 0);
    playTone(880, 0.18, 'triangle', 0.09, 0.07);
  }

  function playFailSFX() {
    playTone(190, 0.18, 'sawtooth', 0.08, 0);
    playTone(145, 0.24, 'sawtooth', 0.07, 0.1);
  }

  function playVictorySFX() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playTone(f, 0.22, 'triangle', 0.09, i * 0.09);
    });
  }

  function playShortBeep() {
    playTone(1480, 0.45, 'square', 0.06, 0);
  }

  function playTickSizzle() {
    const ac = ensureAudio();
    if (!ac || Math.random() > 0.28) return;
    playTone(1800 + Math.random() * 1400, 0.035, 'sawtooth', 0.014, 0);
  }

  /* =========================================================
     4 Real-World Hardware Levels (Xiaozhi AI & MOSS 550W)
     ========================================================= */
  const LEVELS = [
    {
      id: 'mic',
      name: '🎙️ 小智 AI · INMP441 硅麦',
      difficulty: '★☆☆☆ 新手入门',
      mode: 'solder',
      recTemp: [320, 350],
      defaultTemp: 330,
      tempHint: '推荐 320~350℃ · 注意 GND 焊盘散热快需多预热 0.4 秒，别碰中间拾音孔！',
      mission: '将 6 颗排针焊出银亮「火山口」焊点（按住加热至绿区松手），焊完点击「通电自检」点亮小智拾音！',
      board: { x: 165, y: 74, w: 430, h: 274, color: '#0c5b43', stroke: '#2dd4a0', title: 'INMP441 · I2S MEMS MIC' },
      micHole: { x: 380, y: 205, r: 24 },
      successMsg: '🎙️ 小智拾音模块就绪！L/R 已接地，16kHz 语音波形清晰稳定！',
      pads: [
        { id: 'SCK', label: 'SCK', x: 222, y: 122, r: 16, mass: 1.0, neighbor: 'WS' },
        { id: 'WS',  label: 'WS',  x: 222, y: 205, r: 16, mass: 1.0, neighbor: 'SD' },
        { id: 'SD',  label: 'SD',  x: 222, y: 288, r: 16, mass: 1.0, neighbor: 'WS' },
        { id: 'VDD', label: 'VDD', x: 538, y: 122, r: 16, mass: 1.05, neighbor: 'GND' },
        { id: 'GND', label: 'GND', x: 538, y: 205, r: 18, mass: 1.45, neighbor: 'LR', isGnd: true },
        { id: 'LR',  label: 'L/R', x: 538, y: 288, r: 16, mass: 1.0, neighbor: 'GND' }
      ]
    },
    {
      id: 'amp',
      name: '🔊 小智 AI · MAX98357A 功放',
      difficulty: '★★☆☆ 进阶实战',
      mode: 'solder',
      recTemp: [325, 355],
      defaultTemp: 335,
      tempHint: '推荐 325~355℃ · 顶部两个喇叭大焊盘热容高，底部 5 针间距近小心喂锡过多连锡！',
      mission: '完成 5 颗信号排针 + 2 个大号喇叭接线柱的焊接；若不幸连锡，切换「🍯 助焊膏」或「🧶 吸锡带」急救！',
      board: { x: 145, y: 66, w: 470, h: 286, color: '#1b3366', stroke: '#60a5fa', title: 'MAX98357A · 3W CLASS-D AMP' },
      chip: { x: 335, y: 166, w: 90, h: 72, label: 'MAX98357' },
      successMsg: '🔊 3W 数字功放点亮成功！人声通透、零底噪，小智开口说话啦！',
      pads: [
        { id: 'SPK+', label: 'SPK+', x: 292, y: 108, r: 20, mass: 1.55, neighbor: 'SPK-' },
        { id: 'SPK-', label: 'SPK-', x: 468, y: 108, r: 20, mass: 1.55, neighbor: 'SPK+' },
        { id: 'VIN',  label: 'VIN',  x: 210, y: 312, r: 15, mass: 1.05, neighbor: 'GND' },
        { id: 'GND',  label: 'GND',  x: 295, y: 312, r: 16, mass: 1.4, neighbor: 'DIN', isGnd: true },
        { id: 'DIN',  label: 'DIN',  x: 380, y: 312, r: 15, mass: 1.0, neighbor: 'BCLK' },
        { id: 'BCLK', label: 'BCLK', x: 465, y: 312, r: 15, mass: 1.0, neighbor: 'LRC' },
        { id: 'LRC',  label: 'LRC',  x: 550, y: 312, r: 15, mass: 1.0, neighbor: 'BCLK' }
      ]
    },
    {
      id: 'moss',
      name: '🔴 MOSS 550W · 红眼灯板',
      difficulty: '★★★☆ 怕热控温',
      mode: 'solder',
      recTemp: [285, 305],
      defaultTemp: 345, // Deliberately starts TOO HOT so player must lower temp!
      tempHint: '🚨 必降温度至 285~305℃！WS2812B 塑料灯珠极怕高温，超过 315℃ 烤久会直接烫黑报废！',
      mission: '第一步先把右侧焊台降温到 285~305℃，再快准稳焊完 6 个 WS2812 贴片焊盘，唤醒 MOSS 经典红眼！',
      board: { x: 185, y: 58, w: 390, h: 306, color: '#27141b', stroke: '#ef5b5b', title: '550W MOSS · WS2812B RED EYE' },
      mossEye: { x: 380, y: 210, r: 58 },
      successMsg: '🔴 “你好，人类。550W (MOSS) 视觉与红眼系统已上线！”',
      pads: [
        { id: 'L1_5V',  label: '5V',   x: 242, y: 146, r: 14, mass: 0.85, sensitive: true, neighbor: 'L1_DI' },
        { id: 'L1_DI',  label: 'DIN',  x: 242, y: 210, r: 14, mass: 0.85, sensitive: true, neighbor: 'L1_GND' },
        { id: 'L1_GND', label: 'GND',  x: 242, y: 274, r: 15, mass: 1.1, sensitive: true, neighbor: 'L1_DI', isGnd: true },
        { id: 'L2_5V',  label: '5V',   x: 518, y: 146, r: 14, mass: 0.85, sensitive: true, neighbor: 'L2_DO' },
        { id: 'L2_DO',  label: 'DOUT', x: 518, y: 210, r: 14, mass: 0.85, sensitive: true, neighbor: 'L2_GND' },
        { id: 'L2_GND', label: 'GND',  x: 518, y: 274, r: 15, mass: 1.1, sensitive: true, neighbor: 'L2_DO', isGnd: true }
      ]
    },
    {
      id: 'insert',
      name: '🔩 3D 打印外壳 · M2 热熔螺母',
      difficulty: '★★☆☆ 3D联动',
      mode: 'insert',
      recTemp: [195, 215],
      defaultTemp: 330, // Deliberately starts at soldering temp so player learns to drop temp for PLA!
      tempHint: '🚨 必降温度至 195~215℃（PLA 温区）！停在 330℃ 下压会瞬间把 PLA 外壳烫化穿孔！',
      mission: '把焊台调低到 195~215℃，按住 4 个 3D 打印螺丝柱缓慢下压，让黄铜 M2 螺母刚好下沉到齐平绿区松手！',
      board: { x: 165, y: 66, w: 430, h: 290, color: '#242c3c', stroke: '#94a3b8', title: '3D PRINTED SHELL (PLA+) · M2 INSERTS' },
      shellCutout: { x: 300, y: 155, w: 160, h: 112 },
      successMsg: '🔩 4 颗 M2 黄铜滚花螺母完美齐平嵌入！拧上螺丝严丝合缝，外壳合盖大功告成！',
      pads: [
        { id: 'M2-1', label: 'M2 孔 #1', x: 222, y: 122, r: 21, mass: 1.35 },
        { id: 'M2-2', label: 'M2 孔 #2', x: 538, y: 122, r: 21, mass: 1.35 },
        { id: 'M2-3', label: 'M2 孔 #3', x: 222, y: 298, r: 21, mass: 1.35 },
        { id: 'M2-4', label: 'M2 孔 #4', x: 538, y: 298, r: 21, mass: 1.35 }
      ]
    }
  ];

  /* =========================================================
     Game State
     ========================================================= */
  let curLevelIdx = 0;
  let curTool = 'iron'; // 'iron' | 'flux' | 'wick'
  let ironTemp = 330;
  let score = 0;
  let pads = [];
  let pointer = { x: W * 0.72, y: H * 0.5, down: false, inside: false };
  let activePad = null;
  let particles = [];
  let powerState = 'idle'; // 'idle' | 'scanning' | 'online' | 'fault'
  let scanIdx = 0;
  let scanTimer = 0;
  let pulsePhase = 0;
  let totalRepairs = 0;
  let micContaminated = false;

  function setFeedback(text, kind = 'info') {
    if (!feedbackEl) return;
    feedbackEl.textContent = text;
    feedbackEl.dataset.kind = kind;
  }

  function loadLevel(idx) {
    curLevelIdx = idx;
    const lv = LEVELS[idx];
    ironTemp = lv.defaultTemp;
    if (tempSlider) tempSlider.value = String(ironTemp);
    updateTempUI();

    curTool = 'iron';
    updateToolUI();

    score = 0;
    totalRepairs = 0;
    micContaminated = false;
    powerState = 'idle';
    particles = [];
    activePad = null;

    pads = lv.pads.map((p) => ({
      ...p,
      state: 'empty', // 'empty' | 'perfect' | 'cold' | 'excess' | 'bridge' | 'burned'
      progress: 0,    // 0..100
      fluxed: false,
      wickProg: 0,
      flash: 0
    }));

    levelBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
    if (missionEl) missionEl.textContent = lv.mission;
    if (tempHint) tempHint.textContent = lv.tempHint;

    setFeedback(`已载入【${lv.name}】— 核对右侧温度后，把烙铁移到焊盘上按住开始操作！`, 'info');
    updateHud();
  }

  function updateTempUI() {
    const lv = LEVELS[curLevelIdx];
    const [lo, hi] = lv.recTemp;
    if (tempReadout) {
      tempReadout.textContent = `${ironTemp}℃`;
      if (ironTemp >= lo && ironTemp <= hi) {
        tempReadout.style.color = '#2dd4a0';
      } else if (ironTemp > hi) {
        tempReadout.style.color = '#f87171';
      } else {
        tempReadout.style.color = '#60a5fa';
      }
    }
  }

  function updateToolUI() {
    toolBtns.forEach((b) => b.classList.toggle('active', b.dataset.gtool === curTool));
  }

  function updateHud() {
    const perfectCount = pads.filter((p) => p.state === 'perfect').length;
    if (scoreEl) scoreEl.textContent = String(score);
    if (progressEl) progressEl.textContent = `${perfectCount} / ${pads.length}`;
  }

  function spawnParticles(x, y, color, count = 4, upward = true) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 0.9,
        vy: upward ? -(0.6 + Math.random() * 1.4) : (Math.random() - 0.5) * 1.8,
        r: 2 + Math.random() * 3.5,
        life: 1,
        decay: 0.018 + Math.random() * 0.02,
        color
      });
    }
  }

  function hitTestPad(x, y) {
    for (const p of pads) {
      const dx = x - p.x;
      const dy = y - p.y;
      if (dx * dx + dy * dy <= (p.r + 12) * (p.r + 12)) return p;
    }
    return null;
  }

  function getCanvasPos(ev) {
    const rect = canvas.getBoundingClientRect();
    const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
    const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  function handlePointerDown(ev) {
    if (ev.cancelable) ev.preventDefault();
    const pos = getCanvasPos(ev);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.down = true;
    pointer.inside = true;

    const lv = LEVELS[curLevelIdx];
    if (powerState === 'online') {
      powerState = 'idle';
    }

    // Check accidental mic port contamination on Level 1!
    if (lv.micHole) {
      const d = Math.hypot(pos.x - lv.micHole.x, pos.y - lv.micHole.y);
      if (d < lv.micHole.r + 4) {
        if (curTool === 'flux') {
          micContaminated = true;
          score = Math.max(0, score - 50);
          playFailSFX();
          setFeedback('🚨 糟了！松香流进了 INMP441 中间拾音孔！真机上这样会粘死振膜导致无声，快重开注意避开拾音孔！', 'danger');
          updateHud();
          return;
        }
        if (curTool === 'iron') {
          playFailSFX();
          setFeedback('⚠️ 别用烙铁戳中间的硅麦拾音孔！请去焊左右两侧的 6 个铜焊盘。', 'warn');
          return;
        }
      }
    }

    const pad = hitTestPad(pos.x, pos.y);
    if (!pad) return;

    if (curTool === 'flux') {
      if (lv.mode === 'insert') {
        setFeedback('💡 压 3D 打印热熔螺母不需要助焊膏哦！切换回「🔥 电烙铁」并降到 205℃ 下压即可。', 'info');
        return;
      }
      pad.fluxed = true;
      playTone(660, 0.08, 'sine', 0.06);
      spawnParticles(pad.x, pad.y, '#fbbf24', 6, false);
      setFeedback(`🍯 已给 ${pad.label} 涂上免洗助焊膏！容错绿区变宽，现在焊接/返修会丝滑很多！`, 'ok');
      return;
    }

    activePad = pad;
    if (curTool === 'wick') {
      if (lv.mode === 'insert') {
        setFeedback('💡 热熔螺母压坏了无法用吸锡带吸出，点击「重置本关」重来。', 'info');
        activePad = null;
        return;
      }
      if (pad.state === 'empty') {
        setFeedback(`提示：${pad.label} 上还没有焊锡，无需吸锡。`, 'info');
        activePad = null;
        return;
      }
      pad.wickProg = 0;
      setFeedback(`🧶 正在用吸锡带清理 ${pad.label} 的坏焊锡… 吸满后松手即可重新焊接！`, 'info');
    } else if (curTool === 'iron') {
      if (pad.state === 'perfect') {
        setFeedback(`✅ ${pad.label} 已经是完美状态啦，继续下一个吧！`, 'ok');
        activePad = null;
        return;
      }
      if (pad.state === 'burned') {
        setFeedback(`🔥 ${pad.label} 已经过热受损！请点下方「重置本关」并把温度降到推荐范围再试！`, 'danger');
        activePad = null;
        return;
      }
      // Re-melting a cold joint directly with flux works!
      if (pad.state === 'cold' && pad.fluxed) {
        pad.progress = 32;
      } else if (pad.state === 'empty') {
        pad.progress = 0;
      } else if (pad.state === 'bridge' || pad.state === 'excess') {
        setFeedback(`⚠️ ${pad.label} 目前是「${pad.state === 'bridge' ? '连锡短路' : '多锡成球'}」，先切到「🧶 吸锡带」清理干净再重焊！`, 'warn');
        activePad = null;
        return;
      }
    }
  }

  function handlePointerMove(ev) {
    if (ev.touches && ev.cancelable) ev.preventDefault();
    const pos = getCanvasPos(ev);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.inside = true;
  }

  function finishPadAction() {
    if (!activePad) {
      pointer.down = false;
      return;
    }
    const lv = LEVELS[curLevelIdx];
    const pad = activePad;
    const [lo, hi] = lv.recTemp;
    const greenStart = pad.fluxed ? 40 : 48;
    const greenEnd = pad.fluxed ? 86 : 80;

    if (curTool === 'iron' && pad.state !== 'burned') {
      if (lv.mode === 'insert') {
        // Heat-set insert logic
        if (ironTemp > hi + 20) {
          pad.state = 'burned';
          score = Math.max(0, score - 60);
          playFailSFX();
          setFeedback(`🔥 温度高达 ${ironTemp}℃！PLA 塑料瞬间碳化塌陷了！务必把右侧焊台降到 195~215℃ 再压！`, 'danger');
        } else if (ironTemp < lo - 15) {
          pad.state = 'cold';
          playFailSFX();
          setFeedback(`❄️ 温度太低（${ironTemp}℃），PLA 没软化，铜螺母压不进去！请调高到 205℃ 左右。`, 'warn');
        } else if (pad.progress < 46) {
          pad.state = 'cold';
          playFailSFX();
          setFeedback(`⚠️ ${pad.label} 还没压齐平就松手了（凸出表面），继续按住缓慢下沉至绿区！`, 'warn');
        } else if (pad.progress <= 84) {
          pad.state = 'perfect';
          pad.flash = 1;
          score += 100;
          playPerfectSFX();
          spawnParticles(pad.x, pad.y, '#fbbf24', 12, false);
          setFeedback(`✨ 完美！${pad.label} 齐平嵌入 PLA 螺丝柱（+100分），滚花咬合牢固！`, 'ok');
        } else {
          pad.state = 'burned';
          score = Math.max(0, score - 40);
          playFailSFX();
          setFeedback(`💥 压得太深了！溢出的熔融 PLA 堵住了 ${pad.label} 内部螺纹！记得在齐平绿区松手！`, 'danger');
        }
      } else {
        // PCB Soldering logic
        if (ironTemp < lo - 35) {
          pad.state = 'cold';
          playFailSFX();
          setFeedback(`❄️ 温度太低（${ironTemp}℃）化不开锡！形成了灰暗粗糙的「虚焊/冷焊」，请调至 ${lo}~${hi}℃！`, 'warn');
        } else if (pad.progress < greenStart) {
          pad.state = 'cold';
          playFailSFX();
          setFeedback(`⚠️ 松手太早了！${pad.label} 焊盘还没热透 → 形成「虚焊/冷焊」。可涂「🍯 助焊膏」重烫或用吸锡带清理！`, 'warn');
        } else if (pad.progress <= greenEnd) {
          if (pad.sensitive && ironTemp > hi + 12) {
            pad.state = 'burned';
            score = Math.max(0, score - 70);
            playFailSFX();
            setFeedback(`🔥 温度 ${ironTemp}℃ 超过 WS2812 耐热极限！灯珠已被烫黑烧毁！请先把温度降到 290~300℃ 再重来！`, 'danger');
          } else {
            pad.state = 'perfect';
            pad.flash = 1;
            score += pad.fluxed ? 110 : 100;
            playPerfectSFX();
            spawnParticles(pad.x, pad.y, '#2dd4a0', 12, false);
            setFeedback(`✨ 漂亮！${pad.label} 形成银亮凹面「完美火山口」（+${pad.fluxed ? 110 : 100}分）！`, 'ok');
          }
        } else if (pad.progress <= 94) {
          pad.state = pad.neighbor ? 'bridge' : 'excess';
          score = Math.max(0, score - 25);
          playFailSFX();
          setFeedback(
            pad.state === 'bridge'
              ? `⚡ 停留太久喂锡过多！${pad.label} 与相邻引脚发生「连锡短路」！快切「🧶 吸锡带」清理！`
              : `⚠️ 喂锡过多！${pad.label} 鼓成了「多锡圆球」，请用「🧶 吸锡带」吸掉多余焊锡！`,
            'danger'
          );
        } else {
          pad.state = 'burned';
          score = Math.max(0, score - 60);
          playFailSFX();
          setFeedback(`🔥 烤太久导致 ${pad.label}「掉焊盘/烧焦」！单点焊接切忌超过 5 秒，点重置再来！`, 'danger');
        }
      }
    }

    activePad = null;
    pointer.down = false;
    updateHud();
  }

  canvas.addEventListener('mousedown', handlePointerDown);
  canvas.addEventListener('mousemove', handlePointerMove);
  window.addEventListener('mouseup', finishPadAction);
  canvas.addEventListener('mouseleave', () => { pointer.inside = false; });

  canvas.addEventListener('touchstart', handlePointerDown, { passive: false });
  canvas.addEventListener('touchmove', handlePointerMove, { passive: false });
  window.addEventListener('touchend', finishPadAction);

  /* =========================================================
     Power-On Self Test (Multimeter Continuity + Module Boot!)
     ========================================================= */
  function runPowerCheck() {
    const lv = LEVELS[curLevelIdx];
    const hasEmpty = pads.some((p) => p.state === 'empty');
    if (hasEmpty) {
      playFailSFX();
      setFeedback('⚠️ 还有焊盘没完成哦！请把所有点位都处理完再做通电自检。', 'warn');
      return;
    }
    powerState = 'scanning';
    scanIdx = 0;
    scanTimer = 0;
    setFeedback(lv.mode === 'insert' ? '🔩 正在逐颗拧入 M2 螺丝检验热熔螺母咬合度…' : '📟 万用表通断档正在执行「上电保命检查」…', 'info');
  }

  function finishScanEvaluation() {
    const lv = LEVELS[curLevelIdx];
    const bridgePad = pads.find((p) => p.state === 'bridge');
    const burnedPad = pads.find((p) => p.state === 'burned');
    const badPad = pads.find((p) => p.state === 'cold' || p.state === 'excess');

    if (bridgePad) {
      powerState = 'fault';
      playShortBeep();
      spawnParticles(bridgePad.x, bridgePad.y, '#ef4444', 18, true);
      setFeedback(`🚨 万用表长鸣报警！检测到 ${bridgePad.label} 存在「连锡短路」，已紧急断电保命！请切「🧶 吸锡带」清理后重焊！`, 'danger');
      return;
    }
    if (burnedPad) {
      powerState = 'fault';
      playFailSFX();
      setFeedback(`🔥 自检失败：${burnedPad.label} 已过热损坏，无法正常工作！请核对推荐温度后点「重置本关」挑战！`, 'danger');
      return;
    }
    if (badPad) {
      powerState = 'fault';
      playFailSFX();
      setFeedback(`⚠️ 通电异常：${badPad.label} 存在「${badPad.state === 'cold' ? '虚焊接触不良' : '多锡隐患'}」，模块工作不稳定！请用助焊膏/吸锡带返修至完美！`, 'warn');
      return;
    }
    if (micContaminated) {
      powerState = 'fault';
      playFailSFX();
      setFeedback('🔇 通电正常但无声音：之前松香流进了 INMP441 拾音孔！点「重置本关」避开中间孔再来一次吧！', 'danger');
      return;
    }

    // ALL PERFECT -> MODULE ONLINE!
    powerState = 'online';
    const grade = totalRepairs === 0 ? 'S 级大师' : totalRepairs <= 2 ? 'A 级老手' : 'B 级合格';
    score += 200;
    updateHud();
    playVictorySFX();
    pads.forEach((p) => spawnParticles(p.x, p.y, '#2dd4a0', 8, false));
    setFeedback(`🎉 通关评级【${grade}】(+200 奖励)！${lv.successMsg}`, 'ok');
  }

  /* =========================================================
     60fps Game Update & Canvas Rendering Loop
     ========================================================= */
  function stepSimulation() {
    pulsePhase += 0.06;

    // Update active hold action
    if (pointer.down && activePad) {
      const lv = LEVELS[curLevelIdx];
      const pad = activePad;
      const [lo, hi] = lv.recTemp;

      if (curTool === 'iron') {
        // Speed scales realistically with temperature and pad thermal mass
        const tempFactor = Math.max(0.35, (ironTemp - 130) / 195);
        const speed = (1.15 * tempFactor) / pad.mass;
        pad.progress = Math.min(100, pad.progress + speed);
        playTickSizzle();

        // Rosin vapor / smoke particles
        if (Math.random() < 0.35) {
          const isOverheat =
            (lv.mode === 'insert' && ironTemp > hi + 18) ||
            (pad.sensitive && ironTemp > hi + 12) ||
            pad.progress > 86;
          spawnParticles(pad.x, pad.y - 6, isOverheat ? '#f87171' : '#93c5fd', 1, true);
        }

        // Instant overheat damage if way too hot on sensitive / PLA parts
        if ((lv.mode === 'insert' && ironTemp > hi + 35 && pad.progress > 32) || (pad.sensitive && ironTemp > hi + 28 && pad.progress > 48)) {
          pad.state = 'burned';
          playFailSFX();
          spawnParticles(pad.x, pad.y, '#ef4444', 16, true);
          setFeedback(
            lv.mode === 'insert'
              ? `🔥 ${ironTemp}℃ 太烫了！PLA 螺丝柱直接融穿冒烟！先调低温度到 195~215℃！`
              : `🔥 ${ironTemp}℃ 烤坏了 WS2812 灯珠！请先降温到 285~305℃ 再焊！`,
            'danger'
          );
          activePad = null;
          pointer.down = false;
          updateHud();
        } else if (pad.progress >= 100) {
          finishPadAction();
        }
      } else if (curTool === 'wick') {
        pad.wickProg = Math.min(100, pad.wickProg + (pad.fluxed ? 3.2 : 2.1));
        if (Math.random() < 0.25) spawnParticles(pad.x, pad.y, '#cbd5e1', 1, true);
        if (pad.wickProg >= 100) {
          pad.state = 'empty';
          pad.progress = 0;
          pad.wickProg = 0;
          totalRepairs += 1;
          playTone(740, 0.12, 'triangle', 0.08);
          setFeedback(`✨ ${pad.label} 已用吸锡带吸得干干净净！切回「🔥 电烙铁」重新焊出完美火山口！`, 'ok');
          activePad = null;
          pointer.down = false;
          updateHud();
        }
      }
    }

    // Multimeter scan animation
    if (powerState === 'scanning') {
      scanTimer += 1;
      if (scanTimer >= 16) {
        scanTimer = 0;
        playTone(1050 + scanIdx * 70, 0.06, 'sine', 0.05);
        scanIdx += 1;
        if (scanIdx >= pads.length) {
          finishScanEvaluation();
        }
      }
    }

    // Update particles & pad flashes
    for (const p of pads) {
      if (p.flash > 0) p.flash = Math.max(0, p.flash - 0.035);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life -= pt.decay;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function drawBoard(lv) {
    const b = lv.board;
    // Workbench silicone mat grid
    ctx.fillStyle = '#0c121e';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // PCB / 3D Shell base shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.roundRect(b.x + 6, b.y + 8, b.w, b.h, 16);
    ctx.fill();

    // Board body
    ctx.fillStyle = b.color;
    ctx.strokeStyle = b.stroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 16);
    ctx.fill();
    ctx.stroke();

    // Silkscreen title
    ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.font = '700 12px "SF Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(b.title, b.x + b.w / 2, b.y + 24);

    // Decorative PCB traces or 3D shell details
    if (lv.micHole) {
      const m = lv.micHole;
      // Golden MEMS package outline
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(m.x - 42, m.y - 34, 84, 68, 8);
      ctx.fill();
      ctx.stroke();

      // Acoustic hole (keep flux away!)
      ctx.fillStyle = micContaminated ? '#92400e' : '#020617';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = micContaminated ? '#ef4444' : '#fde68a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = micContaminated ? '#fca5a5' : '#fef3c7';
      ctx.font = '600 10.5px sans-serif';
      ctx.fillText(micContaminated ? '拾音孔被堵!' : '拾音孔(禁松香)', m.x, m.y + 50);

      // Live audio waveform when ONLINE!
      if (powerState === 'online') {
        ctx.strokeStyle = '#2dd4a0';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = -80; i <= 80; i += 4) {
          const amp = Math.sin(i * 0.14 + pulsePhase * 2.2) * 14 * Math.cos((i / 80) * Math.PI * 0.5);
          const wx = m.x + i;
          const wy = m.y + 86 + amp;
          if (i === -80) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }
    }

    if (lv.chip) {
      const c = lv.chip;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, c.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 11px "SF Mono", monospace';
      ctx.fillText(c.label, c.x + c.w / 2, c.y + c.h / 2 + 4);

      // Sound waves when ONLINE!
      if (powerState === 'online') {
        for (let k = 1; k <= 3; k++) {
          const rad = 24 + ((pulsePhase * 18 + k * 22) % 66);
          ctx.strokeStyle = `rgba(96, 165, 250, ${Math.max(0, 1 - rad / 90)})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(c.x + c.w / 2, c.y + c.h / 2, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    if (lv.mossEye) {
      const e = lv.mossEye;
      const glow = powerState === 'online' ? 0.72 + 0.28 * Math.sin(pulsePhase * 1.4) : 0.12;
      if (powerState === 'online') {
        const rg = ctx.createRadialGradient(e.x, e.y, 6, e.x, e.y, e.r * 1.8);
        rg.addColorStop(0, `rgba(239, 68, 68, ${0.85 * glow})`);
        rg.addColorStop(0.5, `rgba(239, 68, 68, ${0.28 * glow})`);
        rg.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Lens housing ring
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = powerState === 'online' ? '#ef4444' : '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner red eye core
      ctx.fillStyle = powerState === 'online' ? `rgba(239, 68, 68, ${glow})` : '#450a0a';
      ctx.beginPath();
      ctx.arc(e.x, e.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = powerState === 'online' ? '#fecaca' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(e.x - 7, e.y - 7, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = powerState === 'online' ? '#fca5a5' : '#94a3b8';
      ctx.font = '700 11px "SF Mono", monospace';
      ctx.fillText(powerState === 'online' ? '550W MOSS ONLINE' : 'WS2812B · ≤305℃', e.x, e.y + e.r + 22);
    }

    if (lv.shellCutout) {
      const s = lv.shellCutout;
      // FDM diagonal infill texture inside shell
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      for (let i = b.x + 16; i < b.x + b.w - 16; i += 14) {
        ctx.beginPath(); ctx.moveTo(i, b.y + 36); ctx.lineTo(i, b.y + b.h - 14); ctx.stroke();
      }
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(s.x, s.y, s.w, s.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = powerState === 'online' ? '#2dd4a0' : '#94a3b8';
      ctx.font = '700 11.5px "SF Mono", monospace';
      ctx.fillText(powerState === 'online' ? 'M2 锁紧 · 合盖严丝合缝!' : 'PLA+ 3D 打印内腔', s.x + s.w / 2, s.y + s.h / 2 + 4);
    }
  }

  function drawPads(lv) {
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];

      // Draw solder bridge arc if bridged
      if (p.state === 'bridge' && p.neighbor) {
        const nb = pads.find((x) => x.id === p.neighbor);
        if (nb) {
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 11;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(nb.x, nb.y);
          ctx.stroke();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // Flux golden aura
      if (p.fluxed && p.state !== 'perfect') {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Scanning highlight ring
      if (powerState === 'scanning' && i === scanIdx) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 9, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (lv.mode === 'insert') {
        // 3D printed boss & brass heat-set insert visual
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner hole
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r - 4, 0, Math.PI * 2);
        ctx.fill();

        if (p.state === 'perfect' || (activePad === p && p.progress > 10)) {
          const depthRatio = p.state === 'perfect' ? 1 : Math.min(1, p.progress / 65);
          ctx.fillStyle = '#d97706';
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (0.78 + 0.15 * depthRatio), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // M2 threaded center
          ctx.fillStyle = powerState === 'online' ? '#cbd5e1' : '#0f172a';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
          ctx.fill();
          if (powerState === 'online') {
            // Hex socket screw head!
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(p.x - 4, p.y); ctx.lineTo(p.x + 4, p.y); ctx.stroke();
          }
        } else if (p.state === 'burned') {
          ctx.fillStyle = '#1c1917';
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r + 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (p.state === 'cold') {
          ctx.fillStyle = '#b45309';
          ctx.strokeStyle = '#fbbf24';
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r - 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        // Copper pad ring
        ctx.fillStyle = p.state === 'burned' ? '#292524' : '#d97706';
        ctx.strokeStyle = p.isGnd ? '#fde68a' : '#f59e0b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Solder fillet states
        if (p.state === 'perfect') {
          const sg = ctx.createRadialGradient(p.x - 4, p.y - 4, 2, p.x, p.y, p.r);
          sg.addColorStop(0, '#ffffff');
          sg.addColorStop(0.45, '#cbd5e1');
          sg.addColorStop(1, '#64748b');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r - 1, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.state === 'cold') {
          ctx.fillStyle = '#64748b';
          ctx.strokeStyle = '#94a3b8';
          ctx.setLineDash([3, 2]);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.78, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (p.state === 'excess' || p.state === 'bridge') {
          ctx.fillStyle = '#e2e8f0';
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r + 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (activePad === p && curTool === 'iron' && p.progress > 25) {
          // Growing molten solder preview
          const ratio = Math.min(1.2, (p.progress - 20) / 55);
          ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * ratio, 0, Math.PI * 2);
          ctx.fill();
        }

        // Center silver pin post
        ctx.fillStyle = p.state === 'burned' ? '#44403c' : '#f8fafc';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flash halo when perfected
      if (p.flash > 0) {
        ctx.strokeStyle = `rgba(45, 212, 160, ${p.flash})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 14 * (1 - p.flash), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Pad label
      ctx.fillStyle = p.state === 'perfect' ? '#2dd4a0' : p.state === 'burned' || p.state === 'bridge' ? '#f87171' : '#e2e8f0';
      ctx.font = '700 11px "SF Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(p.label, p.x, p.y + p.r + 16);

      // Active Hold Heat/Depth Gauge Arc right around the active pad!
      if (activePad === p && pointer.down) {
        const gStart = p.fluxed ? 0.40 : 0.48;
        const gEnd = p.fluxed ? 0.86 : 0.80;
        const val = curTool === 'wick' ? p.wickProg / 100 : p.progress / 100;
        const rad = p.r + 13;

        // Background track
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, -Math.PI / 2, Math.PI * 1.5);
        ctx.stroke();

        // Target Green Sweet-Spot Zone
        if (curTool === 'iron') {
          ctx.strokeStyle = 'rgba(45, 212, 160, 0.35)';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, -Math.PI / 2 + gStart * Math.PI * 2, -Math.PI / 2 + gEnd * Math.PI * 2);
          ctx.stroke();
        }

        // Current Fill Progress
        const color =
          curTool === 'wick'
            ? '#38bdf8'
            : val < gStart
              ? '#fbbf24'
              : val <= gEnd
                ? '#2dd4a0'
                : '#ef4444';
        ctx.strokeStyle = color;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, -Math.PI / 2, -Math.PI / 2 + val * Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawToolCursor() {
    if (!pointer.inside) return;
    const x = pointer.x;
    const y = pointer.y;

    ctx.save();
    if (curTool === 'iron') {
      // Sleek C245 iron pen tilted 35 deg
      ctx.translate(x, y);
      ctx.rotate(-0.55);
      // Glowing tip
      ctx.fillStyle = ironTemp > 315 ? '#fb923c' : '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(24, -5);
      ctx.lineTo(24, 5);
      ctx.closePath();
      ctx.fill();
      // Shaft & Handle
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(24, -5, 28, 10);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(52, -9, 68, 18, 5);
      ctx.fill();
      ctx.stroke();
      // Mini temp display on iron handle
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 9px "SF Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${ironTemp}°`, 84, 3);
    } else if (curTool === 'flux') {
      // Golden syringe cursor
      ctx.translate(x, y);
      ctx.rotate(-0.65);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, -1.5, 22, 3);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.strokeStyle = '#fef3c7';
      ctx.beginPath();
      ctx.roundRect(22, -7, 46, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = '700 8.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FLUX', 45, 3);
    } else if (curTool === 'wick') {
      // Copper braided solder wick ribbon
      ctx.translate(x, y);
      ctx.rotate(-0.4);
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(0, -6, 62, 12, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#78350f';
      for (let i = 6; i < 58; i += 8) {
        ctx.beginPath(); ctx.moveTo(i, -5); ctx.lineTo(i + 5, 5); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function renderLoop() {
    stepSimulation();
    const lv = LEVELS[curLevelIdx];
    drawBoard(lv);
    drawPads(lv);
    drawParticles();
    drawToolCursor();
    requestAnimationFrame(renderLoop);
  }

  /* =========================================================
     Wire Up Controls
     ========================================================= */
  levelBtns.forEach((b, i) => b.addEventListener('click', () => loadLevel(i)));
  toolBtns.forEach((b) =>
    b.addEventListener('click', () => {
      curTool = b.dataset.gtool;
      updateToolUI();
    })
  );

  if (tempSlider) {
    tempSlider.addEventListener('input', () => {
      ironTemp = Number(tempSlider.value);
      updateTempUI();
    });
  }

  if (powerBtn) powerBtn.addEventListener('click', runPowerCheck);
  if (resetBtn) resetBtn.addEventListener('click', () => loadLevel(curLevelIdx));
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      soundOn = !soundOn;
      soundBtn.textContent = soundOn ? '🔊 音效开' : '🔇 静音';
    });
  }

  // Keyboard shortcuts 1/2/3 for tools
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key === '1') { curTool = 'iron'; updateToolUI(); }
    if (e.key === '2') { curTool = 'flux'; updateToolUI(); }
    if (e.key === '3') { curTool = 'wick'; updateToolUI(); }
  });

  loadLevel(0);
  requestAnimationFrame(renderLoop);
})();
