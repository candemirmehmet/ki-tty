---
id: 0031
title: Voice-over pipeline (placeholder, waits for the owner's integration notes)
status: todo
plan: none
depends_on: []
branch: none
---

## Story
As the child, I want KI-tty's lines spoken by a recorded voice, so that she sounds the same on every computer and does not depend on the browser's own voices.

## Goal
Placeholder only. The owner is building the voice pipeline himself with Gemini models and will provide how to integrate it. **Do not investigate, design or build the pipeline before he does.**

What the owner said (2026-12-07):
- The files are named first ("prename files").
- Voices are then produced for these files and saved in a predefined place.
- It runs independently of the coding process: another agent can handle the voice-over.

## Acceptance criteria
- [ ] To be written when the owner's integration notes arrive.

## Open until the notes arrive
- The file naming scheme and the predefined folder.
- How a line in a story's `text.ts` maps to its file.
- What the app does when a file is missing (today it speaks with the browser's voice, `src/play/kit/speech.ts`).

## Related
- Task 0018 (audio player tolerant of missing files), parked.

## Log
- 2026-12-07 owner: asked for this as a todo or placeholder; the pipeline itself is his and is not to be investigated.
