#!/bin/bash
# bash post.sh <carpeta_cuadros> <salida.mp4> [video_original_para_audio]
# Acabado de celular: escala a 1080x1920, leve mezcla de movimiento, vineta, grano y audio ambiente.
set -e
VF="tmix=frames=2:weights='3 1',scale=1080:1920:flags=lanczos,eq=contrast=1.07:brightness=0.025:saturation=0.9:gamma=1.05,colorbalance=bh=0.02:rh=-0.01,unsharp=5:5:0.35,vignette=PI/7,noise=alls=7:allf=t,format=yuv420p"
A=(); [ -n "$3" ] && A=(-i "$3" -map 0:v -map 1:a -af "afade=t=in:d=0.3,afade=t=out:st=9.5:d=0.5" -c:a aac -b:a 160k)
ffmpeg -v error -y -framerate 24 -i "$1/%04d.png" "${A[@]}" -vf "$VF" -t 10 -c:v libx264 -crf 17 -preset slow -movflags +faststart "$2"
