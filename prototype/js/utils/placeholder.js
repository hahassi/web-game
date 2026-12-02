// js/utils/placeholder.js — 더미 텍스처 생성 (에셋이 없을 때 대신 그림)
"use strict";
/* =====================================================================
   utils/placeholder.ts — 더미 텍스처 생성 (실제 PNG가 오면 교체)
   ===================================================================== */
function canvasTex(scene, key, w, h, draw) {
  // public/assets 에서 불러온 디자이너 이미지(art_키)가 있으면 그걸 쓰고, 더미는 그리지 않음
  if (scene.textures.exists("art_" + key)) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    scene.textures.addImage(key, scene.textures.get("art_" + key).getSourceImage());
    return;
  }
  const c = document.createElement("canvas");
  c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h));
  draw(c.getContext("2d"), c.width, c.height);
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, c);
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
function makeTextures(scene) {
  const rnd = mulberry32(7);
  for (const it of ITEMS) {
    const [tw, th] = itemTexSize(it);
    canvasTex(scene, "item_" + it.id, tw, th, (ctx, w, h) => {
      const o = Math.max(1.5, Math.min(5, Math.min(w, h) / 6));
      ctx.fillStyle = MAT[it.mat]; ctx.strokeStyle = "#2f2621"; ctx.lineWidth = o;
      if (it.shape === "ellipse") { ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2 - o, h / 2 - o, 0, 0, Math.PI * 2); }
      else if (it.shape === "blob") { ctx.beginPath(); for (let a = 0; a < 7; a++) { const ang = a / 7 * Math.PI * 2, r = 0.75 + rnd() * 0.25; const px = w / 2 + Math.cos(ang) * (w / 2 - o) * r, py = h / 2 + Math.sin(ang) * (h / 2 - o) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); }
      else if (it.shape === "line") { rr(ctx, o, o, w - 2 * o, h - 2 * o, (h - 2 * o) / 2); }
      else rr(ctx, o, o, w - 2 * o, h - 2 * o, Math.min(w, h) / 6);
      ctx.fill(); ctx.stroke();
      if (it.emoji) { const fs = Math.min(w, h) * 0.72; ctx.font = `${fs}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(it.emoji, w / 2, h / 2 + fs * 0.05); }
      if (it.rare) { ctx.strokeStyle = "#e0894f"; ctx.lineWidth = o * 0.8; ctx.setLineDash([o * 1.5, o]); ctx.strokeRect(o / 2, o / 2, w - o, h - o); }
    });
  }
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
  // 바닥 타일 (256px = 25.6cm 반복)
  canvasTex(scene, "floor_wood", 256, 256, (ctx) => {
    ctx.fillStyle = "#c9a67a"; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = `rgba(120,80,40,${0.05 + rnd() * 0.08})`; ctx.fillRect(0, y, 256, 32);
      ctx.fillStyle = "rgba(90,60,35,.45)"; ctx.fillRect(0, y, 256, 2);
      const sx = (y * 37) % 256; ctx.fillRect(sx, y, 2, 32);
      for (let k = 0; k < 6; k++) { ctx.fillStyle = "rgba(110,70,35,.12)"; ctx.fillRect(rnd() * 256, y + 6 + rnd() * 20, 30 + rnd() * 60, 1.5); }
    }
  });
  canvasTex(scene, "floor_carpet", 256, 256, (ctx) => {
    ctx.fillStyle = "#a88c8f"; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { ctx.fillStyle = rnd() < .5 ? "rgba(255,255,255,.06)" : "rgba(60,30,40,.08)"; ctx.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  });
  canvasTex(scene, "floor_tile", 256, 256, (ctx) => {
    ctx.fillStyle = "#dcd8cf"; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = "rgba(120,110,100,.5)";
    for (let p = 0; p < 256; p += 64) { ctx.fillRect(p, 0, 3, 256); ctx.fillRect(0, p, 256, 3); }
  });
  // 가구 더미 (탑뷰)
  const furn = (key, w, h, fn) => canvasTex(scene, key, w * 5, h * 5, fn);
  furn("furn_bed", 200, 100, (ctx, w, h) => {
    ctx.fillStyle = "#7b5b43"; rr(ctx, 0, 0, w, h, 18); ctx.fill();
    ctx.fillStyle = "#e8e1d6"; rr(ctx, 14, 14, w - 28, h - 28, 14); ctx.fill();
    ctx.fillStyle = "#8fa9c4"; rr(ctx, w * 0.32, 10, w * 0.68 - 10, h - 20, 18); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.25)"; for (let x = w * 0.36; x < w - 20; x += 46) ctx.fillRect(x, 16, 4, h - 32);
    ctx.fillStyle = "#f7f2ea"; rr(ctx, 30, h * 0.16, w * 0.2, h * 0.68, 26); ctx.fill();
    ctx.font = "bold 46px sans-serif"; ctx.fillStyle = "rgba(40,30,25,.35)"; ctx.fillText("bed", w * 0.55, h * 0.56);
  });
  furn("furn_desk", 120, 60, (ctx, w, h) => {
    ctx.fillStyle = "#b98d5e"; rr(ctx, 0, 0, w, h, 10); ctx.fill(); ctx.strokeStyle = "#5e4128"; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = "#3d3f45"; rr(ctx, w * 0.3, h * 0.12, w * 0.4, h * 0.42, 6); ctx.fill();
    ctx.fillStyle = "#e9e4da"; rr(ctx, w * 0.1, h * 0.6, w * 0.22, h * 0.26, 4); ctx.fill();
    ctx.font = "bold 40px sans-serif"; ctx.fillStyle = "rgba(40,30,25,.35)"; ctx.fillText("desk", w * 0.74, h * 0.82);
  });
  furn("furn_chair", 42, 42, (ctx, w, h) => { ctx.fillStyle = "#4b5560"; ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#252a30"; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = "#5e6a77"; rr(ctx, w * 0.2, 6, w * 0.6, h * 0.22, 8); ctx.fill(); });
  furn("furn_wardrobe", 60, 100, (ctx, w, h) => { ctx.fillStyle = "#8c6a4f"; rr(ctx, 0, 0, w, h, 8); ctx.fill(); ctx.strokeStyle = "#4f3a2a"; ctx.lineWidth = 8; ctx.stroke(); ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.fillRect(w / 2 - 2, 10, 4, h - 20); ctx.font = "bold 34px sans-serif"; ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.save(); ctx.translate(w / 2 + 12, h / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.fillText("wardrobe", 0, 0); ctx.restore(); });
  furn("furn_fridge", 50, 50, (ctx, w, h) => { ctx.fillStyle = "#e9edf0"; rr(ctx, 0, 0, w, h, 14); ctx.fill(); ctx.strokeStyle = "#8b959e"; ctx.lineWidth = 8; ctx.stroke(); ctx.fillStyle = "#8b959e"; ctx.fillRect(w * 0.2, h * 0.75, w * 0.6, 8); ctx.font = "bold 30px sans-serif"; ctx.fillStyle = "rgba(60,70,80,.45)"; ctx.textAlign = "center"; ctx.fillText("fridge", w / 2, h * 0.5); });
}
