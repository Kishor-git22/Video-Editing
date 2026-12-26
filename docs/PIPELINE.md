# How we make FiveM videos

Product videos for cars, maps/MLOs and prop packs, for @Pyro.v2 (`pyro`) and @KICK_STORE (`kickstore`).

The videos are built in code, not in an editing timeline. You capture the product in Rockstar Editor and write a short brief. Claude Code (an AI coding agent) cuts, grades, animates and renders each video, and you review and approve every cut. Any video can be changed later by editing text, without rebuilding it.

## Tools

| Job | Tool |
| --- | --- |
| Edit, graphics, render to MP4 | HyperFrames: each video is an HTML page animated with GSAP, rendered frame by frame |
| Colour grading and effects | `npx hyperframes media-treatment`: grades, bloom, vignette, glitch, chromatic aberration |
| Transitions, titles, overlays | HyperFrames registry (`npx hyperframes catalog <words>`) |
| Cutting to the music, loudness | `npx hyperframes beats`, `npx hyperframes normalize-audio` |
| Car cutouts for thumbnails | `npx hyperframes remove-background` |
| Footage prep and final checks | `scripts\ingest.ps1`, `scripts\qc.ps1` (ffmpeg) |
| Optional later | Voiceover (`npx hyperframes tts`, on device), Blender turntables for props |

## House rules

1. **The product is real.** Every car, map and prop on screen is your own in-game capture. Never AI-generate or alter the product itself; only grade it and add effects around it. Buyers judge what they get from the video.
2. **Specs come from the brief.** Every number on screen must match the resource as sold.
3. **Hook first.** The strongest shot plays in the first second of the showcase and the Short.
4. **Licensed music only.** It must be cleared for monetised YouTube, with the source noted in `brief.md`. Never use in-game radio: it triggers Content ID claims.
5. **Loudness** is -14 LUFS integrated, true peak at or below -1 dBTP.
6. **Readable text** is at least 28 px. Shorts text stays clear of the bottom 420 px and right 160 px, where YouTube draws its buttons.
7. **Brand from `brands\<id>` only**: colours, fonts, logo and look (`look.json`).

## How a video gets made

