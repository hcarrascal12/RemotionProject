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
# Guion v14 (toma del 29-nov-2026, 43,5 s). La voz dice «Polibius» y «Pórtland»; en pantalla va «Polybius» y «Portland».
SCRIPT = ('Todos te cuentan que la máquina arcade *Polybius* volvía locos a los niños en *Portland*. '
          'Pero casi seguro la *máquina* se inventó para *promocionar* una web de arcades. '
          'Aunque lo que sí pasó en 1981 explica de dónde salió. '
          'Nadie ha encontrado una sola *máquina*: ni *revistas*, ni *archivos*, ni rastro de su *empresa*. '
          'Dos jugadores se sintieron *mal* el mismo día, en la misma sala. '
          'Diez días después, allanaron arcades por *apuestas* ilegales. '
          'Poco antes, el *FBI* ya había fotografiado las iniciales de los récords en las pantallas… como los «hombres de *negro*» del mito. '
          'De ahí sacó la *leyenda* su parte real. Lo que se inventó fue la *máquina*. '
          '*Cero* máquinas encontradas. ¿Tú ya lo conocías… o te lo habías *creído*?')
MAX_D = 41.9  # objetivo del usuario: 41–42 s. Si la voz recortada pasa de aquí, se acelera (sin cambiar el tono, máx. ×1,08)
TOKENS = SCRIPT.split()

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'public/polybius08/voz-raw.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.astype(np.float64)
words = json.load(open('out/polybius08/voz-raw-words.json'))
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
if last_e + TAIL > MAX_D:
    TEMPO = min(1.08, (last_e + TAIL) / MAX_D)
    sp = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', f'atempo={TEMPO:.4f}', '-f', 'f32le', '-'],
                        input=y.T.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    y = np.frombuffer(sp, dtype=np.float32).reshape(-1, 2).T.astype(np.float64)
    for w in out_words:
        w['s'] = round(w['s'] / TEMPO, 3); w['e'] = round(w['e'] / TEMPO, 3)
    last_e = out_words[-1]['e']
    print(f'voz acelerada ×{TEMPO:.3f} (atempo, mismo tono)')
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
A['legend'] = idx('volvía')
A['quote'] = idx('Pero')  # «Pero casi seguro la máquina se inventó…»: la cita de Inverse
A['web'] = idx('promocionar')  # «…para promocionar una web de arcades»: la cabecera de coinop.org
A['aunque'] = idx('Aunque')
A['year'] = idx('1981', A['aunque'])  # la cinta roja «1981»
A['origen'] = idx('de', A['year'])  # «explica de dónde salió»
A['nadie'] = idx('Nadie')
A['magazines'] = idx('ni', A['nadie'])  # «ni revistas»
A['termA'] = idx('ni', A['magazines'] + 1)  # «ni archivos»
A['termB'] = idx('ni', A['termA'] + 1)  # «ni rastro de su empresa»
A['migrana'] = idx('Dos')
A['asteroids'] = idx('el', A['migrana'])  # «el mismo día, en la misma sala»
A['apuestas'] = idx('Diez')
A['fbiA'] = idx('Poco')
A['records'] = idx('iniciales')
A['fbiB'] = idx('como', A['records'])
A['parte'] = idx('De', A['fbiB'])
A['inventada'] = idx('Lo', A['parte'])
A['cero'] = idx('Cero')
A['loop'] = idx('¿Tú', A['cero'])
frames = {k: max(0, int(round(out_words[v]['s'] * FPS)) - 3) for k, v in A.items()}
timeline = dict(duration=D, shots=dict(hook=0, **frames))
json.dump(timeline, open('src/polybius08/timeline.json', 'w'), indent=1)
print(f'voz: {y.shape[1] / SR:.2f} s (original {x.shape[1] / SR:.2f} s) · vídeo {D} frames = {D / FPS:.2f} s')
for k, v in timeline['shots'].items():
    print(f'{k:10s} {v:5d}  {v / FPS:6.2f} s')
