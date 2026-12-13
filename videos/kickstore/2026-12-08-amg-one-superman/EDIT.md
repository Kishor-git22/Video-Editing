# Edit: KICK STORE, Mercedes-AMG One Superman edition

31.5 s (v11; v10 33.6 s, v2 58 s, v1 60 s), full width, 30 fps, 4K for YouTube + 1080p copy. Built in EffectCraft like THRØNE (`film/`). Brief: `brief.md`.

## Five-pillar review (2026-12-12, run on v10; approved choices)

Report and preview: `renders/kickstore/2026-12-08-amg-one-superman/iteration-0/preview/` (private page). The user said "yes do all 5":

- **Colour:** the light balance on every scene except the night stars shot and the end card: luma levels moved halfway to 28/205 (contrast at most 1.25), saturation x 1/contrast so the paint keeps its chroma. Values per scene in `film/film-v11.jsx` (`G`).
- **Text:** every reading text at least 28 px at 1080p (56 px in the 4K comp): callout index 60, subtitles 58, KICK STORE mark 60, livery numbers 56, end-card line 58, WATCH NEXT 60.
- **End card:** 4 s (fades on the 43.63 s hit); 31.5 s in all.
- **Rim at 0:20.4:** fixed (no blurred ball).
- **Brief:** length 31.5 s, music Strength of the Titans, transitions the v2 set plus the v11 picks below.
- **Music:** unchanged (Strength of the Titans, picked in v2). Mix stays at -14 LUFS.
- **New from the atlas (the user's picks; "these are basic things, I need advanced and trending"):** edits A silence before the hit, B shine pass, C text behind the car, D freeze pop-out; transitions 1 star disintegration, 2 one-take opening, 3 liquid chrome warp, 4 dolly zoom.

## Footage

Nine NVIDIA captures (1080p, 60 fps files, game at 6-18 real fps). Every clip is smoothed before the edit by `film/smooth.js`: repeated frames dropped, the real frames kept at their true times, RIFE v4.6 (GPU) fills an even 60 fps. Output `media/smooth/<clip>.mp4`; its time matches the raw clip's.

Crop on every clip (as THRØNE): x 62-1858, y 38-1048 removes the stats line and "29 mod packs loaded". Shot 03 also needs y up to 990 (the editor's control hints run along its bottom): a 109 % punch-in, under the 115 % limit.

## Source clips: the user's trims (2026-12-10)

The user trimmed all nine captures by hand (`Videos\NVIDIA\Desktop\* (2).mp4`) and they replace the long captures in `raw/` under the same names; the long ones are kept in `raw-untrimmed/` (not in git). Each was smoothed again with `film/smooth.js` to `media/smooth/` on the RTX 3060 Ti. Every frame of every trimmed clip is usable: `freezedetect` and `blackdetect` find nothing, and the first and last frames at full size show no toast, editor menu, panel or panel ghost.

| Clip | Raw trim (was) | Real fps | Smoothed | Clean (s) | Notes |
| --- | --- | --- | --- | --- | --- |
| shot-01 | 3.67 s (19.33) | 20.8 | 220 frames | 0-3.67 | day orbit |
| shot-02 | 4.74 s (17.30) | 14.5 | 282 | 0-4.70 | doors open |
| shot-03 | 2.67 s (16.73) | 17.7 | 160 | 0-2.67 | front close-up; **no editor guides now**: usable with the normal crop |
| shot-04 | 3.48 s (14.95) | 20.5 | 206 | 0-3.43 | rear wing rising |
| shot-05 | 3.48 s (19.12) | 12.3 | 205 | 0-3.42 | night street; a small white light flare left of the car at the end (in game) |
| shot-06 | 2.73 s (18.30) | 20.4 | 162 | 0-2.70 | dark, stars lit; another car enters the left edge at the end |
| livery-1 | 4.46 s (10.83) | 12.9 | 265 | 0-4.42 | chrome stars, locked camera |
| livery-2 | 3.80 s (15.48) | 15.6 | 224 | 0-3.73 | Superman gold, locked camera |
| livery-3 | 3.43 s (15.78) | 15.8 | 205 | 0-3.42 | red-blue fade, locked camera; saved at 59.94 fps, evened to 60 by smoothing |

About 32 s of footage in all (v2 used about 52 s before the end card). The times in `film/prep.js` (`CLIPS`), `film-v2.jsx` (`RANGE`) and `film/measure.js` (the rim hub track) are seconds into the **old** long captures and must be re-timed before the next build; `media/clips4k/` still holds the old clips until then. The user gives the trimming notes and what this video needs in the next chat.

## Clean ranges of the long captures (G4, v1-v2; superseded above)

Measured at full size every 0.1 s at both ends of every clip (2026-12-09, after the v1 notes), **on the smoothed clips** (`media/clips4k`), not the raw captures: RIFE builds each in-between frame from the next real frame, so the NVIDIA panel ghosts in up to 0.9 s before it shows in the raw capture (found in the first v2 render: the panel at 0:18.9). `film/junk.js` (dark-box detection) missed the shot-06 panel and is not trusted on dark clips. `film-v2.jsx` holds these as `RANGE` and the build refuses any shot outside them. Nothing starts before 7.15 s unless measured clean earlier (the NVIDIA toast and green bar, as THRØNE).

| Clip | Real fps | Clean (s) | What is outside it |
| --- | --- | --- | --- |
| shot-01 | 11.5 | 7.15-16.95 | toast and green bar to 7.0; panel ghost from 17.0 (raw: 17.8) |
| shot-02 | 10.2 | 7.15-14.8 | toast to 6.5; panel ghost from 14.9 (raw: 16.0) |
| shot-03 | 12.7 | not used | Rockstar Editor camera guides all through |
| shot-04 | 13.5 | 7.6-13.4 | toast to 7.0; panel ghost from 13.5 (raw: 13.8) |
| shot-05 | 7.2 | 7.15-17.4 | timeline bar at 0, toast and green bar to 7.0; panel ghost from 17.5 |
| shot-06 | 14.4 | 2.2-15.75 | green bar to 2.0; NVIDIA panel from 15.85 (shown in v1 at 0:50.2-0:52.4) |
| livery-1 | static | 3.0-8.8 | toast and editor menu before; panel ghost from 8.9 |
| livery-2 | static | 7.25-14.4 | editor menu and icons to 7.1 (shown in v1 at 0:41.6) |
| livery-3 | static | 7.15-14.25 | editor menu and timeline to 7.0 |

The three livery clips come from one locked camera with the car in the same spot (measured): they line up, so they compare without cut-outs.

## Music (v2, picked: Strength of the Titans)

Kevin MacLeod - "Strength of the Titans", `raw/music/hero/strength-of-the-titans.mp3`, CC BY 4.0: no Content ID claim. The user turned down Unknown Brain - Superhero (v1) and asked for no-copyright music without claims or region blocks. Credit for the YouTube description:

> "Strength of the Titans" Kevin MacLeod (incompetech.com)
> Licensed under Creative Commons: By Attribution 4.0 License
> http://creativecommons.org/licenses/by/4.0/

Orchestral, 116 BPM (beat 0.5174 s, eighth-note pulse 0.2587 s). Played from 0 s; film time = music time. Loud from about 1 s, strongest hits (s): 0.31 0.95 1.31 1.80 6.64 27.91 29.20 32.37 36.35 38.44 40.09 41.33 41.98 42.39 43.37 43.63 45.24 45.61 47.13 54.54 55.27 55.55. Decays 55-58 s, silent at 59 s: the film is 58.0 s with a 2 s fade.

## Transitions (picked: 1, 5, 8, 10, 24, 28)

Recipes from `library/transitions/custom` (all "approved"); 24 is the rim reveal built from the user's tutorial (Ramocrafts, youtube.com/watch?v=raH_d5OBTc8), as THRØNE v5; 28 is new for this film.

## Thumbnail and showcase stills (2026-12-13, built on the user's request)

Promise: "The Mercedes-AMG One in a Superman livery, shown in 4K for FiveM." Concept A picked by the user: SUPERMAN behind the car.

- **Thumbnail** (`renders/.../thumbnail.png`, 1280x720, 1.3 MB): the night-street hero frame (shot-05, 0.983 s, sharpest of its window by blurdetect), white Inter Black SUPERMAN with the wing and roof bar in front (SAM 2 cut-out prompted on that frame, `film/stills-matte.txt`), yellow EDITION on the empty road clear of the star livery. Both plates carry the film's s5 grade (`film/stills.jsx`), so the template's CSS grade is off. No logo (KICK_STORE logo is still a placeholder). Checks: qc.ps1 pass; legible at 168x94 and 320x180 on dark and light; greyscale and deuteranopia separate by value; timestamp corner clear. Feed test against real competitors: not done.
- **Showcase stills** (`renders/.../stills/`, 1920x1080 JPG), the story set: 1 profile (shot-05 1.933 s; replaced the hero frame, which the thumbnail already uses, at the user's request), 2 doors open (shot-02 1.35 s), 3 glow stars (shot-06 0.667 s, ungraded as in the film), 4 rear wing raised (shot-04 2.933 s); sharpest frame of each window, film grades, no overlays; checked at 100 %.
- **Branded cards** (`renders/.../stills/final/`, 4K PNG and 1080p JPG, `stills/cards.js`), in this film's own design (the user: not the THRØNE release design): the film's feature callout (target ring, leader, underline, yellow mono index, white Inter title) on the same shots with the same words and numbers, 01 INTERIOR LED LIGHTS / COLOR CHANGEABLE (doors), 02 GLOW STAR LIGHTS / CHANGEABLE (stars), 03 4K & REFLECTIVE LIVERY (profile); 04 MERCEDES-AMG ONE / SUPERMAN EDITION on the wing, as the film's wing shot; the end card's yellow corner brackets and its AMG ONE · SUPERMAN EDITION / KICK STORE sign-off on every card. Leaders kept off the type and the type off the car, checked on every card.
- Rendered with hyperframes 0.10.39: the drop's pinned 0.9.12 cannot start Chrome here (ICU data error); the pin is unchanged pending the user's approval.

## Result (v12, approved 2026-12-13)

**▶ Watch on YouTube: https://youtu.be/22KnQqVA_vI** (published 2026-12-13)

![AMG One Superman preview](previews/amg-one-superman-preview.gif)

[![AMG One Superman on YouTube](previews/amg-one-superman-thumbnail-1280x720.jpg)](https://youtu.be/22KnQqVA_vI)

| | |
| --- | --- |
| ![01 Interior LED lights](previews/amg-one-superman-card-01-1080p.jpg) | ![02 Glow star lights](previews/amg-one-superman-card-02-1080p.jpg) |
| ![03 4K & reflective livery](previews/amg-one-superman-card-03-1080p.jpg) | ![04 Superman edition](previews/amg-one-superman-card-04-1080p.jpg) |

Released as `kickstore/amg-one-superman/v12` with the 1080p share copy; the 4K master stays on the editing PC for the YouTube upload.

## v12: YouTube end screen (the user's v11 note, 2026-12-13)

The end screen elements in YouTube Studio did not sit on the drawn frames, and the end card was too short. Now 33.6 s with a 6 s end card (40.09 s on): the two WATCH NEXT frames are exactly YouTube's video-element size and place, measured on the user's Studio screenshot (624x351 at 1080p, right column x 1194-1818, y 137-489 and 562-914), so the elements snap onto them; WATCH NEXT sits above the top frame; two light sweeps. Everything before 0:27.6 is v11 (chunks 0-5 reused). In Studio, drag the two video elements onto the bracketed frames.

## v11: five-pillar fixes and atlas picks (the user's v10 notes, 2026-12-12)

31.5 s. Review fixes: each scene graded with Levels and saturation (`grade()`, values from the approved stills; night stars and end card untouched); every text at least 28 px at 1080p; end card cut to about 4 s; the rolling rim (0:20) has layer motion blur off and a small spin blur, so the spokes stay visible; brief Delivery filled in.

Atlas picks (the user chose all eight):
- **One-take opening (0:00-0:08):** shots 1-2-3 joined by vertical tilts (`tiltOut`/`tiltIn`) with overscan and motion blur; the old slide-in is gone.
- **Text behind the car (0:04):** SUPERMAN EDITION sits under a SAM 2 cut-out of shot-04, so the wing passes in front of the letters.
- **Star disintegration (0:15):** the stars of shot-06 scatter and drift into the night climax.
- **Silence before the hit (0:15):** music ducked to 5 % for 8 frames before 27.91 s, then a deeper sub impact (`mix-v11.js`).
- **Shine pass (0:17.4):** a slim glint runs along the car, matted by its cut-out.
- **Dolly zoom (0:19.5):** the street stretches behind the car while the cut-out stays the same size.
- **Freeze pop-out (0:21):** the wheel shot freezes and dims for half a second; the car pops forward with a white outline.
- **Liquid chrome warp (0:24):** the wheel shot melts into the three liveries, which settle out of the ripple.

Mattes: `film/mattes-v11.txt` (run on the GPU); `film/transplant-mattes.js` copies the frozen mattes into each fresh build.

## v10: callout 03 on the livery (the user's v9 note, 2026-12-12)

"Point the pointer at the livery for 0:17": the callout now starts at 17.0 s (the climax's last beat kick settles at 16.9 s) and its target is a star in the middle of the star livery on the rear quarter panel, re-tracked on shot-05 (original 13.65-15.2 s; smoothed, largest distance from the raw track 11.3 px at 4K), drawn on frames to check. v9 aimed at the lone star by the sill.

## v9: callout 03 (the user's v8 note, 2026-12-12)

**4K & REFLECTIVE LIVERY** at 0:19 (17.3-19.75 s) over the night-street climax, after its last beat kick settles (16.9 s), so the shot layer is at 100 % and clip pixels are comp pixels. The target is the lone white star on the door, in the red reflective panel: tracked with `film/track.js` (shot-05, original 13.82-15.2 s; smoothed, largest distance from the raw track 15.5 px at 4K) and checked by drawing the track on frames. No subtitle (the user's whole line is the title); `callout()` now allows that. Label in the dark upper right, clear of the roofline. Added to `brief.md` as feature 3. Rendered at 1080p (the user's rule from this round: 4K only after approval).

## v8: one text system, "Precision" (the user's v7 note, 2026-12-12)

The user asked for the pointers and text across the whole video to fit it, after research. Research (sources in the PR): keep type minimal so it does not compete with the car, clean thin lines with bold type, few elements moving at once, and build a callout in order (point, line, title, subtitle) with the text moving along the line; the point tracks while the label holds still. Three style frames on the interior shot (A Precision, B glass plate, C Edition) were checked for readability and shown; the user picked **A**.

- **Callouts:** crosshair target (white dot, 70 px ring, four ticks) on the smoothed track; a 4 px white hairline from it to an elbow, then an underline the title sits on; yellow index (01, 02) in JetBrains Mono, title in Inter SemiBold 76, subtitle in Inter Medium 42 (4K); a soft shade behind. Order: target pops (0-6 frames), line traces (3-11), underline extends (11-17), title slides in along the line (13-21), subtitle (17-25); all fade in the last 6 frames.
- **MERCEDES-AMG ONE:** Inter SemiBold with a hairline underline drawing out from the centre.
- **SUPERMAN EDITION:** white Inter SemiBold with a yellow underline drawing out, over a soft shade (it crosses the rear wing).
- **Liveries:** LIVERY 01-03 in JetBrains Mono, a hairline, the name in Inter SemiBold.
- **End card:** subtitle in JetBrains Mono, a 4 px rule, WATCH NEXT in Inter Medium.

## v7: steady pointers (the user's v6 note, 2026-12-12)

The pointers shook: the tracker matched on a quarter-size image, so each track moved in whole 4 px steps (4K), and the film rounded each frame to the nearest 60 fps sample. `film/track.js` now replaces each coordinate with a cubic fitted through the match (the camera moves smoothly over these 1.5-2 s; largest distance from the raw track 12 px for the interior, 5.5 px for the stars, at 4K), and `film-v7.jsx` blends between samples. Measured on the renders (the yellow dot's centre per frame): wobble 4.0 -> 0.16 px (interior) and 2.4 -> 0.19 px (stars, before the stars themselves turn yellow at 0:14.1). Everything else is v6.

## v6: feature callouts (the user's v5 notes, 2026-12-12)

- **0:11, interior:** INTERIOR LED LIGHTS / COLOR CHANGEABLE, 10.5-12.15 s over the doors shot; the dot sits on the start of the seat's yellow LED line.
- **0:13, tail stars:** GLOW STAR LIGHTS / CHANGEABLE, 12.8-15.2 s over the dark stars shot; the dot sits on the rear star cluster.

Each callout: a yellow dot with a white ring on the feature, tracked per frame on the clip in use (`film/track.js`, template matching as measure.js; checked by drawing the track over the frames), a 6 px white pointer that draws out from the dot to a dark plate (68 %, yellow edge bar) in the shot's empty top-right, white title 72 px and yellow subtitle 48 px (4K), fading out before the cut. The pointer is a solid re-aimed every frame: EffectCraft drew neither a keyframed shape path nor its trim in the first test. A soft zap as each appears. The two features are added to `brief.md`.

## v5: the user's v4 notes (2026-12-12)

The user picked both changes (asked as questions):

- **Intro: open on the front close-up.** shot-03 (11.13-13.73, 0.63x) now opens the film with MERCEDES-AMG ONE; a soft black shade (blurred solid, 72 %) sits under the title because white letters vanished on the bumper's white stripes. The dark stars shot (shot-06 8.99-11.65, 0.78x with the speed-ramp match cut) takes shot-03's old slot, 24.913-27.91, leading into the night climax.
- **Liveries about 3.5 s.** Side by side for 3.7 s (36.35-40.09): panels arrive one beat apart (36.35, 36.87, 37.39), all three hold with a kick on 38.44, end card on 40.09 (0.85x). Sound: three panel whooshes a beat apart, a soft zap on the kick.

Film 33.6 s (1008 frames). Rim, wheel and everything else as v4.

## v4: the user's three v3 notes

1. **0:20, the wheel hole did not align with the wheel's outer part.** Root cause: the hole and the rolling rim were a 340 px circle, but at this angle the rim is an ellipse (about 396 x 326 px, tilted about -30 degrees, easing to -3) that changes as the camera moves; and v3 carried the rim measurements over from the old long capture. `film/measure-rim.js` now fits the rim's outer lip on every frame of the clip in use (180 rays from the hub, the outermost bright-to-dark step, least-squares ellipse, smoothed over 11 frames), checked by drawing the ellipse over the frames. The hub track stays (it matches the fitted centres to about 1 px on average; the fits jitter by about 6 px).
2. **0:22, an outer ring above the wheel.** Root cause: after the seat the hole matte and the motion-blurred rim layer stayed on until the cut, and their soft edges left a dark ring. Now, two frames after the seat, a clean copy of the shot on the same camera takes over: no hole, no rim layer.
3. **Liveries in parallel.** The three liveries are side by side from the first livery hit: panel 1 arrives on 36.35, 2 on 38.44, 3 on 40.09, then all three hold together to the end card (0.31x, a locked camera), with a 2.5 % kick on 41.33, 43.37 and 45.24. Sound: the panel whooshes moved to the arrivals, soft zaps on the kicks.

Everything else is v3. Gate before the render: the rim moment rendered frame by frame and checked at full size (hole edge on the tyre's inner edge, no ring after the seat), the livery split checked with two and three panels.

## Shot list (v3, the user's trims)

40.6 s at 30 fps, rendered 1920 x 1080 (`film/film-v3.jsx`, `film/mix-v3.js`). v2's edit, music and transitions on the user's hand-trimmed clips (about 32 s of footage). The music starts 24 beats in (12.495 s, a bar line): the build is shorter and every later hit is unchanged. Times are music seconds; film time = music - 12.495.

| Music s | Film s | Hero | Clip (original-capture s) | Transition / move |
| --- | --- | --- | --- | --- |
| 12.50-16.63 | 0-4.13 | The car in the dark, its stars lit; MERCEDES-AMG ONE | shot-06 8.99-11.68 (0.65x) | slow push to 106 % |
| 16.63-20.77 | 4.13-8.27 | The rear wing rising, the whole move; SUPERMAN EDITION on the bar | shot-04 8.98-12.36 (0.74x) | 10 kick |
| 20.77-24.91 | 8.27-12.43 | Along the open doors | shot-02 8.74-13.07 | 5 slide-in, surge into the cut |
| 24.91-27.91 | 12.43-15.40 | Front close-up (shot-03, usable now) | shot-03 11.13-13.6 (0.74x) | 1 speed-ramp match cut |
| 27.91-32.37 | 15.40-19.87 | Night-street climax | shot-05 12.88-15.2 (0.3-0.95x on the beat) | 8 speed ramps, 10 kicks on 27.91, 29.2 |
| 32.37-36.35 | 19.87-23.87 | Rim reveal (shot-05 carries on inside) | shot-01 14.0-16.28 (0.57x) | 24 rim reveal |
| 36.35-41.33 | 23.87-28.83 | LIVERY 1 / 2 / 3 | livery-1..3 from the trim start | hard cuts on the hits |
| 41.33-47.13 | 28.83-34.63 | All three side by side | livery-1..3 (0.54x) | 28 three-way split |
| 47.13-53.13 | 34.63-40.63 | End card | shot-06 under it | as v2: generic, no handle, no subscribe |

Changes from v2: footage = the user's trims; the music starts at 12.495 s; shot-03 replaces the day orbit before the climax; the last dark orbit is dropped (its footage is not in the trim). Slower than v2 where the trims are short: the climax ramps (0.3-0.95x, v2 0.55-1.6x), the rim (0.57x, v2 0.73x), the split (0.54x, v2 0.7x).

Gate (claude-lessons/GATE.md), v3: G1 every transition seen frame by frame, the rim roll and end card at full size; G4 trims clean (freeze/black none, ends checked); G6 the six hard cuts at their planned frames (scdet: 4.13, 12.43, 15.40, 23.87, 28.83, 34.63 s); G10 GPU render (EffectCraft --gpu, h264_vulkan, every chunk PSNR >= 45.2 dB); qc.ps1 0 errors 0 warnings, -14 LUFS. G5 not measured by number (blurdetect returned nan); same crop, single upscale and no extra zoom as v2. Seen at full size: the rim reveal's spinning rim reads as a small blurred ball while it rolls in from the right (also in v2; the recipe as THRØNE v5).

## Shot list (v2)

The user's v1 notes: each shot plays its move fully; trim the junk at both ends of every clip; under 60 s is fine. Every cut sits on one of the track's hits. Speeds stay between 0.74x and 1x except the beat surges.

| Film (s) | Shot | Clip (s) | Transition / move |
| --- | --- | --- | --- |
| 0-6.64 | The stars lighting up in the dark; MERCEDES-AMG ONE fades in | shot-06 2.2-8.84 | slow push to 106 % |
| 6.64-12.82 | The rear wing rising, the whole move; SUPERMAN EDITION on the hit | shot-04 7.6-13.37 (0.87x) | 10 kick on 6.64 |
| 12.82-18.9 | Along the open doors, the whole camera move | shot-02 8.5-14.75 | 5 slide-in on 12.82, surge into the cut |
| 18.9-27.91 | Day orbit, the whole move | shot-01 7.15-14.1 (0.74x) | 1 speed-ramp match cut |
| 27.91-32.37 | Night-street orbit, the climax | shot-05 12.0-16.0 | 8 speed ramps on the beat, 10 kicks on 27.91 and 29.2 |
| 32.37-36.35 | Rim reveal: opens deep in the empty rim (shot-05 carries on inside), pulls back, the rim rolls in and seats | shot-01 14.0-16.9 (0.73x) | 24 rim reveal (tutorial, youtube.com/watch?v=raH_d5OBTc8) |
| 36.35-38.44 | LIVERY 1 - CHROME STARS | livery-1 3.0-5.1 | hard cut, label |
| 38.44-40.09 | LIVERY 2 - SUPERMAN GOLD | livery-2 7.3-8.95 | hard cut on the hit (same framing) |
| 40.09-41.33 | LIVERY 3 - RED-BLUE FADE | livery-3 7.3-8.55 | hard cut on the hit |
| 41.33-47.13 | All three side by side, labelled | livery-1/2/3 from 4.35 / 8.95 / 8.55 (0.7x) | 28 three-way split: panels arrive on 41.33, 41.98, 43.37 and run on under the next slide-in |
| 47.13-52.0 | Last dark orbit | shot-06 10.85-15.62 | 5 slide-in on 47.13, 10 kick on 49.2 |
| 52.0-58.0 | End card | shot-06 under it | as THRØNE v7: generic, no handle, no subscribe; AMG ONE · SUPERMAN EDITION over KICK STORE |

v2 is rendered at 1080p for review (the user: no 4K until it is approved); the 4K master follows approval.

## v1 shot list (superseded)

v1 used Unknown Brain - Superhero; the user turned it down. Kept for the record.

| Beats | Shot | Clip (s) | Transition / move |
| --- | --- | --- | --- |
| 0-8 | Front close-up, title MERCEDES-AMG ONE fades in | shot-03 0.5-3.7 | slow push |
| 8-16 | The rear wing rising | shot-04 6.0-9.2 | 10 beat kick on 12 |
| 16-24 | The car in the dark, its stars lit | shot-06 1.5-4.7 | 10 kick on 20 |
| 24-32 | Doors open | shot-02 2.0-5.2 | 5 slide-in on 24 |
| 32-36 | Day orbit starts, speeding up | shot-01 6.8-8.5 | 1 speed ramp out |
| 36-40 | Title SUPERMAN EDITION on the pre-drop hit | shot-01 8.5-10.1 | 1 speed ramp in, 10 kick on 36 |
| 40-48 | Night orbit on the drop | shot-05 13.0-17.0 | 8 speed ramps on the beat, 10 kicks |
| 48-56 | Dark orbit, lights | shot-06 6.0-9.2 | 1 speed-ramp match cut on 48 (night orbit into night orbit) |
| 56-64 | Rim reveal: opens deep in the empty rim (shot-06 carries on inside it), pulls back, the rim rolls in and seats | shot-01 13.4-16.6 | 24 rim reveal (lands on 60) |
| 64-72 | Day orbit | shot-01 10.1-13.4 | 5 slide-in on 64, 10 kicks |
| 72-80 | Along the open doors | shot-02 10.2-14.0 | 8 speed ramps on the beat |
| 80-88 | Wing up, close | shot-04 9.2-12.4 | 5 slide-in on 80 |
| 88-100 | Night and dark orbits, faster | shot-05 / shot-06 | 8 speed ramps, 10 kicks on every beat |
| 100-104 | LIVERY 1 - CHROME STARS | livery-1 3.0-4.6 | hold, label |
| 104-108 | LIVERY 2 - SUPERMAN GOLD | livery-2 7.0-8.6 | hard cut on the beat (same framing) |
| 108-111 | LIVERY 3 - RED-BLUE FADE | livery-3 7.0-8.2 | hard cut on the beat |
| 111-116 | All three side by side, labelled | livery-1/2/3 | 28 three-way split: panels slide in on 111, 112, 113 |
| 116-131 | Back in: wing and day orbit | shot-04 / shot-01 | 1 speed-ramp match cut on 116, 10 kicks |
| 131-150 | End card | | as THRØNE v7: generic, brand colours, no handle, no subscribe; title AMG ONE / SUPERMAN EDITION |

Changed while building (2026-12-08): beats 48-56 and 64-72 swapped, so the rim reveal opens out of a different shot (THRØNE v5 opened out of the shot before it). Shot times are starting points; each is checked against its clean range and adjusted so moves land on the beat.

## Render plan (GTX 1050 Ti, 4 GB)

`prep.js` crops and upscales each smoothed clip once to 3840 x 2160 (libplacebo, GPU), all-intra h264_vulkan. The film is built and rendered at 4K in 120-frame chunks, one worker (the card has 4 GB), every frame checked, then the mix and a 1080p copy on the GPU. A first chunk is timed before the full render and the finish time reported.
