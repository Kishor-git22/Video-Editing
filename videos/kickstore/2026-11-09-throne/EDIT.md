# Edit: KICK STORE, THRØNE film

60 s, 1920 x 1080, 30 fps, 2.39 bars. Built in EffectCraft: `film/effectcraft/film.jsx`.

## Cleaning the captures

| Problem | Where | Fix |
|---|---|---|
| fps counter, FiveM tag | top, down to y 36 | behind the 138 px bars |
| "29 mod packs loaded" | bottom left, from y 1050 | behind the bars |
| Mic icons | bottom right, from y 1020 | behind the bars |
| NVIDIA "recording has started" and its green bar | top right, gone by 6.97 s at the latest | every clip starts at 7.15 s |
| NVIDIA panel | left, first frame measured per clip | every clip ends 0.1 s before it (`prep.js`) |
| Game sound | | dropped |

The bars mean footage stays at 100% with no zoom, except where noted below. Clips: `prep.js` writes all-intra copies to `media/clips/`, each frame checked (worst 47.4 dB). Clip time 0 is source 7.15 s.

## Music map

Max Brhon - Cyberpunk [NCS Release], 110 BPM, from track 39.313 s. A beat is 16.3636 frames; beat n is frame `n * 16.3636`. Build beats 0-24, drop on beat 24 (13.09 s), break from beat 92, end screen on beat 96 (52.36 s), fade from 56 s.

## Timeline

| Beats | What | Clips | Transition |
|---|---|---|---|
| 0-6 | Empty street, the car tears through on beat 4 | 08 | |
| 6-12 | Drives away, title | 07 | cut |
| 12-20 | Liveries, one every 2 beats | 05, 02, 03, 09 | speed surge and whips, zoom through |
| 20-24 | Front view, then a dive through the THRØNE plate | 10 | plate zoom onto the drop |
| 24-48 | Night, smoke, doors, quick cuts | 20, 18, 19, 03, 11, 06, 05, 09 | zoom hit, whips, beat punches |
| 48-52 | ANIMATION OFF | 13 | |
| 52-58 | DYNAMIC ANIMATION | 14 | light scan across the car |
| 58-64 | GLOW LIGHTS | 15 | light scan across the car |
| 64-72 | The three modes in turn, one per beat | 13, 14, 15 | hard cuts on the same picture |
| 72-76 | RED LINE OFF | 17 | |
| 76-80 | RED LINE ON | 16 | red scan down the car |
| 80-84 | Close on the rear, off and on per beat | 17, 16 | hard cuts |
| 84-88 | Side by side, a divider gliding across the car | 16, 17 | |
| 88-96 | The break | 11, 04 | |
| 96-110 | End screen | `renders/kickstore/bumpers/endscreen.mp4` | |

## Decisions

- **No cut-outs.** Clips 13-15 and 16-17 come from a camera that never moves and line up to within 8 px (measured). Offsets: 14 (+2, -2), 15 (+8, -2), 17 (0, +4). The scans and the divider reveal one real clip over another, so nothing can fringe the way the Geisha swap did.
- **Zoom on the comparison shots only.** The car is small in clips 13-15, so they run at 150-159%, the red line shots at 120%, and the rear close-up at 175-187%. These are the softest shots in the film, accepted so the difference can be seen.
- **Type:** Inter. Labels sit in the bars, off the car.
- **End screen:** the generic design. KICK STORE as text, no link, until a logo and link are supplied.

## Audio

`mix.js` measures each effect's peak and lands it on its beat, then sets the mix to -14 LUFS. Music from NCS (`raw/music/credit.txt`), effects CC0 (`media/sfx/sfx-credits.txt`).

## Build

1. `node prep.js`
2. `effectcraft-cli --gpu --empty script film.jsx --save-as film.ecproj`
3. `bash render-gpu.sh film.ecproj Film <frames dir> <video.mp4> 30`
4. `node mix.js <video.mp4> <out.mp4>`

## Iteration 2: full width, 4K

User notes on v1: full width, stuck frames at 0:05-0:06 and 0:22-0:24, softness at 0:13-0:16, enough comparison at 0:26-0:34, light and red-line shots soft, new music, BM transitions, sharper end screen, everything 4K, GPU only.

