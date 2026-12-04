#!/usr/bin/env python3
"""Bundle the KI-tty knowledge base into one Markdown file for an independent AI review.

Usage:  python3 tools/kb-bundle/build_bundle.py [--out DIR]
Writes  <out>/ki-tty-knowledge-base-full.md  (everything)
        <out>/ki-tty-knowledge-base-core.md  (brief, direction, spec, decisions, frameworks)
Default out: dist/review (gitignored).
"""
import argparse
import datetime
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]

# (part title, [(path, one-line description, in_core)])
PARTS = [
    ("Part 1. The brief: what the parent wants", [
        ("docs/review-request.md", "The parent's goals, the child, principles, curriculum overview, questions and the scenario template", True),
    ]),
    ("Part 2. Specification and project rules", [
        ("docs/SPEC.md", "The specification v0.5: the single source of truth, with decisions and open decisions", True),
        ("CLAUDE.md", "Hard rules every contributor and agent follows", True),
        ("docs/README.md", "Map of the knowledge base", False),
    ]),
    ("Part 3. Content", [
        ("docs/catalogue.md", "Every module, its levels, channels and where its tasks are written", True),
        ("docs/content/v1-threads.md", "Build-ready content of version 1: three threads", True),
        ("docs/content/strategy-toolbox.md", "The problem-solving toolbox used in every subject", True),
        ("docs/style-guide.md", "Tone, words to avoid, spelling, KI-tty's voice", True),
        ("docs/content/schema.md", "Task data shape, answer checkers and content checks", True),
    ]),
    ("Part 4. Decision records (ADRs)", [
        ("docs/adr/README.md", "Index of all decisions and their status", True),
        ("docs/adr/0*.md", "One record per decision", False),
    ]),
    ("Part 5. Guides and outside reviews", [
        ("docs/guides/co-design-with-children.md", "Testing with the real child; ethics", False),
        ("docs/reviews/*-response.md", "Our point-by-point response to an outside review", True),
        ("docs/reviews/*-review.md", "An outside review", False),
        ("docs/reviews/*-inputs/*.md", "Follow-up inputs from an outside reviewer, kept as received", False),
    ]),
    ("Part 6. Archive: the superseded expert and panel proposals", [
        ("docs/archive/proposals/*.md", "Archived source material; the spec and catalogue win where they differ", False),
    ]),
    ("Part 7. Prototype", [
        ("prototype/README.md", "What the working prototype does", False),
        ("prototype/src/text.ts", "Child-facing text of the two prototype stories", False),
    ]),
    ("Appendix. Build process", [
        ("docs/plans/README.md", "How plans are written", False),
        ("docs/tasks/README.md", "Task file format", False),
    ]),
]

HEADER = """# KI-tty: complete knowledge base for independent review

**Edition:** {edition} | **Generated:** {date} | **Files:** {nfiles} | **Words:** about {words:,}

## To the AI reading this

You are asked for an **independent, critical review** of a learning app a parent is designing for
their 8-year-old daughter. Read it as an experienced primary teacher, a gifted-education specialist,
a bilingual (German and Turkish) language educator, a child psychologist and a learning designer at
once. Several AI agents wrote most of the proposals in this file, so look especially for things
that sound plausible but are wrong, overlap, contradict each other, or would bore or overwhelm a real
child.

**The child:** 8, lives in Switzerland, bilingual German (school, Swiss Standard spelling, never the
sharp s) and Turkish (family). Far ahead of her age: 3 + 5 is trivial for her. Uses a Mac laptop.

**The parent's goals, in short:**
- Teach her to think: patterns, analogies, life to maths and back, always "why".
- Much steeper hills: she idles at 2,000 rpm today; aim for about 4,000, with 8,000 as the limit,
  always after a warm-up.
- Many ways of learning: moving, hands, talking to herself, not only the screen.
- Purpose: be realistic about why one learns and why getting better matters.
- The approach is the point: problem-solving strategies (13 x 14 = 10 x 14 + 3 x 10 + 3 x 4).

**Fixed rules:** no AI at runtime, no server, no network after load; no timers, scores, points,
stars or leaderboards; every reaction pre-written in both languages; a parent reviews every story.

**How to read:** start with Part 1 (the brief) and Part 2 (the specification, with the decisions
already taken and those still open), then Part 3 (content). Everything in the archive is superseded
source material. "Proposed" means not decided. The kids-panel files in the archive are **simulated**
children, not real ones: treat them as hypotheses. Paths in links refer to the
project repository and do not resolve inside this file. Headings of each file were moved down two
levels so the file structure stays readable.

## What we would like back

1. **Overall verdict** (half a page): what is strong, what worries you most.
2. **Contradictions and overlaps** between documents, with the file and section.
3. **Age fit and steepness:** where it is too easy, too hard, too abstract, too wordy or babyish for
   a far-ahead 8-year-old; where "harder" stops being useful.
4. **Pedagogy and psychology risks:** pressure, perfectionism, the deliberate KI-tty mistakes,
   motivation without rewards, the purpose messages, the parent's role.
5. **Errors:** wrong maths, wrong science, unsafe home activities, German or Turkish mistakes. Resolve
   any [CHECK] item you are confident about and say how sure you are.
6. **What to cut:** content that is strictly worse than an alternative, or that the first version
   does not need.
7. **Missing ideas and 15 to 25 new scenarios** in the template of Part 1 section 8, mostly Climb
   and Steep with a few Summits, at least 6 away from the screen, each naming its purpose and the
   strategy it trains.
8. **Your top 10 changes, ranked**, each in one or two sentences.

Be direct. If an idea is bad, say so and why.

{note}
## Contents

{toc}
"""

