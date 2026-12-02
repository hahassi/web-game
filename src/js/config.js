// js/config.js — 튜닝 상수 · 에셋 경로 · 크기 단계
"use strict";
/* =====================================================================
   config — 튜닝 상수 (` 키 튜닝 패널과 연결)
   ===================================================================== */
const S = 10; // 1cm = 10 world px (에셋 규격과 동일)
// 디자이너 에셋 위치. 저장소의 public/assets 를 그대로 읽으므로, 같은 파일명으로 덮어쓰면 바로 반영됨
const ASSET_BASE = "public/assets/";
// 그림 캐시 버전: 내 컴퓨터(localhost·127.0.0.1)에서는 열 때마다 새 값 → 디자이너가 덮어쓴 그림이 바로 보임
// 배포 사이트에서는 index.html 의 ?v= 숫자를 따라감 → 다시 방문하면 캐시를 써서 빠름, 숫자를 올리면 새 그림을 받음
const ASSET_VER = /^(localhost|127\.|\[::1\])/.test(location.hostname) ? Date.now()
  : ((document.currentScript && /[?&]v=(\w+)/.exec(document.currentScript.src)) || [, "1"])[1];
// 에셋 주소: 서버로 열면 public/assets 파일, 더블클릭(file://)으로 열면 embedded_assets.js 에 담긴 데이터
function assetUrl(path) {
  const emb = window.EMBEDDED_ASSETS;
  if (location.protocol === "file:" && emb && emb[path]) return emb[path];
  return encodeURI(ASSET_BASE + path) + "?v=" + ASSET_VER;
}
// 디자이너 물건 그림: 스테이지마다 아틀라스 한 장(atlas_desk/bed/carpet.png)에 모두 들어 있음
// 그림 이름은 "크기폴더/파일이름" 꼴로 적고(예: DESK_ART + "32x32/eraser.png"), 실제로는 아틀라스의 "32x32-eraser" 칸을 잘라 씀
// 아틀라스 칸 위치는 js/data/atlas_frames.js (python tools/build_atlas.py 로 생성)
const ROOM1 = "items/[ IMG ]/room1/";
const DESK_ART = ROOM1 + "desk/";
const BED_ART = ROOM1 + "bed/";
// 게임은 무손실 WebP 를 읽음(PNG 보다 30% 가볍고 화질 같음). 디자이너 PNG 를 바꾸면 python tools/build_atlas.py 로 다시 만듦
const ATLAS_FILES = { desk: ROOM1 + "atlas_desk.webp", bed: ROOM1 + "atlas_bed.webp", carpet: ROOM1 + "atlas_carpet.webp" };
// 스테이지 → 그림 묶음(아틀라스 + 판 그림). 지금 할 스테이지 것만 먼저 읽고 나머지는 게임 중에 뒤에서 읽음
const STAGE_SHEET = { 1: "desk", 2: "bed", 3: "carpet" };
// "items/[ IMG ]/room1/desk/32x32/eraser.png" → { sheet: "desk", frame: "32x32-eraser" } (아틀라스 그림이 아니면 null)
function atlasRef(path) {
  const m = /room1\/(desk|bed|carpet)\/(\d+x\d+)\/(.+)\.png$/.exec(path || "");
  return m ? { sheet: m[1], frame: m[2] + "-" + m[3] } : null;
}
// 게임 텍스처 키 → public/assets 안의 파일 (물건은 js/data/items.js 의 src 로 연결)
// 파일이 없으면 코드로 그린 더미가 나옴 (desk_shelf, bear_mousepad 는 아직 그림 없음)
const ASSET_FILES = {
  board_desk: ROOM1 + "desk/room1_deck.webp",      // 책상 상판 (스테이지 1 바닥)
  board_bed: ROOM1 + "bed/room1_bed.webp",         // 침대 틀 + 시트 (스테이지 2 바닥)
  board_carpet: ROOM1 + "carpet/room1_carpet.webp", // 카펫 (스테이지 3 바닥)
  deco_duvet_cream: BED_ART + "128x128/cream_duvet.png",
  deco_duvet_blue: BED_ART + "128x128/blue_check_duvet.png",
  floor_desk: "rooms/floors/desk_top.png",
  furn_shelf: "rooms/furniture/desk_shelf.png",
  furn_laptop: DESK_ART + "128x128/laptop.png",
  furn_lamp: DESK_ART + "128x128/desk_lamp.png",
  deco_plant: DESK_ART + "128x128/trailing_potted_plant.png",
  deco_mousepad: "rooms/furniture/bear_mousepad.png",
};
// 플레이어 이미지 규격: 몸통·눈 모두 256×256 정사각형, 눈은 몸통 위에 그대로 겹침
// circle = 몸통 원 지름 / 이미지 폭, centerY = 원 중심 높이, eyesY = 눈 중심 높이 (이미지 높이 대비)
const PLAYER_ART = { circle: 0.88, centerY: 0.48, eyesY: 0.486 }; // circle: 털끝 말고 꽉 찬 몸통 기준(실측 반지름 0.44) → 충돌 원과 보이는 몸이 딱 맞음
// 최대 확대 한계: 화면 폭이 이보다 좁아지지 않음 (작은 그림이 크게 늘어나 흐려지는 것 방지)
const MIN_VIEW_CM = 48;
const DEFAULTS = {
  absorbRatio: 0.6,  // L ≤ D × ratio 이면 붙음
  growth: 1.6,       // 물건 부피가 먼지뭉치 부피에 더해지는 배율 (책상 위: 물건이 촘촘해서 방 버전 5.0 → 1.6)
  speed: 1.1,        // 최고 속도 배율
  accel: 1.0,        // 가속 배율
  friction: 1.0,     // 입력 없을 때 감속
  knock: 1.0,        // 최고 속도 대비 이 비율 이상으로 부딪히면 물건이 떨어짐 (1 = 사실상 대시 충돌만)
  pushRatio: 2.0,    // L ≤ D × pushRatio 이면 붙지는 않아도 밀림 (더 크면 납작한 물건은 타고 넘고, 높은 물건은 막힘)
  viewMul: 12,       // 화면 폭 = 지름 × viewMul
  timeLimit: 180,
};
const TUNE_META = [
  ["absorbRatio", "흡수 비율 (L ≤ D×값)", 0.3, 0.9, 0.05, "기획서 기본 0.6"],
  ["growth", "성장 계수", 0.5, 8, 0.1, "높을수록 빨리 커짐"],
  ["speed", "최고 속도", 0.4, 2.5, 0.05, ""],
  ["accel", "가속 · 방향 전환", 0.3, 3, 0.05, "낮을수록 묵직함"],
  ["friction", "미끄러짐 감속", 0.2, 3, 0.05, "낮을수록 오래 미끄러짐"],
  ["knock", "물건 떨어지는 충돌 세기", 0.3, 1.5, 0.05, "최고 속도 대비 비율. 1 이상이면 대시로만"],
  ["viewMul", "화면 폭 (지름 × 값)", 6, 24, 1, "기획서 기본 12"],
  ["timeLimit", "제한 시간(초)", 60, 600, 10, "다시 시작 시 적용"],
];
let CFG = Object.assign({}, DEFAULTS);
let rollMode = "sphere";
let continueAfterGoal = false;
let debugDraw = false;

// 크기 단계 이름은 스테이지마다 다름 (stages.js 의 sizes). 스테이지를 고르면 바뀜
let SIZE_STAGES = [];
