# Edit: Aventador Geisha, cinematic film (v2)

v1 (corporate showcase with feature boxes) was rejected. v2 follows the user's four references:
Logic Films "Slideways 6" and "Car Meets", Birdman "Solve City" teaser, Jpmediaaa "Just Keep Watching".

## What we take from the references

- Almost no text: one big title, a small credit at the end. No boxes, counters or end-screen cards.
- 2.39:1 letterbox, film grade (deep blacks, warm highlights, cool shadows), grain, glow on lights, motion blur.
- Cut to the music: slow build, fast cuts on the drop, flash-frame bursts, dips to black, then a calm outro.
- One car only: every feature of the Geisha Aventador gets screen time.

## Source and format

- Source: `lamborghini-aventador-geisha-edition-deb` (78 s, 1280x720, 30 fps). Times below are in that clip.
- Skip baked-in edits in the source: 0-1 s, 8 s (white flash), 29 s (picture-in-picture), 42 s (light streak), 73 s+ (end card).
- Output: 1920x1080, 30 fps, with 2.39:1 bars (138 px top and bottom). The bars hide every watermark
  (BM logo, FiveM logo, both build-text lines), so shots run at 1.0-1.06x instead of v1's 1.2x and stay sharper.
  Zoom punches and shake start from at least 1.04x so no edge shows.
- Folder: a new `film/` project in this drop. v1 `showcase/` and `short/` stay untouched for comparison.

## Music

- Different Heaven - "Nekozilla" (NCS, 127.9 BPM). Music in-point 30.06 s (start of the build), drop at 48.825 s.
- Grid: beat = 0.4691 s, bar = 1.876 s, anchored on the drop. Video bar N starts at N x 1.876 s; the drop is bar 10 (18.76 s).
- Loudness -14 LUFS, peak below -1 dBTP. Fade out over the last 2.8 s.
- Required YouTube description credit:
  `Music: Different Heaven - Nekozilla [NCS Release]. Music provided by NoCopyrightSounds. Free Download/Stream: http://NCS.io/Nekozilla. Watch: https://youtu.be/6FNHe3kf8_s`

## Shot list (about 41.3 s)

| Bars | Video time | Source in | Shot | Treatment |
| ---- | ---------- | --------- | ---- | --------- |
| 0-2 | 0.00-3.75 | - | Black, music build | Cold open: 3-frame flashes on beats 4-7 of glowing livery (62.0), parasol (31.0), glowing wheel (38.0), oni roof (54.0), black between |
| 2-5 | 3.75-9.38 | 43.0 | Night rear: geisha, glowing parasol, petals | Title "GEISHA" (huge, wide-tracked, letter-by-letter) with small "LAMBORGHINI AVENTADOR" above; lands on the bar-3 crash (5.63) with a flash; slow push 1.0-1.06; blurs out at bar 5 |
| 5-6 | 9.38-11.26 | 52.5 | Top-down: oni mask roof art | Slow slide, dip cut out |
| 6-7 | 11.26-13.14 | 23.0 | Wet neon road, side profile, reflections | Slow push |
| 7-8 | 13.14-15.01 | 36.0 | Low side: glowing wheels | Slow push |
| 8-9 | 15.01-16.89 | 16.0 / 56.0 | Doors opening / koi roof art | Half-bar cuts |
| 9-10 | 16.89-18.76 | 25.5 / 39.0 / 55.0 / black | Side art / wheel / roof / black | Beat cuts, then black on the pre-drop gap |
| 10-12 | 18.76-22.52 | 59.6 | DROP: the livery glows at night | 2-frame white flash, punch 1.12 to 1.04, 0.3 s camera shake, bloom |
| 12-13 | 22.52-24.39 | 16.3 | Scissor doors open | Zoom punch on the downbeat |
| 13-14 | 24.39-26.27 | 31.0 / 46.0 | Parasol front / parasol rear | Half-bar cuts |
| 14-15 | 26.27-28.15 | 25.0 | Wet neon side profile | Speed ramp 1.0 to 1.8 into a whip |
| 15-16 | 28.15-30.02 | 39.5 / 57.0 / 64.0 / 13.0 | Wheel / roof / glow / day orbit | Beat cuts with punches |
| 16-18 | 30.02-33.78 | 30.0 | Night: geisha with parasol, city lights | Whip in, light leak, slow push |
| 18-22 | 33.78-41.28 | 66.0 | Rear hero: BM CARS plate, exhaust | 0.8x speed, slow push. "AVENTADOR GEISHA" small at bar 19, `discord.gg/BMTRADES` and BM logo at bar 20; fade to black from 39.9 |

