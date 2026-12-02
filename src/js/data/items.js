// js/data/items.js — 스테이지 1(책상 위)·2(침대 위) 물건 데이터
"use strict";
/* =====================================================================
   물건 데이터
   - 그림: 디자이너 폴더 public/assets/items/[ IMG ]/room1/{desk,bed}/{크기}/{id}.png
     크기 폴더가 곧 게임 속 크기 등급: 16 = 1단계 먹이, 32 = 2단계, 64 = 3단계, 128 = 4~5단계
   - L: 긴 변(cm). 흡수 규칙 L ≤ 지름 × 0.6 에 쓰임
   - asp: 가로/세로 비율. 그림이 있으면 불러온 그림의 실제 비율로 다시 맞춤(placeholder.js) → 충돌 상자가 그림에 딱 맞음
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
const DESK_ROWS = [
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
// rows → 물건 정의. prefix: 스테이지끼리 id 가 겹치지 않게 붙임 (그림 파일 이름은 그대로)
function buildItems(rows, prefix, zoneFor, isFlat) {
  return rows.map(([file, name, desc, L, asp, mat, count, dir, extra]) => {
    const id = prefix + file, w = asp >= 1 ? L : L * asp, h = asp >= 1 ? L / asp : L;
    const def = { id, name, desc, L, w: +w.toFixed(2), h: +h.toFixed(2), mat, count, shape: "rect", art: !!dir, ...extra };
    if (dir) def.src = dir + file + ".png";
    if (!def.zones) def.zones = zoneFor(L);
    // 납작한 물건: 아직 못 먹는 크기여도 길을 막지 않고 위로 굴러 지나감 (높이 있는 물건만 장애물)
    def.flat = isFlat(file, mat, extra || {});
    return def;
  });
}
const DESK_ITEMS = buildItems(DESK_ROWS, "", (L) => L < 2 ? Z_TINY : L < 5 ? Z_SMALL : Z_MID,
  (id, mat) => (mat === "paper" && id !== "purple_book") || FLAT_IDS.includes(id));

/* ── 스테이지 2: 침대 위 (5 → 80 cm). 그림: room1/bed/{크기}/ ── */
const B16 = BED_ART + "16x16/", B32 = BED_ART + "32x32/", B64 = BED_ART + "64x64/", B128 = BED_ART + "128x128/";
const BZ_TINY = ["start", "start", "small", "sheet", "quilt", "any"];
const BZ_SMALL = ["small", "sheet", "quilt", "pillow", "any"];
const BZ_MID = ["sheet", "quilt", "pillow", "any"];
const BZ_BIG = ["sheet", "quilt", "any"];
const BED_ROWS = [
  // ── 1단계 (솜뭉치 5~10 cm) ──
  ["lint", "이불 보풀", "털어도 털어도 계속 나온다.", 1.1, 1.3, "fabric", 110, null, { shape: "blob" }],
  ["crumb", "과자 부스러기", "침대에서 과자 먹지 말랬잖아.", 0.9, 1.33, "food", 70, null, { shape: "blob" }],
  ["hair", "머리카락", "베개 위에 제일 많다.", 1.8, 10, "hair", 40, null, { shape: "line", flat: true }],
  ["mini_pink_bow", "미니 리본", "머리핀에서 떨어진 작은 리본.", 2.4, 1.56, "fabric", 26, B16],
  ["mini_pink_candy", "미니 사탕", "주머니에서 굴러 나왔다.", 2.4, 1.4, "food", 26, B16],
  // ── 2단계 (베개 밑 덩어리 10~20 cm) ──
  ["earbud_left", "이어폰 왼쪽", "오른쪽은 어디 갔지?", 3.2, 0.63, "plastic", 3, B32],
  ["mini_yellow_candy", "노란 사탕", "레몬맛 사탕.", 3.5, 1.67, "food", 8, B32],
  ["green_wrapped_candy", "초록 사탕", "포장지가 바스락.", 4, 0.97, "food", 7, B32],
  ["pink_wrapped_candy", "분홍 사탕", "딸기맛이 제일 맛있다.", 4.5, 1.5, "food", 7, B32],
  ["purple_bear_charm", "보라 곰 참", "가방에서 떨어졌다.", 4.5, 0.97, "plastic", 5, B32],
  ["pink_bear_charm", "분홍 곰 참", "보라 곰이랑 세트.", 4.5, 0.9, "plastic", 5, B32],
  ["pink_hair_clip", "분홍 똑딱핀", "앞머리 고정용.", 4.5, 0.93, "plastic", 6, B32],
  ["pink_check_bow", "체크 리본", "머리끈에 달려 있던 리본.", 5, 1.25, "fabric", 5, B32],
  ["crumpled_tissue", "구겨진 휴지", "코 푼 거 아님. 아마도.", 6, 0.93, "paper", 6, B32],
  ["pink_hair_clip_large", "큰 분홍 핀", "자기 전에 빼 둔 핀.", 6.5, 1.03, "plastic", 4, B32],
  ["white_square_pouch", "흰 동전 지갑", "안에 100원이 들어 있다.", 7, 1.07, "fabric", 3, B32],
  // ── 3단계 (이불 속 덩어리 20~35 cm) ──
  ["bunny_face_charm", "토끼 얼굴 참", "휴대폰 고리에서 떨어졌다.", 7, 0.83, "plastic", 2, B64],
  ["bear_square_compact", "곰 콤팩트", "거울이 달린 작은 팩트.", 8, 1.12, "plastic", 2, B64],
  ["pink_lipstick", "분홍 립스틱", "뚜껑은 따로 굴러다닌다.", 8, 0.76, "plastic", 2, B64],
  ["yellow_wrapped_candy", "큰 노란 사탕", "아껴 먹으려고 숨겨 둔 것.", 8, 1.49, "food", 2, B64],
  ["pink_bunny_tube", "토끼 핸드크림", "자기 전에 꼭 바른다.", 9, 0.64, "plastic", 2, B64],
  ["yellow_claw_clip", "노란 집게핀", "머리 감고 대충 꽂는 핀.", 9, 1.35, "plastic", 2, B64],
  ["pink_scrunchie", "분홍 곱창밴드", "손목에 차고 잤다.", 9, 0.98, "fabric", 2, B64, { flat: true }],
  ["purple_scrunchie", "보라 곱창밴드", "어느새 두 개가 됐다.", 9, 1.18, "fabric", 2, B64, { flat: true }],
  ["blue_check_scrunchie", "체크 곱창밴드", "세 개째 발견.", 9, 1.07, "fabric", 2, B64, { flat: true }],
  ["blue_square_case", "파란 소품함", "열면 귀걸이가 가득.", 10, 0.98, "plastic", 1, B64],
  ["lavender_square_case", "보라 소품함", "열쇠고리 보관함.", 10, 0.91, "plastic", 1, B64],
  ["flower_picture", "꽃 사진", "폴라로이드 한 장.", 10, 0.88, "paper", 2, B64],
  ["bear_square_pouch", "곰 네모 파우치", "충전기를 넣어 둔 파우치.", 12, 0.93, "fabric", 1, B64],
  ["white_rounded_pouch", "흰 파우치", "화장품이 들어 있다.", 13, 1.32, "fabric", 1, B64],
  ["bear_face_pouch", "곰 얼굴 파우치", "귀가 달린 파우치.", 14, 1.29, "fabric", 1, B64],
  ["bear_zip_pouch", "곰 지퍼 파우치", "지퍼가 반쯤 열려 있다.", 14, 1.18, "fabric", 1, B64],
  ["lavender_rectangular_case", "보라 필통", "침대에서 공부하려 했다.", 14, 1.53, "plastic", 1, B64],
  ["pink_rectangular_case", "분홍 안경집", "안경은 쓰고 잠들었다.", 14, 1.53, "plastic", 1, B64],
  ["coiled_cable", "충전 케이블", "침대 머리맡의 필수품.", 14, 2, "plastic", 1, B64, { flat: true }],
  ["black_smartphone", "검은 휴대폰", "알람이 다섯 개 맞춰져 있다.", 15, 0.79, "plastic", 1, B64],
  ["pink_flower_phone", "꽃 휴대폰", "꽃무늬 케이스.", 15, 0.78, "plastic", 1, B64],
  ["purple_phone", "보라 휴대폰", "배터리 3%.", 15, 0.81, "plastic", 1, B64],
  ["pink_slim_case", "분홍 슬림 케이스", "볼펜 하나 들어가는 크기.", 15, 0.43, "plastic", 1, B64],
  ["pink_phone_with_charm", "참 달린 휴대폰", "참이 휴대폰보다 무겁다.", 16, 0.93, "plastic", 1, B64],
  ["pink_bear_face_cushion", "곰 미니 쿠션", "손바닥만 한 쿠션.", 16, 1.45, "fabric", 1, B64],
  ["yellow_check_folded_cloth", "노란 체크 손수건", "곱게 개어 두었다.", 16, 1.04, "fabric", 1, B64, { flat: true }],
  ["bear_notebook", "곰 수첩", "일기장. 열어 보지 마세요.", 18, 0.79, "paper", 1, B64],
  // ── 4단계 (인형만 한 먼지 35~55 cm) ──
  ["bear_power_bank_cream", "크림 곰 보조배터리", "충전하다 같이 잠들었다.", 14, 0.65, "plastic", 1, B128, { zones: BZ_BIG }],
  ["bear_power_bank_peach", "복숭아 곰 보조배터리", "두 개 있으면 마음이 든든하다.", 14, 0.57, "plastic", 1, B128, { zones: BZ_BIG }],
  ["bear_pen", "곰 볼펜", "누워서 쓰면 잉크가 안 나온다.", 15, 0.92, "plastic", 1, B128, { zones: BZ_BIG, flat: true }],
  ["pink_calculator", "분홍 계산기", "용돈 계산 중이었다.", 17, 0.68, "plastic", 1, B128, { zones: BZ_BIG }],
  ["pink_snack_box", "과자 상자", "반쯤 남은 막대 과자.", 20, 0.79, "paper", 1, B128, { zones: BZ_BIG }],
  ["bear_hand_mirror", "곰 손거울", "자기 전에 한 번 더 본다.", 22, 0.66, "plastic", 1, B128, { zones: BZ_BIG }],
  ["headphones", "헤드폰", "음악 듣다 잠든 흔적.", 22, 0.89, "plastic", 1, B128, { zones: BZ_BIG }],
  ["pink_bunny_sleep_mask", "토끼 수면 안대", "아침에 보면 늘 이마에 있다.", 22, 1.78, "fabric", 1, B128, { zones: BZ_BIG, flat: true }],
  ["pink_check_pencil_case", "체크 필통", "펜이 가득해서 무겁다.", 24, 1.84, "fabric", 1, B128, { zones: BZ_BIG }],
  ["water_bottle_tilted", "누운 물병", "뚜껑은 잘 닫혀 있다. 다행히.", 24, 0.41, "plastic", 1, B128, { zones: BZ_BIG }],
  ["water_bottle_upright", "물병", "자다 깨서 마시는 물.", 24, 0.44, "plastic", 1, B128, { zones: BZ_BIG }],
  ["honey_snack_bag", "꿀 과자 봉지", "부스러기의 원흉.", 26, 1.09, "paper", 1, B128, { zones: BZ_BIG }],
  ["purple_bunny_notebook", "토끼 공책", "엎어 놓고 잠들었다.", 26, 0.87, "paper", 1, B128, { zones: BZ_BIG, flat: true }],
  ["notebook_stack", "공책 더미", "시험 기간의 흔적.", 28, 0.91, "paper", 1, B128, { zones: BZ_BIG }],
  ["pink_check_folded_cloth", "분홍 체크 잠옷", "곱게 개어 놓았다.", 30, 0.9, "fabric", 1, B128, { spots: [[112, 150, 0.1]], flat: true }],
  ["white_folded_clothing", "흰 티셔츠", "내일 입을 옷.", 32, 0.82, "fabric", 1, B128, { spots: [[26, 172, -0.1]], flat: true }],
  ["bunny_face_cushion", "토끼 얼굴 쿠션", "베개 옆 단짝.", 32, 0.93, "fabric", 1, B128, { spots: [[108, 82, 0.15]], flat: true }],
  ["navy_folded_clothing", "남색 후드티", "개긴 했는데 넣지는 않았다.", 34, 0.94, "fabric", 1, B128, { spots: [[62, 168, 0.05]], flat: true }],
  // ── 5단계 (침대의 지배자 55~80 cm) ──
  ["rabbit_shaped_pillow", "토끼 베개", "귀가 베개보다 길다.", 40, 1.23, "fabric", 1, B128, { spots: [[24, 92, 0.2]], flat: true }],
  ["teddy_bear", "곰인형", "매일 밤 같이 자는 곰.", 42, 0.78, "fabric", 1, B128, { spots: [[68, 58, 0]] }],
  ["snack_tote_bag", "과자 에코백", "편의점에서 사 온 간식 가득.", 44, 1.08, "fabric", 1, B128, { spots: [[30, 132, -0.15]] }],
  ["pillow_pink_flower", "꽃무늬 쿠션", "등받이용 쿠션.", 40, 1.18, "fabric", 1, B128, { spots: [[110, 46, -0.2]], flat: true }],
  ["cream_folded_blanket", "크림 담요", "발끝에 개어 둔 담요.", 46, 1.9, "fabric", 1, B128, { spots: [[100, 176, 0]], flat: true }],
  ["floral_bolster", "꽃무늬 바디필로우", "안고 자는 긴 베개.", 48, 0.27, "fabric", 1, B128, { spots: [[126, 118, 0]], flat: true }],
  ["pillow_navy", "남색 베개", "푹 꺼진 베개.", 46, 1.29, "fabric", 1, B128, { spots: [[36, 40, 0.25]], flat: true }],
  ["pillow_lavender", "라벤더 베개", "라벤더 향이 난다.", 46, 1.23, "fabric", 1, B128, { spots: [[25, 17, 0]], flat: true }],
  ["pillow_lilac", "연보라 베개", "제일 폭신한 베개.", 46, 1.21, "fabric", 1, B128, { spots: [[68, 15, 0]], flat: true }],
  ["pillow_blue", "하늘 베개", "여름용 시원한 베개.", 46, 1.27, "fabric", 1, B128, { spots: [[111, 17, 0]], flat: true }],
  // ── 숨은 보물 3개 (베개 밑·구석) ──
  ["earbud_right", "이어폰 오른쪽", "드디어 찾았다! 한 짝만 남은 이어폰.", 3.2, 0.63, "plastic", 1, B32, { rare: true, spots: [[64, 20, 0.4]] }],
  ["crescent_moon_charm", "초승달 참", "꿈속에서 떨어진 달 조각.", 4, 1.07, "metal", 1, B32, { rare: true, spots: [[131, 186, 0]] }],
  ["bear_keychain", "곰 열쇠고리", "집 열쇠가 달려 있다! 큰일 날 뻔.", 5, 0.63, "metal", 1, B32, { rare: true, spots: [[6, 120, 0.3]] }],
];
const BED_ITEMS = buildItems(BED_ROWS, "bed_", (L) => L < 3 ? BZ_TINY : L < 7 ? BZ_SMALL : BZ_MID,
  (id, mat, extra) => !!extra.flat || (mat === "paper" && !["notebook_stack", "pink_snack_box", "honey_snack_bag", "bear_notebook"].includes(id)));
