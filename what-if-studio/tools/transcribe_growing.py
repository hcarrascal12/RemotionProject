"""Transcribe public/video_1.mp4 with Whisper (faster-whisper) -> src/growing/data/transcript.json
Usage: python3 tools/transcribe_growing.py [model]   (default: small; try medium for more accuracy)
Install: pip install faster-whisper
"""
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

model_name = sys.argv[1] if len(sys.argv) > 1 else "small"
# decode with ffmpeg ourselves (avoids PyAV version issues): 16 kHz mono float32
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "public/video_1.mp4", "-t", "55", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], check=True, capture_output=True).stdout
audio = np.frombuffer(raw, dtype=np.float32)
model = WhisperModel(model_name, device="cpu", compute_type="int8")
segs, info = model.transcribe(audio, language="es", word_timestamps=True, vad_filter=False, beam_size=5, condition_on_previous_text=False)
out = []
for s in segs:
    out.append({"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip(),
                "words": [{"w": w.word.strip(), "start": round(w.start, 2), "end": round(w.end, 2)} for w in s.words]})
json.dump(out, open("src/growing/data/transcript.json", "w"), ensure_ascii=False, indent=1)
for s in out: print(f'{s["start"]:6.2f}-{s["end"]:6.2f}  {s["text"]}')
