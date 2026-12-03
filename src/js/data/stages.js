// js/data/stages.js — 스테이지 1: 책상 위 / 스테이지 2: 침대 위 (단위 cm, 위쪽 y=0 이 벽·머리맡 쪽)
"use strict";
/* 공통 필드
   w, h: 놀이판 크기 / startD → goal: 시작·목표 지름 / start: 시작 위치
   items: 놓을 물건(items.js) / sizes: 크기 단계 이름 / growthMul: 성장 계수 배율
   board: 바닥 그림. src = 그림에서 놀이판(0,0)~(w,h)에 해당하는 영역 [x, y, 폭, 높이] (그림 px)
   room: 판 밖 바닥 색, wall = 뒤 벽지 그리기 / text: 엔딩 문구 */
/* 배치는 디자이너 참고 그림(items/[ IMG ]/room1/[ reference ]/room1_desk_01)을 따름 */
const STAGE1 = {
  no: 1, key: "stage1", name: "책상 위", w: 160, h: 120, startD: 2, goal: 40, start: [112, 112],
  items: DESK_ITEMS, growthMul: 1,
  sizes: [
    { name: "먼지 톨", min: 0 },
    { name: "먼지 공", min: 3 },
    { name: "책상 구석 덩어리", min: 10 },
    { name: "잡동사니 덩어리", min: 15 },
    { name: "책상의 최강자", min: 25 },
  ],
  board: { tex: "board_desk", src: [15, 161, 994, 660] }, // 그림 속 책상 상판(나무 부분)만 놀이판. 앞쪽 두께·테두리는 판 밖
  room: { floor: 0xd9b8a8, wall: true },
  text: { subj: "책상이", obj: "책상을", clear: "책상 붕괴!", menu: "책상 위 작은 물건부터 굴려 붙이며 커져 보세요!<br>40 cm가 되면 책상이 무너져요." },
  // 바닥 장식 (충돌 없음)
  decor: [
    { tex: "deco_mousepad", x: 128, y: 63, w: 30, h: 27, depth: 0.5 },
  ],
  furniture: [
    // 뒤쪽 책꽂이: 지름 ≤ clearance 면 칸 안으로 들어갈 수 있음. 칸막이(walls)는 항상 충돌
    { id: "shelf", tex: "furn_shelf", kind: "cover", x: 0, y: 0, w: 160, h: 20, clearance: 26, legs: [], legR: 0,
      walls: [[39.25, 0, 1.5, 20], [79.25, 0, 1.5, 20], [119.25, 0, 1.5, 20]],
      extras: [{ tex: "deco_plant", x: 136, y: -6, w: 20, h: 26 }] },
    // 노트북: 40 cm로도 못 먹는 장애물 (높이는 그림 비율에 맞춰 자동 조정)
    { id: "laptop", tex: "furn_laptop", kind: "solid", x: 64, y: 20, w: 52, h: 50 },
    // 스탠드: 받침만 충돌, 팔과 갓은 위에 그려짐 (ax, ay = 그림에서 받침 위치 비율)
    { id: "lamp", tex: "furn_lamp", kind: "solidCircle", x: 16, y: 37, r: 6, art: { w: 40, h: 35.5, ax: 0.26, ay: 0.9 } },
  ],
  zones: {
    start: [[96, 100, 34, 16]],
    small: [[2, 112, 156, 6], [2, 22, 6, 96], [152, 22, 6, 96]],
    corner: [[70, 105, 40, 13]],                       // 필통 뒤 구석
    shelf: [[2, 2, 36, 16], [42, 2, 36, 16], [82, 2, 36, 16], [122, 2, 36, 16]], // 책꽂이 칸
    kbd: [[56, 72, 68, 12], [118, 22, 12, 46], [54, 22, 9, 46]],  // 노트북(키보드) 주변
    memo: [[88, 72, 34, 18]],                          // 메모지 더미
    mid: [[8, 42, 46, 18], [120, 72, 30, 20], [126, 46, 28, 14]],
    any: [[2, 22, 156, 96]],
  },
};

