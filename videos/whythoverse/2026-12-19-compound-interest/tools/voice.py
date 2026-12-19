# Narration with Chatterbox (MIT, local GPU): one take per paragraph, Whisper-checked,
# then every caption line is timed from Whisper's word stamps and the takes are mixed into one track.
# Usage: python voice.py <script.json> <work_dir> <ref.wav> <out.wav> [paragraph_index | layout]
import sys, os, re, json, difflib, subprocess, truststore
truststore.inject_into_ssl()
os.environ.setdefault("HF_HOME", r"E:\tts\hf")
import torch, torchaudio as ta, librosa, numpy as np

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()

def num_words(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + num_words(n % 100))
    if n < 100000: return num_words(n // 1000) + " thousand" + ("" if n % 1000 == 0 else " " + num_words(n % 1000))
    if n < 10000000: return num_words(n // 100000) + " lakh" + ("" if n % 100000 == 0 else " " + num_words(n % 100000))
    return str(n)

def norm_words(s):
    s = s.lower().replace("%", " percent").replace("-", " ").replace("’", "'")
    s = re.sub(r"(\d)[,](?=\d)", r"\1", s)
    s = re.sub(r"\d+", lambda m: " " + num_words(int(m.group())) + " ", s)
    s = s.replace("lac ", "lakh ").replace("lack", "lakh")
    return re.sub(r"[^a-z' ]", " ", s).split()

def main():
    script, work, ref, out = sys.argv[1:5]
    only = sys.argv[5] if len(sys.argv) > 5 else None
    paras = json.load(open(script, encoding="utf8"))["paragraphs"]
    if only == "layout":
        return layout(paras, json.load(open(os.path.join(work, "words.json"))), work, out)
    only = int(only) if only is not None else None
    os.makedirs(work, exist_ok=True)
    wpath = os.path.join(work, "words.json")
    res = json.load(open(wpath)) if os.path.exists(wpath) else [None] * len(paras)
    from chatterbox.tts import ChatterboxTTS
    from transformers import pipeline
    model = ChatterboxTTS.from_pretrained(device="cuda")
    asr = pipeline("automatic-speech-recognition", model="openai/whisper-small.en", device=0)
    for i, lines in enumerate(paras):
        if only is not None and i != only: continue
        text = " ".join(lines)
        want = norm_words(text)
        best = None
        for attempt in range(5):
            torch.manual_seed(7 + attempt * 101 + i + (1000 if only is not None else 0))
            wav = model.generate(text, audio_prompt_path=ref, exaggeration=0.55, cfg_weight=0.45)
            p = os.path.join(work, f"p{i}.wav")
            ta.save(p, wav, model.sr)
            y, sr = librosa.load(p, sr=16000)
            r = asr({"raw": y, "sampling_rate": sr}, return_timestamps="word")
            got = norm_words(r["text"])
            score = difflib.SequenceMatcher(None, want, got).ratio()
            print(i, attempt, f"{score:.3f}", "|", r["text"].strip(), flush=True)
            if best is None or score > best[0]:
                best = (score, attempt, r, len(y) / sr)
                os.replace(p, os.path.join(work, f"p{i}_best.wav"))
            if score == 1.0: break
        score, attempt, r, dur = best
        os.replace(os.path.join(work, f"p{i}_best.wav"), os.path.join(work, f"p{i}.wav"))
        res[i] = {"i": i, "text": text, "score": score, "dur": dur, "asr": r["text"].strip(),
                  "words": [{"w": c["text"].strip(), "s": c["timestamp"][0], "e": c["timestamp"][1]} for c in r["chunks"]]}
        json.dump(res, open(wpath, "w"), indent=1)
    layout(paras, res, work, out)

def layout(paras, res, work, out, gap=0.3, lead_in=0.2, tail=0.8):
    t, lines_out, inputs, filters = lead_in, [], [], []
    for i, lines in enumerate(paras):
        p = res[i]
        # expand ASR chunks to normalized words, each carrying its chunk's time
        asr_w = []
        for c in p["words"]:
            ws = norm_words(c["w"])
            for k, w in enumerate(ws):
                span = (c["e"] or c["s"]) - c["s"]
                asr_w.append((w, c["s"] + span * k / len(ws), c["s"] + span * (k + 1) / len(ws)))
        script_w, owner = [], []
        for li, ln in enumerate(lines):
            for w in norm_words(ln):
                script_w.append(w); owner.append(li)
        times = [None] * len(script_w)
        sm = difflib.SequenceMatcher(None, script_w, [a[0] for a in asr_w])
        for a, b, n in sm.get_matching_blocks():
            for k in range(n): times[a + k] = asr_w[b + k][1:]
        known = [k for k, v in enumerate(times) if v]
        for k in range(len(times)):  # fill gaps from neighbours
            if times[k] is None:
                prev = max([j for j in known if j < k], default=None)
                nxt = min([j for j in known if j > k], default=None)
                s = times[prev][1] if prev is not None else 0.0
                e = times[nxt][0] if nxt is not None else p["dur"]
                times[k] = (s, e)
        y, sr = librosa.load(os.path.join(work, f"p{i}.wav"), sr=None)
        _, (a0, a1) = librosa.effects.trim(y, top_db=38)
        lead, end = max(0.0, a0 / sr - 0.03), min(p["dur"], a1 / sr + 0.05)
        speech = end - lead
        for li, ln in enumerate(lines):
            ks = [k for k, o in enumerate(owner) if o == li]
            s = times[ks[0]][0] - lead - 0.04
            e = times[ks[-1]][1] - lead
            lines_out.append({"p": i, "text": ln, "start": round(t + max(0, s), 3), "dur": round(max(0.25, e - max(0, s)), 3)})
        k = i
        inputs += ["-ss", f"{lead:.3f}", "-t", f"{speech:.3f}", "-i", os.path.join(work, f"p{i}.wav")]
        filters.append(f"[{k}]afade=t=in:d=0.02,afade=t=out:st={speech-0.04:.3f}:d=0.04,adelay={round(t*1000)}:all=1[a{k}]")
        t += speech + gap
    total = round(-(-(t - gap + tail) * 10 // 1) / 10, 1)
    fc = ";".join(filters) + ";" + "".join(f"[a{k}]" for k in range(len(paras))) + f"amix=inputs={len(paras)}:normalize=0,apad=whole_dur={total}[o]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc, "-map", "[o]", "-ar", "48000", "-t", str(total), out], check=True)
    json.dump({"total": total, "lines": lines_out}, open(os.path.join(work, "timing.json"), "w"), indent=1)
    print("TOTAL", total)

if __name__ == "__main__":
    main()
