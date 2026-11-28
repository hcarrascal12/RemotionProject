#!/usr/bin/env python3
"""Voz del Caso Nº 06 (Polybius): ajusta los silencios de la toma de ElevenLabs y genera los tiempos del vídeo.

  python3 tools/whisper_words.py public/polybius08/voz-raw.mp3 out/polybius08/voz-raw-words.json small
  python3 tools/polybius08_voz.py

Entrada:  public/polybius08/voz-raw.mp3 + out/polybius08/voz-raw-words.json (faster-whisper)
Salida:   public/polybius08/voz.wav           (voz con los huecos largos recortados; nunca se toca la voz)
          src/polybius08/words.json           (palabras tal como se ven en pantalla, con *clave*, en segundos)
          src/polybius08/timeline.json        (frame de inicio de cada plano y duración total)
"""
import json, os, re, subprocess, wave
import numpy as np

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SR = 48000
FPS = 30
LEAD = 0.12   # silencio antes de la primera palabra
TAIL = 0.9    # después de «creíste?»: respiro + vuelta al frame 0

# Texto tal como se ve en pantalla (mismo orden que la toma). *palabra* = clave en rojo.
SCRIPT = ('Hay gente que jura haber *jugado* este videojuego de 1981, pero *nadie* ha encontrado una sola *máquina*. '
          'Se llamaba *Polybius*. Decían que *enfermaba* a los niños en *Portland*. '
          'Las *revistas* de la época no lo mencionan. Ni un *archivo* del juego. De su *empresa*, ni rastro. '
          'La primera página es de *coinop.org*. En 2003 seguía pidiendo: «necesitamos *información*». '
          'Pero había piezas *reales*. Ese año, dos jugadores se sintieron *mal* el mismo día, en la misma sala. '
          'Diez días después, allanaron salas por *apuestas* ilegales. '
          'Según *Inverse*, casi seguro se inventó para *promocionar* esa web. '
          '*Cero* máquinas encontradas. ¿Tú ya lo conocías… o te lo habías *creído*?')
TOKENS = SCRIPT.split()

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'public/polybius08/voz-raw.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.astype(np.float64)
words = json.load(open('out/polybius08/voz-raw-words.json'))
# whisper parte «coinop.org» en «coinup» + «.org.»
merged = []
for w in words:
    if merged and w['w'].startswith('.') and merged[-1]['w'].lower().startswith('coin'):
        merged[-1] = dict(w=merged[-1]['w'] + w['w'], s=merged[-1]['s'], e=w['e'])
    else:
        merged.append(dict(w))
words = merged
# cierre nuevo (public/polybius08/cierre-raw.mp3, 28-nov): «Cero máquinas encontradas. ¿Tú ya lo conocías, o te lo habías creído?»
# sustituye a «¿Existe el objeto? ¿Lo conocías… o te lo creíste?» de la toma larga
if os.path.exists('public/polybius08/cierre-raw.mp3'):
    cw = json.load(open('out/polybius08/cierre-words.json'))
    cl = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'public/polybius08/cierre-raw.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype=np.float32).reshape(-1, 2).T.astype(np.float64)
    i_q = next(i for i, w in enumerate(words) if w['w'].startswith('¿Existe'))
    def _rms(a):
        m = np.abs(a).mean(0); return np.sqrt((a[:, m > 0.02] ** 2).mean())
    cl = cl * (_rms(x[:, : int(words[i_q]['s'] * SR)]) / _rms(cl))  # mismo nivel que el resto de la voz
    cut = (words[i_q - 1]['e'] + words[i_q]['s']) / 2
    GAP = 0.45
    t0 = cut + GAP - cw[0]['s']
    x = np.concatenate([x[:, : int(cut * SR)], np.zeros((2, int(GAP * SR))), cl[:, int(cw[0]['s'] * SR):]], 1)
    words = words[:i_q] + [dict(w=w['w'], s=round(t0 + w['s'], 3), e=round(t0 + w['e'], 3)) for w in cw]
assert len(words) == len(TOKENS), f'{len(words)} palabras en la voz y {len(TOKENS)} en el guion'

def db(a):
    return 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9)

