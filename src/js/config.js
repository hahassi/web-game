// js/config.js — 튜닝 상수 · 에셋 경로 · 크기 단계
"use strict";
/* =====================================================================
   config — 튜닝 상수 (` 키 튜닝 패널과 연결)
   ===================================================================== */
const S = 10; // 1cm = 10 world px (에셋 규격과 동일)
// 디자이너 에셋 위치. 저장소의 public/assets 를 그대로 읽으므로, 같은 파일명으로 덮어쓰면 바로 반영됨
const ASSET_BASE = "public/assets/";
const ASSET_VER = Date.now(); // 열 때마다 새 값 → 캐시된 옛 이미지 대신 최신 파일을 읽음
// 에셋 주소: 서버로 열면 public/assets 파일, 더블클릭(file://)으로 열면 embedded_assets.js 에 담긴 데이터
function assetUrl(path) {
  const emb = window.EMBEDDED_ASSETS;
  if (location.protocol === "file:" && emb && emb[path]) return emb[path];
  return encodeURI(ASSET_BASE + path) + "?v=" + ASSET_VER;
}
// 디자이너 책상 이미지 폴더 (크기 폴더: 16x16 / 32x32 / 64x64 / 128x128)
const DESK_ART = "items/[ IMG ]/room1/desk/";
const BED_ART = "items/[ IMG ]/room1/bed/";
const BOARD_ART = "rooms/furniture/[ reference ]/";
// 게임 텍스처 키 → public/assets 안의 파일 (물건은 js/data/items.js 의 src 로 연결)
// 파일이 없으면 코드로 그린 더미가 나옴 (desk_shelf, bear_mousepad 는 아직 그림 없음)
const ASSET_FILES = {
  board_desk: BOARD_ART + "room1_deck.png",  // 책상 상판 (스테이지 1 바닥)
  board_bed: BOARD_ART + "room1_bed.png",    // 침대 틀 + 시트 (스테이지 2 바닥)
  board_carpet: BOARD_ART + "room1_carpet.png", // 카펫 (스테이지 3 바닥)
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
