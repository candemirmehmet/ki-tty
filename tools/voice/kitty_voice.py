"""KI-tty's voice, generated at build time with free local Piper voices (no network, no AI service).

Every voice is shifted to the same target pitch, so KI-tty sounds like the same cat in German and
Turkish. "Miau!", "Miyav!", "Schnurr!" and "Mır mır!" are replaced by synthesised cat sounds instead
of being read out. Each line has a mood that sets pacing, pitch and (for the emotional voice) the speaker.

Usage:
  .venv/bin/python kitty_voice.py scan        # find the brightest speakers in the 236-speaker German model
  .venv/bin/python kitty_voice.py samples     # build the listening-test samples and samples.json
  KITTY_F0=230 .venv/bin/python kitty_voice.py samples   # add a set at another target pitch
  KITTY_NATURAL=1 .venv/bin/python kitty_voice.py samples # add a set at each voice's own pitch (no shift)

Natural mode also renders every installed Apple "(Premium)" or "(Enhanced)" German and Turkish voice.
"""
import io, json, os, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
from piper import PiperVoice, SynthesisConfig

HERE = Path(__file__).resolve().parent
MODELS = HERE / "models"
OUT = HERE.parents[1] / "prototype" / "voice-samples"
SR = 24000            # output sample rate
# 300 Hz is bright and cartoon-like; lower targets distort less (the male Turkish voice shifts about 2.5x at 300).
TARGET_F0 = float(os.environ.get("KITTY_F0", "230"))
# No pitch shift and no brightening: the voice's own pitch, with only the small mood lift.
NATURAL = os.environ.get("KITTY_NATURAL") == "1"
MAX_SHIFT = 2.4

MOODS = {             # length_scale (pacing), pitch multiplier on top of TARGET_F0, emotional-voice speaker
    "curious":  dict(length=1.05, pitch=1.00, emo="neutral"),
    "happy":    dict(length=0.95, pitch=1.06, emo="amused"),
    "surprised": dict(length=1.00, pitch=1.08, emo="surprised"),
    "confused": dict(length=1.15, pitch=1.00, emo="surprised"),
    "sleepy":   dict(length=1.30, pitch=0.90, emo="sleepy"),
}
CAT_SOUNDS = [(r"^(Miau|Miyav)!\s*", "meow"), (r"^(Schnurr|Mır mır)!\s*", "purr")]

_voices: dict[str, PiperVoice] = {}


def voice(name: str) -> PiperVoice:
    if name not in _voices:
        _voices[name] = PiperVoice.load(str(MODELS / f"{name}.onnx"))
    return _voices[name]


def synth(model: str, text: str, length: float, speaker: int | None = None) -> tuple[np.ndarray, int]:
    if model.startswith("say:"):  # macOS system voice, rendered to a file at build time (offline)
        aiff = HERE / "work" / "say.aiff"
        subprocess.run(["say", "-v", model[4:], "-r", str(int(175 / length)), "-o", str(aiff), text], check=True)
        p = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(aiff), "-f", "s16le", "-ar", "22050", "-ac", "1", "-"],
                           capture_output=True, check=True)
        return np.frombuffer(p.stdout, dtype=np.int16).astype(np.float32) / 32768, 22050
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        voice(model).synthesize_wav(text, w, SynthesisConfig(speaker_id=speaker, length_scale=length,
                                                             noise_scale=0.75, noise_w_scale=0.9))
    buf.seek(0)
    with wave.open(buf, "rb") as w:
        sr = w.getframerate()
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return a, sr


def f0_median(a: np.ndarray, sr: int) -> float:
    """Median pitch of voiced frames, by autocorrelation (70 to 500 Hz)."""
    frame, hop = int(0.04 * sr), int(0.01 * sr)
    lo, hi = int(sr / 500), int(sr / 70)
    rms_all = np.sqrt(np.mean(a ** 2)) + 1e-9
    f0s = []
    for i in range(0, len(a) - frame, hop):
        x = a[i:i + frame] * np.hanning(frame)
        if np.sqrt(np.mean(x ** 2)) < 0.5 * rms_all:
            continue
        ac = np.correlate(x, x, "full")[frame - 1:]
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] > 0.35 * ac[0]:
            f0s.append(sr / lag)
    return float(np.median(f0s)) if f0s else 0.0


def ffmpeg(a: np.ndarray, sr: int, af: str) -> np.ndarray:
    raw = (np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()
    p = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                        "-af", af, "-f", "s16le", "-ar", str(SR), "-ac", "1", "-"], input=raw, capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.int16).astype(np.float32) / 32768


