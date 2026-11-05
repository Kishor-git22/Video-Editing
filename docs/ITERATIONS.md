# Iterations

One entry per version shown to you: what changed, your score and notes, and what was learned. Claude reads this before every new version and every new drop. See [PIPELINE.md](PIPELINE.md) step 10.

## Scores

| Drop | Version | Project | Render | Score | Your notes |
| ---- | ------- | ------- | ------ | ----- | ---------- |
| pyro/2026-11-04-aventador-geisha | v1 | `showcase/` | `iteration-1/` | rejected | Corporate template: feature boxes, "01/03" counters, small sentences, empty end-screen cards. "Done by a 2 year old." |
| pyro/2026-11-04-aventador-geisha | v2 | `film/` | `iteration-2/` | ~20% | Right direction (preferred base). Wanted a "glassy, vibrant, contrast, sharp" picture. |
| pyro/2026-11-04-aventador-geisha | v3 | `film-v3/` | `iteration-3/` | under 10% | Colours too strong, too blue, whites glaring, over-sharpened. |
| pyro/2026-11-04-aventador-geisha | v4 | `film-v4/` | `iteration-4/` | 25% | Best so far: the clean, natural picture is the right direction. |

```mermaid
xychart-beta
  title "Aventador Geisha: score per version (%)"
  x-axis [v2, v3, v4]
  y-axis "Score" 0 --> 100
  bar [20, 10, 25]
```

v1 had no number and v3 was "under 10" (plotted as 10).

## What each version changed

- **v1**: corporate showcase template with feature callouts and a specs panel.
- **v2**: rebuilt from the four references (Logic Films "Slideways 6" and "Car Meets", Birdman "Solve City" teaser, Jpmediaaa "Just Keep Watching"). 2.39:1 letterbox, cut to the NCS track "Nekozilla", minimal text, flashes, whips, punches, shake, grain and bloom.
- **v3**: same edit as v2. Upscaled and sharpened footage, a strong "glassy" grade with deep blacks, teal and warm colour wheels, HSL boosts and more bloom.
- **v4**: same edit as v2. Cleaner upscale (denoise, deband, light sharpen) and a neutral "clean" grade: true-to-life colour, calmed whites, no grain, almost no bloom.

## Learnings

- **Start from the references, not a template.** v1 failed because it was a generic product layout; v2 improved once the edit followed the reference films.
- **"Glassy" means clean, crisp, true-to-life HD, not heavy contrast and colour.** v3 measured the references' blacks and pushed colour, and scored lowest. Ask what a look word means, and show a still, before grading a whole video.
- **More treatment is not more quality.** The lowest scores came from adding (template graphics in v1, grade and sharpening in v3). Every effect now needs a reason from the references (PIPELINE.md, "Deciding what a video needs").
- **Change one thing per version.** v3 and v4 kept v2's edit and changed only the picture, which made the score change easy to read.

## Open for the next round

- v4 scored 25%, so the clean, natural picture stays. The next round is the edit itself, re-planned as a beat table from measured reference pacing (step 4 and step 5 of PIPELINE.md), guided by your notes on what still feels off.
- Not done yet: the 9:16 Short and the thumbnail, after the 16:9 film is approved.
