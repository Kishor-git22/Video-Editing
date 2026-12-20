# Edit: ONE PIECE, version 3

**User's choices:** Big Mojo; build version 1; transitions and edit unique, trending and advanced, nothing basic. The review page's colour stills, arrows and WANTED poster push drew no objection.

**Version 3 notes:** bring back the version 1 title (ONE PIECE at the top, behind the car) deliver in 4K, and add the hardcoded KICK STORE text the earlier films have. Also a thumbnail and four image cards. Everything else as version 2.

**Version 2 notes:** replace the 1st transition and those at 0:12, 0:15, 0:17, 0:19 and 0:35 ("basic"); 0:35-0:37 looked like a bug; ONE PIECE was half in front of the car and half behind it. The kept transitions drew no comment.

**Build:** `film/` is a WebGL2 renderer (headless Chrome on the GPU). Each transition frame averages 36 moments inside an open shutter in linear light, so the motion blur is real. Nothing comes from a preset pack. `scenes.js` holds the six 3D scenes new in version 2 (own matrices, bending meshes, 230,000 particles). The car cut-out on the card was made in EffectCraft with SAM 2.
`node film/render.js raw`, then `encode <out>`, then `node film/mix.js <video> <out>`.
**4K master:** with `SCALE=2`: `node film/render.js upscale`, then `film <out>`, then the same mix. The captures are 1080p, so the footage is upscaled (libplacebo, ewa_lanczossharp); text, posters, card, turntable and particles are drawn at 3840 x 2160.

**Music grid:** 171 BPM, beat 0.3509 s, film starts at music 28.105 s. Quiet build 0-5.6 s, drop on beat 16 (5.61 s), steady after.

**Ranges:** source frames at 60 fps after smoothing. `freezedetect` and `blackdetect` found nothing on any clip. Every range below was measured frame by frame and the camera moves throughout. The setups clip is a locked camera, so it is used as 11 stills.

| Beats | Time | Shot | Source frames |
| --- | --- | --- | --- |
| 0-8 | 0:00 | banner-day: ONE PIECE windshield | 1-180 |
| 8-16 | 0:02.8 | wanted-poster | 1-172 |
| 16-28 | 0:05.6 | burnout-side-night, fast on the drop then easing | 1-316 |
| 28-36 | 0:09.8 | front-orbit-day | 8-199 |
| 36-44 | 0:12.6 | side-left-day, ONE PIECE at the top, standing behind the car; the sun strip and rear glass are traced by hand because the automatic cut-out missed them | 7-217 |
| 44-52 | 0:15.4 | side-right-day | 10-220 |
| 52-56 | 0:18.2 | engine-bay | 1-110 |
| 56-64 | 0:19.6 | door-open | 12-218 |
| 64-70 | 0:22.5 | interior-swords | 1-169 |
| 70-76 | 0:24.6 | cockpit | 1-136 |
| 76-100 | 0:26.7 | 11 setups with arrows; the first holds 4 beats, the rest 2 each | stills |
| 100-106 | 0:35.1 | all 11 setups as whole pictures on a 3D turntable; PICK YOUR SETUP | stills |
| 106-112 | 0:37.2 | burnout-orbit-night | 1-154 |
| 112-130 | 0:39.3 | end card: the shot becomes the photo on a WANTED poster; WATCH NEXT | |

**KICK STORE text:** white Inter Bold, 30 px at 1080p, top left from the first frame to the end card, as on THRØNE and AMG One. It moves to the bottom left while ONE PIECE fills the top (0:13 to 0:15).

## Stills

`stills/cards.js` builds them from the film's own graded frames; the car is only cropped.

- **Thumbnail:** WANTED / ONE PIECE. The car drives out of a burnt WANTED poster, with a red ray panel, tyre smoke from the burnout clip and the night city behind. Chosen by the user from three options, then rebuilt after "I need something more". The car is the film's frame 65, cut out; the tyres, lip, diffuser and far mirror are traced by hand because the automatic cut-out missed them.
- **Cards**, in the thumbnail's look (burnt poster paper, worn ink, night city, smoke, embers), without the store name or a title: (1) the night burnout, (2) the car's other side driving out of a poster on gold rays, (3) the interior through the open door, (4) four small posters: WANTED poster, katana gear lever, swords, windshield banner.
- First versions had 11 SPOILERS on the thumbnail and small grids of every spoiler and interior; the user did not like them. The next cards carried KICK STORE; the user asked for it to be removed.

## Transitions

| Beat | Transition | Reference |
| --- | --- | --- |
| 6.5-9.95 | WANTED posters burst out of the windshield banner; one fills the screen, then lands exactly on the car's real poster | own idea, from the car's poster |
| 12.6-16 | **Hero:** through the dark photo of the car's own WANTED poster, tracked on all 176 frames, landing on the drop | Justin Odisho, zoom through an object: youtube.com/watch?v=LCwlJjTRDxk |
| 27-28 | Three sword cuts, then the frame breaks into 3D pieces along them | own idea (three swords) |
| 34.2-37.6 | The shot becomes a panel on a manga page, the page turns, and the camera dives into the next panel as colour returns | own idea, from the manga |
| 42.95-46.05 | The car breaks into particles, spins as a tornado and rebuilds as its other side | own idea, after Zoro's tornado attack |
| 50.7-54 | Holographic trading card: the car stands out of it, it spins, the engine is on the back | own idea, trading cards |
| 54.9-58 | ゾロ (Zoro, as written on the car) painted in brush strokes with the next shot inside, then the paint floods the frame | own idea, from the car's lettering |
| 64 | Match move on the katana gear lever, the same part in both shots, through an ink bleed | own idea |
| 70 | Light runs along the real sword, then the picture slides open on that line | own idea |
| 76 | Pixel sort, computed column by column | pixel sorting |
| 80-98 | Each setup spreads as a ripple from the two arrow tips | own idea |
| 100-106.85 | Pull back to the turntable, five steps on the beat, dive into the night burnout | own idea |
| 112 | Pull back out of the photo to a wall of posters | mirrors the hero move |
