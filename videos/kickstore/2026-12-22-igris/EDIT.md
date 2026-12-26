# EDIT: IGRIS (KICK STORE)

YouTube showcase, 16:9 full width, 72.9 s at 60 fps, 1080p while iterating. Brief: [brief.md](brief.md). Issue #42.

## Five-pillar review (approved 2026-12-22)

- **Music:** Kevin MacLeod, "Unholy Knight" (incompetech.com, CC BY 4.0, credit in the description), picked by Claude at the user's request. 139.9 BPM, beat 0.429 s, bar 1.715 s. Sections (music time): build 3.48-29.20, **drop 1 at 29.20** (a near-silent gap at 29.0 just before it), heavy to 58.33, break 58.33-90.91, **drop 2 at 90.91**, heavy to 120.05, outro after.
  - The preview sample put its hit at 27.96 s, three beats early (snapped to a per-second loudness rise, not to the bar). The build places every cue on the measured `beatTimes`.
- **Music edit:** music 20.68-58.33 (film 0-37.65), then a bar-aligned jump to 87.48-120.05 (film 37.65-70.22), hidden by the gate dive and its whoosh. Drop 1 lands at film 8.52 s, drop 2 at film 41.08 s. Music runs into its outro under the 6 s end card and fades over the last two bars.
- **Look:** three LUT groups from `grade-lut.js` (ONE PIECE method: balance near-neutral pixels only, so the paint, livery and LEDs keep their hue), applied with libplacebo on the GPU:
  - `blue` (water scenes: 01, 05, 06, 14, 15, 16, 17, 18): cast measured on the silver roof (183/204/244), balanced by half.
  - `street` (02, 08, 09, 11, 12): cast from the grey street (86/86/91).
  - `night` (03, 04, 07, 10, 13): no balance, contrast +0.16; the warm and neon mood stays.
- **Punch-in:** every shot at 106 % (crop 58/33 px from 2036 x 1146), which hides the "NNfps", "FiveM (b3258) (Beta)" and "29 mod packs loaded" overlays. Footage never below 100 %.
- **Text:** brand fonts (Inter) and colours only. KICK STORE in white Inter Bold 30 px top left from the first frame to the end card, as on THRØNE, AMG One and ONE PIECE. Title "IGRIS" / "SOLO LEVELING EDITION" (approved).
- **Transitions (all six kept by the user), built from the theme, each a moving scene:**
  1. ARISE shadow rise: black smoke rises from the road, covers the frame, parts with red-lit edges.
  2. Game-menu panel: dark panel snaps open on each part swap, types the part name, breaks into pieces.
  3. Blood-red slash: red blade on the hit, halves fall away from the next shot.
  4. Dungeon gate: red-rimmed portal opens in the road, the camera dives through (hides the music edit).
  5. Red-eye flare: red anamorphic streaks burst from both lamps as the headlight animation fires (drop 2).
  6. Split divider: night | day headlights, and the roof screen 03 | 04.
  Plus approved library recipes where named below: `21-whip-pan`, `1-speed-ramp-match-cut`, `8-speed-ramps-on-the-beat`, `10-beat-kicks`, `11-accelerating-beat-cuts`, `12-cut-to-black`.
- **Sound:** game audio is near silent (-41 to -51 LUFS), so music and effects only, from `library/sounds` (CC0 / Pixabay). Mix -14 LUFS integrated, true peak at or below -1 dBTP.

## Clean ranges

All clips 1920 x 1080, 60 fps, one shot each, no black or frozen frames, except clip 15: frozen from 5.13 s, so its range is 0-5.10 s.

## Beat table

Film beats from 0 (b = 0.429 s; the build uses the measured beat times). Clip numbers are the capture numbers in `raw/`. Speeds are kept at or above 0.5x (60 fps).