0. **Read the lessons.** Before planning, Claude reads [`claude-lessons/MISTAKES.md`](../claude-lessons/MISTAKES.md) and the last video's log in `claude-lessons/log/`. Before showing any version, it passes every check in [`claude-lessons/GATE.md`](../claude-lessons/GATE.md) and puts the result in the PR.
1. **Start the drop.** `.\scripts\new-video.ps1 -Brand pyro -Slug lambo-sto` creates `videos\pyro\<date>-lambo-sto\` with `showcase\`, `short\`, `thumbnail\`, an empty `raw\` and `brief.md`. The brand's colours, logo and colour grade are already applied.
2. **Capture and hand over.** Put clips and screenshots in `raw\`, music in `raw\music\`, and fill in `brief.md`, including its **Delivery** block (platform, full width or letterbox, resolution, length, music, end card). See the capture guide below. Also add:
   - `refs\`: two to four videos (or screenshots) whose editing you want this video to feel like, with a line each in `brief.md` on what you like about them. These matter more than any written instruction. They are studied only, never shown in the video.
   - `sfx\` (optional): your licensed sound-effect packs (whooshes, risers, impacts). A bigger library gives less repetitive sound.

   Keep `refs\` and `sfx\` beside `raw\`, not inside it: ingest treats everything in `raw\` as product footage.
3. **Ingest.** `.\scripts\ingest.ps1 -Path videos\pyro\<drop>` does the following:
   - Converts every clip to a constant 60 fps (`-Fps 30` for 30), with a keyframe every half second and at most 1440p. Edits are frame-accurate and previews stay smooth.
   - Finds the shots inside each clip and makes a timestamped contact sheet per clip, plus one for the screenshots, in `media\sheets\`.
   - Writes `media\index.json`, which lists every clip, its shots, screenshot and music file.
   - Links the media into each format's `assets\footage\` and `assets\audio\`. These are hard links, so there are no extra copies on disk.

   Run it again after adding files: only new or changed files are processed. `-Force` redoes everything.

   Then Claude finds each clip's **clean range**: `freezedetect` and `blackdetect` on every clip, and its first and last two seconds checked at full size for loading spinners, recording toasts, overlays and baked-in edits. The ranges go in `EDIT.md`, and no shot is cut outside them.
4. **Study the references.** Claude measures the `refs\` videos and writes the style sheet at the top of `EDIT.md` (see [Deciding what a video needs](#deciding-what-a-video-needs)). This decides which tools this video uses; nothing is on by default.

   **Five-pillar review (new drops only).** Claude runs [`/five-pillar-review`](../.claude/skills/five-pillar-review/SKILL.md): a report on the footage across workflow, cuts and pacing, audio, colour and visual polish, then a private preview page with a 15-20 s sample audio mix around the drop and colour and polish stills. You approve or change them before the beat table is written.
5. **Beat table.** Claude reads the contact sheets, the brief and the style sheet, and writes the beat table in `EDIT.md`: every row is locked to a beat or bar of the music, with one hero moment, the shot, speed, camera move, transition and sound. Transitions, effects, colour fixes and sounds are picked from `library\` first, by their status (approved, not perfect, rejected); anything new is added there once approved. Before the build:
   - **You pick the transitions** from the numbered preview menu (`library\transitions\custom\menu\` plus new candidates from the references).
   - **Each hero transition names its reference** (a tutorial or reference clip and its timestamp) and is built to follow it, not from memory.
   - **The beat map** lists the song's sections, drops and fills, and puts every cut and every camera move's surge or landing on the grid.
   - **You approve one graded still per scene**, graded from the footage's own colours, before the whole video is graded.

   Claude then asks you its open questions (for example which shot should carry the drop). Most problems are cheapest to fix here, before anything is built. You approve or change it.
6. **Build.** Claude builds each format from `EDIT.md` (see the editing toolbox below). Preview with `cd <format>` then `npm run dev`. You can change any text or timing there.
7. **Self-check.** Before you see anything, Claude snapshots one still per beat, puts them next to matching reference stills, and fixes what fails the [self-check list](#self-check-list) and [`claude-lessons/GATE.md`](../claude-lessons/GATE.md): every transition and matte frame at full size, each hero transition side by side with its reference, sharpness per shot against the source, cuts and moves on the beat. Stills can't show how motion feels, so easing, speed and flow are judged by you in the preview.
8. **Render.** `.\scripts\render.ps1 -Path videos\pyro\<drop> -WithBumpers` writes `renders\pyro\<drop>\`. Run `.\scripts\render.ps1 -Bumpers -Brand pyro` once per brand first. Every iteration renders at **1080p** while changes are still being made; the 4K (or any larger) master is rendered only after you approve the final version and ask for it.
9. **Check.** `.\scripts\qc.ps1 -Path renders\pyro\<drop>`. Errors (wrong size or codec, a Short over 3 minutes, a thumbnail over 2 MB) must be fixed. Warnings (black, frozen or silent stretches, loudness off target) are reviewed, since some are intentional. Then watch the video: automated checks miss most visual problems.
10. **Your notes.** Watch it and give a score plus notes in plain words with the time: "0:12 too fast, can't see the wheels", "0:20-0:25 looks like a slideshow". Claude logs each round in `docs\ITERATIONS.md`, logs each correction in `claude-lessons\log\` (what was wrong and why), promotes any repeat to `claude-lessons\MISTAKES.md`, updates the library status of what the notes touched, and changes only what the notes name. Each version keeps its own project folder, so any earlier one can be re-rendered. After each round, `.\scripts\cleanup.ps1 -Path videos\pyro\<drop> -Apply` deletes preview stills and throwaway renders (test renders, frame grabs and comparisons go in `renders\<brand>\<drop>\iteration-N\_temp\`), and Claude empties its own scratchpad of frames and intermediate videos. Once the video is approved, copy any new transition previews from `choices\` into `library\transitions\custom\menu\`, then add `-Final` to also delete older iterations' renders and `choices\`. Run it without `-Apply` first to see what it removes.
11. **Upload.** `showcase-full.mp4` goes to YouTube, `short.mp4` to Shorts, TikTok and Reels, and `thumbnail.png` is the YouTube thumbnail.
12. **Release.** Claude tags the approved video `<brand>/<slug>/vX.Y.Z` with the [`release` skill](../.claude/skills/release/SKILL.md) and publishes it on GitHub with the 1080p share copy. The first release is `1.0.0`, a small fix `1.0.1`, a re-edit `1.1.0`, a new cut `2.0.0`.

Use a fresh Claude chat for each drop: long chats cost far more, because the whole conversation is re-read on every step. `EDIT.md`, `docs\ITERATIONS.md` and Claude's memory carry what was learned.

## Deciding what a video needs

There is no fixed recipe. Each drop's style comes from three things, in this order:

1. **The references** in `refs\`. Claude measures them and writes the numbers down before choosing any effect:
   - Pacing: average shot length, and how it changes through the song (build, drop, outro); cuts per bar.
   - Motion: how much slow motion and speed ramps, how often the camera moves, punches, whips or shakes.
   - Picture: black level, contrast, saturation, white balance, sharpness, grain, bloom. Measured with ffmpeg (`signalstats`) on matching stills, not guessed.
   - Transitions and effects: which ones appear and how often (hard cuts, flashes, dips, light leaks).
   - Text: how much, how big, when.
   - Sound: hits, whooshes and risers, and on what they land.
2. **The footage.** What the capture allows: resolution and frame rate (30 fps footage can't go below 0.8x without stutter; 720p can't take big punch-ins), day or night, and which features the product has.
3. **Your past notes** in `docs\ITERATIONS.md`. A note overrides the references when they conflict.

Rules for using them:

- **Every effect needs a reason** from the style sheet. If no reference does it, leave it out. Adding more is not adding quality: over-strong grades and busy effects have scored lowest so far.
- **Describe the behaviour, not the layers.** Beats are written as what the viewer feels and sees ("the car slams through frame, a white hit on the drop"), and Claude chooses the layers.
- **One hero per beat.** One thing to look at; everything else is darker, softer or still. Any text shows once, big enough to read on a phone in a second.
- **Everything lands on a timing signal.** Cuts, hits and text land on beats from `npx hyperframes beats` (or on spoken words when there is a voiceover).
- **Filmed, not animated** only when the references look that way: slight handheld drift, motion blur on fast moves, grain, a soft glow.
- **When the references don't settle a choice**, Claude makes two short versions of that moment (for example calm and loud) and you pick one.

## Self-check list

For each beat's still, before you see the video:

- Is there one clear hero, and is the product fully in frame and sharp?
- Is any text readable in a second, inside the safe areas, and shown only once?
- Does the picture match the reference stills (blacks, whites, colour), without glaring whites or crushed shadows?
- Are there edges, black corners, clipped glows or watermarks showing after a punch, shake or move?
- Does any beat repeat a shot or treatment already used, so it starts to feel like a slideshow?
- Does every hit, flash and cut sit on its beat in the timeline, and does every camera move surge or land on one?
- Was every transition and matte frame checked at full resolution, not from a preview or contact sheet?
- Is every shot inside its clip's clean range (no spinner, toast, frozen frame or baked-in edit)?
- Is every shot as sharp as its source (no zoom past 115 % on 1080p, one resample in the chain)?

The full gate, with the reasons behind each check, is [`claude-lessons/GATE.md`](../claude-lessons/GATE.md).

## EDIT.md

One file per drop, written before the build:

```markdown
# Edit: <product>

