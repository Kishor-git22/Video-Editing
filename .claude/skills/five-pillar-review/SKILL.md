---
name: five-pillar-review
description: Run on every NEW drop, after ingest and before the beat table. Reviews the footage like a 50-year veteran editor across the five pillars (workflow and setup, cuts and pacing, audio mixing, color, visual polish, including transitions and effects), writes a pillar-by-pillar report, then builds a private preview page with a 15-20 s sample audio mix and color and polish stills for the user to approve before EDIT.md is written.
argument-hint: "<videos/<brand>/<drop> path>"
user-invocable: true
metadata: { "tags": "review, planning, audio, color, polish, previews" }
---

# /five-pillar-review: judge the footage before planning the edit

Run this once per **new drop**, after `scripts/ingest.ps1` and the clean-range pass (PIPELINE step 3), alongside the reference study (step 4) and before the beat table (step 5). It is gate check **G11** in `claude-lessons/GATE.md`. It does not run again on later versions.

## Stance

Work as an editor with fifty years at the bench. Judge the footage honestly, say what it can and cannot carry, and give every recommendation a reason taken from the footage, the references in `refs/`, the brief or the user's past notes. Leave out anything that has no reason; more effects are not more quality (`docs/PIPELINE.md`, "Deciding what a video needs"). Recommend; don't decide what is the user's: the user picks the music (G9) and the transitions (G8) and approves the grade (G7).

## 1. Read first

- `claude-lessons/MISTAKES.md` and the last drop's log in `claude-lessons/log/`.
- The drop's `brief.md` (product facts, Delivery block), `media/index.json`, `media/sheets/`, `refs/` and its notes, `docs/ITERATIONS.md`.
- `library/README.md` and the library catalogs, with each recipe's status.
- [`reference/atlas.md`](reference/atlas.md): every technique, app preset and library, sorted by pillar, with how-tos and short reference clips. Use it to name options; take an option only when the footage and references support it.

## 2. Analyse each pillar

Measure; don't guess. Video decode stays on the GPU (`-hwaccel cuda`); scratch files go in `renders/<brand>/<drop>/iteration-0/_temp/`.

**1. Workflow and setup**
- Per clip: resolution, frame rate, codec, length, clean range (G4), day or night, usable slow-motion headroom (60 fps footage allows ramps down to about 0.5x; 30 fps not below 0.8x).
- Delivery spec complete in `brief.md` (G9). Whether 4K sources need proxies. Formats to build (showcase 16:9, short 9:16, thumbnail).

**2. Cuts and pacing**
- Shot inventory from the contact sheets: hero shots, detail shots (badges, rims, lights, interior), wides, motion shots, and gaps in coverage.
- Target average shot length per section from the references; the structure (tease, details, drop, hero, outro); where J- and L-cuts or engine-sound leads fit; where cut-on-action and match cuts are available.

**3. Audio mixing**
- 3-6 music options for the user (G9), each with BPM, sections and drop time from `npx hyperframes beats`.
- Engine or game audio in the captures and whether it is clean enough to layer; the SFX plan (whoosh into hit into tail, silence before the drop); loudness target about -14 LUFS integrated, true peak at or below -1 dBTP (measure with `ebur128`).

**4. Color**
- Per clip, `signalstats` on matching stills: black and white level, average luma, saturation, colour cast; clips that will not match without work.
- Look direction from the references and the brand's `look.json`; skin, sky and night handling.
- **Protect the product:** the paint colour, livery and badges stay true; grade around them, never shift their hue.

**5. Visual polish (transitions, effects, keyframes, titles, captions)**
- A transition shortlist from `library/` first (by status), then the atlas, for the user's numbered menu (G8). Each hero transition gets a reference clip and timestamp (G2).
- Speed-ramp and keyframe moves the frame rate allows; motion blur on every move.
- Titles, spec callouts and captions from `brief.md`: brand fonts and colours only, reading text at least 28 px, Shorts text out of the bottom ~420 px and right ~160 px.
- Effects only where a reference uses them.

## 3. Report

Give the user one report before any preview work:

- **Verdict:** two or three sentences on what this footage can become, and its biggest risk.
- **One table per pillar:** finding · recommendation · reason (footage, reference or note) · atlas entry or library recipe.
- **Top three risks**, and **open questions** the user must answer (for example which shot carries the drop).

Keep it short enough to read in two minutes.

## 4. Previews

Build them in `renders/<brand>/<drop>/iteration-0/preview/` (git-ignored).

1. **Sample audio, 15-20 s around the planned drop:** the music section the user is leaning towards, with the planned transition SFX and engine layers, mixed and normalised to about -14 LUFS, true peak -1 dBTP; exported as MP3. If the user hasn't picked music yet, make one short sample per shortlisted track.
2. **Color stills:** one per scene, graded through the same path the build will use (the brand look via `media-treatment`), shown as before and after pairs from the footage's own frames (G7).
3. **Polish stills:** on real frames, the title card, one caption line, one spec callout, and the start, middle and landing of each hero transition candidate, in brand fonts and colours and inside the safe zones.

Never AI-generate or alter the product in any still; grades and overlays only.

Then **publish one private preview page** for the drop with the claude-artifacts tools (read their `guide` first): an audio player per sample, the stills in before/after pairs, and the report's verdict and questions. Title it `<brand> <slug> preview`. Give the user the link in one line. The page stays private: it holds licensed music and an unreleased product, so never share it or make it public. On a later change to the same drop's previews, republish the same artifact.

## 5. After approval

- Write the approved choices (music section, look, polish style, transition shortlist) at the top of `EDIT.md` under "Five-pillar review", then go on to the beat table (PIPELINE step 5).
- Log every correction the user made to the report or previews in `claude-lessons/log/`.
- Delete scratch frames in `_temp/`; keep `iteration-0/preview/` until the drop is approved; `scripts/cleanup.ps1 -Final` then removes it with the other older iterations.