## Look

- Brand look (Pyro `deep-contrast` 0.5) through `media-treatment`, plus a film pass on every shot: cooler shadows, warmer highlights,
  grain about 0.15, vignette, bloom on the night and glow shots. Night shots checked with `--analyze` so blacks don't crush.
- Motion blur on (`data-motion-blur`) for punches, whips and shake.
- Transitions: hard cuts on the beat, dip-to-black, white flash, whip, light leak (registry blocks where they exist).
- Text: brand display font, white, at least 28 px, inside title-safe and inside the bars area. Nothing else on screen.

## v3: glassy look (project `film-v3/`, render `renders/.../iteration-3/film.mp4`)

Same edit as v2; only the picture changes. v2 stays in `film/` and `iteration-2/`.

- Footage: `media/clips/lamborghini-aventador-geisha-edition-deb-sharp.mp4`, a 1080p master made from the 720p clip with
  `ffmpeg -vf "hqdn3d=1.5:1.5:3:3,scale=1920:1080:flags=lanczos,cas=0.55" -c:v libx264 -preset slow -crf 14 -g 15 -r 30`
  (light denoise of YouTube blocking, lanczos upscale, contrast-adaptive sharpen). Grades and sharpening only; the car is not altered.
- Grade "glassy B" (`film-v3/grades/glassy-std.json`, `glassy-night.json`): deep-contrast 0.7, blacks -0.3/-0.25, S-curve,
  teal shadow wheel and warm highlight wheel, HSL boosts on red, blue and gold, bloom 0.3 day / 0.5 night, grain 0.04.
- Why: measured against the references, "glassy" means deep blacks and rich accents. A white car cannot reach the
  references' white levels (the livery is already clipped in the source), so the look comes from the blacks, colour and bloom.

## v4: clean natural HD look (project `film-v4/`, render `renders/.../iteration-4/film.mp4`)

v3 scored under 10%: colours too strong, too blue, whites glaring, over-sharpened. "Glassy" means a clean, crisp HD picture
with true-to-life colour. v4 starts from v2 (preferred) and goes the other way from v3. Same edit as v2.

- Footage: `media/clips/lamborghini-aventador-geisha-edition-deb-clean.mp4`, made from the 720p clip with
  `ffmpeg -vf "hqdn3d=2.5:2:4:3,deband=1thr=0.015:2thr=0.015:3thr=0.015:range=12:blur=1,scale=1920:1080:flags=lanczos,cas=0.2" -c:v libx264 -preset slow -crf 14 -g 15 -r 30`
  (stronger clean-up of YouTube blocking and banding, lanczos upscale, light sharpen only).
- Grade "clean" (`film-v4/grades/clean-std.json`, `clean-night.json`): neutral preset, contrast +0.08, highlights -0.18/-0.14
  to calm the white livery, blacks -0.08/-0.06, neutral white balance, vibrance +0.06, light vignette.
  No grain, no colour wheels or HSL pushes; bloom off on day shots and 0.08 on night shots.

## Not in v2

- The 9:16 Short (soft from 720p): after the 16:9 film is approved.
- A new thumbnail: after the film is approved.
- Slow motion below 0.8x: the source is 30 fps and would stutter.
