"""
Local voice generator for KI-tty: Chatterbox Multilingual on this machine, no key and no daily limit.
The owner's Gemini-written script, fitted to the KI-tty contract: it reads scripts/voice/voice-cues.json
and writes public/audio/kitty/<lang>/<cueId>.mp3, the same names and folders as generate-voices.ts.

Setup, once:
  python3 -m venv scripts/voice/.venv
  scripts/voice/.venv/bin/pip install -r scripts/voice/requirements-local.txt

Reference voices (optional, 10 to 20 seconds of clean speech each, one per language):
  scripts/voice/reference-de.wav   a German speaker
  scripts/voice/reference-tr.wav   a Turkish speaker
Without them Chatterbox uses its built-in voice.

Usage:
  scripts/voice/.venv/bin/python scripts/voice/generate-voices-local.py [--only <cueId prefix>]
      [--lang de|tr] [--force] [--dry-run] [--limit N]
"""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

CUES = Path("scripts/voice/voice-cues.json")
OUT = Path("public/audio/kitty")
CACHE = Path("scripts/voice/.local-cache")
# What each file was made from, so a reworded line is made again.
MADE = CACHE / "made.json"
BITRATE_KBPS = 64
LANGS = [("de", "primaryText"), ("tr", "secondaryText")]

# emotion -> (exaggeration, cfg_weight). Higher exaggeration is livelier; lower cfg_weight is slower.
EMOTION_PARAMS = {
    "playful": (0.80, 0.35),
    "enthusiastic": (0.85, 0.35),
    "surprised": (0.82, 0.35),
    "curious": (0.65, 0.45),
    "warm": (0.50, 0.50),
    "encouraging": (0.55, 0.48),
}
DEFAULT_PARAMS = (0.60, 0.45)


# Signs the voice would skip or spell out, said as words. The shown text keeps the signs.
SIGNS = {
    "de": {"×": " mal ", "−": " minus ", "+": " plus ", "≠": " ist nicht gleich ", "=": " ist gleich ", "÷": " geteilt durch "},
    "tr": {"×": " çarpı ", "−": " eksi ", "+": " artı ", "≠": " eşit değildir ", "=": " eşittir ", "÷": " bölü "},
}


def spoken(text: str, lang: str = "de") -> str:
    # The multilingual model reads <laugh> style tags aloud, so they are dropped.
    text = re.sub(r"<[^>]+>", " ", text)
    text = text.replace("KI-tty", "Kitty").replace("ß", "ss")
    text = re.sub(r"[«»„“”\"]", "", text)
    for sign, word in SIGNS[lang].items():
        text = text.replace(sign, word)
    return re.sub(r"\s+", " ", text).strip()


def reference(lang: str) -> str | None:
    path = Path(f"scripts/voice/reference-{lang}.wav")
    return str(path) if path.exists() else None


def signature(text: str, lang: str, params: tuple[float, float], ref: str | None) -> str:
    return hashlib.sha256(json.dumps([text, lang, params, ref or "default"]).encode()).hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="make only cues whose id starts with this")
    ap.add_argument("--lang", choices=["de", "tr"], help="make only this language")
    ap.add_argument("--force", action="store_true", help="make every file again")
    ap.add_argument("--dry-run", action="store_true", help="list what would be made, load nothing")
    ap.add_argument("--limit", type=int, help="stop after this many files")
    args = ap.parse_args()

    cues = json.loads(CUES.read_text(encoding="utf-8"))
    CACHE.mkdir(parents=True, exist_ok=True)
    made: dict[str, str] = json.loads(MADE.read_text(encoding="utf-8")) if MADE.exists() else {}

    jobs = []
    for cue in cues:
        cue_id = cue["cueId"]
        if args.only and not cue_id.startswith(args.only):
            continue
        params = EMOTION_PARAMS.get(cue.get("emotion", ""), DEFAULT_PARAMS)
        for lang, key in LANGS:
            if args.lang and lang != args.lang:
                continue
            text = spoken(cue.get(key) or "", lang)
            if not text:
                continue
            ref = reference(lang)
            sig = signature(text, lang, params, ref)
            out = OUT / lang / f"{cue_id}.mp3"
            name = f"{lang}/{cue_id}"
            # A file from another generator has no record here and is left alone unless --force.
            if out.exists() and not args.force and made.get(name, sig) == sig:
                continue
            jobs.append((name, out, text, lang, params, ref, sig))
    if args.limit:
        jobs = jobs[: args.limit]

    chars = sum(len(j[2]) for j in jobs)
    print(f"{len(jobs)} files to make, {chars} characters of text.")
    if args.dry_run or not jobs:
        for name, _, text, *_ in jobs[:20]:
            print(f"  {name}: {text[:60]}")
        return 0

    import lameenc
    import numpy as np
    import torch
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS

    device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
    print(f"Loading Chatterbox Multilingual on {device}...")
    model = ChatterboxMultilingualTTS.from_pretrained(device=device)

    failed = 0
    for i, (name, out, text, lang, params, ref, sig) in enumerate(jobs, start=1):
        print(f"[{i}/{len(jobs)}] {name} (ref={ref or 'default'})", flush=True)
        try:
            kwargs = {"text": text, "language_id": lang, "exaggeration": params[0], "cfg_weight": params[1]}
            if ref:
                kwargs["audio_prompt_path"] = ref
            wav = model.generate(**kwargs)
            pcm = np.clip(wav.squeeze().cpu().numpy() * 32767.0, -32768, 32767).astype(np.int16)
            enc = lameenc.Encoder()
            enc.set_bit_rate(BITRATE_KBPS)
            enc.set_in_sample_rate(model.sr)
            enc.set_channels(1)
            enc.set_quality(2)
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(bytes(enc.encode(pcm.tobytes()) + enc.flush()))
            made[name] = sig
        except Exception as err:  # one bad line must not stop the run
            failed += 1
            print(f"  failed, skipped: {err}", flush=True)
        if i % 10 == 0:
            MADE.write_text(json.dumps(made, indent=1), encoding="utf-8")
    MADE.write_text(json.dumps(made, indent=1), encoding="utf-8")
    print(f"Done: {len(jobs) - failed} made, {failed} failed.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
