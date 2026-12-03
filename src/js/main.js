// js/main.js — Phaser 부트, 메뉴·튜닝 패널 연결
"use strict";
/* =====================================================================
   부트 + UI 연결
   ===================================================================== */
// 화면 배율(125%·150% 등)에 맞춰 더 촘촘하게 그림 → 흐릿함 줄임. 렉 때문에 최대 1.5배까지만
const RES = Math.min(window.devicePixelRatio || 1, 1.5);
const game = new Phaser.Game({
  type: Phaser.AUTO, parent: "game", backgroundColor: "#d9b8a8",
  scale: { mode: Phaser.Scale.NONE, width: Math.round(window.innerWidth * RES), height: Math.round(window.innerHeight * RES), zoom: 1 / RES },
  // 밉맵: 멀리서(줌 아웃) 볼 때 물건 테두리가 지글거리지 않게 미리 줄인 그림을 씀
  render: { antialias: true, roundPixels: false, mipmapFilter: "LINEAR_MIPMAP_LINEAR" },
  scene: [GameScene],
});
window.addEventListener("resize", () => game.scale.resize(Math.round(window.innerWidth * RES), Math.round(window.innerHeight * RES)));
Game.togglePause = () => { const s = Game.scene; if (!s) return; if (s.state === "PLAYING") s.setPaused(true); else if (s.state === "PAUSED") s.setPaused(false); };

// 시작 화면 캐릭터: 게임과 같은 더미 텍스처로 그림 (에셋 교체 시 같이 바뀜)
// 스테이지는 순서대로 열림: 1은 처음부터, 2는 1을 깨면, 3은 2를 깨면 (튜닝 패널에서 전부 열기 가능)
function stageOpen(no) { if (no === 1) return true; const r = Save.load()["stage" + (no - 1)]; return !!(r && r.stars && r.stars[0]); }
// 시작하기 = 열린 스테이지 중 가장 뒤 스테이지부터 (고르는 화면 없음, 깨면 결과 화면에서 다음 스테이지로)
function progressStage() { let n = 1; for (const s of STAGES) if (stageOpen(s.no)) n = s.no; return n; }
function refreshMenu() {
  drawBunny($("heroBall"), true);
  const st = STAGES.find(s => s.no === progressStage());
  $("startSub").textContent = `스테이지 ${st.no} · ${st.name}`;
  // 깬 스테이지마다 "다시하기" 버튼 (1·2를 깼으면 1·2, 3까지 깼으면 1·2·3)
  const row = $("replayRow"), save = Save.load();
  row.innerHTML = "";
  for (const s of STAGES) {
    const r = save["stage" + s.no];
    if (!(r && r.stars && r.stars[0])) continue;
    const b = document.createElement("button");
    b.className = "btn replay";
    b.innerHTML = `스테이지 ${s.no}<small>${s.name}</small>`;
    b.onclick = () => Game.scene && Game.scene.startGame(s.no);
    row.appendChild(b);
  }
  row.hidden = !row.children.length;
}
function hideEscape() { const e = $("escape"); e.classList.remove("on", "top"); e.hidden = true; $("result").classList.remove("after-escape"); }
function drawBunny(c, withItems) {
  const s = Game.scene; if (!s || !s.textures.exists("dustball_body")) return;
  const ctx = c.getContext("2d"), W = c.width, img = (k) => s.textures.get(k).getSourceImage();
  ctx.clearRect(0, 0, W, W);
  const art = s.hasPlayerArt;
  if (art) ctx.drawImage(img("player_body"), W * 0.04, W * 0.04, W * 0.92, W * 0.92);
  else ctx.drawImage(img("dustball_body"), W * 0.08, W * 0.08, W * 0.84, W * 0.84);
  const stuck = (withItems ? [["item_coin", 0.22, 0.3, 0.14, 0.14, -0.4], ["item_pink_flower_sticker", 0.68, 0.62, 0.13, 0.13, 0.6], ["item_crumb", 0.3, 0.68, 0.09, 0.07, 0.2], ["item_bear_face_badge", 0.62, 0.22, 0.13, 0.13, 0.3]] : []).filter(([k]) => s.textures.exists(k)); // 지금 스테이지 텍스처만 있음
  for (const [k, x, y, w, h, r] of stuck) { ctx.save(); ctx.translate(x * W, y * W); ctx.rotate(r); ctx.drawImage(img(k), -w * W / 2, -h * W / 2, w * W, h * W); ctx.restore(); }
  if (art) { ctx.drawImage(img("player_eyes"), W * 0.04, W * 0.04, W * 0.92, W * 0.92); return; } // 몸통과 같은 자리에 겹침
  for (const ex of [0.4, 0.6]) {
    ctx.drawImage(img("eye_white"), (ex - 0.07) * W, 0.4 * W, 0.14 * W, 0.15 * W);
    ctx.drawImage(img("eye_pupil"), (ex - 0.035) * W, 0.46 * W, 0.07 * W, 0.07 * W);
  }
}
$("btnStart").onclick = () => Game.scene && Game.scene.startGame(progressStage());
$("btnNext").onclick = () => Game.scene.startGame(Game.scene.stage.no + 1);
$("btnAgain").onclick = () => Game.scene.startGame();
$("btnRestart").onclick = () => Game.scene.startGame();
$("btnResume").onclick = () => Game.scene.setPaused(false);
$("btnMenu").onclick = () => Game.scene.toMenu();
$("btnResMenu").onclick = () => Game.scene.toMenu();
$("btnPause").onclick = () => Game.togglePause();
$("chkMute").onchange = (e) => { Sfx.muted = e.target.checked; Bgm.setMuted(); };

