# Transition Playbook

Seven references the user saved, turned into recipes for the next FiveM (Pyro BM, Kick Store) and Whey Doctor edits.
Studied 2026-11-08 at 360p, using captions and frames. Copy the technique, not the look.

**How to read the evidence**

- Timestamps are `m:ss` in the source video, except reference 4, which uses seconds to two decimals.
- Steps come from speech, on-screen captions or frames I looked at. Anything else is marked **Inferred**.
- Numbers on tutorial UI panels are mostly unreadable at 360p. I only quote values that were spoken or legible.
- EffectCraft effects and commands named here were confirmed in 0.21.1 through `effect.list` and `commands --filter`.
- **Untested** means the command exists but has not been run on our footage. No new test renders were made for this
  document, because the GPU was busy.

## Pick by footage

Check this first when raw clips arrive, then list the matches with timestamps for the user to pick from.

| The footage has | Use | Reference |
|---|---|---|
| A steady camera move with a clear point to lock on (badge, hub, tub) | Object-locked speed ramp | 5 |
| A parked or slow car with a clear, unblocked wheel | Rim reveal | 6, and 4 at 8.43 |
| A round object filling much of the frame (headlight ring, exhaust tip, tub lid, lens) | Zoom through | 7 |
| Two shots where the next shot's car is cleanly separable | 5-frame fly-in | 4 at 6.18 and 9.33 |
| A subject close to camera, with space on one side of them | Subject mask zoom or slide | 2 |
| Vertical format, with the subject of the next clip low in frame | Stacked 3D mask | 1 |
| A still, wide shot with one strong straight line (road, shelf edge) | Line reveal | 3 |

## Rules that apply to all of them

- **Peak speed sits mid-move.** References 1, 2, 5 and 6 all shape the speed graph, and 2 says outright that speed
  peaks in the centre. Use `keys.easyEase` (F9), then `keys.velocity`. Put that peak, or the landing, on a kick.
- **Motion hides edges.** Reference 2 sets shutter to 360 (6:40), and 1 and 6 turn on motion blur for every layer.
  From our notes: `comp.motionBlur`, `shutterAngle` and `layer.motionBlur` work in JSX. The Transform effect's own blur
  ghosts on fast moves, so add CC Radial Fast Blur or Directional Blur, ramped to peak on the cut.
- **Mattes must be moving or short.** The clean references hold a cut-out over a foreign background for about 5-8
  frames while it moves. Any cut-out held still over a different background is where our world swap failed.
- **Prefer geometric masks.** An ellipse or straight band has no SAM jitter. Use SAM only when no shape fits.
- **Check each new clip for burned-in overlays** before scaling below 100% (Geisha had debug text below the bars). Keep
  the BM and FiveM corner logos visible.
- **Do not mirror a shot** if a plate, badge or label is readable. Reference 2 flips a clip (3:40); on our material that
  would mirror text.
- **QC at full size.** The Fill effect fails at full resolution and small previews lie. Keep any matte layer as long
  as the layer it mattes.

---

## 1. 3D mask, no plugins (GTR Auto)

