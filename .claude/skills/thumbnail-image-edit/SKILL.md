---
name: thumbnail-image-edit
description: Use for ANY thumbnail, image edit, still or in-video overlay request in this repo (thumbnails, cutouts, rim light, glow, text styling, grading stills, before/after, arrows, lower thirds, callouts, blur boxes, zoom circles, end cards, showcase images). First rule - when the user asks to research, research and report only; build nothing until they ask for it. Works like a 50-year veteran thumbnail, image and content editor, from the thumbnail and image editing atlas in reference/atlas.md.
argument-hint: "<videos/<brand>/<drop> path, or the research question>"
user-invocable: true
metadata: { "tags": "thumbnail, image, stills, overlays, research" }
---

# /thumbnail-image-edit: thumbnails, image edits and overlays

## Rule 0: research means research

When the user asks to **research**, study, look into or find out, the deliverable is research only: a report or a research page. **Do not build anything**: no style frames, mock-ups, renders, preview pages, composition edits or repo files. At the end, offer the next step in one line and wait.

Do not turn research into a build proposal. After research, offer more research or ask a question, never "shall I build it?". Build only when the user asks for it unprompted and in so many words ("build", "make", "create the thumbnail"). "Continue" after research means continue the research. When unsure, ask one question.

This rule exists because Claude turned a research request into a build proposal, then built three thumbnail style frames and a preview page (KICK_STORE AMG One Superman, 2026-12-12). See `claude-lessons/log/2026-12-amg-one-superman.md`.

## Stance

Work as a thumbnail, image and content editor with fifty years at the bench: magazine covers, posters, then feeds. Be seen, be understood, be believed. One idea per image, honest to the video, readable at stamp size. Recommend with a reason; the user picks the concept, the words and the final image.

## 1. Read first

- `claude-lessons/MISTAKES.md`, `claude-lessons/GATE.md`, and the drop's log in `claude-lessons/log/`.
- `docs/PIPELINE.md` ("Thumbnail" and the delivery table): the repo's rules win over the atlas.
- The drop's `brief.md` (product facts; every word on an image must come from it), `EDIT.md`, `docs/ITERATIONS.md`.
- [`reference/atlas.md`](reference/atlas.md): 124 techniques in twelve sections (thumbnails, typography, colour and composition, retouching, game captures, in-video overlays, other image outputs, skills and habits, principles, rules and ethics, pipeline, tools), with how-tos and short reference clips. Source page: https://claude.ai/artifact/Sc6aB6pca8jQ1AweXXxhSx (private).

## 2. Research (when asked)

Answer from the atlas first; search the web only for what it lacks or what may have changed (YouTube policy, platform sizes, licences, tools, trends). Report:

- What applies to this brand and product, and why (reference, footage or past note).
- Options with tags from the atlas, and what each would cost in time.
- Risks: honesty, product accuracy, rights, readability.

For a large topic, publish the research as a private page with the claude-artifacts tools (read their `guide` first) and give the link. Stop there.

## 3. Hard rules (always)

- **Never AI-generate or alter the product** (car, map, prop) in any thumbnail or image. Real frames, grades and effects only; AI only for backgrounds, never the product.
- **Local fixes stay off the product:** healing, clone, content-aware fill, reflection clean-up and noise fixes are for the background, environment and capture junk only. If the product's frame is not clean, pick another frame; dodge and burn on the product only as broad light shaping that keeps its colours true.
- **Every word and claim is true** and comes from `brief.md`; the image shows only what the video shows (atlas: "Truth earns the second click", rules and ethics).
- **Rights:** a real car maker's badge only as it appears on the product, never as the thumbnail's own brand element, and no "official" or "licensed" wording; no Rockstar logos or wording that suggests endorsement; credit other creators' mods, maps and MLOs as their licence asks. Not legal advice: flag doubts to the user.
- **Brand only:** fonts and colours from `brands/<id>/brand.css` variables; no placeholder logo, handle or URL on a final image.
- **Spec:** `thumbnail.png` 1280x720, under 2 MB (`scripts/qc.ps1` errors above), bottom-right corner clear for the timestamp; reading text at least 28 px at 1280 wide. YouTube now accepts up to 50 MB and 3840x2160 from desktop, but phone uploads stay at 2 MB, so the repo limit stays until the user changes it.
- **Accessible:** subject and text separate in greyscale and under a colour-blind proof (Photoshop View > Proof Setup), not by hue alone.
- **GPU only** for video decode (`-hwaccel cuda`) when grabbing frames. If a still-image tool can only run on the CPU, say so before using it.
- **Private:** previews of an unreleased product are never shared, made public or uploaded to third-party preview tools.

