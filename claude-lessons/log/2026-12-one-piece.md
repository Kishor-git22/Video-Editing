# Kick Store "ONE PIECE": corrections

Drop `videos/kickstore/2026-12-20-one-piece/`. Mistake ids: [MISTAKES.md](../MISTAKES.md).

| Round | The user said | What was wrong | Root cause | Id | Fixed by |
| --- | --- | --- | --- | --- | --- |
| Brief | "I need transitions and edit to be unique, trending and advanced ones, not basic things" | A direction for v1, not a fault yet | The same note came up on AMG One | M8 | Every transition in v1 is built for this car from its own parts (poster, swords, gear lever, wheel, door); none is a preset |
| v1 first render (self) | — | Glass drops had a hazy edge; the swinging door hid the next shot | Judged from single stills before the whole move was rendered | M1 | Fewer drops, thin rim, short shutter; the door swings away from the camera |
| v1 second render (self) | — | The ink match left a hard strip of the old shot at the right edge on frames 676-677 (0:22.5) | The first fix only ended the camera move earlier, and was checked on stills either side of the bad frames | M1 | The new shot fills past its own edge and feathers out; every frame of the three re-rendered transitions checked in the finished file |
| v1 encodes (self) | — | The GPU encoder corrupted single chunks several times (10 to 16 dB) | Known h264_vulkan fault | M11 | Every frame compared with its raw frame; bad chunks encoded again until clean |
