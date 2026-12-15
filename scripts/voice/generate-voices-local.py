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
      [--lang de|tr] [--force] [--dry-run] [--limit N] [--write-queue]
On Windows with an NVIDIA card: scripts/voice/windows/README.md.
"""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

# Every path hangs on the repo root, so the script writes to the same place from any folder and on
# macOS and Windows alike.
ROOT = Path(__file__).resolve().parents[2]
CUES = ROOT / "scripts/voice/voice-cues.json"
OUT = ROOT / "public/audio/kitty"
CACHE = ROOT / "scripts/voice/.local-cache"
QUEUE = ROOT / "scripts/voice/queue.json"
# A line without a recording holds a copy of this clip under its own file name.
PLACEHOLDER = (ROOT / "scripts/voice/placeholder/todo.mp3").read_bytes()
# What each file was made from, so a reworded line is made again.
# Written with "\n" line ends on every machine, or Windows would change every line of it in git.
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


DE_ONES = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf",
           "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"]
DE_TENS = ["", "", "zwanzig", "dreissig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"]
TR_ONES = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"]
TR_TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"]


def number_de(n: int, last: bool = True) -> str:
    """German number word, written together. `last` False gives "ein" inside a word (einundzwanzig, eintausend)."""
    if n < 20:
        return DE_ONES[n] if (n != 1 or last) else "ein"
    if n < 100:
        tens, ones = divmod(n, 10)
        return (number_de(ones, False) + "und" if ones else "") + DE_TENS[tens]
    if n < 1000:
        h, rest = divmod(n, 100)
        return (number_de(h, False) if h > 1 else "") + "hundert" + (number_de(rest, last) if rest else "")
    if n < 1_000_000:
        t, rest = divmod(n, 1000)
        return (number_de(t, False) if t > 1 else "") + "tausend" + (number_de(rest, last) if rest else "")
    return str(n)


def number_tr(n: int) -> str:
    if n < 10:
        return TR_ONES[n]
    if n < 100:
        tens, ones = divmod(n, 10)
        return TR_TENS[tens] + (" " + TR_ONES[ones] if ones else "")
    if n < 1000:
        h, rest = divmod(n, 100)
        return (TR_ONES[h] + " " if h > 1 else "") + "yüz" + (" " + number_tr(rest) if rest else "")
    if n < 1_000_000:
        t, rest = divmod(n, 1000)
        return (number_tr(t) + " " if t > 1 else "") + "bin" + (" " + number_tr(rest) if rest else "")
    return str(n)


def numbers_as_words(text: str, lang: str) -> str:
    """The model stumbles over digits, so every number is spelled out the way it is said."""
    # "05" is said digit by digit (null fünf): KI-tty's zero-in-front claim depends on hearing the zero.
    def digits(m: re.Match) -> str:
        say = number_tr if lang == "tr" else number_de
        return " ".join(say(int(d)) for d in m.group(0))

    text = re.sub(r"\b0\d+", digits, text)
    if lang == "tr":
        # 89'u is said as one word: seksen dokuzu.
        return re.sub(r"(\d+)'?", lambda m: number_tr(int(m.group(1))), text)

    def de(m: re.Match) -> str:
        n = int(m.group(1))
        # "1 Apfel" is "ein Apfel"; a 1 on its own is "eins". (The gender is not known: "eine" is not made.)
        if n == 1 and re.match(r"[ -][A-ZÄÖÜ]", text[m.end():]):
            return "ein"
        return number_de(n)

    return re.sub(r"(\d+)", de, text)


def spoken(text: str, lang: str = "de") -> str:
    # The multilingual model reads <laugh> style tags aloud, so they are dropped.
    text = re.sub(r"<[^>]+>", " ", text)
    text = text.replace("KI-tty", "Kitty").replace("ß", "ss")
    text = re.sub(r"[«»„“”\"]", "", text)
    for sign, word in SIGNS[lang].items():
        text = text.replace(sign, word)
    text = numbers_as_words(text, lang)
    return re.sub(r"\s+", " ", text).strip()


def reference(lang: str) -> str | None:
    # The returned text goes into the signature: repo-relative with forward slashes on every machine,
    # or a file made on the Mac would look reworded on Windows and be made again.
    rel = f"scripts/voice/reference-{lang}.wav"
    return rel if (ROOT / rel).exists() else None


def is_placeholder(path: Path) -> bool:
    return path.stat().st_size == len(PLACEHOLDER) and path.read_bytes() == PLACEHOLDER


def signature(text: str, lang: str, params: tuple[float, float], ref: str | None) -> str:
    return hashlib.sha256(json.dumps([text, lang, params, ref or "default"]).encode()).hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="make only cues whose id starts with this")
    ap.add_argument("--lang", choices=["de", "tr"], help="make only this language")
    ap.add_argument("--force", action="store_true", help="make every file again")
    ap.add_argument("--dry-run", action="store_true", help="list what would be made, load nothing")
    ap.add_argument("--limit", type=int, help="stop after this many files")
    ap.add_argument("--write-queue", action="store_true", help="write scripts/voice/queue.json (what is left to make), load nothing")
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
            if out.exists() and not args.force and not is_placeholder(out) and made.get(name, sig) == sig:
                continue
            jobs.append((name, out, text, lang, params, ref, sig))
    if args.limit:
        jobs = jobs[: args.limit]

    chars = sum(len(j[2]) for j in jobs)
    print(f"{len(jobs)} files to make, {chars} characters of text.")
    if args.write_queue:
        files = [
            {"file": f"public/audio/kitty/{name}.mp3", "lang": lang, "cueId": name.split("/", 1)[1], "why": "new" if not out.exists() or is_placeholder(out) else "reworded", "text": text}
            for name, out, text, lang, *_ in jobs
        ]
        summary = {"files": len(files), "characters": chars, "de": sum(f["lang"] == "de" for f in files), "tr": sum(f["lang"] == "tr" for f in files)}
        QUEUE.write_text(json.dumps({"summary": summary, "files": files}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
        print(f"Queue written to {QUEUE.relative_to(ROOT).as_posix()}.")
        return 0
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
                kwargs["audio_prompt_path"] = str(ROOT / ref)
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
            MADE.write_text(json.dumps(made, indent=1), encoding="utf-8", newline="\n")
    MADE.write_text(json.dumps(made, indent=1), encoding="utf-8", newline="\n")
    print(f"Done: {len(jobs) - failed} made, {failed} failed.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