- **Clips:** `prep4k.js` crops the overlays (x 62, y 38, 1796 x 1010; the light and red-line clips a little closer, with their offsets baked into the crop), upscales once to 3840 x 2160 with libplacebo ewa_lanczossharp, deband and `sharpen.hook` (contrast-adaptive, on the GPU), encodes all-intra with h264_vulkan. Only freeze-free ranges are used (scan on every clip).
- **Music:** ANGELPLAYA - PSYCHOPATHIC [NCS], 145 BPM, from 6.931 s; beat n = frame n x 12.4138; drop on beat 32.
- **Transitions (the user's picks):** 1 speed-ramp match cut (beat 16), 21 whip (20, 60), 5 slide-in (24, 84), 7 rotation match (28), 12 cut to black (31, 124), 8 speed ramps and 10 beat kicks (32-40, 113-124), 11 accelerating cuts (41-49), 3 katana (49), 9 3D pop-out with a SAM car cut-out (56-60), 2 wheel portal into the night shot (62-64), 4 plate loop in the rear THRØNE plate (108-114).
- **Sections:** light modes 64-84 (off, scan to dynamic, scan to glow), red line 84-100 (off, scan to on, divider). End screen drawn in the film at 4K from beat 126.
- **Render:** `render4k.js` in 240-frame chunks (TGA, h264_vulkan QP 19, every frame checked; three chunks needed a second encode), `mix.js` to -14 LUFS, a 1080p share copy on the GPU.

## Iteration 3: the Geisha v11 world swap, 1080p

User request: the transition from Geisha v11 at 0:23-0:25 (the car holds as a cut-out while the world behind it changes on the beat, then it leaves), output in 1080p.

- **Where:** after the katana. The katana now reveals clip 11 (blue car from above and behind, wet lot) instead of clip 19: clip 19's smoke cut the bottom off its SAM matte (ragged edge, no wheels). Clip 11 plays beats 49-52 with kicks on 50 and 51, then its car is the cut-out (SAM 2 box matte, Matte Choker as Geisha) over three worlds, each with a 30 % white flash: beat 52 clip 08 (empty street), 53 clip 02 (wet city street), 54 clip 09 (wet lot). The cars in 02 and 09 sit fully behind the cut-out (checked by overlay at the exact frames), so the car never shows twice. Clips 18 and 11 as worlds were rejected for that reason.
- **Exit:** on beat 54.6 the car drives off upward over 10 frames with a vertical Directional Blur, revealing clip 09's own car facing the camera; the pop-out lands on beat 56 as before. Not a drop as in Geisha: the car runs past the top of the frame, so dropping it showed that straight frame edge. Echo gave no visible trail.
- **Sound:** `mix-v3.js` adds zap + sub hit on beats 52, 53 and 54 and a deep whoosh on 54.6.
- **Build:** `effectcraft-cli --gpu --empty script film-v3.jsx --save-as film-v3.ecproj`, then `mattes-v3.txt` (pop car + swap car), then `node render-v3.js <ecproj> iteration-2/throne-film-4k.mp4 <silent 1080p>` (renders only frames 600-699 at 4K, checks the seams against v2, splices, downscales with libplacebo, h264_vulkan QP 18, every frame checked), then `node mix-v3.js <silent> <out>`.

## Iteration 4: the user's four fixes, 1080p

User notes on v3: a loading icon at 0:04, the spoiler at 0:23, the wheel animation at 0:26 "like a bug", the logo animation at 0:45; fix them against the references and the earlier films (Geisha v11).

- **0:04 loading spinner:** the game's spinner appears in clip 07 from 1.90 s (also near the ends of 08, from about 4.28 s, and 17, from about 4.8 s; checked on every clip's end). The title shot starts at 0.2 s instead of 0.3 s and ends at 1.87 s; the clean ranges of 07, 08 and 17 now stop before it, so the build refuses any shot that reaches it.
- **0:23 spoiler:** the pop-out's SAM matte caught only bits of the thin rear wing, which floated on the top bar. The car now breaks out of the bottom bar only (an alpha matte from the top bar's edge down), so the top bar hides the roof and wing cleanly.
- **0:26 wheel portal, rebuilt like Geisha:** the whip lands on clip 03 (side-on, round front wheel) pushed in to 130 %, instead of clip 10's small oval wheel. The hub is tracked per frame (template match, `HUB`), the iris opens to the rim on beat 61.5 with the whole night car inside it at 26 %, holds until beat 63, then the camera dives through to it full-screen.
- **0:45 logo, rebuilt like Geisha's plate loop:** the Glow Lights shot (clip 15) starts full-screen and sharp, then pulls back over 24 frames (even, exponential zoom, light blur only mid-pull) into the badge's THRØNE plaque: a pill matching it (247 x 73 px, on `PLATE_TRACK` plus its offset), where it plays until it clears on beat 112. Built flat in the film comp: EffectCraft draws a nested comp at its own size, so the shot was a 285 px copy blown up 31x (blocky), and collapse transformations did not help.
- **Build:** `film-v4.jsx`, `mattes-v4.txt`, then `node render-v4.js <ecproj> iteration-2/throne-film-4k.mp4 <silent 1080p>` (re-renders frames 96-149, 600-799 and 1330-1419 at 4K, checks their unchanged ends against v2, splices, 1080p on the GPU, every frame checked), then `node mix-v3.js <silent> <out>` (the beats did not move).

