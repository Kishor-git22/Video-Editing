# EDIT: How compound interest works (Short/Reel)

Explainer, not a footage drop: there are no clips, so G4 (clean ranges), G7 (footage grade) and G8 (footage transitions) are N/A. The style follows "What if the Sun disappeared?" v6, which was approved: paper collage, torn-paper wipes, red marker annotations, Playfair headlines, caption chips.

## User's choices

- Music: (to be picked from the options page)
- Style stills: (to be approved)

## Narration

Chatterbox 0.1.7 with the Kokoro af_heart reference, one take per paragraph. Whisper small.en heard every take word for word (score 1.000 on the first take for all 7). Timings come from `tools/voice.py` (`E:\tts\wtv-ci\timing.json`). Total **47.4 s**.

| # | Start (s) | Line |
| --- | --- | --- |
| 1 | 0.20 | One lakh rupees. / Twenty years. / Ten percent a year. / You could end up with three lakh... / or six lakh seventy-two thousand. / Same money. / Same rate. |
| 2 | 10.03 | The difference is compound interest. / Simple interest only pays you / on what you put in. |
| 3 | 15.40 | Compound interest also pays you / on the interest you've already earned. / Growth, on top of growth. |
| 4 | 21.20 | In year one, you earn ten thousand. / By year twenty, / a single year adds over sixty thousand. |
| 5 | 27.34 | A shortcut: / divide seventy-two by the rate. / At nine percent, / money doubles in about eight years. |
| 6 | 33.57 | But it works both ways. / Credit card interest is charged daily, / and unpaid interest gets charged interest too. / That's how debt snowballs. |
| 7 | 41.90 | So start early, / and clear what you owe. / Time does the heavy lifting. |

## Word-to-picture table

Each picture lands about 0.2 s before its word. Real objects are photos (public domain or CC0, listed in `CREDITS.md`). Only the numbers, curves and blocks are drawn, because they have no photo.

| Word (time) | Picture |
| --- | --- |
| "One lakh rupees" (0.2) | Real Indian rupee banknotes, cut out; headline **₹1,00,000** |
| "Twenty years" (1.7) | Real wall calendar; marker writes **20 YEARS** |
| "Ten percent a year" (2.9) | Big **10%** stamp, a red circle round it |
| "three lakh" (4.3) | A flat, straight line drawn up to **₹3,00,000** |
| "six lakh seventy-two thousand" (5.7) | A second, curved line shoots past it to **₹6,72,750** |
| "Same money. Same rate." (8.0) | The two end numbers side by side: = money, = rate, ≠ result |
| "compound interest" (10.0) | Headline **COMPOUND INTEREST** on a torn strip |
| "Simple interest ... what you put in" (12.6) | Equal paper blocks rise one per year, all the same size (no public-domain or CC0 piggy bank photo exists) |
| "interest you've already earned" (17.1) | Each new block sits on the last one and is a bit bigger |
| "Growth, on top of growth" (19.3) | Real coin stacks stand up behind the yellow bars; red yarn runs over the bar tops |
| "year one ... ten thousand" (21.2) | Small block **YEAR 1: ₹10,000** |
| "year twenty ... over sixty thousand" (23.8) | Tall block **YEAR 20: ₹61,159** |
| "divide seventy-two by the rate" (28.4) | Marker equation **72 ÷ rate = years to double** |
| "At nine percent ... eight years" (30.2) | **72 ÷ 9 = 8**; real calendar, 8 years circled, the pile doubles (×2) |
| "both ways" (33.6) | The curve flips from green-ink to red |
| "Credit card ... charged daily" (35.1) | A plain credit card made in the set (every real card photo shows a bank brand); strip CHARGED DAILY |
| "unpaid interest gets charged interest too" (36.7) | Red blocks stacking on red blocks |
| "debt snowballs" (39.9) | Real snowball photo, growing |
| "start early" (41.9) | Real sprout growing in sand (photo) |
| "clear what you owe" (42.7) | Credit card stamped **PAID** |
| "Time does the heavy lifting" (44.8) | Real hourglass; final line **TIME DOES THE HEAVY LIFTING** |
| Always | Small line **Education, not investment advice.** |

## Sound

- Music bed under the voice, picked by the user (public-domain recordings).
- The Sun video's CC0 effects: a whoosh on each scene cut, a paper tear on torn strips, a rustle when cut-outs land.

## Checks before showing (from GATE.md)

- G1: every frame of every wipe looked at full size.
- G5: N/A (no footage). Image sharpness is checked by eye at full size instead: no cut-out shown above its source size.
- G6: cuts follow the narration's word stamps rather than a beat grid; music sits under the voice.
- G9: Short/Reel format, end frame holds the payoff line.
- G10: GPU encode (h264_vulkan).
- G12: every frame compared with the PNG source (PSNR in YUV, worst at least 38 dB).

## Build, iteration 0 (2026-12-19)

- Built in `explainer/` from `templates/explainer-vox-9x16`: one paper desk with seven stations, and the camera travels between them in stop-motion steps (lessons L7, L8). Captions come from `tools/make-captions.js`.
- Waiting on the user, before any render: the music pick (M1, M2, M4 or M5) and approval of one still per scene, on the private preview page.
- Sound plan, made with earshot: a paper slap on each label, an airy whoosh on each camera trip, a marker stroke on each highlighter.
