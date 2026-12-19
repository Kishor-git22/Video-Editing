"""Word start times for a style-study reference, so sound cues can be told apart from speech.

Usage (Python with torch, transformers and librosa, e.g. E:\\tts\\chatterbox):
    python -I library/style-study/tools/words.py renders/_style-study/vox/<id>/source.mp4 [...]
Writes words.json next to each source: [{"w": word, "s": start, "e": end}, ...]. Runs Whisper small.en on the GPU.
"""
import json
import os
import subprocess
import sys
import tempfile

import truststore

truststore.inject_into_ssl()
os.environ.setdefault("HF_HOME", r"E:\tts\hf")

import librosa  # noqa: E402
from transformers import pipeline  # noqa: E402

asr = pipeline("automatic-speech-recognition", model="openai/whisper-small.en", device=0, chunk_length_s=30)

for src in sys.argv[1:]:
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, "a.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
        y, sr = librosa.load(wav, sr=16000)
    out = asr({"raw": y, "sampling_rate": sr}, return_timestamps="word")
    words = [{"w": c["text"].strip(), "s": round(c["timestamp"][0], 2), "e": round(c["timestamp"][1] or c["timestamp"][0], 2)} for c in out["chunks"]]
    dest = os.path.join(os.path.dirname(src), "words.json")
    with open(dest, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False)
    print(f"{len(words)} words -> {dest}")
