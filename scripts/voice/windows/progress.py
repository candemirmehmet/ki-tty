"""
Progress of the voice recording, counted in spoken words: a one-word label and a 90-word line differ
by far more than one file each. Used by voice.cmd status; reads only, writes nothing.

Done and left follow the generator's own rule (a file is done when it is a real recording made from
the current line and generator version). Speed is the words of the recordings written in the last
30 minutes.
"""
import importlib.util
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
spec = importlib.util.spec_from_file_location("gen", ROOT / "scripts/voice/generate-voices-local.py")
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)

WINDOW_MIN = 30
LOG = g.CACHE / "run-windows.log"


def run_started() -> float:
    """When the current run started, from its log line, so files from an earlier run or a test made
    just before it do not count towards its speed."""
    if not LOG.exists():
        return 0.0
    for line in reversed(LOG.read_text(encoding="utf-8", errors="replace").splitlines()):
        if "[run] started" in line:
            return time.mktime(time.strptime(line[:19], "%Y-%m-%d %H:%M:%S"))
    return 0.0


def main() -> int:
    cues = json.loads(g.CUES.read_text(encoding="utf-8"))
    made = json.loads(g.MADE.read_text(encoding="utf-8")) if g.MADE.exists() else {}
    since = max(time.time() - WINDOW_MIN * 60, run_started())
    minutes = (time.time() - since) / 60
    tot_w = left_w = recent_w = tot_f = left_f = 0
    for cue in cues:
        params = g.EMOTION_PARAMS.get(cue.get("emotion", ""), g.DEFAULT_PARAMS)
        for lang, key in g.LANGS:
            text = g.spoken(cue.get(key) or "", lang)
            if not text:
                continue
            words = len(text.split())
            name = f"{lang}/{cue['cueId']}"
            out = g.OUT / lang / f"{cue['cueId']}.mp3"
            sig = g.signature(text, lang, params, g.reference(lang))
            done = out.exists() and not g.is_placeholder(out) and made.get(name) == sig and not g.still_stale(cue, lang, out)
            tot_w += words
            tot_f += 1
            if not done:
                left_w += words
                left_f += 1
            elif out.stat().st_mtime >= since:
                recent_w += words
    done_w = tot_w - left_w
    print(f"Made:      {done_w:,} of {tot_w:,} words ({100 * done_w // max(tot_w, 1)}%), "
          f"{tot_f - left_f:,} of {tot_f:,} files")
    print(f"Left:      {left_w:,} words, {left_f:,} files")
    if len(sys.argv) > 1 and sys.argv[1] == "--running" and recent_w and minutes >= 3:
        per_hour = recent_w * 60 / minutes
        hours = left_w / per_hour
        end = time.localtime(time.time() + hours * 3600)
        days = end.tm_yday - time.localtime().tm_yday
        when = time.strftime("%H:%M", end) + ("" if days == 0 else " tomorrow" if days == 1 else time.strftime(" on %d.%m.", end))
        print(f"Speed:     about {per_hour:,.0f} words an hour (last {minutes:.0f} minutes)")
        print(f"Done at:   about {when} ({hours:.1f} hours)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
