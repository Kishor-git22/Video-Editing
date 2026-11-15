# Whey Doctor "No Regrets": corrections

Drop `videos/wheydoctor/2026-11-08-no-regrets/` (Instagram Reel). 3 versions; v3 waits for the user's pick. Mistake ids: [MISTAKES.md](../MISTAKES.md).

| Round | The user said | What was wrong | Root cause | Id | Fixed by |
| --- | --- | --- | --- | --- | --- |
| v1 | "The colour correction needs to be reworked as per the colour of the video; don't plainly copy the reference" | The grade matched the reference's numbers, not our store | Graded from someone else's footage before showing a still | M7 | v2 grades from the store's own colours (amber walls, blue shirt, charcoal wall), takes balanced first |
| v1 | "There is a quality loss… the clarity is missing" | Sharpness more than halved | My 132 % zoom and tilt, not the iPhone | M5 | v2 at 2K, no zoom or tilt: 3.9× sharper on the same shot |
| v1 | "Try all the clips… at least 4 different outputs" | One edit from a subset of clips | Clip choice not shown to the user | M8 | v3: four edits plus two of Claude's own ideas |
| v2 | "The zoom should be aligned with the sound beat" (0:05-0:10) | A steady pull-back drifted against the music | Only cuts were put on beats, not the move | M6 | v3: the pull-back surges on each kick |
| v2 | A hue shift looked fine small | -22° turned the shirt green at full size | Judged on a small preview | M1 | Full-size checks of every grade |
| Assets | "Please use my GPU rather than CPU" | Background removal ran on the CPU | CUDA path not set up | M10 | GPU batches |
