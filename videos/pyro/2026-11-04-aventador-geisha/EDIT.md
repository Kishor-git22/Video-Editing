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

## v5: re-paced edit (project `film-v5/`, render `renders/.../iteration-5/film.mp4`)

v4 scored 25%. Notes: pacing/cuts and shot choice/camera are off; the feel is a blend of all four references.
Picture, title, text, music and effects stay as v4; only shots and timing change.

Measured motion in the source (per-second frame difference): most motion in the roof fly-over (51.25-59 s),
the wheel tracking pass (35-42 s) and the wet neon side pass (21-28 s); almost none in the night geisha shots
(29-33 s, 43-50 s), the glowing livery (60-64 s) and the rear (69-72 s). v4 held the still shots for 3.7-7.5 s and
chopped the moving ones into 0.5 s cuts. The references do the opposite: moving shots hold (1.9 s per bar in
Jpmediaaa, 7+ s in Slideways), and fast cuts come in bursts (Car Meets intro, Solve City dips).
Baked-in wipe in the source at 50.6-51.1 s; the roof fly-over is clean from 51.25 s.
Baked-in ink-splash after the cut at 21.03 s lasts until about 21.4 s; the wet side pass is clean from 21.45 s.

| Bars | Video time | Source in | Shot | Move |
| ---- | ---------- | --------- | ---- | ---- |
| 0-2 | 0.00-3.77 | 62 / 31 / 38 / 54 | Cold-open flash burst (as v4) | 3-frame flashes |
| 2-4 | 3.77-7.50 | 43.0 | Night geisha under the GEISHA title | push |
| 4-6 | 7.50-11.27 | 51.3 | Roof fly-over, one long take, ends on the oni mask | push, dip cut in |
| 6-8 | 11.27-15.00 | 21.45 | Wet neon side pass, one long take | push, dip cut in |
| 8 | 15.00-16.90 | 16.0 | Doors opening | push, dip cut in |
| 9 | 16.90-18.77 | 10.5 / 39.0 / 25.5 / black | Overhead orbit / wheel / side art / black on the pre-drop gap | beat cuts, punches |
| 10 | 18.77-20.63 | 59.6 | DROP: livery glow (1 bar, was 2) | flash, punch, shake |
| 11 | 20.63-22.53 | 36.0 | Wheel tracking pass | push |
| 12 | 22.53-24.40 | 55.4 | Roof fly-over, second half | push, flash |
| 13 | 24.40-26.27 | 31.0 / 46.0 | Parasol front / rear | half-bar punches |
| 14 | 26.27-28.13 | 25.3 | Wet side, ramp 1.0 to 1.8x | push, whip out |
| 15 | 28.13-30.03 | 35.0 / 57.5 / 64.0 / 13.0 | Wheel / koi roof / glow / overhead orbit | whip in, beat punches |
| 16 | 30.03-31.90 | 40.0 | Wheel tracking, second angle (replaces v4's 3.7 s still) | whip in, light leak |
| 17 | 31.90-33.77 | 32.2 | Night parasol with city lights | push |
| 18-22 | 33.77-41.27 | 66.0 at 0.8x | Rear hero with the credit (as v4) | push, fade |

## v6: transitions and sound (project `film-v6/`, render `renders/.../iteration-6/film.mp4`)

v5 scored 30%: the user likes the cuts. v6 keeps v5's cuts, timing, picture and music; only transitions and sound change.
Transition reference: https://www.youtube.com/shorts/RGazthG0ZZU (logo draw-on, match cut to the badge, the next shot
shown inside the car's white paint, a badge punch-in before the wide).

- Intro (0-3.3 s) replaces the flash burst: built in EffectCraft from `film-v6/effectcraft/intro.jsx` (two glowing arcs
  close into a ring, the BM logo lands on beat 4 at 1.87 s, zoom-through at 3.0 s), rendered to `assets/footage/intro-logo.mp4`.
- Match cut (3.3-3.77 s): the real BM CARS plate, source 66.2 s, scaled 1.75x around the plate (48% across, 32% down).
- White-paint windows at 11.27, 15.0, 22.53 and 31.9 s: for the last beat (0.5 s) of the outgoing shot, its white livery
  is keyed out and the incoming shot shows through the paint. The incoming shot starts 0.5 s early at the same source in-point.
  Windows are 15-frame clips cut from the clean master and keyed with
  `ffmpeg -vf "format=yuva420p,lumakey=threshold=1.0:tolerance=0.28:softness=0.12" -c:v libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 -crf 18`
  into `assets/footage/mattes/segN-window.webm` (source in: 54.5667, 24.6833, 37.4, 41.3667 s). Each window frame copies
  its shot's camera move. The local AI matte (`remove-background`) was tried first and failed on this car: it picked the
  oni face, a wheel or nothing.
- Outro: opens at 1.6x on the plate and pulls back to the full rear in 1.4 s.
- Removed for the windows: the dips at 11.27 and 15.0 s and the flash at 22.53 s. Kept: the drop flash and shake.
- Moved to avoid repeats: d6 in-point 25.3 to 25.8 s, d8 57.5 to 58.0 s.
- Sound effects (Pixabay Content License, `assets/sfx/CREDITS.md`, no credit needed): sparkle on the logo (1.87 s),
  whoosh on the zoom-through (2.8 s), soft bass hit on the title (5.63 s), riser cresting on the drop (from 8.74 s),
  bass impact on the drop (18.77 s), short whooshes on each window and on the badge punch-in, whooshes on both whips.
  Volumes 0.22-0.45, under the music.

## v7: the 1-minute film (project `film-v7/effectcraft/film7.jsx`, render `renders/.../iteration-7/film-v7.mp4`)

Asked 2026-11-07 18:05 (user away until 20:00, no questions possible): extend to 1 minute, NCS music on the theme,
cuts and transitions on the music, professional VFX, more transitions. Reel-4 notes: the light surge is "kid skill" (dropped).

- Music: Jim Yosef - Samurai (NCS, Japanese theme, the user's pick for the reels). Exactly 90 BPM: beat = 20 frames,
  bar = 80 frames. In-point 5.38 s, so drop 1 = frame 520, B section = 1160, the breath bar = 1720, and drop 2's first
  hit = 1800 (60.0 s), where the film cuts to black; the hit rings out under the end card to 1860 (62 s).
  Credit: `Music: Jim Yosef - Samurai [NCS Release]. Music provided by NoCopyrightSounds. Free Download/Stream: http://NCS.io/Samurai`
- Source shots: A geisha on hood, day 1-8 s; B overhead day orbit 8.6-16; C scissor doors 16-21; D wet neon side pass
  21.45-28.9; E night geisha front 29.5-34.7; F wheel tracking pass 35-42; G night geisha rear 42.5-50.5;
  H roof fly-over 51.25-59.4 (oni mask 54); I glowing livery 59.47-65.5; J BM CARS rear 65.8-72.7.
- Picture: v4 clean grade (Lumetri), 2.39 bars, motion blur on moves, slow pushes on still shots.

| Frames | Music | Shot | Transition out |
| ------ | ----- | ---- | -------------- |
| 0-120 | intro | G night geisha rear, title GEISHA | cut on the bar |
| 120-200 | intro | H roof, oni mask | cut |
| 200-300 | intro | A geisha on hood, rising | cut on the beat |
| 300-420 | intro | D wet pass, RIFE 0.6x ramping to 8x | speed-ramp match cut |
| 420-520 | pre-drop | F wheel 8x to 0.28x; iris opens 484, the next shot inside | wheel portal: fly-through 500-520 |
| 520-600 | DROP 1 | I glowing livery (lands from the portal) | cut |
| 600-680 | drop | C doors | cut |
| 680-840 | drop | F, D (2 beats each), E, G (1 beat), E (2 beats) | katana slash on 840 |
| 840-1000 | drop | H roof; world swaps 887/897/907, car flies off 912; G world | cut |
| 1000-1160 | drop | B orbit, D wet pass | ink spread on 1160 |
| 1160-1640 | B section | A, H, C, F slow-mo, I, G (1 bar each) | cut on bars |
| 1640-1800 | B + breath | J plate loop: G inside the BM CARS plate, zoom out; reveal on the breath (1720) | cut to black on drop 2 |
| 1800-1860 | drop-2 hit | black, end card, ring-out | - |

Status (update as each step finishes; a new session continues from the first unchecked step):

- [x] Music grid, shot list, plan
- [x] `film7.jsx` (from `reel4.jsx`): shots, portal, katana, world swap, plate loop, ink spread, title, end card
  (ink and title checked at full size: the ink first read as a black ring around a hole, now Fractal Noise lobes)
- [x] Ramp clip `assets/footage/ramp-s1-wet-120.mp4` (`ramps.jsx`, 120 frames); glow slow motion
  `assets/footage/rife120-glow.mp4` (RIFE 4x of source 63.40-65.43 s, played at 1/3 speed)
- [x] `mattes7.txt`, `plate-track7.jsx`, `mix7.sh` written
- [x] Build + mattes + plate track + `render-gpu.sh` (frames in `F:/claude-render/film7-frames`, video in the session
  scratchpad `film7/film7-video.mp4`); then `bash mix7.sh <video> renders/.../iteration-7/film-v7.mp4`
- [x] Full-size QC of every transition, loudness (-14 LUFS, < -1 dBTP), fix and re-render if needed. The first pass had
  the ink matte ending early (black after the ink), the source's opening bars in shot A and its picture-in-picture
  border in shot E; all fixed. Final: 1860 frames, every frame verified (worst 45.9 dB), -14.1 LUFS, -1.7 dBTP.
- [x] ITERATIONS.md v7 row, memory, report

## v8: cut to the music (project `film-v8/effectcraft/film8.jsx`, render `renders/.../iteration-8/film-v8.mp4`)

Asked 2026-11-07 evening, after v7: "only a few transitions, why no new ones?" and "when there is a beat the clip
should be edited according to it, like my reference videos". The user picked 12 transitions from a menu built from
their reference videos and online examples: 1 speed ramp, 2 wheel portal, 3 katana, 4 world swap, 6 plate loop,
7 world swap on the beat (BMW M3 Short), 9 slide-in (AM Film), 10 dark pass-through and 11 rotation match (RyanNangle),
12 speed ramps on the beat, 13 geisha breaks out of the frame (3D pop-out), 18 beat kick.

- Why v7 felt off the music: it cut 21 times, and in the build (0:39-0:57), where Samurai's snare roll speeds up from
  quarter notes to sixteenths, it held slow glides and slow motion. The BMW M3 Short cuts every 2 beats and doubles up
  on fills. v8 cuts on every beat event: about 70 cuts, every one on the 90 BPM grid (a sixteenth = 5 frames).
- Music map (film frames, measured): intro swells crest into 120 / 280 / 440; drop 1 = 520; drop 1 runs a steady beat
  to the gap at 1146-1159; build = 1160 (bars 8-10 eighth-note syncopation, bar 11 straight eighths, bars 12-14
  sixteenths); pause = 1720 (hit 1780, dead silence 1783-1795, pickup 1796); drop-2 hit = 1800 (cut to black).
- New clips: `film-v8/assets/footage/ramp-s1-wet-140.mp4` (`ramps8.jsx`), RIFE 4x `rife120-dwet-late.mp4` (source
  26.3-28.9 s), `rife120-doors-late.mp4` (18.0-20.9 s), `rife120-wheel2.mp4` (38.8-41.7 s). New SAM 2 cut-outs
  (`mattes8.txt`): day car and geisha on the full 16:9 frame (the parts outside the 2.39 band are clear of the
  watermarks), the orbit car, the night car and geisha, the roof car, the plate.

| Frames | Music | Shot | Transition |
| ------ | ----- | ---- | ---------- |
| 0-120 | intro | G night geisha rear, title GEISHA | cut on the swell |
| 120-280 | intro | H roof fly-over | 10 dark pass-through: dives into the dark roof glass, black on the swell (280) |
| 280-420 | intro | D wet pass out of the dark, RIFE 0.55x ramping to 8x | 1 speed-ramp match cut |
| 420-520 | pre-drop | F wheel; iris opens 484 with the next shot inside | 2 wheel portal onto the drop |
| 520-600 | DROP 1 | I glowing livery, drop shake, kick on beat 3 | cut on the bar |
| 600-680 | drop | A day geisha: 13 she and the car's nose break out of the bars on beat 2 (620) | 7 world swap on beat 4 (660) |
| 680-760 | drop | B overhead orbit, G night geisha (cut on beats 1/3) | 7 world swaps on beats 2/4 (700, 740) |
| 760-840 | drop | E night geisha front, kicks on 780/800/820 growing | 3 katana slash (840) |
| 840-920 | drop | H roof under the halves; world swaps 860/880/900 behind the roof car; it drops out at 912 | 9 slide-in |
| 920-1000 | drop | D wet pass, 12 fast on the beats, slow between; kick 960 | 9 slide-in from the left |
| 1000-1080 | drop | C doors, 12 speed ramps on the beat; kick 1040 | cut on the bar |
| 1080-1160 | drop + gap | B orbit, kick 1100; spins up 1120-1159 through the gap | 11 rotation match into the wheel |
| 1160-1400 | build | F wheel landing (spin unwinds), then a feature shot every beat | cuts on the beats |
| 1400-1640 | build | feature shots every half beat, slow push and growing shake | cuts on the eighths |
| 1640-1720 | build | every quarter beat, strobing with the glow slow motion | cut into the plate |
| 1720-1800 | pause | 6 plate loop: the glow inside the BM CARS plate, zoom out; plate clears on 1780 | cut to black on drop 2 |
| 1800-1860 | drop-2 hit | black, end card, ring-out | - |

Status (update as each step finishes; a new session continues from the first unchecked step):

- [x] Music map, beat table, transition picks (menu: session scratchpad `menu/index.html`)
- [x] RIFE clips, `ramps8.jsx` + `ramp-s1-wet-140.mp4` (every encoded frame checked)
- [x] `film8.jsx`, `mattes8.txt`, `plate-track8.jsx`, `mix8.sh`, `render-gpu.sh` (copy; the output path is made absolute)
- [x] Pass 1 render + full-size QC of every transition. Found: black edges during both slide-ins (the outgoing shot
  ended on the beat; it now runs on under the slide), very slow renders of the speed ramps (the RIFE clips had 1-3
  keyframes, so every out-of-order read decoded from the start; re-encoded with a keyframe on every frame), jagged
  cut-out edges on hair ornaments and parasol ribs (Matte Choker, 2 px), and the landing's roll pivoting on a wrong
  hub guess (now the frame centre, like the orbit's spin).
- [x] Pass 2 render (frames in `F:/claude-render/film8-frames`, 658 s), every frame verified (worst 46.1 dB); full-size
  QC of every transition passed; `bash mix8.sh <video> renders/.../iteration-8/film-v8.mp4`
- [x] Beat check: all 56 hard cuts within 1 frame of the sixteenth grid (at a lower threshold 73 of 76 picture events;
  the other 3 are movement inside the world-swap shots). Loudness -13.9 LUFS, true peak -1.4 dBTP. 1860 frames, 62.0 s.
- [x] ITERATIONS.md v8 row, memory, report

## v9: 60 seconds with an end screen (project `film-v9/effectcraft/film9.jsx`, render `renders/.../iteration-9/film-v9.mp4`)

v8 notes: "world swap on every beat" is "very worse"; all other transitions approved. Keep the source's BM (top-left)
and FiveM (top-right) logos. Add the iteration-1 end screen (logo, @PYRO.V2, Discord, "watch next"), designed better.
1 minute max. The intro bumper (`renders/pyro/bumpers/intro.mp4`) stays out of this iteration.

- Music (`mix9.sh`): Samurai from 10.713 s (2 bars later than v8) and track bar 10 (49.379-52.045 s) cut with a 20 ms
  crossfade on the bar line (bars 9, 10 and 11 correlate at 0.99). Drop 1 = 360, gap 986-999, build = 1000 (bars 8, 9,
  11, 12, 13, 14), pause = 1480 (hit 1540, silence 1543-1555, pickup 1556), drop-2 hit = 1560 (52.0 s); drop 2 plays
  under the end screen and fades out by 60.0 s.
- Logos: lifted from the source with `logo-extract.js` (session scratchpad, `v9plan/`): over 363 frames the logo
  pixels stay put while the scene changes, so colour = per-pixel median and alpha = small spread.
  `film-v9/assets/brand/bm-corner.png` and `fivem-corner.png` (330 x 150, placed at (0, 0) and (1590, 0)).
- End screen (frames 1560-1800, full 16:9, no bars): the glowing car (RIFE 4x) at a quarter speed, blurred and dark;
  the BM logo (`_bumpers/outro/assets/brand/logo.png`) inside a gold ring at (560, 420); @PYRO.V2 (Bebas Neue) and
  the Discord pill below; "WATCH NEXT" and two 640 x 360 frames centred at (1460, 400) and (1460, 800) for YouTube's
  end-screen video elements; petals burst on the hit and fall. A katana streak opens it on the pickup and the hit.

| Frames | Music | Shot | Transition |
| ------ | ----- | ---- | ---------- |
| 0-60 | intro | G night geisha rear, title GEISHA | cut |
| 60-120 | intro | H roof fly-over past the oni mask | 10 dark pass-through on the swell (120) |
| 120-260 | intro | D wet pass out of the dark, RIFE 0.55x ramping to 8x | 1 speed-ramp match cut |
| 260-360 | pre-drop | F wheel; iris opens 324 | 2 wheel portal onto the drop |
| 360-440 | DROP 1 | I glowing livery, drop shake, kick on beat 3 | cut on the bar |
| 440-520 | drop | A day geisha: 13 she and the car's nose break out of the bars on beat 2 (460); kick on beat 4 | cut |
| 520-600 | drop | B overhead orbit, G night geisha (cuts on beats 1/3, kicks on 2/4) | cut |
| 600-680 | drop | E night geisha front, kicks 620/640/660 growing | 3 katana slash (680) |
| 680-760 | drop | H roof under the halves; world swaps 700/720/740; the car drops out at 752 | 9 slide-in |
| 760-840 | drop | D wet pass, 12 speed ramps on the beat; kick 800 | 9 slide-in from the left |
| 840-920 | drop | C doors, 12 speed ramps on the beat; kick 880 | cut on the bar |
| 920-1000 | drop + gap | B orbit, kick 940; spins up 960-999 through the gap | 11 rotation match into the wheel |
| 1000-1160 | build | F wheel landing, then a feature shot every beat | cuts on the beats |
| 1160-1400 | build | feature shots every half beat, slow push and growing shake | cuts on the eighths |
| 1400-1480 | build | every quarter beat, strobing with the glow slow motion | cut into the plate |
| 1480-1560 | pause | 6 plate loop: zoom out of the BM CARS plate, plate clears on 1540 | katana streak on the pickup |
| 1560-1800 | drop 2 | end screen | fade with the music |

Status (update as each step finishes; a new session continues from the first unchecked step):

- [x] Plan approved; logos extracted; fonts checked (Bebas Neue, Inter Bold and Noto Serif render; Oswald does not)
- [x] `film9.jsx`, `mattes9.txt` (4 cut-outs), `plate-track9.jsx`, `mix9.sh`; build + mattes + plate track; spot QC of
  the intro, the drop, the build edit point, the plate and the end screen at full size
- [x] Music edit checked alone: 60.000 s, drop 1 on 360, the bar cut lands on a snare downbeat at 1160, drop 2 on 1560
- [x] Full render (frames in `F:/claude-render/film9-frames`, 700 s), every frame verified (worst 46.2 dB);
  `bash mix9.sh <video> renders/.../iteration-9/film-v9.mp4` (final trim 1.07: drop 2 under the end screen is loud)
- [x] Beat check: all 56 hard cuts on the sixteenth grid. Loudness -13.9 LUFS, true peak -1.8 dBTP. 1800 frames,
  60.000 s. Final QC sheets of the whole film, the end screen and the logos at full size passed.
- [x] Report

## v10: the world swap back (project `film-v10/effectcraft/film10.jsx`, render `renders/.../iteration-10/film-v10.mp4`)

v9 notes: the world swap must stay, done "pixel perfect". v10 put it back on beat 4 of drop bars 1 and 2 (frames 500
and 580): the car and geisha (SAM 2.1 Large + Roto Brush cut-outs) held still while the street behind them became the
next shot's street with its own car removed, so the one car never showed twice. Plate 1 (the G street) was filled by
normalized convolution; plate 2 was E's car-free left half blown up to 183%. Both settled with a zoom blur.

v10 notes (screenshots at 0:17 and 0:19): the world swap "seems to have bugs". At full size: a grey smear column where
plate 1 was filled, the zoom-blur smear, and the 183% plate making the car look small and floating. Also: a generic
end screen any video can use (no theme, no @Pyro.v2), and Apple-style type in every video.

## v11: lighting world swap, generic end screen, Inter (project `film-v11/effectcraft/film11.jsx`, render `renders/.../iteration-11/film-v11.mp4`)

- World swaps (500 and 580) are lighting world swaps: the cut-out car and geisha keep their own light while, on the
  beat, the world around them (their own shot, underneath the cut-out) turns from day to moonlit night (swap 1,
  Lumetri: exposure -1.35, temperature -45, saturation 75) and from night to a deep red (swap 2, Tint to
  black (0.05, 0, 0.01) / white (1, 0.32, 0.22) at 88%). The next shot cuts in on the next beat 1, as before. The user
  chose this over the alternatives after the frame-by-frame check showed why a swap to another street cannot be clean
  with this footage: no frame of the source is without the car, so that plate has to be reconstructed, and every
  reconstruction tried left seams (v10's blur-fill; mirroring the empty side, which left a seam and doubled signs;
  stitching real pixels from other moments of the shot, which left patches and a dark hole where the parasol's glow
  had lit the sky). Placing the next shot so its own car and geisha hide behind the foreground ones was also searched
  numerically (flip, scale, anchor, start time; every frame) and no placement hides the parasol.
- Swap cut-outs use Matte Choker choke 2 (10 elsewhere), so their edges cover their own shot underneath. A changed
  world shows every matte error, so three mattes were redone as Roto Brush with fg/bg strokes on every frame, each
  moved by the subject's measured per-frame shift: the rear wing (dark carbon in shadow, lost between prompts;
  source frames 136-158), and the night car and geisha (Object Matte had taken in a trash bin behind her shoulder and
  street above the car's right rear; source frames 1483-1506). Their propagation made the GPU drop the device in the
  full project, so each was computed in a one-comp project (the G ones on the CPU) and copied in with
  `transplant-matte.js` (alpha identical, checked).
- End screen: the generic card in `videos/pyro/_bumpers/endscreen/endscreen.jsx` (logo, a hairline, "JOIN THE DISCORD",
  the Discord pill, "WATCH NEXT" with two 640 x 360 frames at (1460, 400) and (1460, 800); dark neutral background
  with two slow, soft light pools). Rendered once to `renders/pyro/bumpers/endscreen.mp4` and placed at 1560-1800 with
  the katana streak and hit shake. No handle, no theme. To use it for another channel, change `LOGO`, `LOGO_SCALE` and
  `LINK` at the top of the script and render again.
- Type: Inter everywhere (title GEISHA in Inter Bold, subtitle in Inter). Apple's SF Pro licence only covers mockups of
  Apple-platform software, not published videos, so Inter (open licence, drawn in the same style) stands in.
- Music, cuts and every other transition: unchanged from v9/v10 (`mix11.sh` = `mix10.sh`, zaps on both swaps).

Status (update as each step finishes; a new session continues from the first unchecked step):

- [x] Plan approved; end screen template built, stills checked, rendered (240 frames, worst 48.2 dB)
- [x] Lighting swap prototyped on a copy (grades tuned on stills); `film11.jsx` rewritten; wing prompts tested alone
- [x] Build + mattes + plate track; every frame of both swaps (498-521, 578-601) checked at full size (wing and night
  cut-outs redone, see above)
- [x] Full render (frames in `F:/claude-render/film11-frames`: matte-free ranges rendered while the mattes ran, the
  matte windows after), every frame verified (worst 46.1 dB); `bash mix11.sh <video> renders/.../iteration-11/film-v11.mp4`
- [x] Beat check: all 56 hard cuts on the sixteenth grid. Loudness -13.9 LUFS, true peak -1.8 dBTP. 1800 frames,
  60.000 s. Seam frames between the render passes and the end screen checked in the final file.
- [x] Report

## Not in v2

- The 9:16 Short (soft from 720p): after the 16:9 film is approved.
- A new thumbnail: after the film is approved.
- Slow motion below 0.8x: the source is 30 fps and would stutter.
