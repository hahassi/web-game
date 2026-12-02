// js/data/stages.js — 스테이지 1: 자취생 원룸의 책상 위 (단위 cm, 위쪽 y=0 이 벽에 붙은 쪽)
"use strict";
/* 배치는 디자이너 참고 그림(items/[ IMG ]/room1/[ reference ]/room1_desk_01)을 따름 */
const STAGE1 = {
  name: "책상 위", w: 160, h: 120, startD: 2, goal: 40, start: [112, 112],
  // 바닥 장식 (충돌 없음)
  decor: [
    { tex: "deco_mousepad", x: 128, y: 63, w: 30, h: 27, depth: 0.5 },
  ],
  furniture: [
    // 뒤쪽 책꽂이: 지름 ≤ clearance 면 칸 안으로 들어갈 수 있음. 칸막이(walls)는 항상 충돌
    { id: "shelf", tex: "furn_shelf", kind: "cover", x: 0, y: 0, w: 160, h: 20, clearance: 26, legs: [], legR: 0,
      walls: [[39.25, 0, 1.5, 20], [79.25, 0, 1.5, 20], [119.25, 0, 1.5, 20]],
      extras: [{ tex: "deco_plant", x: 136, y: -6, w: 20, h: 26 }] },
    // 노트북: 40 cm로도 못 먹는 장애물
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
