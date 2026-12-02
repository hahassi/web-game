# tools/embed_assets.py — index.html 을 더블클릭(file://)으로 열어도 그림·효과음이 나오게
# public/assets 의 게임용 파일을 src/js/data/embedded_assets.js 안에 base64 로 담는다.
# 디자이너가 그림을 바꾸거나 추가하면 저장소 최상위에서 다시 실행:  python tools/embed_assets.py
import base64, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = ROOT / "public" / "assets"
OUT = ROOT / "src" / "js" / "data" / "embedded_assets.js"
# 게임이 읽는 폴더·파일만 담음 (스테이지가 늘면 여기에 추가)
# 물건·가구는 아틀라스 3장 + 판 그림 3장만, 게임용 WebP 로 (크기 폴더의 낱장 그림·참고 그림은 안 씀)
R1 = "items/[ IMG ]/room1/"
INCLUDE = ["player", R1 + "atlas_desk.webp", R1 + "atlas_bed.webp", R1 + "atlas_carpet.webp",
           R1 + "desk/room1_deck.webp", R1 + "bed/room1_bed.webp", R1 + "carpet/room1_carpet.webp", "audio/sfx", "audio/bgm"]
MIME = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".ogg": "audio/ogg"}

data = {}
for folder in INCLUDE:
    d = BASE / folder
    if not d.exists():
        continue
    for f in ([d] if d.is_file() else sorted(d.rglob("*"))):  # 폴더 또는 파일 하나
        mime = MIME.get(f.suffix.lower())
        if f.is_file() and mime:
            key = f.relative_to(BASE).as_posix()
            data[key] = "data:%s;base64,%s" % (mime, base64.b64encode(f.read_bytes()).decode())

OUT.write_text(
    "// 자동 생성 파일 — 직접 고치지 말고 python tools/embed_assets.py 로 다시 만드세요.\n"
    "// index.html 을 더블클릭(file://)으로 열 때만 읽힘. 서버로 열면 public/assets 를 그대로 씀.\n"
    "window.EMBEDDED_ASSETS = " + json.dumps(data, ensure_ascii=False, indent=0) + ";\n",
    encoding="utf-8",
)
print("%d개 파일 → %s (%.1f MB)" % (len(data), OUT.relative_to(ROOT), OUT.stat().st_size / 1e6))
