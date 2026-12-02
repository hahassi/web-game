// js/input.js — 키보드 · 마우스 휠 · 터치 입력
"use strict";
/* =====================================================================
   input — 키보드 / 터치(드래그 조이스틱)
   ===================================================================== */
const Input = {
  keys: new Set(), touchDir: null, dashPressed: false, stickOrigin: null, zoomMul: 1,
  dir() {
    if (this.touchDir) return this.touchDir;
    let x = 0, y = 0;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) y -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) y += 1;
    const l = Math.hypot(x, y); return l ? { x: x / l, y: y / l } : null;
  },
  peek() { return this.keys.has("ShiftLeft") || this.keys.has("ShiftRight"); },
};
window.addEventListener("keydown", (e) => {
  if (e.target && e.target.tagName === "INPUT") return;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  Input.keys.add(e.code);
  if (e.code === "Space" && !e.repeat) Input.dashPressed = true;
  if (e.code === "Escape" || e.code === "KeyP") Game.togglePause();
  if (e.code === "Backquote") toggleTune(); // 개발자용 튜닝 패널 (플레이어 화면에는 안내하지 않음)
});
window.addEventListener("keyup", (e) => Input.keys.delete(e.code));
// 마우스 휠: 아래로 굴리면 줌아웃(방 전체까지), 위로 굴리면 줌인
window.addEventListener("wheel", (e) => {
  const s = Game.scene; if (!s || s.state !== "PLAYING" || e.target.closest("#tune")) return;
  e.preventDefault();
  Input.zoomMul = clamp(Input.zoomMul * Math.exp(e.deltaY * 0.0015), 0.6, s.roomFitMul());
}, { passive: false });
window.addEventListener("blur", () => Input.keys.clear());
(function setupTouch() {
  const gameEl = $("game"), stick = $("stick"), knob = stick.querySelector("i");
  let pid = null;
  gameEl.addEventListener("pointerdown", (e) => {
    if (Game.state !== "PLAYING" || pid !== null) return;
    pid = e.pointerId; Input.stickOrigin = { x: e.clientX, y: e.clientY };
    stick.style.left = e.clientX + "px"; stick.style.top = e.clientY + "px"; knob.style.transform = ""; stick.hidden = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (e.pointerId !== pid || !Input.stickOrigin) return;
    const dx = e.clientX - Input.stickOrigin.x, dy = e.clientY - Input.stickOrigin.y, l = Math.hypot(dx, dy);
    if (l > 8) Input.touchDir = { x: dx / l, y: dy / l };
    const m = Math.min(l, 40); knob.style.transform = l ? `translate(${dx / l * m}px, ${dy / l * m}px)` : "";
  });
  const end = (e) => { if (e.pointerId !== pid) return; pid = null; Input.touchDir = null; Input.stickOrigin = null; stick.hidden = true; };
  window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
  $("dash").addEventListener("pointerdown", (e) => { e.stopPropagation(); Input.dashPressed = true; });
})();