/* 튜닝 패널 */
function buildTune() {
  $("tuneRows").innerHTML = TUNE_META.map(([k, label, min, max, step, hint]) =>
    `<div class="tr"><label for="t_${k}">${label}</label><output id="o_${k}">${CFG[k]}</output><input type="range" id="t_${k}" min="${min}" max="${max}" step="${step}" value="${CFG[k]}">${hint ? `<small>${hint}</small>` : ""}</div>`).join("");
  for (const [k] of TUNE_META) {
    $("t_" + k).oninput = (e) => { CFG[k] = parseFloat(e.target.value); $("o_" + k).textContent = CFG[k]; if (k === "absorbRatio" && Game.scene && Game.scene.ball) Game.scene.refreshTints(); };
  }
}
buildTune();
let pausedByTune = false;
function toggleTune(force) {
  const el = $("tune"), open = force !== undefined ? force : el.hidden;
  el.hidden = !open;
  const s = Game.scene;
  if (open && s && s.state === "PLAYING") { s.state = "PAUSED"; Game.state = "PAUSED"; pausedByTune = true; }
  if (!open && s && pausedByTune && s.state === "PAUSED") { s.state = "PLAYING"; Game.state = "PLAYING"; pausedByTune = false; }
}
$("btnTuneClose").onclick = () => toggleTune(false);
$("btnTuneReset").onclick = () => { CFG = Object.assign({}, DEFAULTS); buildTune(); if (Game.scene && Game.scene.ball) Game.scene.refreshTints(); };
document.querySelectorAll("#rollSeg button").forEach(btn => btn.onclick = () => {
  rollMode = btn.dataset.v; document.querySelectorAll("#rollSeg button").forEach(b => b.classList.toggle("on", b === btn));
});
$("chkContinue").onchange = (e) => { continueAfterGoal = e.target.checked; };
$("chkDebug").onchange = (e) => { debugDraw = e.target.checked; };
document.querySelectorAll("#stageSeg button").forEach(btn => btn.onclick = () => { toggleTune(false); Game.scene && Game.scene.startGame(+btn.dataset.v); });
