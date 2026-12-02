// js/systems/audio.js — 효과음 (public/assets/audio/sfx 파일 우선, 없으면 WebAudio 합성)
"use strict";
/* =====================================================================
   systems/Audio — 효과음
   - public/assets/audio/sfx/{이름}.wav 를 읽어서 재생. 같은 이름으로 덮어쓰면 새로고침만으로 반영
   - 파일을 못 읽으면(로딩 전, file:// 로 열었을 때 등) 예전 합성음으로 대신 냄
   ===================================================================== */
const SFX_FILES = ["attach_metal", "attach_paper", "attach_plastic", "attach_fabric", "bump", "grow", "dash", "pop", "win", "lose", "tick"];
const SFX_VOL = 0.2;   // 파일 효과음 전체 볼륨 (0.45 → 0.2 로 줄임)
const SYNTH_VOL = 0.45; // 코드로 만든 소리(삐걱, 째깍 등) 볼륨 배율

const Sfx = {
  ctx: null, muted: false, buf: {},
  init() {
    if (this.ctx) return;
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; return; }
    this.load();
  },
  load() {
    for (const name of SFX_FILES) {
      fetch(assetUrl("audio/sfx/" + name + ".wav"))
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then((a) => this.ctx.decodeAudioData(a))
        .then((b) => { this.buf[name] = b; })
        .catch(() => console.info("효과음 없음 → 합성음 사용:", name));
    }
  },
  // 파일이 있으면 재생하고 true, 없으면 false (호출한 쪽이 합성음으로 대신 냄)
  play(name, vol = 1, rate = 1) {
    if (!this.ctx || this.muted) return true;
    const b = this.buf[name];
    if (!b) return false;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = b; s.playbackRate.value = rate; g.gain.value = SFX_VOL * vol;
    s.connect(g).connect(this.ctx.destination); s.start();
    return true;
  },
  tone(freq, dur, type = "sine", vol = 0.12, slide = 1) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(vol * SYNTH_VOL, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.08, freq = 2500) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, n = Math.floor(this.ctx.sampleRate * dur), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    f.type = "bandpass"; f.frequency.value = freq; g.gain.value = vol * SYNTH_VOL; s.buffer = b; s.connect(f).connect(g).connect(this.ctx.destination); s.start(t);
  },
  attach(mat, combo) {
    const k = 1 + Math.min(combo, 14) * 0.06; // 연속으로 붙일수록 음이 올라감
    // 재질 → 파일 (고무·도자기 등 전용 파일이 없는 재질은 비슷한 소리를 음높이만 바꿔 씀)
    const map = { metal: ["attach_metal", 1], paper: ["attach_paper", 1], plastic: ["attach_plastic", 1], fabric: ["attach_fabric", 1],
                  rubber: ["attach_plastic", 0.7], ceramic: ["attach_metal", 0.75] };
    const [file, r] = map[mat] || ["attach_plastic", 1.2];
    if (this.play(file, 0.8, r * k)) return;
    if (mat === "metal") { this.tone(1320 * k, 0.25, "triangle", 0.09); this.tone(1980 * k, 0.15, "sine", 0.04); }
    else if (mat === "paper") this.noise(0.08, 0.12, 3200 * k);
    else if (mat === "plastic") this.tone(620 * k, 0.07, "square", 0.05, 0.7);
    else if (mat === "fabric") this.tone(300 * k, 0.12, "sine", 0.12, 0.8);
    else if (mat === "rubber") this.tone(420 * k, 0.1, "sine", 0.12, 1.4);
    else if (mat === "ceramic") { this.tone(980 * k, 0.18, "triangle", 0.07); }
    else this.tone(700 * k, 0.05, "sine", 0.05, 1.2);
  },
  bump(strength) { if (!this.play("bump", 0.8 * strength)) this.tone(110, 0.18, "sine", 0.18 * strength, 0.5); },
  grow() { if (!this.play("grow")) [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, "triangle", 0.08), i * 70)); },
  dash() { if (!this.play("dash", 0.8)) this.tone(260, 0.2, "sawtooth", 0.05, 2.2); },
  pop() { if (!this.play("pop", 1.3)) { this.noise(0.6, 0.35, 900); this.tone(70, 0.6, "sine", 0.35, 0.4); } },
  tick() { if (!this.play("tick", 0.6)) this.tone(1500, 0.04, "square", 0.03); },
  win() { if (!this.play("win")) [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, "triangle", 0.09), i * 110)); },
  lose() { if (!this.play("lose")) [392, 330, 262].forEach((f, i) => setTimeout(() => this.tone(f, 0.4, "sine", 0.1), i * 180)); },
};
