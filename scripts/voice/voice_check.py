"""
Listens to a take with Whisper and says whether it is clean: the words that were asked for, and nothing else.

Chatterbox sometimes keeps talking after the line: breathy murmuring, a garbled word, the label said twice.
It happens most on short labels. Two signals catch it:
  cer      character error rate of what Whisper heard against the line (extra or wrong words)
  unheard  seconds of audible sound that no heard word covers (quiet murmuring Whisper skips)

Used by generate-voices-local.py after every take, and on its own to scan recordings already made:
  scripts/voice/.venv/Scripts/python.exe scripts/voice/voice_check.py [--only de/cue.id ...] [--out report.csv]
Whisper mishears some clean one-word clips, so a flagged file is a file to listen to, not proof of a ghost.
"""
import re
import unicodedata
from math import gcd

import numpy as np

MAX_CER = 0.25
MAX_UNHEARD = 1.0
WHISPER_MODEL = "large-v3-turbo"


def _cer(ref: str, hyp: str) -> float:
    if not ref:
        return 0.0 if not hyp else 1.0
    prev = list(range(len(hyp) + 1))
    for i, rc in enumerate(ref, 1):
        cur = [i]
        for j, hc in enumerate(hyp, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (rc != hc)))
        prev = cur
    return prev[-1] / len(ref)


def _unheard(audio: np.ndarray, sr: int, words: list, floor_db: float = -40.0, pad: float = 0.2) -> float:
    hop = int(0.02 * sr)
    frames = audio[: len(audio) // hop * hop].reshape(-1, hop)
    if len(frames) == 0:
        return 0.0
    rms = np.sqrt((frames ** 2).mean(axis=1) + 1e-12)
    peak = np.sqrt((audio ** 2).max() + 1e-12)
    loud = 20 * np.log10(rms / peak) > floor_db
    covered = np.zeros(len(frames), dtype=bool)
    for w in words:
        covered[max(0, int((w["start"] - pad) / 0.02)): int((w["end"] + pad) / 0.02) + 1] = True
    return float((loud & ~covered).sum() * 0.02)


class Checker:
    def __init__(self, numbers_as_words, device: str):
        import whisper  # imported here so the generator runs without it, unchecked

        self._numbers = numbers_as_words
        self._model = whisper.load_model(WHISPER_MODEL, device=device)
        # The weights stay at full precision; only transcribe() runs in half precision on the card.
        # With model.half() every take failed ("expected scalar type Float but found Half"), so
        # Whisper's memory cannot be halved to fit a second run.
        self._fp16 = device == "cuda"
        if device == "cuda":
            import torch

            torch.cuda.empty_cache()

    def _norm(self, text: str, lang: str) -> str:
        text = self._numbers(text, lang)
        if lang == "tr":
            text = text.replace("İ", "i").replace("I", "ı")
        text = unicodedata.normalize("NFC", text.lower())
        return re.sub(r"\s+", " ", re.sub(r"[^\w\s]", " ", text)).strip()

    def check(self, audio: np.ndarray, sr: int, text: str, lang: str) -> dict:
        """audio: mono float32 in -1..1. Returns ok, score (lower is cleaner), cer, unheard, heard, and
        cut_at: seconds after which only extra sound follows the line, or None; first and last: when
        the first heard word starts and the last one ends, or None."""
        from scipy.signal import resample_poly

        g = gcd(sr, 16000)
        a16 = audio if sr == 16000 else resample_poly(audio, 16000 // g, sr // g).astype(np.float32)
        res = self._model.transcribe(a16, language=lang, word_timestamps=True, condition_on_previous_text=False,
                                     temperature=0.0, fp16=self._fp16)
        heard = res["text"].strip()
        words = [w for s in res["segments"] for w in s.get("words", [])]
        want = self._norm(text, lang)
        cer = _cer(want, self._norm(heard, lang))
        unheard = _unheard(audio, sr, words)
        # When the line itself comes first and the ghost after it ("Çıkarma. Hımm."), the take can be
        # saved by cutting after the last word of the line: the first words that match it well enough.
        cut_at = None
        for k in range(1, len(words)):
            if _cer(want, self._norm("".join(w["word"] for w in words[:k]), lang)) <= MAX_CER / 2:
                cut_at = words[k - 1]["end"] + 0.15
                break
        return {"ok": cer <= MAX_CER and unheard <= MAX_UNHEARD, "score": cer + 0.2 * unheard,
                "cer": round(cer, 3), "unheard": round(unheard, 2), "heard": heard, "cut_at": cut_at,
                "first": words[0]["start"] if words else None, "last": words[-1]["end"] if words else None}


def main() -> int:
    """Scan the recordings already made and write a CSV of every file, flagged ones marked."""
    import argparse, csv, importlib.util, json, sys, time
    from pathlib import Path

    import soundfile as sf
    import torch

    root = Path(__file__).resolve().parents[2]
    spec = importlib.util.spec_from_file_location("gen", root / "scripts/voice/generate-voices-local.py")
    gen = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gen)

    ap = argparse.ArgumentParser()
    ap.add_argument("--only", nargs="*", default=[], help="files as de/cue.id")
    ap.add_argument("--out", default=str(root / "scripts/voice/.local-cache/check-report.csv"))
    args = ap.parse_args()

    cues = json.loads(gen.CUES.read_text(encoding="utf-8"))
    items = []
    for c in cues:
        for lang, key in gen.LANGS:
            text = gen.spoken(c.get(key) or "", lang)
            p = gen.OUT / lang / f"{c['cueId']}.mp3"
            name = f"{lang}/{c['cueId']}"
            if text and p.exists() and not gen.is_placeholder(p) and (not args.only or name in args.only):
                items.append((name, lang, text, p))

    checker = Checker(gen.numbers_as_words, "cuda" if torch.cuda.is_available() else "cpu")
    rows, t0 = [], time.time()
    for n, (name, lang, text, path) in enumerate(items, 1):
        audio, sr = sf.read(str(path), dtype="float32")
        r = checker.check(audio if audio.ndim == 1 else audio.mean(axis=1), sr, text, lang)
        rows.append({"file": name, "ok": r["ok"], "cer": r["cer"], "unheard": r["unheard"],
                     "seconds": round(len(audio) / sr, 2), "text": text, "heard": r["heard"]})
        if n % 100 == 0:
            print(f"  {n}/{len(items)}  {time.time() - t0:.0f}s", flush=True)
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    with open(args.out, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()) if rows else ["file"])
        w.writeheader()
        w.writerows(rows)
    bad = [r for r in rows if not r["ok"]]
    print(f"{len(rows)} checked in {time.time() - t0:.0f}s, {len(bad)} flagged. Report: {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
