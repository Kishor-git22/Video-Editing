# Mistakes that repeated

Found by reading every chat log and `docs/ITERATIONS.md` for Pyro "Aventador Geisha" (11 versions), Whey Doctor "No Regrets" (3 versions) and Kick Store "THRØNE" (7 versions), 2026-11-04 to 2026-11-15. Updated 2026-12-13 with Kick Store "AMG One Superman" (12 versions) and the BUSINESS_MLO_02 colour grade (M11-M14 added). Each mistake has a check in [GATE.md](GATE.md) with the same id.

| Id | Mistake | Videos |
| --- | --- | --- |
| M1 | Visible glitches in effects and mattes | Geisha, Whey Doctor, THRØNE, AMG One, ONE PIECE |
| M2 | A hero transition "not perfect" or "like a bug", round after round | Geisha, THRØNE |
| M3 | Reusing an idea that already failed | Geisha → THRØNE, AMG One |
| M4 | Capture junk left in the video | Geisha, THRØNE, AMG One |
| M5 | Picture quality lost by my own processing | Geisha, Whey Doctor, THRØNE, AMG One |
| M6 | Edit not locked to the music | Geisha, Whey Doctor |
| M7 | Over-graded, or copying someone else's colours | Geisha, Whey Doctor, BUSINESS_MLO_02 |
| M8 | Stock-looking or too few transitions, picked for the user | Geisha, THRØNE, AMG One, ONE PIECE, IGRIS |
| M9 | Delivery format missed | Geisha, THRØNE, AMG One |
| M10 | Waiting, CPU instead of GPU, "no sound" | Geisha, Whey Doctor, THRØNE |
| M11 | Corrupt frames shipped: checks sampled the video instead of comparing every frame | BUSINESS_MLO_02 |
| M12 | A research request turned into a build | AMG One |
| M13 | Corrections not logged, so the user had to remember them | BUSINESS_MLO_02, AMG One |
| M14 | Static heads and tails left in shots: only the moving part of a clip belongs in the edit | Geisha, AMG One |

---

## M1. Visible glitches in effects and mattes

**What the user saw:**
- Geisha v6: "this transition is very very bad", scored -100. The brightness-key windows made the car look like an X-ray negative.
- Geisha reels 2-3: "neon trace - car window is not good", "the light trace + burst seems like a bug".
- Geisha v10-v11: the world swap "seems to have bugs, rectify it from each and every frame", then "is like a bug, it's very bad".
- THRØNE v3: "0:23 need to correct the spoiler": the pop-out's matte caught only bits of the thin rear wing, which floated on the bar.
- Whey Doctor: a -22° hue shift looked fine in a small preview and turned the shirt green at full size.
- ONE PIECE v1: strips of 11 spoiler types stitched on one car: "what is it about, it's just a bug". A title half behind the car: "like a bug".

**Root cause:** effects were judged on half-size previews, contact sheets or a few stills. EffectCraft's Fill effect does not even apply below full resolution, so the preview lies. Automatic mattes (SAM propagation, brightness keys) were trusted between prompted frames; their gaps and jagged edges only show at full size and only when the background behind the cut-out changes.

**Fix:**
- Every frame of every transition and every matte range is checked at full resolution (`effectcraft-cli render-frame`, not `--max-side`), as a contact strip of every frame across the range.
- Thin and dark parts (wings, spoilers, trim, mirrors) are prompted on every frame where the background differs, not left to propagation.
- When the user says an effect "looks like a bug", find the fault before replacing the idea. Test every matte with a solid bright fill behind the subject: holes in dark glass and trim do not show on the normal picture (ONE PIECE title, v1 to v3).
- No brightness keys as car masks; no effect drawn along a matte's edge.

**Enforced in:** `GATE.md` G1; `docs/PIPELINE.md` self-check list.

## M2. A hero transition "not perfect" or "like a bug", round after round

**What the user saw:**
- Geisha: the wheel portal was "not perfect" in reels 2, 3 and 4.
- THRØNE: "0:26 the wheel animation is not correct, it's like a bug" (v3), "the wheel animation at 0:25 is still not correct" (v4); "0:45 the logo animation is not correct" (v3), "still not correct" (v4), "need to be correct, it's not perfect" (v5).

**Root cause:** each hero transition was designed from memory and tuned in place, so every round changed details but kept the same weak idea. Both THRØNE moments were accepted only after they were rebuilt to follow the user's tutorial clips step by step (rim reveal for the wheel in v5, zoom-through for the badge in v5-v6).

