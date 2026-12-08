/**
 * 零基础钢琴工坊 · Web Audio 仿真钢琴声学引擎
 * 零外部音频依赖，离线可用：
 * - 多泛音合成 + 击弦瞬态噪声 + 动态滤波包络 + 程序化大厅混响 + 压缩防爆音
 * - 支持 3 种音色：温暖三角钢琴 / 复古电钢 / 晶莹八音盒
 * - 支持主动按键延音 & 自动乐句回放 & 节拍器木鱼 & 游戏反馈音效 & Web MIDI 键盘自动接入
 */
(function (global) {
  'use strict';

  class PianoAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.reverbNode = null;
      this.dryGain = null;
      this.wetGain = null;
      this.timbre = 'piano'; // 'piano' | 'epiano' | 'musicbox'
      this.volume = 0.78;
      this.muted = false;
      this.activeVoices = new Map();
      this.midiCallbacks = new Set();
      this.midiStatus = { supported: typeof navigator !== 'undefined' && !!navigator.requestMIDIAccess, connected: [] };
      this._hammerBuffer = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -16;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 4;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.18;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;

        this.dryGain = this.ctx.createGain();
        this.dryGain.gain.value = 0.84;

        this.wetGain = this.ctx.createGain();
        this.wetGain.gain.value = 0.24;

        this.reverbNode = this._createSoftReverb(this.ctx, 1.45, 2.8);

        this.dryGain.connect(this.compressor);
        this.reverbNode.connect(this.wetGain);
        this.wetGain.connect(this.compressor);
        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this._hammerBuffer = this._createHammerNoiseBuffer(this.ctx);
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _createSoftReverb(ctx, duration, decay) {
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * duration);
      const impulse = ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          const white = Math.random() * 2 - 1;
          // 轻微低通滤波让混响听起来温暖自然、不刺耳
          lp = lp * 0.72 + white * 0.28;
          data[i] = lp * env * 0.55;
        }
      }
      const convolver = ctx.createConvolver();
      convolver.buffer = impulse;
      return convolver;
    }

    _createHammerNoiseBuffer(ctx) {
      const length = Math.floor(ctx.sampleRate * 0.032);
      const buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const env = Math.exp((-i / length) * 7.5);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      return buf;
    }

    setTimbre(t) {
      if (['piano', 'epiano', 'musicbox'].includes(t)) {
        this.timbre = t;
      }
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      if (this.masterGain && this.ctx && !this.muted) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
      }
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
      }
    }

    midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    /**
     * 触发音符（带延音，直到 releaseNote 或自动自然衰减）
     */
    playNote(midi, options) {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return null;

      const opts = options || {};
      const velocity = opts.velocity != null ? opts.velocity : 0.78;
      const duration = opts.duration != null ? opts.duration : null; // null = 自然余韵或手动松开
      const startTime = opts.time != null ? opts.time : ctx.currentTime;
      const voiceKey = opts.voiceKey != null ? opts.voiceKey : null;
      const timbre = opts.timbre || this.timbre;

      // 如果同一个 voiceKey 正在发声，温柔切掉旧音
      if (voiceKey && this.activeVoices.has(voiceKey)) {
        this.releaseNote(voiceKey, 0.06);
      }

      const freq = this.midiToFreq(midi);
      const pitchFactor = Math.max(0.45, Math.min(1.6, 60 / midi));

      const voiceOut = ctx.createGain();
      voiceOut.gain.setValueAtTime(0.0001, startTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';

      const oscNodes = [];

      if (timbre === 'piano') {
        // 温暖三角钢琴：基频 + 5 个泛音 + 弦槌微小敲击声
        const baseDecay = (duration ? Math.min(duration + 1.1, 2.8) : 2.6) * pitchFactor;
        const peakGain = 0.28 * velocity;

        filter.frequency.setValueAtTime(Math.min(7200, freq * 9.5), startTime);
        filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 2.2), startTime + Math.min(1.1, baseDecay * 0.55));
        filter.Q.value = 0.7;

        const harmonics = [
          { mult: 1, type: 'triangle', gain: 0.72, detune: -1.4 },
          { mult: 1, type: 'sine', gain: 0.42, detune: 1.4 },
          { mult: 2, type: 'sine', gain: 0.32, detune: 0.8 },
          { mult: 3, type: 'sine', gain: 0.14, detune: -0.6 },
          { mult: 4, type: 'sine', gain: 0.065, detune: 1.1 },
          { mult: 5, type: 'sine', gain: 0.025, detune: 0 }
        ];

        harmonics.forEach((h) => {
          if (freq * h.mult > 11000) return;
          const osc = ctx.createOscillator();
          const hg = ctx.createGain();
          osc.type = h.type;
          osc.frequency.setValueAtTime(freq * h.mult, startTime);
          osc.detune.setValueAtTime(h.detune, startTime);
          hg.gain.setValueAtTime(h.gain, startTime);
          if (h.mult > 1) {
            hg.gain.exponentialRampToValueAtTime(0.001, startTime + baseDecay / (h.mult * 0.72));
          }
          osc.connect(hg);
          hg.connect(filter);
          osc.start(startTime);
          oscNodes.push(osc);
        });

        // 羊毛弦槌击弦瞬态
        if (this._hammerBuffer) {
          const noise = ctx.createBufferSource();
          noise.buffer = this._hammerBuffer;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(Math.min(3400, freq * 3.5), startTime);
          bp.Q.value = 1.4;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.08 * velocity, startTime);
          ng.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.028);
          noise.connect(bp);
          bp.connect(ng);
          ng.connect(voiceOut);
          noise.start(startTime);
          oscNodes.push(noise);
        }

        voiceOut.gain.linearRampToValueAtTime(peakGain, startTime + 0.007);
        voiceOut.gain.exponentialRampToValueAtTime(peakGain * 0.42, startTime + 0.22 * pitchFactor);
        voiceOut.gain.exponentialRampToValueAtTime(0.0008, startTime + baseDecay);

        const stopAt = duration ? startTime + duration + 0.35 : startTime + baseDecay + 0.1;
        if (duration) {
          voiceOut.gain.setTargetAtTime(0.0001, startTime + duration, 0.08);
        }
        oscNodes.forEach((n) => {
          try { n.stop(stopAt); } catch {}
        });
      } else if (timbre === 'epiano') {
        // 复古电钢 Rhodes：温润正弦主体 + 钟鸣金属泛音
        const baseDecay = (duration ? Math.min(duration + 1.0, 2.5) : 2.3) * pitchFactor;
        const peakGain = 0.27 * velocity;

        filter.frequency.setValueAtTime(Math.min(5400, freq * 7), startTime);
        filter.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 2.1), startTime + 0.65);

        const parts = [
          { mult: 1, type: 'sine', gain: 0.85, decay: baseDecay },
          { mult: 2, type: 'sine', gain: 0.24, decay: baseDecay * 0.5 },
          { mult: 3, type: 'triangle', gain: 0.14, decay: 0.28 },
          { mult: 7, type: 'sine', gain: 0.08, decay: 0.09 }
        ];
        parts.forEach((p) => {
          if (freq * p.mult > 11000) return;
          const osc = ctx.createOscillator();
          const hg = ctx.createGain();
          osc.type = p.type;
          osc.frequency.setValueAtTime(freq * p.mult, startTime);
          hg.gain.setValueAtTime(p.gain, startTime);
          hg.gain.exponentialRampToValueAtTime(0.0005, startTime + p.decay);
          osc.connect(hg);
          hg.connect(filter);
          osc.start(startTime);
          oscNodes.push(osc);
        });

        voiceOut.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
        voiceOut.gain.exponentialRampToValueAtTime(0.0008, startTime + baseDecay);

        const stopAt = duration ? startTime + duration + 0.32 : startTime + baseDecay + 0.1;
        if (duration) {
          voiceOut.gain.setTargetAtTime(0.0001, startTime + duration, 0.075);
        }
        oscNodes.forEach((n) => {
          try { n.stop(stopAt); } catch {}
        });
      } else {
        // 晶莹八音盒 Music Box
        const baseDecay = (duration ? Math.min(duration + 1.2, 2.8) : 2.5);
        const peakGain = 0.21 * velocity;
        filter.frequency.setValueAtTime(9500, startTime);

        const bellParts = [
          { mult: 1, gain: 0.65, decay: baseDecay },
          { mult: 2.756, gain: 0.22, decay: baseDecay * 0.45 },
          { mult: 4, gain: 0.12, decay: baseDecay * 0.25 }
        ];
        bellParts.forEach((p) => {
          if (freq * p.mult > 12500) return;
          const osc = ctx.createOscillator();
          const hg = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq * p.mult, startTime);
          hg.gain.setValueAtTime(p.gain, startTime);
          hg.gain.exponentialRampToValueAtTime(0.0004, startTime + p.decay);
          osc.connect(hg);
          hg.connect(filter);
          osc.start(startTime);
          oscNodes.push(osc);
        });

        voiceOut.gain.linearRampToValueAtTime(peakGain, startTime + 0.004);
        voiceOut.gain.exponentialRampToValueAtTime(0.0006, startTime + baseDecay);

        const stopAt = duration ? startTime + duration + 0.45 : startTime + baseDecay + 0.1;
        oscNodes.forEach((n) => {
          try { n.stop(stopAt); } catch {}
        });
      }

      filter.connect(voiceOut);
      voiceOut.connect(this.dryGain);
      voiceOut.connect(this.reverbNode);

      const handle = { voiceOut, oscNodes, released: false };
      if (voiceKey) {
        this.activeVoices.set(voiceKey, handle);
      }
      return handle;
    }

    releaseNote(voiceKey, releaseTime) {
      const handle = this.activeVoices.get(voiceKey);
      if (!handle || handle.released || !this.ctx) return;
      handle.released = true;
      this.activeVoices.delete(voiceKey);

      const now = this.ctx.currentTime;
      const rel = releaseTime != null ? releaseTime : 0.18;
      try {
        handle.voiceOut.gain.cancelScheduledValues(now);
        handle.voiceOut.gain.setTargetAtTime(0.0001, now, rel / 3);
        handle.oscNodes.forEach((n) => {
          try { n.stop(now + rel + 0.1); } catch {}
        });
      } catch {}
    }

    /**
     * 播放和弦（支持齐奏或琶音扫弦）
     */
    playChord(midis, options) {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const opts = options || {};
      const strum = opts.strum || 0; // 秒，如 0.045 为温柔琶音
      const duration = opts.duration || 1.1;
      const velocity = opts.velocity || 0.62;
      const now = ctx.currentTime;

      midis.forEach((m, idx) => {
        this.playNote(m, {
          time: now + idx * strum,
          duration,
          velocity: velocity * (idx === 0 ? 1 : 0.92),
          timbre: opts.timbre
        });
      });
    }

    /**
     * 播放纯正弦波（用于声学原理示波器对比）
     */
    playPureTone(freq, duration) {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const now = ctx.currentTime;
      const dur = duration || 0.9;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.025);
      gain.gain.setValueAtTime(0.18, now + Math.max(0.05, dur - 0.12));
      gain.gain.exponentialRampToValueAtTime(0.0005, now + dur);
      osc.connect(gain);
      gain.connect(this.dryGain);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }

    /**
     * 柔和的节拍器木鱼音
     */
    playMetronome(isAccent) {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isAccent ? 1180 : 780, now);
      osc.frequency.exponentialRampToValueAtTime(isAccent ? 560 : 410, now + 0.045);
      gain.gain.setValueAtTime(isAccent ? 0.24 : 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.065);
      osc.connect(gain);
      gain.connect(this.dryGain);
      osc.start(now);
      osc.stop(now + 0.075);
    }

    /**
     * 错键柔和闷木提醒（绝不刺耳，保护新手练琴好心情）
     */
    playSoftMiss() {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(112, now + 0.14);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.16);
      osc.connect(gain);
      gain.connect(this.dryGain);
      osc.start(now);
      osc.stop(now + 0.18);
    }

    /**
     * 通关庆祝小琶音
     */
    playWinFanfare() {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const now = ctx.currentTime;
      const notes = [60, 64, 67, 72, 76];
      notes.forEach((m, i) => {
        this.playNote(m, {
          time: now + i * 0.085,
          duration: i === notes.length - 1 ? 1.1 : 0.45,
          velocity: 0.72
        });
      });
    }

    /**
     * 现实世界声音合成器（用于「现实声音 ↔ 琴键对应关系」互动体验）
     * type: 'hum50' | 'mosquito' | 'microwave' | 'elevator' | 'glass' | 'rain'
     */
    playRealWorldSound(type) {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const now = ctx.currentTime;

      if (type === 'hum50') {
        // 50Hz 市电交流嗡鸣（叠加轻微 100Hz/150Hz 谐波确保笔记本扬声器也能听清）
        const out = ctx.createGain();
        out.gain.setValueAtTime(0.0001, now);
        out.gain.linearRampToValueAtTime(0.22, now + 0.08);
        out.gain.setValueAtTime(0.22, now + 1.15);
        out.gain.exponentialRampToValueAtTime(0.0005, now + 1.45);
        out.connect(this.dryGain);
        [
          { f: 50, g: 0.65 },
          { f: 100, g: 0.35 },
          { f: 150, g: 0.14 }
        ].forEach((p) => {
          const osc = ctx.createOscillator();
          const hg = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(p.f, now);
          hg.gain.value = p.g;
          osc.connect(hg);
          hg.connect(out);
          osc.start(now);
          osc.stop(now + 1.5);
        });
      } else if (type === 'mosquito') {
        // 蚊子振翅：440Hz~520Hz 连续滑音（展示频率连续变化，落在 A4~C5 之间）
        const osc = ctx.createOscillator();
        const bp = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(445, now);
        osc.frequency.linearRampToValueAtTime(518, now + 0.45);
        osc.frequency.linearRampToValueAtTime(462, now + 0.9);
        osc.frequency.linearRampToValueAtTime(495, now + 1.3);
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(980, now);
        bp.Q.value = 2.8;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.12);
        gain.gain.setValueAtTime(0.14, now + 1.05);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 1.38);
        osc.connect(bp);
        bp.connect(gain);
        gain.connect(this.dryGain);
        osc.start(now);
        osc.stop(now + 1.42);
      } else if (type === 'microwave') {
        // 微波炉「叮！」：精准 2093 Hz (C7) 金属铃声
        const out = ctx.createGain();
        out.gain.setValueAtTime(0.0001, now);
        out.gain.linearRampToValueAtTime(0.2, now + 0.004);
        out.gain.exponentialRampToValueAtTime(0.0005, now + 1.55);
        out.connect(this.dryGain);
        out.connect(this.reverbNode);
        [1, 2.76].forEach((mult, i) => {
          const osc = ctx.createOscillator();
          const hg = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(2093 * mult, now);
          hg.gain.setValueAtTime(i === 0 ? 0.8 : 0.22, now);
          hg.gain.exponentialRampToValueAtTime(0.0005, now + (i === 0 ? 1.5 : 0.45));
          osc.connect(hg);
          hg.connect(out);
          osc.start(now);
          osc.stop(now + 1.6);
        });
      } else if (type === 'elevator') {
        // 电梯到达「叮咚」：E5 (659Hz) → C5 (523Hz) 经典大三度下行
        this.playNote(76, { time: now, duration: 0.55, velocity: 0.72, timbre: 'musicbox' });
        this.playNote(72, { time: now + 0.42, duration: 1.05, velocity: 0.72, timbre: 'musicbox' });
      } else if (type === 'glass') {
        // 敲不同水量的三个玻璃杯：水越多音越低 (G5 → E5 → C5)
        [79, 76, 72].forEach((m, i) => {
          const t = now + i * 0.36;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(this.midiToFreq(m), t);
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(0.22, t + 0.004);
          gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.75);
          osc.connect(gain);
          gain.connect(this.dryGain);
          gain.connect(this.reverbNode);
          osc.start(t);
          osc.stop(t + 0.8);
        });
      } else if (type === 'rain') {
        // 下雨沙沙声 / 鼓掌类白噪声：无固定频率，对应不到任何单个琴键
        const len = Math.floor(ctx.sampleRate * 1.25);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2200, now);
        bp.Q.value = 0.65;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.14);
        gain.gain.setValueAtTime(0.16, now + 0.9);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 1.22);
        src.connect(bp);
        bp.connect(gain);
        gain.connect(this.dryGain);
        src.start(now);
        src.stop(now + 1.25);
      }
    }

    /**
     * 自动接入外接 USB MIDI 钢琴/电钢（若浏览器支持且用户已连接）
     */
    initMIDI(onStatusChange) {
      if (typeof navigator === 'undefined' || !navigator.requestMIDIAccess) return;
      navigator.requestMIDIAccess().then((access) => {
        const bindInputs = () => {
          const names = [];
          access.inputs.forEach((input) => {
            names.push(input.name || 'MIDI Keyboard');
            input.onmidimessage = (evt) => {
              const [status, data1, data2] = evt.data;
              const cmd = status & 0xf0;
              if (cmd === 0x90 && data2 > 0) {
                this.midiCallbacks.forEach((cb) => cb({ type: 'noteon', midi: data1, velocity: data2 / 127 }));
              } else if (cmd === 0x80 || (cmd === 0x90 && data2 === 0)) {
                this.midiCallbacks.forEach((cb) => cb({ type: 'noteoff', midi: data1 }));
              }
            };
          });
          this.midiStatus.connected = names;
          if (onStatusChange) onStatusChange(this.midiStatus);
        };
        bindInputs();
        access.onstatechange = bindInputs;
      }).catch(() => {});
    }

    onMIDIMessage(cb) {
      this.midiCallbacks.add(cb);
      return () => this.midiCallbacks.delete(cb);
    }
  }

  global.PianoAudio = new PianoAudioEngine();
})(window);
