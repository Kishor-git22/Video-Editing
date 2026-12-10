# Kick Store "Mercedes-AMG One, Superman edition": corrections

Drop `videos/kickstore/2026-12-08-amg-one-superman/`. Mistake ids: [MISTAKES.md](../MISTAKES.md).

| Round | The user said | What was wrong | Root cause | Id | Fixed by |
| --- | --- | --- | --- | --- | --- |
| v1 | Capture junk at 0:12.8, 0:41.6, 0:50.2-0:52.4; trim both ends of every clip | NVIDIA green bar, editor icons, NVIDIA panel on screen | Clean ranges not measured on the smoothed clips | M4 | v2 clean ranges measured every 0.1 s on the smoothed clips; then the user trimmed every clip by hand (v3) |
| v1 | No Superhero music; claim-free music | Music picked by Claude | Music not chosen by the user | M9 | v2: Strength of the Titans, picked by the user |
| v3 | "0:20 the wheel animation is not perfect: the clip in the wheel does not align with the wheel's outer part" | The hole was a 340 px circle; the rim is an ellipse (about 396 x 326 px, tilted about -30 deg) that changes as the camera moves | The rim recipe's measurements (hub track, rim size) came from the old long capture and a hand-picked circle; v3 re-timed them to the trimmed clip without measuring the new file | M2, M3 | v4: `measure-rim.js` fits the rim's real ellipse on every frame of the clip in use; hole and rolling rim follow it |
| v3 | "0:22 we can see an outer ring above the wheel" | After the seat, the hole matte and the motion-blurred rim layer stayed on, and their soft edges left a dark ring | The transition's layers were left running after the move ended | M1 | v4: two frames after the seat a clean copy of the shot takes over, with no hole or rim layer |
| v3 | "I need the three liveries in parallel view, 1, 2, 3" | One by one, then side by side | Layout choice not asked | M9 | v4: side by side from the first livery hit, panels arriving on the three hits |
| v3 (self) | — | The rim was seen at full size in the v3 gate and passed because THRØNE had accepted the recipe | "Accepted in another video" was treated as "correct here" | M3 | G1/G3: a recipe passes only on this clip's frames; re-measure its data whenever the clip changes |
