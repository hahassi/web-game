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
  /* 스테이지 클리어 축하: 부산스럽지 않게 — 오르골 같은 맑은 음이 천천히 올라가고, 마지막에 부드러운 화음이 길게 울림 */
  chime(n, t, vol, dur) { // n = 음 번호(60 = 가운데 도)
    const ctx = this.ctx, f = 440 * Math.pow(2, (n - 69) / 12), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 3200;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * SYNTH_VOL, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(lp).connect(this.ctx.destination);
    // 은은한 메아리
    const d = ctx.createDelay(1), fb = ctx.createGain(); d.delayTime.value = 0.28; fb.gain.value = 0.25; lp.connect(d); d.connect(fb).connect(d); fb.connect(this.ctx.destination);
    for (const [mul, v] of [[1, 1], [2, 0.18], [3.01, 0.06]]) { // 맑은 종소리: 기본음 + 약한 배음
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.value = f * mul; og.gain.value = v;
      o.connect(og).connect(g); o.start(t); o.stop(t + dur + 0.05);
    }
  },
  clear() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + 0.05;
    [72, 76, 79, 84].forEach((n, i) => this.chime(n, t + i * 0.16, 0.16, 1.4));       // 도 미 솔 도 — 천천히 올라감
    [60, 67, 72, 76].forEach((n) => this.chime(n, t + 0.7, 0.07, 2.6));             // 마지막에 부드러운 화음
  },
  goal() { // 목표 크기 도달(곧 무너짐): 짧고 작은 두 음
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + 0.02;
    this.chime(79, t, 0.12, 0.9); this.chime(84, t + 0.14, 0.12, 1.1);
  },
  lose() { if (!this.play("lose")) [392, 330, 262].forEach((f, i) => setTimeout(() => this.tone(f, 0.4, "sine", 0.1), i * 180)); },
};

/* =====================================================================
   배경음악(BGM) — 잔잔한 로파이·인디 느낌
   - public/assets/audio/bgm/bgm.mp3 (또는 .ogg) 가 있으면 그 파일을 반복 재생
   - 없으면 코드로 만든 곡을 재생: 76 BPM, 부드러운 전자피아노 화음 + 낮은 베이스 + 오르골 멜로디 + 은은한 에코
   ===================================================================== */