**Fix:**
- A hero transition is built from a named reference clip (a tutorial or a reference video), not from memory. `EDIT.md` names the reference and its timestamp for each one.
- Before showing it, stills of the reference and of ours are put side by side at the same moments (start, middle, cut, landing) and compared.
- After one "not perfect", the next attempt changes the idea (a different reference), not the parameters.

**Enforced in:** `GATE.md` G2; `docs/PIPELINE.md` step 5.

## M3. Reusing an idea that already failed

**What the user saw:**
- The world swap failed three ways in Geisha (two cars, reconstructed plates, lighting swap).
- The wheel portal and the plate loop were only "not perfect" in Geisha, were reused in THRØNE, and failed again at 0:26 and 0:45.
- AMG One v12 stills: "the stills text and design should not be same as last release": the cards copied the THRØNE layout because the THRØNE cards were the reference.
- AMG One v3: the rim reveal, accepted in THRØNE, "is not perfect: the clip in the wheel does not align with the wheel's outer part" (0:20), and left "an outer ring above the wheel" (0:22).

**Root cause:** across videos there was no record of which recipes were approved and which were only "not perfect", so a half-accepted recipe looked like a finished one. And an approved recipe was treated as approved data: AMG v3 re-timed the rim's hub track and a hand-picked 340 px circle to a new clip without measuring that clip, where the rim is a tilted ellipse.

**Fix:** a reference shows the kind of output, never the design to copy: each drop's images and cards take their look from that drop's own video. Every recipe in `library/` has a status: **approved** (used as is), **not perfect** (needs a fix plan from a reference before reuse) or **rejected** (only if the user asks again). Planning reads the status, not just the name. An approved recipe's **method** carries over, never its **measurements**: tracks, sizes and shapes are measured again on the exact file whenever the clip, its trim or its crop changes, and drawn over the frames before use. A recipe's layers end when its move ends (hand over to the plain shot).

**Enforced in:** `GATE.md` G3; `library/README.md` "Status".

## M4. Capture junk left in the video

**What the user saw:**
- THRØNE v1: "there is loading and screen stuck at 0:05 and 0:06 and 0:22 to 0:24".
- THRØNE v3: "0:04 you can see a loading in the centre of the screen".
- AMG One v1 (asked by the user): an NVIDIA green bar at 0:12.8, editor icons at 0:41.6 and the NVIDIA panel at 0:50.2-0:52.4. The dark-box detector had missed the panel, and THRØNE's 7.15 s start was not applied to every clip.
- Geisha v7: the first pass used source ranges that held the source's own baked-in effects (letterbox, flash, ink, picture-in-picture).

**Root cause:** clips were cut from contact sheets without scanning each clip for frozen frames, loading spinners, recording toasts and baked-in edits. NVIDIA captures hitch near the end and sit still at the start, and the game shows a spinner while streaming.

**Fix:**
- Before the beat table, every clip gets a **clean range**: freeze and black detection (`freezedetect`, `blackdetect`), and a full-size look at its first and last two seconds for spinners, toasts and overlays.
- The clean ranges are written to `EDIT.md`, and the build refuses any shot outside them (as THRØNE v4 did).
- Both ends of every clip are measured **by eye at full size every 0.1 s**; a detector only suggests where to look. On NVIDIA captures nothing starts before 7.15 s unless measured clean earlier.
- Measure on the **file the film plays** (after smoothing, interpolation or upscaling), not the raw capture: frame interpolation ghosts an overlay in before it appears (AMG One v2: 0.9 s early).

**Enforced in:** `GATE.md` G4; `docs/PIPELINE.md` step 3.

## M5. Picture quality lost by my own processing

**What the user saw:**
- Whey Doctor v1: "there is a quality loss… the clarity is missing". Measured: my 132 % zoom and tilt cut sharpness by more than half.
- THRØNE v1: "0:13 to 0:16 I can see there is quality loss", "the light modes and the red line seem to have quality loss", "the ending makes less quality", "make the quality match across the video".
- Geisha v3: over-sharpened, glaring whites (under 10 %).

**Root cause:** punch-ins and zooms above 100 %, more than one resample in the chain, and sharpening to "fix" it, with no measurement. Softness was blamed on the camera when it was the edit.

**Fix:**
- Measure sharpness per shot against its source before showing (variance of the Laplacian, or ffmpeg `blurdetect`). A shot that loses more than 15 % is fixed or explained.
- Scale once in the whole chain; punch-ins stay at or below 115 % on 1080p sources unless the shot is upscaled first.
- No sharpening to hide softness; find the step that lost it.

