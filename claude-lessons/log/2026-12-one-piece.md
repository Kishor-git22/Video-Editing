# Kick Store "ONE PIECE": corrections

Drop `videos/kickstore/2026-12-20-one-piece/`. Mistake ids: [MISTAKES.md](../MISTAKES.md).

| Round | The user said | What was wrong | Root cause | Id | Fixed by |
| --- | --- | --- | --- | --- | --- |
| Brief | "I need transitions and edit to be unique, trending and advanced ones, not basic things" | A direction for v1, not a fault yet | The same note came up on AMG One | M8 | Every transition in v1 is built for this car from its own parts (poster, swords, gear lever, wheel, door); none is a preset |
| v1 first render (self) | — | Glass drops had a hazy edge; the swinging door hid the next shot | Judged from single stills before the whole move was rendered | M1 | Fewer drops, thin rim, short shutter; the door swings away from the camera |
| v1 second render (self) | — | The ink match left a hard strip of the old shot at the right edge on frames 676-677 (0:22.5) | The first fix only ended the camera move earlier, and was checked on stills either side of the bad frames | M1 | The new shot fills past its own edge and feathers out; every frame of the three re-rendered transitions checked in the finished file |
| v1 encodes (self) | — | The GPU encoder corrupted single chunks several times (10 to 16 dB) | Known h264_vulkan fault | M11 | Every frame compared with its raw frame; bad chunks encoded again until clean |
| v1 | "I don't like these transitions": the 1st, 0:12, 0:15, 0:17, 0:19, 0:35; "these are basic things", do custom ones | Glass, fluted, dial, slit-scan, door and slices read as basic | They were filters and wipes over two flat shots. Custom code does not make a transition look custom; nothing on screen was an object from the theme | M8 | Six 3D scenes built from One Piece and the car: poster storm, manga page, tornado, trading card, painted ゾロ, setup turntable |
| v1 | 0:35 to 0:37: "what is it about, it's just a bug" | Strips of 11 different spoilers stitched on one car | A picture stitched from variants looks like a broken frame, whatever the intent | M1 | Idea dropped; every setup stays a whole picture on the turntable |
| v1 | ONE PIECE is "overlaid" in places and not in others, "like a bug" | The roof covered only P, I and E | Text behind an object works only if the overlap looks deliberate; checked as a matte, not read as a word | M1 | The word sits whole on the wet road below the car |
| v2 stills (self) | — | Blank paper backs hid the poster landing, card spun too fast, ゾロ unclear, turntable blurred, gray page back, hollow paint drops | First pass of each scene | M1 | Fixed before the full render; every frame of the six scenes then viewed in strips |
