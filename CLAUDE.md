# FiveM Video Studio

HyperFrames video repo for two YouTube channels about FiveM content (cars, maps/MLOs, props): `pyro` (@Pyro.v2) and `kickstore` (@KICK_STORE). See README.md for commands and **docs/PIPELINE.md for the process and house rules; read it before editing a drop.**

## Layout

- `brands/<id>/`: `brand.css` (CSS variables), `brand.json`, the logo (`logo.png` or `logo.svg`, picked by `Resolve-BrandLogo`), `look.json` (colour-grade payload). KICK_STORE's logo and both store URLs are still placeholders.
- `templates/<format>/`: master HyperFrames projects. Change these only to change every future video. `templates/brief.md` seeds each drop's brief.
- `videos/<brand>/<yyyy-MM-dd>-<slug>/`: one drop, made by `scripts/new-video.ps1`:
  - `brief.md` holds the product facts. On-screen specs must match it.
  - `raw/` holds the user's captures, and `raw/music/` their licensed music. Not in git.
  - `media/` is written by `scripts/ingest.ps1`: conformed clips, stills, music, `sheets/` (contact sheets) and `index.json` (clips, shots, durations). Not in git.
  - `EDIT.md` is the shot list, written by Claude and approved by the user before building.
  - `<format>/` is a HyperFrames project per format. Its `assets/footage` and `assets/audio` are hard links into `media/`.
- `videos/<brand>/_bumpers/`: per-brand intro/outro, made by `scripts/render.ps1 -Bumpers`.
- `library/`: shared transitions (`stock/`, `custom/`), VFX (`stock/`, `custom/`), colour fixes, presets and sounds for every brand. Pick from its catalogs before planning a drop; add anything new once approved (see `library/README.md`).
- `claude-lessons/`: Claude's own mistake register. **Read `MISTAKES.md` before planning any video, pass every check in `GATE.md` before showing any version (result goes in the PR), and log every user correction in `log/`.** The same mistakes repeated across three brands before this existed.
- `.claude/skills/five-pillar-review/`: **run `/five-pillar-review` on every new drop before the beat table**: a report across workflow, cuts and pacing, audio, colour and visual polish, then a private preview page (sample audio, colour and polish stills) for the user to approve. Its `reference/atlas.md` lists every transition, edit, effect, app preset and library to choose from.
- `.claude/skills/thumbnail-image-edit/`: **run `/thumbnail-image-edit` for any thumbnail, image edit or overlay.** Rule 0: a research request gets research only, never a build until the user asks. Its `reference/atlas.md` lists every thumbnail, image and overlay technique, the rules and ethics, and the pipeline.
- `.claude/skills/release/`: **use `release` to version, tag and publish any release.**
- `renders/`: output, not in git. Check it with `scripts/qc.ps1`.

## Conventions

- **GPU only:** all video decode, filtering and encoding runs on the GPU (`h264_vulkan`, `-hwaccel cuda`, libplacebo). Never libx264 or libx265, including for previews and share copies. Raise the QP for a smaller file.
- **1080p until approved:** every iteration is rendered at 1920 x 1080 while changes are still being made. Render 4K (or any size above 1080p) only after the user has approved the final version and asked for it; never on your own, not even "to save time later".

- Load `/hyperframes` before writing or editing any composition; `/media-use` before grading or treating footage.
- Never AI-generate or alter the product (car, map, prop) in any shot or thumbnail. Grades and effects only.
- Brand tokens are inlined in each `index.html` as `<style id="brand-tokens">` (swapped by `Copy-Template`). Do not change this to a `<link>`: the HyperFrames render compiler only detects fonts in inline styles, and a linked sheet renders with fallback fonts.
- Colours and fonts come only from brand variables: `--bg`, `--fg`, `--muted`, `--brand`, `--accent`, `--accent-2`, `--panel`, `--font-display`, `--font-body`, `--font-mono`. Never hard-code a brand colour in a template.
- Every footage `<video>`/`<img>` gets the brand look through the CLI, never a hand-written `data-color-grading`: `npx hyperframes media-treatment --project . --file index.html --selector '#<id>' --grading <repo>\brands\<brand>\look.json --apply --json`. Per-shot fixes start from `--analyze`.
- `media-treatment` re-serialises `index.html` (double-quoted, entity-encoded attributes and `data-hf-id`s). Edit drops with that in mind; templates stay hand-formatted.
- Trim with `data-media-start`/`data-duration` on media from `assets/footage`; do not cut new files. Clips are 60 fps CFR with a keyframe every 0.5 s.
- Per-video copy lives in each scene host's `data-variable-values` in `index.html`; scene files declare defaults.
- Brand-specific values (`handle`, `storeUrl`, `wordmark`) are set by `Copy-Template` in `scripts/_common.ps1` by key, so keep those key names.
- Scene hosts sit above the footage (`z-index: 3` vs footage `1`).
- Reading text is at least 28 px; Shorts text stays out of the bottom ~420 px and right ~160 px.
- Disk space is tight: test renders, frame grabs and comparisons go in `renders/<brand>/<drop>/iteration-N/_temp/`. After every iteration run `scripts/cleanup.ps1 -Path <drop> -Apply` and delete your scratchpad frames and intermediate videos; when the video is approved, add `-Final`.
- After any composition change: `npx hyperframes check --json` (fix errors), then snapshot the changed moments and look at them. After rendering: `scripts/qc.ps1`, then watch the frames.

