# Gate: before any version reaches the user

Every check passes before a version is shown, and the filled-in list goes into the PR's "Checks Run". A check that does not apply is marked "N/A (reason)". A failed check is fixed first. Ids match [MISTAKES.md](MISTAKES.md).

The numbers (15 %, 115 %) are starting values; change them here when the user's notes say otherwise.

## Before the build

- [ ] **G9 Delivery spec** is filled in `brief.md`: platform, full width or letterbox, resolution, length, music picked by the user from 3-6 options, end card (generic, no handle, no placeholder).
- [ ] **G4 Clean ranges** are written in `EDIT.md` for every clip: `freezedetect` and `blackdetect` run on each clip, and its first and last two seconds checked at full size for spinners, recording toasts, overlays and baked-in edits. No shot is cut outside its clean range.
  - Both ends found **by eye at full size every 0.1 s**, never only by a detector (AMG One v1).
  - NVIDIA captures: no clip starts before 7.15 s unless measured clean earlier at full size.
  - Measured on the processed clip the film plays (smoothed, interpolated, upscaled), never only on the raw capture.
- [ ] **G3 Library status** read for every recipe planned: approved ones used as is; "not perfect" ones only with a fix from a named reference; rejected ones not offered. A recipe's measurements (tracks, sizes, shapes) are measured again on the exact clip in use and drawn over its frames, never carried over from another clip or trim.
- [ ] **G8 Transitions picked by the user** from the numbered preview menu (`library/transitions/custom/menu/` plus new candidates), not chosen by Claude. No whole-frame zoom, whip or flash as a transition's main idea.
- [ ] **G7 Grade approved on stills:** one graded still per scene, built from the footage's own colours with takes balanced first, approved before the whole video is graded.
- [ ] **G6 Beat map** in `EDIT.md`: the track's sections, drops and fills; every cut **and** every camera move's surge or landing on the grid; cut density per section.
- [ ] **G2 Each hero transition names its reference** (clip and timestamp) in `EDIT.md`.
- [ ] **G11 Five-pillar review approved (new drops only):** the `/five-pillar-review` report (workflow, cuts and pacing, audio, colour, visual polish) was given to the user, and its private preview page (15-20 s sample audio around the drop, colour stills, polish stills) was approved or changed by them before the beat table. Their choices are at the top of `EDIT.md`. It covers G7, G8 and G9 without replacing them.

## Before showing a version

- [ ] **G1 Full-size frames:** every frame of every transition and every matte range rendered at full resolution (no `--max-side`) and looked at as a contact strip. Mattes checked on every frame where the background behind the cut-out differs; thin and dark parts (wings, spoilers, trim, mirrors) prompted on those frames.
- [ ] **G2 Side by side with the reference:** each hero transition's stills at start, middle, cut and landing next to the reference's at the same moments. After a "not perfect", the next try uses a different idea or reference, not new parameters.
- [ ] **G5 Sharpness per shot** measured against its source (variance of the Laplacian or `blurdetect`): no shot loses more than 15 %, the chain scales once, punch-ins stay at or below 115 % on 1080p sources unless upscaled first, no sharpening to hide softness.
- [ ] **G4 No junk on screen:** `qc.ps1` freeze and black warnings each explained (a planned cut to black is fine; a stuck frame is not). The first and last frame of every shot as used is looked at in the render.
- [ ] **G6 On the beat:** cut and move times compared with the beat grid; none off by more than one frame unless planned.
- [ ] **G10 GPU and timing:** every EffectCraft render ran with `--gpu` and GPU load was confirmed in its first minute; the user got a finish time before the job and an update if it changed.
- [ ] **G10 Hand-over:** the render link says to open it in an external player (VS Code's preview has no AAC sound).

## After the user's notes

- [ ] Each note logged in `log/<yyyy-mm>-<slug>.md` with the timestamp, what was wrong and the root cause.
- [ ] A note that repeats an earlier one (in this video or another) is added to `MISTAKES.md` with a new check here.
- [ ] The library status of every recipe the notes touched is updated (approved, not perfect or rejected).
