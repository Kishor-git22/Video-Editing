# Titanic tabletop collage (reel by dhanu_07)

- Source: <https://www.instagram.com/reel/Dcau4LXguCu> (dhanu_07). Studied for style only; the video is not in git.
- Measured 2026-12-19 by `scripts/style-study.ps1` (scene threshold 0.3). Frames and strips: `renders/_style-study/vox/user-ref-tabletop-reel/`.
- 1080 x 1920, 29.97 fps, 29.33 s, 7 shots, mean shot 4.19 s, median 0.13 s, 12.27 cuts a minute.

## Shots

Times and colours are measured. Fill the other columns from the stills and the cut strips. Motion: name the easing from where the midpoint lands (see README).

| # | Start | Length | Main colours | Picture | Cut in | Type | Motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | 0.00 | 18.15 | #151b25 #364759 #5a656f #65727c #9aa1a7 #e7e8e6 | Desk under hard window light: ship model on a blue sea photo, iceberg cut-out, moon photo; camera drifts on to newspaper clippings | opening frame | Huge black serif year 1912 with April 15th on a yellow highlighter block | fast (mean change 12.1) |
| 02 | 18.15 | 0.13 | #04060d #353940 #595e65 #7f838a #b3b4b9 #e4e5e6 | Same camera move: newspapers (New-York Tribune, New York Times), first stepped pose | hard cut (35 luma jump in one frame) | Found type: newspaper headlines | too short to measure |
| 03 | 18.28 | 0.13 | #05070c #393d44 #60656c #797d84 #a4a6ab #dedee1 | Stepped pose 2 of the move, RGB fringe | hard cut (35 luma jump in one frame) | Found type | too short to measure |
| 04 | 18.42 | 0.13 | #0b0b0f #40434b #656a71 #74797f #8b8e96 #cfd0d3 | Stepped pose 3, shadow sweeps across | gradual over 8 frames (dissolve, wipe or fast move) | Found type | too short to measure |
| 05 | 18.55 | 0.13 | #0c0d10 #474a51 #6b7077 #767b82 #80858b #b5b6bb | Stepped pose 4 | hard cut (35 luma jump in one frame) | Found type | too short to measure |
| 06 | 18.69 | 9.78 | #242025 #584d55 #717076 #8d8e93 #b8b7b9 #e4e5e3 | Red-string board of mounted photos; captain portrait in the centre | gradual over 8 frames (dissolve, wipe or fast move) | Black label strip CAPTAIN in white caps; name in serif caps on the mount | fast (mean change 13.2) |
| 07 | 28.46 | 0.87 | #000000 #000101 #030503 #414241 #8f918f #e7e9e7 | Creator's end card on black | hard cut (158 luma jump in one frame) | Handle in small white type | still (mean change 0.0) |

## Sound cues

Loudness jumps of 6 LU or more within 0.3 s. Under narration most are the voice starting a phrase; keep the hits, whooshes and music changes and say what lands on screen with each.

| Time | Rise (LU) | Level (LUFS) | What it is | On screen |
| --- | --- | --- | --- | --- |
| 0.30 | 102.5 | -18.2 | voice: "The" | shot 01 |
| 5.50 | 10.0 | -16.4 | voice: "On" | shot 01 |
| 5.80 | 7.8 | -8.6 | voice: "the" | shot 01 |
| 7.60 | 6.3 | -16.7 | voice: "1912," | shot 01 |
| 8.80 | 8.8 | -17.2 | voice: "the" | shot 01 |
| 9.10 | 6.2 | -11.0 | voice: "the" | shot 01 |
| 10.50 | 6.5 | -15.5 | voice: "an" | shot 01 |
| 11.70 | 9.9 | -13.0 | voice: "claiming" | shot 01 |
| 15.00 | 13.2 | -15.4 | voice: "Thousands" | shot 01 |
| 15.30 | 6.9 | -8.5 | voice: "Thousands" | shot 01 |
| 18.10 | 6.3 | -16.0 | voice: "and" | shot 01 |
| 20.90 | 15.3 | -18.3 | voice: "But" | shot 06 |
| 23.30 | 15.6 | -16.7 | voice: "the" | shot 06 |
| 26.20 | 11.1 | -17.7 | voice: "despite" | shot 06 |
| 26.60 | 6.7 | -11.3 | voice: "warnings" | shot 06 |

## Notes

The user's own reference (2026-12-13). **The file is stored sideways:** the frames are 1080 x 1920 with no rotation flag and the picture runs 90 degrees in the frame, so turn the stills to read them. Of the "7 shots", only two are shots. Shots 02 to 05 (four of 0.13 s each, 18.15 to 18.69 s) are one camera move taken in 4-frame jumps, which the scene detector reads as cuts (cut-01 to cut-04 strips). Shot 07 is the creator's end card.

- **Structure:** two long continuous takes over one desk (18.2 s and 9.8 s). There are no hard cuts inside the story; the camera travels from one object to the next.
- **Set:** a grey desk under hard window light. Light shafts and shadows sweep across the paper. On the desk: real newspaper front pages (New-York Tribune, New York Times), a ship model on a blue sea photo, an iceberg cut-out, a moon photo, a phone, and a red-string board of mounted photos with a captain portrait.
- **Type:** a huge serif year "1912" in black, with "April 15th" in serif on a yellow highlighter block next to it. A black label strip reads "CAPTAIN" in white caps, with the name "EDWARD SMITH" in serif caps on the photo mount.
- **Colour:** desaturated grey and blue paper. Yellow for the one highlighter label, red for the string. Grain and a faint RGB fringe on fast moves.
- **Motion:** the camera never stops: slow drifts, then a fast stepped push (four poses at about 7.5 a second) to reach the next object, then a slow drift again. The light moves with it.
- **Sound:** narrated throughout. All 15 loudness jumps are the voice starting a phrase (checked against Whisper word starts); none is a designed hit.

## Lessons for the build

- One continuous camera journey over a single desk can carry a whole 30 s reel: move between objects instead of cutting.
- Fast camera moves go in stop-motion steps (about 4 frames a pose), slow drifts stay smooth. This is the template's `onTwos` idea applied to the camera during a whip.
- Real newspapers and photos lit by hard window light (moving shadows) carry the "tactile" look more than any texture overlay.
- Highlighter yellow is used once per frame, on the key fact (the date).