/* 스테이지 2: 침대 위. 디자이너 침대 그림(items/[ IMG ]/room1/bed/room1_bed)의 시트 부분이 놀이판
   배치는 참고 그림 room1_bed_01 을 세로 침대에 맞게 옮김: 위쪽 베개, 가운데 곰인형·잡동사니, 아래 이불·옷 */
const STAGE2 = {
  no: 2, key: "stage2", name: "침대 위", w: 136, h: 190, startD: 5, goal: 80, start: [68, 176],
  items: BED_ITEMS, growthMul: 1,
  sizes: [
    { name: "솜뭉치", min: 0 },
    { name: "베개 밑 덩어리", min: 10 },
    { name: "이불 속 덩어리", min: 20 },
    { name: "인형만 한 먼지", min: 35 },
    { name: "침대의 지배자", min: 55 },
  ],
  board: { tex: "board_bed", src: [222, 92, 581, 808] },
  room: { floor: 0xe6cbbb, wall: false },
  text: { subj: "침대가", obj: "침대를", clear: "침대 붕괴!", menu: "침대 위 보풀부터 굴려 붙이며 커져 보세요!<br>80 cm가 되면 침대가 무너져요." },
  // 이불 두 장 (그림, 충돌 없음 — 위로 굴러다님)
  decor: [
    { tex: "deco_duvet_cream", x: 68, y: 112, w: 128, h: 97, depth: 0.5 },
    { tex: "deco_duvet_blue", x: 68, y: 166, w: 136, h: 53, depth: 0.6 },
  ],
  furniture: [],
  zones: {
    start: [[44, 158, 48, 26]],
    small: [[3, 178, 130, 9], [3, 40, 7, 140], [126, 40, 7, 140]],
    pillow: [[4, 4, 128, 30]],      // 베개 사이
    sheet: [[6, 40, 124, 64]],      // 시트 위쪽 (곰인형·잡동사니)
    quilt: [[6, 104, 124, 80]],     // 이불 위
    any: [[3, 3, 130, 184]],
  },
};
/* 스테이지 3: 카펫 위. 디자이너 카펫 그림(items/[ IMG ]/room1/carpet/room1_carpet)이 놀이판, 바깥은 나무 마루
   배치는 참고 그림 room1_carpet_01 을 따름: 가운데 큰 곰인형, 오른쪽 위 가습기·멀티탭, 왼쪽 과자 봉지·토끼 인형 */
const STAGE3 = {
  no: 3, key: "stage3", name: "카펫 위", w: 200, h: 170, startD: 8, goal: 100, start: [100, 152],
  items: CARPET_ITEMS, growthMul: 1, // 작은 물건 줄이고 큰 물건 늘려서 기본 배율로 (봇 기준 35~52초에 클리어, 0.85 이하면 물건이 모자라 못 깸)
  sizes: [
    { name: "보풀 공", min: 0 },
    { name: "카펫 털뭉치", min: 15 },
    { name: "과자 덩어리", min: 30 },
    { name: "인형 같은 먼지", min: 50 },
    { name: "카펫의 왕", min: 75 },
  ],
  board: { tex: "board_carpet", src: [38, 104, 950, 810] },
  room: { floor: 0xe9c9a3, wall: false },
  text: { subj: "카펫이", obj: "카펫을", clear: "카펫 붕괴!", menu: "" },
  decor: [],
  furniture: [],
  zones: {
    start: [[76, 136, 48, 26]],
    small: [[3, 160, 194, 8], [3, 30, 8, 130], [189, 30, 8, 130]],
    top: [[5, 5, 190, 40]],
    mid: [[5, 45, 190, 70]],
    low: [[5, 115, 190, 50]],
    any: [[3, 3, 194, 164]],
  },
};
const STAGES = [STAGE1, STAGE2, STAGE3];
