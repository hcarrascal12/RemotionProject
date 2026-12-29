#!/bin/bash
# coloca cada frase en su plano y baja la musica cuando hay voz
cd "$(dirname "$0")"
F="highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3600:t=q:w=1.1:g=2,equalizer=f=9500:t=h:w=3000:g=1.5,acompressor=threshold=-30dB:ratio=2.5:attack=12:release=180:makeup=2"
seg() { echo "[0:a]atrim=$1:$2,asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=$(python3 -c "print(round($2-$1-.04,3))"):d=0.04,adelay=$(python3 -c "print(round($3*1000))"):all=1[$4];"; }
ffmpeg -y -v error -i audio/voz.mp3 -i audio/cupos.mp3 -filter_complex "$(seg 0 4.15 0.70 a)$(seg 4.15 8.60 5.48 b)$(seg 8.60 13.27 10.36 c)$(seg 13.27 15.85 15.56 d)[1:a]volume=-1.0dB,afade=t=in:d=0.02,adelay=18860:all=1[e];$(seg 20.20 24.11 24.22 f)[a][b][c][d][e][f]amix=inputs=6:normalize=0,aresample=48000,$F,apad=whole_dur=30,atrim=0:30" -ac 1 audio/voz_t.wav
ffmpeg -y -v error -i audio/voz_t.wav -af "loudnorm=I=-17:TP=-2:LRA=7,aresample=48000" -ac 1 audio/voz_n.wav
v/bin/python sfx.py
ffmpeg -y -v error -i audio/voz_n.wav -i audio/musica.mp3 -i audio/sfx.wav -filter_complex "[0:a]aformat=channel_layouts=stereo,asplit=2[v][k];[1:a]atrim=0:30,volume='pow(10\,(-4.5+9*min(max((t-27.6)/1.2\,0)\,1))/20)':eval=frame[x];[x]equalizer=f=2500:t=q:w=1:g=-2.5,afade=t=in:d=0.25,afade=t=out:st=29.2:d=0.8[m];[m][k]sidechaincompress=threshold=0.03:ratio=2.7:attack=60:release=600[md];[2:a]aformat=channel_layouts=stereo[s];[v][md][s]amix=inputs=3:normalize=0,alimiter=limit=0.85:level=0[o]" -map "[o]" audio/pre.wav
ffmpeg -y -v error -i audio/pre.wav -af "loudnorm=I=-14.5:TP=-1.5:LRA=11,aresample=48000" -t 30 audio/mix.wav