def kittyfy(a: np.ndarray, sr: int, factor: float) -> np.ndarray:
    """Raise pitch by `factor` at constant speed, brighten slightly, and even out loudness."""
    if NATURAL:  # gentle: no brightening, light compression
        if abs(factor - 1) < 0.01:
            return ffmpeg(a, sr, f"aresample={SR},acompressor=threshold=-20dB:ratio=2,loudnorm=I=-16:TP=-1.5")
        return ffmpeg(a, sr, f"asetrate={sr * factor:.0f},aresample={SR},atempo={1 / factor:.4f},"
                              "acompressor=threshold=-20dB:ratio=2,loudnorm=I=-16:TP=-1.5")
    tempo = 1 / factor
    chain = []
    while tempo < 0.5:
        chain.append("atempo=0.5")
        tempo /= 0.5
    chain.append(f"atempo={tempo:.4f}")
    af = f"asetrate={sr * factor:.0f},aresample={SR}," + ",".join(chain) + \
         ",highshelf=f=3500:g=3,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5"
    return ffmpeg(a, sr, af)


def meow(dur: float = 0.6) -> np.ndarray:
    """A vowel-like 'miaow': harmonics shaped by a moving formant."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f0 = np.interp(t, [0, 0.18, dur], [520, 880, 600])
    formant = np.interp(t, [0, 0.2, dur], [900, 1800, 1100])
    phase = 2 * np.pi * np.cumsum(f0) / SR
    out = np.zeros_like(t)
    for k in range(1, 12):
        amp = np.exp(-((k * f0 - formant) / 450) ** 2) + 0.15 / k
        out += amp * np.sin(k * phase)
    env = np.interp(t, [0, 0.06, dur * 0.7, dur], [0, 1, 0.8, 0])
    return 0.35 * out * env / np.max(np.abs(out))


def purr(dur: float = 1.0) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    noise = np.random.default_rng(7).standard_normal(len(t))
    k = 60
    low = np.convolve(noise, np.ones(k) / k, mode="same")
    am = 0.5 + 0.5 * np.sin(2 * np.pi * 25 * t)
    env = np.interp(t, [0, 0.15, dur - 0.2, dur], [0, 1, 1, 0])
    out = low * am * env
    return 0.5 * out / np.max(np.abs(out))


def silence(s: float) -> np.ndarray:
    return np.zeros(int(SR * s), dtype=np.float32)


_calib: dict[tuple, float] = {}


def calibrate(model: str, lang: str, speaker: int | None) -> float:
    """Pitch factor that moves this voice's natural pitch to TARGET_F0."""
    key = (model, speaker)
    if key not in _calib:
        ref = "Hallo, ich bin eine neugierige Katze und spiele gern." if lang == "de" else "Merhaba, ben meraklı bir kediyim ve oynamayı severim."
        a, sr = synth(model, ref, 1.0, speaker)
        _calib[key] = f0_median(a, sr)
    return _calib[key]


def speaker_id(model: str, mood: str, fixed: int | None) -> int | None:
    if fixed is not None:
        return fixed
    if model.startswith("say:"):
        return None
    cfg = json.loads((MODELS / f"{model}.onnx.json").read_text())
    ids = cfg.get("speaker_id_map") or {}
    return ids.get(MOODS[mood]["emo"]) if ids else None


def line_audio(model: str, lang: str, text: str, mood: str, fixed_speaker: int | None = None) -> np.ndarray:
    m = MOODS[mood]
    spk = speaker_id(model, mood, fixed_speaker)
    natural = calibrate(model, lang, spk if fixed_speaker is not None else speaker_id(model, "curious", None))
    if NATURAL:
        factor = m["pitch"]
    else:
        factor = min(MAX_SHIFT, max(1.0, TARGET_F0 * m["pitch"] / natural)) if natural else 1.3
    parts: list[np.ndarray] = []
    for pattern, sound in CAT_SOUNDS:
        hit = re.match(pattern, text)
        if hit:
            parts += [meow() if sound == "meow" else purr(), silence(0.18)]
            text = text[hit.end():]
            break
    a, sr = synth(model, text.replace("KI-tty", "Kitty"), m["length"], spk)
    parts.append(kittyfy(a, sr, factor))
    return np.concatenate(parts + [silence(0.2)])


