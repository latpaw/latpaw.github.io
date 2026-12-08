/**
 * 零基础钢琴工坊 · 钢琴闯关练琴小游戏模块
 * 支持三种模式：
 * 1. random —— 智能随机悦耳谱子练习（Lv.1 五指 ~ Lv.4 黑键探险）
 * 2. melody —— 8 首经典旋律盲弹通关
 * 3. blitz  —— 60 秒闪电识谱街机挑战
 * 特性：等待按键零压力机制、方向性错音教练、示范试听、通关回放、本地战绩持久化
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'piano-lab-stats-v1';

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return Object.assign({ totalHits: 0, bestStreak: 0, roundsWon: 0, blitzBest: 0, clearedMelodies: [] }, JSON.parse(raw));
    } catch {}
    return { totalHits: 0, bestStreak: 0, roundsWon: 0, blitzBest: 0, clearedMelodies: [] };
  }

  function saveStats(stats) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)); } catch {}
  }

  class PianoGameController {
    constructor(opts) {
      this.els = opts.els;
      this.onRegisterKeyboard = opts.onRegisterKeyboard;

      this.mode = 'random';          // 'random' | 'melody' | 'blitz'
      this.level = 1;                // 1..4
      this.melodyId = 'twinkle';
      this.notationMode = 'both';    // 'both' | 'staff' | 'jianpu'
      this.guideLight = true;        // 是否默认点亮目标琴键提示
      this.blindKeys = false;        // 是否隐藏琴键上的标签
      this.rainbow = true;

      this.score = null;
      this.activeIndex = 0;
      this.statuses = [];
      this.streak = 0;
      this.roundHits = 0;
      this.roundMisses = 0;
      this.roundDone = false;
      this.isPlayingDemo = false;
      this.demoTimers = [];

      // 60秒闪电模式状态
      this.blitzRunning = false;
      this.blitzTimeLeft = 60;
      this.blitzPoints = 0;
      this.blitzTimerId = null;

      this.stats = loadStats();
      this.piano = null;

      this._initPiano();
      this._bindUI();
      this._renderMelodyPicker();
      this.loadNewRound();
      this._renderStats();
    }

    _initPiano() {
      this.piano = new global.PianoKeyboard(this.els.pianoSlot, {
        startMidi: 60, // C4
        endMidi: 79,   // G5 (覆盖所有游戏题库，琴键更宽大好点！)
        showPitch: true,
        showJianpu: true,
        showKeys: true,
        showRainbow: true,
        showGroups: false,
        hideAllLabels: false,
        playAudio: false, // 由游戏控制器决定播放正确音还是错音提醒
        onNoteOn: (midi, info, meta) => this.handleInput(midi, info, meta)
      });

      if (this.onRegisterKeyboard) {
        this.onRegisterKeyboard(this.piano);
      }
    }

    _bindUI() {
      // 模式切换（随机谱子 / 经典曲目 / 60秒闪电）
      this.els.modeTabs.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.stopDemo();
          this.stopBlitz();
          this.mode = btn.dataset.gameMode;
          this.els.modeTabs.forEach((b) => b.classList.toggle('is-active', b === btn));
          this._syncModePanels();
          if (this.mode === 'blitz') {
            this.prepareBlitz();
          } else {
            this.loadNewRound();
          }
        });
      });

      // 随机模式难度按钮
      this.els.levelBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.stopDemo();
          this.level = Number(btn.dataset.level) || 1;
          this.els.levelBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
          if (this.mode === 'blitz') {
            this.prepareBlitz();
          } else {
            this.loadNewRound();
          }
        });
      });

      // 乐谱显示模式（双谱 / 纯五线谱 / 纯简谱）
      this.els.notationBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.notationMode = btn.dataset.notation;
          this.els.notationBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
          this._renderScore();
        });
      });

      // 辅助选项开关
      if (this.els.toggleGuide) {
        this.els.toggleGuide.checked = this.guideLight;
        this.els.toggleGuide.addEventListener('change', () => {
          this.guideLight = this.els.toggleGuide.checked;
          this._syncPianoHighlight();
        });
      }
      if (this.els.toggleBlind) {
        this.els.toggleBlind.checked = this.blindKeys;
        this.els.toggleBlind.addEventListener('change', () => {
          this.blindKeys = this.els.toggleBlind.checked;
          this.piano.setOptions({ hideAllLabels: this.blindKeys });
        });
      }
      if (this.els.toggleRainbow) {
        this.els.toggleRainbow.checked = this.rainbow;
        this.els.toggleRainbow.addEventListener('change', () => {
          this.rainbow = this.els.toggleRainbow.checked;
          this.piano.setOptions({ showRainbow: this.rainbow });
          this._renderScore();
        });
      }

      // 操作按钮
      this.els.btnNewRandom.addEventListener('click', () => {
        this.stopDemo();
        if (this.mode === 'blitz') {
          this.startBlitz();
        } else {
          this.loadNewRound();
        }
      });

      this.els.btnDemo.addEventListener('click', () => {
        if (this.isPlayingDemo) {
          this.stopDemo();
        } else {
          this.playDemo();
        }
      });

      this.els.btnHint.addEventListener('click', () => this.showManualHint());
      this.els.btnRestart.addEventListener('click', () => {
        this.stopDemo();
        if (this.mode === 'blitz') {
          this.startBlitz();
        } else {
          this.resetCurrentScore();
        }
      });

      // 通关卡片内按钮
      if (this.els.btnWinReplay) {
        this.els.btnWinReplay.addEventListener('click', () => this.playDemo());
      }
      if (this.els.btnWinNext) {
        this.els.btnWinNext.addEventListener('click', () => {
          this.stopDemo();
          if (this.mode === 'melody') {
            const list = global.MusicData.MELODIES;
            const idx = list.findIndex((m) => m.id === this.melodyId);
            this.melodyId = list[(idx + 1) % list.length].id;
            this._renderMelodyPicker();
          }
          this.loadNewRound();
        });
      }

      this._syncModePanels();
    }

    _syncModePanels() {
      const isRandom = this.mode === 'random';
      const isMelody = this.mode === 'melody';
      const isBlitz = this.mode === 'blitz';

      this.els.levelRow.style.display = (isRandom || isBlitz) ? 'flex' : 'none';
      this.els.melodyRow.style.display = isMelody ? 'flex' : 'none';
      this.els.blitzBar.style.display = isBlitz ? 'flex' : 'none';

      if (isBlitz) {
        this.els.btnNewRandom.textContent = this.blitzRunning ? '🔄 重新计时' : '⚡ 开始 60 秒挑战';
      } else if (isRandom) {
        this.els.btnNewRandom.textContent = '🎲 换一首新随机谱子';
      } else {
        this.els.btnNewRandom.textContent = '🔄 重弹这首曲子';
      }
    }

    _renderMelodyPicker() {
      const wrap = this.els.melodyRow;
      if (!wrap) return;
      wrap.innerHTML = '';
      global.MusicData.MELODIES.forEach((m) => {
        const cleared = this.stats.clearedMelodies.includes(m.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'melody-chip' + (m.id === this.melodyId ? ' is-active' : '') + (cleared ? ' is-cleared' : '');
        btn.innerHTML = `${cleared ? '<span class="cleared-star">★</span>' : ''}<span>${m.title}</span><small>Lv.${m.level}</small>`;
        btn.addEventListener('click', () => {
          this.stopDemo();
          this.melodyId = m.id;
          this._renderMelodyPicker();
          this.loadNewRound();
        });
        wrap.appendChild(btn);
      });
    }

    loadNewRound() {
      this.stopDemo();
      this.roundDone = false;
      this.els.winBanner.hidden = true;

      if (this.mode === 'melody') {
        const found = global.MusicData.MELODIES.find((m) => m.id === this.melodyId) || global.MusicData.MELODIES[0];
        this.score = found;
      } else {
        this.score = global.MusicData.generateRandomScore(this.level);
      }

      this.resetCurrentScore();
    }

    resetCurrentScore() {
      this.activeIndex = 0;
      this.statuses = this.score.notes.map(() => 'pending');
      this.roundHits = 0;
      this.roundMisses = 0;
      this.roundDone = false;
      this.els.winBanner.hidden = true;

      const cfg = global.MusicData.DIFFICULTY_CONFIGS[this.score.level || 1];
      this.els.scoreTitle.textContent = this.score.title;
      this.els.scoreSub.textContent = this.score.subtitle || (cfg ? cfg.desc : '');
      this._setCoachMessage('neutral', '🎯 准备好了！请看着光标下的第一个音符，按下对应的钢琴键（支持鼠标、触屏或电脑键盘 A-L）。');
      this._renderScore();
      this._syncPianoHighlight();
      this._updateProgressHUD();
    }

    prepareBlitz() {
      this.stopBlitz();
      this.blitzTimeLeft = 60;
      this.blitzPoints = 0;
      this.streak = 0;
      this.score = global.MusicData.generateRandomScore(this.level, 6);
      this.resetCurrentScore();
      this.els.blitzTimer.textContent = '60s';
      this.els.blitzScore.textContent = '0 分';
      this._syncModePanels();
      this._setCoachMessage('neutral', '⚡ 60 秒闪电识谱：按下第一个正确琴键（或点上方开始按钮）立刻开始倒计时！');
    }

    startBlitz() {
      this.stopBlitz();
      this.blitzRunning = true;
      this.blitzTimeLeft = 60;
      this.blitzPoints = 0;
      this.streak = 0;
      this.roundHits = 0;
      this.roundMisses = 0;
      this.score = global.MusicData.generateRandomScore(this.level, 6);
      this.resetCurrentScore();
      this._syncModePanels();

      this.els.blitzTimer.textContent = '60s';
      this.els.blitzScore.textContent = '0 分';
      this._setCoachMessage('good', '🔥 计时开始！看准光标下的音符，连续按对可叠加连击倍率！');

      this.blitzTimerId = setInterval(() => {
        this.blitzTimeLeft--;
        this.els.blitzTimer.textContent = `${this.blitzTimeLeft}s`;
        if (this.blitzTimeLeft <= 10) {
          this.els.blitzTimer.classList.add('is-urgent');
        }
        if (this.blitzTimeLeft <= 0) {
          this.finishBlitz();
        }
      }, 1000);
    }

    stopBlitz() {
      if (this.blitzTimerId) {
        clearInterval(this.blitzTimerId);
        this.blitzTimerId = null;
      }
      this.blitzRunning = false;
      if (this.els.blitzTimer) this.els.blitzTimer.classList.remove('is-urgent');
    }

    finishBlitz() {
      this.stopBlitz();
      this.roundDone = true;
      const isNewRecord = this.blitzPoints > this.stats.blitzBest;
      if (isNewRecord) {
        this.stats.blitzBest = this.blitzPoints;
        saveStats(this.stats);
      }
      this._renderStats();
      global.PianoAudio.playWinFanfare();
      this._syncModePanels();

      const total = this.roundHits + this.roundMisses;
      const acc = total > 0 ? Math.round((this.roundHits / total) * 100) : 100;
      this.els.winStars.textContent = this.blitzPoints >= 300 ? '⭐⭐⭐' : this.blitzPoints >= 150 ? '⭐⭐' : '⭐';
      this.els.winTitle.textContent = `⚡ 60 秒挑战结束！最终得分 ${this.blitzPoints} 分${isNewRecord ? '（新纪录！）' : ''}`;
      this.els.winDesc.textContent = `共看谱弹对 ${this.roundHits} 个音符 · 准确率 ${acc}% · 最高连击 ${this.stats.bestStreak}`;
      this.els.winBanner.hidden = false;
      this.piano.setHighlights([]);
    }

    handleInput(midi) {
      if (this.isPlayingDemo) this.stopDemo();

      // 闪电模式下，用户直接按琴键就自动启动倒计时
      if (this.mode === 'blitz' && !this.blitzRunning && !this.roundDone) {
        this.blitzRunning = true;
        this._syncModePanels();
        this.blitzTimerId = setInterval(() => {
          this.blitzTimeLeft--;
          this.els.blitzTimer.textContent = `${this.blitzTimeLeft}s`;
          if (this.blitzTimeLeft <= 10) this.els.blitzTimer.classList.add('is-urgent');
          if (this.blitzTimeLeft <= 0) this.finishBlitz();
        }, 1000);
      }

      // 如果本轮已经通关，允许用户自由弹奏听音
      if (this.roundDone || !this.score) {
        global.PianoAudio.playNote(midi, { velocity: 0.78 });
        return;
      }

      const target = this.score.notes[this.activeIndex];
      if (!target) return;
      const targetInfo = global.MusicData.getNoteInfo(target.midi, !!target.preferFlat);
      const pressedInfo = global.MusicData.getNoteInfo(midi, false);

      if (midi === target.midi) {
        // 弹对了！
        global.PianoAudio.playNote(midi, { velocity: 0.84, duration: Math.max(0.38, (target.beats || 1) * 0.42) });
        this.statuses[this.activeIndex] = 'correct';
        this.roundHits++;
        this.streak++;
        this.stats.totalHits++;
        if (this.streak > this.stats.bestStreak) {
          this.stats.bestStreak = this.streak;
        }

        if (this.mode === 'blitz') {
          const mult = Math.min(4, 1 + Math.floor(this.streak / 5));
          this.blitzPoints += 10 * mult;
          this.els.blitzScore.textContent = `${this.blitzPoints} 分 (×${mult})`;
        }

        const praises = ['漂亮！', '精准命中！', '节奏很稳！', '手感起飞！', '太棒啦！'];
        const praise = this.streak >= 5 ? `🔥 ${this.streak} 连击！` : praises[this.activeIndex % praises.length];
        this._setCoachMessage('good', `${praise} 刚才弹对的是 ${targetInfo.name}（${targetInfo.solfege} / 简谱 ${targetInfo.jianpu.display}）`);

        this.activeIndex++;
        if (this.activeIndex >= this.score.notes.length) {
          if (this.mode === 'blitz' && this.blitzRunning) {
            // 闪电模式无缝刷下一组短乐句！
            this.blitzPoints += 25;
            this.els.blitzScore.textContent = `${this.blitzPoints} 分 (+25整句奖励)`;
            this.score = global.MusicData.generateRandomScore(this.level, 6);
            this.activeIndex = 0;
            this.statuses = this.score.notes.map(() => 'pending');
            this.els.scoreTitle.textContent = this.score.title;
          } else {
            this._handleRoundWin();
          }
        }

        saveStats(this.stats);
        this._renderScore();
        this._syncPianoHighlight();
        this._updateProgressHUD();
        this._renderStats();
      } else {
        // 弹错了：不惩罚归零，给出方向性暖心指导！
        global.PianoAudio.playSoftMiss();
        this.statuses[this.activeIndex] = 'wrong';
        this.roundMisses++;
        this.streak = 0;

        const diff = target.midi - midi;
        const dirText = diff > 0 ? '偏低了，往【右边】找' : '偏高了，往【左边】找';
        const whiteDist = Math.abs(global.MusicData.whiteKeyDistance(midi, target.midi));
        const stepHint = targetInfo.isBlack
          ? `目标是黑键 ${targetInfo.name}（${targetInfo.accidental === 'flat' ? '往左半格' : '往右半格'}）`
          : (whiteDist > 0 ? `大约差 ${whiteDist} 个白键` : '就在紧邻它的白键上');

        this._setCoachMessage(
          'warn',
          `你按的是 ${pressedInfo.name} (${pressedInfo.jianpu.display} ${pressedInfo.solfege})，${dirText}！${stepHint} → 目标在「${targetInfo.posLabel}」(${targetInfo.name} / ${targetInfo.jianpu.display})`
        );

        this._renderScore();
        // 短暂标红错键，并亮起正确目标键帮新手定位
        this.piano.setHighlights([
          { midi, type: 'wrong', badge: '偏了' },
          { midi: target.midi, type: 'hint', badge: `${targetInfo.finger.num}指` }
        ]);
        this._updateProgressHUD();
        this._renderStats();
      }
    }

    _handleRoundWin() {
      this.roundDone = true;
      this.stats.roundsWon++;
      if (this.mode === 'melody' && !this.stats.clearedMelodies.includes(this.score.id)) {
        this.stats.clearedMelodies.push(this.score.id);
        this._renderMelodyPicker();
      }
      saveStats(this.stats);

      const total = this.roundHits + this.roundMisses;
      const acc = total > 0 ? Math.round((this.roundHits / total) * 100) : 100;
      const stars = acc >= 95 ? '⭐⭐⭐' : acc >= 80 ? '⭐⭐' : '⭐';

      setTimeout(() => global.PianoAudio.playWinFanfare(), 240);

      this.els.winStars.textContent = stars;
      this.els.winTitle.textContent = `🎉 完整弹完《${this.score.title}》！`;
      this.els.winDesc.textContent = `准确率 ${acc}%（弹对 ${this.roundHits} 音，微调 ${this.roundMisses} 次）· 你已经能自己看谱弹旋律啦！`;
      this.els.winBanner.hidden = false;
      this._setCoachMessage('good', '🌟 太厉害了！可以点击上方「回放旋律」欣赏自己刚弹的曲子，或再挑战一首新谱子！');
    }

    showManualHint() {
      if (this.roundDone || !this.score) return;
      const target = this.score.notes[this.activeIndex];
      if (!target) return;
      const info = global.MusicData.getNoteInfo(target.midi, !!target.preferFlat);
      global.PianoAudio.playNote(target.midi, { velocity: 0.65, duration: 0.55 });
      this.piano.setHighlights([
        { midi: target.midi, type: 'hint', badge: info.keyChar ? `按 ${info.keyChar}` : `${info.finger.num}指` }
      ]);
      this._setCoachMessage('neutral', `💡 提示：当前音符是 ${info.name}（简谱 ${info.jianpu.display} · ${info.solfege}），位于${info.posLabel}。已在下方为你点亮琴键！`);
    }

    playDemo() {
      if (!this.score) return;
      this.stopDemo();
      this.isPlayingDemo = true;
      this.els.btnDemo.textContent = '⏹ 停止示范';

      const bpm = this.score.bpm || 96;
      const secPerBeat = 60 / bpm;
      let offsetMs = 0;

      this.score.notes.forEach((n, idx) => {
        const durSec = (n.beats || 1) * secPerBeat;
        const tid = setTimeout(() => {
          global.PianoAudio.playNote(n.midi, { duration: durSec * 0.92, velocity: 0.76 });
          this.piano.flashKey(n.midi, Math.max(180, durSec * 820), 'is-pressed');
          global.Notation.renderSequenceScore(this.els.scoreWrap, this.score, {
            notationMode: this.notationMode,
            activeIndex: idx,
            statuses: this.statuses,
            showNoteNames: this.notationMode === 'both',
            rainbow: this.rainbow
          });
        }, offsetMs);
        this.demoTimers.push(tid);
        offsetMs += durSec * 1000;
      });

      const endTid = setTimeout(() => {
        this.stopDemo();
      }, offsetMs + 220);
      this.demoTimers.push(endTid);
    }

    stopDemo() {
      this.demoTimers.forEach((id) => clearTimeout(id));
      this.demoTimers = [];
      this.isPlayingDemo = false;
      if (this.els.btnDemo) this.els.btnDemo.textContent = '👂 听一遍示范';
      if (this.score) {
        this._renderScore();
        this._syncPianoHighlight();
      }
    }

    _renderScore() {
      if (!this.score) return;
      global.Notation.renderSequenceScore(this.els.scoreWrap, this.score, {
        notationMode: this.notationMode,
        activeIndex: this.roundDone ? -1 : this.activeIndex,
        statuses: this.statuses,
        showNoteNames: this.notationMode === 'both' && !this.blindKeys,
        rainbow: this.rainbow,
        onNoteClick: (idx, note) => {
          global.PianoAudio.playNote(note.midi, { duration: 0.55, velocity: 0.72 });
          this.piano.flashKey(note.midi, 360, 'is-selected');
        }
      });
    }

    _syncPianoHighlight() {
      if (!this.piano || !this.score || this.roundDone) {
        if (this.piano) this.piano.setHighlights([]);
        return;
      }
      if (!this.guideLight) {
        this.piano.setHighlights([]);
        return;
      }
      const target = this.score.notes[this.activeIndex];
      if (!target) return;
      const info = global.MusicData.getNoteInfo(target.midi, !!target.preferFlat);
      this.piano.setHighlights([
        { midi: target.midi, type: 'hint', badge: `${info.finger.num}指` }
      ]);
    }

    _setCoachMessage(tone, text) {
      if (!this.els.coachBar) return;
      this.els.coachBar.dataset.tone = tone;
      this.els.coachBar.textContent = text;
    }

    _updateProgressHUD() {
      if (!this.score) return;
      const done = Math.min(this.activeIndex, this.score.notes.length);
      const total = this.score.notes.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      if (this.els.progressFill) this.els.progressFill.style.width = `${pct}%`;
      if (this.els.progressText) this.els.progressText.textContent = `${done} / ${total} 音`;
      if (this.els.streakVal) this.els.streakVal.textContent = `${this.streak}`;
      const attempts = this.roundHits + this.roundMisses;
      const acc = attempts > 0 ? Math.round((this.roundHits / attempts) * 100) : 100;
      if (this.els.accVal) this.els.accVal.textContent = `${acc}%`;
    }

    _renderStats() {
      if (this.els.statTotalHits) this.els.statTotalHits.textContent = String(this.stats.totalHits);
      if (this.els.statBestStreak) this.els.statBestStreak.textContent = String(this.stats.bestStreak);
      if (this.els.statRoundsWon) this.els.statRoundsWon.textContent = String(this.stats.roundsWon);
      if (this.els.statBlitzBest) this.els.statBlitzBest.textContent = `${this.stats.blitzBest}分`;
    }
  }

  global.PianoGameController = PianoGameController;
})(window);
