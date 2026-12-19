# Style study: Vox-style explainers

A library for studying great Vox-style explainers and turning what they do into rules the WhyThoVerse build can reuse. It holds links, measured breakdowns and lessons. **Video files never go in git**: downloads, stills and cut strips live in `renders/_style-study/vox/<id>/` (git-ignored). Each reference is studied privately, for its style only, and never re-published.

| File | What it holds |
| --- | --- |
| `refs.md` | Every reference: link, format, why it is worth studying, status |
| `breakdowns/<id>.md` | One reference, frame by frame: shot timing, cuts, type, colour, motion, sound cues |
| `lessons.md` | Rules that held across references, each with its evidence and how the build applies it |

## The loop

1. **Pick.** Add the link to `refs.md` with one line on why it is worth studying. Prefer 9:16 Shorts (WTV's format) and the user's own reference reels.
2. **Measure.** Run `.\scripts\style-study.ps1 -Url <link> -Id <id>`. It downloads the video into `renders/`, decodes on the GPU, finds the cuts, saves a still per shot, a contact sheet and a 0.5 s frame strip around every cut, samples six colours per shot and lists loudness jumps as sound-cue candidates. It writes `breakdowns/<id>.md` with those numbers filled in.
3. **Watch.** Open the contact sheet and the cut strips. Fill the empty columns: what the picture is, how the cut is made, the type, and the motion. Step through frames for anything that moves. For the timing and easing of a move, use the frame method below.
4. **Hear.** For each sound cue, say what it is and what lands on screen with it. Note what gets no sound at all.
5. **Distil.** Write the breakdown's "Lessons for the build". A lesson moves to `lessons.md` once it holds in two or more references (or the user says so), with the breakdowns that show it.
6. **Use.** Before planning an explainer, read `lessons.md`. Each lesson names how the build does it (a `templates/explainer-vox-9x16` helper, a GSAP ease, a sound from `library/sounds` or earshot). After the user's notes, mark which lessons held and which did not.

## Filling the columns

The study tools are in `library/style-study/tools/`:

- **`words.py`:** Whisper word start times for a reference (`words.json` beside its download). Run it with a Python that has torch and transformers, e.g. `E:\tts\chatterbox\Scripts\python.exe -I library/style-study/tools/words.py renders/_style-study/vox/<id>/source.mp4`.
- **`annotate.js`:** fills every empty measurable cell. It reads frame changes on the GPU to fill "Cut in" (hard or gradual) and "Motion" (still, slow, moving or fast). It fills a sound cue's "What it is" (voice on a word start, or not) and its "On screen" shot. Run `node library/style-study/tools/annotate.js <id>`.
- **`fill-shots.js`:** writes hand notes into the empty "Picture" and "Type" cells from a small JSON file.

All three leave filled cells alone, so hand-written notes are never overwritten.

## What the numbers miss

- **Stepped camera moves:** the scene detector reads a fast move in stop-motion steps as several short cuts (see `user-ref-tabletop-reel`, shots 02 to 05). Check every shot under ~0.3 s against its cut strip.
- **Speech:** under narration, most loudness jumps are the voice starting a phrase. Label the real hits by ear.
- **Rotation:** some reels are stored sideways with no rotation flag. The stills come out turned; read them rotated.
- **Colour:** the six colours are sampled from one still in the middle of each shot. A shot that changes a lot needs a second still.

## Frame method for motion

This is the frames method from [reanimate](https://github.com/NiazMorshed2007/reanimate) (MIT, `skills/reanimate/references/analysis.md` at `3f7a55a2986a84ca2173e86ee9127eefe31d046d`), used here without installing it:

- **Start and duration:** find the first and the last frame where an element changes. `start = first / fps`, `duration = (last - first + 1) / fps`.
- **Easing:** at one third of the duration, how much of the distance is covered?
  - More than half: ease-out (`power2.out`/`expo.out`).
  - Under a quarter: ease-in.
  - Symmetric: ease-in-out.
  - Even steps: linear.
- **Overshoot:** if it goes past the end and comes back, it is back or a spring. Note the overshoot % and the settle time.
- **Stop motion:** if the element holds for 2 to 5 frames, then jumps, it moves "on twos" or slower. Count frames per pose (the template moves paper at 12 poses a second).

## Other references (not installed)

- [doorlessai/explainer-video](https://github.com/doorlessai/explainer-video) (MIT) at `47369c4ae24036b039a5edf14ee260b03a516355` has code-made style notes worth reading:
  - `styles/vox-halftone/STYLE.md`
  - `styles/teded-editorial-cutout/STYLE.md`
  - `styles/schooloflife-vintage-collage/STYLE.md`
  - `styles/magnates-corkboard/STYLE.md`
  - `styles/quote-highlighter-reel/STYLE.md`
- Read them as ideas. Any value taken from them still needs a measured reference in a breakdown.