| Beats | Film s | Section | Shot (clip, source s, speed) | Move / transition | Sound |
| --- | --- | --- | --- | --- | --- |
| 0-6 | 0.0-2.6 | Hook (build) | Black, then 13 0.0-2.6, 1x | **T1 ARISE**: shadow rises and covers, parts on b6 | low whoosh, deep sub swell |
| 6-19 | 2.6-8.1 | Hook | 13 2.6-8.1, 1x: the car comes out of the burnout smoke | slow push-in, beat kicks on bars | riser into the gap |
| 19-20 | 8.1-8.5 | Gap | Black | `12-cut-to-black` on the music's own gap | silence |
| 20-28 | 8.5-12.0 | **Drop 1**, title | 13 6.0-8.85, 0.83x | Title IGRIS / SOLO LEVELING EDITION slams in on b20, beat kicks | sub-impact-massive, taiko |
| 28-34 | 12.0-14.6 | Reveal | 02 0.0-2.6, 1x | **T3 blood-red slash** on b28 (night to day) | katana-slash, metal hit |
| 34-42 | 14.6-18.0 | Reveal | 01 0.0-3.4, 1x, overhead orbit | `21-whip-pan` in on b34, `8-speed-ramps-on-the-beat` | whoosh-fast |
| 42-52 | 18.0-22.3 | Reveal | 12 0.0-3.58, 0.83x, drive-by and burnout | `1-speed-ramp-match-cut` on b42 | whoosh-deep |
| 52-60 | 22.3-25.7 | Build: spoiler | 14 0.0-6.0, ramped so each swap lands on a beat | **T2 panel** "SPOILER" | zap-short per swap |
| 60-66 | 25.7-28.3 | Build: side skirts | 15 0.0-5.1, ramped | T2 panel "SIDE SKIRTS" | zap-short per swap |
| 66-72 | 28.3-30.9 | Build: hood | 16 0.0-5.0, ramped | T2 panel "HOOD" | zap-short per swap |
| 72-76 | 30.9-32.6 | Build: roof | 17 0.0-2.5, 1.46x | T2 panel "GLASS ROOF" | zap-short |
| 76-84 | 32.6-36.0 | Build: wheels | 18 0.0-4.07, 1.19x | T2 panel "WHEEL COLOURS" | zap-short per swap |
| 84-88 | 36.0-37.7 | Build: recap | One frame from each part clip | `11-accelerating-beat-cuts` | glitch, riser |
| 88-92 | 37.7-39.4 | Night (music jump) | 07 0.0-1.88, 1.1x: door, puddle logo, underglow | **T4 gate** dive from 18 into the night, hides the music edit | whoosh-cinematic, low impact |
| 92-96 | 39.4-41.1 | Night | 10 0.5-2.2, 1x: halos fade, lamps go dark | slow push toward the lamps | riser-3s, silence for half a beat |
| 96-100 | 41.1-42.9 | **Drop 2** | 10 2.2-3.82, 1x | **T5 red-eye flare** on b96, the frame the animation fires | sub-impact-massive, spark-reverb |
| 100-108 | 42.9-46.3 | Lights split | 10 (night) \| 11 (day), same moment of the animation | **T6 split divider**, NIGHT / DAY labels | whoosh-airy |
| 108-116 | 46.3-49.8 | Roof screen | 03 \| 04 | T6 split divider | lighton-neon |
| 116-124 | 49.8-53.2 | Details | 05 0.5-3.9, 1x: engine bay | `21-whip-pan` | whoosh-fast |
| 124-130 | 53.2-55.8 | Details | 06 0.0-2.6, 1x: trunk | hard cut on the beat, beat kicks | pipe-hit |
| 130-138 | 55.8-59.2 | Details | 08 0.0-5.2, 1.5x: interior lighting | `1-speed-ramp-match-cut` | whoosh-deep |
| 138-146 | 59.2-62.6 | LEDs | 09 0.0-4.48, 1.3x: LED sill, door | beat kicks | lighton-fluorescent |
| 146-156 | 62.6-66.9 | Hero | 02 2.6-4.69 then 12 2.0-3.58: side profile, burnout | T3 slash variant on b146 | katana-slash, sub-impact-deep |
| 156-170 | 66.9-72.9 | End card (6 s, GATE G9) | KICK STORE end card on the last bar, music fades | | taiko-hit, tail |

## Checks before showing v1 (GATE.md)

- Every transition frame and every matte at full size, as contact strips (G1). No mattes on the thin spoilers (M1).
- Each cut and hit on the measured beats (G6); each part swap on a beat.
- Every frame of the encode compared with its raw frame (M11); `scripts/qc.ps1` on the render.

## Final delivery (v9, approved 2026-12-25)

- **4K film:** `SCALE=2 node render.js upscale`, then `SCALE=2 node render.js film 9 <picture.mp4>`, then `SCALE=2 node mix.js 9 <picture.mp4> <out.mp4>` (run in `film/web/`). The captures are 1080p, so the footage is upscaled; text, page and transitions are drawn in 4K.
- **Thumbnail:** the red car (c10) drives out of a webtoon panel under the door's IGRIS lettering. The car is a hand-traced cutout of one real frame (`stills/cutout.js`); only the background is built. Kishor liked the design and asked for more car poses in it: `thumbnail-2.png` silver from the side (c18), `thumbnail-3.png` gold front (c02), `thumbnail-4.png` red drift from behind (c12, number plate blurred). On YouTube: `thumbnail-2.png` (https://youtu.be/jUZVrmJmy64).
- **Pictures:** 1 red front at night (c10), 2 gold side (c02), 3 silver front (c01), 4 purple with the door open (c09). No store name or title added.
- **Rebuild the stills:** `node cards.js 1,2,3,4,5,6,7,8` in `stills/` (needs the upscaled frames).
