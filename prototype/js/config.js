// js/config.js — 튜닝 상수 · 에셋 경로 · 크기 단계
"use strict";
/* =====================================================================
   config — 튜닝 상수 (` 키 튜닝 패널과 연결)
   ===================================================================== */
const S = 10; // 1cm = 10 world px (에셋 규격과 동일)
// 디자이너 에셋 위치. 저장소의 public/assets 를 그대로 읽으므로, 같은 파일명으로 덮어쓰면 바로 반영됨
const ASSET_BASE = "../public/assets/";
// 플레이어 이미지 규격: 몸통·눈 모두 256×256 정사각형, 눈은 몸통 위에 그대로 겹침
// circle = 몸통 원 지름 / 이미지 폭, centerY = 원 중심 높이, eyesY = 눈 중심 높이 (이미지 높이 대비)
const PLAYER_ART = { circle: 0.95, centerY: 0.48, eyesY: 0.486 };
const DEFAULTS = {
  absorbRatio: 0.6,  // L ≤ D × ratio 이면 붙음
  growth: 5.0,       // 물건 부피가 먼지뭉치 부피에 더해지는 배율
  speed: 1.1,        // 최고 속도 배율
  accel: 1.0,        // 가속 배율
  friction: 1.0,     // 입력 없을 때 감속
  knock: 1.0,        // 최고 속도 대비 이 비율 이상으로 부딪히면 물건이 떨어짐 (1 = 사실상 대시 충돌만)
  pushRatio: 1.6,    // L ≤ D × pushRatio 이면 붙지는 않아도 밀림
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

const SIZE_STAGES = [
  { name: "먼지 톨", min: 0 },
  { name: "먼지 공", min: 3 },
  { name: "잡동사니 덩어리", min: 10 },
  { name: "방구석 괴물", min: 30 },
  { name: "방 먹는 덩어리", min: 80 },
];
