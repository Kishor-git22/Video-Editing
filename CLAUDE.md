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
- `renders/`: output, not in git. Check it with `scripts/qc.ps1`.

## Conventions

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
- After any composition change: `npx hyperframes check --json` (fix errors), then snapshot the changed moments and look at them. After rendering: `scripts/qc.ps1`, then watch the frames.
