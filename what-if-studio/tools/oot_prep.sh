#!/usr/bin/env bash
# Prepares every media file the OotEssay composition reads from public/oot/.
#
#   bash tools/oot_prep.sh <render-original.mp4>
#
# What it writes (none of it is committed, see .gitignore):
#   public/oot/voice.m4a            narration + music, copied from the original render
#   public/oot/proxy/footage.mp4    the footage box cropped out of the original render (stand-in for the raw clips)
#   public/oot/proxy/footage-bg.mp4 a tiny, pre-blurred copy for the reactive backgrounds (blur costs nothing per frame)
#   public/oot/thumbs/*.jpg         stills for the temple map cards
#   public/oot/grain/0..3.png       film-grain tiles, swapped at 12 fps
#
# The proxy is a stand-in. When the raw game clips are ready, drop them in public/oot/clips/, point the scenes in
# src/oot/plan.ts at them, and run `bash tools/oot_prep.sh --bg public/oot/clips/*.mp4` to make their -bg twins.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=public/oot

if [[ "${1:-}" == "--bg" ]]; then
  shift
  for f in "$@"; do
    bg="${f%.mp4}-bg.mp4"
    ffmpeg -v error -y -i "$f" -an -vf "scale=320:-2,gblur=sigma=6" -c:v libx264 -crf 28 -g 15 -pix_fmt yuv420p "$bg"
    echo "wrote $bg"
  done
  exit 0
fi

SRC="${1:?usage: bash tools/oot_prep.sh <render-original.mp4>}"
mkdir -p "$OUT/proxy" "$OUT/thumbs" "$OUT/grain" "$OUT/clips"

# Narration and music: the original render's audio, untouched.
ffmpeg -v error -y -i "$SRC" -vn -c:a copy "$OUT/voice.m4a"

# The footage box sits at x 180-784, y 106-350 of the 960x540 render (feathered edges trimmed).
# Short GOP so OffthreadVideo can seek to any scene start cheaply.
CROP="crop=600:240:182:108"
ffmpeg -v error -y -i "$SRC" -an -vf "$CROP,scale=1500:600:flags=lanczos" -c:v libx264 -crf 20 -g 15 -pix_fmt yuv420p "$OUT/proxy/footage.mp4"
ffmpeg -v error -y -i "$SRC" -an -vf "$CROP,scale=320:128,gblur=sigma=6" -c:v libx264 -crf 28 -g 15 -pix_fmt yuv420p "$OUT/proxy/footage-bg.mp4"

# Temple map cards: one still per temple, taken from the original at these seconds.
while read -r name t; do
  [[ -z "$name" ]] && continue
  ffmpeg -nostdin -v error -y -ss "$t" -i "$SRC" -frames:v 1 -vf "$CROP,scale=750:300:flags=lanczos" -q:v 3 "$OUT/thumbs/$name.jpg"
done < tools/oot_thumbs.txt

python3 - "$OUT/grain" <<'EOF'
import sys, numpy as np
from PIL import Image
out = sys.argv[1]
rng = np.random.default_rng(7)
for i in range(4):
    n = rng.normal(0, 1, (512, 512))
    # Soft clumps instead of single-pixel hiss: average with a shifted copy.
    n = (n + np.roll(n, 1, 0) + np.roll(n, 1, 1)) / 3
    a = np.clip(np.abs(n) * 70, 0, 255).astype(np.uint8)
    v = np.where(n > 0, 255, 0).astype(np.uint8)
    Image.fromarray(np.dstack([v, v, v, a]), 'RGBA').save(f"{out}/{i}.png")
EOF
echo "done: $OUT"
