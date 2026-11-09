# Edit: Whey Doctor "no regrets" reel

Iterations 2 and 3 are at the end of this file. The first sections describe iteration 1: a shot-for-shot match of `refs/ref.mp4` (FUEL XPRO NUTRITION) with our own footage. 1080 x 1920, 60 fps, 14.167 s (850 frames). No logo and no brand details on screen, as briefed.

## Beat table (reel frames at 60 fps; cuts measured on the reference with scdet)

| Frames | Time | Reference | Our clip (source seconds) | Speed |
| ------ | ---- | --------- | ------------------------- | ----- |
| 0-164 | 0:00-2:75 | Close behind the head, at the glass door | `IMG_0731` 1.75-2.75 | 0.36x |
| 165-302 | 2:75-5:05 | Walks in, background slides past, head leaves top-right | `IMG_0731` 2.75-5.5 | 1.2x |
| 303-329 | 5:05-5:50 | Black, text only | none | |
| 330-389 | 5:50-6:50 | Wide behind the man at the shelves, bright | `IMG_0708` 1.4-2.0 | 0.6x |
| 390-617 | 6:50-10:30 | Hard one-frame drop to dark, pulls back to full body | `IMG_0708` 2.05-8.4 | 1.67x |
| 618-733 | 10:30-12:23 | Angled shelves, glass | `IMG_0713` 0-1.23, tilted -9 degrees | 0.64x |
| 734-849 | 12:23-14:17 | Angled shelves, dark rows | `IMG_0719` 0.6-2.52, tilted +9 degrees | 1x |

## Text

"the only place that men dont regret on spending money", the reference's words, white, on every frame. Montserrat SemiBold 34 at 89% width stands in for the reference's Proxima-style font (paid). Each line is its own layer, placed on the reference's measured pixels:

| Line | Reference | Ours |
| ---- | --------- | ---- |
| 1 | rows 928-959, x 303-768 | rows 928-959, x 303-768 |
| 2 | rows 964-994, x 326-754 | rows 963-995, x 326-754 |

## Colour

