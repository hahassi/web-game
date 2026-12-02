// js/utils/placeholder.js — 텍스처 준비: 디자이너 그림이 있으면 쓰고, 없으면 더미를 그림
"use strict";
/* =====================================================================
   utils/placeholder — 더미 텍스처 생성 (실제 PNG가 있으면 그걸 사용)
   ===================================================================== */
// 그림 둘레의 투명 여백을 잘라 냄 → 충돌 크기와 보이는 크기가 맞음
function artCrop(src) {
  const c = document.createElement("canvas"); c.width = src.width; c.height = src.height;
  const ctx = c.getContext("2d"); ctx.drawImage(src, 0, 0);
  let d; try { d = ctx.getImageData(0, 0, c.width, c.height).data; } catch (e) { return src; }
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return src;
  const o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
  o.getContext("2d").drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return o;
}
// 게임 속 크기(cm)에서 가장 크게 확대될 때 픽셀 계단이 보이지 않게 미리 부드럽게 키워 둠
// ppc = 그 스테이지에서 가장 확대했을 때 화면 1cm 당 픽셀 수. 그보다 크게 만들면 메모리만 먹고 렉이 걸림 → 최대 512px
// 디자이너 그림은 도트가 아니라 작게 줄인 일러스트라서, 계단을 살리는 도트 확대보다 부드러운 보간이 덜 깨져 보임
let ART_PPC = 40;
function upscaleArt(img, cm) {
  if (!(img instanceof HTMLCanvasElement) || !cm) return img;
  const long = Math.max(img.width, img.height), want = Math.round(Math.min(512, Math.max(64, cm * ART_PPC)));
  if (want < long * 1.15) return img; // 거의 같은 크기면 그대로 (무한 반복 방지)
  if (long >= want) return img;
  let cur = img;
  while (Math.max(cur.width, cur.height) < want) { // 2배씩 나눠 키우면 한 번에 키울 때보다 덜 뭉개짐
    const k = Math.max(1.15, Math.min(2, want / Math.max(cur.width, cur.height)));
    const o = document.createElement("canvas"); o.width = Math.max(cur.width + 1, Math.round(cur.width * k)); o.height = Math.max(cur.height + 1, Math.round(cur.height * k));
    const c = o.getContext("2d"); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(cur, 0, 0, o.width, o.height);
    cur = o;
  }
  return cur;
}
// 디자이너 눈 그림(흰자+테두리+검은동자 한 장)을 눈알과 검은동자로 나눔
// 어두운 덩어리 중 투명 바깥과 닿는 것 = 테두리, 흰자에 둘러싸인 것 = 검은동자
// 결과 텍스처: eyes_base(검은동자 자리를 흰자로 메운 눈), eyes_pupil_0·1…(검은동자 하나씩)
// 반환: 눈마다 흰자 중심·반지름과 검은동자 반지름 (원본 이미지 픽셀 단위)
function splitEyes(scene, key) {
  const src = scene.textures.get(key).getSourceImage(), w = src.width, h = src.height;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d"); ctx.drawImage(src, 0, 0);
  let img; try { img = ctx.getImageData(0, 0, w, h); } catch (e) { return null; }
  const d = img.data, N = w * h, lab = new Int32Array(N).fill(-1), outerLab = new Set();
  const dark = (i) => d[i * 4 + 3] > 100 && d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 330;
  const pupils = [];
  for (let i = 0; i < N; i++) {
    if (lab[i] !== -1 || !dark(i)) continue;
    const q = [i], comp = []; lab[i] = i; let outer = false;
    while (q.length) {
      const p = q.pop(), x = p % w, y = (p / w) | 0; comp.push(p);
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) { outer = true; continue; }
        const n = ny * w + nx;
        if (d[n * 4 + 3] <= 100) outer = true;
        else if (lab[n] === -1 && dark(n)) { lab[n] = i; q.push(n); }
      }
    }
    if (outer) { outerLab.add(i); continue; }
    if (comp.length > 12) {
      let sx = 0, sy = 0; for (const p of comp) { sx += p % w; sy += (p / w) | 0; }
      const cx = sx / comp.length, cy = sy / comp.length;
      let r = 0; for (const p of comp) r = Math.max(r, Math.hypot(p % w - cx, ((p / w) | 0) - cy));
      pupils.push({ cx, cy, r: r + 1.5 });
    }
  }
  if (!pupils.length) return null;
  // 흰자 크기: 검은동자 중심에서 사방으로 테두리에 닿을 때까지 재서 흰자 중심과 반지름을 구함
  for (const p of pupils) {
    const hits = [];
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * Math.PI * 2;
      for (let t = p.r; t < w / 2; t += 0.5) {
        const x = Math.round(p.cx + Math.cos(a) * t), y = Math.round(p.cy + Math.sin(a) * t);
        if (x < 0 || y < 0 || x >= w || y >= h) break;
        const n = y * w + x;
        if (d[n * 4 + 3] <= 100 || outerLab.has(lab[n])) { hits.push([x, y]); break; }
      }
    }
    p.ex = hits.reduce((s2, q) => s2 + q[0], 0) / hits.length; p.ey = hits.reduce((s2, q) => s2 + q[1], 0) / hits.length;
    p.wr = Math.min(...hits.map(([x, y]) => Math.hypot(x - p.ex, y - p.ey)));
  }
  const base = document.createElement("canvas"); base.width = w; base.height = h;
  const bctx = base.getContext("2d"); bctx.drawImage(src, 0, 0);
  pupils.forEach((p, i) => {
    // 검은동자(반짝이 포함)를 원 모양으로 잘라 따로 담고, 원래 자리는 흰자색으로 메움
    const size = Math.ceil(p.r * 2) + 2, pc = document.createElement("canvas"); pc.width = pc.height = size;
    const pctx = pc.getContext("2d"); pctx.beginPath(); pctx.arc(size / 2, size / 2, p.r, 0, Math.PI * 2); pctx.clip();
    pctx.drawImage(src, p.cx - size / 2, p.cy - size / 2, size, size, 0, 0, size, size);
    bctx.fillStyle = "#ffffff"; bctx.beginPath(); bctx.arc(p.cx, p.cy, p.r + 0.5, 0, Math.PI * 2); bctx.fill();
    const k = "eyes_pupil_" + i; if (scene.textures.exists(k)) scene.textures.remove(k); scene.textures.addCanvas(k, pc);
    p.size = size;
  });
  if (scene.textures.exists("eyes_base")) scene.textures.remove("eyes_base");
  scene.textures.addCanvas("eyes_base", base);
  return { w, h, eyes: pupils };
}
/* 공처럼 굴러가는 몸통
   몸통 그림의 동그란 털 부분(지름 = PLAYER_ART.circle)을 구의 앞면 무늬로 쓰고, 뒷면은 앞면을 비춰 씀
   매 프레임 회전 행렬 M(열 = 몸의 x·y·z 축이 화면에서 가리키는 방향)으로 구를 다시 그림
   body_roll: 굴러가는 구(발 없음), body_fringe: 둘레 털끝만(발은 잘라 냄) */
