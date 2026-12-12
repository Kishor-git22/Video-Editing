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
- [`reference/atlas.md`](reference/atlas.md): 82 techniques in seven sections (thumbnails, in-video overlays, skills and habits, principles, rules and ethics, pipeline, tools), with how-tos and short reference clips.

## 2. Research (when asked)

Answer from the atlas first; search the web only for what it lacks or what may have changed (YouTube policy, tools, trends). Report:

- What applies to this brand and product, and why (reference, footage or past note).
- Options with tags from the atlas, and what each would cost in time.
- Risks: honesty, product accuracy, rights, readability.

For a large topic, publish the research as a private page with the claude-artifacts tools (read their `guide` first) and give the link. Stop there.

## 3. Hard rules (always)

- **Never AI-generate or alter the product** (car, map, prop) in any thumbnail or image. Real frames, grades and effects only; AI only for backgrounds, never the product.
- **Every word and claim is true** and comes from `brief.md`; the image shows only what the video shows (atlas: "Truth earns the second click", rules and ethics).
- **Brand only:** fonts and colours from `brands/<id>/brand.css` variables; no placeholder logo, handle or URL on a final image.
- **Spec:** `thumbnail.png` 1280x720, under 2 MB (`scripts/qc.ps1` errors above), bottom-right corner clear for the timestamp; reading text at least 28 px at 1280 wide.
- **GPU only** for video decode (`-hwaccel cuda`) when grabbing frames. If a still-image tool can only run on the CPU, say so before using it.
- **Private:** previews of an unreleased product are never shared or made public.

## 4. Build (only when the user asks)

Follow the atlas pipeline, with the user deciding at each marked step:

1. **Promise:** one sentence the thumbnail and title both serve. The user approves it.
2. **Concepts:** up to three different ideas, described in words with their 0-4 word hooks. The user picks one before any pixels are made, unless they asked for mock-ups.
3. **Frames:** the sharpest, best-lit frames from the 4K clips or master (GPU grabs), checked at 100 %.
4. **Cutout:** `npx hyperframes remove-background`. Check the matte on black and white at 200 %: glass, chrome and reflective paint come out half-transparent, so build a solid silhouette from the matte and keep the frame's own pixels, or use a crop instead of a cutout.
5. **Layer order:** background → glow → subject → shadow → text. Screen for glows, Multiply for shadows, Overlay for texture.
6. **Grade:** the brand look via `media-treatment --grading brands/<brand>/look.json`; protect the paint and livery colour.
7. **Text and graphics:** at most four words, stroke or shadow for readability, one arrow or circle at most.
8. **Checks:** squint test at 168x94 and 320x180, YouTube dark and light themes, timestamp corner, every element true to the video.
9. **Render** with the drop's `thumbnail/` HyperFrames project and `scripts/render.ps1 -Thumbnail`, then `scripts/qc.ps1`. Scratch files go in `renders/<brand>/<drop>/iteration-N/_temp/`.
10. **Show** the result privately; log every correction in `claude-lessons/log/`; record the approved thumbnail in `EDIT.md` and `docs/ITERATIONS.md`.

In-video overlays (lower thirds, callouts, blur boxes, zoom circles, end cards) follow the same rules and the atlas "In-video overlays" section, built as HyperFrames scenes per `/hyperframes`.