const BGM_VOL = 0.5;   // 배경음악 전체 볼륨 (효과음보다 작게)
const Bgm = {
  started: false, active: false, synth: false, out: null, src: null, timer: null, next: 0, step: 0,
  start() {
    if (this.started || !Sfx.ctx) return;
    this.started = true; this.active = true;
    const ctx = Sfx.ctx;
    this.out = ctx.createGain(); this.out.gain.value = 0; this.out.connect(ctx.destination);
    this.out.gain.setTargetAtTime(this.vol(), ctx.currentTime, 1.5); // 천천히 커짐
    this.tryFile(["bgm.mp3", "bgm.ogg"]);
  },
  vol() { return Sfx.muted || !this.active ? 0 : BGM_VOL; },
  // 게임 중이면 켜고, 메뉴·일시정지·결과 화면이면 끔 (매 프레임 불러도 상태가 바뀔 때만 동작)
  setActive(on) {
    if (!this.started || on === this.active) return;
    this.active = on;
    const ctx = Sfx.ctx;
    this.out.gain.setTargetAtTime(this.vol(), ctx.currentTime, on ? 0.6 : 0.12);
    if (this.src) { // 파일 음악: 멈췄던 자리에서 이어서
      if (on) { const s = ctx.createBufferSource(); s.buffer = this.src.buffer; s.loop = true; s.connect(this.out); s.start(0, this.pos % s.buffer.duration); this.src = s; this.srcT = ctx.currentTime - this.pos; }
      else { this.pos = ctx.currentTime - this.srcT; const s = this.src; setTimeout(() => { try { s.stop(); } catch (e) {} }, 500); }
    } else if (this.synth) { // 코드 음악: 악보 진행을 멈췄다가 이어서
      if (on) { this.next = ctx.currentTime + 0.05; this.timer = setInterval(() => this.schedule(), 100); }
      else { clearInterval(this.timer); this.timer = null; }
    }
  },
  setMuted() { if (this.out) this.out.gain.setTargetAtTime(this.vol(), Sfx.ctx.currentTime, 0.2); },
  tryFile(names) {
    if (!names.length) { this.startSynth(); return; }
    fetch(assetUrl("audio/bgm/" + names[0]))
      .then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then((a) => Sfx.ctx.decodeAudioData(a))
      .then((b) => { const s = Sfx.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(this.out); s.start(); this.src = s; this.srcT = Sfx.ctx.currentTime; this.pos = 0; if (!this.active) { this.active = true; this.setActive(false); } })
      .catch(() => this.tryFile(names.slice(1)));
  },
  /* ---------- 코드로 만든 곡 ---------- */
  startSynth() {
    const ctx = Sfx.ctx;
    // 따뜻하게: 고음을 깎는 필터 → 에코(딜레이) 살짝
    this.bus = ctx.createBiquadFilter(); this.bus.type = "lowpass"; this.bus.frequency.value = 2400; this.bus.Q.value = 0.3;
    const dl = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter();
    dl.delayTime.value = 60 / 76 * 0.75; fb.gain.value = 0.32; wet.gain.value = 0.28; lp.type = "lowpass"; lp.frequency.value = 1600;
    this.bus.connect(this.out); this.bus.connect(dl); dl.connect(lp).connect(fb).connect(dl); lp.connect(wet).connect(this.out);
    this.synth = true; this.next = ctx.currentTime + 0.1; this.step = 0;
    if (this.active) this.timer = setInterval(() => this.schedule(), 100);
  },
  // 화음 진행 (반음 번호, 60 = 가운데 도): Fmaj9 → Em7 → Dm9 → Cmaj7 · Fmaj7 → Em7 → Am7 → G6sus
  CHORDS: [
    { root: 41, notes: [57, 60, 64, 67] }, { root: 40, notes: [55, 59, 62, 67] },
    { root: 38, notes: [57, 60, 62, 65] }, { root: 36, notes: [55, 59, 64, 67] },
    { root: 41, notes: [57, 60, 64, 69] }, { root: 40, notes: [55, 59, 62, 67] },
    { root: 45, notes: [55, 60, 64, 67] }, { root: 43, notes: [55, 59, 62, 64] },
  ],
  // 멜로디: 8분음표 칸마다 음 (null = 쉼). 마디마다 8칸, 화음 위에 얹히는 오르골
  MELODY: [
    [76, null, 72, null, 74, null, null, 69], [71, null, null, 74, 76, null, null, null],
    [74, null, 72, null, 69, null, 72, null], [71, null, null, null, 67, null, null, null],
    [76, null, 79, null, 77, null, 76, null], [74, null, null, 71, 72, null, null, null],
    [72, null, 76, null, 74, null, 72, null], [71, null, null, null, null, null, 74, null],
  ],
  schedule() {
    const ctx = Sfx.ctx; if (!ctx) return;
    const e8 = 60 / 76 / 2; // 8분음표 길이
    while (this.next < ctx.currentTime + 0.4) {
      const bar = Math.floor(this.step / 8) % 8, k = this.step % 8, t = this.next, ch = this.CHORDS[bar];
      if (k === 0) { ch.notes.forEach((n, i) => this.keys(n, t + i * 0.025, e8 * 7.5)); this.bass(ch.root, t, e8 * 3.8); }
      if (k === 4) { this.bass(ch.root + (bar % 2 ? 7 : 0), t, e8 * 3.6); ch.notes.slice(1).forEach((n, i) => this.keys(n, t + i * 0.02, e8 * 3.5, 0.5)); }
      // 멜로디는 두 바퀴째부터 (처음 8마디는 화음만 → 자연스럽게 시작)
      const m = this.MELODY[bar][k];
      if (m && this.step >= 64 && (this.step / 64 | 0) % 3 !== 2) this.bell(m, t + (k % 2 ? 0.02 : 0));
      if (k % 2 === 1) this.shaker(t);
      this.next += e8; this.step++;
    }
  },
  hz(n) { return 440 * Math.pow(2, (n - 69) / 12); },
  env(t, a, peak, dur) { const g = Sfx.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); return g; },
  osc(type, f, t, dur, g, detune = 0) { const o = Sfx.ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune; o.connect(g); o.start(t); o.stop(t + dur + 0.05); },
  // 부드러운 전자피아노: 사인 + 살짝 어긋난 삼각파
  keys(n, t, dur, v = 1) { const g = this.env(t, 0.03, 0.05 * v, dur); g.connect(this.bus); this.osc("sine", this.hz(n), t, dur, g); this.osc("triangle", this.hz(n), t, dur, g, 6); },
  bass(n, t, dur) { const g = this.env(t, 0.04, 0.12, dur); g.connect(this.bus); this.osc("sine", this.hz(n), t, dur, g); },
  // 오르골: 사인 + 높은 배음, 짧게 울림
  bell(n, t) { const g = this.env(t, 0.005, 0.05, 1.6); g.connect(this.bus); this.osc("sine", this.hz(n), t, 1.6, g); const g2 = this.env(t, 0.003, 0.012, 0.4); g2.connect(this.bus); this.osc("sine", this.hz(n) * 3.01, t, 0.4, g2); },
  shaker(t) {
    const ctx = Sfx.ctx, n = Math.floor(ctx.sampleRate * 0.05);
    if (!this.noiseBuf) { this.noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate); const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.noiseBuf; f.type = "highpass"; f.frequency.value = 6000; g.gain.value = 0.012;
    s.connect(f).connect(g).connect(this.out); s.start(t);
  },
};