function makeRollBody(scene, key) {
  const img = scene.textures.get(key).getSourceImage(), W = img.width, H = img.height, N = 160;
  const cx = W / 2, cy = H * PLAYER_ART.centerY, r0 = W * PLAYER_ART.circle / 2;
  const c = document.createElement("canvas"); c.width = c.height = N;
  const ctx = c.getContext("2d"); ctx.drawImage(img, cx - r0, cy - r0, r0 * 2, r0 * 2, 0, 0, N, N);
  let src; try { src = ctx.getImageData(0, 0, N, N).data; } catch (e) { return null; }
  if (scene.textures.exists("body_roll")) scene.textures.remove("body_roll");
  const tex = scene.textures.createCanvas("body_roll", N, N), out = tex.getContext().createImageData(N, N);
  // 둘레 털끝: 몸통 원보다 조금 큰 원 안쪽만 남김 → 아래로 튀어나온 발이 잘림
  const f = document.createElement("canvas"); f.width = W; f.height = H;
  const fc = f.getContext("2d"); fc.beginPath(); fc.arc(cx, cy, r0 * 1.1, 0, Math.PI * 2); fc.clip(); fc.drawImage(img, 0, 0);
  if (scene.textures.exists("body_fringe")) scene.textures.remove("body_fringe");
  scene.textures.addCanvas("body_fringe", f);
  // 발: 몸통 원 바깥 + 아래쪽만 남김 → 굴러가도 항상 아래에 붙어 있음
  const ft = document.createElement("canvas"); ft.width = W; ft.height = H;
  const tc = ft.getContext("2d"); tc.beginPath(); tc.rect(0, cy + r0 * 0.55, W, H); tc.clip(); tc.drawImage(img, 0, 0);
  tc.globalCompositeOperation = "destination-out"; tc.beginPath(); tc.arc(cx, cy, r0 * 0.97, 0, Math.PI * 2); tc.fill();
  if (scene.textures.exists("body_feet")) scene.textures.remove("body_feet");
  scene.textures.addCanvas("body_feet", ft);
  return { N, src, tex, out, last: "" };
}
/* 원래 몸통 그림을 그대로 구에 입힘 (정사영: 정면에서 보면 원래 그림과 똑같음)
   뒷면은 앞면 그림을 앞뒤로 비춘 것 → 앞뒤가 만나는 테두리에서 같은 점을 가져와 끊기지 않음
   아웃라인(둘레 털)은 원래 그림(body_fringe)이 고정으로 그리고, 이 구는 안쪽만 덮음 */
