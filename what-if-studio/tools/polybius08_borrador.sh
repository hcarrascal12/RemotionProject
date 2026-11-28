#!/usr/bin/env bash
# Borrador del Caso Nº 06 (Polybius): 540x960. Uso: tools/polybius08_borrador.sh [desde-hasta]
# Con sonido (public/polybius08/mix.wav, de tools/polybius08_audio.py): AUDIO=1 tools/polybius08_borrador.sh
set -euo pipefail
cd "$(dirname "$0")/.."
FRAMES=${1:-0-1199}
CH=${CHROME:-/opt/pw-browsers/chromium}
PROPS=(); [ "${AUDIO:-0}" = 1 ] && PROPS=(--props='{"audio":true}')
BROWSER=(); [ -x "$CH" ] && BROWSER=(--browser-executable="$CH" --chrome-mode=chrome-for-testing --gl=swangle)
mkdir -p out/polybius08
npx remotion render src/index.ts Caso06Polybius "out/polybius08/borrador-${FRAMES}.mp4" "${BROWSER[@]}" "${PROPS[@]}" \
  --scale=${SCALE:-0.5} --jpeg-quality=${JPEG:-75} --crf=${CRF:-28} --concurrency=4 --timeout=180000 --frames="$FRAMES"
echo "→ out/polybius08/borrador-${FRAMES}.mp4"
