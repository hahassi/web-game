// js/systems/audio.js — WebAudio 합성 효과음
"use strict";
/* =====================================================================
   systems/Audio — WebAudio 합성 효과음 (에셋 오면 audio/sfx 로 교체)
   ===================================================================== */
const Sfx = {
  ctx: null, muted: false,
  init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } },
  tone(freq, dur, type = "sine", vol = 0.12, slide = 1) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.08, freq = 2500) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, n = Math.floor(this.ctx.sampleRate * dur), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    f.type = "bandpass"; f.frequency.value = freq; g.gain.value = vol; s.buffer = b; s.connect(f).connect(g).connect(this.ctx.destination); s.start(t);
  },
  attach(mat, combo) {
    const k = 1 + Math.min(combo, 14) * 0.06;
    if (mat === "metal") { this.tone(1320 * k, 0.25, "triangle", 0.09); this.tone(1980 * k, 0.15, "sine", 0.04); }
    else if (mat === "paper") this.noise(0.08, 0.12, 3200 * k);
    else if (mat === "plastic") this.tone(620 * k, 0.07, "square", 0.05, 0.7);
    else if (mat === "fabric") this.tone(300 * k, 0.12, "sine", 0.12, 0.8);
    else if (mat === "rubber") this.tone(420 * k, 0.1, "sine", 0.12, 1.4);
    else if (mat === "ceramic") { this.tone(980 * k, 0.18, "triangle", 0.07); }
    else this.tone(700 * k, 0.05, "sine", 0.05, 1.2);
  },
  bump(strength) { this.tone(110, 0.18, "sine", 0.18 * strength, 0.5); },
  grow() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, "triangle", 0.08), i * 70)); },
  tick() { this.tone(1500, 0.04, "square", 0.03); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, "triangle", 0.09), i * 110)); },
  lose() { [392, 330, 262].forEach((f, i) => setTimeout(() => this.tone(f, 0.4, "sine", 0.1), i * 180)); },
};