The footage is iPhone 15 Pro HLG, tone-mapped to SDR on the GPU (libplacebo, BT.2390). `reel/effectcraft/grade.js` then builds one 3D LUT per shot from `shots.json`, measured against that reference shot: a slope-limited luma match to the same average, a mute of the yellow/orange band (our store's walls), a saturation scale and a small colour offset.

| Shot | Reference: Y avg, sat, U, V | Ours after the grade | Note |
| ---- | --------------------------- | -------------------- | ---- |
| Door and walk-in | 78, 8.1, 127, 125 | 78, 8.2, 127, 125 | |
| Wide, bright | 101, 9.1, 121, 129 | 101, 10.3, 121, 129 | saturation floor, keeps the shirt and labels in colour |
| Wide, dark | 76, 6.2, 125, 131 | 76, 10.8, 125, 131 | a full match to 6.2 read as black and white |
| Shelf 1 | 101, 13.7, 122, 131 | 101, 13.7, 122, 131 | |
| Shelf 2 | 87, 12.6, 126, 129 | 87, 12.6, 126, 129 | |

## Build

1. HLG sections to SDR, RIFE to real 60 fps or better (the reference has no doubled frames), all-intra H.264 with every frame verified: `media/clips/` (a0731 4x, a0731s 8x for the slow door section, b0708 2x, b0708s 4x for the slowed bright section, c0713 4x, d0719 2x).
2. `node grade.js shots.json ../../media/lut`, then `lut3d` into `media/graded/`.
3. `effectcraft-cli --gpu --empty script reel.jsx --save-as reel.ecproj`
4. `bash render-gpu.sh reel.ecproj Reel <frames dir> <video.mp4> 60`, then `bash mix.sh <video.mp4> <output folder>`.

`media/`, `raw/` and `refs/` are git-ignored.

## Audio

`whey-doctor-reel.mp4` carries the reference reel's own audio, copied untouched. `whey-doctor-reel-no-audio.mp4` is silent, for adding the sound with Instagram's "Use audio" on the reference reel: re-uploaded audio can get a reel muted or flagged, and business accounts have limited music access.

## Iterations 2 and 3: 2K, our own colour, beat-locked

Built by `reel/effectcraft/versions.js` (timeline, clips, project, render) and `looks.js` (grades). 1440 x 2560, 30 fps, 425 frames (14.167 s), the reference's audio copied untouched. Iteration 2 holds only the first V1; iteration 3 holds everything current.

### Why iteration 1 looked soft

Sharpness (Laplacian variance) along the chain on `IMG_0719`: raw 1334, RIFE real frame 1291, RIFE in-between 1108, after the grade 1576, after my 132% zoom and tilt 577. The same shot at 2K: old chain 211, no zoom 637, with `cas=0.5` 816 (about 3.9x).

The clips are 1080 x 1920, 30 fps, about 9 Mbps, so 2K is an upscale: cleaner, with no new detail. AI upscalers are out because they can invent label text. Shoot 4K next time.

### Chain

1. Real frames at 1x or faster; RIFE only where a shot is slowed (8-bit PNG path).
2. HLG to SDR on the GPU (libplacebo, BT.2390), 10-bit.
3. Optional white-balance trim per take, 3D LUT in 16-bit RGB.
4. One upscale (`ewa_lanczossharp`, deband), then `cas=0.5`.
5. All-intra H.264 at QP 14, every frame checked against a second run of the chain (worst about 49 dB).
6. EffectCraft adds the text at 100% scale; `render-gpu.sh` encodes at QP 17 and checks every frame again.

### The beat

Kicks every 0.703 s from 0.88 s: frames 26, 47, 69, 90, 111, 132, 153, 174, 195, 216, 237, 259, 280, 301, 322, 343, 364, 385, 406. The biggest hits are near 6.57, 9.40, 11.46 and 12.18 s.

Inside each beat the `beats` move covers its distance with `0.6 * (1 - (1 - u)^3) + 0.4 * u`, so the camera surges on the kick and eases off.

### Timeline of V1-V4

| Frames | Time | What | Note |
| ------ | ---- | ---- | ---- |
| 0-82 | 0:00-2:77 | Opening, slowed | RIFE |
| 83-151 | 2:77-5:07 | Walk-in | real frames |
| 152-164 | 5:07-5:50 | Black, text only | as the reference |
| 165-194 | 5:50-6:50 | Wide, bright, small move on the kick at 174 | |
| 195-258 | 6:50-8:63 | Hard drop to the darker cube on the kick, pull-back surging on 195, 216, 237 | ends on a kick, 1.7 s shorter than iteration 1 |
| 259-384 | 8:63-12:83 | Six in-store shots, one per beat | real frames, 1x |
| 385-424 | 12:83-14:17 | Hero shelf, on a kick | |

### Versions

| File | Grade | Opening | Pull-back | In-store shots in order |
| ---- | ----- | ------- | --------- | ----------------------- |
| V1-true-store | True Store | `0731` 1.75-5.5 | `0708` | `0711` `0714` `0722` `0712` `0724` `0713` `0719` |
| V2-amber-blue | Amber and Blue | `0732` 8.6-12.2 | `9590` | `0726` `0715` `0713` `0717` `0723` `0711` `0712` |
| V3-moody | Moody Low-Key | `0731` 7.2-10.7 | `0731` (same take) | `0723` `0719` `0711` `0714` `0726` `0717` `0722` |
| V4-clean-bright | Clean Bright | `9590` 0.4-3.7 | `0732` | `0713` `0712` `0714` `0715` `0726` `0719` `0724` |
| X1-beat-montage | Clean Bright | Door, real whip `0725` (3.4x, 3 frames blended), ten shelf shots one per beat | `9590`, beat-locked | |
| X2-one-take-ramp | Amber and Blue | `0731` as one take: slow door, fast walk, slow on him | same take, beat-locked | `0712` |
| grades/G1-G8 | Warm Film, Teal and Orange, Punch, Soft Matte, Cool Steel, Rich Gold, Dark Luxe, Monochrome | as V1 | as V1 | as V1 |

Not used, too soft: `0716`, `0718`, `0720`.

### Delivery

Caption: white with a soft black shadow (opacity 90, softness 10), so it reads over white tubs. In `iteration-3/`: masters at 2K with the reference audio (about 65 Mbps), `covers/` (real frames), `no-audio/`, and `share/` at 1080 x 1920, Level 4.0, AAC-LC, about 23 MB. Share copies use x264 on the CPU: on V1 it made 21 MB at 43.4 dB against the master, while h264_vulkan needed 30 MB for 35.7 dB. Parallel runs corrupted some GPU encodes (about 7 dB); the frame check caught them and the retries came out clean.

### Build

`node looks.js ../../media/lut`, then `node versions.js batch` (4 clip workers, 3 render workers), then `node versions.js extras`: skips finished files, retries once, writes `iteration-3/batch-report.txt` and `compare-all-grades.png`. `F:/claude-render/wd2/run-batch.ps1` runs it detached and keeps Windows awake only while it runs.