def save_mp3(a: np.ndarray, path: Path) -> None:
    raw = (np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-codec:a", "libmp3lame", "-q:a", "3", str(path)], input=raw, check=True)


def scan() -> list[int]:
    cfg = json.loads((MODELS / "de_DE-mls-medium.onnx.json").read_text())
    results = []
    for name, sid in cfg["speaker_id_map"].items():
        a, sr = synth("de_DE-mls-medium", "Hallo, ich bin eine neugierige Katze und spiele gern.", 1.0, sid)
        results.append((f0_median(a, sr), sid, name))
    results.sort(reverse=True)
    bright = [r for r in results if r[0] < 320][:6]
    for f0, sid, name in bright:
        print(f"speaker id {sid:>3} (name {name}): median pitch {f0:.0f} Hz")
    return [sid for _, sid, _ in bright]


SAMPLE_LINES = {
    "de": [("l1", "curious", "Miau! Papa gibt dir 2 Äpfel. Dann gibt dir Mama 3 Äpfel."),
           ("l2", "surprised", "Oh! Da habe ich mich vertan. Danke, dass du mir hilfst!"),
           ("l3", "sleepy", "Ich bin ein bisschen müde. Bis bald!")],
    "tr": [("l1", "curious", "Miyav! Baba sana 2 elma veriyor. Sonra anne sana 3 elma veriyor."),
           ("l2", "surprised", "Aa! Yanılmışım. Bana yardım ettiğin için teşekkürler!"),
           ("l3", "sleepy", "Biraz uykum geldi. Görüşürüz!")],
}


def apple_hq_voices() -> list[tuple[str, str, None, str]]:
    """Installed Apple Premium and Enhanced voices for German and Turkish (downloaded in System Settings)."""
    out = subprocess.run(["say", "-v", "?"], capture_output=True, text=True).stdout
    found = []
    for line in out.splitlines():
        m = re.match(r"^(.+?\((?:Premium|Enhanced)\))\s+(de|tr)_", line)
        if m:
            found.append((m.group(2), f"say:{m.group(1)}", None, f"Mac voice {m.group(1)}"))
    return found


def samples() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    if NATURAL:
        natural_samples()
        return
    mls = scan()[:3]
    candidates = [("de", "de_DE-kerstin-medium", None, "Kerstin"),
                  ("de", "de_DE-ramona-low", None, "Ramona"),
                  ("de", "de_DE-eva_k-x_low", None, "Eva"),
                  ("de", "de_DE-thorsten_emotional-medium", None, "Thorsten emotional (speaker changes with mood)")]
    candidates += [("de", "de_DE-mls-medium", sid, f"MLS speaker {sid}") for sid in mls]
    candidates += [("tr", "tr_TR-dfki-medium", None, "Piper DFKI (the only Turkish Piper voice, male)"),
                   ("tr", "say:Yelda", None, "Mac voice Yelda, through the KI-tty pipeline"),
                   ("de", "say:Anna", None, "Mac voice Anna, through the KI-tty pipeline")]
    hz = int(TARGET_F0)
    meta = []
    for lang, model, sid, label in candidates:
        label = f"{label} at {hz} Hz"
        natural = calibrate(model, lang, sid if sid is not None else speaker_id(model, "curious", None))
        for line_id, mood, text in SAMPLE_LINES[lang]:
            name = f"{'C' if hz == 300 else f'F{hz}'}-{model.replace('say:', 'mac-')}{'-' + str(sid) if sid is not None else ''}-{line_id}.mp3"
            save_mp3(line_audio(model, lang, text, mood, sid), OUT / name)
            meta.append(dict(file=name, voice=label, model=model, speaker=sid, lang=lang, line=line_id,
                             mood=mood, text=text, natural_f0=round(natural), target=hz))
            print(name, f"natural {natural:.0f} Hz")
    # Keep sets made at other target pitches, so the page can compare them side by side.
    old = json.loads((OUT / "samples.json").read_text()) if (OUT / "samples.json").exists() else []
    for m in old:
        if "target" not in m:
            m["target"] = 300
            m["voice"] = f"{m['voice']} at 300 Hz"
    meta += [m for m in old if m["target"] != hz]
    meta.sort(key=lambda m: (m["lang"], m["model"], m["speaker"] or 0, -m["target"], m["line"]))
    (OUT / "samples.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1))


def natural_samples() -> None:
    """Each voice at its own pitch: Apple Premium/Enhanced voices if installed, the compact Mac voices,
    and the German Piper women's voices. The male Turkish Piper voice is left out (no shift, no cat)."""
    candidates = apple_hq_voices() + [
        ("de", "say:Anna", None, "Mac voice Anna (compact)"),
        ("tr", "say:Yelda", None, "Mac voice Yelda (compact)"),
        ("de", "de_DE-kerstin-medium", None, "Kerstin"),
        ("de", "de_DE-eva_k-x_low", None, "Eva"),
        ("de", "de_DE-ramona-low", None, "Ramona")]
    meta = []
    for lang, model, sid, label in candidates:
        label = f"{label}, natural pitch"
        natural = calibrate(model, lang, sid)
        slug = re.sub(r"[^A-Za-z0-9_]+", "-", model.replace("say:", "mac-")).strip("-")
        for line_id, mood, text in SAMPLE_LINES[lang]:
            name = f"N-{slug}-{line_id}.mp3"
            save_mp3(line_audio(model, lang, text, mood, sid), OUT / name)
            meta.append(dict(file=name, voice=label, model=model, speaker=sid, lang=lang, line=line_id,
                             mood=mood, text=text, natural_f0=round(natural), target=0))
            print(name, f"natural {natural:.0f} Hz")
    old = json.loads((OUT / "samples.json").read_text()) if (OUT / "samples.json").exists() else []
    meta += [m for m in old if m.get("target") != 0]
    meta.sort(key=lambda m: (m["lang"], m["target"] != 0, m["model"], m["speaker"] or 0, -m["target"], m["line"]))
    (OUT / "samples.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    {"scan": scan, "samples": samples}.get((sys.argv[1:] or ["help"])[0], lambda: print(__doc__))()
