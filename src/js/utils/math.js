// js/utils/math.js — 시드 랜덤, 부피·충돌 계산
"use strict";
/* =====================================================================
   utils — 시드 랜덤, 수학
   ===================================================================== */
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ballVol = (D) => Math.PI / 6 * D * D * D;
const volToD = (V) => Math.cbrt(6 * V / Math.PI);
const itemVol = (it) => Math.max(it.w, it.h) * it.w * it.h * 0.5;   // 긴 변 × 면적 × 0.5 (먼지가 같이 뭉쳐 들어오는 몫 포함)
const itemL = (it) => Math.max(it.w, it.h);
// 점(px,py)에서 회전된 물건 사각형까지 거리와 바깥 방향 법선. 안쪽이면 d=0, 가장 가까운 변 방향
function itemRectDist(it, px, py) {
  const c = Math.cos(-it.rot), s = Math.sin(-it.rot), dx = px - it.x, dy = py - it.y;
  const lx = dx * c - dy * s, ly = dx * s + dy * c, hw = it.def.w / 2, hh = it.def.h / 2;
  const qx = clamp(lx, -hw, hw), qy = clamp(ly, -hh, hh);
  let ex = lx - qx, ey = ly - qy, d = Math.hypot(ex, ey), nx, ny, pen = 0;
  if (d > 1e-6) { nx = ex / d; ny = ey / d; }
  else { const ox = hw - Math.abs(lx), oy = hh - Math.abs(ly); if (ox < oy) { nx = Math.sign(lx) || 1; ny = 0; pen = ox; } else { nx = 0; ny = Math.sign(ly) || 1; pen = oy; } d = -pen; }
  const cr = Math.cos(it.rot), sr = Math.sin(it.rot);
  return { d, nx: nx * cr - ny * sr, ny: nx * sr + ny * cr };
}
function stageIndex(D) { let i = 0; for (let k = 0; k < SIZE_STAGES.length; k++) if (D >= SIZE_STAGES[k].min) i = k; return i; }
