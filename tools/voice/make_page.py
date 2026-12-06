"""Builds prototype/voice-samples/index.html from samples.json, plus the 'now' baseline files."""
import html, json
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "prototype" / "voice-samples"
MOOD = {"curious": "curious", "surprised": "surprised, then thankful", "sleepy": "sleepy"}
meta = json.loads((OUT / "samples.json").read_text())

def fig(file: str, lang: str, caption: str) -> str:
    return (f'<figure><figcaption><b>{lang.upper()}</b> {html.escape(caption)}</figcaption>'
            f'<audio controls preload="none" src="{html.escape(file)}"></audio></figure>')

sections = []
now = [("0-now-de-l1.mp3", "de", "Miau! Papa gibt dir 2 Äpfel. Dann gibt dir Mama 3 Äpfel."),
       ("0-now-de-l2.mp3", "de", "Oh! Da habe ich mich vertan. Danke, dass du mir hilfst!"),
       ("0-now-tr-l1.mp3", "tr", "Miyav! Baba sana 2 elma veriyor. Sonra anne sana 3 elma veriyor."),
       ("0-now-tr-l2.mp3", "tr", "Aa! Yanılmışım. Bana yardım ettiğin için teşekkürler!")]
sections.append(("Before: what the prototype uses now (plain Mac voices, read live)",
                 "".join(fig(f, l, c) for f, l, c in now if (OUT / f).exists())))
for lang in ("de", "tr"):
    voices: dict[str, list] = {}
    for m in meta:
        if m["lang"] == lang:
            voices.setdefault(m["voice"], []).append(m)
    for v, items in voices.items():
        body = "".join(fig(m["file"], lang, f"[{MOOD[m['mood']]}] {m['text']}") for m in items)
        sections.append((f"KI-tty · {'German' if lang == 'de' else 'Turkish'} · {v}" + (f"  (natural pitch {items[0]['natural_f0']} Hz)" if items[0]['natural_f0'] else ""), body))


def section_html(title: str, body: str) -> str:
    """A voice section gets a pick button; the 'Before' section does not."""
    if " · " not in title:
        return f'<section><h2>{html.escape(title)}</h2>{body}</section>'
    _, lang_name, voice = title.split(" · ", 2)
    lang = "de" if lang_name == "German" else "tr"
    v = html.escape(voice.split("  (natural pitch")[0], quote=True)
    return (f'<section data-lang="{lang}" data-voice="{v}"><h2>{html.escape(title)}</h2>{body}'
            f'<button class="pick" onclick="pick(\'{lang}\', this.parentElement.dataset.voice)">Pick this {lang_name} voice</button></section>')

PICK = r"""<div id="pick"><b>Your pick:</b> German: <span id="pde">none yet</span> · Turkish: <span id="ptr">none yet</span>
<button onclick="navigator.clipboard.writeText('KI-tty voice pick: German = '+pde.textContent+'; Turkish = '+ptr.textContent);this.textContent='Copied, paste it to Claude'">Copy my pick</button></div>
<script>
const P=JSON.parse(localStorage.getItem('kittyPick')||'{}');
function show(){pde.textContent=P.de||'none yet';ptr.textContent=P.tr||'none yet';
 document.querySelectorAll('section[data-voice]').forEach(s=>s.classList.toggle('chosen',P[s.dataset.lang]===s.dataset.voice));}
function pick(lang,voice){P[lang]=voice;localStorage.setItem('kittyPick',JSON.stringify(P));show();}
show();
</script>"""

page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>KI-tty voice samples</title>
<style>body{{font-family:"Arial Rounded MT Bold",system-ui;background:#fff4dc;margin:24px;color:#2b1d12;max-width:1100px}}
h1{{color:#e0781a}}section{{background:#fff;border-radius:20px;padding:12px 18px;margin:12px 0;box-shadow:0 4px 0 #0001}}
h2{{font-size:17px;margin:4px 0 8px}}figure{{margin:6px 0;display:flex;align-items:center;gap:12px}}
figcaption{{flex:1;font-size:15px}}audio{{width:300px}}
button.pick{{font:inherit;padding:8px 14px;border-radius:12px;border:2px solid #e0781a;background:#fff;cursor:pointer}}
section.chosen{{outline:4px solid #2e9e5b}}section.chosen button.pick{{background:#2e9e5b;color:#fff;border-color:#2e9e5b}}
#pick{{position:sticky;bottom:0;background:#2b1d12;color:#fff;padding:12px 18px;border-radius:16px;margin-top:16px}}#pick button{{font:inherit;margin-left:12px}}</style></head><body>
<h1>KI-tty voice samples</h1>
<p>All free and made on this Mac. <b>Natural pitch</b> sets come first: each voice at its own pitch, no shift, no
brightening. The sets "at 230 Hz" and "at 300 Hz" are shifted to a cat pitch. "Miau" and "Miyav" are a synthesised meow,
and each line has a mood. Listen with your daughter and pick one German and one Turkish voice that sound like the same cat.</p>
{''.join(section_html(t, b) for t, b in sections)}
{PICK}</body></html>"""
(OUT / "index.html").write_text(page)
print(f"{OUT / 'index.html'}: {len(sections)} sections, {len(meta)} KI-tty samples")
