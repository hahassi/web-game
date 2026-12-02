# tools/build_atlas.py — 디자이너 그림을 게임용으로 준비 (아틀라스나 판 그림을 바꾸면 저장소 최상위에서 다시 실행)
#   python tools/build_atlas.py
# 하는 일
#   1) 아틀라스(TexturePacker .tpsheet, Unity 형식) → src/js/data/atlas_frames.js
#      ATLAS_FRAMES = { desk: { "32x32-eraser": [x, y, 폭, 높이, 꼭짓점들, 삼각형들], ... }, ... }
#      .tpsheet 는 y 가 그림 아래쪽부터 잼 → 위쪽 기준으로 바꿔서 저장
#   2) 아틀라스·판 그림 PNG → 무손실 WebP (같은 폴더, 같은 이름) — 화질 그대로, 용량 약 30% 줄어듦. 게임은 WebP 를 읽음
#   3) 더블클릭용 파일(embedded_assets.js)도 다시 만듦
# 필요: pip install pillow
import json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
ROOM = ROOT / "public" / "assets" / "items" / "[ IMG ]" / "room1"
OUT = ROOT / "src" / "js" / "data" / "atlas_frames.js"
BOARDS = [ROOM / "desk" / "room1_deck.png", ROOM / "bed" / "room1_bed.png", ROOM / "carpet" / "room1_carpet.png"]

# 1) 아틀라스 칸 위치
frames = {}
for sheet in sorted(ROOM.glob("atlas_*.tpsheet")):
    name = sheet.stem.replace("atlas_", "")          # desk / bed / carpet
    H = None
    f = {}
    for line in sheet.read_text(encoding="utf-8").splitlines():
        if line.startswith(":size="):
            H = int(re.match(r":size=(\d+)x(\d+)", line).group(2))
        if not line or line[0] in "#:":
            continue
        p = line.split(";")
        x, y, w, h = map(int, p[1:5])
        # 폴리곤 모양: 아틀라스는 그림 테두리 모양대로 빽빽하게 채워서, 네모 칸끼리 겹침 → 네모로 자르면 옆 그림 조각이 딸려 옴
        # 꼭짓점(칸 안 좌표, y 아래쪽 기준) + 삼각형 목록으로 그림 모양만 잘라 내야 함
        n = int(p[11]); v = [float(t) for t in p[12:12 + n * 2]]
        m = int(p[12 + n * 2]); tri = [int(t) for t in p[13 + n * 2:13 + n * 2 + m * 3]]
        verts = []
        for i in range(n):
            verts += [round(v[i * 2], 1), round(h - v[i * 2 + 1], 1)]  # y 를 위쪽 기준으로
        f[p[0]] = [x, H - y - h, w, h, verts, tri]
    frames[name] = f
    print("%s: %d" % (name, len(f)))

OUT.write_text(
    "// 자동 생성 파일 — 직접 고치지 말고 python tools/build_atlas.py 로 다시 만드세요.\n"
    "// 아틀라스 그림(items/[ IMG ]/room1/atlas_*.png) 안에서 물건 그림 위치 [x, y, 폭, 높이, 꼭짓점들, 삼각형들] (위쪽 기준 px)\n"
    "const ATLAS_FRAMES = " + json.dumps(frames, ensure_ascii=False) + ";\n",
    encoding="utf-8",
)
print("->", OUT.relative_to(ROOT))

# 2) 무손실 WebP
from PIL import Image
for png in sorted(ROOM.glob("atlas_*.png")) + BOARDS:
    if not png.exists():
        print("skip (no file):", png.name); continue
    webp = png.with_suffix(".webp")
    Image.open(png).save(webp, "WEBP", lossless=True, method=6)
    print("%s -> %s  %dK -> %dK" % (png.name, webp.name, png.stat().st_size // 1024, webp.stat().st_size // 1024))

# 3) 더블클릭용 파일
subprocess.run([sys.executable, str(ROOT / "tools" / "embed_assets.py")], check=True)
