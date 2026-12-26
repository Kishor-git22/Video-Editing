# Transitions: custom

Transitions we built: HTML/GSAP snippets and EffectCraft scripts. Keep each one in its own folder with its files.

## EffectCraft: the user's 12 picks

Code: [`effectcraft/transitions.jsx`](effectcraft/transitions.jsx) (`lib.*` below). The numbers are the ones on the transitions menu (`renders/kickstore/2026-11-09-throne/choices/transitions/`, not in git). Each preview strip shows the menu clip at 25, 50 and 75 % (`previews/<number>-<name>.jpg`). All 12 were picked by the user, called "very good" in Geisha v8, and used in THRØNE v2 (`videos/kickstore/2026-11-09-throne/film/effectcraft/film4k.jsx`, marked T1, T2...). Source: our own work.

| Name | Looks like | How to use | First used in | Source / licence |
| --- | --- | --- | --- | --- |
| `1-speed-ramp-match-cut` | The shot speeds up until it blurs, the cut hides in the blur, and the next shot slows back down. | `lib.surge(1, 9)` on the outgoing holder (fast over its last 9 frames), `lib.surge(1, 0, 9)` on the incoming one; peak 4.2x. Both clips must orbit the same way. Needs 60 fps source. | Geisha v8; THRØNE v2 beats 16 and 104 | own |
| `2-wheel-portal` | A round iris opens on the wheel hub with the next shot inside, then the camera flies through. | `lib.wheelPortal(wheel, inner, subject, hubAt, irisIn, dive, diveEnd, 310, AMBER)`. `hubAt(f)` is the tracked hub; centre the inner shot on its brightest subject. Works only while the wheel stays side-on (it is a circle). | Geisha v7 reel 4; THRØNE v2 beats 62-64 | own |
| `3-katana` | A glowing sword streak cuts the frame on the hit and the halves slide apart over the next shot. | `lib.katana(slash, -31, makeHalfComp, {edge, core, halo})`. A straight split, no cut-out. Recolour the streak per film (amber/white in THRØNE). Sound: `katana-slash`. | Geisha v7; THRØNE v2 beat 49 | own |
| `4-plate-loop` | The last shot keeps playing inside the number plate while the camera pulls back from it, then the plate clears. | Not generic yet: needs a per-frame plate track. See `film4k.jsx` "T4" (`PLATE_TRACK`, `plateAt`): an ellipse-matted inner shot on the plate, the comp scaled 1810 % to 100 % over 20 frames (easeOut 4) with a radial fast blur 26 to 0. Track the plate (ffmpeg `cropdetect` on a matte, or by hand). | Geisha v7 reel 2; THRØNE v2 beats 108-114 | own |
| `5-slide-in` | The next shot slides in sideways over the last in 7 frames with a blur, and lands with a small shake. | `lib.slideIn(layer, f, dir)`. Keep the outgoing shot running underneath. | Geisha v8; THRØNE v2 beats 24 and 84 | own |
| `7-rotation-match` | The orbiting shot spins up into the beat and the spin unwinds into the next shot. | `lib.spinOut(out, f)` and `lib.spinIn(in, f)`: 42 deg, CC Radial Blur Rotate 60, mirrored tiles. Best from an overhead orbit to a side view. | Geisha v8; THRØNE v2 beat 28 | own |
| `8-speed-ramps-on-the-beat` | The clip runs fast into each beat and slow between, so the footage pulses with the music. | Holder speed `lib.onTheBeat(2.1, 0.45, f0)`. Moving shots only; on a locked camera it shows nothing. | Geisha v8; THRØNE v2 beats 32-40, 113-124 | own |
| `9-3d-pop-out` | 2.39 bars slide in on the beat and the car breaks out over them. | Not generic: bars = two black solids sliding in over 7 frames; the car is a SAM 2 Object Matte (box prompt) of the same clip placed above them (`film4k.jsx` "T9", `mattes4k.txt`). Test one frame at full size first: thin wings drop out of the matte. | Geisha v8; THRØNE v2 beats 56-60 | own |
| `10-beat-kicks` | A quick 2.5-4.5 % scale punch on each beat that settles in 7 frames. | `lib.kicks(layer, [beats], 3, f0, f1)`. Works on any clip, still ones included. | Geisha v8; THRØNE v2 drop and outro | own |
| `11-accelerating-beat-cuts` | Cuts on every half beat, then every quarter beat, faster with the build. | A list of `[fromBeat, toBeat, clip, t]` shots, halving the length toward the hit (`film4k.jsx` "T11"). Lead into a big transition (katana). | Geisha v8; THRØNE v2 beats 41-49 | own |
| `12-cut-to-black` | A hard cut to black on the hit, the title alone, then the drop. | No effect: leave a gap in the timeline for a beat or two and put the title text there. | Geisha v8; THRØNE v2 beats 31 and 124 | own |
| `21-whip-pan` | A fast sideways whip with a directional blur, into the next shot whipping in the same way. | `lib.whipOut(out, f, dir)` (6 frames) and `lib.whipIn(in, f, dir)` (7 frames). Sound: `whoosh-fast`. | Geisha v7; THRØNE v2 beats 20 and 60 | own |

