// js/scenes/GameScene.js — 유일한 씬: 상태 전환, 이동·흡수·성장·엔딩
"use strict";
/* =====================================================================
   GameScene — 유일한 씬. 상태: MENU → PLAYING ⇄ PAUSED → RESULT
   ===================================================================== */
const Game = { state: "MENU", scene: null, togglePause() {} };

// 구 표면의 점 v 를 이동 방향 (ux, uy) 으로 angle 만큼 굴림 (회전축 = (-uy, ux, 0))
function rotOnSphere([x, y, z], ux, uy, angle) {
  const ax = -uy, ay = ux, c = Math.cos(angle), s = Math.sin(angle), dot = ax * x + ay * y;
  const cx = ay * z, cy = -ax * z, cz = ax * y - ay * x;
  return [x * c + cx * s + ax * dot * (1 - c), y * c + cy * s + ay * dot * (1 - c), z * c + cz * s];
}
class GameScene extends Phaser.Scene {
  constructor() { super("Game"); }

  // 디자이너 에셋: public/assets 에 파일이 있으면 쓰고, 없으면(로드 실패) 더미 텍스처로 대신함
  // ?v= 를 붙여 브라우저 캐시를 피함 → 디자이너가 덮어쓴 파일이 새로고침만으로 반영됨
  preload() {
    if (location.protocol === "file:" && !window.EMBEDDED_ASSETS) console.warn("embedded_assets.js 가 없어요. python tools/embed_assets.py 를 실행하거나 로컬 서버로 여세요.");
    this.load.on("loaderror", (f) => console.info("에셋 없음 → 더미 사용:", f.key));
    this.load.image("player_body", assetUrl("player/dustball_body.png"));
    this.load.image("player_eyes", assetUrl("player/dustball_eyes.png"));
    // 물건·가구 그림은 스테이지마다 아틀라스 한 장 + 판 그림 한 장. 처음엔 지금 할 스테이지 것만 읽음 → 첫 로딩이 빠름
    this.sheetsReady = new Set();
    this.firstSheet = STAGE_SHEET[typeof progressStage === "function" ? progressStage() : 1] || "desk";
    this.queueSheet(this.firstSheet);
    for (const [key, file] of Object.entries(ASSET_FILES)) if (!atlasRef(file) && !key.startsWith("board_")) this.load.image("art_" + key, assetUrl(file));
  }
  queueSheet(sheet) {
    this.load.image("atlas_" + sheet, assetUrl(ATLAS_FILES[sheet]));
    this.load.image("art_board_" + sheet, assetUrl(ASSET_FILES["board_" + sheet]));
  }
  // 나머지 스테이지 그림은 게임 중에 뒤에서 읽어 둠. 다 읽기 전에 그 스테이지를 시작하면 읽힐 때까지 기다렸다가 시작
  loadOtherSheets() {
    const rest = Object.keys(ATLAS_FILES).filter(s => !this.sheetsReady.has(s));
    if (!rest.length) return;
    rest.forEach(s => this.queueSheet(s));
    this.load.once("complete", () => {
      for (const s of rest) { this.sliceAtlas(s); makeSheetTextures(this, s); this.sheetsReady.add(s); }
      if (this.waitStart) { const f = this.waitStart; this.waitStart = null; f(); }
    });
    this.load.start();
  }
  // 아틀라스에서 칸을 잘라 "art_키" 텍스처로 등록 → 나머지 코드(크기·충돌 상자 맞추기)는 그대로 씀
  sliceAtlas(sheet) {
    const miss = [];
    const cut = (key, path) => {
      const ref = atlasRef(path), fr = ref && typeof ATLAS_FRAMES !== "undefined" && ATLAS_FRAMES[ref.sheet] && ATLAS_FRAMES[ref.sheet][ref.frame];
      if (!fr || !this.textures.exists("atlas_" + ref.sheet)) { miss.push(ref ? ref.sheet + ":" + ref.frame : path); return; }
      const [x, y, w, h, vs, tri] = fr, c = document.createElement("canvas"); c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      // 아틀라스는 그림 모양(폴리곤)대로 빽빽하게 채워져 있어서 네모로만 자르면 옆 그림 조각이 딸려 옴 → 그림 모양 삼각형들로만 잘라 냄
      // 삼각형 사이에 머리카락 같은 틈이 생기지 않게 각 삼각형을 무게중심에서 0.6px 바깥으로 살짝 키움
      if (vs && tri && tri.length) {
        ctx.beginPath();
        for (let i = 0; i < tri.length; i += 3) {
          const p = [tri[i], tri[i + 1], tri[i + 2]].map(k => [vs[k * 2], vs[k * 2 + 1]]);
          const cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3;
          p.forEach(([px, py], j) => { const l = Math.hypot(px - cx, py - cy) || 1, ex = px + (px - cx) / l * 0.6, ey = py + (py - cy) / l * 0.6; j ? ctx.lineTo(ex, ey) : ctx.moveTo(ex, ey); });
          ctx.closePath();
        }
        ctx.clip();
      }
      ctx.drawImage(this.textures.get("atlas_" + ref.sheet).getSourceImage(), x, y, w, h, 0, 0, w, h);
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, c);
    };
    const mine = (p) => { const r = atlasRef(p); return !!r && r.sheet === sheet; };
    for (const it of ITEMS) if (mine(it.src)) cut("art_item_" + it.id, it.src);
    for (const [key, file] of Object.entries(ASSET_FILES)) if (mine(file)) cut("art_" + key, file);
    if (miss.length) console.info("아틀라스에 없는 그림 → 더미 사용:", miss.join(", "));
    if (this.textures.exists("atlas_" + sheet)) this.textures.remove("atlas_" + sheet); // 다 잘랐으면 큰 원본은 메모리에서 뺌
  }

  create() {
    Game.scene = this;
    this.sliceAtlas(this.firstSheet); this.sheetsReady.add(this.firstSheet);
    this.hasPlayerArt = this.textures.exists("player_body") && this.textures.exists("player_eyes");
    makeTextures(this);
    this.eyeSplit = this.hasPlayerArt ? splitEyes(this, "player_eyes") : null; // 검은동자만 따로 움직이도록 분리
    this.rollBody = this.hasPlayerArt ? makeRollBody(this, "player_body") : null; // 공처럼 굴러가는 몸통
    this.setStage(+Object.keys(STAGE_SHEET).find(n => STAGE_SHEET[n] === this.firstSheet) || 1); // 시작 화면 뒤 배경 = 처음 할 스테이지
    refreshMenu();
    this.cameras.main.setBackgroundColor("#d9b8a8");
    this.gfxDebug = this.add.graphics().setDepth(100);
    this.resetStage();
    this.state = "MENU"; Game.state = "MENU";
    
    this.cameras.main.centerOn(this.stage.w * S / 2, this.stage.h * S / 2);
    this.scale.on("resize", () => {});
    this.loadOtherSheets();
  }

  // 스테이지 고르기 (1 = 책상, 2 = 침대). 크기 단계 이름도 스테이지 것으로 바꿈
  // 물건 텍스처는 지금 스테이지 것만 만들고, 이전 스테이지 것은 지움 (렉·메모리 줄이기)
  setStage(no) {
    const next = STAGES.find(s => s.no === no) || STAGE1;
    if (next === this.stage) return;
    if (this.stage) freeItemTextures(this, this.stage.items);
    this.stage = next;
    SIZE_STAGES = next.sizes;
    makeItemTextures(this, next.items, next);
  }

  /* ---------- 판 (바닥 그림, 가구) : 판마다 새로 만듦 (엔딩에서 무너지므로) ---------- */
  buildDesk() {
    if (this.deskObjs) this.deskObjs.forEach(o => o.destroy());
    const R = this.stage, objs = this.deskObjs = [], add = (o) => { objs.push(o); return o; };
    // 방(판 아래 바닥 + 뒤 벽): 무너지지 않음. 스테이지가 바뀌면 다시 그림
    if (this.roomBg && this.roomBgFor !== R) { this.roomBg.destroy(); this.roomBg = null; }
    if (!this.roomBg) {
      const g = this.roomBg = this.add.graphics().setDepth(0); this.roomBgFor = R;
      g.fillStyle(R.room.floor, 1).fillRect(-300 * S, -200 * S, (R.w + 600) * S, (R.h + 600) * S); // 판 아래 바닥
      if (R.room.wall) {
        g.fillStyle(0xfbeee6, 1).fillRect(-300 * S, -200 * S, (R.w + 600) * S, 198 * S);       // 벽지
        g.fillStyle(0xf6dbe4, 1); for (let x = -300; x < R.w + 300; x += 12) g.fillRect(x * S, -200 * S, 5 * S, 198 * S); // 줄무늬
        g.fillStyle(0xe9c9d3, 1).fillRect(-300 * S, -10 * S, (R.w + 600) * S, 8 * S);
      } else { // 나무 마루
        g.fillStyle(0xdcbca8, 1); for (let y = -200; y < R.h + 300; y += 16) g.fillRect(-300 * S, y * S, (R.w + 600) * S, 0.6 * S);
      }
    }
    // 바닥 그림은 왼쪽·오른쪽 두 장 (엔딩에서 가운데가 꺾이며 무너짐)
    if (this.textures.exists("art_" + R.board.tex)) {
      // 디자이너 판 그림: 그림 속 src 영역이 놀이판 (0,0)~(w,h)에 오도록 전체 그림을 늘려 놓음 (틀·그림자는 판 밖으로)
      const [sx, sy, sw, sh] = R.board.src, kx = R.w / sw, ky = R.h / sh, img = this.textures.get(R.board.tex).getSourceImage();
      const mid = sx + sw / 2, W = img.width, H = img.height;
      this.deskL = add(this.add.image(-sx * kx * S, -sy * ky * S, R.board.tex).setOrigin(0).setScale(kx * S, ky * S).setCrop(0, 0, mid, H).setDepth(0));
      this.deskR = add(this.add.image((W - sx) * kx * S, -sy * ky * S, R.board.tex).setOrigin(1, 0).setScale(kx * S, ky * S).setCrop(mid, 0, W - mid, H).setDepth(0));
    } else { // 그림이 없으면 코드로 그린 원목
      const edge = add(this.add.graphics().setDepth(0));
      edge.fillStyle(0x8a4f5e, 0.25).fillRect(4 * S, 8 * S, R.w * S, (R.h + 6) * S);
      edge.fillStyle(0xd09257, 1).fillRect(-1.5 * S, -1 * S, (R.w + 3) * S, (R.h + 2) * S);
      edge.fillStyle(0xb27840, 1).fillRect(-1.5 * S, (R.h + 1) * S, (R.w + 3) * S, 5 * S);
      this.deskL = add(this.add.tileSprite(0, 0, R.w / 2 * S, R.h * S, "floor_desk").setOrigin(0).setDepth(0).setTileScale(0.25));
      this.deskR = add(this.add.tileSprite(R.w * S, 0, R.w / 2 * S, R.h * S, "floor_desk").setOrigin(1, 0).setDepth(0).setTileScale(0.25).setTilePosition(R.w / 2 * S / 0.25, 0));
    }
    for (const d of R.decor) add(this.add.image(d.x * S, d.y * S, d.tex).setDisplaySize(d.w * S, d.h * S).setDepth(d.depth));
    this.furniture = [];
    for (const f of R.furniture) {
      const o = Object.assign({}, f); o.fade = [];
      if (f.kind === "cover") {
        add(this.add.rectangle(f.x * S, f.y * S, f.w * S, f.h * S, 0x120a06, 0.3).setOrigin(0).setDepth(1));
        for (const [x, y, w, h] of f.walls || []) add(this.add.rectangle(x * S, y * S, w * S, h * S, 0x8a5a30).setOrigin(0).setDepth(3));
        o.fade.push(add(this.add.image((f.x + f.w / 2) * S, (f.y + f.h / 2) * S, f.tex).setDisplaySize(f.w * S, f.h * S).setDepth(40)));
        for (const e of f.extras || []) o.fade.push(add(this.add.image((e.x + e.w / 2) * S, (e.y + e.h / 2) * S, e.tex).setDisplaySize(e.w * S, e.h * S).setDepth(40.5)));
        o.box = [f.x, f.y, f.w, f.h];
      } else if (f.kind === "solid") {
        const ti = this.textures.get(f.tex).getSourceImage(); o.h = f.h = +(f.w * ti.height / ti.width).toFixed(1); // 충돌 상자 = 그림 비율
        add(this.add.image((f.x + f.w / 2) * S, (f.y + f.h / 2) * S, f.tex).setDisplaySize(f.w * S, f.h * S).setDepth(3));
      } else { // solidCircle (스탠드): 받침 위치에 맞춰 그림 전체를 놓음
        const a = f.art, ax = f.x - a.w * a.ax, ay = f.y - a.h * a.ay;
        add(this.add.circle((f.x + 1.5) * S, (f.y + 2) * S, f.r * S, 0x000000, 0.2).setDepth(3));
        o.fade.push(add(this.add.image(ax * S, ay * S, f.tex).setOrigin(0).setDisplaySize(a.w * S, a.h * S).setDepth(41)));
        o.box = [ax, ay, a.w, a.h];
      }
      this.furniture.push(o);
    }
  }

  /* ---------- 판 초기화 (다시하기) ---------- */
  resetStage() {
    this.tweens.killAll();
    this.ending = null;
    if (this.puffs) this.puffs.forEach(p => p.destroy()); this.puffs = new Set();
    this.cameras.main.setRotation(0);
    this.finalD = 0;
    this.buildDesk();
    if (this.items) for (const it of this.items) it.spr.destroy();
    if (this.attached) for (const a of this.attached) a.spr.destroy();
    if (this.ball) { this.ball.body.destroy(); this.ball.shadow.destroy(); this.ball.eyes.forEach(e => e.destroy()); if (this.ball.roll) { this.ball.roll.destroy(); this.ball.fringe.destroy(); this.ball.feet.destroy(); } }
    const R = this.stage;
    this.items = []; this.attached = [];
    this.time0 = 0;
    this.timeLeft = CFG.timeLimit;
    this.stats = { count: 0, rares: new Set(), seen: new Set(), maxD: R.startD };
    this.combo = 0; this.lastAttach = -9; this.knockCd = 0; this.dashCd = 0; this.dashT = 0;
    this.goalReached = false; this.hurried = false;

    // 먼지뭉치
    this.ball = {
      x: R.start[0], y: R.start[1], vx: 0, vy: 0, V: ballVol(R.startD), D: R.startD,
      face: { x: 0, y: -1 }, spin: 0, blinkT: 2, pupil: [0, 0, 1], // pupil: 눈알(작은 공) 표면 위 검은동자 방향',
      shadow: this.add.image(0, 0, "shadow").setDepth(4),
      // 굴러가는 몸통(구)과 둘레 털끝. M = 몸의 x·y·z 축이 화면에서 가리키는 방향 (처음엔 똑바로 선 자세)
      roll: this.rollBody ? this.add.image(0, 0, "body_roll").setDepth(5.02) : null,
      fringe: this.rollBody ? this.add.image(0, 0, "body_fringe").setOrigin(0.5, PLAYER_ART.centerY).setDepth(5.01) : null,
      feet: this.rollBody ? this.add.image(0, 0, "body_feet").setOrigin(0.5, PLAYER_ART.centerY).setDepth(4.99) : null, // 굴러도 항상 아래에 고정
      M: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      body: this.hasPlayerArt ? this.add.image(0, 0, "player_body").setOrigin(0.5, PLAYER_ART.centerY).setDepth(5) : this.add.image(0, 0, "dustball_body").setDepth(5),
      eyes: this.hasPlayerArt ? (this.eyeSplit
        ? [this.add.image(0, 0, "eyes_base").setOrigin(0.5, PLAYER_ART.eyesY).setDepth(8), ...this.eyeSplit.eyes.map((e, i) => this.add.image(0, 0, "eyes_pupil_" + i).setDepth(9))]
        : [this.add.image(0, 0, "player_eyes").setOrigin(0.5, PLAYER_ART.eyesY).setDepth(8)])
        : [this.add.image(0, 0, "eye_white").setDepth(8), this.add.image(0, 0, "eye_white").setDepth(8), this.add.image(0, 0, "eye_pupil").setDepth(9), this.add.image(0, 0, "eye_pupil").setDepth(9)],
    };
    this.stageIdx = stageIndex(R.startD);

    // 잡동사니 배치 (시드 고정)
    const rnd = mulberry32(20261202);
    const inRect = (x, y, pad, rx, ry, rw, rh) => x > rx - pad && x < rx + rw + pad && y > ry - pad && y < ry + rh + pad;
    const inSolid = (x, y, pad) => this.furniture.some(f => f.kind === "solidCircle" ? Math.hypot(x - f.x, y - f.y) < f.r + pad
      : f.kind === "solid" ? inRect(x, y, pad, f.x, f.y, f.w, f.h) : (f.walls || []).some(w => inRect(x, y, pad, ...w)));
    const legsHit = (x, y, pad) => this.furniture.some(f => f.legs && f.legs.some(([lx, ly]) => Math.hypot(x - lx, y - ly) < f.legR + pad));
    const bigs = [];
    const underBig = (x, y, L) => this.items.some(o => o.L > L * 1.5 && itemRectDist(o, x, y).d < L / 2 + 1);
    const order = (d) => (d.spots ? 1000 : 0) + itemL(d);
    for (const def of [...R.items].sort((a, c) => order(c) - order(a))) { // 자리 정해진 것 → 큰 것부터 배치
      for (let n = 0; n < def.count; n++) {
        let x, y, tries = 0, L = itemL(def), pad = L / 2 + 1;
        const sp = def.spots && n < def.spots.length ? def.spots[n] : null; // 자리 정해진 개수를 넘는 것은 구역에 흩뿌림
        do {
          if (sp) { const j = tries * 0.4; x = sp[0] + (rnd() - 0.5) * j; y = sp[1] + (rnd() - 0.5) * j; }
          else {
            const zname = def.zones[Math.floor(rnd() * def.zones.length)];
            const zs = R.zones[zname], z = zs[Math.floor(rnd() * zs.length)];
            x = z[0] + rnd() * z[2]; y = z[1] + rnd() * z[3];
          }
          x = clamp(x, pad, R.w - pad); y = clamp(y, pad, R.h - pad);
          tries++;
        } while (tries < 60 && (inSolid(x, y, sp ? 0.5 : pad) || legsHit(x, y, pad) || (!sp && L > 6 && bigs.some(b => Math.hypot(b.x - x, b.y - y) < (b.L + L) * 0.55)) || (!sp && underBig(x, y, L)) || Math.hypot(x - R.start[0], y - R.start[1]) < 4 + L));
        const rot = sp ? (sp[2] || 0) : def.art ? (rnd() - 0.5) * 0.7 : rnd() * Math.PI * 2;
        this.spawnItem(def, x, y, rot);
        if (L > 6) bigs.push({ x, y, L });
      }
    }
    this.refreshTints();
    this.syncBall(0);
    this.updateHud(true);
  }

  spawnItem(def, x, y, rot) {
    const spr = this.add.image(x * S, y * S, "item_" + def.id).setDisplaySize(def.w * S, def.h * S).setRotation(rot).setDepth(2);
    const it = { def, x, y, rot, L: itemL(def), cr: (def.w + def.h) / 4, spr, pickAt: 0 };
    this.items.push(it);
    return it;
  }

  refreshTints() {
    const lim = this.ball.D * CFG.absorbRatio;
    for (const it of this.items) {
      const ok = it.L <= lim;
      if (ok !== it.ok) { it.ok = ok; if (ok) { it.spr.clearTint(); it.spr.setAlpha(1); } else { it.spr.setTint(0x9d958c); it.spr.setAlpha(0.88); } }
    }
  }

  /* ---------- 상태 전환 ---------- */
  startGame(no) {
    const sheet = STAGE_SHEET[no || this.stage.no];
    if (sheet && !this.sheetsReady.has(sheet)) { // 그 스테이지 그림을 아직 읽는 중 → 다 읽으면 바로 시작
      this.waitStart = () => this.startGame(no); UI.banner("잠깐만요", "그림을 불러오는 중이에요…"); return;
    }
    if (no) this.setStage(no); // no 없으면 지금 스테이지 다시
    $("escTitle").textContent = this.stage.text.clear;
    $("resStarNote").innerHTML = `★ ${this.stage.goal} cm 달성 &nbsp; ★ ${Math.round(this.stage.goal * 1.5)} cm 달성 &nbsp; ★ 숨은 보물 3개 찾기`;
    Sfx.init(); if (Sfx.ctx && Sfx.ctx.state === "suspended") Sfx.ctx.resume(); Bgm.start();
    this.resetStage();
    Input.zoomMul = 1;
    hideEscape();
    this.state = "PLAYING"; Game.state = "PLAYING";
    UI.show("menu", false); UI.show("result", false); UI.show("pause", false); UI.show("hud", true); UI.show("dash", true);
    $("barStart").textContent = `${this.stage.startD} cm`; $("barGoal").textContent = `목표 ${this.stage.goal} cm`;
    this.cameras.main.setZoom(this.targetZoom());
    UI.banner("굴려라!", "작은 것부터 붙여 보세요");
  }
  setPaused(on) {
    if (on && this.state === "PLAYING") { this.state = "PAUSED"; UI.show("pause", true); $("btnResume").focus(); }
    else if (!on && this.state === "PAUSED") { this.state = "PLAYING"; UI.show("pause", false); }
    Game.state = this.state;
  }
  toMenu() {
    this.state = "MENU"; Game.state = "MENU";
    hideEscape();
    UI.show("pause", false); UI.show("result", false); UI.show("hud", false); UI.show("dash", false); UI.show("menu", true);
    refreshMenu();
  }
  finish(clear) {
    this.state = "RESULT"; Game.state = "RESULT";
    UI.show("dash", false); $("stick").hidden = true;
    const D = this.finalD || this.ball.D, goal = this.stage.goal, rares = this.stats.rares.size, remain = clear ? Math.max(0, Math.floor(this.timeLeft)) : 0;
    const parts = [
      ["최종 지름", `${D.toFixed(1)} cm × 10`, Math.round(D * 10)],
      ["붙인 물건", `${this.stats.count}개`, this.stats.count],
      ["남은 시간", `${remain}초 × 5`, remain * 5],
      ["숨은 보물", `${rares}개 × 200`, rares * 200],
    ];
    const score = parts.reduce((s, p) => s + p[2], 0);
    const stars = [clear, D >= goal * 1.5, rares >= 3];
    $("resTitle").textContent = clear ? this.stage.text.clear : "시간 종료";
    $("resEyebrow").textContent = `스테이지 ${this.stage.no} · ${this.stage.name}`;
    $("btnNext").hidden = !(clear && STAGES.some(s => s.no === this.stage.no + 1));
    $("resSub").textContent = clear ? `${D.toFixed(1)} cm까지 커져서 ${this.stage.text.obj} 무너뜨렸어요.` : `${(goal - D).toFixed(1)} cm 모자랐어요. 다음엔 큰 물건부터 노려 보세요.`;
    $("resStars").innerHTML = stars.map(s => `<span class="${s ? "on" : ""}">★</span>`).join("");
    $("resScore").innerHTML = parts.map(p => `<span>${p[0]} <span class="note">${p[1]}</span></span><b>${p[2].toLocaleString()}</b>`).join("") + `<span class="total">점수</span><b class="total">${score.toLocaleString()}</b>`;
    const save = Save.load(), key = this.stage.key; const r1 = save[key] || { best: 0, stars: [false, false, false], codex: [] };
    r1.best = Math.max(r1.best, score); r1.stars = r1.stars.map((s, i) => s || stars[i]);
    r1.codex = Array.from(new Set([...(r1.codex || []), ...this.stats.seen])); save[key] = r1; Save.save(save);
    clear ? Sfx.clear() : Sfx.lose(); // 클리어는 잔잔한 축하음
    setTimeout(() => { if (this.state !== "RESULT") return; UI.show("result", true); $("btnAgain").focus(); }, 300);
  }

  /* ---------- 엔딩: 위태롭게 흔들림 → 먼지 풀풀 → 책상 붕괴 → 결과 ---------- */
  startEnding() {
    if (this.state === "ENDING") return;
    this.state = "ENDING"; Game.state = "ENDING";
    UI.show("dash", false); $("stick").hidden = true; Input.touchDir = null;
    const b = this.ball, cam = this.cameras.main;
    this.finalD = b.D; b.vx = b.vy = 0;
    this.ending = { t: 0, z0: cam.zoom, x0: cam.midPoint.x / S, y0: cam.midPoint.y / S, tick: -1, fell: false, done: false };
    UI.banner("목표 달성!", `어? ${this.stage.text.subj} 흔들려요…`);
    Sfx.goal();
  }
  puff(x, y, size, rise, dur) {
    const p = this.add.image(x * S, y * S, "puff").setDisplaySize(size * S, size * S).setDepth(60).setAlpha(0).setRotation(Math.random() * 6);
    this.puffs.add(p);
    this.tweens.add({ targets: p, alpha: { from: 0.9, to: 0 }, y: (y - rise) * S, scaleX: p.scaleX * 1.9, scaleY: p.scaleY * 1.9, duration: dur, ease: "Quad.easeOut", onComplete: () => { this.puffs.delete(p); p.destroy(); } });
  }
  stepEnding(dt) {
    const e = this.ending, cam = this.cameras.main, R = this.stage, SHAKE = 3.0;
    e.t += dt;
    if (e.t < SHAKE) {
      const k = e.t / SHAKE, tick = Math.floor(e.t * 7);
      if (tick !== e.tick) {
        e.tick = tick;
        cam.shake(170, 0.002 + 0.012 * k * k);
        Sfx.tone(55 + Math.random() * 35, 0.18, "sawtooth", 0.025 + 0.05 * k, 0.85); // 삐걱
        for (let i = 0; i < 2 + Math.floor(k * 8); i++) { // 가장자리에서 먼지가 풀풀
          const onEdge = Math.random() < 0.5, x = onEdge ? (Math.random() < 0.5 ? 2 : R.w - 2) : Math.random() * R.w, y = onEdge ? Math.random() * R.h : R.h - Math.random() * 4;
          this.puff(x, y, 8 + Math.random() * 14 * (0.5 + k), 10 + Math.random() * 20, 900 + Math.random() * 600);
        }
        for (let i = 0; i < 10; i++) { // 물건이 달달 떨림
          const it = this.items[Math.floor(Math.random() * this.items.length)];
          if (it) it.spr.setPosition((it.x + (Math.random() - 0.5) * 0.8 * (0.3 + k)) * S, (it.y + (Math.random() - 0.5) * 0.8 * (0.3 + k)) * S);
        }
      }
      cam.setRotation(Math.sin(e.t * 17) * 0.014 * k); // 책상이 기우뚱
    } else if (!e.fell) { e.fell = true; this.collapse(); }
    if (e.fell && !e.done && e.t >= SHAKE + 1.7) {
      e.done = true;
      drawBunny($("escapeBall"), false);
      const esc = $("escape"); esc.hidden = false; void esc.offsetWidth; esc.classList.add("on");
      UI.show("hud", false);
      setTimeout(() => { if (this.state === "ENDING") { $("escape").classList.add("top"); $("result").classList.add("after-escape"); this.finish(true); } }, 2200);
    }
  }
  collapse() {
    const cam = this.cameras.main, R = this.stage, CX = R.w / 2 * S;
    cam.setRotation(0); cam.shake(900, 0.03); cam.flash(220, 240, 228, 210);
    UI.banner("와르르!", `${this.stage.text.subj} 무너졌어요`);
    Sfx.pop(); Sfx.bump(1.2);
    const fall = (o, side, delay, ang) => this.tweens.add({ targets: o, y: o.y + (110 + Math.random() * 90) * S, x: o.x + side * (8 + Math.random() * 30) * S, angle: o.angle + ang, duration: 1000 + Math.random() * 400, delay, ease: "Quad.easeIn" });
    // 상판: 가운데가 꺾이며 양쪽이 안쪽으로 기울어 떨어짐
    this.tweens.add({ targets: this.deskL, angle: 14, duration: 350, ease: "Quad.easeIn", onComplete: () => fall(this.deskL, -1, 0, 10) });
    this.tweens.add({ targets: this.deskR, angle: -14, duration: 350, ease: "Quad.easeIn", onComplete: () => fall(this.deskR, 1, 0, -10) });
    const rest = [...this.deskObjs.filter(o => o !== this.deskL && o !== this.deskR), ...this.items.map(i => i.spr), ...this.attached.map(a => a.spr), this.ball.body, this.ball.shadow, this.ball.roll, this.ball.fringe, this.ball.feet, ...this.ball.eyes];
    for (const o of rest) { if (!o || !o.active) continue; const side = o.x < CX ? -1 : 1; fall(o, side, 120 + Math.random() * 300, side * (10 + Math.random() * 50)); }
    // 큰 먼지 구름
    for (let i = 0; i < 70; i++) this.time.delayedCall(250 + Math.random() * 700, () => this.puff(Math.random() * R.w, R.h * (0.2 + Math.random() * 0.9), 30 + Math.random() * 50, 15 + Math.random() * 30, 1400 + Math.random() * 900));
  }

  deskFitCm() { // 책상 전체가 화면에 들어오는 화면 폭(cm)
    const aspect = this.scale.width / this.scale.height;
    return Math.max(this.stage.w * 1.1, this.stage.h * 1.22 * aspect);
  }
  // 화면 폭 = 지름 × viewMul. 단 그림이 원본보다 너무 크게 늘어나 흐려지지 않게 최소 MIN_VIEW_CM 까지만 확대
  baseViewCm() { return Math.min(Math.max(this.ball.D * CFG.viewMul, MIN_VIEW_CM), this.deskFitCm()); }
  roomFitMul() { return this.deskFitCm() / this.baseViewCm(); } // 마우스 휠 줌아웃 한계
  targetZoom() {
    // 화면 폭 = 지름 × viewMul, 단 책상 전체가 보이는 폭까지만 (휠·Shift 로 책상 전체까지 줌아웃)
    Input.zoomMul = clamp(Input.zoomMul, 0.6, this.roomFitMul());
    const peek = Input.peek() && this.state === "PLAYING" ? 2.2 : 1;
    const viewCm = Math.min(this.baseViewCm() * Input.zoomMul * peek, this.deskFitCm());
    return this.scale.width / (viewCm * S);
  }

  /* ---------- 매 프레임 ---------- */
  update(time, deltaMs) {
    const dt = Math.min(0.05, deltaMs / 1000);
    Bgm.setActive(this.state === "PLAYING" || this.state === "ENDING"); // 음악은 게임하는 동안만 (메뉴·일시정지·결과 화면에선 끔)
    const cam = this.cameras.main;
    if (this.state === "PLAYING") this.step(dt);
    if (this.state === "ENDING") {
      this.stepEnding(dt);
      // 엔딩 진행도에 맞춰 방 전체가 보이게 줌아웃 (1.2초 동안)
      const e = this.ending, fz = Math.min(this.scale.width / (this.stage.w * 1.15 * S), this.scale.height / (this.stage.h * 1.45 * S));
      const k = clamp(e.t / 1.2, 0, 1), sm = k * k * (3 - 2 * k);
      cam.setZoom(e.z0 + (fz - e.z0) * sm);
      cam.centerOn((e.x0 + (this.stage.w / 2 - e.x0) * sm) * S, (e.y0 + (this.stage.h / 2 - e.y0) * sm) * S);
    } else if (this.state !== "MENU") {
      const tz = this.targetZoom();
      cam.setZoom(cam.zoom + (tz - cam.zoom) * Math.min(1, dt * 3.2));
      // 먼지뭉치를 따라가되 책상 밖이 많이 보이지 않게 중심을 제한 (화면이 책상보다 크면 책상 가운데)
      const vw = this.scale.width / (cam.zoom * S), vh = this.scale.height / (cam.zoom * S), m = 6, bb = this.ball;
      const cx = vw >= this.stage.w + 2 * m ? this.stage.w / 2 : clamp(bb.x, vw / 2 - m, this.stage.w - vw / 2 + m);
      const cy = vh >= this.stage.h + 2 * m ? this.stage.h / 2 : clamp(bb.y, vh / 2 - m, this.stage.h - vh / 2 + m);
      const mx = cam.midPoint.x / S, my = cam.midPoint.y / S, kk = Math.min(1, dt * 8);
      cam.centerOn((mx + (cx - mx) * kk) * S, (my + (cy - my) * kk) * S);
    } else {
      const tz = Math.min(this.scale.width / (this.stage.w * S * 1.1), this.scale.height / (this.stage.h * S * 1.25));
      cam.setZoom(tz); cam.centerOn(this.stage.w * S / 2, this.stage.h * S / 2 + 10 * S);
    }
    this.syncBall(dt);
    this.updateCovers();
    this.cullTiny();
    if (debugDraw) this.drawDebug(); else this.gfxDebug.clear();
  }

  step(dt) {
    const b = this.ball, R = b.D / 2;
    // 타이머
    this.timeLeft -= dt;
    if (!this.hurried && this.timeLeft <= 30) { this.hurried = true; UI.banner("30초 남음!", "서둘러요"); }
    if (this.hurried && Math.ceil(this.timeLeft) !== this._lastTick && this.timeLeft <= 10) { this._lastTick = Math.ceil(this.timeLeft); Sfx.tick(); }
    if (this.timeLeft <= 0) { this.timeLeft = 0; this.updateHud(); if (b.D >= this.stage.goal) this.startEnding(); else this.finish(false); return; }

    // 이동(관성): 몸집이 클수록 최고 속도↑, 가속·방향 전환↓
    const maxSpd = CFG.speed * (8 * Math.pow(b.D, 0.8) + 6);
    const tAcc = 0.22 + b.D * 0.012;
    const acc = CFG.accel * maxSpd / tAcc;
    const dir = Input.dir();
    this.lookDir = dir; // 눈알이 조작 방향을 따라 굴러가게
    this.dashCd = Math.max(0, this.dashCd - dt); this.dashT = Math.max(0, this.dashT - dt);
    if (Input.dashPressed) {
      Input.dashPressed = false;
      if (this.dashCd <= 0) {
        const d = dir || b.face; b.vx += d.x * maxSpd * 1.4; b.vy += d.y * maxSpd * 1.4;
        this.dashCd = 3; this.dashT = 0.4; Sfx.dash();
      }
    }
    if (dir) {
      b.vx += dir.x * acc * dt; b.vy += dir.y * acc * dt;
      // 접지력: 입력과 수직인 속도 성분을 줄여서 빙빙 도는 걸 막음 (클수록 둔하게)
      const along = b.vx * dir.x + b.vy * dir.y, px = b.vx - dir.x * along, py = b.vy - dir.y * along;
      const grip = Math.exp(-dt * 5 * CFG.accel / (1 + b.D * 0.03));
      b.vx = dir.x * along + px * grip; b.vy = dir.y * along + py * grip;
    }
    const fr = (dir ? 0.6 : 2.4) * CFG.friction / (1 + b.D * 0.015);
    const damp = Math.exp(-fr * dt); b.vx *= damp; b.vy *= damp;
    const cap = maxSpd * (this.dashT > 0 ? 2.1 : 1), sp = Math.hypot(b.vx, b.vy);
    if (sp > cap) { const k = cap / sp; b.vx = b.vx * k + (b.vx - b.vx * k) * Math.exp(-dt * 6) * 0; b.vy *= k; }
    const ox = b.x, oy = b.y;
    b.x += b.vx * dt; b.y += b.vy * dt;

    // 충돌
    let hardest = 0;
    const hit = (nx, ny, pen) => {
      b.x += nx * pen; b.y += ny * pen;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) { b.vx -= 1.25 * vn * nx; b.vy -= 1.25 * vn * ny; hardest = Math.max(hardest, -vn); }
    };
    // 벽
    if (b.x - R < 0) hit(1, 0, R - b.x); if (b.x + R > this.stage.w) hit(-1, 0, b.x + R - this.stage.w);
    if (b.y - R < 0) hit(0, 1, R - b.y); if (b.y + R > this.stage.h) hit(0, -1, b.y + R - this.stage.h);
    // 가구
    const circ = (cx, cy, cr) => { const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy); if (d < R + cr && d > 1e-6) hit(dx / d, dy / d, R + cr - d); };
    const rect = (x, y, w, h) => {
      const qx = clamp(b.x, x, x + w), qy = clamp(b.y, y, y + h), dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
      if (d > 1e-6) { if (d < R) hit(dx / d, dy / d, R - d); }
      else { // 중심이 사각형 안: 가장 가까운 변으로 밀어냄
        const opts = [[b.x - x, -1, 0], [x + w - b.x, 1, 0], [b.y - y, 0, -1], [y + h - b.y, 0, 1]].sort((a, c) => a[0] - c[0])[0];
        hit(opts[1], opts[2], opts[0] + R);
      }
    };
    for (const f of this.furniture) {
      if (f.kind === "solid") rect(f.x, f.y, f.w, f.h);
      else if (f.kind === "solidCircle") circ(f.x, f.y, f.r);
      else {
        if (b.D > f.clearance) rect(f.x, f.y, f.w, f.h);
        else { for (const [lx, ly] of f.legs || []) circ(lx, ly, f.legR); for (const w of f.walls || []) rect(...w); }
      }
    }
    // 잡동사니: 흡수 또는 튕김
    const lim = b.D * CFG.absorbRatio, now = this.time.now;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      const reach = R * 1.15 + it.L / 2;
      if (Math.abs(b.x - it.x) > reach || Math.abs(b.y - it.y) > reach) continue;
      const q = itemRectDist(it, b.x, b.y); // 실제 모양(회전된 사각형)까지의 거리
      if (it.L <= lim) {
        if (q.d < R * 1.03 && now >= it.pickAt) { this.items.splice(i, 1); this.absorb(it); }
      } else if (q.d < R) {
        if (it.L <= b.D * CFG.pushRatio) { // 아직 못 붙이지만 밀 수는 있는 크기: 물건이 밀려남
          const pen = R - q.d;
          it.x = clamp(it.x - q.nx * pen * 0.85, it.L / 2, this.stage.w - it.L / 2); it.y = clamp(it.y - q.ny * pen * 0.85, it.L / 2, this.stage.h - it.L / 2);
          it.spr.setPosition(it.x * S, it.y * S);
          b.x += q.nx * pen * 0.15; b.y += q.ny * pen * 0.15;
          const vn = b.vx * q.nx + b.vy * q.ny; if (vn < 0) { b.vx -= vn * q.nx * 0.35; b.vy -= vn * q.ny * 0.35; }
        } else if (!it.def.flat) hit(q.nx, q.ny, R - q.d); // 납작한 물건은 위로 타고 넘어감
      }
    }
    // 세게 부딪히면 물건이 떨어짐
    this.knockCd = Math.max(0, this.knockCd - dt);
    if (hardest > maxSpd * 0.25) Sfx.bump(clamp(hardest / maxSpd, 0.3, 1.2));
    if (hardest > maxSpd * CFG.knock && this.knockCd <= 0 && this.attached.length) {
      this.knockOff(1 + Math.floor(Math.random() * 3)); this.knockCd = 0.8;
      this.cameras.main.shake(140, 0.004);
    }
    // 굴림 회전량
    const mdx = b.x - ox, mdy = b.y - oy, md = Math.hypot(mdx, mdy);
    if (md > 1e-5) this.roll(mdx / md, mdy / md, md / (b.D / 2));
    if (sp > maxSpd * 0.05) { const fx = b.vx / sp, fy = b.vy / sp; b.face.x += (fx - b.face.x) * Math.min(1, dt * 8); b.face.y += (fy - b.face.y) * Math.min(1, dt * 8); const fl = Math.hypot(b.face.x, b.face.y) || 1; b.face.x /= fl; b.face.y /= fl; }
    this.updateHud();
  }

  /* ---------- AbsorbSystem / GrowthSystem ---------- */
  absorb(it) {
    const b = this.ball, R = b.D / 2;
    // 붙는 위치: 닿은 방향의 구 표면
    let dx = it.x - b.x, dy = it.y - b.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const z = 0.25 + Math.random() * 0.35, k = Math.sqrt(1 - z * z);
    const a = { def: it.def, spr: it.spr, p: [dx * k, dy * k, z], rot: it.rot - Math.atan2(dy, dx), base: Math.atan2(dy, dx) };
    it.spr.setDepth(6).clearTint().setAlpha(1);
    this.attached.push(a);
    if (this.attached.length > 220) { // 오래된 것부터 안쪽으로 묻힘(렌더링 제거)
      this.attached.sort((p, q) => itemL(q.def) - itemL(p.def));
      for (const old of this.attached.splice(180)) old.spr.destroy();
    }
    b.V += CFG.growth * this.stage.growthMul * itemVol(it.def);
    this.setDiameter(volToD(b.V));
    this.stats.count++;
    const now = this.time.now / 1000;
    this.combo = now - this.lastAttach < 0.7 ? this.combo + 1 : 0; this.lastAttach = now;
    Sfx.attach(it.def.mat, this.combo);
    const first = !this.stats.seen.has(it.def.id); this.stats.seen.add(it.def.id);
    if (it.def.rare) { this.stats.rares.add(it.def.id); UI.toast(`<b>숨은 보물 발견! ${it.def.name}</b> — ${it.def.desc}`, true); Sfx.grow(); }
    else if (first) UI.toast(`<b>${it.def.name}</b> — ${it.def.desc}`);
    // 붙는 순간 살짝 튀는 연출
    const s0 = it.spr.scaleX, s1 = it.spr.scaleY;
    this.tweens.add({ targets: it.spr, scaleX: s0 * 1.4, scaleY: s1 * 1.4, duration: 80, yoyo: true });
  }

  knockOff(n) {
    const b = this.ball, R = b.D / 2;
    const front = this.attached.filter(a => rollMode === "spin" || a.p[2] > -0.2);
    const pool = front.length ? front : this.attached;
    for (let i = 0; i < n && pool.length; i++) {
      const a = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      this.attached.splice(this.attached.indexOf(a), 1);
      b.V = Math.max(ballVol(this.stage.startD), b.V - CFG.growth * this.stage.growthMul * itemVol(a.def));
      const ang = Math.random() * Math.PI * 2, dist = R * 1.4 + itemL(a.def) + 3;
      const tx = clamp(b.x + Math.cos(ang) * dist, 2, this.stage.w - 2), ty = clamp(b.y + Math.sin(ang) * dist, 2, this.stage.h - 2);
      const it = { def: a.def, x: tx, y: ty, rot: Math.random() * 6.28, L: itemL(a.def), cr: (a.def.w + a.def.h) / 4, spr: a.spr, pickAt: this.time.now + 900 };
      a.spr.setDepth(2).setAlpha(1);
      this.tweens.add({ targets: a.spr, x: tx * S, y: ty * S, rotation: it.rot, duration: 380, ease: "Quad.easeOut" });
      if (a.def.rare) this.stats.rares.delete(a.def.id);
      this.items.push(it);
    }
    this.setDiameter(volToD(b.V));
    UI.toast("쿵! 붙어 있던 물건이 떨어졌어요");
  }

  setDiameter(D) {
    const b = this.ball; b.D = D; this.stats.maxD = Math.max(this.stats.maxD, D);
    const si = stageIndex(D);
    if (si > this.stageIdx) {
      this.stageIdx = si; const st = SIZE_STAGES[si];
      UI.banner("쑥!", st.name); Sfx.grow();
      this.cameras.main.shake(260, 0.006);
      this.cameras.main.setZoom(this.cameras.main.zoom * 1.12); // 줌아웃 전에 살짝 당겼다가 놓기
    } else if (si < this.stageIdx) this.stageIdx = si;
    this.refreshTints();
    if (!this.goalReached && D >= this.stage.goal) {
      this.goalReached = true;
      if (!continueAfterGoal) { this.updateHud(); this.startEnding(); }
      else { UI.banner("목표 달성!", `${Math.round(this.stage.goal * 1.5)} cm까지 가면 별 하나 더`); Sfx.goal(); }
    }
  }

  /* ---------- 굴러가는 표현 ---------- */
  roll(ux, uy, angle) {
    { const M = this.ball.M; // 몸통 구도 같은 축으로 굴림 (열마다 회전)
      for (let i = 0; i < 9; i += 3) { const v = rotOnSphere([M[i], M[i + 1], M[i + 2]], ux, uy, angle); M[i] = v[0]; M[i + 1] = v[1]; M[i + 2] = v[2]; } }
    this.ball.spin += angle * (Math.abs(ux) > 0.2 ? Math.sign(ux) : (uy >= 0 ? 1 : -1)); // 오른쪽(아래)으로 가면 시계 방향
    // 구 표면 모드: 이동 방향 u 로 굴러감 → 회전축 a = (-uy, ux, 0)
    const ax = -uy, ay = ux, c = Math.cos(angle), s = Math.sin(angle);
    for (const a of this.attached) {
      const [x, y, z] = a.p;
      const dot = ax * x + ay * y;
      // Rodrigues: v' = v c + (a×v) s + a (a·v)(1-c)
      const cx = ay * z, cy = -ax * z, cz = ax * y - ay * x;
      a.p = [x * c + cx * s + ax * dot * (1 - c), y * c + cy * s + ay * dot * (1 - c), z * c + cz * s];
    }
  }

  syncBall(dt) {
    const b = this.ball, Rpx = b.D / 2 * S, t = this.time.now / 1000;
    // 움직임 과장: 빠를수록 통통 튀고, 가는 쪽으로 기울고, 가로·세로로 늘어남 (몸과 눈이 같이)
    const maxSpd = CFG.speed * (8 * Math.pow(b.D, 0.8) + 6), spd = Math.hypot(b.vx, b.vy);
    const mv = this.state === "PLAYING" ? clamp(spd / maxSpd, 0, 1.6) : 0;
    b.mv = (b.mv || 0) + (mv - (b.mv || 0)) * Math.min(1, dt * 10); const m = b.mv;
    const ux = spd > 1e-3 ? b.vx / spd : 0, uy = spd > 1e-3 ? b.vy / spd : 0;
    const hop = Math.abs(Math.sin(t * 13)) * Rpx * 0.1 * Math.min(1, m);
    const sxk = 1, syk = 1; // 몸 형태(아웃라인)는 디자인 그대로 유지 — 늘리거나 찌그러뜨리지 않음
    // 공처럼 굴러가기: 멈추면 몸이 천천히 똑바로 선 자세(M = 단위 행렬)로 돌아옴
    const M = b.M;
    if (m < 0.12 || this.state !== "PLAYING") {
      const k = Math.min(1, dt * 4), I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      for (let i = 0; i < 9; i++) M[i] += (I[i] - M[i]) * k;
      // 다시 직교 정규화 (Gram-Schmidt)
      let l = Math.hypot(M[0], M[1], M[2]) || 1; M[0] /= l; M[1] /= l; M[2] /= l;
      let d = M[0] * M[3] + M[1] * M[4] + M[2] * M[5]; M[3] -= d * M[0]; M[4] -= d * M[1]; M[5] -= d * M[2];
      l = Math.hypot(M[3], M[4], M[5]) || 1; M[3] /= l; M[4] /= l; M[5] /= l;
      M[6] = M[1] * M[5] - M[2] * M[4]; M[7] = M[2] * M[3] - M[0] * M[5]; M[8] = M[0] * M[4] - M[1] * M[3];
    }
    // 똑바로 서 있고 거의 멈췄을 때만 발 달린 원래 그림이 보임
    const upright = this.rollBody ? clamp((M[8] - 0.96) / 0.04, 0, 1) * clamp(1 - m / 0.15, 0, 1) : 1;
    const bx = b.x * S, by = b.y * S - hop;
    b.shadow.setPosition(b.x * S + Rpx * 0.18, b.y * S + Rpx * 0.28).setDisplaySize(Rpx * 2.5 * (1 - hop / Rpx * 0.5), Rpx * 2.2 * (1 - hop / Rpx * 0.5));
    const wob = 1 + Math.sin(t * 9) * 0.015;
    const artW = Rpx * 2 / PLAYER_ART.circle; // 디자이너 이미지 한 변 크기 (원 지름이 먼지뭉치 지름과 같아지게)
    if (this.hasPlayerArt) { // 디자이너 몸통: 정사각형, 아래에 발이 있음
      b.body.setPosition(bx, by).setDisplaySize(artW * wob * sxk, artW / wob * syk);
    } else b.body.setPosition(bx, by).setDisplaySize(Rpx * 2.25 * wob * sxk, Rpx * 2.25 / wob * syk);
    b.body.setRotation(Math.sin(t * 0.7) * 0.05).setAlpha(upright);
    if (b.roll) {
      drawRollBody(this.rollBody, M);
      // 아웃라인(둘레 털)은 원래 그림 그대로 고정, 안쪽 구만 굴러감(가장자리는 부드럽게 섞임)
      b.roll.setPosition(bx, by).setDisplaySize(Rpx * 2, Rpx * 2).setAlpha(1 - upright);
      b.fringe.setPosition(bx, by).setDisplaySize(artW, artW).setRotation(0).setAlpha(1 - upright);
      // 발은 회전하지 않고 몸 아래에 그대로. 움직이면 종종걸음처럼 살짝 흔들림
      b.feet.setPosition(bx, by).setDisplaySize(artW * sxk, artW * syk).setRotation(Math.sin(t * 16) * 0.12 * Math.min(1, m)).setAlpha(1 - upright);
    }
    for (const a of this.attached) {
      const w = a.def.w * S, h = a.def.h * S;
      if (rollMode === "spin") {
        const ang = Math.atan2(a.p[1], a.p[0]) + b.spin, r = Math.hypot(a.p[0], a.p[1]) * Rpx * 0.9;
        a.spr.setPosition(bx + Math.cos(ang) * r, by + Math.sin(ang) * r).setRotation(a.rot + ang).setDisplaySize(w, h).setAlpha(1).setVisible(true).setDepth(6);
      } else {
        const [x, y, z] = a.p;
        if (z < -0.15) { a.spr.setVisible(false); continue; }
        const ang = Math.atan2(y, x), k = 0.72 + 0.28 * clamp(z, 0, 1);
        a.spr.setPosition(bx + x * Rpx * 0.93, by + y * Rpx * 0.93).setRotation(a.rot + ang).setDisplaySize(w * k, h * k)
          .setAlpha(clamp(0.45 + z, 0.45, 1)).setDepth(6 + z).setVisible(true);
      }
    }
    // 눈: 바라보는 방향으로
    const fx = b.face.x, fy = b.face.y, px = -fy, py = fx;
    const er = Rpx * 0.2, off = Rpx * 0.3, side = Rpx * 0.26;
    b.blinkT -= dt; const blink = b.blinkT < 0.12 ? 0.15 : 1; if (b.blinkT < 0) b.blinkT = 2.5 + Math.random() * 3;
    if (this.hasPlayerArt) { // 눈 이미지를 몸통과 같은 크기로 겹치고, 가는 방향으로 살짝 치우치게 + 눈 깜빡임
      // 얼굴은 몸통 구의 앞면에 붙어 있음 → 같이 굴러서 위·옆으로 넘어갔다가 반대편에서 다시 나옴
      const e0 = clamp((PLAYER_ART.eyesY - PLAYER_ART.centerY) * artW / Rpx, -0.9, 0.9), ez0 = Math.sqrt(1 - e0 * e0);
      const fX = M[3] * e0 + M[6] * ez0, fY = M[4] * e0 + M[7] * ez0, fZ = M[5] * e0 + M[8] * ez0;
      const rot = Math.atan2(-M[3], M[4]), cr = Math.cos(rot), sr = Math.sin(rot); // 몸의 아래쪽이 화면에서 향한 방향
      // 원근: 가장자리로 갈수록 바깥 방향(φ)으로 납작해지고, 뒤로 넘어가면 사라짐
      const fz = Math.max(0, fZ), phi = Math.atan2(fY, fX) - rot, kf = 0.75 + 0.25 * fz;
      const kx = kf * (1 - (1 - fz) * Math.abs(Math.cos(phi))), ky = kf * (1 - (1 - fz) * Math.abs(Math.sin(phi))), fa = clamp((fZ - 0.05) / 0.25, 0, 1);
      const ex = bx + fX * Rpx * 0.92 * sxk, eyY = by + fY * Rpx * 0.92 * syk;
      b.eyes[0].setPosition(ex, eyY).setDisplaySize(artW * sxk * kx, artW * blink * syk * ky).setRotation(rot).setAlpha(fa);
      if (this.eyeSplit) { // 검은동자: 조작 방향(없으면 가던 방향)으로 눈알 표면을 따라 도로록 굴러감
        const d = this.state === "PLAYING" ? this.lookDir : null;
        const t = d ? [d.x * 0.93, d.y * 0.93, 0.37] : [fx * 0.5, fy * 0.5, 0.87], p = b.pupil;
        const dot = clamp(p[0] * t[0] + p[1] * t[1] + p[2] * t[2], -1, 1), ang = Math.acos(dot);
        if (ang > 1e-4) { // 구면 위에서 일정 속도로 회전(slerp)
          const step = Math.min(ang, dt * 9), s = Math.sin(ang), a = Math.sin(ang - step) / s, c = Math.sin(step) / s;
          b.pupil = [p[0] * a + t[0] * c, p[1] * a + t[1] * c, p[2] * a + t[2] * c];
        }
        const [qx, qy, qz] = b.pupil, E = this.eyeSplit, sc = artW / E.w * kf, show = qz > -0.1 && fa > 0.05;
        E.eyes.forEach((e, i) => {
          const travel = (e.wr - e.r * (0.55 + 0.45 * Math.max(0, qz))) * 0.98; // 검은동자가 흰자 밖으로 안 나가게
          // 흰자 중심은 몸통과 같이 회전, 검은동자는 그 안에서 화면 기준 조작 방향을 봄
          const lx = (e.ex / E.w - 0.5) * artW * kx * sxk, ly = (e.ey / E.h - PLAYER_ART.eyesY) * artW * ky * blink * syk;
          const k = 0.55 + 0.45 * Math.max(0, qz); // 옆으로 돌수록 작아 보임
          b.eyes[i + 1].setVisible(show && blink > 0.5).setPosition(ex + lx * cr - ly * sr + qx * travel * sc, eyY + lx * sr + ly * cr + qy * travel * sc * blink).setRotation(rot).setAlpha(fa)
            .setDisplaySize(e.size * sc * k * sxk * kx / kf, e.size * sc * k * blink * syk * ky / kf);
        });
      }
      return;
    }
    for (let i = 0; i < 2; i++) {
      const sx = i ? 1 : -1, ex = bx + fx * off + px * side * sx, ey = by + fy * off + py * side * sx;
      b.eyes[i].setPosition(ex, ey).setDisplaySize(er * 2, er * 2.1 * blink);
      b.eyes[i + 2].setPosition(ex + fx * er * 0.35, ey + fy * er * 0.35).setDisplaySize(er * 1.05, er * 1.05 * blink);
    }
  }

  // 책꽂이 밑·스탠드 밑으로 들어가면 위에 그려진 그림을 반투명하게
  updateCovers() {
    const b = this.ball, r = b.D / 2;
    for (const f of this.furniture) {
      if (!f.fade.length) continue;
      const [x, y, w, h] = f.box;
      const play = this.state === "PLAYING" || this.state === "PAUSED";
      const under = play && b.x > x - r && b.x < x + w + r && b.y > y - r && b.y < y + h + r && (f.kind !== "cover" || b.D <= f.clearance);
      const ta = under ? 0.3 : 1;
      for (const o of f.fade) o.setAlpha(o.alpha + (ta - o.alpha) * 0.15);
    }
  }

  // 화면에서 너무 작아진 물건은 렌더링 끔
  cullTiny() {
    const z = this.cameras.main.zoom;
    for (const it of this.items) it.spr.setVisible(it.L * S * z > 1.2);
    if (rollMode === "sphere") for (const a of this.attached) if (itemL(a.def) * S * z < 1.2) a.spr.setVisible(false);
  }

  drawDebug() {
    const g = this.gfxDebug; g.clear(); const b = this.ball, lim = b.D * CFG.absorbRatio;
    g.lineStyle(2 / this.cameras.main.zoom, 0x00ff88, 1); g.strokeCircle(b.x * S, b.y * S, b.D / 2 * S);
    for (const it of this.items) {
      g.lineStyle(1.5 / this.cameras.main.zoom, it.L <= lim ? 0x66ccff : 0xff6655, 0.9);
      const c = Math.cos(it.rot), s = Math.sin(it.rot), hw = it.def.w / 2, hh = it.def.h / 2;
      g.strokePoints([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([lx, ly]) => ({ x: (it.x + lx * c - ly * s) * S, y: (it.y + lx * s + ly * c) * S })), true);
    }
    for (const f of this.furniture) { g.lineStyle(2 / this.cameras.main.zoom, 0xffcc00, 0.9); if (f.kind === "solidCircle") g.strokeCircle(f.x * S, f.y * S, f.r * S); else g.strokeRect(f.x * S, f.y * S, f.w * S, f.h * S); if (f.legs) f.legs.forEach(([x, y]) => g.strokeCircle(x * S, y * S, f.legR * S)); (f.walls || []).forEach(([x, y, w, h]) => g.strokeRect(x * S, y * S, w * S, h * S)); }
  }

  updateHud(force) {
    const b = this.ball;
    const tl = UI.fmtTime(this.timeLeft); if (force || tl !== this._t) { this._t = tl; $("timer").textContent = tl; $("timer").classList.toggle("hurry", this.timeLeft <= 30); }
    const ds = b.D.toFixed(1); if (force || ds !== this._d) {
      this._d = ds; $("size").innerHTML = `${ds} <small>cm</small>`;
      const p = clamp(Math.log(b.D / this.stage.startD) / Math.log(this.stage.goal / this.stage.startD), 0, 1);
      $("barFill").style.width = (p * 100).toFixed(1) + "%";
      $("stageName").textContent = `스테이지 ${this.stage.no} ${this.stage.name} · ${SIZE_STAGES[this.stageIdx].name}`;
    }
    if (force || this.stats.count !== this._c) { this._c = this.stats.count; $("count").textContent = this.stats.count; }
    const rs = this.stats.rares.size; if (force || rs !== this._r) { this._r = rs; $("rares").textContent = "◆".repeat(rs) + "◇".repeat(3 - rs); }
    const cd = this.dashCd > 0 ? (1 - this.dashCd / 3) * 360 : 360; $("dash").style.setProperty("--cd", cd + "deg");
  }
}
