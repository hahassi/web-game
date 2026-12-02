// js/data/items.js — 방 1 물건 데이터 (id = 에셋 파일명)
"use strict";
/* =====================================================================
   data/items.json — id는 public/assets/items/room1/{id}.png 와 같음
   w,h: cm / zones: 배치 구역 / count: 방 1 배치 수
   ===================================================================== */
const MAT = {
  food: "#d9b98c", hair: "#5e544b", fabric: "#a9bfd8", metal: "#c9c9cf", plastic: "#e98a7e",
  paper: "#efdcae", rubber: "#f0a9b6", ceramic: "#e4e1f2",
};
const ITEMS = [
  { id: "crumb", name: "빵부스러기", desc: "어젯밤 야식의 흔적.", w: 0.8, h: 0.6, mat: "food", shape: "blob", count: 110, zones: ["start", "start", "small", "any"] },
  { id: "hair", name: "머리카락", desc: "누구 건지는 묻지 않기로 해요.", w: 1.6, h: 0.15, mat: "hair", shape: "line", count: 60, zones: ["start", "small", "any"] },
  { id: "thread", name: "실밥", desc: "니트 소매가 조금씩 짧아지는 이유.", w: 1.2, h: 0.25, mat: "fabric", shape: "line", count: 60, zones: ["start", "small", "any"] },
  { id: "coin", name: "동전", desc: "자판기 앞에서 사라졌던 100원.", w: 2.2, h: 2.2, mat: "metal", shape: "ellipse", emoji: "🪙", count: 36, zones: ["small", "any", "under"] },
  { id: "clip", name: "클립", desc: "서류는 없고 클립만 남았다.", w: 3, h: 1, mat: "metal", shape: "rect", emoji: "📎", count: 22, zones: ["small", "any"] },
  { id: "bottle_cap", name: "병뚜껑", desc: "탄산은 진작 빠졌다.", w: 3, h: 3, mat: "plastic", shape: "ellipse", count: 16, zones: ["small", "any"] },
  { id: "lego", name: "레고 블록", desc: "맨발로 밟기 전에 찾아서 다행이다.", w: 3.2, h: 1.6, mat: "plastic", shape: "rect", emoji: "🧱", count: 30, zones: ["small", "any", "under"] },
  { id: "eraser", name: "지우개", desc: "모서리만 닳은 새 지우개.", w: 5, h: 2.5, mat: "rubber", shape: "rect", count: 14, zones: ["any", "under"] },
  { id: "candy_wrapper", name: "사탕 껍질", desc: "알맹이는 이미 없다.", w: 5, h: 3, mat: "paper", shape: "rect", emoji: "🍬", count: 16, zones: ["any", "under"] },
  { id: "pen", name: "볼펜", desc: "뚜껑은 따로 어딘가 굴러다닌다.", w: 14, h: 1.2, mat: "plastic", shape: "rect", count: 14, zones: ["any", "under"] },
  { id: "cup", name: "컵", desc: "바닥에 커피 자국이 동그랗게.", w: 9, h: 9, mat: "ceramic", shape: "ellipse", emoji: "☕", count: 12, zones: ["mid", "any"] },
  { id: "remote", name: "리모컨", desc: "소파 틈이 아니라 여기 있었네.", w: 18, h: 5, mat: "plastic", shape: "rect", count: 8, zones: ["mid"] },
  { id: "comic_book", name: "만화책", desc: "대여점 반납일이 지났다.", w: 18, h: 13, mat: "paper", shape: "rect", emoji: "📕", count: 8, zones: ["mid", "big"] },
  { id: "snack_bag", name: "과자 봉지", desc: "질소만 남았다.", w: 20, h: 14, mat: "paper", shape: "rect", emoji: "🍿", count: 8, zones: ["mid", "big"] },
  { id: "tissue_box", name: "휴지 상자", desc: "마지막 한 장은 아무도 안 뽑는다.", w: 24, h: 12, mat: "paper", shape: "rect", emoji: "🧻", count: 4, zones: ["big"] },
  { id: "sock", name: "잃어버린 양말 한 짝", desc: "나머지 한 짝은 어디에?", w: 25, h: 10, mat: "fabric", shape: "rect", emoji: "🧦", count: 8, zones: ["big", "mid"] },
  { id: "slipper", name: "슬리퍼", desc: "왼쪽만 자꾸 사라진다.", w: 28, h: 11, mat: "rubber", shape: "rect", emoji: "🩴", count: 4, zones: ["big"] },
  { id: "backpack", name: "가방", desc: "지난 학기 프린트가 아직 들어 있다.", w: 40, h: 30, mat: "fabric", shape: "rect", emoji: "🎒", count: 2, zones: ["big"] },
  { id: "cushion", name: "쿠션", desc: "등받이 역할은 은퇴했다.", w: 45, h: 45, mat: "fabric", shape: "rect", count: 3, zones: ["big"] },
  { id: "ring", name: "잃어버린 반지", desc: "세면대 앞에서 사라졌던 그 반지!", w: 2, h: 2, mat: "metal", shape: "ellipse", emoji: "💍", rare: true, count: 1, spot: [24, 96] },
  { id: "battery", name: "리모컨 배터리", desc: "리모컨이 안 되던 진짜 이유.", w: 5, h: 1.4, mat: "metal", shape: "rect", emoji: "🔋", rare: true, count: 1, spot: [378, 58] },
  { id: "earphone", name: "무선 이어폰 한쪽", desc: "남은 한쪽이 드디어 쓸모를 찾았다.", w: 3, h: 2, mat: "plastic", shape: "ellipse", emoji: "🎧", rare: true, count: 1, spot: [330, 290] },
];
const ITEM_BY_ID = Object.fromEntries(ITEMS.map(i => [i.id, i]));