**Enforced in:** `GATE.md` G5.

## M6. Edit not locked to the music

**What the user saw:**
- Geisha v7: "when there is a beat the clip should be edited according to it, like my reference videos".
- Whey Doctor v2: "the zoom should be aligned with the sound beat" (0:05-0:10).

**Root cause:** cuts were put on beats, but camera moves drifted, and cut density ignored the song's sections (a slow glide over a snare roll that doubles).

**Fix:** map the track first (sections, drops, fills, where the drums double); every cut **and** every move's surge or landing sits on the beat grid; cut density follows each section. The beat table lists both.

**Enforced in:** `GATE.md` G6; `docs/PIPELINE.md` step 5.

## M7. Over-graded, or copying someone else's colours

**What the user saw:**
- Geisha v3: "colours too strong, too blue, whites glaring" (under 10 %). "Glassy" meant clean, true-to-life HD.
- Whey Doctor v1: "the colour correction needs to be reworked as per the colour of the video; don't plainly copy the reference video".
- BUSINESS_MLO_02 preview 1: "it's like you are adding green colour… do colour grading as a professional". Saturation and vibrance were added on top of the game's green-cyan cast (outdoor greys G +5, shadows B-R +15 to +28) and amplified it.
- BUSINESS_MLO_02 4K v1: "when we see the logos of BM and the building logos the lights are scattering". The balance and saturation pushed the bright green BM logo and the white sign letters toward white, and the sharpening put halos on bright edges.

**Root cause:** a whole video was graded and rendered from a look word or from the reference's numbers before the user saw a single graded still.

**Fix:** grade from the footage's own colours, balance takes first, and get **one graded still per scene approved** before grading the whole video. Ask what a look word means with a still.
- Measure the cast on neutral pixels per shot and remove it **before** any saturation; the balance touches near-neutral pixels only.
- Saturation works as vibrance: it fades out on colours that are already strong or very bright. Logos, signs, lights and the product keep their own colour; no sharpening in highlights.
- Before showing a grade, look at full-size crops of the brightest and most saturated parts (logos, signs, lamps, livery) next to the source.

**Enforced in:** `GATE.md` G7; `docs/PIPELINE.md` step 5.

## M8. Stock-looking or too few transitions, picked for the user

**What the user saw:**
- Geisha reel 1: "very entry level"; reel 4: the light surge is "like a fresher or a kid skill".
- Geisha v7: "only a few transitions, why no new ones?"
- THRØNE v1: "give me a list of transitions along with their preview so I will choose", then "I need real preview to select".
- ONE PIECE v1: six custom shader wipes (glass, fluted, dial, slit-scan, door, slices): "these are basic things". Custom code is not enough: a filter or wipe over two flat shots still reads as basic.
- IGRIS v1: six EffectCraft layer-stack transitions (matte glow, panels, gate, flares, slash): "all the transitions are shit", with a sword slash on a car that has no sword, beat-synced shakes and tilts, and clips shown twice.

**Root cause:** Claude chose the transitions itself, and fell back on whole-frame moves and stock flashes. Once the user picked 12 from a menu of real previews, those 12 were "very good".

**Fix:** before the build, show the numbered transition menu (`library/transitions/custom/menu/` plus new candidates from the references) and let the user pick. No whole-frame zoom, whip or flash as the main idea of a transition.

**Enforced in:** `GATE.md` G8; `docs/PIPELINE.md` step 5.

## M9. Delivery format missed

**What the user saw:**
- THRØNE v1: "give me the video in full width for YouTube format", "I don't like the music, please change it", "final output should be in 4K".
- THRØNE v6: "remove the subscribe at the end frame and pass me in 4K".
- AMG One v11: the YouTube end-screen elements did not line up with the drawn frames, and the end card was under YouTube's 5 s minimum; the user wants 6 s.
- AMG One v12: "give me directly in 4K and stop the 1080": after approval, a small fix was still rendered at 1080p first.
- Geisha v8-v10: end screen "like iteration 1 but better", then "should be in a common way any video can use", "don't mention @Pyro.v2".

**Root cause:** the brief never asked for the platform, aspect, resolution, length, music or end card, so they were guessed and corrected one round at a time.

**Fix:** the brief has a **Delivery** block filled in before the edit: platform, full width or letterbox, resolution, length, 3-6 music options for the user to pick from, and the end card (generic, no handle, no placeholder text). A YouTube end card is built on YouTube's element grid and lasts at least 5 s (6 s for KICK_STORE). Once the user has approved the film, later fixes render straight to 4K.

