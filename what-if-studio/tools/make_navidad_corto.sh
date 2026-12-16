#!/usr/bin/env bash
# Builds the ~35 s cut of the Navidad reel from public/navidad-v2.mp4 and public/navidad-voz-v2.mp3.
# Run from what-if-studio/. Segments are in navidad-v2 time (bicicleta clip already inserted at 70.6 s).
#   video -> public/navidad-corto.mp4        (gitignored, large)
#   voice -> public/navidad-corto-voz.mp3
set -euo pipefail

SEGS=("70.6 75.8" "57.6 64.4" "65.4 70.2" "84.6 93.2" "96.2 99.8")

VF=""; AF=""; VL=""; AL=""
i=0
for s in "${SEGS[@]}"; do
  read -r a b <<< "$s"
  d=$(python3 -c "print(round($b - $a, 3))")
  fade_out=$(python3 -c "print(round($d - 0.04, 3))")
  VF+="[0:v]trim=start=$a:end=$b,setpts=PTS-STARTPTS[v$i];"
  AF+="[0:a]atrim=start=$a:end=$b,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.03,afade=t=out:st=$fade_out:d=0.04[a$i];"
  VL+="[v$i]"
  AL+="[a$i]"
  i=$((i + 1))
done

ffmpeg -y -i public/navidad-v2.mp4 \
  -filter_complex "${VF}${VL}concat=n=${#SEGS[@]}:v=1:a=0[vout]" \
  -map "[vout]" -an -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -r 30 \
  public/navidad-corto.mp4

ffmpeg -y -i public/navidad-voz-v2.mp3 \
  -filter_complex "${AF}${AL}concat=n=${#SEGS[@]}:v=0:a=1[aout]" \
  -map "[aout]" -c:a libmp3lame -b:a 192k \
  public/navidad-corto-voz.mp3
