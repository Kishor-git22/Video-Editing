# Lessons

Rules for the WhyThoVerse explainer build. Read this before planning an explainer.

- **Status:**
  - **Candidate:** seen in one reference.
  - **Confirmed:** seen in two or more, or the user said so.
  - **Held / Failed:** after the user's notes on a real video.
- **Evidence** names the breakdowns (and times) that show the rule.
- **Build** says how the repo does it.

| # | Lesson | Evidence | Build | Status |
| --- | --- | --- | --- | --- |
| L1 | One loud colour for every graphic, flat (no gradient or glow); red only for lines and marks | vox-eels-suitcases (title card, lower third, caption highlight); vox-vancouverism (chapter cards, year stamp); the user's collage reel (yellow circles) | `--accent` in `brands/whythoverse/brand.css`; the explainer template reads it for highlighter, strips and pop-ups | Confirmed |
| L2 | Highlight the spoken word in the caption with a box in the loud colour | vox-eels-suitcases (every caption) | WTV caption chips: add a per-word highlight timed from the Whisper word stamps | Candidate |
| L3 | A graphic insert makes one point and holds 1.5 to 4 s, then cuts away | vox-vancouverism (shots 108 to 113, ~410 to 425 s) | One scene per point in `templates/explainer-vox-9x16`; plan its length in the beat table from the narration line | Candidate |
| L4 | Show the structure with numbered chapter cards ("3 turning points", then "1.", "2.", "3.") | vox-vancouverism (~150 to 300 s) | A `strip()` or headline card per chapter in the explainer template | Candidate |
| L5 | Between unrelated pictures, a hard cut (measured: 135 of 140 Vancouverism cuts and all 20 eels cuts are hard; 5 are gradual); the motion lives inside the shot (slow push-in on a mounted print). No wipe on every cut | vox-vancouverism (cut-037, cut-108 strips; cut-type column) | Camera move with `aim()` over the scene; the torn-paper wipe only for chapter changes. Within one desk, see L8 | Confirmed |
| L6 | Real thing, not a symbol: archive photos, clippings and evidence photos carry the nouns; drawings only for numbers and maps | vox-vancouverism (clipping, engraving, mounted photos); vox-eels-suitcases (evidence photos); the user's note on WTV-5 v4 | `photo()`/`cutout()` with a public-domain or CC0 image; see the literal-visuals rule | Confirmed |
| L7 | Stop motion for paper, and for the camera when it moves fast (about 4 frames a pose); slow camera drifts stay smooth | user-ref-tabletop-reel (18.15 to 18.69 s: four 4-frame camera poses); upstream `/vox` kit (paper at 12 poses a second) | `onTwos(t)` for paper; for a fast camera move, feed `aim()` a stepped time (`Math.floor(t * 7.5) / 7.5`) over that move only | Candidate |
| L8 | On one desk, travel instead of cutting: a continuous camera journey from object to object can carry 10 to 18 s | user-ref-tabletop-reel (takes of 18.2 s and 9.8 s, no cuts inside) | One scene with several objects and an `aim()` path through `keys()`; a cut only when the place changes | Candidate |
| L10 | Change the scene by tearing the paper: background and subject swaps as paper-tear wipes inside one continuous shot | user-ref-collage-reel (0 to 15.3 s); the approved Sun video v6 used torn-paper wipes too | A torn-edge mask sheet swept across the frame in the scene (stop motion), or the registry wipe already approved for WTV | Confirmed |
| L11 | Big type behind the subject: the headline or wordmark sits in a layer behind the cut-out, partly covered | user-ref-collage-reel (Vox wordmark behind the building and the engraved hand) | Stand the headline card behind the cut-out (lower z) so the object overlaps its letters | Candidate |
| L9 | Hard window light with moving shafts and shadows sells "real paper" more than texture overlays | user-ref-tabletop-reel (light sweeps across the clippings) | Template `lamp()`/`moveLamp()` with a narrow key and moving direction; no grain or paper overlay on top as a substitute | Candidate |

## Gaps

- The two measured Vox videos are not full paper-collage animations; the two user reels are the best collage references, and both are now studied.
- Sound: every loudness jump in all four references was checked against Whisper word starts. Most are the voice starting a phrase, so the references say little about designed sound hits. A score-only collage reference would fill that gap.
- L7 needs a frame count for paper moves (poses a second, overshoot) from a collage reference before it is confirmed.