## Also asked for

| Name | Looks like | How to use | First used in | Source / licence |
| --- | --- | --- | --- | --- |
| `world-swap-hold` | The car holds as a cut-out while the world behind it cuts on three beats with 30 % white flashes, then the car leaves the frame. | SAM 2 box matte of the car (Matte Choker 2 / 10 / 40), worlds placed under it on consecutive beats. Choose worlds whose own car sits fully behind the cut-out (check by blending a frame of each over the cut-out frame) or that are empty; a cut-out with smoke or anything covering its edge fails. Exit in the direction the car runs off the frame, so no straight frame edge shows; add a Directional Blur along the move. | Geisha v8-v11 0:23 (`film-v11/effectcraft/film11.jsx`, "4 World swap"); THRØNE v3 beats 52-56 (`film-v3.jsx`) | own |

## AMG One v11: advanced picks from the atlas

Picked by the user from the atlas's advanced and trending entries (`.claude/skills/five-pillar-review/reference/atlas.md`). Code in `videos/kickstore/2026-12-08-amg-one-superman/film/film-v11.jsx`. Status: **not yet approved** (waiting on AMG One v11 notes).

| Name | Looks like | How to use | First used in | Source / licence |
| --- | --- | --- | --- | --- |
| `one-take-tilt` | The camera tilts down out of one shot and the next shot tilts in from above, so the opening reads as one move. | `tiltOut(l, f)` (5 frames, easeIn) and `tiltIn(l, f)` (7 frames, easeOut): a vertical drift of 420 px with scale overscan k = 1 + 0.4 x abs(u) so no edge shows, plus layer motion blur. Never a mirrored Motion Tile (it shows an upside-down car); Directional Blur left streaks. | AMG One v11 0:00-0:08 | own |
| `star-disintegration` | The star livery breaks into glowing particles that blow across the cut into the next shot. | A copy of the star shot: Extract (Black Point 150, softness 50) keeps only the stars, CC Scatterize 0 to 70 into the hit then 70 to 320, Glow, a drift (+900, -420) and a fade; the outgoing shot fades over its last 10 frames over a held frame of the next. Needs bright points on a dark shot. | AMG One v11 0:15 | own |
| `dolly-zoom` | The background stretches away while the car stays the same size. | Transform effect Scale Height 100 to 86 on the plate, a 118 % blurred copy under it, a soft-edge solid (blur 130) as an Alpha matte that draws in to 80 % of the plate in 5 frames, so the whole fade sits inside the plate (a fade centred on the plate edge still shows its hard edge), and a SAM 2 cut-out of the car on top at 100 %. Check that the matte keeps the wheels on every frame. | AMG One v11 0:19.5 | own |
| `liquid-chrome-warp` | The shot melts like liquid metal and the next shots settle out of the same ripple. | Turbulent Displace (Size 240, Complexity 2): Amount 0 to 320 and Evolution 0 to 120 over the last 8 frames out, 320 to 0 over the first 10 frames in. Start the incoming layer at full opacity, or its first frame is black. | AMG One v11 0:24 (into the liveries) | own |