function drawRollBody(rb, M) {
  const k = M.map(v => v.toFixed(3)).join(); if (k === rb.last) return; rb.last = k; // 안 굴렀으면 다시 안 그림
  const { N, src, out } = rb, d = out.data, [a0, a1, a2, b0, b1, b2, c0, c1, c2] = M, K = 0.9;
  for (let py = 0; py < N; py++) {
    const v = (py + 0.5) / N * 2 - 1;
    for (let px = 0; px < N; px++) {
      const u = (px + 0.5) / N * 2 - 1, d2 = u * u + v * v, o = (py * N + px) * 4;
      if (d2 > 1) { d[o + 3] = 0; continue; }
      const z = Math.sqrt(1 - d2);
      // 화면 점 p 를 몸 좌표로: q = Mᵀ p
      const qx = a0 * u + a1 * v + a2 * z, qy = b0 * u + b1 * v + b2 * z;
      const sx = Math.min(N - 1, Math.max(0, ((qx * K + 1) / 2 * N) | 0)), sy = Math.min(N - 1, Math.max(0, ((qy * K + 1) / 2 * N) | 0)), s = (sy * N + sx) * 4;
      const sh = 0.8 + 0.2 * z; // 가장자리 살짝 어둡게 → 입체감
      d[o] = src[s] * sh; d[o + 1] = src[s + 1] * sh; d[o + 2] = src[s + 2] * sh; d[o + 3] = d2 < 0.6 ? 255 : 255 * Math.max(0, 1 - (d2 - 0.6) / 0.3); // 가장자리는 투명하게 → 밑의 원래 아웃라인이 보임
    }
  }
  rb.tex.getContext().putImageData(out, 0, 0); rb.tex.refresh();
}
function canvasTex(scene, key, w, h, draw, opts = {}) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  // public/assets 에서 불러온 디자이너 이미지(art_키)가 있으면 그걸 쓰고, 더미는 그리지 않음
  if (scene.textures.exists("art_" + key)) {
    const src = scene.textures.get("art_" + key).getSourceImage();
    const img = opts.crop ? potCanvas(upscaleArt(artCrop(src), opts.cm)) : src;
    if (img instanceof HTMLCanvasElement) scene.textures.addCanvas(key, img); else scene.textures.addImage(key, img);
    return true;
  }
  const c = document.createElement("canvas");
  c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h));
  draw(c.getContext("2d"), c.width, c.height);
  scene.textures.addCanvas(key, c);
  return false;
}
// 가로·세로를 2의 거듭제곱(64, 128, 256, 512)으로 맞춤 → 밉맵이 만들어져서 멀리서 봐도 깔끔함
// 물건은 항상 setDisplaySize 로 크기를 정해 그리므로 텍스처 비율이 바뀌어도 그림은 그대로. 원래 비율은 artAspect 에 보관
// 가장자리 1px 은 투명하게 비워 둠 (밉맵용 반복 모드에서 반대쪽 끝 색이 번지지 않게)
function potCanvas(img) {
  if (!(img instanceof HTMLCanvasElement)) return img;
  const pot = (n) => Math.min(512, Math.max(16, Math.pow(2, Math.round(Math.log2(n)))));
  const o = document.createElement("canvas"); o.width = pot(img.width); o.height = pot(img.height);
  const pad = Math.max(1, Math.round(Math.max(o.width, o.height) / 128));
  const c = o.getContext("2d"); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
  c.drawImage(img, pad, pad, o.width - pad * 2, o.height - pad * 2);
  o.artAspect = img.width / img.height;
  return o;
}
function itemTexSize(it) {
  let w = it.w * S, h = it.h * S;
  const long = Math.max(w, h);
  if (long < 64) { const k = 64 / long; w *= k; h *= k; }
  return [Math.max(12, Math.round(w)), Math.max(12, Math.round(h))];
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// 물건 텍스처는 지금 스테이지 것만 만듦 (확대용 고해상도라 메모리를 많이 씀 → 스테이지를 바꾸면 이전 것은 지움)
function freeItemTextures(scene, items) {
  for (const it of items) if (scene.textures.exists("item_" + it.id)) scene.textures.remove("item_" + it.id);
}
function makeItemTextures(scene, items, stage) {
  const rnd = mulberry32(7);
  // 이 스테이지에서 가장 확대한 화면 폭(cm) 기준으로 필요한 해상도만 만듦
  if (stage) ART_PPC = clamp(window.innerWidth * (typeof RES !== "undefined" ? RES : 1) / Math.max(MIN_VIEW_CM, stage.startD * CFG.viewMul), 12, 64);
  for (const it of items) {
    const [tw, th] = itemTexSize(it);
    canvasTex(scene, "item_" + it.id, tw, th, (ctx, w, h) => {
      const o = Math.max(1.5, Math.min(4, Math.min(w, h) / 8));
      ctx.fillStyle = MAT[it.mat]; ctx.strokeStyle = "#b08a9a"; ctx.lineWidth = o; // 파스텔 + 연한 자두색 테두리
      if (it.shape === "ellipse") { ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - o, h / 2 - o, 0, 0, Math.PI * 2); }
      else if (it.shape === "blob") { ctx.beginPath(); for (let a = 0; a < 7; a++) { const ang = a / 7 * Math.PI * 2, r = 0.75 + rnd() * 0.25; const px = w / 2 + Math.cos(ang) * (w / 2 - o) * r, py = h / 2 + Math.sin(ang) * (h / 2 - o) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); }
      else if (it.shape === "line") { rr(ctx, o, o, w - 2 * o, h - 2 * o, (h - 2 * o) / 2); }
      else rr(ctx, o, o, w - 2 * o, h - 2 * o, Math.min(w, h) / 6);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.beginPath(); ctx.ellipse(w * 0.36, h * 0.32, w * 0.16, h * 0.1, -0.5, 0, Math.PI * 2); ctx.fill(); // 반짝
      if (it.emoji) { const fs = Math.min(w, h) * 0.72; ctx.font = `${fs}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(it.emoji, w / 2, h / 2 + fs * 0.05); }
      if (it.rare) { ctx.strokeStyle = "#e0894f"; ctx.lineWidth = o * 0.8; ctx.setLineDash([o * 1.5, o]); ctx.strokeRect(o / 2, o / 2, w - o, h - o); }
    }, { crop: it.art, cm: it.L });
    // 그림이 있으면 충돌 상자(w, h)를 잘라 낸 그림의 실제 비율에 맞춤 (긴 변 L 은 그대로)
    if (it.art && scene.textures.exists("art_item_" + it.id)) {
      const im = scene.textures.get("item_" + it.id).getSourceImage(), asp = im.artAspect || im.width / im.height;
      it.w = +(asp >= 1 ? it.L : it.L * asp).toFixed(2); it.h = +(asp >= 1 ? it.L / asp : it.L).toFixed(2);
    }
  }
}
// 스테이지 그림 묶음(desk / bed / carpet)으로 만드는 판·가구 텍스처. 그림을 아직 안 읽었으면 더미, 나중에 읽히면 다시 불러 진짜 그림으로 바꿈
function makeSheetTextures(scene, sheet) {
  const rnd = mulberry32(11);
  canvasTex(scene, "board_" + sheet, 1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = sheet === "bed" ? "#fbf6f2" : sheet === "carpet" ? "#e9d3dc" : "#f0c48e"; ctx.fillRect(0, 0, w, h);
  });
  if (sheet === "bed") { // 침대 위 이불 (그림, 충돌 없음)
    canvasTex(scene, "deco_duvet_cream", 400, 300, (ctx, w, h) => { ctx.fillStyle = "#f7ecdf"; rr(ctx, 4, 4, w - 8, h - 8, 40); ctx.fill(); }, { crop: true, cm: 128 });
    canvasTex(scene, "deco_duvet_blue", 520, 200, (ctx, w, h) => { ctx.fillStyle = "#a9b4e6"; rr(ctx, 4, 4, w - 8, h - 8, 30); ctx.fill(); }, { crop: true, cm: 136 });
  }
  if (sheet === "desk") { // 노트북·스탠드·화분 (그림이 있으면 디자이너 그림 사용)
    canvasTex(scene, "furn_laptop", 520, 500, (ctx, w, h) => {
      ctx.fillStyle = "#5b5e66"; rr(ctx, 0, 0, w, h * 0.5, 18); ctx.fill(); ctx.fillStyle = "#8fc4ee"; rr(ctx, 18, 18, w - 36, h * 0.5 - 30, 8); ctx.fill();
      ctx.fillStyle = "#6c6f78"; rr(ctx, 0, h * 0.5, w, h * 0.5, 18); ctx.fill(); ctx.fillStyle = "#3e4047";
      for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) ctx.fillRect(30 + c * 38, h * 0.55 + r * 24, 30, 18);
    }, { crop: true, cm: 52 });
    canvasTex(scene, "furn_lamp", 400, 355, (ctx, w, h) => {
      ctx.fillStyle = "#e6e2ea"; ctx.beginPath(); ctx.arc(w * 0.26, h * 0.9, 40, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#cfc9d6"; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(w * 0.26, h * 0.9); ctx.lineTo(w * 0.2, h * 0.3); ctx.lineTo(w * 0.62, h * 0.15); ctx.stroke();
      ctx.fillStyle = "#f6e7a8"; ctx.beginPath(); ctx.ellipse(w * 0.75, h * 0.3, 80, 60, 0.4, 0, Math.PI * 2); ctx.fill();
    }, { crop: true, cm: 40 });
    canvasTex(scene, "deco_plant", 200, 260, (ctx, w, h) => {
      ctx.fillStyle = "#d9b48a"; rr(ctx, w * 0.25, h * 0.55, w * 0.5, h * 0.4, 14); ctx.fill();
      ctx.fillStyle = "#6fae5a"; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(w * (0.2 + rnd() * 0.6), h * (0.1 + rnd() * 0.5), 22, 14, rnd() * 3, 0, Math.PI * 2); ctx.fill(); }
    }, { crop: true, cm: 26 });
  }
}
function makeTextures(scene) {
  const rnd = mulberry32(7);
  for (const sheet of Object.keys(STAGE_SHEET).map(n => STAGE_SHEET[n])) makeSheetTextures(scene, sheet);
  // 먼지뭉치 몸통: 보풀보풀한 회색 원
  canvasTex(scene, "dustball_body", 256, 256, (ctx) => {
    const g = ctx.createRadialGradient(110, 100, 10, 128, 128, 112);
    g.addColorStop(0, "#c7c1b9"); g.addColorStop(0.7, "#9c958d"); g.addColorStop(1, "#7d766f");
    for (let i = 0; i < 900; i++) {
      const a = rnd() * Math.PI * 2, r0 = 70 + rnd() * 40, len = 8 + rnd() * 22, bend = (rnd() - 0.5) * 0.6;
      ctx.strokeStyle = `rgba(${150 + rnd() * 50 | 0},${145 + rnd() * 45 | 0},${138 + rnd() * 40 | 0},${0.35 + rnd() * 0.5})`;
      ctx.lineWidth = 1 + rnd() * 1.6; ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
      ctx.quadraticCurveTo(128 + Math.cos(a + bend * 0.1) * (r0 + len * 0.6), 128 + Math.sin(a + bend * 0.1) * (r0 + len * 0.6), 128 + Math.cos(a + bend * 0.15) * (r0 + len), 128 + Math.sin(a + bend * 0.15) * (r0 + len));
      ctx.stroke();
    }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(128, 128, 100, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 260; i++) { const a = rnd() * Math.PI * 2, r = rnd() * 96; ctx.fillStyle = `rgba(255,255,255,${rnd() * 0.12})`; ctx.fillRect(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2, 2); }
  });
  canvasTex(scene, "eye_white", 64, 64, (ctx) => { ctx.fillStyle = "#fffdf8"; ctx.strokeStyle = "#2f2621"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(32, 32, 27, 29, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
  canvasTex(scene, "eye_pupil", 32, 32, (ctx) => { ctx.fillStyle = "#1e1814"; ctx.beginPath(); ctx.arc(16, 16, 15, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(11, 10, 4.5, 0, Math.PI * 2); ctx.fill(); });
  canvasTex(scene, "shadow", 128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, "rgba(20,12,8,.45)"); g.addColorStop(1, "rgba(20,12,8,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  canvasTex(scene, "dot", 16, 16, (ctx) => { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(8, 8, 7, 0, Math.PI * 2); ctx.fill(); });
  // 엔딩 먼지 구름 한 덩이
  canvasTex(scene, "puff", 128, 128, (ctx) => {
    for (let i = 0; i < 7; i++) {
      const x = 40 + rnd() * 48, y = 40 + rnd() * 48, r = 22 + rnd() * 20, g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, "rgba(214,202,186,.75)"); g.addColorStop(1, "rgba(214,202,186,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    }
  });
  // 책상 상판: 레퍼런스처럼 밝은 꿀빛 원목, 가로로 긴 판재 (40px = 1cm, 2048×1024 = 51.2×25.6cm 반복)
  canvasTex(scene, "floor_desk", 2048, 1024, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#f0c48e"); g.addColorStop(1, "#ebbb83");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 256) { // 판재 한 줄 = 6.4cm
      ctx.fillStyle = `rgba(${200 + rnd() * 30 | 0},${130 + rnd() * 30 | 0},${70 + rnd() * 20 | 0},${0.06 + rnd() * 0.06})`; ctx.fillRect(0, y, w, 256);
      for (let k = 0; k < 26; k++) { // 나뭇결
        const gy = y + 20 + rnd() * 216, gx = rnd() * w, gl = 200 + rnd() * 700;
        ctx.strokeStyle = `rgba(176,110,58,${0.08 + rnd() * 0.1})`; ctx.lineWidth = 2 + rnd() * 3; ctx.beginPath(); ctx.moveTo(gx, gy);
        ctx.bezierCurveTo(gx + gl * 0.3, gy + (rnd() - 0.5) * 14, gx + gl * 0.6, gy + (rnd() - 0.5) * 14, gx + gl, gy + (rnd() - 0.5) * 8); ctx.stroke();
      }
      ctx.fillStyle = "rgba(170,105,55,.35)"; ctx.fillRect(0, y, w, 4); ctx.fillStyle = "rgba(255,240,215,.35)"; ctx.fillRect(0, y + 4, w, 3);
      const sx = (y * 7.3 + 600) % w; ctx.fillStyle = "rgba(170,105,55,.3)"; ctx.fillRect(sx, y, 4, 256);
    }
  });
  // 곰돌이 마우스패드 (20px = 1cm)
  canvasTex(scene, "deco_mousepad", 600, 540, (ctx, w, h) => {
    const bear = (fill, k) => { ctx.fillStyle = fill;
      for (const ex of [0.2, 0.8]) { ctx.beginPath(); ctx.arc(w * ex, h * 0.2, w * 0.15 * k, 0, Math.PI * 2); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(w / 2, h * 0.56, w * 0.48 * k, h * 0.42 * k, 0, 0, Math.PI * 2); ctx.fill(); };
    bear("#8f6243", 1); bear("#b88560", 0.94);
    ctx.fillStyle = "#e6c39f"; for (const ex of [0.2, 0.8]) { ctx.beginPath(); ctx.arc(w * ex, h * 0.2, w * 0.08, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#d9a882"; ctx.beginPath(); ctx.ellipse(w / 2, h * 0.78, w * 0.16, h * 0.11, 0, 0, Math.PI * 2); ctx.fill();
  }, { crop: true });
  // 책꽂이: 꿀빛 원목 칸 + 파스텔 책등 + 곰 메모 (20px = 1cm, 160×20cm)
  canvasTex(scene, "furn_shelf", 3200, 400, (ctx, w, h) => {
    ctx.fillStyle = "#d9a36b"; ctx.fillRect(0, 0, w, h);                       // 뒤판
    ctx.fillStyle = "#c98f55"; ctx.fillRect(0, 0, w, 40);
    const cols = ["#c9b6f0", "#a7c7f2", "#f6b8c8", "#ffe08a", "#a9dcc6", "#f8c9a0", "#b9a6e8", "#8fa8d8", "#f2a7bd", "#fff1c7"];
    for (let s2 = 0; s2 < 4; s2++) {
      let x = s2 * 800 + 40; const end = s2 * 800 + 560 + rnd() * 120;
      while (x < end) { // 책등
        const bw = 44 + rnd() * 46, bh = 220 + rnd() * 110, tilt = rnd() < 0.12 ? 0.12 : 0;
        ctx.save(); ctx.translate(x, h - 30); ctx.rotate(tilt);
        ctx.fillStyle = cols[Math.floor(rnd() * cols.length)]; rr(ctx, 0, -bh, bw - 6, bh, 8); ctx.fill();
        ctx.strokeStyle = "rgba(90,70,81,.25)"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(8, -bh + 26, bw - 22, 10); ctx.fillRect(8, -50, bw - 22, 8);
        ctx.restore(); x += bw;
      }
      // 곰 메모 한 장
      const mx = s2 * 800 + 620 + rnd() * 60, my = 70 + rnd() * 60;
      ctx.save(); ctx.translate(mx, my); ctx.rotate((rnd() - 0.5) * 0.3);
      ctx.fillStyle = ["#fff1b8", "#fde0ea", "#e6f5ee", "#efe6fd"][s2]; rr(ctx, 0, 0, 110, 110, 10); ctx.fill();
      ctx.fillStyle = "#c98f55"; ctx.beginPath(); ctx.arc(55, 52, 24, 0, Math.PI * 2); ctx.fill();
      for (const ex of [34, 76]) { ctx.beginPath(); ctx.arc(ex, 32, 10, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#5a4651"; for (const ex of [46, 64]) { ctx.beginPath(); ctx.arc(ex, 50, 3.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#f29bb4"; ctx.beginPath(); ctx.arc(55, 10, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (s2) { ctx.fillStyle = "#b9824a"; ctx.fillRect(s2 * 800 - 15, 0, 30, h); }
    }
    ctx.fillStyle = "#e8b47c"; ctx.fillRect(0, h - 30, w, 30);              // 앞 테두리
    ctx.fillStyle = "rgba(255,240,215,.5)"; ctx.fillRect(0, h - 30, w, 5);
  });
}
