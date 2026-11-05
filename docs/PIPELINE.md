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

1. **Start the drop.** `.\scripts\new-video.ps1 -Brand pyro -Slug lambo-sto` creates `videos\pyro\<date>-lambo-sto\` with `showcase\`, `short\`, `thumbnail\`, an empty `raw\` and `brief.md`. The brand's colours, logo and colour grade are already applied.
2. **Capture and hand over.** Put clips and screenshots in `raw\`, music in `raw\music\`, and fill in `brief.md`. See the capture guide below.
3. **Ingest.** `.\scripts\ingest.ps1 -Path videos\pyro\<drop>` does the following:
   - Converts every clip to a constant 60 fps (`-Fps 30` for 30), with a keyframe every half second and at most 1440p. Edits are frame-accurate and previews stay smooth.
   - Finds the shots inside each clip and makes a timestamped contact sheet per clip, plus one for the screenshots, in `media\sheets\`.
   - Writes `media\index.json`, which lists every clip, its shots, screenshot and music file.
   - Links the media into each format's `assets\footage\` and `assets\audio\`. These are hard links, so there are no extra copies on disk.

   Run it again after adding files: only new or changed files are processed. `-Force` redoes everything.
4. **Shot list.** Claude reads the contact sheets and the brief and writes `EDIT.md`: which shot plays when, at what speed, with which transition and graphic. You approve or change it.
5. **Build.** Claude builds each format from `EDIT.md` (see the editing toolbox below). Preview with `cd <format>` then `npm run dev`. You can change any text or timing there.
6. **Render.** `.\scripts\render.ps1 -Path videos\pyro\<drop> -WithBumpers` writes `renders\pyro\<drop>\`. Run `.\scripts\render.ps1 -Bumpers -Brand pyro` once per brand first.
7. **Check.** `.\scripts\qc.ps1 -Path renders\pyro\<drop>`. Errors (wrong size or codec, a Short over 3 minutes, a thumbnail over 2 MB) must be fixed. Warnings (black, frozen or silent stretches, loudness off target) are reviewed, since some are intentional. Then watch the video: automated checks miss most visual problems.
8. **Upload.** `showcase-full.mp4` goes to YouTube, `short.mp4` to Shorts, TikTok and Reels, and `thumbnail.png` is the YouTube thumbnail.

## EDIT.md

One file per drop, written before the build:

```markdown
# Edit: <product>

Music: media/music/<id>.mp3 (licence: ...) · Frame rate: 60 · Engine sound: under music

## Showcase (16:9)
| # | Time | Clip | In-Out | Speed | Transition in | Graphic | Notes |
| - | ---- | ---- | ------ | ----- | ------------- | ------- | ----- |
| 1 | 0:00-0:03 | front-34-day | 2.0-5.0 | 1x | cut on beat | hero title | hook shot |
| 2 | 0:03-0:05 | rolling-pass | 0.5-3.5 | 0.6x | push left | - | slow-mo pass |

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
| Transitions | Registry blocks: `transitions-push`, `-scale`, `-radial`, `-dissolve`, `glitch` and more |
| Camera moves | Punch-ins and pans animate a wrapper around the clip with GSAP transforms |
| 9:16 Short | The same clips fill a 1080x1920 frame and are panned with transforms to keep the car in frame |
| Colour | The brand look (`brands\<id>\look.json`) goes on every clip; individual shots are fixed with `media-treatment --analyze`, such as dark interiors or night shots |
| Effects | `media-treatment` adds bloom (headlights, neons), chromatic aberration, glitch and film artifacts; registry overlays add light leaks, flashes and HUD frames |
| Graphics | Template scenes (hero title, feature callouts, specs panel, outro CTA) plus registry blocks such as `mk-progress-stat` (count-up stats) and `lt-*` lower thirds |
| Thumbnail | The best screenshot, or a frame grabbed from a clip, with the car cut out (`remove-background`), the brand title and the logo |
| Sound | Music as `<audio id="music">`. Engine sound comes from unmuting the clip (`data-has-audio="true"`) under the music. Whooshes go on the transitions. The mix is normalised to -14 LUFS |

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
