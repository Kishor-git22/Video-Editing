# Edit: KICK STORE, THRØNE film

60 s, 1920 x 1080, 30 fps, 2.39 bars. Built in EffectCraft: `film/effectcraft/film.jsx`.

## Cleaning the captures

| Problem | Where | Fix |
|---|---|---|
| fps counter, FiveM tag | top, down to y 36 | behind the 138 px bars |
| "29 mod packs loaded" | bottom left, from y 1050 | behind the bars |
| Mic icons | bottom right, from y 1020 | behind the bars |
| NVIDIA "recording has started" and its green bar | top right, gone by 6.97 s at the latest | every clip starts at 7.15 s |
| NVIDIA panel | left, first frame measured per clip | every clip ends 0.1 s before it (`prep.js`) |
| Game sound | | dropped |

The bars mean footage stays at 100% with no zoom, except where noted below. Clips: `prep.js` writes all-intra copies to `media/clips/`, each frame checked (worst 47.4 dB). Clip time 0 is source 7.15 s.

## Music map

Max Brhon - Cyberpunk [NCS Release], 110 BPM, from track 39.313 s. A beat is 16.3636 frames; beat n is frame `n * 16.3636`. Build beats 0-24, drop on beat 24 (13.09 s), break from beat 92, end screen on beat 96 (52.36 s), fade from 56 s.

## Timeline

| Beats | What | Clips | Transition |
|---|---|---|---|
| 0-6 | Empty street, the car tears through on beat 4 | 08 | |
| 6-12 | Drives away, title | 07 | cut |
| 12-20 | Liveries, one every 2 beats | 05, 02, 03, 09 | speed surge and whips, zoom through |
| 20-24 | Front view, then a dive through the THRØNE plate | 10 | plate zoom onto the drop |
| 24-48 | Night, smoke, doors, quick cuts | 20, 18, 19, 03, 11, 06, 05, 09 | zoom hit, whips, beat punches |
| 48-52 | ANIMATION OFF | 13 | |
| 52-58 | DYNAMIC ANIMATION | 14 | light scan across the car |
| 58-64 | GLOW LIGHTS | 15 | light scan across the car |
| 64-72 | The three modes in turn, one per beat | 13, 14, 15 | hard cuts on the same picture |
| 72-76 | RED LINE OFF | 17 | |
| 76-80 | RED LINE ON | 16 | red scan down the car |
| 80-84 | Close on the rear, off and on per beat | 17, 16 | hard cuts |
| 84-88 | Side by side, a divider gliding across the car | 16, 17 | |
| 88-96 | The break | 11, 04 | |
| 96-110 | End screen | `renders/kickstore/bumpers/endscreen.mp4` | |

## Decisions

- **No cut-outs.** Clips 13-15 and 16-17 come from a camera that never moves and line up to within 8 px (measured). Offsets: 14 (+2, -2), 15 (+8, -2), 17 (0, +4). The scans and the divider reveal one real clip over another, so nothing can fringe the way the Geisha swap did.
- **Zoom on the comparison shots only.** The car is small in clips 13-15, so they run at 150-159%, the red line shots at 120%, and the rear close-up at 175-187%. These are the softest shots in the film, accepted so the difference can be seen.
- **Type:** Inter. Labels sit in the bars, off the car.
- **End screen:** the generic design. KICK STORE as text, no link, until a logo and link are supplied.

## Audio

`mix.js` measures each effect's peak and lands it on its beat, then sets the mix to -14 LUFS. Music from NCS (`raw/music/credit.txt`), effects CC0 (`media/sfx/sfx-credits.txt`).

## Build

1. `node prep.js`
2. `effectcraft-cli --gpu --empty script film.jsx --save-as film.ecproj`
3. `bash render-gpu.sh film.ecproj Film <frames dir> <video.mp4> 30`
4. `node mix.js <video.mp4> <out.mp4>`
