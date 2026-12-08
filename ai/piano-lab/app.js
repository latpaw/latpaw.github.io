/**
 * 零基础钢琴工坊 · 主应用编排
 * 负责主题切换、全局音色、Hero 动效演示、Section 01 识谱与琴键工坊、
 * 慢速逐音跟弹、电脑键盘与 MIDI 智能路由、以及 7 天学习清单持久化。
 */
(function (global) {
  'use strict';

  const CHECKLIST_KEY = 'piano-lab-checklist-v1';

  // 全局电脑键盘路由注册表（按最近交互或视口可见性自动路由）
  const keyboardTargets = [];
  let preferredTargetId = 'translator';

  function registerKeyboardTarget(id, sectionEl, pianoInstance) {
    keyboardTargets.push({ id, sectionEl, piano: pianoInstance });
    if (sectionEl) {
      sectionEl.addEventListener('pointerdown', () => {
        preferredTargetId = id;
      }, { passive: true });
    }
  }

  function resolveActiveKeyboardTarget() {
    // 优先选当前视口正中可见的目标
    const vh = window.innerHeight || 800;
    const center = vh * 0.5;
    let best = null;
    let bestDist = Infinity;

    for (const t of keyboardTargets) {
      if (!t.sectionEl) continue;
      const r = t.sectionEl.getBoundingClientRect();
      const visible = r.bottom > 80 && r.top < vh - 80;
      if (!visible) continue;
      const mid = (r.top + r.bottom) / 2;
      const dist = Math.abs(mid - center);
      // 略微加权最近交互的钢琴
      const score = dist - (t.id === preferredTargetId ? 140 : 0);
      if (score < bestDist) {
        bestDist = score;
        best = t;
      }
    }

    if (best) return best;
    return keyboardTargets.find((t) => t.id === preferredTargetId) || keyboardTargets[0] || null;
  }

  /* =========================================================
     主题切换 + 阅读进度 + 顶部全局音色/静音控制
     ========================================================= */
  function initChrome() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const readProgress = document.getElementById('readProgress');

    function syncThemeIcon() {
      const isLight = document.documentElement.dataset.theme === 'light';
      if (themeToggle) themeToggle.title = isLight ? '切换到暗色主题' : '切换到浅色主题';
      if (themeIcon) {
        themeIcon.innerHTML = isLight
          ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
          : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
      }
    }

    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('latpaw-theme', next); } catch {}
        syncThemeIcon();
      });
    }
    syncThemeIcon();

    // 阅读进度条
    window.addEventListener('scroll', () => {
      if (!readProgress) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      readProgress.style.width = `${pct}%`;
    }, { passive: true });

    // 音色切换
    const timbreSelect = document.getElementById('timbreSelect');
    if (timbreSelect) {
      timbreSelect.addEventListener('change', () => {
        global.PianoAudio.setTimbre(timbreSelect.value);
        // 温柔弹一个三和弦试音
        global.PianoAudio.playChord([60, 64, 67], { strum: 0.05, duration: 0.7, velocity: 0.65 });
      });
    }

    // 静音按钮
    const muteBtn = document.getElementById('muteToggle');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        const nextMuted = !global.PianoAudio.muted;
        global.PianoAudio.setMuted(nextMuted);
        muteBtn.classList.toggle('is-muted', nextMuted);
        muteBtn.textContent = nextMuted ? '🔇' : '🔊';
        muteBtn.title = nextMuted ? '取消静音' : '静音';
      });
    }

    // Web MIDI 外接键盘自动检测
    const midiBadge = document.getElementById('midiBadge');
    global.PianoAudio.initMIDI((status) => {
      if (!midiBadge) return;
      if (status.connected.length > 0) {
        midiBadge.hidden = false;
        midiBadge.textContent = `🎹 MIDI: ${status.connected[0].slice(0, 14)}`;
        midiBadge.title = `已连接外接 MIDI 键盘：${status.connected.join(', ')}`;
      } else {
        midiBadge.hidden = true;
      }
    });
  }

  /* =========================================================
     HERO · 5秒看懂谱子与琴键的迷你互动预览
     ========================================================= */
  function initHeroDemo() {
    const scoreEl = document.getElementById('heroMiniScore');
    const pianoEl = document.getElementById('heroMiniPiano');
    const playBtn = document.getElementById('heroPlayDemo');
    const liveNote = document.getElementById('heroLiveNote');
    if (!scoreEl || !pianoEl) return;

    const previewScore = {
      title: '小星星前奏',
      timeSig: '4/4',
      notes: [
        { midi: 60, beats: 1 }, { midi: 60, beats: 1 },
        { midi: 67, beats: 1 }, { midi: 67, beats: 1 },
        { midi: 69, beats: 1 }, { midi: 69, beats: 1 },
        { midi: 67, beats: 2 }
      ]
    };

    let activeIdx = 0;
    let timers = [];
    let playing = false;

    const piano = new global.PianoKeyboard(pianoEl, {
      startMidi: 60,
      endMidi: 72,
      showPitch: true,
      showJianpu: true,
      showKeys: false,
      showRainbow: true,
      compact: true,
      onNoteOn: (midi, info) => {
        if (liveNote) liveNote.textContent = `${info.name} · ${info.solfege} (简谱 ${info.jianpu.display})`;
      }
    });

    function renderMini(idx) {
      global.Notation.renderSequenceScore(scoreEl, previewScore, {
        notationMode: 'both',
        activeIndex: idx,
        showNoteNames: false,
        rainbow: true,
        compact: true,
        onNoteClick: (i, n) => {
          stop();
          activeIdx = i;
          const info = global.MusicData.getNoteInfo(n.midi);
          global.PianoAudio.playNote(n.midi, { duration: 0.55, velocity: 0.8 });
          piano.flashKey(n.midi, 420, 'is-pressed');
          piano.setHighlights([{ midi: n.midi, type: 'hint' }]);
          if (liveNote) liveNote.textContent = `${info.name} · ${info.solfege} (${info.posLabel})`;
          renderMini(i);
        }
      });
    }

    function stop() {
      timers.forEach((t) => clearTimeout(t));
      timers = [];
      playing = false;
      if (playBtn) playBtn.textContent = '▶ 播放《小星星》看谱子如何变琴键';
    }

    function play() {
      stop();
      playing = true;
      if (playBtn) playBtn.textContent = '⏹ 停止演示';
      let ms = 0;
      previewScore.notes.forEach((n, i) => {
        const dur = (n.beats || 1) * 520;
        const tid = setTimeout(() => {
          activeIdx = i;
          const info = global.MusicData.getNoteInfo(n.midi);
          global.PianoAudio.playNote(n.midi, { duration: dur / 1000 * 0.9, velocity: 0.78 });
          piano.flashKey(n.midi, dur * 0.82, 'is-pressed');
          piano.setHighlights([{ midi: n.midi, type: 'hint' }]);
          if (liveNote) liveNote.textContent = `${info.name} · ${info.solfege} (简谱 ${info.jianpu.display})`;
          renderMini(i);
        }, ms);
        timers.push(tid);
        ms += dur;
      });
      timers.push(setTimeout(() => {
        stop();
        piano.setHighlights([{ midi: 60, type: 'hint' }]);
      }, ms + 250));
    }

    if (playBtn) {
      playBtn.addEventListener('click', () => (playing ? stop() : play()));
    }
    renderMini(0);
    piano.setHighlights([{ midi: 60, type: 'hint' }]);
  }

  /* =========================================================
     SECTION 1A · 黑键 2+3 密码 & 找 C/F 互动小测验
     ========================================================= */
  function initKeyFinder() {
    const slot = document.getElementById('finderPianoSlot');
    const statusEl = document.getElementById('finderStatus');
    const btnQuizC = document.getElementById('quizFindC');
    const btnQuizF = document.getElementById('quizFindF');
    const btnFree = document.getElementById('quizFreeExplore');
    if (!slot) return;

    let quizTargetSemi = null; // null = 自由探索, 0 = 找所有 C, 5 = 找所有 F
    let foundMidis = new Set();

    const piano = new global.PianoKeyboard(slot, {
      startMidi: 60, // C4
      endMidi: 84,   // C6
      showPitch: true,
      showJianpu: true,
      showKeys: false,
      showRainbow: true,
      showGroups: true,
      compact: true,
      onNoteOn: (midi, info) => {
        if (quizTargetSemi === null) {
          const groupTip = [0, 2, 4].includes(info.semitone)
            ? '位于【2个黑键】下方区域'
            : [5, 7, 9, 11].includes(info.semitone)
              ? '位于【3个黑键】下方区域'
              : '这是一颗黑键（半音升降键）';
          statusEl.dataset.tone = 'neutral';
          statusEl.textContent = `你按了 ${info.name}（简谱 ${info.jianpu.display} · ${info.solfege}）— ${groupTip}`;
          return;
        }

        const expected = quizTargetSemi === 0 ? [60, 72, 84] : [65, 77];
        const targetLabel = quizTargetSemi === 0 ? 'C (Do / 1)' : 'F (Fa / 4)';

        if (info.semitone === quizTargetSemi) {
          foundMidis.add(midi);
          piano.setHighlights(Array.from(foundMidis).map((m) => ({ midi: m, type: 'correct', badge: '✓ 找到' })));
          if (foundMidis.size >= expected.length) {
            global.PianoAudio.playWinFanfare();
            statusEl.dataset.tone = 'good';
            statusEl.textContent = `🎉 全部找齐！你已经彻底掌握「看黑键找 ${targetLabel}」的诀窍——哪怕面对 88 键大钢琴，3 秒就能定位！`;
            piano.setOptions({ hideAllLabels: false });
          } else {
            statusEl.dataset.tone = 'good';
            statusEl.textContent = `✅ 找对了 ${info.name}！已找到 ${foundMidis.size} / ${expected.length} 个 ${targetLabel}，继续点剩下的！`;
          }
        } else {
          global.PianoAudio.playSoftMiss();
          statusEl.dataset.tone = 'warn';
          statusEl.textContent = quizTargetSemi === 0
            ? `💡 这颗不是 C 哦！记住口诀：先找「2 个一组的黑键」，紧紧贴在它最左边的那个白键就是 C！`
            : `💡 这颗不是 F 哦！记住口诀：先找「3 个一组的黑键」，紧紧贴在它最左边的那个白键就是 F！`;
        }
      }
    });

    function setQuiz(semi) {
      quizTargetSemi = semi;
      foundMidis.clear();
      piano.setHighlights([]);
      [btnQuizC, btnQuizF, btnFree].forEach((b) => b && b.classList.remove('is-active'));

      if (semi === 0) {
        btnQuizC.classList.add('is-active');
        piano.setOptions({ hideAllLabels: true, showGroups: true });
        statusEl.dataset.tone = 'neutral';
        statusEl.textContent = '🎯 小挑战：标签已隐藏！请凭「2 个黑键左边就是 C」的规律，点出键盘上全部 3 个 C (Do)！';
      } else if (semi === 5) {
        btnQuizF.classList.add('is-active');
        piano.setOptions({ hideAllLabels: true, showGroups: true });
        statusEl.dataset.tone = 'neutral';
        statusEl.textContent = '🎯 小挑战：标签已隐藏！请凭「3 个黑键左边就是 F」的规律，点出键盘上全部 2 个 F (Fa)！';
      } else {
        btnFree.classList.add('is-active');
        piano.setOptions({ hideAllLabels: false, showGroups: true });
        statusEl.dataset.tone = 'neutral';
        statusEl.textContent = '👆 任意点击白键或黑键试试看，观察每个音和上方「2黑键 / 3黑键」分组的相对位置！';
      }
    }

    if (btnQuizC) btnQuizC.addEventListener('click', () => setQuiz(0));
    if (btnQuizF) btnQuizF.addEventListener('click', () => setQuiz(5));
    if (btnFree) btnFree.addEventListener('click', () => setQuiz(null));
  }

  /* =========================================================
     SECTION 1B · 「乐谱 ↔ 琴键」双向实时翻译台
     ========================================================= */
  function initTranslator() {
    const sectionEl = document.getElementById('translator');
    const staffSlot = document.getElementById('translatorStaffSlot');
    const pianoSlot = document.getElementById('translatorPianoSlot');
    if (!staffSlot || !pianoSlot) return;

    const state = {
      midi: 60,
      preferFlat: false,
      grandStaff: false,
      overlay: 'anchors',
      rainbow: true,
      showJianpu: true,
      showPitch: true,
      showKeys: true
    };

    const elNoteName = document.getElementById('inspName');
    const elSolfege = document.getElementById('inspSolfege');
    const elJianpu = document.getElementById('inspJianpu');
    const elFreq = document.getElementById('inspFreq');
    const elPos = document.getElementById('inspPos');
    const elTip = document.getElementById('inspTip');
    const elFinger = document.getElementById('inspFinger');
    const elHandDots = document.querySelectorAll('#inspHand span');

    let piano = null;

    function buildPiano() {
      piano = new global.PianoKeyboard(pianoSlot, {
        startMidi: state.grandStaff ? 48 : 60,
        endMidi: 84,
        showPitch: state.showPitch,
        showJianpu: state.showJianpu,
        showKeys: state.showKeys,
        showRainbow: state.rainbow,
        showGroups: false,
        compact: state.grandStaff,
        onNoteOn: (midi) => {
          state.midi = midi;
          syncView(false);
        }
      });

      // 更新路由表中的实例引用
      const existing = keyboardTargets.find((t) => t.id === 'translator');
      if (existing) existing.piano = piano;
      else registerKeyboardTarget('translator', sectionEl, piano);
    }

    function syncView(highlightOnPiano) {
      const info = global.MusicData.getNoteInfo(state.midi, state.preferFlat);

      global.Notation.renderExplorerStaff(staffSlot, {
        activeMidi: state.midi,
        preferFlat: state.preferFlat,
        grandStaff: state.grandStaff,
        overlay: state.overlay,
        rainbow: state.rainbow,
        onPickMidi: (pickedMidi) => {
          state.midi = pickedMidi;
          state.preferFlat = false;
          global.PianoAudio.playNote(pickedMidi, { duration: 0.72, velocity: 0.8 });
          syncView(true);
          piano.flashKey(pickedMidi, 420, 'is-pressed');
        }
      });

      // 更新右侧实时音符解码卡
      if (elNoteName) {
        elNoteName.textContent = info.isBlack ? `${info.nameSharp} / ${info.nameFlat}` : info.name;
        elNoteName.style.color = state.rainbow ? info.color : 'var(--gold)';
      }
      if (elSolfege) elSolfege.textContent = info.solfege;
      if (elJianpu) elJianpu.textContent = info.jianpu.display;
      if (elFreq) elFreq.textContent = `${info.freq} Hz`;

      if (state.grandStaff && info.step < 0 && info.bassInfo) {
        if (elPos) elPos.textContent = info.bassInfo.pos;
        if (elTip) elTip.textContent = info.bassInfo.tip;
      } else {
        if (elPos) elPos.textContent = info.posLabel;
        if (elTip) elTip.textContent = info.tip;
      }

      if (elFinger) elFinger.textContent = info.finger.name;
      elHandDots.forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx + 1 === info.finger.num);
      });

      if (highlightOnPiano !== false && piano) {
        piano.setHighlights([
          { midi: state.midi, type: 'selected', badge: `${info.finger.num}指` }
        ]);
      }
    }

    // 口诀图层按钮
    document.querySelectorAll('[data-staff-overlay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.overlay = btn.dataset.staffOverlay;
        document.querySelectorAll('[data-staff-overlay]').forEach((b) => b.classList.toggle('is-active', b === btn));
        syncView(true);
      });
    });

    // 升降号魔法演示按钮（将当前自然音升高/降低半音到相邻黑键）
    const btnSharp = document.getElementById('magicSharpBtn');
    const btnFlat = document.getElementById('magicFlatBtn');
    const btnNatural = document.getElementById('magicNaturalBtn');
    if (btnSharp) {
      btnSharp.addEventListener('click', () => {
        const nextMidi = Math.min(84, state.midi + 1);
        state.midi = nextMidi;
        state.preferFlat = false;
        global.PianoAudio.playNote(state.midi, { duration: 0.72, velocity: 0.8 });
        syncView(true);
        piano.flashKey(state.midi, 420, 'is-pressed');
      });
    }
    if (btnFlat) {
      btnFlat.addEventListener('click', () => {
        const minM = state.grandStaff ? 48 : 60;
        const nextMidi = Math.max(minM, state.midi - 1);
        state.midi = nextMidi;
        state.preferFlat = true;
        global.PianoAudio.playNote(state.midi, { duration: 0.72, velocity: 0.8 });
        syncView(true);
        piano.flashKey(state.midi, 420, 'is-pressed');
      });
    }
    if (btnNatural) {
      btnNatural.addEventListener('click', () => {
        state.midi = 60;
        state.preferFlat = false;
        global.PianoAudio.playNote(60, { duration: 0.72, velocity: 0.8 });
        syncView(true);
        piano.flashKey(60, 420, 'is-pressed');
      });
    }

    // 大谱表开关
    const grandToggle = document.getElementById('toggleGrandStaff');
    if (grandToggle) {
      grandToggle.addEventListener('change', () => {
        state.grandStaff = grandToggle.checked;
        if (!state.grandStaff && state.midi < 60) state.midi = 60;
        buildPiano();
        syncView(true);
      });
    }

    // 彩虹色与标签开关
    const bindChk = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.checked = state[key];
      el.addEventListener('change', () => {
        state[key] = el.checked;
        if (piano) {
          piano.setOptions({
            showRainbow: state.rainbow,
            showJianpu: state.showJianpu,
            showPitch: state.showPitch,
            showKeys: state.showKeys
          });
        }
        syncView(true);
      });
    };
    bindChk('trToggleRainbow', 'rainbow');
    bindChk('trToggleJianpu', 'showJianpu');
    bindChk('trToggleKeys', 'showKeys');

    buildPiano();
    syncView(true);
  }

  /* =========================================================
     SECTION 1C · 节奏积木交互 + 慢速逐音跟弹实战
     ========================================================= */
  function initRhythmAndStepPractice() {
    // 1) 节奏积木播放器
    const rhythmCards = document.querySelectorAll('.rhythm-card');
    const rhythmBeats = document.querySelectorAll('#rhythmMeter span');
    const rhythmMsg = document.getElementById('rhythmLiveMsg');
    let rhythmTimers = [];

    function stopRhythmDemo() {
      rhythmTimers.forEach((t) => clearTimeout(t));
      rhythmTimers = [];
      rhythmBeats.forEach((b) => b.classList.remove('is-now', 'is-hold'));
      rhythmCards.forEach((c) => c.classList.remove('is-playing'));
    }

    rhythmCards.forEach((card) => {
      card.addEventListener('click', () => {
        stopRhythmDemo();
        card.classList.add('is-playing');
        const type = card.dataset.rhythm;
        const beatMs = 540; // ~111 BPM 舒适慢速

        // 4 拍背景计数高亮
        for (let b = 0; b < 4; b++) {
          rhythmTimers.push(setTimeout(() => {
            rhythmBeats.forEach((el, idx) => el.classList.toggle('is-now', idx === b));
            global.PianoAudio.playMetronome(b === 0);
          }, b * beatMs));
        }

        if (type === 'whole') {
          rhythmMsg.textContent = '全音符（空心无杆）= 稳稳按住整整 4 拍不松手：1 — 2 — 3 — 4！';
          global.PianoAudio.playNote(60, { duration: (beatMs * 3.85) / 1000, velocity: 0.78 });
          rhythmBeats.forEach((el) => el.classList.add('is-hold'));
        } else if (type === 'half') {
          rhythmMsg.textContent = '二分音符（空心带杆）= 按住 2 拍：1 — 2，然后再弹下一个 3 — 4！';
          [0, 2].forEach((b) => {
            rhythmTimers.push(setTimeout(() => {
              global.PianoAudio.playNote(b === 0 ? 60 : 64, { duration: (beatMs * 1.85) / 1000, velocity: 0.78 });
            }, b * beatMs));
          });
        } else if (type === 'quarter') {
          rhythmMsg.textContent = '四分音符（实心带杆）= 每一拍弹一下，像心跳一样均匀：1、2、3、4！';
          [60, 62, 64, 67].forEach((m, b) => {
            rhythmTimers.push(setTimeout(() => {
              global.PianoAudio.playNote(m, { duration: (beatMs * 0.85) / 1000, velocity: 0.78 });
            }, b * beatMs));
          });
        } else if (type === 'eighth') {
          rhythmMsg.textContent = '八分音符（实心带小尾巴/连线）= 一拍里均匀弹两下：1-哒 2-哒 3-哒 4-哒！';
          const seq = [60, 62, 64, 65, 67, 65, 64, 62];
          seq.forEach((m, i) => {
            rhythmTimers.push(setTimeout(() => {
              global.PianoAudio.playNote(m, { duration: (beatMs * 0.42) / 1000, velocity: 0.74 });
            }, i * (beatMs / 2)));
          });
        } else if (type === 'rest') {
          rhythmMsg.textContent = '休止符（简谱里的 0）= 手指抬起休息一拍！音乐里“留白”和声音一样动听：弹、停、弹、停！';
          [0, 2].forEach((b) => {
            rhythmTimers.push(setTimeout(() => {
              global.PianoAudio.playNote(67, { duration: (beatMs * 0.7) / 1000, velocity: 0.76 });
            }, b * beatMs));
          });
        }

        rhythmTimers.push(setTimeout(stopRhythmDemo, beatMs * 4 + 120));
      });
    });

    // 2) 零压力慢速逐音跟弹台
    const stepSection = document.getElementById('stepPracticeBox');
    const stepTabs = document.querySelectorAll('[data-step-song]');
    const stepScoreWrap = document.getElementById('stepScoreWrap');
    const stepPianoSlot = document.getElementById('stepPianoSlot');
    const stepGuideText = document.getElementById('stepGuideText');
    const stepResetBtn = document.getElementById('stepResetBtn');
    const stepAutoNextBtn = document.getElementById('stepAutoNextBtn');
    if (!stepScoreWrap || !stepPianoSlot) return;

    const SNIPPETS = {
      twinkle: {
        title: '小星星（第一句）',
        timeSig: '4/4',
        notes: [
          { midi: 60, beats: 1 }, { midi: 60, beats: 1 },
          { midi: 67, beats: 1 }, { midi: 67, beats: 1 },
          { midi: 69, beats: 1 }, { midi: 69, beats: 1 },
          { midi: 67, beats: 2 }
        ]
      },
      ode: {
        title: '欢乐颂（第一句）',
        timeSig: '4/4',
        notes: [
          { midi: 64, beats: 1 }, { midi: 64, beats: 1 },
          { midi: 65, beats: 1 }, { midi: 67, beats: 1 },
          { midi: 67, beats: 1 }, { midi: 65, beats: 1 },
          { midi: 64, beats: 1 }, { midi: 62, beats: 1 }
        ]
      },
      tigers: {
        title: '两只老虎（第一句）',
        timeSig: '4/4',
        notes: [
          { midi: 60, beats: 1 }, { midi: 62, beats: 1 },
          { midi: 64, beats: 1 }, { midi: 60, beats: 1 },
          { midi: 64, beats: 1 }, { midi: 65, beats: 1 },
          { midi: 67, beats: 2 }
        ]
      }
    };

    let currentSnippet = SNIPPETS.twinkle;
    let stepIdx = 0;
    let stepStatuses = currentSnippet.notes.map(() => 'pending');

    const stepPiano = new global.PianoKeyboard(stepPianoSlot, {
      startMidi: 60,
      endMidi: 72,
      showPitch: true,
      showJianpu: true,
      showKeys: true,
      showRainbow: true,
      compact: true,
      playAudio: false,
      onNoteOn: (midi) => onStepPress(midi)
    });
    registerKeyboardTarget('step', stepSection, stepPiano);

    function renderStepUI() {
      const done = stepIdx >= currentSnippet.notes.length;
      global.Notation.renderSequenceScore(stepScoreWrap, currentSnippet, {
        notationMode: 'both',
        activeIndex: done ? -1 : stepIdx,
        statuses: stepStatuses,
        showNoteNames: true,
        rainbow: true,
        compact: true
      });

      if (done) {
        stepPiano.setHighlights([]);
        stepGuideText.innerHTML = `🎉 <strong>恭喜！你已经亲手慢速弹完了《${currentSnippet.title}》！</strong> 不用追求快，看准一个按一个就是最扎实的进步。点右侧按钮重来，或下滑直接去「🎹 闯关小游戏」大展身手！`;
        return;
      }

      const target = currentSnippet.notes[stepIdx];
      const info = global.MusicData.getNoteInfo(target.midi);
      const beatDesc = target.beats >= 2 ? '（空心长音：稍微多按住一会儿）' : '（普通四分音符：轻快按一下）';
      stepGuideText.innerHTML = `<b>第 ${stepIdx + 1} / ${currentSnippet.notes.length} 步：</b> 看谱子 → 位于 <strong>${info.posLabel}</strong>，即 <strong>${info.name}（简谱 ${info.jianpu.display} · ${info.solfege}）</strong> ${beatDesc}。请用 <strong>${info.finger.name}</strong> 按下下方发光琴键${info.keyChar ? `（或电脑键盘 <kbd>${info.keyChar}</kbd>）` : ''}！`;

      stepPiano.setHighlights([
        { midi: target.midi, type: 'hint', badge: `${info.finger.num}指` }
      ]);
    }

    function onStepPress(midi) {
      if (stepIdx >= currentSnippet.notes.length) {
        global.PianoAudio.playNote(midi, { velocity: 0.78 });
        return;
      }
      const target = currentSnippet.notes[stepIdx];
      if (midi === target.midi) {
        global.PianoAudio.playNote(midi, { duration: Math.max(0.45, target.beats * 0.45), velocity: 0.82 });
        stepStatuses[stepIdx] = 'correct';
        stepIdx++;
        if (stepIdx >= currentSnippet.notes.length) {
          setTimeout(() => global.PianoAudio.playWinFanfare(), 260);
        }
        renderStepUI();
      } else {
        global.PianoAudio.playSoftMiss();
        stepStatuses[stepIdx] = 'wrong';
        renderStepUI();
      }
    }

    stepTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.stepSong;
        if (!SNIPPETS[key]) return;
        stepTabs.forEach((b) => b.classList.toggle('is-active', b === btn));
        currentSnippet = SNIPPETS[key];
        stepIdx = 0;
        stepStatuses = currentSnippet.notes.map(() => 'pending');
        renderStepUI();
      });
    });

    if (stepResetBtn) {
      stepResetBtn.addEventListener('click', () => {
        stepIdx = 0;
        stepStatuses = currentSnippet.notes.map(() => 'pending');
        renderStepUI();
      });
    }

    if (stepAutoNextBtn) {
      stepAutoNextBtn.addEventListener('click', () => {
        if (stepIdx >= currentSnippet.notes.length) {
          stepIdx = 0;
          stepStatuses = currentSnippet.notes.map(() => 'pending');
          renderStepUI();
          return;
        }
        const target = currentSnippet.notes[stepIdx];
        stepPiano.flashKey(target.midi, 360, 'is-pressed');
        onStepPress(target.midi);
      });
    }

    renderStepUI();
  }

  /* =========================================================
     SECTION 02 · 初始化钢琴小游戏
     ========================================================= */
  function initGame() {
    const gameSection = document.getElementById('game');
    if (!gameSection) return;

    new global.PianoGameController({
      els: {
        modeTabs: Array.from(document.querySelectorAll('[data-game-mode]')),
        levelBtns: Array.from(document.querySelectorAll('[data-level]')),
        notationBtns: Array.from(document.querySelectorAll('[data-notation]')),
        levelRow: document.getElementById('gameLevelRow'),
        melodyRow: document.getElementById('gameMelodyRow'),
        blitzBar: document.getElementById('gameBlitzBar'),
        blitzTimer: document.getElementById('blitzTimer'),
        blitzScore: document.getElementById('blitzScore'),
        toggleGuide: document.getElementById('gameToggleGuide'),
        toggleBlind: document.getElementById('gameToggleBlind'),
        toggleRainbow: document.getElementById('gameToggleRainbow'),
        btnNewRandom: document.getElementById('gameNewRandom'),
        btnDemo: document.getElementById('gamePlayDemo'),
        btnHint: document.getElementById('gameHintBtn'),
        btnRestart: document.getElementById('gameRestartBtn'),
        scoreTitle: document.getElementById('gameScoreTitle'),
        scoreSub: document.getElementById('gameScoreSub'),
        scoreWrap: document.getElementById('gameScoreWrap'),
        pianoSlot: document.getElementById('gamePianoSlot'),
        coachBar: document.getElementById('gameCoachBar'),
        progressFill: document.getElementById('gameProgressFill'),
        progressText: document.getElementById('gameProgressText'),
        streakVal: document.getElementById('gameStreakVal'),
        accVal: document.getElementById('gameAccVal'),
        winBanner: document.getElementById('gameWinBanner'),
        winStars: document.getElementById('gameWinStars'),
        winTitle: document.getElementById('gameWinTitle'),
        winDesc: document.getElementById('gameWinDesc'),
        btnWinReplay: document.getElementById('gameWinReplay'),
        btnWinNext: document.getElementById('gameWinNext'),
        statTotalHits: document.getElementById('statTotalHits'),
        statBestStreak: document.getElementById('statBestStreak'),
        statRoundsWon: document.getElementById('statRoundsWon'),
        statBlitzBest: document.getElementById('statBlitzBest')
      },
      onRegisterKeyboard: (pianoInstance) => {
        registerKeyboardTarget('game', gameSection, pianoInstance);
      }
    });
  }

  /* =========================================================
     全局电脑键盘 & 外接 MIDI 路由
     ========================================================= */
  function initHardwareInputs() {
    const heldKeys = new Map();

    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      const k = e.key.toLowerCase();
      const midi = global.MusicData.KEY_TO_MIDI[k];
      if (midi == null) return;

      const target = resolveActiveKeyboardTarget();
      if (!target || !target.piano) return;
      if (!target.piano.keyEls.has(midi)) return;

      e.preventDefault();
      heldKeys.set(k, { target, midi });
      target.piano.triggerPress(midi, { source: 'keyboard', velocity: 0.82 });
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      const rec = heldKeys.get(k);
      if (!rec) return;
      heldKeys.delete(k);
      rec.target.piano.triggerRelease(rec.midi);
    });

    // 外接 MIDI 键盘事件同样自动路由到当前激活的钢琴
    global.PianoAudio.onMIDIMessage((msg) => {
      const target = resolveActiveKeyboardTarget();
      if (!target || !target.piano) return;
      if (msg.type === 'noteon') {
        target.piano.triggerPress(msg.midi, { source: 'midi', velocity: msg.velocity });
      } else if (msg.type === 'noteoff') {
        target.piano.triggerRelease(msg.midi);
      }
    });
  }

  /* =========================================================
     SECTION 04 · 7 天零基础钢琴通关清单
     ========================================================= */
  function initChecklist() {
    const boxes = document.querySelectorAll('#checklist input[type="checkbox"][data-id]');
    const barFill = document.getElementById('chkProgressFill');
    const barText = document.getElementById('chkProgressText');
    if (!boxes.length) return;

    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}'); } catch {}

    function updateProgress() {
      let done = 0;
      boxes.forEach((b) => { if (b.checked) done++; });
      const pct = Math.round((done / boxes.length) * 100);
      if (barFill) barFill.style.width = `${pct}%`;
      if (barText) barText.textContent = `${done} / ${boxes.length} 项完成 (${pct}%)`;
    }

    boxes.forEach((b) => {
      const id = b.dataset.id;
      b.checked = !!saved[id];
      b.closest('.chk')?.classList.toggle('is-done', b.checked);
      b.addEventListener('change', () => {
        saved[id] = b.checked;
        b.closest('.chk')?.classList.toggle('is-done', b.checked);
        try { localStorage.setItem(CHECKLIST_KEY, JSON.stringify(saved)); } catch {}
        updateProgress();
      });
    });

    updateProgress();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initChrome();
    initHeroDemo();
    initKeyFinder();
    initTranslator();
    initRhythmAndStepPractice();
    initGame();
    global.TheoryLabs.initAll({ onRegisterKeyboard: registerKeyboardTarget });
    initHardwareInputs();
    initChecklist();
  });
})(window);