[Source](https://www.youtube.com/watch?v=aX3F59F4dyg). No speech or captions track; steps come from on-screen text and frames.

**Idea.** The first clip slides up and the second rises from below, with a soft seam between them. The second clip's
cut-out car sits above the seam, so it seems to break out of its panel. Built in a 9:16 comp.

**Key steps**

- 0:18-0:21: time remap on clip 1, "fast in, slow reverse, then fast out".
- 1:15-1:27: a null parents the clip and scales it. 2:03-2:06: position moves it up. F9 at 2:12.
- 2:36: clip 2 gets the same treatment.
- 3:36-3:48: duplicate clip 2, pre-compose it, Roto Brush the car.
- 4:03-4:42: a null moves both copies, "same graph".
- 4:54: Linear Wipe on clip 1, with completion and feather adjusted by eye.
- 6:03: motion blur on all layers. 6:12: optional background blur.

The rise takes about 13 frames (0:02-0:03 of the intro demo), then both cars stay on screen.

**Footage needs.** Next clip's subject low in frame and separable. First clip's subject high in frame, so the two do
not collide. **Inferred:** a slow or still camera on both clips keeps the two motions readable.

**In our tools**

1. `layer.enableTimeRemap` on both clips. Use RIFE-slowed sources if a clip is slowed (see reference 5).
2. `layer.newNull` and `layer.setParent` for each clip, with position and scale keys.
3. `effect.apply` Linear Wipe (`ec.transition.linearwipe`: Transition Completion, Wipe Angle, Feather) on clip 1.
4. Object Matte on a duplicate of clip 2: `objectMatte.apply` with a box, `objectMatte.propagate`, `objectMatte.freeze`.
   Add Matte Choker. Place it above the wipe seam.

**Risk: high.** One car appears twice, held still on screen for around a second, and the cut-out is what sells it. That
is the "two copies" and matte-edge complaint from v8. Our 2.39 letterbox also leaves no height for stacking
(**Inferred:** a sideways version is possible but is not what the tutorial shows).

**Verdict**

- **FiveM:** skip for widescreen. Try only for a vertical Short, with two different cars.
- **Whey Doctor:** possible, because reels are 9:16. **Inferred:** a person or held tub rising over the seam would suit it.
  Keep labels readable, and do not use it on shelf shots (no zoom there).

---

## 2. Smooth mask transitions (Kreatives)

[Source](https://www.youtube.com/watch?v=PamULJ3nu0A). Chapters: zoom 0:00, slide 9:11, zoom-out 13:45. Narrated in
Malayalam; I read the original auto-captions because the English translation was rate-limited.

**Idea.** Cut out the subject and one side of the frame, leaving the other side open to the next clip. The camera then
pushes past the subject toward the open side, and the next subject appears there. The subject blurs off as the next
comes into focus, like one continuous camera move.

**Key steps (zoom)**

- 0:20-1:01: Roto Brush the subject and the left side, freeze. 1:01: feather 25.
- 1:21: duplicate the clip and delete the matte from the lower copy. Its opacity later fades to open the hole (4:20-5:00).
- 1:40-2:40: a null parents both copies. Key the null's scale and position until the subject leaves frame. Optional -3
  degrees rotation at 3:00.
- 3:21: F9, speed graph peak in the centre.
- 3:40-4:20: next clip flipped and scaled, Motion Tile 200 x 200 with Mirror Edges to fill gaps.
- 5:40-6:01: next clip's scale and position settle home.
- 6:20-7:01: motion blur, shutter 360.
- 7:20-8:20: Gaussian Blur 0 to up on the outgoing clip, 30 to 0 on the incoming clip.

**Variations**

- **Slide** (9:11-13:41): the same matte, moved sideways by a null; background fades in with its own Motion Tile.
- **Zoom-out** (13:45-end): the mirror of the zoom, starting large and ending at scale 52 (16:01).

The visible part of the zoom lasts about 8 frames at 24 fps (result at 8:35). It needs no clean plate, which is the
gap the world swap never solved.

**Footage needs.** A subject close to camera with space beside it, and a next clip whose subject sits on that side.

**In our tools**

1. Object Matte with a box for a whole car. For thin dark parts, prompt Roto Brush on more frames.
2. A second, matte-free copy below it, with Opacity keyed 100 to 0, Motion Tile if edges show (`ec.stylize.motiontile`).
   Our note: open bug #369 on its Output settings, but Output 300 + Mirror Edges then Transform at 50% did fill.
3. `layer.newNull`, `layer.setParent`, keys, `keys.easyEase`.
4. Gaussian Blur (`ec.blur.gaussian`) keyed opposite on each clip. Camera Lens Blur also exists; the tutorial notes it
   renders slower. Then motion blur and `render-frame` QC on every transition frame.

Flip is negative scale in the tutorial (3:40); there is no flip command in EffectCraft, and negative scale is **Untested**.

**Risk: medium-high.** It uses a cut-out over a different background, the failure class of the world swap, but it lasts
8 moving frames under strong blur. If an edge shows at full size in the first test, drop it. Do not rework it. Never
flip a shot with a plate. Scaling a clip to 52% breaks our rule if the new clip has burned-in text.

**Verdict**

- **FiveM:** test once, on a near-camera parked car with a different car or location next. Keep to the zoom version.
- **Whey Doctor:** good candidate with a person walking close through the store. Not on label shots, because of blur and scale.

---

## 3. Line reveal in VN (Priyanshu Chaudhari Editing)

[Source](https://www.youtube.com/watch?v=TCK629waPiw). Music only; steps come from on-screen captions. The description
says it works in any editor with a mask tool.

**Idea.** A straight road from the next shot draws itself across the current shot, then its band widens and softens
until the next shot has taken over.

**Key steps**

- 0:24-0:30: add the bridge video and fit it.
- 0:34: in-animation "Gradient, left to right" draws the strip in.
- 0:48-1:02: a Mirror mask (a straight band), set on the bridge.
- 1:14: keyframe where the road is fully visible.
- 1:26: increase feather.
- 1:40: increase mask size to full frame.

The demo takes about 2.5 s (0:06-0:09). The next shot is a near-still aerial.

**Footage needs.** Next shot with one strong straight line that stays still in frame: drone road, kerb, shelf edge.
Moving shots would need a tracked band. A busy or moving line breaks it (**Inferred**).

**In our tools**

1. Next clip above the current one. `mask.new` with a four-point band along the line.
2. Linear Wipe with its angle along the line, to draw it in over 8-12 frames.
3. Key the mask path to widen it (`prop.addKey`, **Untested** on a mask path). `layer.mask.set` for `feather` and
   `expansion`. `track.mask` if the shot moves (**Untested**).

**Risk: medium.** There are no matte edges, so it will not look like a bug. It is slow and soft, though, so it can read as
a fancy dissolve. The user wants cuts locked to the beat, so it only fits a slow section, and must land on a hit.

**Verdict**

- **FiveM:** only for an aerial or long straight in an intro or breakdown. Not in a build or drop.
- **Whey Doctor:** **Inferred:** a shelf edge is the natural line, with no zoom on the labels. Worth one test on a slow opening.

---

## 4. BMW M4 G82 finished edit (Valour)

[Source](https://www.youtube.com/watch?v=xyxBs_QDHV4). 12 s, 30 fps, measured frame by frame. Kicks are onsets from a
low-passed 360p audio track, so allow about 2 frames of error. The kick spacing is 0.52 s, about 115 BPM (**Inferred** from gaps).

| Time (s) | What happens | Nearest kick |
|---|---|---|
| 0.00-4.27 | One hero shot, no beat yet. A badge coin-flips (0.50-1.03) and drops off (1.53-1.97) | - |
| 3.50-3.90 | Next shot's car cut-out grows in from top-left over the same car, then parks | - |
| 4.27 | Background cuts in behind the parked cut-out. One smeared frame at 4.33 | 4.32 |
| 4.70 | Hard cut, tail light | 4.72 (weak) |
| 5.33 | Hard cut, hood badge, thin ring brightens around it | 5.37 |
| 5.83 | Hard cut, exhaust | 5.89 |
| 6.18-6.33 | Fly-in: 5 frames, car drops in from the top over the exhaust | 6.41 |
| 6.97-7.03 | Scale pop, no cut | 6.93 |
| 7.43 | Hard cut | 7.45 |
| 8.43-8.77 | Rim reveal: previous shot seen in the wheel arch, pull out, rim rolls in | 8.50 |
| 9.33-9.50 | Fly-in: 5 frames from the right over the wheel shot | 9.54 |
| 10.00 | Hard cut | 10.06 |
| 10.42-10.50 | Two- or three-frame whole-frame smear | 10.59 |
| 11.13 | Cut to end title | 11.11 |

**Idea.** After a held opening, nearly every kick or second kick gets a picture change. Most are plain hard cuts, with
only four showpieces. Each showpiece uses the car, and none is a flash.

**Footage needs.** Close-ups of details for fast cuts, plus wide shots of the car at different angles. The fly-in lands
exactly where the car sits in the next shot.

**In our tools (fly-in)**

1. Object Matte on the next shot for the landing frames. Add Matte Choker.
2. Key the cut-out's position and scale over 5 frames, from off-frame to the car's exact place in the next shot.
3. Keep the outgoing shot running under it. Bring the next shot's background in at the landing, on the kick.
4. Layer motion blur, and a Directional Blur ramp if needed.

**Risk: high for the parked version, medium for the 5-frame one.** This looks close to the v8 world swap ("very worse",
two copies). But this reference also shows one car twice. The difference is that at 6.18 and 9.33 the copy is flying and
is gone in 5 frames. Copy those. Do not copy 3.50-4.27, which parks for about 11 frames. Show one test at full size before
building more. The badge gag and ring are add-ons: logo draw-on was already declined, and matte-drawn neon lines read as
bugs (the ring here is a clean circle).

**Verdict**

- **FiveM:** use the pacing as the template for a teaser or Short. Test one 5-frame fly-in.
- **Whey Doctor:** use the pacing idea only. No badge or logo moves (no brand elements added). **Inferred:** a fly-in tub
  could work, but check label clarity.

---

## 5. Object-locked speed ramp (Keanu Visuals)

[Source](https://www.youtube.com/watch?v=JNmT-wlki4c)

**Idea.** The secret is stabilising first. Lock one point, such as a badge, dead-centre, then ramp speed. Everything rushes
while that point stays still, and the ramp lands on the music.

**Key steps**

- 0:30-1:01: shoot smooth, keep the subject centred.
- 1:45-3:30: track the logo in Mocha with perspective on, and paste the tracked centre onto the Anchor Point.
- 3:46: scale to 110-115% to hide borders, pre-compose.
- 4:00-5:17: time remap, speed graph, 1 is normal speed. Drag handles into a smooth hill.
- 6:02-6:16: copy the first key later to run back in. Black frames appear at the end, fixed by moving the value back a few frames.
- 8:30-9:15: smooth graph, then Force Motion Blur.
- 9:45-10:47: show the audio waveform, place keys on the drop.
- 11:00-11:16: the next clip must move in the same direction.

**Footage needs.** A smooth move with a clear trackable point that stays in frame. FiveM cameras suit this well
(**Inferred**). iPhone handheld needs a steady walk.

**In our tools**

1. Lock: `track.new {kind:"stabilize"}`, `track.analyze`, `track.apply`, or `track.stabilize` (**Untested**). Fallback that
   did work: plate tracking from a matte with `cropdetect`, keys per frame (`plate-track.jsx`).
2. Retime as already proven in `film-v7/effectcraft/ramps.jsx`: crop band frames, RIFE 4x, 120 fps mp4, time remap per
   frame, CC Force Motion Blur (16 levels, 270 degrees). Not Timewarp, which tears spinning rims.
3. Re-encode intermediates with `-g 1`, and set `layer.outPoint` to the comp end, or frames past the file go black.
4. Compute the hill from the kick times, with speed 1 at each end and the peak or the landing on the kick.
5. Cut on the kick to a shot moving the same way.

**Risk: low.** There are no mattes. The user liked the RIFE ramp match cut and picked ramps on the beat. Two cautions: the
stabilise crop softens the picture, and a ramp that drifts off the beat gets noticed at once. A shaky source will not feel smooth.

**Verdict**

- **FiveM:** yes, in every video. Lock on badge or hub, and use it to build into a drop.
- **Whey Doctor:** yes for in-store walking shots, locked on a person or tub. Not on shelf-label shots, where zoom already
  cost clarity. Keep the crop small, or shoot 4K, since iPhone clips were 1080p.

---

## 6. Rim reveal (Ramocrafts)

[Source](https://www.youtube.com/watch?v=raH_d5OBTc8). Result at 0:02-0:03. Reference 4 uses the same move at 8.43-8.77,
which suggests this is a proven finished-edit move.

**Idea.** The wheel's rim is cut out, leaving a round hole that shows the previous shot. The camera pulls out of that
hole, and the rim rolls into place and closes it.

**Key steps**

- 0:00: trim to what you need, so less to track.
- 0:16: circular mask on the rim in Mocha, then track. 0:32: apply matte.
- 0:36-0:45: duplicate, invert on the upper copy. You now have the rim and everything else as two layers, over the other clip.
- 0:45-1:23: position and rotation keys so the rim rolls in from outside.
- 1:31: easy ease, motion blur on both.
- 1:45: pre-compose both with all attributes moved. Scale in fully, then return to 100% a little later.
- 2:04: ease, then fine-tune the speed graph.

It takes under 1 s in the demo; in reference 4, 10 frames.

**Footage needs.** A clear wheel seen fairly square-on, parked or barely moving, big in frame. A spinning wheel will not work
as a solid rim (**Inferred**). The previous shot should have a bright subject near its centre, since it is what shows in the hole.

**In our tools**

1. Wheel shot, two copies. `layer.mask.shape {shape:"ellipse", rect}` on each, with `layer.mask.invert` on the body copy
   and a small `feather` through `layer.mask.set`.
2. Follow the wheel: `track.mask {method:"positionScaleRotationSkew"}` replaces Mocha (**Untested**). Fallback is per-frame
   keys; a tracked ellipse already beat a matte outline in the reels.
3. Rim layer: anchor on the hub. Key position and rotation, then `keys.easyEase`.
4. `layer.precompose`. Scale from about 1000% to 100% centred on the hub, using the anchor from `reel4.jsx`, with the previous
   shot running underneath. `keys.exponentialScale` exists for even zoom feel (**Untested**).
5. Motion blur, plus a CC Radial Fast Blur ramp, as in reel 4. Fill the frame with the hole just before the kick.

**Risk: medium.** The wheel portal was "not perfect" twice, then approved in v8. What failed was a dark hole, clutter and
flashes. So: bright subject in the hole, no sparks, no ring, no flash. A jittery ellipse would show at once, so check it per frame.

**Verdict**

- **FiveM:** yes. It is the signature move, and uses the car.
- **Whey Doctor:** no wheels. Use reference 7 instead.

---

## 7. Zoom through a lens (Justin Odisho)

[Source](https://www.youtube.com/watch?v=LCwlJjTRDxk). Result at about 6:00-6:01.

**Idea.** The lens of the sunglasses becomes a window to the next clip, and the camera zooms through it until the frame is
all next clip.

**Key steps**

- 0:15: needs a clear shape that is not moving too fast. If it is, 0:30 and 2:45 freeze the frame.
- 0:46-1:16: overlap the clips, and cut a short snippet of the top clip.
- 1:30-1:45: elliptical mask on the lens, inverted, keyed.
- 2:31: feather 10 to 50 hides a loose fit.
- 3:15-3:46: nudge the mask every couple of frames.
- 3:46-4:31: a very short dissolve starting at the cut, so the hole fades in.
- 4:45: anchor point moves to the lens centre. Otherwise you zoom to the wrong place, as the tutorial shows.
- 5:16: scale up to the edges. 5:31: ease.
- 6:00-6:35: optional end dissolve, slight mask expansion.

**Footage needs.** A round or lens-like object, large in frame, moving little. FiveM: headlight ring, exhaust tip, wing mirror,
roundel. Store: tub lid or a round shelf sign (**Inferred**: these substitute for the sunglasses). The next clip should look
right when seen small in that shape.

**In our tools**

1. `mask.new` or `layer.mask.shape {shape:"ellipse"}`, then `layer.mask.invert`, `layer.mask.set` for feather and expansion.
2. Keys or `track.mask` (**Untested**), or `layer.freezeFrame` for the snippet when the object moves.
3. Anchor on the object. Scale with `keys.easyEase`. Keep the next clip running underneath, and motion blur on.
4. Skip the end dissolve if the hole clears the frame on the kick.

**Risk: low-medium.** No SAM edge, and the user loved the plate loop zoom, which belongs to the same family. A fade-in on the
hole is the weak part (**Inferred**: reads as a stock move if slow), so keep it 2-3 frames. Avoid a dark next shot, which
failed the portal. Also note that a straight scale makes the object's pixels huge just before the takeover, so hide it with blur.

**Verdict**

- **FiveM:** yes, on an exhaust tip or headlight. Use it on a kick.
- **Whey Doctor:** yes, and it is the best mask option for this brand. Tub lid to store shot or the reverse. Do not hold on it
  long, and no brand elements added.

---

## Try these first

1. **Object-locked speed ramp (5).** Lowest risk, already liked, works on both brands, and our RIFE pipeline exists. Only the
   stabilise step is new.
2. **Rim reveal (6).** Best idea for FiveM: built from the car, geometric edge, and confirmed in a finished edit (4).
3. **Zoom through (7).** Cheap to build, no SAM, same family as the plate loop the user loved, and the only mask move here
   that fits Whey Doctor without a person.
4. **Reference 4's cut map, then one 5-frame fly-in.** Pacing costs nothing and fits the user's beat rule. Show the fly-in as a single
   full-size test first, because of the v8 reaction.
5. **Subject mask zoom (2).** Solves "no clean plate", but relies on a cut-out. Try once, and drop it after two failures.
6. **Line reveal (3).** Safe but soft. Use only if the footage hands you a road or shelf line and the music has a slow section.
7. **Stacked 3D mask (1).** Most exposed to the "two copies" and edge complaints. Last, and vertical only.
