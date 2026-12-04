"""Build-time voice generation with ElevenLabs (ADR proposal: KI-tty voice generated once, played offline).

The API key is read from the ELEVEN_API_KEY environment variable, never from a file. Pass it from the
Keychain in the same command, e.g.:
  ELEVEN_API_KEY=$(security find-generic-password -s ki-tty-elevenlabs -a api_key -w) .venv/bin/python elevenlabs.py voices
Commands:
  voices                       list voices on the account (id, name, labels)
  design "<description>"       create voice previews from a description, saves preview MP3s
  save <generated_id> <name>   save a designed preview as a voice on the account
  sample <voice_id> <label> [model]   generate the four sample lines with that voice
"""
import base64, json, os, sys, urllib.error, urllib.request
from pathlib import Path

API = "https://api.elevenlabs.io"
OUT = Path(__file__).resolve().parents[2] / "prototype" / "voice-samples"
LINES = {
    "de-l1": "Miau! Papa gibt dir 2 Äpfel. Dann gibt dir Mama 3 Äpfel.",
    "de-l2": "Oh! Da habe ich mich vertan. Danke, dass du mir hilfst!",
    "tr-l1": "Miyav! Baba sana 2 elma veriyor. Sonra anne sana 3 elma veriyor.",
    "tr-l2": "Aa! Yanılmışım. Bana yardım ettiğin için teşekkürler!",
}


def key() -> str:
    k = os.environ.get("ELEVEN_API_KEY", "")
    if not k:
        sys.exit("ELEVEN_API_KEY is not set (read it from the Keychain in the same command).")
    return k


def call(method: str, path: str, body: dict | None = None, raw: bool = False):
    req = urllib.request.Request(API + path, method=method, headers={"xi-api-key": key(), "Content-Type": "application/json"},
                                 data=json.dumps(body).encode() if body is not None else None)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            data = r.read()
            return data if raw else json.loads(data)
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code} on {path}: {e.read().decode(errors='replace')[:500]}")


def voices():
    for v in call("GET", "/v1/voices").get("voices", []):
        labels = ", ".join(f"{k}={val}" for k, val in (v.get("labels") or {}).items())
        print(f"{v['voice_id']}  {v['name']:<28} {v.get('category', '')}  {labels}")


def design(description: str):
    res = call("POST", "/v1/text-to-voice/design", {
        "voice_description": description,
        "text": "Miau! Ich habe etwas herausgefunden! Komm, wir probieren es zusammen aus. Hihi, das wird lustig!",
    })
    OUT.mkdir(parents=True, exist_ok=True)
    for i, p in enumerate(res.get("previews", [])):
        f = OUT / f"A-design-preview-{i}.mp3"
        f.write_bytes(base64.b64decode(p["audio_base_64"]))
        print(f"{p['generated_voice_id']}  -> {f.name}")


def save(generated_id: str, name: str):
    res = call("POST", "/v1/text-to-voice", {"voice_name": name, "generated_voice_id": generated_id,
                                              "voice_description": "KI-tty, a young playful cartoon cat"})
    print(res.get("voice_id"))


def sample(voice_id: str, label: str, model: str = "eleven_multilingual_v2"):
    OUT.mkdir(parents=True, exist_ok=True)
    for line_id, text in LINES.items():
        audio = call("POST", f"/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128", {
            "text": text, "model_id": model,
            "voice_settings": {"stability": 0.35, "similarity_boost": 0.75, "style": 0.6, "use_speaker_boost": True},
        }, raw=True)
        f = OUT / f"A-elevenlabs-{label}-{line_id}.mp3"
        f.write_bytes(audio)
        print(f.name, len(audio), "bytes")


if __name__ == "__main__":
    cmd, *args = sys.argv[1:] or ["help"]
    {"voices": voices, "design": design, "save": save, "sample": sample}.get(cmd, lambda *a: print(__doc__))(*args)
