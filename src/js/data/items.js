// js/data/items.js — 스테이지 1(책상 위) 물건 데이터
"use strict";
/* =====================================================================
   물건 데이터
   - 그림: 디자이너 폴더 public/assets/items/[ IMG ]/room1/desk/{크기}/{id}.png
     크기 폴더가 곧 게임 속 크기 등급: 16 = 1단계 먹이, 32 = 2단계, 64 = 3단계, 128 = 4~5단계
   - L: 긴 변(cm). 흡수 규칙 L ≤ 지름 × 0.6 에 쓰임
   - asp: 그림의 가로/세로 비율(투명 여백 제외). 짧은 변 = L 에서 계산
   - zones: 배치 구역(stages.js) / spots: 정해진 자리 [x, y, 회전]
   - 그림이 없는 물건(지우개 가루 등)은 코드로 그린 더미가 나옴
   ===================================================================== */
// 그림 없는 물건을 코드로 그릴 때 쓰는 파스텔 색 (디자이너 그림 톤에 맞춤)
const MAT = {
  food: "#f3cf9a", hair: "#8a7480", fabric: "#c9b6f0", metal: "#f4dc8c", plastic: "#f6b8c8",
  paper: "#fff1c7", rubber: "#f9c6d3", ceramic: "#efe6fd",
};
const T16 = DESK_ART + "16x16/", T32 = DESK_ART + "32x32/", T64 = DESK_ART + "64x64/", T128 = DESK_ART + "128x128/";
const Z_TINY = ["start", "small", "any", "memo", "corner"];
const Z_SMALL = ["small", "any", "memo", "kbd", "shelf"];
const Z_MID = ["memo", "kbd", "shelf", "mid", "any"];
const Z_BIG = ["mid", "kbd", "shelf", "any"];