# hueco máximo tras cada palabra según su puntuación (el resto del silencio se quita)
def cap(tok):
    if tok.endswith('?') and '¿Existe' not in tok:
        return 0.42
    if re.search(r'[.?!»]$', tok):
        return 0.36
    if tok.endswith(',') or tok.endswith(':') or tok.endswith('…'):
        return 0.24
    return 0.16

pieces = [np.zeros((2, int(LEAD * SR)))]
out_words = []
pos = 0  # muestra de la toma original desde la que se copia
shift = LEAD
start = int(words[0]['s'] * SR)
pos = start
for i, w in enumerate(words):
    s_new = shift + (w['s'] - words[0]['s'])
    # palabra (y el silencio que la sigue, recortado)
    end = int(w['e'] * SR)
    nxt = int(words[i + 1]['s'] * SR) if i + 1 < len(words) else x.shape[1]
    gap = (nxt - end) / SR
    c = cap(TOKENS[i]) if i + 1 < len(words) else TAIL
    pieces.append(x[:, pos:end])
    if gap > c + 0.04 and i + 1 < len(words):
        # se conserva la mitad del hueco permitido tras la palabra y la otra mitad antes de la siguiente,
        # solo si el tramo quitado es realmente silencioso
        a = end + int(c / 2 * SR); b = nxt - int(c / 2 * SR)
        if db(x[:, a:b]) < -42:
            pieces.append(x[:, end:a]); pieces.append(x[:, b:nxt])
            removed = (b - a) / SR
        else:
            pieces.append(x[:, end:nxt]); removed = 0.0
    else:
        pieces.append(x[:, end:min(nxt, x.shape[1])]); removed = 0.0
    out_words.append(dict(t=TOKENS[i].replace('*', ''), key='*' in TOKENS[i], s=round(s_new, 3), e=round(s_new + (w['e'] - w['s']), 3)))
    shift -= removed
    pos = nxt
y = np.concatenate(pieces, 1)
last_e = out_words[-1]['e']
D = int(np.ceil((last_e + TAIL) * FPS))
y = np.concatenate([y, np.zeros((2, max(0, int(D / FPS * SR) - y.shape[1])))], 1)[:, : int(D / FPS * SR)]

pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16).T
with wave.open('public/polybius08/voz.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
json.dump(out_words, open('src/polybius08/words.json', 'w'), ensure_ascii=False, indent=0)

# planos: empiezan 3 frames antes de su palabra ancla (índice de la palabra en TOKENS)
def idx(word, after=0):
    for k in range(after, len(TOKENS)):
        if TOKENS[k].replace('*', '').startswith(word):
            return k
    raise SystemExit(f'no encuentro «{word}»')
A = {}
A['sala'] = idx('este')
A['year'] = idx('1981')  # «mil novecientos ochenta y uno» dura casi 2 s: corte propio
A['nadie'] = idx('pero')
A['title'] = idx('Se')
A['portland'] = idx('Decían')
A['magazines'] = idx('Las')
A['termA'] = idx('Ni', A['magazines'])
A['termB'] = idx('De', A['termA'])
A['capA'] = idx('La', A['termB'])
A['capB'] = idx('En', A['capA'])
A['piezas'] = idx('Pero', A['capB'])
A['migrana'] = idx('Ese', A['piezas'])
A['asteroids'] = idx('el', A['migrana'] + 6)
A['apuestas'] = idx('Diez', A['asteroids'])
A['quote'] = idx('Según', A['apuestas'])
A['web'] = idx('para', A['quote'])  # la cita se ve hasta «se inventó»
A['cero'] = idx('Cero', A['web'])  # «Cero máquinas encontradas»: vuelve el sello del gancho
A['loop'] = idx('¿Tú', A['cero'])
frames = {k: max(0, int(round(out_words[v]['s'] * FPS)) - 3) for k, v in A.items()}
timeline = dict(duration=D, shots=dict(hook=0, **frames))
json.dump(timeline, open('src/polybius08/timeline.json', 'w'), indent=1)
print(f'voz: {y.shape[1] / SR:.2f} s (original {x.shape[1] / SR:.2f} s) · vídeo {D} frames = {D / FPS:.2f} s')
for k, v in timeline['shots'].items():
    print(f'{k:10s} {v:5d}  {v / FPS:6.2f} s')
