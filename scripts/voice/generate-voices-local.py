"""
KI-tty's voice generator (ADR-0027): Chatterbox Multilingual on this machine, no key and no daily limit.
It reads scripts/voice/voice-cues.json and writes public/audio/kitty/<lang>/<cueId>.mp3. The method is
in scripts/voice/README.md; the Windows PC runs it through scripts/voice/windows/run.ps1.

The Windows PC records; scripts/voice/windows/setup.ps1 sets it up. Setup on the Mac, once, for short
runs (the Mac runs short of memory on long ones):
  python3.11 -m venv scripts/voice/.venv
  scripts/voice/.venv/bin/pip install -r scripts/voice/requirements-local.txt

The voice: scripts/voice/reference-de.wav and reference-tr.wav. They are KI-tty's voice; a changed one
makes every recording again.

Usage:
  scripts/voice/.venv/bin/python scripts/voice/generate-voices-local.py [--only <cueId prefix>]
      [--lang de|tr] [--force] [--dry-run] [--limit N] [--write-queue] [--tries N] [--no-check]
Every take is checked by ear with Whisper (voice_check.py) and made again, up to --tries times (5 for lines under 15 characters), when it
has extra or garbled words or murmuring. Takes still flagged after the last try are kept (the cleanest
one) and listed in scripts/voice/.local-cache/flagged.json for a person to listen to.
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
FLAGGED = CACHE / "flagged.json"
# Created by voice.cmd stop (scripts/voice/windows/voice.ps1): the run finishes the file it is on, saves,
# then run.ps1 commits, pushes and ends.
STOP = CACHE / "stop"
# Part of every signature: raising it makes every recording again. 2: lines end with a full stop when
# spoken, every take is checked with Whisper (the version 1 takes had ghost murmuring), takes are seeded,
# trimmed and evened out in loudness. 3: each take ends 0.25 s after its last word (version 2 kept quiet
# tones, hiss and rumble after the speech) and loses everything below 80 Hz.
GENERATOR_VERSION = 3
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
# Short labels ("Minus", "Weiter") are where Chatterbox most often keeps talking after the word. Less
# randomness and more tries keep them clean; full sentences keep the model's livelier default.
SHORT_CHARS = 15
SHORT_TEMPERATURE = 0.5
SHORT_TRIES = 5
LOUDNESS_LUFS = -16.0


def to_speech(audio, sr: int, verdict: dict):
    """Keeps the take from just before the first heard word to just after the last, with short fades.
    After the last word Chatterbox can leave a quiet tone, hiss or rumble the loudness trim keeps."""
    import numpy as np

    if verdict.get("first") is None or verdict.get("last") is None:
        return audio
    a = audio[max(0, int((verdict["first"] - 0.15) * sr)): min(len(audio), int((verdict["last"] + 0.25) * sr))].copy()
    fade_in, fade_out = int(0.02 * sr), int(0.06 * sr)
    if len(a) > fade_in + fade_out:
        a[:fade_in] *= np.linspace(0, 1, fade_in, dtype=np.float32)
        a[-fade_out:] *= np.linspace(1, 0, fade_out, dtype=np.float32)
    return a


def finish(audio, sr: int):
    """Trims silence at both ends (a little air stays) and evens loudness out to LOUDNESS_LUFS, so no
    line is much louder or quieter than the one before it."""
    import numpy as np
    import pyloudnorm
    from scipy.signal import butter, sosfiltfilt

    # Nothing of the voice lies below 80 Hz; rumble and hum there make a line sound dirty.
    audio = sosfiltfilt(butter(4, 80, "highpass", fs=sr, output="sos"), audio).astype(np.float32)
    hop = int(0.01 * sr)
    frames = audio[: len(audio) // hop * hop].reshape(-1, hop)
    if len(frames):
        db = 20 * np.log10(np.sqrt((frames ** 2).mean(axis=1) + 1e-12) / (np.abs(audio).max() + 1e-12))
        loud = np.nonzero(db > -45)[0]
        if len(loud):
            audio = audio[max(0, loud[0] * hop - int(0.08 * sr)): min(len(audio), (loud[-1] + 1) * hop + int(0.2 * sr))]
    if len(audio) >= int(0.4 * sr):  # the meter needs at least 400 ms
        lufs = pyloudnorm.Meter(sr).integrated_loudness(audio)
        if np.isfinite(lufs):
            audio = audio * 10 ** ((LOUDNESS_LUFS - lufs) / 20)
    peak = np.abs(audio).max()
    if peak > 0.89:  # -1 dBFS, so the MP3 never clips
        audio = audio * (0.89 / peak)
    return audio.astype(np.float32)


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


# Lines the voice cannot say as written: Chatterbox returns no audio at all for the Turkish "on" (ten), in any form
# tried (on, On., On!, On…), so the vowel-held "Onnn!" is given instead.
# Only what the voice is given changes; the line's text in the app stays the same.
SAY_INSTEAD = {"tr/num.n10": "Onnn!"}


def spoken_line(cue: dict, key: str, lang: str) -> str:
    return SAY_INSTEAD.get(f"{lang}/{cue['cueId']}") or spoken(cue.get(key) or "", lang)


def spoken(text: str, lang: str = "de") -> str:
    # The multilingual model reads <laugh> style tags aloud, so they are dropped.
    text = re.sub(r"<[^>]+>", " ", text)
    text = text.replace("KI-tty", "Kitty").replace("ß", "ss")
    text = re.sub(r"[«»„“”\"]", "", text)
    for sign, word in SIGNS[lang].items():
        text = text.replace(sign, word)
    text = numbers_as_words(text, lang)
    text = re.sub(r"\s+", " ", text).strip()
    # Without an end mark Chatterbox often keeps talking after the line (murmuring, the word again).
    if text and not re.search(r"[.!?…]$", text):
        text = text.rstrip(":;,") + "."
    return text


def reference(lang: str) -> str | None:
    # The returned text goes into the signature: repo-relative with forward slashes on every machine,
    # or a file made on the Mac would look reworded on Windows and be made again.
    rel = f"scripts/voice/reference-{lang}.wav"
    return rel if (ROOT / rel).exists() else None


def merge_into(path: Path, changed: dict, removed: set, ascii_only: bool = True) -> None:
    """Writes this run's entries into a shared record file. Only one run records at a time (two do not
    fit on the card: scripts/voice/windows/README.md). Still, the file is re-read under a lock and only
    this run's entries are added, so a second run started by mistake never wipes the first one's work."""
    import os
    import time

    lock = path.with_suffix(".lock")
    for _ in range(600):
        try:
            fd = os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            break
        except FileExistsError:
            time.sleep(0.05)
    else:
        lock.unlink(missing_ok=True)  # a run that crashed while holding it
        fd = os.open(lock, os.O_CREAT | os.O_WRONLY)
    try:
        data = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
        data.update(changed)
        for key in removed:
            data.pop(key, None)
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(data, ensure_ascii=ascii_only, indent=1), encoding="utf-8", newline="\n")
        os.replace(tmp, path)
    finally:
        os.close(fd)
        lock.unlink(missing_ok=True)


def is_placeholder(path: Path) -> bool:
    return path.stat().st_size == len(PLACEHOLDER) and path.read_bytes() == PLACEHOLDER


def still_stale(cue: dict, lang: str, path: Path) -> bool:
    """A take extract-cues marked stale (stale:<sha1 of the file, 10 hex>) that is still the same file on disk.
    Once a run has made a new take, the file differs and the line counts as done, without voice:cues first."""
    take = str((cue.get("takes") or {}).get(lang, ""))
    if not take.startswith("stale:"):
        return False
    return path.exists() and hashlib.sha1(path.read_bytes()).hexdigest()[:10] == take[len("stale:"):]


def signature(text: str, lang: str, params: tuple[float, float], ref: str | None) -> str:
    return hashlib.sha256(json.dumps([text, lang, params, ref or "default", GENERATOR_VERSION]).encode()).hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="make only cues whose id starts with this")
    ap.add_argument("--lang", choices=["de", "tr"], help="make only this language")
    ap.add_argument("--force", action="store_true", help="make every file again")
    ap.add_argument("--dry-run", action="store_true", help="list what would be made, load nothing")
    ap.add_argument("--limit", type=int, help="stop after this many files")
    ap.add_argument("--write-queue", action="store_true", help="write scripts/voice/queue.json (what is left to make), load nothing")
    ap.add_argument("--tries", type=int, default=3, help="takes per file at most, when the check flags a take")
    ap.add_argument("--no-check", action="store_true", help="skip the Whisper check (one take per file)")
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
            text = spoken_line(cue, key, lang)
            if not text:
                continue
            ref = reference(lang)
            sig = signature(text, lang, params, ref)
            out = OUT / lang / f"{cue_id}.mp3"
            name = f"{lang}/{cue_id}"
            # A file from another generator has no record here and is left alone unless --force.
            # A take extract-cues marked stale was made for an older wording of the line (P3).
            # Only while the file is still that take: a remade file counts as done, or a run would remake it forever.
            stale = still_stale(cue, lang, out)
            if out.exists() and not args.force and not stale and not is_placeholder(out) and made.get(name, sig) == sig:
                continue
            jobs.append((name, out, text, lang, params, ref, sig))
    # Lines with no voice yet (the placeholder clip, or no file) come before remakes of older takes:
    # a placeholder is silence for the child, an older take is only less clean.
    jobs.sort(key=lambda j: 0 if not j[1].exists() or is_placeholder(j[1]) else 1)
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
    checker = None
    if not args.no_check:
        try:
            sys.path.insert(0, str(Path(__file__).resolve().parent))
            from voice_check import Checker

            checker = Checker(numbers_as_words, device)
        except ImportError:
            print("Whisper is not installed: takes are not checked. Install openai-whisper, or pass --no-check.")
            return 1
    new_made: dict[str, str] = {}
    new_flagged: dict[str, dict] = {}
    cleared: set[str] = set()

    def save() -> None:
        merge_into(MADE, new_made, set())
        merge_into(FLAGGED, new_flagged, cleared, ascii_only=False)

    failed = still_flagged = 0
    for i, (name, out, text, lang, params, ref, sig) in enumerate(jobs, start=1):
        if STOP.exists():
            print("Stopped on request.", flush=True)
            break
        print(f"[{i}/{len(jobs)}] {name} (ref={ref or 'default'})", flush=True)
        try:
            kwargs = {"text": text, "language_id": lang, "exaggeration": params[0], "cfg_weight": params[1]}
            if ref:
                kwargs["audio_prompt_path"] = str(ROOT / ref)
            short = len(text) < SHORT_CHARS
            if short:
                kwargs["temperature"] = SHORT_TEMPERATURE
            best = None
            for take in range(1, ((SHORT_TRIES if short else args.tries) if checker else 1) + 1):
                # Seeded from the line and the take, so a run can be repeated take for take.
                torch.manual_seed(int(sig[:8], 16) + take)
                audio = finish(model.generate(**kwargs).squeeze().cpu().numpy().astype(np.float32), model.sr)
                verdict = checker.check(audio, model.sr, text, lang) if checker else {"ok": True, "score": 0}
                if not verdict["ok"] and verdict.get("cut_at") and verdict["cut_at"] < len(audio) / model.sr - 0.3:
                    cut = finish(audio[: int(verdict["cut_at"] * model.sr)], model.sr)
                    second = checker.check(cut, model.sr, text, lang)
                    if second["ok"]:
                        print(f"  take {take}: cut after the line (heard: {verdict['heard'][:60]})", flush=True)
                        audio, verdict = cut, second
                if best is None or verdict["score"] < best[1]["score"]:
                    best = (audio, verdict)
                if verdict["ok"]:
                    break
                print(f"  take {take} flagged: cer {verdict['cer']}, unheard {verdict['unheard']}s, heard: {verdict['heard'][:80]}", flush=True)
            audio, verdict = best
            if checker:
                audio = finish(to_speech(audio, model.sr, verdict), model.sr)
            if verdict["ok"]:
                cleared.add(name)
                new_flagged.pop(name, None)
            else:
                still_flagged += 1
                cleared.discard(name)
                new_flagged[name] = {"text": text, "heard": verdict["heard"], "cer": verdict["cer"], "unheard": verdict["unheard"]}
            pcm = np.clip(audio * 32767.0, -32768, 32767).astype(np.int16)
            enc = lameenc.Encoder()
            enc.set_bit_rate(BITRATE_KBPS)
            enc.set_in_sample_rate(model.sr)
            enc.set_channels(1)
            enc.set_quality(2)
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(bytes(enc.encode(pcm.tobytes()) + enc.flush()))
            new_made[name] = sig
        except Exception as err:  # one bad line must not stop the run
            failed += 1
            print(f"  failed, skipped: {err}", flush=True)
        # Saved after every file, so a run that is killed or loses power never forgets a finished file.
        save()
    save()
    print(f"Done: {len(new_made)} made, {failed} failed, {still_flagged} kept but flagged (listen: {FLAGGED.relative_to(ROOT).as_posix()}).")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
