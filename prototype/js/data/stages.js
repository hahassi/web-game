// js/data/stages.js — 방 1 지형 · 가구 · 배치 구역
"use strict";
/* data/stages.json — 방 1: 자취생 원룸 (cm) */
const ROOM1 = {
  name: "자취생 원룸", w: 400, h: 300, startD: 2, goal: 40, start: [200, 262],
  door: { y: 120, h: 60 }, // 오른쪽 벽의 문 (엔딩 때 열림)
  floors: [
    { tex: "floor_carpet", x: 120, y: 130, w: 180, h: 125 },
    { tex: "floor_tile", x: 300, y: 200, w: 100, h: 100 },
  ],
  furniture: [
    // cover: 밑으로 지나갈 수 있음(지름 ≤ clearance). 다리는 항상 충돌
    { id: "bed", name: "침대", kind: "cover", x: 10, y: 10, w: 200, h: 100, clearance: 25, legR: 4 },
    { id: "desk", name: "책상", kind: "cover", x: 270, y: 10, w: 120, h: 60, clearance: 70, legR: 2.5 },
    { id: "desk_chair", name: "책상 의자", kind: "solidCircle", x: 330, y: 105, r: 21 },
    // 벽에 붙여서 몸이 끼는 좁은 틈이 생기지 않게 함
    { id: "wardrobe", name: "옷장", kind: "solid", x: 0, y: 200, w: 60, h: 100 },
    { id: "mini_fridge", name: "미니 냉장고", kind: "solid", x: 350, y: 250, w: 50, h: 50 },
  ],
  zones: {
    start: [[150, 225, 100, 70]],
    small: [[4, 4, 396, 14], [4, 4, 14, 296], [382, 4, 14, 296], [4, 282, 396, 14]],
    under: [[14, 14, 192, 92], [274, 14, 112, 52]],
    any: [[4, 4, 392, 292]],
    mid: [[20, 115, 360, 80], [80, 200, 260, 90]],
    big: [[125, 135, 170, 115]],
  },
};