## Iteration 5: the wheel and the logo after the user's tutorials

User notes on v4: the wheel at 0:25 and the logo at 0:45 were still not right. The user picked the two transition tutorials from their reference list over the Geisha versions: the rim-reveal (Ramocrafts, youtube.com/watch?v=raH_d5OBTc8) and the zoom through an object (Justin Odisho, youtube.com/watch?v=LCwlJjTRDxk).

- **Wheel, beats 60-64 (rim-reveal):** clip 03's front wheel (side-on), split by a tracked circle on the rim into the car with a hole and the rim alone. On beat 60 the shot opens 15x deep in the hole, which shows the pop-out shot (clip 10) carrying on, and eases back out to 130 % by beat 61.5 (exponential scale). The rim, hidden until then, rolls in from off-frame right on beat 61, turning as it rolls (angle = distance / radius), with layer motion blur and a rotation blur, and seats on beat 62. Hold, then a hard cut on beat 64 to Animation Off (clip 13 at 0.8 s, the same clip time as v2, so every later frame matches it). Built flat; the v4 iris and dive are gone.
- **Logo, beats 108-113.6 (zoom through the badge):** on the rear shot (clip 11) the badge is cut out along its real outline (lower plaque, a body, four bumps; tracked with `PLATE_TRACK` and scaled with it), and the next shot (clip 04 from 0.7 s, which ends at 3.0 s where o1 continues) shows through it at 20 %, its car in the window. From beat 111 the camera pushes into the badge (exponential to 30x, easeIn, radial blur) while the next shot grows to full frame, and it cuts on beat 113.6 into the same shot. The v4 pull-back is gone.
- **Sound (`mix-v5.js`):** whoosh on the pull-back (60), rolling whoosh (61.5), a hit when the rim seats (62), the dive whoosh on 64 removed; whoosh into the badge push (113) and a hit on the cut (113.6) instead of the old clear on 112.
- **Build:** `film-v5.jsx`, `mattes-v5.txt`, `node render-v5.js <ecproj> iteration-2/throne-film-4k.mp4 <silent 1080p>` (same ranges as v4), `node mix-v5.js <silent> <out>`.

## Iteration 6: the logo push and a new end card

User notes on v5: the logo zoom-through "not perfect"; the end card should be the best design at high quality; everything in 1 minute (the film stays 60.0 s).

