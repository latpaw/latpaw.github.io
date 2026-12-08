/**
 * 零基础钢琴工坊 · 拟真交互式钢琴键盘组件
 * 支持：
 * - 自定义音域（如 C4-C6、C3-C6、C4-C5 等）
 * - 黑键「2+3 双胞胎/三胞胎」顶部定位分组框
 * - 音名 / 简谱唱名 / 电脑按键 / 彩虹辅助色 / 指法徽章 自由开关
 * - 鼠标点击、滑奏（Glissando）、触屏多点按压
 * - 弹奏光晕与音符粒子动画（♪ ♫ ✨）
 */
(function (global) {
  'use strict';

  const WHITE_SET = new Set([0, 2, 4, 5, 7, 9, 11]);
  // 真实钢琴黑键相对白键接缝的微调偏移（让 2+3 分组视觉上极其清晰）
  const BLACK_OFFSET_RATIO = {
    1: -0.06, // C# 略偏左
    3: 0.06,  // D# 略偏右
    6: -0.07, // F# 略偏左
    8: 0.0,   // G# 居中
    10: 0.07  // A# 略偏右
  };

  class PianoKeyboard {
    constructor(container, options) {
      this.container = container;
      this.opts = Object.assign({
        startMidi: 60,      // C4
        endMidi: 84,        // C6 (2 个完整八度 = 15 白键 + 10 黑键)
        showPitch: true,
        showJianpu: true,
        showKeys: true,
        showRainbow: true,
        showGroups: false,
        hideAllLabels: false,
        compact: false,
        interactive: true,
        particles: true,
        playAudio: true,
        onNoteOn: null,
        onNoteOff: null
      }, options || {});

      this.keyEls = new Map();
      this.badgeEls = new Map();
      this.pressedSet = new Set();
      this.pointerDown = false;
      this.pointerMidi = null;
      this.instanceId = `pk-${Math.random().toString(36).slice(2, 8)}`;

      this.render();
    }

    setOptions(patch) {
      Object.assign(this.opts, patch);
      this._syncClasses();
      this._syncGroupsVisibility();
    }

    _syncClasses() {
      if (!this.rootEl) return;
      this.rootEl.classList.toggle('pk-hide-pitch', !this.opts.showPitch || this.opts.hideAllLabels);
      this.rootEl.classList.toggle('pk-hide-jianpu', !this.opts.showJianpu || this.opts.hideAllLabels);
      this.rootEl.classList.toggle('pk-hide-keys', !this.opts.showKeys || this.opts.hideAllLabels);
      this.rootEl.classList.toggle('pk-rainbow', !!this.opts.showRainbow && !this.opts.hideAllLabels);
      this.rootEl.classList.toggle('pk-compact', !!this.opts.compact);
      this.rootEl.classList.toggle('pk-blind', !!this.opts.hideAllLabels);
    }

    _syncGroupsVisibility() {
      if (!this.groupsEl) return;
      this.groupsEl.style.display = this.opts.showGroups ? 'block' : 'none';
    }

    render() {
      const { startMidi, endMidi } = this.opts;
      const whiteMidis = [];
      const blackSpecs = [];

      for (let m = startMidi; m <= endMidi; m++) {
        const semi = ((m % 12) + 12) % 12;
        if (WHITE_SET.has(semi)) {
          whiteMidis.push(m);
        } else {
          // 黑键位于它前面的白键索引之后
          blackSpecs.push({ midi: m, semi, afterWhiteIdx: whiteMidis.length - 1 });
        }
      }

      const whiteCount = whiteMidis.length;
      const whiteW = 100 / whiteCount;

      const root = document.createElement('div');
      root.className = 'piano-shell';
      this.rootEl = root;

      // 顶部 2+3 黑键分组提示轨道
      const groupsTrack = document.createElement('div');
      groupsTrack.className = 'piano-groups-track';
      this.groupsEl = groupsTrack;

      // 找出每一组完整的 2 黑键 (C#, D#) 和 3 黑键 (F#, G#, A#)
      whiteMidis.forEach((wm, idx) => {
        const semi = ((wm % 12) + 12) % 12;
        if (semi === 0 && idx + 2 < whiteCount) {
          // C-D-E 覆盖 2 个黑键
          const pill = document.createElement('div');
          pill.className = 'piano-group-bracket is-two';
          pill.style.left = `${(idx + 0.45) * whiteW}%`;
          pill.style.width = `${2.1 * whiteW}%`;
          pill.innerHTML = '<span>2 个黑键 · 左边是 C (Do)</span>';
          groupsTrack.appendChild(pill);
        } else if (semi === 5 && idx + 3 < whiteCount) {
          // F-G-A-B 覆盖 3 个黑键
          const pill = document.createElement('div');
          pill.className = 'piano-group-bracket is-three';
          pill.style.left = `${(idx + 0.45) * whiteW}%`;
          pill.style.width = `${3.1 * whiteW}%`;
          pill.innerHTML = '<span>3 个黑键 · 左边是 F (Fa)</span>';
          groupsTrack.appendChild(pill);
        }
      });
      root.appendChild(groupsTrack);

      // 琴键本体容器 + 粒子浮层
      const bed = document.createElement('div');
      bed.className = 'piano-bed';
      this.bedEl = bed;

      const particleLayer = document.createElement('div');
      particleLayer.className = 'piano-particles';
      this.particleLayer = particleLayer;

      this.keyEls.clear();
      this.badgeEls.clear();

      // 白键层
      const whitesWrap = document.createElement('div');
      whitesWrap.className = 'piano-whites';

      whiteMidis.forEach((m) => {
        const info = global.MusicData.getNoteInfo(m, false);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pk-key pk-white' + (m === 60 ? ' pk-middle-c' : '');
        btn.dataset.midi = String(m);
        btn.style.setProperty('--note-color', info.color);
        btn.setAttribute('aria-label', `${info.name} ${info.solfege}`);

        const badge = document.createElement('span');
        badge.className = 'pk-badge';
        btn.appendChild(badge);
        this.badgeEls.set(m, badge);

        if (m === 60) {
          const cTag = document.createElement('span');
          cTag.className = 'pk-c4-dot';
          cTag.textContent = '中央C';
          btn.appendChild(cTag);
        }

        const labels = document.createElement('span');
        labels.className = 'pk-labels';
        labels.innerHTML = `
          ${info.keyChar ? `<kbd class="pk-kbd">${info.keyChar}</kbd>` : ''}
          <span class="pk-jianpu">${info.jianpu.display}</span>
          <span class="pk-pitch">${info.name}</span>
          <span class="pk-rainbow-bar"></span>
        `;
        btn.appendChild(labels);

        this._bindKeyEvents(btn, m);
        whitesWrap.appendChild(btn);
        this.keyEls.set(m, btn);
      });
      bed.appendChild(whitesWrap);

      // 黑键层
      const blacksWrap = document.createElement('div');
      blacksWrap.className = 'piano-blacks';

      blackSpecs.forEach(({ midi: m, semi, afterWhiteIdx }) => {
        if (afterWhiteIdx < 0 || afterWhiteIdx >= whiteCount - 1) return;
        const info = global.MusicData.getNoteInfo(m, false);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pk-key pk-black';
        btn.dataset.midi = String(m);
        btn.style.setProperty('--note-color', info.color);

        const blackW = whiteW * 0.62;
        const offset = (BLACK_OFFSET_RATIO[semi] || 0) * whiteW;
        const leftPct = (afterWhiteIdx + 1) * whiteW - blackW / 2 + offset;
        btn.style.left = `${leftPct}%`;
        btn.style.width = `${blackW}%`;
        btn.setAttribute('aria-label', `${info.nameSharp} / ${info.nameFlat}`);

        const badge = document.createElement('span');
        badge.className = 'pk-badge';
        btn.appendChild(badge);
        this.badgeEls.set(m, badge);

        const labels = document.createElement('span');
        labels.className = 'pk-labels';
        labels.innerHTML = `
          ${info.keyChar ? `<kbd class="pk-kbd">${info.keyChar}</kbd>` : ''}
          <span class="pk-pitch">${info.letter.replace('#', '♯')}</span>
        `;
        btn.appendChild(labels);

        this._bindKeyEvents(btn, m);
        blacksWrap.appendChild(btn);
        this.keyEls.set(m, btn);
      });
      bed.appendChild(blacksWrap);
      bed.appendChild(particleLayer);
      root.appendChild(bed);

      // 全局松开监听（支持拖拽滑奏结束后正确释音）
      const onUp = () => {
        if (this.pointerDown) {
          this.pointerDown = false;
          if (this.pointerMidi != null) {
            this.triggerRelease(this.pointerMidi);
            this.pointerMidi = null;
          }
        }
      };
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);

      this.container.innerHTML = '';
      this.container.appendChild(root);
      this._syncClasses();
      this._syncGroupsVisibility();
    }

    _bindKeyEvents(btn, midi) {
      if (!this.opts.interactive) return;

      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.pointerDown = true;
        this.pointerMidi = midi;
        this.triggerPress(midi, { source: 'pointer', velocity: 0.82 });
      });

      btn.addEventListener('pointerenter', () => {
        if (this.pointerDown && this.pointerMidi !== midi) {
          if (this.pointerMidi != null) {
            this.triggerRelease(this.pointerMidi);
          }
          this.pointerMidi = midi;
          this.triggerPress(midi, { source: 'pointer', velocity: 0.72 });
        }
      });

      btn.addEventListener('pointerleave', () => {
        if (this.pointerDown && this.pointerMidi === midi) {
          this.triggerRelease(midi);
          this.pointerMidi = null;
        }
      });
    }

    triggerPress(midi, meta) {
      const info = global.MusicData.getNoteInfo(midi, false);
      const voiceKey = `${this.instanceId}-${midi}`;
      if (this.opts.playAudio && global.PianoAudio) {
        global.PianoAudio.playNote(midi, {
          velocity: (meta && meta.velocity) || 0.8,
          voiceKey
        });
      }
      this.setPressed(midi, true);
      if (this.opts.particles) {
        this.spawnParticle(midi, info.color);
      }
      if (this.opts.onNoteOn) {
        this.opts.onNoteOn(midi, info, meta || {});
      }
    }

    triggerRelease(midi) {
      const voiceKey = `${this.instanceId}-${midi}`;
      if (this.opts.playAudio && global.PianoAudio) {
        global.PianoAudio.releaseNote(voiceKey, 0.22);
      }
      this.setPressed(midi, false);
      if (this.opts.onNoteOff) {
        this.opts.onNoteOff(midi);
      }
    }

    setPressed(midi, isDown) {
      const el = this.keyEls.get(midi);
      if (!el) return;
      if (isDown) {
        this.pressedSet.add(midi);
        el.classList.add('is-pressed');
      } else {
        this.pressedSet.delete(midi);
        el.classList.remove('is-pressed');
      }
    }

    /**
     * 短暂闪亮一个琴键（用于自动播放示范或节拍演示）
     */
    flashKey(midi, durationMs, cls) {
      const el = this.keyEls.get(midi);
      if (!el) return;
      const c = cls || 'is-pressed';
      el.classList.add(c);
      if (c === 'is-pressed' && this.opts.particles) {
        const info = global.MusicData.getNoteInfo(midi, false);
        this.spawnParticle(midi, info.color);
      }
      setTimeout(() => {
        el.classList.remove(c);
      }, durationMs || 320);
    }

    /**
     * 批量设置琴键高亮状态（目标提示、和弦成员、音阶音、错键反馈、指法角标）
     * items: [{ midi, type: 'hint'|'selected'|'scale'|'chord'|'wrong'|'correct', badge?: string }]
     */
    setHighlights(items) {
      const classes = ['is-hint', 'is-selected', 'is-scale', 'is-chord', 'is-wrong', 'is-correct'];
      this.keyEls.forEach((el) => {
        classes.forEach((c) => el.classList.remove(c));
      });
      this.badgeEls.forEach((b) => {
        b.textContent = '';
        b.classList.remove('is-visible');
      });

      (items || []).forEach((it) => {
        const el = this.keyEls.get(it.midi);
        if (!el) return;
        if (it.type) el.classList.add(`is-${it.type}`);
        if (it.badge) {
          const b = this.badgeEls.get(it.midi);
          if (b) {
            b.textContent = it.badge;
            b.classList.add('is-visible');
          }
        }
      });
    }

    spawnParticle(midi, color) {
      const keyEl = this.keyEls.get(midi);
      if (!keyEl || !this.particleLayer || !this.bedEl) return;
      const bedRect = this.bedEl.getBoundingClientRect();
      const keyRect = keyEl.getBoundingClientRect();
      if (!bedRect.width) return;

      const x = keyRect.left - bedRect.left + keyRect.width / 2;
      const y = keyEl.classList.contains('pk-black') ? keyRect.height * 0.55 : keyRect.height * 0.62;
      const symbols = ['♪', '♫', '✦', '♩'];
      const p = document.createElement('span');
      p.className = 'pk-particle';
      p.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      p.style.left = `${x + (Math.random() * 14 - 7)}px`;
      p.style.top = `${y}px`;
      p.style.color = color || '#f5b858';
      this.particleLayer.appendChild(p);
      setTimeout(() => p.remove(), 820);
    }
  }

  global.PianoKeyboard = PianoKeyboard;
})(window);