**Enforced in:** `GATE.md` G9; `templates/brief.md`.

## M10. Waiting, CPU instead of GPU, "no sound"

**What the user saw:**
- "How much time does it take to complete this?" nine times in one night; "when will it be done" again in THRØNE.
- "You use my CPU not GPU, why? Please use my GPU" (three times, with a Task Manager screenshot).
- Geisha v7: "why is there no music and sounds?": VS Code's player can't play AAC; the file was fine.

**Root cause:** long renders started without an estimate or progress; EffectCraft headless renders on the CPU unless given `--gpu`; links to renders didn't say to open them in an external player.

**Fix:** give a finish time before every long job and an update when it changes; start every EffectCraft render with `--gpu` and confirm GPU load (`nvidia-smi`) in the first minute; every render link says "open it in an external player".

**Enforced in:** `GATE.md` G10.

## M11. Corrupt frames shipped: checks sampled the video instead of comparing every frame

**What the user saw:**
- BUSINESS_MLO_02 4K v1: "see frame by frame, there is an error at 0:15 to 0:19". Two 5-frame bursts (0:17.17 and 0:18.17) came out washed out and blocky. The source was clean there.

**Root cause:** the GPU encoder (`h264_vulkan`) corrupted short bursts inside a segment. Every check I ran passes such frames: one contact-sheet frame per shot, `blackdetect`, `freezedetect`, frame count, audio checksum and a cut-alignment spot check. I then told the user the file was verified. A re-render found the same corruption in a second segment, so it is not a one-off.

**Fix:**
- Every GPU-encoded segment is compared with its source **frame by frame** (per-frame average luma from `signalstats`, output minus source). A jump in that difference while the source itself is steady means corruption, so the segment is encoded again. Real cuts, where the source changes, are skipped.
- Before delivery, the whole output gets the same scan. Every remaining jump must sit on a cut.
- Say "verified" only for the checks actually run, and name them. A sample is not a frame-by-frame check.

**Enforced in:** `GATE.md` G12.

## M12. A research request turned into a build

**What the user saw:**
- AMG One thumbnail: "I need to research the thing I have asked you and not to create anything." After the research page, Claude proposed concepts, then built three style frames and a preview page.

**Root cause:** Claude treated its own proposal as the task, and took "continue" and "yes" as approval to build.

**Fix:** research means research: report and stop. Build only when the user asks for it in so many words. "Continue" after research means more research.

**Enforced in:** `GATE.md` G13; Rule 0 in `.claude/skills/thumbnail-image-edit/SKILL.md`.

## M13. Corrections not logged, so the user had to remember them

**What the user saw:**
- 2026-12-13: "please recall what are the mistakes you have made and things you have forgotten, so I have to remember it for you; update it in the claude-lessons". The BUSINESS_MLO_02 grade corrections (green cast, corrupt frames, logo lights) had not been logged, because the video was not a repo drop.

**Root cause:** logging was tied to drops in `videos/`. One-off jobs (a grade, stills, a fix to someone's finished video) were treated as outside the lessons.

**Fix:** every correction from the user, on any video or image work in this repo's chats, goes into `log/<yyyy-mm>-<name>.md` **in the same turn as the fix**, drop or not. A self-caught mistake that reached a render is logged too. Before a PR is offered for merge, the log is checked against the chat.

**Enforced in:** `GATE.md` G14.

## M14. Static heads and tails left in shots: only the moving part of a clip belongs in the edit

**What the user saw:**
- Geisha v4: pacing off, with long holds on still shots and chops of the moving ones.
- AMG One v1: "trim both ends of every clip". I read it as junk removal only (the NVIDIA bar and panels) and kept the static starts and ends.
- AMG One v2-v3: the user trimmed every clip by hand to keep only the moving part, work they had to do for me.

**Root cause:** a clip's "clean range" meant "no junk on screen", not "the camera or the car is moving". Captures start before the move and run on after it stops, and those still seconds were treated as usable footage.

**Fix:**
- Every clip's usable range is where the camera or the subject is **moving**: trim the static head (before the move starts) and the static tail (after it stops) on every clip, before the beat table.
- Find the move with a per-frame motion measure (difference between consecutive frames, GPU decode), then confirm both ends by eye at full size every 0.1 s.
- Write the moving range for each clip in `EDIT.md`; the build refuses a shot outside it. A shot plays its move; a still hold only where the user asks for one (an end card, a hero freeze).
- Measure it on the file the film plays (smoothed or interpolated), like the clean range.

**Enforced in:** `GATE.md` G4 ("Moving range").