// [id, 이름, 설명, L, asp, 재질, 개수, 그림 폴더(없으면 null), 추가 속성]
const ITEM_ROWS = [
  // ── 1단계 먹이 (먼지 톨 1~3 cm) ──
  ["eraser_dust", "지우개 가루", "시험 기간의 흔적이 수북하다.", 0.7, 2.3, "rubber", 90, null, { shape: "blob", zones: ["start", "start", "small", "corner", "kbd", "any"] }],
  ["crumb", "빵부스러기", "공부하며 먹은 야식의 흔적.", 0.8, 1.33, "food", 54, null, { shape: "blob", zones: ["start", "small", "any"] }],
  ["hair", "머리카락", "누구 건지는 묻지 않기로 해요.", 1.6, 10, "hair", 36, null, { shape: "line", zones: ["small", "any", "shelf"] }],
  ["blue_tiny_flower", "파란 꽃 조각", "다이어리 꾸미기의 잔재.", 1.2, 0.93, "paper", 9, T16],
  ["lavender_flower_sticker", "라벤더 꽃 스티커", "뒷면 끈끈이는 이미 다 닳았다.", 1.5, 1, "paper", 7, T16],
  ["lavender_tiny_flower", "보라 꽃 조각", "어디서 떨어졌는지 아무도 모른다.", 1.2, 1, "paper", 9, T16],
  ["orange_tiny_flower", "주황 꽃 조각", "스티커 시트의 마지막 한 장.", 1.2, 0.93, "paper", 9, T16],
  ["yellow_flower_small", "노란 꽃 스티커", "공책에 붙이려다 책상에 붙었다.", 1.5, 1, "paper", 7, T16],
  ["yellow_tiny_flower", "노란 꽃 조각", "작지만 존재감은 확실하다.", 1.2, 1, "paper", 9, T16],
  ["yellow_tiny_star", "별 조각", "반짝이 가루가 아직 묻어 있다.", 1.3, 0.93, "paper", 9, T16],

  // ── 2단계 (먼지 공 3~10 cm): 동전, 클립, 배지, 스티커 ──
  ["coin", "동전", "자판기 앞에서 사라졌던 100원.", 2.2, 1, "metal", 9, null, { shape: "ellipse" }],
  ["bear_badge_cream", "크림 곰 배지", "가방에서 떨어진 줄도 몰랐다.", 3, 1.07, "plastic", 4, T32],
  ["bear_badge_orange", "주황 곰 배지", "세트로 모으는 중이었다.", 3, 1.03, "plastic", 4, T32],
  ["bear_face_badge", "곰 얼굴 배지", "볼 때마다 웃고 있다.", 3, 1, "plastic", 4, T32],
  ["bear_face_charm", "곰 얼굴 참", "고리가 끊어져서 굴러다녔다.", 3.2, 1.03, "plastic", 2, T32],
  ["blue_binder_clip", "파란 집게", "집을 서류는 없고 집게만 남았다.", 3.4, 0.7, "metal", 4, T32],
  ["blue_flower_badge", "파란 꽃 배지", "필통에 달려 있던 그것.", 3, 0.97, "plastic", 2, T32],
  ["blue_flower_sticker", "파란 꽃 스티커", "반쯤 떼어졌다 다시 붙었다.", 2.6, 0.97, "paper", 4, T32],
  ["dark_binder_clip", "검은 집게", "가장 흔하고 가장 자주 사라진다.", 3.4, 0.67, "metal", 4, T32],
  ["green_binder_clip", "초록 집게", "색깔별로 모으면 마음이 편하다.", 3.4, 0.73, "metal", 4, T32],
  ["green_square_sticker", "초록 네모 스티커", "할 일 목록 완료 표시용.", 2.6, 0.83, "paper", 4, T32],
  ["green_stationery_clip", "초록 클립", "서류는 없고 클립만 남았다.", 3.2, 0.73, "metal", 4, T32],
  ["orange_flower_charm", "주황 꽃 참", "열쇠고리에서 탈출했다.", 3.2, 1.03, "plastic", 2, T32],
  ["orange_square_sticker", "주황 네모 스티커", "중요 표시였는데 뭐가 중요했더라.", 2.6, 0.83, "paper", 4, T32],
  ["pink_animal_badge", "분홍 동물 배지", "토끼인지 곰인지 아직도 헷갈린다.", 3, 1.03, "plastic", 2, T32],
  ["pink_flower_badge", "분홍 꽃 배지", "봄 한정판이었다.", 3, 1.07, "plastic", 2, T32],
  ["pink_flower_sticker", "분홍 꽃 스티커", "다꾸의 기본 재료.", 2.6, 1.03, "paper", 4, T32],
  ["pink_small_flower", "분홍 꽃 조각", "누가 여기다 뿌렸나.", 2.2, 1.03, "paper", 4, T32],
  ["pink_tiny_flower", "작은 분홍 꽃", "꽃잎 하나가 살짝 접혔다.", 2.2, 0.97, "paper", 4, T32],
  ["purple_tiny_flower", "작은 보라 꽃", "스티커북에서 혼자 빠져나왔다.", 2.2, 0.97, "paper", 4, T32],
  ["purple_wrapped_candy", "보라 사탕", "포도맛, 아마도.", 3.4, 0.77, "food", 4, T32],
  ["rabbit_face_badge", "토끼 얼굴 배지", "귀가 한쪽만 접혀 있다.", 3, 0.97, "plastic", 2, T32],
  ["rabbit_face_charm", "토끼 얼굴 참", "휴대폰 줄에 달려 있던 것.", 3.2, 1.15, "plastic", 2, T32],
  ["white_animal_badge", "흰 동물 배지", "때 타기 쉬운 색이라 금방 꼬질해졌다.", 3, 1.11, "plastic", 2, T32],
  ["white_animal_charm", "흰 동물 참", "볼수록 정이 간다.", 3.2, 1.11, "plastic", 2, T32],
  ["yellow_animal_badge", "노란 동물 배지", "병아리인지 곰인지.", 3, 1.3, "plastic", 2, T32],
  ["yellow_flower_charm", "노란 꽃 참", "흔들면 딸랑 소리가 났었다.", 3.2, 1, "plastic", 2, T32],
  ["yellow_flower_sticker", "노란 꽃 스티커", "공책 표지 꾸미기용.", 2.6, 0.97, "paper", 4, T32],
  ["yellow_square_sticker", "노란 네모 스티커", "포스트잇 대신 쓰던 것.", 2.6, 0.83, "paper", 4, T32],

  // ── 3단계 (책상 구석 덩어리 10~15 cm): 지우개, 포스트잇, 사탕 봉지, 테이프 ──
  ["patterned_eraser", "무늬 지우개", "모서리만 닳은 새 지우개.", 5.5, 0.93, "rubber", 2, T64],
  ["bow_binder_clip", "리본 집게", "리본이 달려서 아까워 못 쓴다.", 5.5, 1.38, "metal", 1, T64],
  ["yellow_binder_clip", "노란 대형 집게", "시험지 묶음을 집던 큰 집게.", 6, 0.48, "metal", 1, T64],
  ["blue_tape_roll", "파란 테이프", "끝을 찾는 데만 3분 걸린다.", 6, 1.05, "plastic", 1, T64],
  ["pink_tape_roll", "분홍 테이프", "분홍이라서 샀다.", 6, 1.12, "plastic", 1, T64],
  ["blue_washi_tape", "파란 마스킹테이프", "다꾸의 필수품.", 6.5, 1, "paper", 1, T64],
  ["red_wrapped_candy", "빨간 사탕", "딸기맛. 껍질이 바스락거린다.", 6, 1.87, "food", 1, T64],
  ["pink_rabbit_charm", "분홍 토끼 인형", "가방 고리에서 도망쳐 왔다.", 6, 0.95, "fabric", 1, T64],
  ["white_rabbit_charm", "흰 토끼 인형", "보송보송, 먼지와 잘 어울린다.", 6, 1.07, "fabric", 1, T64],
  ["purple_animal_charm", "보라 동물 참", "정체를 알 수 없지만 귀엽다.", 6.5, 1, "fabric", 1, T64],
  ["bear_figurine", "곰 피규어", "랜덤 뽑기에서 나온 두 번째 곰.", 7, 0.76, "plastic", 1, T64],
  ["bear_memo_tilted", "곰 메모지", "삐뚤게 붙여도 귀엽다.", 7.5, 1.02, "paper", 1, T64],
  ["bear_memo_yellow", "노란 곰 메모지", "할 일은 적었는데 하지는 않았다.", 7.5, 0.97, "paper", 1, T64],
  ["bear_sticky_note_pad", "곰 포스트잇", "한 장 떼면 곰이 하나 줄어든다.", 7.5, 1.05, "paper", 1, T64],
  ["pink_memo_pad", "분홍 메모장", "첫 장에만 글씨가 있다.", 7.5, 1, "paper", 1, T64],
  ["rabbit_memo_pink", "토끼 메모지", "귀 부분에 중요한 걸 적는다.", 7.5, 0.84, "paper", 1, T64],
  ["pink_square_case", "분홍 소품함", "열어 보면 머리끈이 가득.", 7.5, 1, "plastic", 1, T64],
  ["mini_bottle", "작은 물병", "물은 반쯤 남았다.", 7.5, 0.41, "plastic", 1, T64],
  ["decorated_memo_pad", "꾸민 메모장", "꾸미느라 정작 메모는 못 했다.", 8, 0.67, "paper", 1, T64],
  ["yellow_memo_stack", "노란 메모 묶음", "다 쓴 줄 알았는데 아직 많다.", 8, 0.67, "paper", 1, T64],
  ["tower_photo_small", "야경 사진", "여행 가서 찍은 타워 사진.", 8, 0.98, "paper", 1, T64],
  ["tower_polaroid_01", "폴라로이드 1", "그날 노을이 참 예뻤다.", 8.5, 0.9, "paper", 1, T64],
  ["tower_polaroid_02", "폴라로이드 2", "조금 흔들렸지만 마음에 든다.", 8.5, 0.72, "paper", 1, T64],
  ["tower_polaroid_03", "폴라로이드 3", "같은 타워, 다른 하늘.", 8.5, 0.84, "paper", 1, T64],
  ["tower_polaroid_05", "폴라로이드 5", "4번은 어디 갔을까.", 8.5, 0.9, "paper", 1, T64],

  // ── 4단계 (잡동사니 덩어리 15~25 cm): 펜, 머그컵, 마우스 ──
  ["pink_mouse", "분홍 마우스", "곰돌이 마우스패드 위가 제자리.", 9.5, 0.94, "plastic", 1, T128, { spots: [[128, 62, 0]] }],
  ["green_glue_stick", "딱풀", "뚜껑을 안 닫아서 굳었다.", 10, 0.58, "plastic", 1, T128, { spots: [[148, 84, 0.1]] }],
  ["blue_stationery_case", "파란 연필 케이스", "샤프심이 달그락거린다.", 11, 0.47, "plastic", 1, T64, { zones: Z_BIG }],
  ["purple_scrunchie", "보라 곱창 머리끈", "손목에 차고 있다가 벗어 둔 것.", 11, 1.07, "fabric", 1, T128, { spots: [[34, 108, 0]] }],
  ["black_cable", "충전 케이블", "정작 필요할 때는 안 보인다.", 12, 2.32, "plastic", 1, T64, { zones: Z_BIG }],
  ["pink_rectangular_case", "분홍 미니 필통", "작은 필통. 큰 필통은 따로 있다.", 12, 1.87, "plastic", 1, T64, { zones: Z_BIG }],
  ["hand_cream", "핸드크림", "공부 시작 전 의식.", 12, 0.52, "plastic", 1, T128, { spots: [[48, 104, 0.15]] }],
  ["rabbit_stand", "토끼 휴대폰 거치대", "휴대폰은 없고 거치대만 남았다.", 12, 0.5, "plastic", 1, T128, { spots: [[124, 50, 0]] }],
  ["coffee_mug", "곰 머그컵", "바닥에 커피가 조금 남아 있다.", 12, 1.25, "ceramic", 1, T128, { spots: [[34, 50, 0]] }],
  ["yellow_pencil", "노란 연필", "끝을 너무 씹었다.", 13, 1.71, "plastic", 2, T64, { zones: Z_BIG }],
  ["gold_pen", "금색 펜", "선물받고 아까워서 한 번도 안 썼다.", 13, 0.53, "metal", 1, T64, { zones: Z_BIG }],
  ["pink_pen", "분홍 볼펜", "제일 잘 써지는 펜은 늘 사라진다.", 14, 1.49, "plastic", 1, T128, { spots: [[64, 108, 0]] }],

  // ── 5단계 (책상의 최강자 25~40 cm): 필통, 공책, 작은 인형 ──
  ["alarm_clock", "곰 알람시계", "알람을 끄고 다시 잤다.", 16, 1.02, "plastic", 1, T128, { spots: [[148, 36, 0]] }],
  ["rabbit_figurine", "토끼 피규어", "책상의 수호신.", 16, 0.53, "plastic", 1, T128, { spots: [[59, 52, 0]] }],
  ["iced_coffee", "아이스 아메리카노", "얼음이 다 녹았다.", 17, 0.62, "plastic", 1, T128, { spots: [[131, 34, 0]] }],
  ["pen_holder", "곰 연필꽂이", "펜이 너무 많이 꽂혀 있다.", 17, 0.54, "ceramic", 1, T128, { spots: [[50, 31, 0]] }],
  ["potted_plant", "작은 화분", "물 주는 걸 자주 잊는다.", 18, 0.67, "ceramic", 1, T128, { spots: [[33, 29, 0]] }],
  ["tower_photo_landscape", "타워 사진 액자", "언젠가 또 가고 싶은 곳.", 18, 1.22, "paper", 1, T128, { spots: [[35, 72, -0.1]] }],
  ["rabbit_lunchbox", "토끼 도시락통", "점심은 이미 먹었다.", 20, 1.32, "plastic", 1, T128, { spots: [[142, 104, 0]] }],
  ["pink_pencil_case", "분홍 줄무늬 필통", "펜이 가득 들어 있어 묵직하다.", 22, 1.84, "fabric", 1, T128, { spots: [[88, 98, 0.05]] }],
  ["purple_book", "GOOD THINGS 책", "좋은 일만 적는 책. 아직 반도 안 찼다.", 23, 0.98, "paper", 1, T128, { spots: [[14, 66, 0]] }],
  ["open_notebook", "펼친 공책", "개미가 줄지어 지나가는 중.", 24, 1.29, "paper", 1, T128, { spots: [[54, 85, 0.05]] }],
  ["handheld_console", "보라 게임기", "공부하다 딱 한 판만.", 24, 1.78, "plastic", 1, T128, { spots: [[21, 95, -0.1]] }],

  // ── 숨은 보물 3개 ──
  ["ring", "잃어버린 반지", "세면대 앞에서 사라졌던 그 반지!", 2, 1, "metal", 1, null, { shape: "ellipse", emoji: "💍", rare: true, spots: [[6, 7, 0]] }],
  ["earbuds_case", "무선 이어폰 케이스", "이어폰은 귀에, 케이스는 여기에.", 6.5, 1.05, "plastic", 1, T64, { rare: true, spots: [[100, 9, 0]] }],
  ["star_keychain", "별 키링", "필통 뒤에 숨어 있던 소원 별.", 7, 1.05, "metal", 1, T64, { rare: true, spots: [[84, 113, 0.3]] }],
];

const FLAT_IDS = ["hair", "yellow_pencil", "gold_pen", "pink_pen", "black_cable", "purple_scrunchie", "blue_washi_tape"];
const ITEMS = ITEM_ROWS.map(([id, name, desc, L, asp, mat, count, dir, extra]) => {
  const w = asp >= 1 ? L : L * asp, h = asp >= 1 ? L / asp : L;
  const def = { id, name, desc, L, w: +w.toFixed(2), h: +h.toFixed(2), mat, count, shape: "rect", art: !!dir, ...extra };
  if (dir) def.src = dir + id + ".png";
  if (!def.zones) def.zones = L < 2 ? Z_TINY : L < 5 ? Z_SMALL : Z_MID;
  // 납작한 물건: 아직 못 먹는 크기여도 길을 막지 않고 위로 굴러 지나감 (높이 있는 물건만 장애물)
  def.flat = (mat === "paper" && id !== "purple_book") || FLAT_IDS.includes(id);
  return def;
});
const ITEM_BY_ID = Object.fromEntries(ITEMS.map(i => [i.id, i]));