## GitHub workflow

This repo is the one exception to the global "only the user commits" rule. Claude runs it with `gh` (the user signs in; Claude never handles tokens). Default branch: `master`.

- **One branch per job, from an up-to-date `master`:** `video/<brand>-<slug>` for a drop, `tooling/<name>` for scripts, library or docs, `fix/<name>` for a bug. Never work directly on `master`.
- **One issue per job:** brand and product in the title; the brief and a checklist of the pipeline steps in the body. Labels `brand:<id>`, a `type:*` label, an `area:*` label (`edit`, `render`, `pipeline`, `library`, `ci`, `docs`), `status:waiting-notes` while waiting on the user. Set its milestone (one per drop, or "Studio tooling") and add it to the "Video Studio" board (Kishor-git22 project 5): Status In progress when work starts, Track Main.
- **Commits:** one per iteration or logical step (`throne: v3 - <note summary>`), pushed to the branch. Before staging, check `git status` and the diff: stage files by name, never footage, media, renders, `.env` or `*.ecproj.lock`.
- **PR per branch:** title `<type>(<scope>): <summary>` (types feat, fix, docs, chore, ci, refactor; scopes as the `area:*` labels). Body follows `.github/pull_request_template.md` in order: delete sections that don't apply, give Security Impact as all five lines or only "Risk: none", tick only true checklist items (others "— N/A (reason)"), report only checks actually run. Never include ticket ids, tracker links, Co-Authored-By lines or lists of changed files. Every PR carries a `type:*` label, an `area:*` label, `status: ready for review`, the issue's milestone, the board, and `Closes #N` (or `Part of #N`). After opening: PR Status In review and Track Main; its issue In review. The user merges; then both go to Done.
- **When a video is approved:** render the 4K master only if the user asks for it (see "1080p until approved"), then follow the `release` skill: tag the branch head `<brand>/<slug>/vX.Y.Z`, let the Release workflow draft the release, add notes from `docs/ITERATIONS.md`, attach the 1080p share copy (4K masters stay on disk) and publish it.
- **Versions:** every release tag is `<brand>/<slug>/vX.Y.Z` or `studio/vX.Y.Z`; the Release workflow fails any other tag. A video's first public release is `1.0.0`, a small fix `1.0.1`, a re-edit `1.1.0`, a new cut `2.0.0`. Iteration numbers (v1 to v9) stay in `docs/ITERATIONS.md` and the release title. Never move, reuse or delete a published tag.
- **CI** (`.github/workflows/ci.yml`) must pass on every PR: media/size guard, Gitleaks, vulnerable-dependency block, workflow and shell lint, JS and PowerShell checks, `hyperframes check` on templates, all summed up in `CI gate`. Script and template checks are skipped when a PR doesn't touch them (`detect-changes.js`); add any new top-level folder there. Fix failures; never skip or weaken a check.
- **Claude review** (`.github/workflows/claude-review.yml`) runs on every push to a ready PR and comments on the exact line, labelled 🔒 Security or 🏗️ Architecture. It resolves its own threads once fixed and approves when none is open. Fix each finding, or explain in the thread why not and let the user resolve it; never resolve one yourself. The `claude-review` label runs it again. It skips Dependabot PRs (the user approves those), and a PR that edits this workflow needs the user's bypass.
- **Merge rule** (`.github/rulesets/master.json`): `CI gate` and CodeQL passed, one approval on the latest commit, every thread resolved, branch up to date with `master` (merge `master` into the branch, never rebase).
- **Assignee:** `auto-assign.yml` assigns every issue and PR to the user; set it by hand if it is missing.
- **Never:** merge into `master`, force-push, rebase, reset, delete branches, or change repo settings.
