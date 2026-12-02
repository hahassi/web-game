# 에셋 폴더 안내 (디자이너용)

이 폴더의 PNG는 전부 **임시 더미 이미지**입니다. 완성한 그림을 **같은 폴더에 같은 파일명으로 덮어쓰면** 게임에 바로 반영됩니다. 코드는 고칠 필요가 없습니다.

## 규칙

- **파일명**: 영어 소문자, 숫자, `_`만 씁니다. 아래 표의 파일명을 바꾸지 마세요(코드가 이 이름으로 불러옵니다).
- **형식**: 이미지는 투명 배경 PNG, 소리는 OGG(가능하면 같은 이름의 MP3도 함께).
- **시점**: 위에서 내려다본 모습(탑뷰). 길쭉한 물건은 **가로로 눕혀서**(오른쪽을 향하게) 그립니다.
- **스타일**: 단순한 형태 + 굵은 외곽선, 채도 낮은 색. 그림자는 코드로 넣으니 그리지 않습니다.
- **여백**: 테두리에서 2px 정도 띄워 주세요.
- **크기**: 아래 "권장 px"을 기준으로 하되, 가로세로 **비율만 맞으면** 더 크게 그려도 됩니다. 게임은 실제 크기(cm)에 맞춰 자동으로 줄이고 늘립니다.
  - 물건(`items/`): 1cm = 10px. 단, 긴 변이 64px보다 작아지는 아주 작은 물건은 긴 변 64px로 그립니다.
  - 가구(`rooms/furniture/`): 1cm = 5px.
  - 바닥(`rooms/floors/`): 256×256, 상하좌우가 이어지는 반복 타일.
- **새 물건 추가**: 표에 없는 물건을 그렸다면 파일을 넣고 개발 담당에게 id(파일명), 이름, 실제 크기(cm), 재질, 한 줄 설명을 알려 주세요.

## 폴더 구조

```
assets/
├─ items/room1/      자취생 원룸 물건
├─ items/room2/      아이 방 물건 (예정)
├─ items/room3/      거실 + 부엌 물건 (예정)
├─ player/           먼지뭉치 (몸통과 눈을 따로, 스킨도 여기)
├─ rooms/floors/     바닥 반복 타일
├─ rooms/furniture/  가구 탑뷰
├─ ui/               로고, 버튼, 별, 조이스틱
├─ fx/               이펙트
└─ audio/sfx, bgm/   효과음, 배경음 (예정)
```

## 파일 목록

| 폴더 | 파일 | 내용 | 실제 크기 | 권장 px | 재질 |
| --- | --- | --- | --- | --- | --- |
| items/room1 | crumb.png | 빵부스러기 | 0.8×0.6 cm | 64×48 | food |
| items/room1 | hair.png | 머리카락 | 3×0.2 cm | 64×12 | hair |
| items/room1 | thread.png | 실밥 | 2.5×0.3 cm | 64×12 | fabric |
| items/room1 | coin.png | 동전 | 2.2×2.2 cm | 64×64 | metal |
| items/room1 | clip.png | 클립 | 3×1 cm | 64×21 | metal |
| items/room1 | bottle_cap.png | 병뚜껑 | 3×3 cm | 64×64 | plastic |
| items/room1 | lego.png | 레고 블록 | 3.2×1.6 cm | 64×32 | plastic |
| items/room1 | eraser.png | 지우개 | 5×2.5 cm | 64×32 | rubber |
| items/room1 | candy_wrapper.png | 사탕 껍질 | 5×3 cm | 64×38 | paper |
| items/room1 | pen.png | 볼펜 | 14×1.2 cm | 140×12 | plastic |
| items/room1 | cup.png | 컵 | 9×9 cm | 90×90 | ceramic |
| items/room1 | remote.png | 리모컨 | 18×5 cm | 180×50 | plastic |
| items/room1 | comic_book.png | 만화책 | 18×13 cm | 180×130 | paper |
| items/room1 | snack_bag.png | 과자 봉지 | 20×14 cm | 200×140 | paper |
| items/room1 | tissue_box.png | 휴지 상자 | 24×12 cm | 240×120 | paper |
| items/room1 | sock.png | 양말 한 짝 | 25×10 cm | 250×100 | fabric |
| items/room1 | slipper.png | 슬리퍼 | 28×11 cm | 280×110 | rubber |
| items/room1 | backpack.png | 가방 | 40×30 cm | 400×300 | fabric |
| items/room1 | cushion.png | 쿠션 | 45×45 cm | 450×450 | fabric |
| items/room1 | ring.png | 잃어버린 반지 ★희귀 | 2×2 cm | 64×64 | metal |
| items/room1 | battery.png | 리모컨 배터리 ★희귀 | 5×1.4 cm | 64×18 | metal |
| items/room1 | earphone.png | 무선 이어폰 한쪽 ★희귀 | 3×2 cm | 64×43 | plastic |
| player | dustball_body.png | 먼지뭉치 몸통 (보풀 원형) | - | 256×256 | - |
| player | dustball_eyes.png | 먼지뭉치 눈 (몸통 위에 겹침, 같은 크기) | - | 256×256 | - |
| rooms/floors | floor_wood.png | 마루 (반복 타일) | - | 256×256 | - |
| rooms/floors | floor_carpet.png | 카펫 (반복 타일) | - | 256×256 | - |
| rooms/floors | floor_tile.png | 타일 (반복 타일) | - | 256×256 | - |
| rooms/furniture | bed.png | 침대 | 200×100 cm | 1000×500 | - |
| rooms/furniture | desk.png | 책상 | 120×60 cm | 600×300 | - |
| rooms/furniture | desk_chair.png | 책상 의자 | 45×45 cm | 225×225 | - |
| rooms/furniture | wardrobe.png | 옷장 | 100×60 cm | 500×300 | - |
| rooms/furniture | mini_fridge.png | 미니 냉장고 | 50×50 cm | 250×250 | - |
| ui | logo.png | 타이틀 로고 | - | 1024×512 | - |
| ui | btn_dash.png | 대시 버튼 | - | 128×128 | - |
| ui | btn_pause.png | 일시정지 버튼 | - | 96×96 | - |
| ui | star_full.png | 별(획득) | - | 96×96 | - |
| ui | star_empty.png | 별(빈칸) | - | 96×96 | - |
| ui | joystick_base.png | 조이스틱 바닥 | - | 256×256 | - |
| ui | joystick_knob.png | 조이스틱 손잡이 | - | 128×128 | - |
| fx | puff.png | 흡수 "쑥!" 효과 | - | 128×128 | - |
| fx | sparkle.png | 희귀 물건 반짝임 | - | 64×64 | - |

### 소리 (예정, 파일 없음)

| 폴더 | 파일 | 내용 |
| --- | --- | --- |
| audio/sfx | attach_metal.ogg | 금속 붙는 소리 (동전 "딩") |
| audio/sfx | attach_paper.ogg | 종이 붙는 소리 ("사각") |
| audio/sfx | attach_plastic.ogg | 플라스틱 붙는 소리 ("뚝") |
| audio/sfx | attach_fabric.ogg | 천 붙는 소리 |
| audio/sfx | bump.ogg | 큰 물건에 튕기는 소리 |
| audio/sfx | grow.ogg | 크기 단계 상승 "쑥!" |
| audio/sfx | dash.ogg | 대시 |
| audio/bgm | lofi_main.ogg | 느긋한 로파이 재즈 루프 |

방 1 물건은 지금 22종입니다. 기획서 기준(방마다 40~60종)에 맞춰 계속 추가할 예정입니다.