- **Logo (beats 108-113.6):** one continuous push from the cut, as in the tutorial (v5 held a tiny badge for 1.2 s, then rushed through): exponential zoom with easeIn 1.8 over the whole shot, the window feathered more as the camera closes in (3 + 1.2 x zoom px, the tutorial feathers its mask), the next shot at 15 % x zoom so its car is whole inside the window mid-push, and the radial blur ramped with the speed (to 30).
- **End card (beat 126 to the end):** a split layout in the brand tokens (yellow #f5c518, red #d0102a, near-black): the THRØNE car at night (Glow Lights, softened, darkened, slow push) behind; on the left "THRØNE" in yellow, the KICK STORE wordmark (Inter Bold, light sweep twice), a yellow rule, a round subscribe placeholder (scales in: a ring drawn on with a trim path read as a loading spinner) and SUBSCRIBE; on the right WATCH NEXT with a red dot and two 1280 x 720 (4K) slots with yellow corner brackets for YouTube's end-screen elements; staggered eased arrivals; fade to black over the last half second. Drawn natively at 4K. Name as text: the real logo has not been supplied.
- **Build:** `film-v6.jsx`, `mattes-v6.txt`, `node render-v6.js` (v5's ranges plus 1560-1799), `node mix-v5.js` (sound unchanged).

## Iteration 7: no subscribe on the end card, 4K for YouTube

User notes on v6: remove the subscribe placeholder from the end card; deliver the film in 4K, fit for YouTube.

- **End card:** the subscribe ring and its label are gone; THRØNE, the KICK STORE wordmark (with its light sweep) and the yellow rule move down 150 px, centred on the two video slots.
- **4K delivery (`render-v7.js`, `mix-v7.js`):** 3840 x 2160, 30 fps, H.264 High on the GPU (h264_vulkan) at QP 16, a closed 15-frame GOP (half the frame rate, YouTube's recommendation), BT.709 tags, faststart; AAC-LC 48 kHz stereo at 384 kbps, -14 LUFS. The changed ranges are rendered at 4K and spliced into the v2 4K master; every encoded frame is checked against its source.
- **Output:** `renders/kickstore/2026-11-09-throne/iteration-7/throne-film-4k-youtube.mp4`.

## Stills: showcase images, thumbnails, showcase reel

The user's 5 in-game screenshots (1920 x 1080, `stills/raw/`, not in git), made with the three tools they asked for. Portable builds from the official GitHub releases, SHA-256 checked against each release's SHA256SUMS.txt and GitHub's digest, unpacked to `C:\Users\kisho\Tools\` (no installer, no MCP registration): LightCraft 0.21.1, PhotoCraft 0.23.1, FilmCraft 0.20.1.

- **Showcase images (`stills/develop.js`, LightCraft):** the film's crop (x 62-1858, y 38-1048) removes the fps counter and "FiveM (Beta)" at the top and "29 mod packs loaded" at the bottom; the THRØNE grade (contrast, blacks, highlights, clarity/dehaze/texture, vibrance, yellow and red lifted in the mixer, cool shadows / warm highlights, vignette, light grain, classic luminance NR for the dithered reflections, sharpening) with a few per-shot tweaks; LightCraft's AI Denoise and AI lens blur are not used. One GPU upscale to 3840 x 2160 (libplacebo ewa_lanczossharp + sharpen.hook). Out: `showcase-0N-4k.png`, `showcase-0N-1080p.jpg`.
- **Thumbnails (`stills/thumbnail.js`, PhotoCraft):** two variants built at 4K on the GPU: A, the red car at night (shot 05); B, the blue car from above (shot 04). The photo is pushed in and moved right (never past what the zoom covers), with dark gradients for the type, KICK STORE (Inter SemiBold, brand font; PhotoCraft has Inter only up to SemiBold) over a red bar, and THRØNE in brand yellow (Montserrat Black, OFL) with a shadow and a soft glow. Out: `thumbnail-a|b-1280x720.jpg` (YouTube's size, about 0.2-0.3 MB, limit 2 MB), `-1920x1080.jpg`, `-4k.png`.
- **Showcase reel (`stills/reel.js`, FilmCraft + ffmpeg):** FilmCraft makes a 4K 30 fps sequence of the five stills, 62 frames (5 beats at 145 BPM) each, cross dissolves of 12 frames, a 100-107 % push per still (motion keyframes), and exports ProRes HQ; ffmpeg encodes it on the GPU (h264_vulkan QP 18, 15-frame GOP, BT.709, faststart) with the film's music, started so the drop lands on the first cut, -14 LUFS, AAC 384 kbps. FilmCraft is fed 8-bit copies: from the 16-bit PNGs it decoded some frames washed out. Out: `throne-showcase-reel-4k.mp4` (10.7 s).
- All outputs in `renders/kickstore/2026-11-09-throne/stills/`.
- **Final set (user's pick, `stills/cards.js`):** one thumbnail, variant A (red at night), and the other four stills as branded showcase cards in PhotoCraft (KICK STORE over a red bar, a yellow view label `01 — FRONT ¾`, `02 — REAR ¾`, `03 — PROFILE`, `04 — TOP VIEW`, a large THRØNE; each block in the photo's open corner, smaller on the close-up so it stays off the car). Out: `renders/kickstore/2026-11-09-throne/stills/final/` (`throne-thumbnail-1280x720.jpg` / `-1920x1080.jpg` / `-4k.png`, `throne-showcase-0N-4k.png` / `-1080p.jpg`).

## Result

Final film (v7), released as `kickstore/throne/v7`. Watch it on YouTube:

![THRØNE preview](previews/throne-preview.gif)

[![THRØNE on YouTube](previews/throne-thumbnail-1280x720.jpg)](https://youtu.be/mwnskTW27Ps)

| | |
| --- | --- |
| ![01 Front 3/4](previews/throne-showcase-01-1080p.jpg) | ![02 Rear 3/4](previews/throne-showcase-02-1080p.jpg) |
| ![03 Profile](previews/throne-showcase-03-1080p.jpg) | ![04 Top view](previews/throne-showcase-04-1080p.jpg) |