PRIVATE = re.compile(r"candemir|@[a-z0-9.-]+\.(com|ch|me)\b", re.I)


def demote(text: str, by: int = 2) -> str:
    out, fence = [], False
    for line in text.splitlines():
        if line.lstrip().startswith(("```", "~~~")):
            fence = not fence
        elif not fence:
            m = re.match(r"^(#{1,6})(\s)", line)
            if m:
                line = "#" * min(6, len(m.group(1)) + by) + line[len(m.group(1)):]
        out.append(line)
    return "\n".join(out)


# The repo is personal; the employer's name must not travel to an outside reviewer.
REDACT = {"as in a GitHub-native AI-DLC setup": "as in a GitHub-native AI-DLC setup"}


def clean(text: str) -> str:
    text = text.replace(str(ROOT) + "/", "")
    for old, new in REDACT.items():
        text = text.replace(old, new)
    return re.sub(r"/Users/[^/\s]+", "~", text)


def collect(core: bool):
    parts = []
    for title, entries in PARTS:
        files = []
        for pattern, desc, in_core in entries:
            if core and not in_core:
                continue
            paths = sorted(ROOT.glob(pattern)) if "*" in pattern else [ROOT / pattern]
            for p in paths:
                if p.name in ("README.md", "template.md") and pattern.startswith("docs/adr/"):
                    continue
                files.append((p, desc))
        if files:
            parts.append((title, files))
    return parts


def build(core: bool, out_dir: pathlib.Path) -> pathlib.Path:
    parts = collect(core)
    missing = [str(p.relative_to(ROOT)) for _, fs in parts for p, _ in fs if not p.exists()]
    body, toc, words, nfiles = [], [], 0, 0
    for title, files in parts:
        toc.append(f"- **{title}**")
        body.append(f"\n---\n\n# {title}\n")
        for p, desc in files:
            rel = str(p.relative_to(ROOT))
            if not p.exists():
                toc.append(f"  - `{rel}`: not written yet")
                continue
            raw = clean(p.read_text())
            words += len(raw.split())
            nfiles += 1
            toc.append(f"  - `{rel}`: {desc}")
            content = f"```ts\n{raw}\n```" if p.suffix == ".ts" else demote(raw)
            body.append(f"\n## File: `{rel}`\n\n*{desc}*\n\n{content}\n")
    note = ""
    if core:
        note = ("**This is the core edition:** brief, direction, specification, decisions and the "
                "frameworks. The full edition adds every scenario, the original catalogue, the "
                "simulated children's panels and the prototype text.\n")
    if missing:
        note += f"\n**Not yet written:** {', '.join(missing)}.\n"
    text = HEADER.format(
        edition="core" if core else "full",
        date=datetime.date.today().isoformat(),
        nfiles=nfiles, words=words, note=note, toc="\n".join(toc),
    ) + "".join(body)
    hits = sorted({m.group(0) for m in PRIVATE.finditer(text)})
    if hits:
        sys.exit(f"refusing to write: private terms found: {hits}")
    if re.search("[–—]", text):
        print("warning: em or en dash present", file=sys.stderr)
    name = f"ki-tty-knowledge-base-{'core' if core else 'full'}.md"
    out = out_dir / name
    out.write_text(text)
    print(f"{name}: {nfiles} files, {words:,} words, about {len(text) // 4:,} tokens (chars/4)")
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "dist" / "review"))
    out_dir = pathlib.Path(ap.parse_args().out)
    out_dir.mkdir(parents=True, exist_ok=True)
    build(False, out_dir)
    build(True, out_dir)


if __name__ == "__main__":
    main()
