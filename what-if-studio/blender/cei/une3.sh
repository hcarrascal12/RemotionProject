#!/bin/bash
# une 3D (version 2) y planos reales en 720 cuadros
cd "$(dirname "$0")"
L=(seg2/1:0:39 seg3/creativa:0:38 seg3/espuma:0:26 seg3/letra:0:26 seg2/3:4:25 seg3/brocha:0:26 seg3/chefs:0:26 seg3/mami:0:38 seg3/maestra:0:39 seg3/llanta:0:26 seg3/escudo:0:25 seg2/7:36:38 seg2/8:0:30 seg2/9:0:52 seg3/arcoiris:0:35 seg3/frutas:0:25 seg3/creativb:0:26 seg2/12:18:41 seg2/13:0:139)
I=(); F=""; C=""; n=0
for x in "${L[@]}"; do IFS=: read p s k <<< "$x"; I+=(-i $p.mp4); F+="[$n:v]trim=start_frame=$s:end_frame=$((s+k)),setpts=PTS-STARTPTS[v$n];"; C+="[v$n]"; n=$((n+1)); done
ffmpeg -y -v error "${I[@]}" -filter_complex "$F${C}concat=n=$n:v=1[o]" -map "[o]" -r 24 -c:v libx264 -crf 13 -preset fast -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 "$1"
