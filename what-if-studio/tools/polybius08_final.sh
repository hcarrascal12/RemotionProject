#!/usr/bin/env bash
# Render final del Caso Nº 06 (Polybius): 1080x1920, 30 fps, con voz, música y efectos (public/polybius08/mix.wav).
# Antes: python3 tools/polybius08_voz.py && python3 tools/polybius08_audio.py
set -euo pipefail
cd "$(dirname "$0")/.."
CH=${CHROME:-/opt/pw-browsers/chromium}
BROWSER=(); [ -x "$CH" ] && BROWSER=(--browser-executable="$CH" --chrome-mode=chrome-for-testing --gl=swangle)
mkdir -p out/polybius08
npx remotion render src/index.ts Caso06Polybius out/polybius08/Caso06-Polybius-FINAL.mp4 "${BROWSER[@]}" \
  --props='{"audio":true}' --jpeg-quality=92 --crf=18 --concurrency=4 --timeout=240000
echo "→ out/polybius08/Caso06-Polybius-FINAL.mp4"