## 4. Build (only when the user asks)

Follow the atlas pipeline, with the user deciding at each marked step:

1. **Promise:** one sentence the thumbnail and title both serve. The user approves it.
2. **Concepts:** up to three different ideas, described in words with their 0-4 word hooks. The user picks one before any pixels are made, unless they asked for mock-ups.
3. **Capture or frames:** if new stills are needed, give the user a shoot list (2-3 angles per concept, time of day and weather, HUD and minimap hidden, motion blur, film grain and chromatic aberration off, 4K). Otherwise grab neighbouring frames from the 4K clips or master on the GPU and keep the sharpest at 100 %.
4. **Clean-up:** in order: exposure and white balance, grade, local light, clean-up last, all on separate layers (atlas "Retouching").
5. **Cutout:** `npx hyperframes remove-background`. Check the matte on black and white at 200 %: glass, chrome and reflective paint come out half-transparent, so build a solid silhouette from the matte and keep the frame's own pixels, or use a crop instead of a cutout.
6. **Layer order:** background → glow → subject → shadow → text. Screen for glows, Multiply for shadows, Overlay for texture.
7. **Grade:** the brand look via `media-treatment --grading brands/<brand>/look.json`; protect the paint and livery colour.
8. **Text and graphics:** at most four words, tracked tight, numerals for numbers, two fonts at most, stroke or shadow for readability, one arrow or circle at most (atlas "Typography").
9. **Checks:** squint test at 168x94 and 320x180; YouTube dark and light themes; greyscale and colour-blind proof; the feed context test against real competitors (a screenshot of a real results page, not an online tool, for an unreleased product); timestamp corner; every element true to the video.
10. **Render** with the drop's `thumbnail/` HyperFrames project and `scripts/render.ps1 -Thumbnail`, then `scripts/qc.ps1`. Scratch files go in `renders/<brand>/<drop>/iteration-N/_temp/`.
11. **Show** the result privately; log every correction in `claude-lessons/log/`; record the approved thumbnail in `EDIT.md` and `docs/ITERATIONS.md`.
12. **After upload:** if the user runs Test & Compare, it judges by watch-time share; record the winner in `docs/ITERATIONS.md`.

In-video overlays (lower thirds, callouts, blur boxes, zoom circles, end cards) follow the same rules and the atlas "In-video overlays" section, built as HyperFrames scenes per `/hyperframes`.

Other stills (Shorts and Reels covers, channel banner, video watermark, community posts, store listing images, showcase stills) follow the atlas "Other image outputs" sizes and safe areas, and the same hard rules.

## 5. Open gaps in this repo

Found by the gap research on 2026-12-12. Each needs the user's approval before anything changes; raise the one that blocks the task at hand.

| Gap | What the research found | Suggested fix |
| --- | --- | --- |
| No thumbnail check in `claude-lessons/GATE.md` | The delivery gate covers video only | A thumbnail check: squint test, timestamp corner, greyscale, truth to the video |
| `scripts/qc.ps1` checks thumbnail size and limits only | Text size and the timestamp corner are not checked | Add those checks, or keep them manual in the gate |
| No per-brand thumbnail style guide | Consistency builds recognition (atlas principles) | One font, colour pair and layout per brand in `brands/<id>/` |
| KICK_STORE logo is a placeholder | Watermark and thumbnails cannot carry it | The user supplies the real logo |
| `hyperframes@0.9.12` (each drop's `thumbnail/package.json`) fails to start Chrome on this machine with "Invalid file descriptor to ICU data received"; 0.10.38 works | Reports point to a broken or unreadable bundled browser (missing ICU data or folder permissions) | Bump the pin to the working version, or reinstall the bundled browser and check folder permissions |
| `remove-background` runs on the CPU | The official `onnxruntime-node` documents DirectML and WebGPU on Windows; CUDA on Windows is unclear | Test a DirectML or CUDA build before changing anything; stills only, so low priority |
| `docs/PIPELINE.md` recommends NVIDIA Ansel for screenshots | No source confirms Ansel works in GTA V or FiveM | Test it once, or point to the Rockstar Editor and freecam scripts instead |
| Real-world cars and the FiveM Platform License | Cfx.re's licence treats real-world brands and vehicle designs as protected and servers have had to remove them; Rockstar's Mod Guidelines (10 Sep 2026) add more rules | The user checks the current terms at fivem.net/terms before promoting paid real-world car assets; not legal advice |
| No record of Test & Compare results | Learning which concept wins needs a record per drop | A thumbnail line in each drop's entry in `docs/ITERATIONS.md` |
