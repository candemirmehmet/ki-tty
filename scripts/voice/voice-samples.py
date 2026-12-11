"""
Voice samples for choosing KI-tty's voice: the same six lines in every candidate voice, plus a page to
listen to them (scripts/voice/samples/index.html). Nothing here is used by the app.

  scripts/voice/.venv/bin/python scripts/voice/voice-samples.py

Candidates: Chatterbox with its built-in voice, Chatterbox with each reference clip found in
scripts/voice/refs/<name>-de.wav and <name>-tr.wav, and the Mac's own voices as a baseline.
"""
import html
import importlib.util
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "samples"
REFS = HERE / "refs"

spec = importlib.util.spec_from_file_location("gen", HERE / "generate-voices-local.py")
gen = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gen)

# (emotion, de, tr): a greeting, an instruction with numbers, a cheer.
LINES = [
    ("warm", "Miau! Schön, dass du da bist. Was wollen wir heute herausfinden?", "Miyav! İyi ki geldin. Bugün neyi keşfedelim?"),
    (
        "curious",
        "Rechnen wir 123 plus 89. Wir fangen rechts an, beim Einerhaus. Zieh den Wagen ins Haus.",
        "123 artı 89'u hesaplayalım. Sağdan, birler evinden başlıyoruz. Arabayı eve sürükle.",
    ),
    ("enthusiastic", "Schnurr! Genau so! Das hast du ganz allein herausgefunden.", "Mırr! Aynen böyle! Bunu tek başına buldun."),
]
MAC = {"de": "Anna (Premium)", "tr": "Yelda (Enhanced)"}


def mp3(model, wav, path: Path) -> None:
    import lameenc
    import numpy as np

    pcm = np.clip(wav.squeeze().cpu().numpy() * 32767.0, -32768, 32767).astype(np.int16)
    enc = lameenc.Encoder()
    enc.set_bit_rate(96)
    enc.set_in_sample_rate(model.sr)
    enc.set_channels(1)
    enc.set_quality(2)
    path.write_bytes(bytes(enc.encode(pcm.tobytes()) + enc.flush()))


def main() -> int:
    import torch
    import torchaudio
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from chatterbox.vc import ChatterboxVC

    OUT.mkdir(exist_ok=True)
    names = sorted({p.name.rsplit("-", 1)[0] for p in REFS.glob("*-de.wav")}) if REFS.exists() else []
    # name -> (reference per language or None, cfg_weight override or None)
    # Round 2: only the native reference, numbers spelled out; round 1 files stay listed below.
    voices: dict[str, dict] = {}
    for n in [x for x in names if x == "gemini"]:
        # A reference in another language pulls its accent along unless cfg_weight is 0.
        voices[f"r2-chatterbox-{n}"] = {"ref": {l: REFS / f"{n}-{l}.wav" for l in ("de", "tr")}, "cfg": 0.0 if n.endswith("-en") else None}

    device = "mps" if torch.backends.mps.is_available() else "cpu"
    print(f"Loading Chatterbox Multilingual on {device}...", flush=True)
    model = ChatterboxMultilingualTTS.from_pretrained(device=device)
    vc = ChatterboxVC.from_pretrained(device)

    rows: list[tuple[str, str, int, str]] = []
    for voice, v in voices.items():
        for i, (emotion, de, tr) in enumerate(LINES, start=1):
            for lang, text in (("de", de), ("tr", tr)):
                path = OUT / f"{voice}-{lang}-{i}.mp3"
                vpath = OUT / f"r2-jessica-klang-{lang}-{i}.mp3"
                rows.append(("1 " + voice + " (numbers as words)", lang, i, path.name))
                rows.append(("2 r2-jessica-klang (accent of gemini, sound of Jessica)", lang, i, vpath.name))
                if path.exists() and vpath.exists():
                    continue
                ex, cfg = gen.EMOTION_PARAMS[emotion]
                kwargs = {"text": gen.spoken(text, lang), "language_id": lang, "exaggeration": ex, "cfg_weight": cfg if v["cfg"] is None else v["cfg"]}
                ref = v["ref"].get(lang)
                if ref and ref.exists():
                    kwargs["audio_prompt_path"] = str(ref)
                print(f"{path.name}", flush=True)
                wav = model.generate(**kwargs)
                mp3(model, wav, path)
                # The same take (native accent) in Jessica's sound, by voice conversion.
                take = OUT / "take.wav"
                torchaudio.save(str(take), wav.cpu(), model.sr)
                mp3(vc, vc.generate(str(take), target_voice_path=str(REFS / "jessica-en-de.wav")), vpath)

    rows.sort(key=lambda r: r[0])
    for old in ("chatterbox-gemini", "chatterbox-jessica-en", "chatterbox-eigene-stimme"):
        for i in (1, 2, 3):
            for lang in ("de", "tr"):
                rows.append((old + " (round 1)", lang, i, f"{old}-{lang}-{i}.mp3"))
    for i, (_, de, tr) in enumerate(LINES, start=1):
        for lang, text in (("de", de), ("tr", tr)):
            path = OUT / f"mac-{lang}-{i}.m4a"
            rows.append(("mac-stimme (Vergleich)", lang, i, path.name))
            if not path.exists():
                subprocess.run(["say", "-v", MAC[lang], "-o", str(path), gen.spoken(text, lang)], check=False)

    page = ["<!doctype html><meta charset='utf-8'><title>KI-tty Stimmen</title>", "<style>body{font:16px system-ui;margin:24px;max-width:900px}h2{margin-top:28px}p{margin:6px 0}audio{vertical-align:middle;height:32px}</style>", "<h1>KI-tty: voice samples</h1>"]
    last = ""
    for voice, lang, i, name in rows:
        if voice != last:
            page.append(f"<h2>{html.escape(voice)}</h2>")
            last = voice
        text = LINES[i - 1][1 if lang == "de" else 2]
        page.append(f"<p><audio controls preload='none' src='{name}'></audio> <b>{lang.upper()}</b> {html.escape(text)}</p>")
    (OUT / "index.html").write_text("\n".join(page), encoding="utf-8")
    print(f"Open {OUT / 'index.html'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
