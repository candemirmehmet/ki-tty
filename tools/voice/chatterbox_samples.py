"""Listening samples from Chatterbox Multilingual (MIT, local, offline after the first model download).

One built-in voice for German and Turkish, so KI-tty can sound like the same cat in both. Each line is
rendered at three expressiveness levels (Chatterbox's `exaggeration`), at the voice's own pitch.

Usage:  .venv-chatterbox/bin/python chatterbox_samples.py
Adds its files to prototype/voice-samples/ and samples.json; then run make_page.py.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "prototype" / "voice-samples"
sys.path.insert(0, str(HERE))
LINES = {  # same lines and moods as kitty_voice.SAMPLE_LINES
    "de": [("l1", "curious", "Miau! Papa gibt dir 2 Äpfel. Dann gibt dir Mama 3 Äpfel."),
           ("l2", "surprised", "Oh! Da habe ich mich vertan. Danke, dass du mir hilfst!"),
           ("l3", "sleepy", "Ich bin ein bisschen müde. Bis bald!")],
    "tr": [("l1", "curious", "Miyav! Baba sana 2 elma veriyor. Sonra anne sana 3 elma veriyor."),
           ("l2", "surprised", "Aa! Yanılmışım. Bana yardım ettiğin için teşekkürler!"),
           ("l3", "sleepy", "Biraz uykum geldi. Görüşürüz!")],
}
# exaggeration raises expressiveness; a lower cfg_weight lets lively lines pace more freely.
LEVELS = {"calm": dict(exaggeration=0.3, cfg_weight=0.5),
          "normal": dict(exaggeration=0.5, cfg_weight=0.5),
          "lively": dict(exaggeration=0.8, cfg_weight=0.35)}


def save_mp3(wav: np.ndarray, sr: int, path: Path) -> None:
    raw = (np.clip(wav, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                    "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "24000", "-codec:a", "libmp3lame", "-q:a", "3", str(path)],
                   input=raw, check=True)


def main() -> None:
    device = "mps" if torch.backends.mps.is_available() else "cpu"
    try:
        model = ChatterboxMultilingualTTS.from_pretrained(device=device)
    except Exception as e:  # some ops are missing on MPS; the CPU is slower but always works
        print(f"{device} failed ({e}); using cpu")
        device = "cpu"
        model = ChatterboxMultilingualTTS.from_pretrained(device=device)
    meta = []
    for lang, lines in LINES.items():
        for level, kw in LEVELS.items():
            label = f"Chatterbox Multilingual (built-in voice), {level}"
            for line_id, mood, text in lines:
                torch.manual_seed(7)  # same take every run
                wav = model.generate(text.replace("KI-tty", "Kitty"), language_id=lang, **kw)
                name = f"N-chatterbox-{lang}-{level}-{line_id}.mp3"
                save_mp3(wav.squeeze().cpu().numpy(), model.sr, OUT / name)
                meta.append(dict(file=name, voice=label, model=f"chatterbox-{level}", speaker=None, lang=lang,
                                 line=line_id, mood=mood, text=text, natural_f0=0, target=0))
                print(name, flush=True)
    old = json.loads((OUT / "samples.json").read_text()) if (OUT / "samples.json").exists() else []
    meta += [m for m in old if not m["model"].startswith("chatterbox")]
    meta.sort(key=lambda m: (m["lang"], m["target"] != 0, not m["model"].startswith("chatterbox"),
                             m["model"], m["speaker"] or 0, -m["target"], m["line"]))
    (OUT / "samples.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
