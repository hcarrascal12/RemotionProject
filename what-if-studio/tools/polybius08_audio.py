#!/usr/bin/env python3
"""Sonido del Caso Nº 06 · Polybius (borrador SIN voz): música generada con vidIQ + efectos sintetizados.

  python3 tools/polybius08_audio.py   # escribe public/polybius08/mix.wav, masterizado a -14 LUFS

Los efectos (golpe del gancho, barridos en cada corte, cortinillas, sellos con contador, tecleo de la terminal,
rotulador de los círculos, interferencias) se sincronizan con los frames de src/polybius08/Polybius08.tsx.
Se reutilizan las funciones de síntesis de tools/polar05_audio.py.
Cuando exista la voz: mezclarla aquí (VOICE) y bajar la música bajo la voz (ducking) antes de masterizar.
"""
import os, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, '..'))

_src = open(os.path.join(HERE, 'polar05_audio.py'), encoding='utf-8').read()
exec(_src[: _src.index('# (frame global, sonido, ganancia)')])

SR = 48000
FPS = 30
D = 1200 / FPS
N = int(D * SR)
t = np.arange(N) / SR
MUSIC = 'public/polybius08/musica-vidiq.mp3'
VOICE = 'public/polybius08/voz.wav'  # aún no existe


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def typing(frames):
    """Tecleo de terminal: un clic por cada ~1,5 letras."""
    sec = frames / FPS + 0.1; y = np.zeros(int(sec * SR)); tm = 0.0
    while tm < frames / FPS:
        x = clack() * (0.35 + 0.35 * rng.random()); i = int(tm * SR); y[i:i + len(x)] += x[: len(y) - i]
        tm += 0.045 + 0.04 * rng.random()
    return y


def marker():
    """Rotulador que dibuja un círculo: roce de fieltro."""
    sec = 0.45; n = int(sec * SR); tt = np.arange(n) / SR
    return lp(hp(noise(sec), 2500), 9000) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * tt)) * np.sin(np.pi * tt / sec) * 0.6


CUTS = [50, 105, 160, 200, 270, 330, 390, 450, 520, 590, 650, 720, 790, 890, 950, 1010, 1055, 1100, 1145]
WIPES = [262, 582, 882]  # cortinilla de rayas (8 frames antes del bloque)
CUES = [
    # gancho: el cabinete con interferencias y el sello «0» ya en pantalla
    (0, sub_bass_impact(), 0.9), (0, static_burst(0.5), 0.35), (0, glitch_whoosh(), 0.5),
    (105, crt_on(), 0.45),  # el cabinete se enciende («nadie ha encontrado una sola máquina»)
    (160, crt_on(), 0.3),  # pantalla de título
    # revistas: el haz rojo tacha cada fila
    *[(279 + 12 * r, scratch(), 0.25) for r in range(4)],
    # terminales: tecleo + error en «0 resultados»
    (336, typing(16), 0.5), (352, error_buzz(), 0.35),
    (396, typing(22), 0.5), (418, error_buzz(), 0.35),
    # círculos de rotulador sobre coinop.org
    (468, marker(), 0.6), (540, marker(), 0.6), (964, marker(), 0.6),
    # sellos con contador: «1981» (piezas reales) y «+10 DÍAS»
    (592, stamp(), 0.8), (594, counter_roll(32), 0.3),
    (650, static_burst(0.3), 0.25),  # migraña: destello de la pantalla
    (792, stamp(), 0.8), (794, counter_roll(28), 0.3),
    (890, sub_bass_impact(), 0.55),  # la cita de Inverse
    (1145, crt_off(), 0.35),  # cierre
    (1188, glitch_whoosh(), 0.45), (1192, static_burst(0.25), 0.3),  # vuelve al frame 0 (bucle)
]
CUES += [(c, swipe(), 0.32) for c in CUTS if c not in (105, 160, 1145)]
CUES += [(w, glitch_whoosh(), 0.55) for w in WIPES]

sfx = np.zeros(N)
for fr, snd, g in CUES:
    i = int(fr / FPS * SR)
    if i >= N:
        continue
    x = norm(snd) * g
    sfx[i:i + len(x)] += x[: N - i]

# música: la pista de vidIQ, con entrada rápida y salida suave
raw = subprocess.run(['ffmpeg', '-v', 'error', '-t', str(D), '-i', MUSIC, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
mu = np.frombuffer(raw, dtype=np.float32).astype(np.float64).reshape(-1, 2).T
mus = np.zeros((2, N)); mus[:, :min(N, mu.shape[1])] = mu[:, :N]
mus = norm(mus) * np.clip(t / 0.05, 0, 1) * np.clip((D - t) / 0.4, 0, 1)
# sin voz, la música va más presente; con voz bajaría ~9 dB bajo ella
MUSIC_GAIN = 0.55
mix = mus * MUSIC_GAIN + np.stack([sfx, sfx]) * 0.6
if os.path.exists(VOICE):
    raise SystemExit('Hay voz: añadir la mezcla con ducking antes de usar este script.')

os.makedirs('out/polybius08', exist_ok=True)
pcm = (np.clip(mix / (np.abs(mix).max() + 1e-9) * 0.9, -1, 1) * 32767).astype(np.int16).T
import wave
with wave.open('out/polybius08/mix-raw.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'out/polybius08/mix-raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'public/polybius08/mix.wav'], check=True)
print('→ public/polybius08/mix.wav')
