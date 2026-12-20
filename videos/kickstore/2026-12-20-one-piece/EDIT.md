# Edit: ONE PIECE, version 1

**User's choices:** Big Mojo; build version 1; transitions and edit unique, trending and advanced, nothing basic. The review page's colour stills, arrows and WANTED poster push drew no objection.

**Build:** `film/` is a WebGL2 renderer (headless Chrome on the GPU). Each transition frame averages 36 moments inside an open shutter in linear light, so the motion blur is real. Nothing comes from a preset pack.
`node film/render.js raw`, then `encode <out>`, then `node film/mix.js <video> <out>`.

**Music grid:** 171 BPM, beat 0.3509 s, film starts at music 28.105 s. Quiet build 0-5.6 s, drop on beat 16 (5.61 s), steady after.

**Ranges:** source frames at 60 fps after smoothing. `freezedetect` and `blackdetect` found nothing on any clip. Every range below was measured frame by frame and the camera moves throughout. The setups clip is a locked camera, so it is used as 11 stills.

| Beats | Time | Shot | Source frames |
| --- | --- | --- | --- |
| 0-8 | 0:00 | banner-day: ONE PIECE windshield | 1-180 |
| 8-16 | 0:02.8 | wanted-poster | 1-172 |
| 16-28 | 0:05.6 | burnout-side-night, fast on the drop then easing | 1-316 |
| 28-36 | 0:09.8 | front-orbit-day | 8-199 |
| 36-44 | 0:12.6 | side-left-day, ONE PIECE standing behind the car | 7-217 |
| 44-52 | 0:15.4 | side-right-day | 10-220 |
| 52-56 | 0:18.2 | engine-bay | 1-110 |
| 56-64 | 0:19.6 | door-open | 12-218 |
| 64-70 | 0:22.5 | interior-swords | 1-169 |
| 70-76 | 0:24.6 | cockpit | 1-136 |
| 76-100 | 0:26.7 | 11 setups with arrows; the first holds 4 beats, the rest 2 each | stills |
| 100-106 | 0:35.1 | 11 slices, one setup each, reshuffled on beat 103; PICK YOUR SETUP | stills |
| 106-112 | 0:37.2 | burnout-orbit-night | 1-154 |
| 112-130 | 0:39.3 | end card: the shot becomes the photo on a WANTED poster; WATCH NEXT | |

## Transitions

| Beat | Transition | Reference |
| --- | --- | --- |
| 8 | Three liquid glass drops grow from the banner, merge and refract the next shot | own idea, after the glass look in current UI design |
| 12.6-16 | **Hero:** through the dark photo of the car's own WANTED poster, tracked on all 176 frames, landing on the drop | Justin Odisho, zoom through an object: youtube.com/watch?v=LCwlJjTRDxk |
| 27-28 | Three sword cuts, then the frame breaks into 3D pieces along them | own idea (three swords) |
| 36 | Fluted glass sweep | own idea |
| 44 | Dial: rings turn around the rear wheel, which stays matched between shots | own idea |
| 52 | Slit-scan roll, every column on its own clock | slit-scan photography |
| 56 | The frame swings open like a car door, away from the camera, so the next shot is never hidden | own idea |
| 64 | Match move on the katana gear lever, the same part in both shots, through an ink bleed | own idea |
| 70 | Light runs along the real sword, then the picture slides open on that line | own idea |
| 76 | Pixel sort, computed column by column | pixel sorting |
| 80-98 | Each setup spreads as a ripple from the two arrow tips | own idea |
| 100-106 | Slices flip, reshuffle, then fall away in 3D | own idea |
| 112 | Pull back out of the photo to a wall of posters | mirrors the hero move |