/* ── 스테이지 3: 카펫 위 (8 → 100 cm). 그림: room1/carpet/{크기}/ ── */
const CARPET_ART = "items/[ IMG ]/room1/carpet/";
const C16 = CARPET_ART + "16x16/", C32 = CARPET_ART + "32x32/", C64 = CARPET_ART + "64x64/", C128 = CARPET_ART + "128x128/";
const CZ_TINY = ["start", "start", "small", "top", "mid", "low", "any"];
const CZ_SMALL = ["small", "top", "mid", "low", "any"];
const CZ_MID = ["top", "mid", "low", "any"];
const CARPET_ROWS = [
  // ── 1단계 (보풀 공 8~15 cm) ──
  ["fluff", "카펫 털", "청소기를 돌린 지 오래됐다.", 1.3, 1.3, "fabric", 120, null, { shape: "blob" }],
  ["crumb", "과자 부스러기", "감자칩의 흔적.", 1.1, 1.33, "food", 70, null, { shape: "blob" }],
  ["hair", "머리카락", "카펫 털 사이에 꼭 끼어 있다.", 2.2, 10, "hair", 40, null, { shape: "line", flat: true }],
  ["blue_star_sticker_small", "작은 파란 별 스티커", "스티커 시트에서 떨어졌다.", 2.8, 1.08, "paper", 22, C16],
  ["pink_star_sticker", "분홍 별 스티커", "반짝반짝.", 2.8, 1, "paper", 22, C16],
  ["yellow_star_sticker", "노란 별 스티커", "참 잘했어요.", 2.8, 1, "paper", 22, C16],
  // ── 2단계 (카펫 털뭉치 15~30 cm) ──
  ["bear_face_sticker_small", "곰 얼굴 스티커", "작은 곰이 웃고 있다.", 4, 1.2, "paper", 8, C32],
  ["cherry_sticker", "체리 스티커", "새콤해 보인다.", 4, 1.04, "paper", 8, C32],
  ["potato_chip_small", "작은 감자칩", "봉지 바닥의 부스러기.", 4, 1.36, "food", 8, C32],
  ["blue_star_sticker", "파란 별 스티커", "다이어리에 붙이려던 것.", 4.5, 1.25, "paper", 7, C32],
  ["bear_face_sticker_large", "큰 곰 스티커", "곰 스티커 중 제일 크다.", 5, 1.15, "paper", 6, C32],
  ["potato_chip_round", "동그란 감자칩", "아직 바삭하다.", 5, 1.43, "food", 7, C32],
  ["potato_chip_folded", "접힌 감자칩", "제일 맛있는 모양.", 5, 1.2, "food", 6, C32],
  ["square_cracker", "네모 크래커", "반쯤 먹다 떨어뜨렸다.", 5, 1.2, "food", 6, C32],
  ["blue_wrapped_candy", "파란 사탕", "소다맛.", 5, 1.3, "food", 6, C32],
  ["pink_wrapped_candy", "분홍 사탕", "딸기맛.", 5, 1.36, "food", 6, C32],
  ["pink_bow_small", "작은 분홍 리본", "머리띠에서 떨어졌다.", 5, 1.58, "fabric", 6, C32],
  ["pink_rectangular_eraser", "분홍 지우개", "숙제하다 굴러왔다.", 5, 0.6, "rubber", 5, C32],
  ["potato_chips_pair", "감자칩 두 조각", "꼭 붙어 있는 감자칩.", 6, 1.58, "food", 5, C32],
  ["pink_bow_clip", "리본 집게핀", "앞머리용 핀.", 6, 1.3, "plastic", 4, C32],
  ["pink_bow", "분홍 리본", "선물 상자에서 떼어 냈다.", 7, 1.76, "fabric", 4, C32],
  ["pink_marker", "분홍 마커", "뚜껑이 없다.", 7, 0.57, "plastic", 4, C32],
  // ── 3단계 (과자 덩어리 30~50 cm) ──
  ["light_pink_eraser", "연분홍 지우개", "새것처럼 깨끗하다.", 7, 0.53, "rubber", 3, C64],
  ["bear_round_compact", "곰 동그란 팩트", "거울이 깨질까 조심.", 8, 1.18, "plastic", 2, C64],
  ["blue_charm_clip", "파란 참 클립", "가방에 달던 클립.", 8, 0.47, "metal", 2, C64],
  ["dinosaur_keychain", "공룡 키링", "숨어 있던 공룡! 어흥.", 8, 0.7, "plastic", 1, C64, { rare: true, spots: [[6, 160, 0.3]] }],
  ["bear_washi_tape", "곰 마스킹테이프", "다꾸의 기본.", 8, 1.18, "paper", 2, C64],
  ["frog_keychain", "개구리 키링", "케이블 사이에서 찾은 개구리! 개굴.", 9, 0.92, "plastic", 1, C64, { rare: true, spots: [[146, 128, 0]] }],
  ["pink_hair_clip", "분홍 집게핀", "바닥에 떨어지면 꼭 밟는다.", 9, 1.62, "plastic", 2, C64],
  ["pill_blister", "알약 포장", "비타민이었다.", 10, 0.77, "plastic", 2, C64, { flat: true }],
  ["lavender_scrunchie", "보라 곱창밴드", "어디 갔나 했더니.", 10, 1.18, "fabric", 2, C64, { flat: true }],
  ["pink_scrunchie", "분홍 곱창밴드", "또 하나 나왔다.", 10, 1.22, "fabric", 2, C64, { flat: true }],
  ["white_small_case", "흰 소품함", "렌즈 케이스.", 10, 0.7, "plastic", 2, C64],
  ["pink_highlighter", "분홍 형광펜", "중요한 건 다 칠했다.", 11, 0.68, "plastic", 2, C64],
  ["yellow_highlighter", "노란 형광펜", "다 칠해서 중요한 게 없다.", 11, 0.72, "plastic", 2, C64],
  ["pink_tube", "분홍 튜브", "립밤인지 핸드크림인지.", 12, 0.47, "plastic", 1, C64],
  ["bear_square_box", "곰 네모 상자", "초콜릿이 들어 있었다.", 12, 1.22, "paper", 1, C64],
  ["peach_soda_can", "복숭아 탄산", "김이 다 빠졌다.", 12, 0.66, "metal", 1, C64],
  ["tower_photo", "타워 사진", "여행 사진 한 장.", 12, 0.81, "paper", 1, C64, { spots: [[188, 124, 0.1]] }],
  ["yellow_sticker_sheet", "노란 스티커 시트", "아직 반이나 남았다.", 12, 1.18, "paper", 1, C64, { spots: [[184, 110, -0.1]] }],
  ["bear_snack_packet", "곰 과자 봉지", "작은 봉지 과자.", 13, 1.02, "paper", 1, C64],
  ["pink_oval_pouch", "분홍 동그란 파우치", "동전 지갑.", 14, 1.09, "fabric", 2, C64],
  ["lavender_drawstring_pouch", "보라 복주머니", "끈을 당기면 닫힌다.", 14, 0.98, "fabric", 2, C64],
  ["chick_plush", "병아리 인형", "삐약.", 14, 0.97, "fabric", 1, C64, { spots: [[34, 104, 0]] }],
  ["coiled_usb_cable", "USB 케이블", "엉켜서 풀기 귀찮다.", 14, 1.09, "plastic", 1, C64, { flat: true }],
  ["black_cable", "검은 케이블", "충전기는 어디에.", 16, 1.82, "plastic", 1, C64, { flat: true }],
  ["star_cushion", "별 쿠션", "말랑말랑.", 28, 1.07, "fabric", 1, C64, { spots: [[144, 60, 0.2]] }],
  ["paw_cushion", "발바닥 쿠션", "젤리 부분이 말랑하다.", 28, 1.05, "fabric", 1, C64, { spots: [[184, 152, 0]] }],
  ["purple_bean_cushion", "보라 콩 쿠션", "베고 누우면 딱 좋다.", 30, 1.5, "fabric", 1, C64, { spots: [[40, 122, 0.1]] }],
  // ── 4단계 (인형 같은 먼지 50~75 cm) ──
  ["black_smartphone", "검은 휴대폰", "게임하다 던져 둔 휴대폰.", 15, 0.82, "plastic", 1, C128, { spots: [[118, 16, 0.3]] }],
  ["oval_glasses", "타원 안경", "쓰고 있는 줄 알고 찾았다.", 15, 2.61, "metal", 1, C128],
  ["round_glasses", "동그란 안경", "안경이 두 개였다.", 15, 2.45, "metal", 1, C128, { spots: [[74, 126, 0]] }],
  ["juice_carton", "딸기 우유", "빨대가 꽂혀 있다.", 18, 0.61, "paper", 1, C128, { spots: [[65, 78, 0]] }],
  ["gummy_packet", "젤리 봉지", "곰 젤리 하나만 더.", 18, 0.94, "paper", 1, C128, { spots: [[80, 100, 0.1]], flat: true }],
  ["game_controller", "게임 패드", "한 판만 더 하고 잘게.", 18, 1.72, "plastic", 1, C128, { spots: [[124, 95, 0.2]] }],
  ["pink_rectangular_case", "분홍 케이스", "보조배터리 케이스.", 20, 1.32, "plastic", 1, C128, { spots: [[164, 86, 0]] }],
  ["pink_envelope_pouch", "봉투 파우치", "편지 모양 파우치.", 20, 1.25, "fabric", 1, C128, { spots: [[114, 152, 0]] }],
  ["pink_bear_pouch", "곰 파우치", "곰 귀가 달렸다.", 20, 1.02, "fabric", 1, C128, { spots: [[44, 14, 0]] }],
  ["handheld_console", "게임기", "충전기를 꽂아 둔 채로.", 22, 1.94, "plastic", 1, C128, { spots: [[32, 42, -0.1]] }],
  ["pink_hairbrush", "분홍 빗", "머리카락이 잔뜩 끼어 있다.", 22, 1.17, "plastic", 1, C128, { spots: [[130, 70, -0.5]] }],
  ["pink_headphones", "분홍 헤드폰", "한쪽만 소리가 난다.", 24, 1.02, "plastic", 2, C128],
  ["pink_long_case", "분홍 긴 케이스", "필기구 케이스.", 24, 1.9, "plastic", 2, C128],
  ["white_pencil_case", "흰 필통", "볼펜이 가득.", 24, 1.82, "fabric", 2, C128],
  ["bunny_pink_pouch", "토끼 파우치", "토끼 귀가 쫑긋.", 22, 1.09, "fabric", 1, C128, { spots: [[76, 50, 0]] }],
  ["pink_sock", "분홍 양말", "한 짝만 있다.", 22, 0.8, "fabric", 1, C128, { spots: [[20, 18, -0.2]], flat: true }],
  ["tissue_box", "토끼 티슈 상자", "티슈가 삐죽 나와 있다.", 24, 1.3, "paper", 1, C128, { spots: [[168, 110, 0]] }],
  ["purple_bear_notebook", "보라 곰 공책", "표지에 곰이 웃고 있다.", 26, 0.88, "paper", 1, C128, { spots: [[92, 17, 0]], flat: true }],
  ["tulip_notebook", "튤립 공책", "꽃 그림 일기장.", 26, 1.1, "paper", 1, C128, { spots: [[20, 140, 0.1]], flat: true }],
  // ── 5단계 (카펫의 왕 75~100 cm) ──
  ["open_chips_bag", "뜯은 감자칩 봉지", "부스러기의 원흉.", 36, 2.07, "paper", 1, C128, { spots: [[20, 76, 0.5]] }],
  ["open_notebook_with_pen", "펼친 공책과 펜", "숙제하다 말았다.", 34, 0.9, "paper", 1, C128, { spots: [[66, 22, 0]], flat: true }],
  ["power_strip", "멀티탭", "발에 걸리기 딱 좋다.", 38, 1.6, "plastic", 1, C128, { spots: [[160, 36, 0]], flat: true }],
  ["bunny_plush", "토끼 인형", "귀가 축 늘어졌다.", 40, 0.7, "fabric", 1, C128, { spots: [[14, 104, 0]] }],
  ["humidifier", "가습기", "물이 반쯤 남았다.", 46, 0.68, "plastic", 1, C128, { spots: [[172, 18, 0]] }],
  ["teddy_bear", "큰 곰인형", "카펫의 주인.", 60, 0.77, "fabric", 1, C128, { spots: [[104, 56, 0.1]] }],
  // ── 숨은 보물 3개 ──
  ["bunny_earbuds_case", "토끼 이어폰 케이스", "드디어 찾았다! 이어폰 케이스.", 7, 0.95, "plastic", 1, C64, { rare: true, spots: [[140, 12, 0]] }],
];
const CARPET_ITEMS = buildItems(CARPET_ROWS, "carpet_", (L) => L < 3 ? CZ_TINY : L < 7 ? CZ_SMALL : CZ_MID,
  (id, mat, extra) => !!extra.flat || (mat === "paper" && !["bear_square_box", "bear_snack_packet", "juice_carton", "tissue_box", "open_chips_bag"].includes(id)));
const ITEMS = [...DESK_ITEMS, ...BED_ITEMS, ...CARPET_ITEMS]; // 그림 불러오기는 한 번에, 텍스처는 지금 스테이지 것만 만듦
const ITEM_BY_ID = Object.fromEntries(ITEMS.map(i => [i.id, i]));
