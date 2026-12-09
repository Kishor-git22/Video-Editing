# Kick Store "Mercedes-AMG One Superman edition": corrections

Drop `videos/kickstore/2026-12-08-amg-one-superman/`. Mistake ids: [MISTAKES.md](../MISTAKES.md).

| Round | The user said | What was wrong | Root cause | Id | Fixed by |
| --- | --- | --- | --- | --- | --- |
| v1 | "do you remember to edit the start and end of non function clips in seconds?"; "make the un functional of starting and ending of each clips" | NVIDIA green bar at 0:12.8 (shot-01 at 6.8 s), editor icons at 0:41.6 (livery-2 at 7.0 s), the NVIDIA panel at 0:50.2-0:52.4 (shot-06 from 15.9 s) | Clean ranges came from the dark-box detector, which missed the panel on a dark clip; THRØNE's 7.15 s start rule was not applied to every clip; clip ends were not looked at by eye | M4 (repeat) | v2: both ends of every clip measured at full size every 0.1 s; nothing before 7.15 s unless measured clean; the build refuses shots outside the new ranges |
| v2 (own QC, before showing) | - | The NVIDIA panel faded in on the last frame of shot-02 (0:18.9), inside the range measured on the raw capture | RIFE in-betweens blend from the next real frame, so overlays ghost in up to 0.9 s early in the smoothed clip; ranges were measured on the raw file, not the file the film plays | M4 | Ranges re-measured on `media/clips4k`; five ends moved earlier |
| v1 | "make each video to be finished" (confirmed: each shot plays its move fully) | Shots cut mid-move to fit the beat grid | Shot lengths set by the beat grid, not by the camera move | M6 | v2 one shot per move, cut on the track's hits, speeds 0.74-1x |
| v1 | "I don't like the superman music"; claim screenshots: "no copyright" means no Content ID claim or region block | An NCS track (Content ID registered) | "NCS" read as the NCS channel; claim risk not checked | M9 | v2 Kevin MacLeod - Strength of the Titans (CC BY 4.0, no Content ID), picked by the user from five |
