# explainer-vox-9x16

A 9:16 paper-collage scene kit for explainers (WhyThoVerse first). It draws a real desk in three.js: a folded relief map, halftone cut-outs with white scissor edges, push pins, red yarn, label strips and a serif headline card with a highlighter swipe. Paper moves in stop motion at 12 steps a second, and the camera moves on every frame. It ends with depth of field, lamp falloff and grain.

Ported from the `/vox` skill of [claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills) (MIT, pinned commit in `THIRD_PARTY_NOTICES.md`). Only the scene and its map data were taken. Its `install.sh`, `setup.sh`, Python builder, voice models and the other 15 skills were not.

## Make a drop with it

```powershell
.\scripts\new-video.ps1 -Brand whythoverse -Slug <slug> -Formats explainer
```

## What changed from upstream

| Upstream | Here |
| --- | --- |
| `build.py` fills `__SPEC__` | Copy is variables on the scene host (`title1`, `title2`, `highlight`, `label`, `region`, `from`, `to`) |
| Hard-coded paper, ink, yellow and red | `--bg`, `--fg`, `--accent` and `--brand` from the brand tokens; a missing token stops the build with an error |
| Archivo Black and Newsreader | `--font-body` (weight 900) and `--font-display` (weight 700) |
| `hf-seek` listener on the root | A paused GSAP timeline (`voxmap`) whose `onUpdate` draws the frame, plus a `buildReady` promise for the async map setup |
| three.js and fonts copied by `setup.sh` | three.js 0.169.0 imported from jsdelivr, pinned; fonts from the HyperFrames bundle |
| `world.json` in the spec | `assets/vox/world.js`, loaded with a dynamic import |

## Write a new shot

1. Copy `compositions/voxmap.html` to `compositions/<shot>.html`. Give the scene root and the timeline key the new id.
2. Keep everything above the `SCENE` banner (the style kit). Replace everything below it, and keep the last lines that set `window.__voxmapDraw` and call `window.__voxmapReady()` (rename them with the id).
3. `draw(t)` must give the same picture for the same `t`. Use `hash`, `rng`, `jitter`, `poses` and `onTwos`; never `Math.random` or clocks.
4. Mount it from `index.html` with its own host and `data-variable-values`.

The helper reference (paper, photos, map, type, camera) is in upstream `skills/vox/SKILL.md` at the pinned commit, section "The style kit".

## House rules that still apply

- **Real pictures for the nouns:** a drawn map, number or curve is fine. The thing the narration names is a real photo cut-out (`photo`/`cutout` with a texture), never a symbol standing in for it.
- **Shorts safe zone:** the example scene's headline card reaches into the right 160 px. Re-frame (`aim`, card `width`) in every real shot so text stays out of the bottom ~420 px and the right ~160 px.
- **Look at it:** `hyperframes check` passes with two known warnings: the large style-kit file, and D3D shader-compiler notes (X3595) from the depth-of-field shader. Always snapshot the shot and look at it.
- **Renders:** follow the repo's GPU-only and 1080p rules.
