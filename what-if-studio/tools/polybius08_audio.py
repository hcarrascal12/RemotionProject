#!/usr/bin/env python3
"""Sonido del Caso Nº 06 · Polybius: voz (ElevenLabs) + música generada con vidIQ + efectos sintetizados.

  python3 tools/polybius08_audio.py   # escribe public/polybius08/mix.wav, masterizado a -14 LUFS

Los efectos (golpe del gancho, barridos en cada corte, cortinillas, sellos con contador, tecleo de la terminal,
rotulador de los círculos, interferencias) se sincronizan con src/polybius08/timeline.json (los cortes de la voz).
Se reutilizan las funciones de síntesis de tools/polar05_audio.py. La música baja automáticamente cuando habla la voz.
"""
import json, os, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, '..'))

_src = open(os.path.join(HERE, 'polar05_audio.py'), encoding='utf-8').read()
exec(_src[: _src.index('# (frame global, sonido, ganancia)')])

SR = 48000
FPS = 30
TL = json.load(open('src/polybius08/timeline.json'))
S = TL['shots']
D = TL['duration'] / FPS
N = int(D * SR)
t = np.arange(N) / SR
MUSIC = 'public/polybius08/musica-vidiq.mp3'
VOICE = 'public/polybius08/voz.wav'  # de tools/polybius08_voz.py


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


ORDER = ['hook', 'legend', 'quote', 'web', 'aunque', 'year', 'origen', 'nadie', 'magazines', 'termA', 'termB', 'migrana', 'asteroids', 'apuestas', 'fbiA', 'records', 'fbiB', 'parte', 'inventada', 'cero', 'loop']
CUTS = [S[k] for k in ORDER[1:]]
WIPES = [S['quote'] - 8, S['nadie'] - 8, S['migrana'] - 8]  # cortinilla de rayas
END = TL['duration']
CUES = [
    # gancho: el cabinete con interferencias y el sello «0» ya en pantalla
    (0, sub_bass_impact(), 0.9), (0, static_burst(0.5), 0.35), (0, glitch_whoosh(), 0.5),
    (S['quote'], sub_bass_impact(), 0.55),  # «Pero casi seguro…»: la cita de Inverse
    (S['web'] + 12, marker(), 0.6),  # círculo rojo sobre coinop.org
    (S['year'] - 6, flip_roll(40), 0.5), (S['year'] + 36, stamp(), 0.45),  # el marcador de páginas gira hasta 1981
    (S['aunque'], tick(), 0.4),  # la polaroid cae al tablero
    (S['origen'], crt_on(), 0.4),
    # revistas: el haz rojo tacha cada fila
    *[(S['magazines'] + r, stamp(), 0.28) for r in range(1, 8)],  # las portadas caen y reciben el sello
    # terminales: tecleo + error en «0 resultados»
    (S['termA'] + 6, typing(14), 0.5), (S['termA'] + 20, error_buzz(), 0.35),
    (S['termB'] + 6, typing(18), 0.5), (S['termB'] + 24, error_buzz(), 0.35),
    (S['migrana'], static_burst(0.3), 0.25),
    (S['records'] + 10, static_burst(0.25), 0.7), (S['records'] + 10, glitch_whoosh(), 0.5),  # flash de cámara: se fotografía la pantalla de récords
    (S['apuestas'] + 2, stamp(), 0.8), (S['apuestas'] + 4, counter_roll(28), 0.3),  # «+10 DÍAS»
    (S['fbiA'] + 12, tick(), 0.6), (S['fbiA'] + 22, tick(), 0.6), (S['fbiA'] + 34, tick(), 0.6),  # fotos de las pantallas
    (S['records'] + 4, tick(), 0.6),
    (S['fbiB'], sub_bass_impact(), 0.5),  # los hombres de negro
    (S['inventada'] + 2, stamp(), 0.8),  # «INVENTADA»
    (S['cero'] + 2, stamp(), 0.8), (S['cero'], sub_bass_impact(), 0.5),
    (S['loop'], crt_off(), 0.3),
    (END - 12, glitch_whoosh(), 0.45), (END - 8, static_burst(0.25), 0.3),  # vuelve al frame 0 (bucle)
]
CUES += [(c, swipe(), 0.32) for c in CUTS if c not in (S['origen'], S['loop'])]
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
# voz + música que baja ~9 dB cuando hay voz (ducking) + efectos
vraw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VOICE, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(vraw, dtype=np.float32).astype(np.float64).reshape(-1, 2).T
voice = np.zeros((2, N)); voice[:, :min(N, vo.shape[1])] = vo[:, :N]
voice = norm(voice)
env = lp(np.abs(voice).mean(0), 4)  # envolvente de la voz
env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
duck = 1 - 0.65 * lp(env, 2)  # ~-9 dB bajo la voz, sube en las pausas
# colchón continuo de zumbido de CRT (60 Hz y armónicos) bajo todo el vídeo: tensión sin tapar la voz
hum = norm(tv_hum(D + 0.5)[:N]) * (0.9 + 0.1 * np.sin(2 * np.pi * 0.2 * t)) * np.clip(t / 0.8, 0, 1) * np.clip((D - t) / 0.8, 0, 1)
mix = voice * 1.0 + mus * 0.34 * duck + np.stack([sfx, sfx]) * 0.75 + np.stack([hum, hum]) * 0.05
os.makedirs('out/polybius08', exist_ok=True)
pcm = (np.clip(mix / (np.abs(mix).max() + 1e-9) * 0.9, -1, 1) * 32767).astype(np.int16).T
import wave
with wave.open('out/polybius08/mix-raw.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'out/polybius08/mix-raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'public/polybius08/mix.wav'], check=True)
print('→ public/polybius08/mix.wav')