Music: media/music/<id>.mp3 (licence: ...) · Frame rate: 60 · Engine sound: under music

## Style sheet
| What | References measure | This video |
| ---- | ------------------ | ---------- |
| Average shot length | build 1.9 s, drop 0.5 s | same |
| Picture | true-to-life colour, neutral white, light contrast | clean grade, no grain |
| Effects | white flash on drops only, no glitch | flash on bar 10 only |
| Text | title only | title + end credit |

Open questions: which shot carries the drop?

## Showcase (16:9)
| # | Bar / time | Hero (what the viewer sees and feels) | Clip | In-Out | Speed | Move | Transition in | Sound | Text |
| - | ---------- | ------------------------------------- | ---- | ------ | ----- | ---- | ------------- | ----- | ---- |
| 1 | bar 0, 0:00-0:03 | the car's face, glowing in the dark | front-34-day | 2.0-5.0 | 1x | slow push | cut on beat | riser | title |
| 2 | bar 2, 0:03-0:05 | the car rolls past, slow and heavy | rolling-pass | 0.5-3.5 | 0.6x | pan left | push left | whoosh | - |

## Short (9:16)
...

## Thumbnail
Still: hero-shot · Cutout: yes · Title: LAMBO / ADDON
```

## Editing toolbox

| Effect | How it is done |
| --- | --- |
| Trim | `data-media-start` and `data-duration` on the `<video>`; no new file is cut |
| Slow motion, speed-up | `data-playback-rate` (0.1 to 10). For speed ramps, chain segments of the same clip at different rates, or use the registry's `beat-freeze-cut` block (ramp plus freeze-frame hit) |
| Cut on the beat | `npx hyperframes beats --json` gives the beat times; cuts snap to them |
| Transitions | From `library\transitions\` (`stock\` and `custom\`) first, then registry blocks: `transitions-push`, `-scale`, `-radial`, `-dissolve`, `glitch` and more |
| Camera moves | Punch-ins and pans animate a wrapper around the clip with GSAP transforms |
| 9:16 Short | The same clips fill a 1080x1920 frame and are panned with transforms to keep the car in frame |
| Colour | The brand look (`brands\<id>\look.json`) goes on every clip; individual shots are fixed with `media-treatment --analyze`, such as dark interiors or night shots |
| Effects | `media-treatment` adds bloom (headlights, neons), chromatic aberration, glitch and film artifacts; registry overlays add light leaks, flashes and HUD frames |
| Graphics | Template scenes (hero title, feature callouts, specs panel, outro CTA) plus registry blocks such as `mk-progress-stat` (count-up stats) and `lt-*` lower thirds |
| Text behind the car | Cut the car out of the frame (`remove-background`) and layer the text between the background and the cutout. The car itself is not changed, so rule 1 holds |
| Thumbnail | The best screenshot, or a frame grabbed from a clip, with the car cut out (`remove-background`), the brand title and the logo |
| Sound | Music as `<audio id="music">`. Engine sound comes from unmuting the clip (`data-has-audio="true"`) under the music. Sound effects from the drop's `sfx\` packs go on whatever lands (cuts, hits, doors, flashes), each on its exact frame, varied so the same whoosh doesn't repeat. Sound is done last, once the picture is approved. The mix is normalised to -14 LUFS |

## Capture guide (Rockstar Editor)

**Settings**

- Turn the radio off (licensed music gets claimed) and hide the HUD.
- Export at the highest quality and 60 fps. Record at 1440p if your PC allows; the extra pixels make zooms sharp.
- Keep camera moves slow and steady, and the product near the centre, so the Short can be reframed from the same footage.
- Record 5 to 10 seconds per shot, and a little extra before and after the action.
- Name files by what they show, for example `front-34-day.mp4` or `interior-night.mp4`.

**Cars**: front three-quarter hero shot, slow orbit or walkaround, rolling shots alongside, low passes, driving away, details (wheels, lights, badges, exhaust, interior), every livery, and a night shot with the lights on.

**Maps / MLOs**: exterior establishing shot from high up, the entrance, a slow walk through each room, details, and day plus night.

**Props**: slow orbit close-up, the prop placed in a real scene, a player next to it for scale, and every variant.

**Screenshots** for thumbnails: pause in Rockstar Editor and capture, or use NVIDIA Ansel for super-resolution shots. Use a clean background and the product filling the frame.

## Deliverables

| File | Where | Spec |
| --- | --- | --- |
| `showcase-full.mp4` | YouTube | 1920x1080 (or 1440p/4K), H.264, intro, showcase and end screen |
| `short.mp4` | Shorts, TikTok, Reels | 1080x1920, H.264, 3 minutes or less |
| `thumbnail.png` | YouTube thumbnail | 1280x720, under 2 MB, bottom-right corner kept clear for the timestamp |

## Not used, and why

Our process is adapted from an agency workflow for web apps and art. These parts don't apply to FiveM product videos:

- **Museum and archive research**: all visuals are your own captures.
- **Three-source fact checks**: replaced by the spec check against `brief.md`.
- **Live web UI capture**: there is no web UI to show.
- **AI-generated scenes around the product**: possible later for thumbnail backgrounds only. Never for the product, by rule 1.
- **After Effects and Remotion**: HyperFrames covers the work. Blender may come back for prop turntables.