### Status

See `library/README.md` "Status". From the user's notes on Geisha and THRØNE:

| Recipe | Status | Why |
| --- | --- | --- |
| `1`, `3`, `5`, `7`, `8`, `10`, `11`, `12`, `21` | approved | Picked from the menu, "very good" in Geisha v8, used in THRØNE without complaint |
| `9-3d-pop-out` | approved with a fix | THRØNE v3: the spoiler floated on the top bar; v4: break out of the bottom bar only |
| `2-wheel-portal` | not perfect | "Not perfect" in Geisha reels 2-4; "like a bug" at THRØNE 0:26 (v3-v4). Replaced in THRØNE v5 by a rim reveal built from the user's tutorial (youtube.com/watch?v=raH_d5OBTc8), which was accepted |
| `4-plate-loop` | not perfect | "Not that perfect" in Geisha; "not correct" at THRØNE 0:45 (v3-v4). Replaced in THRØNE v5-v6 by a zoom-through the badge built from the user's tutorial (youtube.com/watch?v=LCwlJjTRDxk), accepted as one continuous push |
| `world-swap-hold` | approved (THRØNE form only) | The user asked for it in THRØNE v3 (0:21-0:23) and did not flag it in any later round. The Geisha variants (two-car swap, reconstructed plates, lighting swap) stay rejected; see the Rejected list |

The accepted rim reveal and zoom-through live in `videos/kickstore/2026-11-09-throne/film/effectcraft/film-v5.jsx` and `film-v6.jsx`; add them here as recipes when they are next reused.

Rim reveal, AMG One v3 note (2026-12-10): with a circle for the hole it "does not align with the wheel's outer part", and its layers left "an outer ring above the wheel" after the seat. The working form (AMG One v4, `videos/kickstore/2026-12-08-amg-one-superman/film/film-v4.jsx` and `measure-rim.js`): the hole and the rolling rim are the rim's real ellipse, fitted on every frame of the clip in use (outermost rim-lip edge, drawn over the frames to check), on the smooth hub track; two frames after the seat a clean copy of the shot takes over. Status: not perfect until the user approves v4.

### Rules that came with them

- Start each incoming move one frame before the cut, or its first frame is sharp and the mirror seams show.
- Footage that moves or rotates gets mirrored tiles (`lib.tile`) so no edge shows; never scale below 100 % (the Geisha captures have baked-in watermarks).
- Use the effect's blur (Directional, CC Radial, CC Radial Fast) ramped to peak on the cut; the Transform effect's own motion blur leaves ghost copies.
- Check every transition frame at full size (`effectcraft-cli render-frame`); half-size previews hide the Fill effect bug and matte edges.

## Offered, not picked

The rest of the THRØNE menu. Recipes are in the Geisha scripts (`videos/pyro/2026-11-04-aventador-geisha/film-v7` to `film-v9`, `effectcraft/`).

| No. | Name | Why not / notes |
| --- | --- | --- |
| 6 | Dark pass-through | Picked for Geisha (no. 10) but not used in THRØNE; a zoom into a dark part and a fade. Usable. |
| 13 | Katana streak reveal | Not picked. |
| 14 | Ink spread | Not picked for THRØNE. Recipe in `vfx/custom`. |
| 15 | Drop hit | Not picked. |
| 16 | Light leak | Not picked; stock flashes read as "kid skill". |
| 17 | Flash-burst cold open | Not picked. |
| 18 | Logo-ring match cut | Not picked. |
| 19 | Plate pull-back | Not picked (4 plate loop chosen instead). |
| 20 | Zoom through | Not picked; whole-frame zooms were called "very entry level". |
| 22 | Spin | Not picked; same reason. |
| 23 | Lens warp | Not picked; same reason. |
