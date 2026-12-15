# Workflow scripts

The two scripts the clock and calendar wave was built with, kept as working examples for the next
wave. They run with Claude Code's Workflow tool; nothing here is part of the app.

| Script | What it does |
|---|---|
| `wave-scripts-kit-build.js` | one analyst per story writes the script; a teacher and a UX expert review all scripts; the analysts revise and save them; an architect specifies the shared kit parts; a kit engineer builds them, a reviewer checks, a fix round; one engineer per story builds. Stops before the reviews of the built stories. |
| `wave-review-fix-report.js` | two independent reviewers per built story (code; teaching and screen), one fix engineer per story, the scrum master's report. |

Both take `args: { repo, scratch }`: the absolute path of the repo checkout and of a scratch folder
for scripts and reports. For a new wave, change the story list at the top (id, order, idea), the
door, and the paths under `scratch`. All agents run on Opus; the main session runs the checks,
commits, merges and pushes (`docs/working-rules.md`, section 4).

Cost of the clock wave, for planning: 27 agents and 4.8M tokens for the first script, 22 agents and
5.4M tokens for the second.
