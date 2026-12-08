# Edit: KICK STORE, Mercedes-AMG One Superman edition

60 s, full width, 30 fps, 4K for YouTube + 1080p copy. Built in EffectCraft like THRØNE (`film/`). Brief: `brief.md`.

## Footage

Nine NVIDIA captures (1080p, 60 fps files, game at 6-18 real fps). Every clip is smoothed before the edit by `film/smooth.js`: repeated frames dropped, the real frames kept at their true times, RIFE v4.6 (GPU) fills an even 60 fps. Output `media/smooth/<clip>.mp4`; its time matches the raw clip's.

Crop on every clip (as THRØNE): x 62-1858, y 38-1048 removes the stats line and "29 mod packs loaded". Shot 03 also needs y up to 990 (the editor's control hints run along its bottom): a 109 % punch-in, under the 115 % limit.

## Clean ranges (G4)

Found by `film/junk.js` (dark-box detection, 10 checks a second) and checked by eye; the detector's false alarms on dark frames and scene changes are noted. No shot is cut outside these.

| Clip | Real fps | Clean (s) | What is outside it |
| --- | --- | --- | --- |
| shot-01 | 11.5 | 6.75-17.6 | toast and panel to 6.6; panel from 17.8 (13.6-15.7 flagged by the detector, checked clean) |
| shot-02 | 10.2 | 0.35-15.9 | panel from 16.0 (10.9-11.3 and 13.8-14.1 flagged, checked clean) |
| shot-03 | 12.7 | 0.25-9.0, cropped | editor menu from 9.2; control hints along the bottom all through |
| shot-04 | 13.5 | 0.85-13.65 | toast to 0.7; panel from 13.8 |
| shot-05 | 7.2 | 6.75-17.8 | timeline bar at 0, toast to 6.6; orbit 13-18 to be checked frame by frame |
| shot-06 | 14.4 | 1.0-18.3 | toast 0.4-1.0 (0.5-8.0 and 10-13 flagged, checked clean) |
| livery-1 | static | 2.15-9.55 | panel, toast, editor menu |
| livery-2 | static | 6.65-14.45 | editor menu and timeline to 6.5 |
| livery-3 | static | 6.65-14.25 | editor menu and timeline to 6.5 |

The three livery clips come from one locked camera with the car in the same spot (measured): they line up, so they compare without cut-outs.

## Music (picked: 1)

Unknown Brain - Superhero (feat. Chris Linton) [NCS Release], `raw/music/1-superhero.wav`, credit in `renders/.../choices/music/CREDITS.txt`. 150 BPM: a beat is 0.39985 s = 12 frames at 30 fps; music beat k is at 0.147 + k x 0.39985 s.

The film starts at music 64.123 s (beat 160), so film beat b = music beat b + 160, at frame 12 x b.

| Film beats | Film time | Music | Section |
| --- | --- | --- | --- |
| 0-36 | 0:00-0:14.4 | 64.1-78.5 | build |
| 36-40 | 0:14.4-0:16.0 | 78.5-80.1 | pre-drop hit |
| 40-100 | 0:16.0-0:40.0 | 80.1-104.1 | drop |
| 100-116 | 0:40.0-0:46.4 | 104.1-110.5 | break (quiet from 106) |
| 116-131 | 0:46.4-0:52.4 | 110.5-116.5 | back in |
| 131-150 | 0:52.4-1:00 | 116.5-124.1 | end card, music fades over the last 4 s |

## Transitions (picked: 1, 5, 8, 10, 24, 28)

Recipes from `library/transitions/custom` (all "approved"); 24 is the rim reveal built from the user's tutorial (Ramocrafts, youtube.com/watch?v=raH_d5OBTc8), as THRØNE v5; 28 is new for this film.

## Shot list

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

`prep.js` crops and upscales each smoothed clip once to 3840 x 2160 (libplacebo, GPU), all-intra h264_vulkan. The film is built and rendered at 4K in 240-frame chunks, one worker (the card has 4 GB), every frame checked, then the mix and a 1080p copy on the GPU. A first chunk is timed before the full render and the finish time reported.
