# Iterations

One entry per version shown to you: what changed, your score and notes, and what was learned. Claude reads this before every new version and every new drop. See [PIPELINE.md](PIPELINE.md) step 10.

## Scores

| Drop | Version | Project | Render | Score | Your notes |
| ---- | ------- | ------- | ------ | ----- | ---------- |
| pyro/2026-11-04-aventador-geisha | v1 | `showcase/` | `iteration-1/` | rejected | Corporate template: feature boxes, "01/03" counters, small sentences, empty end-screen cards. "Done by a 2 year old." |
| pyro/2026-11-04-aventador-geisha | v2 | `film/` | `iteration-2/` | ~20% | Right direction (preferred base). Wanted a "glassy, vibrant, contrast, sharp" picture. |
| pyro/2026-11-04-aventador-geisha | v3 | `film-v3/` | `iteration-3/` | under 10% | Colours too strong, too blue, whites glaring, over-sharpened. |
| pyro/2026-11-04-aventador-geisha | v4 | `film-v4/` | `iteration-4/` | 25% | Best so far: the clean, natural picture is the right direction. Pacing/cuts and shot choice/camera still off; feel = all four references. |
| pyro/2026-11-04-aventador-geisha | v5 | `film-v5/` | `iteration-5/` | 30% | Likes the cuts: holding the moving shots and cutting the still ones works. Next: transitions and sound effects, like the reference Short. |
| pyro/2026-11-04-aventador-geisha | v6 | `film-v6/` | `iteration-6/` | -100 | "This transition is very very bad." The brightness-key windows made the car look like an X-ray negative. Next: research how pros build transitions, rebuild them by hand in EffectCraft, and score them in a test reel first. |
| pyro/2026-11-04-aventador-geisha | v7 | `film-v7/effectcraft/film7.jsx` | `iteration-7/film-v7.mp4` | no score | "Only a few transitions, why no new ones?" and "when there is a beat the clip should be edited according to it, like my reference videos." (It had no sound in VS Code's player, which cannot play AAC; the file was fine.) |
| pyro/2026-11-04-aventador-geisha | v8 | `film-v8/effectcraft/film8.jsx` | `iteration-8/film-v8.mp4` | all good but one | "World swap on every beat" is "very worse"; every other transition "very good, I'm happy about it". Keep the source's BM and FiveM logos (top corners). Add an end screen like iteration 1's, designed better. 1 minute max. No intro bumper in this iteration. |
| pyro/2026-11-04-aventador-geisha | v9 | `film-v9/effectcraft/film9.jsx` | `iteration-9/film-v9.mp4` | world swap wanted back | v8 inside 60 s: world swap replaced by clean beat cuts, the source's logos on screen, an 8 s end screen. |
| pyro/2026-11-04-aventador-geisha | v10 | `film-v10/effectcraft/film10.jsx` | `iteration-10/film-v10.mp4` | swap has bugs | The world swap "is not perfect, it seems to have bugs, rectify it from each and every frame". End screen must be generic (any video can use it, no theme); no @Pyro.v2 on it; Apple fonts in every Pyro BM and Kick Store video. |
| pyro/2026-11-04-aventador-geisha | v11 | `film-v11/effectcraft/film11.jsx` | `iteration-11/film-v11.mp4` | swap rejected, iteration closed | The 0:16-0:19 lighting world swap "is like a bug, it's very bad"; the rest of the edit is fine. The Geisha film stops here. Next videos start from raw clips the user provides (edit, thumbnail and everything), using the transition tutorials under "Open for the next round". |
| wheydoctor/2026-11-08-no-regrets | v1 | `reel/effectcraft/reel.jsx` | `iteration-1/whey-doctor-reel.mp4` | rework asked | New brand, Instagram Reel: a shot-for-shot match of the user's reference (cuts, text, colour, audio) with their own footage, no logo. Notes: colour must follow our footage, not copy the reference; clarity was lost; try all the clips; 4+ versions; 2 of Claude's own ideas. |
| wheydoctor/2026-11-08-no-regrets | v2 | `reel/effectcraft/versions.js` | `iteration-2/V1-true-store.mp4` | zoom off the beat | First render of the redo, at 2K. "The zoom should be aligned with the sound beat" at 0:05-0:10, a little shorter, and show more in-store shots. |
| wheydoctor/2026-11-08-no-regrets | v3 | `reel/effectcraft/versions.js` | `iteration-3/` (V1-V4, X1, X2, `grades/`) | (waiting) | Beat-locked zoom and seven in-store shots in every reference-based version, four edits, two of Claude's own, eight more grades on the V1 edit. |
| kickstore/2026-11-09-throne | v1 | `film/effectcraft/film.jsx` | `iteration-1/throne-film.mp4` | (waiting) | First Kick Store film: overlays behind 2.39 bars, NVIDIA toast and panel trimmed, Max Brhon - Cyberpunk, light-mode and red-line comparisons with light scans. |
| kickstore/2026-11-09-throne | v2 | `film/effectcraft/film4k.jsx` | `iteration-2/throne-film-4k.mp4` | (waiting) | Full width, 4K, GPU only. New music (ANGELPLAYA - PSYCHOPATHIC). The user's 12 picked BM transitions. Frozen and stuck footage removed, comparison zoom reduced, light modes cut to 0:26-0:34, native 4K end screen. |
| kickstore/2026-11-09-throne | v3 | `film/effectcraft/film-v3.jsx` | `iteration-3/throne-film-1080p.mp4` | (waiting) | The Geisha v11 world swap after the katana (0:21-0:23): the clip 11 car as a cut-out over 08, 02 and 09 on beats 52-54, then it drives off upward. 1080p. Everything else is v2. |
| kickstore/2026-11-09-throne | v4 | `film/effectcraft/film-v4.jsx` | `iteration-4/throne-film-1080p.mp4` | wheel and logo still wrong | The four fixes from the v3 notes: loading spinner cut (0:04), spoiler no longer broken on the pop-out bar (0:23), wheel portal rebuilt like Geisha on a big side-on wheel (0:26), logo rebuilt like Geisha's plate loop into the THRØNE plaque (0:45). 1080p. |
| kickstore/2026-11-09-throne | v5 | `film/effectcraft/film-v5.jsx` | `iteration-5/throne-film-1080p.mp4` | logo not perfect, end card needs the best design | Wheel (0:25) rebuilt as the rim-reveal tutorial (opens deep in the rim hole, pulls back, the rim rolls in and seats); logo (0:45) rebuilt as the zoom-through tutorial (next shot through the THRØNE badge, push in through it). Everything else is v4. 1080p. |
| kickstore/2026-11-09-throne | v6 | `film/effectcraft/film-v6.jsx` | `iteration-6/throne-film-1080p.mp4` | remove subscribe, deliver 4K for YouTube | Logo zoom-through as one continuous push (feathered window, speed blur); new end card in the brand colours (car behind, wordmark with light sweep, subscribe ring, two video slots with yellow brackets). 60.0 s, 1080p. |
| kickstore/2026-11-09-throne | v7 | `film/effectcraft/film-v7.jsx` | `iteration-7/throne-film-4k-youtube.mp4` | approved, final (released as `kickstore/throne/v1.0.0`; [YouTube](https://youtu.be/mwnskTW27Ps)) | v6 without the subscribe placeholder (end card re-centred), delivered in 4K for YouTube: H.264 on the GPU, QP 16, 15-frame closed GOP, BT.709, faststart, AAC 384 kbps. |
| kickstore/2026-12-08-amg-one-superman | v1 | `film/film.jsx` | `v1/amg-one-superman-4k.mp4` | Capture junk at 0:12.8, 0:41.6, 0:50.2-0:52.4 (M4); trim both ends of every clip; each shot plays its move fully; no Superhero, music must be claim-free; under 60 s is fine | Mercedes-AMG One Superman edition, 60 s, 4K + 1080p. NVIDIA captures at 6-18 real fps smoothed to 60 fps (RIFE, GPU). Music Unknown Brain - Superhero. Transitions 1, 5, 8, 10, 24 (rim reveal), 28 (three-way livery split). |
| kickstore/2026-12-08-amg-one-superman | v2 | `film/film-v2.jsx` | `v2/amg-one-superman-v2-1080p.mp4` | no notes; the user trimmed the clips themselves | 58 s, 1080p for review (4K after approval). Music Kevin MacLeod - Strength of the Titans (CC BY 4.0), cuts on its hits. Clean ranges re-measured by eye every 0.1 s; shot-03 dropped; each shot plays its whole move. |
| kickstore/2026-12-08-amg-one-superman | v3 | `film/film-v3.jsx` | `v3/amg-one-superman-v3-1080p.mp4` | wheel hole misaligned (0:20), ring above the wheel (0:22), liveries in parallel | 40.6 s, 1080p. v2's edit on the user's hand-trimmed clips (about 32 s of footage): music from 12.495 s so every hit is kept, shot-03 back in, last orbit dropped, slower climax/rim/split ramps where the trims are short. Rendered on the RTX 3060 Ti in 3 minutes. |
| kickstore/2026-12-08-amg-one-superman | v4 | `film/film-v4.jsx` | `v4/amg-one-superman-v4-1080p.mp4` | change the intro (picked: front close-up); livery showcase too long (picked: about 3.5 s) | v3's three notes: the hole and rolling rim follow the rim's real ellipse on every frame (measure-rim.js); a clean copy of the wheel shot takes over after the seat, so no ring; the three liveries side by side from the first livery hit. |
| kickstore/2026-12-08-amg-one-superman | v5 | `film/film-v5.jsx` | `v5/amg-one-superman-v5-1080p.mp4` | callouts: 0:11 interior LED lights colour changeable, 0:13 glow star lights changeable | 33.6 s. Opens on the front close-up (shot-03) with a soft shade under the title; the dark stars shot moves before the night climax; liveries side by side for 3.7 s (panels a beat apart, end card on the next hit). Rim and wheel fixes from v4 kept. |
| kickstore/2026-12-08-amg-one-superman | v6 | `film/film-v6.jsx` | `v6/amg-one-superman-v6-1080p.mp4` | likes it; the pointers are not stable (both) | v5 plus two feature callouts with pointers: INTERIOR LED LIGHTS / COLOR CHANGEABLE (0:10.5-0:12.15) and GLOW STAR LIGHTS / CHANGEABLE (0:12.8-0:15.2); each pointer's dot follows the feature, tracked per frame (track.js). |
| kickstore/2026-12-08-amg-one-superman | v7 | `film/film-v7.jsx` | `v7/amg-one-superman-v7-1080p.mp4` | pointer and text across the video should fit the video, researched and advanced (picked style A Precision from three frames) | v6 with steady pointers: tracks smoothed by a cubic fit and blended between samples. Dot wobble measured on the render: 4.0 -> 0.16 px (interior), 2.4 -> 0.19 px (stars). |
| kickstore/2026-12-08-amg-one-superman | v8 | `film/film-v8.jsx` | `v8/amg-one-superman-v8-1080p.mp4` | add a pointer at 0:19: 4K & Reflective Livery; render 1080p until approved (now a rule) | One text system, "Precision", picked by the user: crosshair targets, hairline leaders into underlines, mono index numbers, Inter SemiBold/Medium, soft shades; built target, line, underline, title, subtitle in order. Applied to both callouts, both titles, the livery labels and the end card. |
| kickstore/2026-12-08-amg-one-superman | v9 | `film/film-v9.jsx` | `v9/amg-one-superman-v9-1080p.mp4` | point the pointer at the livery, from 0:17 | v8 plus callout 03, 4K & REFLECTIVE LIVERY (0:17.3-0:19.75, night-street climax, after its beat kicks), its target on the door star (tracked, smoothed); 1080p. |
| kickstore/2026-12-08-amg-one-superman | v10 | `film/film-v10.jsx` | `v10/amg-one-superman-v10-1080p.mp4` | five-pillar review run on it: do all 5 fixes (grade every scene, text at least 28 px, ~4 s end card, crisp rolling rim, brief fields); add advanced and trending edits and transitions from the atlas ("these are basic things" for the first menu) | Callout 03 from 0:17.0, its target on the star livery of the rear quarter panel (re-tracked, smoothed) instead of the lone door star; 1080p. |
| kickstore/2026-12-08-amg-one-superman | v11 | `film/film-v11.jsx` | `v11/amg-one-superman-v11-1080p.mp4`, `v11/amg-one-superman-v11-4k.mp4`, `thumbnail.png`, `stills/` | asked for the 4K master (2026-12-12); thumbnail concept A (SUPERMAN behind the car) and the story set of 4 stills (2026-12-13; Test & Compare: none yet); end screen frames did not match YouTube's elements, wants 6 s (2026-12-13) | 31.5 s, 1080p. Review fixes: per-scene grade, all text at least 28 px at 1080p, 4 s end card, rim without motion blur (small spin blur), brief Delivery filled. Atlas picks: one-take tilt opening, text behind the car (SAM 2 cut-out), star disintegration into the climax, silence before the hit, shine pass, dolly zoom, freeze pop-out on the wheel, liquid chrome warp into the liveries. |
| kickstore/2026-12-08-amg-one-superman | v12 | `film/film-v12.jsx` | `v12/amg-one-superman-v12-1080p.mp4`, `v12/amg-one-superman-v12-4k.mp4`, `stills/` (profile replaces hero), `stills/final/` (4 branded cards) | approved, released as `kickstore/amg-one-superman/v1.0.0` (2026-12-13); on YouTube: https://youtu.be/22KnQqVA_vI; cards redesigned from the film's own graphics first | 33.6 s. 6 s end card whose two frames are YouTube's end-screen video elements at their exact size and place; WATCH NEXT above them. The rest is v11. |
| kickstore/2026-12-20-one-piece | v1 | `film/` | `iteration-1/one-piece-v1.mp4` | no score | Notes: 1st transition and 0:12, 0:15, 0:17, 0:19, 0:35 are basic; 0:35-0:37 looks like a bug; ONE PIECE half covered. 45.6 s, 1080p, Big Mojo. Custom WebGL2 transitions built from the car's own parts: glass drops, through the WANTED poster on the drop, three sword cuts, dial around the wheel, door swing, gear lever match, real sword slide. 11 spoiler and interior setups with arrows, counter and colour swatch; poster wall end card. |
| kickstore/2026-12-20-one-piece | v2 | `film/` | `iteration-2/one-piece-v2.mp4` | no score | Notes: keep the old ONE PIECE title, at the top behind the car; deliver in 4K. Six transitions replaced with 3D scenes: poster storm, manga page turn, particle tornado, holographic card, painted ゾロ, turntable of all 11 setups. ONE PIECE moved clear of the car. |
| kickstore/2026-12-20-one-piece | v3 | `film/` | `iteration-3/one-piece-v3-4k.mp4` | approved | Released as `kickstore/one-piece/v1.0.0` (2026-12-20); on YouTube: https://youtu.be/jFo_5dgLKLY. 4K master (footage upscaled from 1080p, graphics drawn in 4K). Version 1 title back, with the cut-out repaired at the sun strip and rear glass. Hardcoded KICK STORE text added. Thumbnail and four image cards (`stills/`). |
| kickstore/2026-12-22-igris | v1 | `film/effectcraft/` | `iteration-1/` | rejected | Notes: every transition basic (wanted ONE PIECE-level custom work); a sword slash on a car with no sword; bad opening and ending; clips shown twice; beat-synced moves and screen tilts disliked. |
| kickstore/2026-12-22-igris | v2 SYSTEM | `film/web/v2.js` | `iteration-2/igris-v2.mp4` | (waiting) | 72.9 s, 1080p 60 fps. A system window boots and registers the car, camera dives into it on drop 1; hexagon flip, window-to-window swap, part HUD with type counter, voxel wave over the music join, end on a wall of system windows. |
| kickstore/2026-12-22-igris | v3 SHADOW | `film/web/v3.js` | `iteration-3/igris-v3.mp4` | (waiting) | Shadow smoke opening, particles gather into ARISE and burst into drop 1; particle tornado, box turn, floor fall, shadow rush, ink match between the day and night headlights; particles fly into the KICK STORE end card. |
| kickstore/2026-12-22-igris | v4 WEBTOON | `film/web/v4.js` | `iteration-4/igris-v4.mp4` | (waiting) | The film read as a vertical comic strip: dive into the live panel, panel-to-panel dives, the frame cracks into falling panels, a page turn, Korean sound-effect letters with the next shot inside them, TO BE CONTINUED end. |
| kickstore/2026-12-22-igris | v5 HUNTER | `film/web/v5.js` | `iteration-5/igris-v5.mp4` | (waiting) | A hunter licence card spins in, the rank climbs E to S, dive into its photo; a dungeon-gate tunnel on drop 1, hologram card flip, inventory grid of the parts, crystal shards on the break; the gate closes into the end card. |
| kickstore/2026-12-22-igris | v6 MONARCH | `film/web/v6.js` | `iteration-6/igris-v6.mp4` | (waiting) | Red. Dive into the IGRIS logo the door puddle light throws on the ground; dive into the roof display, throne doors on drop 1, the car door over the music join, the hood lifting into the engine bay on drop 2; a turning ring of shots under the end card. |
| kickstore/2026-12-22-igris | v7 (v4 WEBTOON, Kishor notes) | `film/web/v4.js` | `iteration-7/igris-v7.mp4` | (waiting) | Paper intro edge to edge; anime title and caption boxes (Kozuka Gothic H); new joins: scroll blinds, panel shatter, shadow particles, split panels drop in, hexagon flip, screentone blocks, ink bleed, dungeon gate, sound-effect letters; LED caption with arrows; night | day headlight split synced on drop 2; roof screen left | right; mirrored trunk shot; freeze-frame TO BE CONTINUED. 160 beats (68.6 s). |
| kickstore/2026-12-22-igris | v8 WEBTOON (menu picks) | `film/web/v8.js` | `iteration-8/igris-v8.mp4` | text rejected | Every join from the picks in menus 2 to 5: webtoon scroll opening, smoke swallow, scroll cut, speed lines, panel zoom steps, shadow particles, 반짝! lettering, panels drop in, counter scroll, manga page slide, front/back split, outside-in scroll, out of the panel. Blue System-window text (Chakra Petch), stat-bar part counters (9 spoilers), wheel + interior colour together, number plate blurred in the trunk shot, burnout freeze frame into a webtoon-page end screen. 152 beats (65.1 s). |
| kickstore/2026-12-22-igris | v9 WEBTOON (car lettering) | `film/web/v9.js` | `iteration-9/igris-v9-4k.mp4` | approved, final (released as `kickstore/igris/v1.0.0`; [YouTube](https://youtu.be/jUZVrmJmy64)) | v8 with its text in the car's own look: the IGRIS lettering of the door as title, spiky silver captions on crimson slashes, small black tags, part counts as 1, 2, 3 without a bar. Picture, transitions, music and length unchanged (65.1 s). Approved 2026-12-25: 4K master (footage upscaled from the 1080p captures; text, page and transitions drawn in 4K), one thumbnail design in four car poses and four pictures (`stills/`, `previews/`); the silver side pose is the one on YouTube. |

```mermaid
xychart-beta
  title "Aventador Geisha: score per version (%)"
  x-axis [v2, v3, v4, v5, v6]
  y-axis "Score" -100 --> 100
  bar [20, 10, 25, 30, -100]
```

v1 had no number, v3 was "under 10" (plotted as 10) and v6 was -100.

## What each version changed

- **v1**: corporate showcase template with feature callouts and a specs panel.
- **v2**: rebuilt from the four references (Logic Films "Slideways 6" and "Car Meets", Birdman "Solve City" teaser, Jpmediaaa "Just Keep Watching"). 2.39:1 letterbox, cut to the NCS track "Nekozilla", minimal text, flashes, whips, punches, shake, grain and bloom.
- **v3**: same edit as v2. Upscaled and sharpened footage, a strong "glassy" grade with deep blacks, teal and warm colour wheels, HSL boosts and more bloom.
- **v4**: same edit as v2. Cleaner upscale (denoise, deband, light sharpen) and a neutral "clean" grade: true-to-life colour, calmed whites, no grain, almost no bloom.
- **v5**: v4's picture, re-paced from a beat table. Moving footage (roof fly-over, wet side pass, wheel tracking) now holds for one or two bars; still footage (night geisha, glow) only appears under the title, on the drop hit and in quick cuts. Moving shots go from about 30% to about 60% of the runtime.
- **v6**: v5's cuts and picture with new transitions from a reference Short: an EffectCraft logo reveal, a match cut to the real BM CARS plate, the next shot shown inside the car's white paint at four seams, and a badge punch-in in the outro. First sound effects: riser and impact on the drop, whooshes on transitions, sparkle on the logo.

- **v7**: the 1-minute film (62 s with the end card), built entirely in EffectCraft on the GPU. Jim Yosef - Samurai (NCS) at
  exactly 90 BPM (beat = 20 frames): intro with the GEISHA title, the RIFE speed ramp, the wheel portal flying through onto
  drop 1, a burst of beat cuts into the katana slash, the world swap, a new sumi-ink spread into the B section, a RIFE
  slow motion of the glowing livery that keeps playing inside the BM CARS plate (plate loop zoom-out), the plate clearing
  on the music's breath, and a cut to black on drop 2's first hit with a small end card. v4's clean grade, 2.39 bars,
  themed SFX. Beat table and shot sources: `EDIT.md`, "v7".
- **v8**: v7 re-cut to the music. The cuts follow Samurai's sections: one every 2 beats in drop 1, then speeding up with
  the build's snare roll (every beat, every half beat, every quarter beat), about 70 cuts in all, every one on the
  90 BPM grid. The user picked 12 transitions from a menu of 20 (examples from their reference videos and online):
  speed ramp, wheel portal, katana, world swap and plate loop from v7, plus world swaps on the beat like the BMW M3
  Short, slide-ins, a dark pass-through into the roof, a rotation match from the orbit into the wheel, speed ramps on
  the beat, the geisha breaking out of the letterbox (3D pop-out), and beat kicks. Beat table: `EDIT.md`, "v8".
- **v9**: v8 in exactly 60 s with an end screen. The music starts 2 bars later (intro 12 s instead of 17 s, same four
  transitions) and one build bar is cut (bars 9-11 are 99% alike), so drop 2 hits at 0:52 and opens an 8 s end screen
  (iteration 1's layout redrawn: BM logo in a gold ring, @PYRO.V2, the Discord link, "WATCH NEXT" with two frames for
  YouTube's video elements, petals, the glowing car slowed and blurred behind). The world swap on the beat became clean
  cuts with beat kicks. The source's BM and FiveM logos now stay on screen, lifted cleanly from the footage and placed
  on the top bar where they sit in the original. Beat table: `EDIT.md`, "v9".
- **v10**: v9 with the world swap on the beat back at 500 and 580: SAM 2.1 Large + Roto Brush cut-outs of the car and
  geisha over the next shot's street with its car removed (blur-filled plate, and a car-free half at 183%).
- **v11**: the two world swaps became lighting world swaps (day to night, then night to deep red, around the untouched
  cut-outs); the end screen became a generic template (`videos/pyro/_bumpers/endscreen/`, rendered to
  `renders/pyro/bumpers/endscreen.mp4`); all type is Inter. Details: `EDIT.md`, "v11".

- **Whey Doctor v2**: 2K (1440 x 2560), 30 fps, new grades from the store's own palette, no zoom or tilt. Details: `videos/wheydoctor/2026-11-08-no-regrets/EDIT.md`.
- **Whey Doctor v3**: the 0:05-0:10 pull-back surges on each kick and ends on a kick at 8.63 s (1.7 s shorter); seven in-store shots on the beat follow. Four edits with different footage and grades, X1 Beat Montage, X2 One-Take Ramp, and a grade pack of eight looks on the V1 edit.

## Learnings

- **Start from the references, not a template.** v1 failed because it was a generic product layout; v2 improved once the edit followed the reference films.
- **"Glassy" means clean, crisp, true-to-life HD, not heavy contrast and colour.** v3 measured the references' blacks and pushed colour, and scored lowest. Ask what a look word means, and show a still, before grading a whole video.
- **More treatment is not more quality.** The lowest scores came from adding (template graphics in v1, grade and sharpening in v3). Every effect now needs a reason from the references (PIPELINE.md, "Deciding what a video needs").
- **Hold the moving shots, cut the still ones.** Measure where the footage moves (per-second frame difference) before pacing. v4 did the opposite of the references: long holds on still shots, 0.5 s chops of the moving ones.
- **A brightness key is not a car mask.** v6 keyed the white livery to make "next shot inside the car" windows; at full size the car looked like an X-ray negative and scored -100. Car masks need real tracing (EffectCraft's Roto Brush with SAM 2.1). Judge any matte or transition at full size, never from thumbnails.
- **Pro transitions use the car, not the frame.** Transition reel 1 (zoom, whip, spin, lens warp, drop hit, car window, mask swap) was "very entry level". The user's eight references all build transitions from the subject and the real camera motion: speed ramps that hide the cut inside a camera move, the wheel as a portal, a neon outline traced around the car, the previous shot living inside an object of the next one. Whole-frame moves are the beginner version.
- **Matte-driven outlines and silhouettes look like bugs.** SAM mattes jitter and step from frame to frame; any effect drawn along their edge (neon trace, white car blob) reads as a glitch. Use mattes only where the edge is hidden by motion or held still (a car exiting, a plate), and build light effects from the shot itself.
- **A portal has to show the next scene, framed on its brightest subject.** Reel 3's portal showed dark background (a black tyre) and the first reel-4 pass showed plain light; once the iris showed the glow car's geisha door it read at a glance. Watch the source before adding light: the glow shot pulses its own orange aura, and rays on top of it looked like fire.
- **Stock "flash" moves read as beginner work.** An exposure/glow burn to white (the reel-4 light surge) was called
  "kid skill" even though it was clean; transitions need a motivated idea (the car's wheel as a portal, a katana on the
  drop, ink for a geisha livery), not just intensity.
- **Cut density follows the music, not a fixed pace.** v7 put its cuts on beats but held slow glides and slow motion
  over Samurai's build, where the snare roll speeds up to sixteenths; it felt off the music. Map the track first
  (sections, swells, gaps, where the drums double), then let each section set how often the picture changes.
- **A two-car trick needs two cars.** The BMW M3 Short's "next shot behind the car first" works because its two shots
  hold different cars; with one car the swap showed two copies of it and read as a glitch ("very worse"). Check that
  a reference technique's premise holds for our footage before building it.
- **The corner logos are branding, not watermarks.** The BM and FiveM logos in the source's top corners are the
  user's channel marks: keep them visible. Only the bottom debug text stays hidden by the bars.
- **A world swap needs footage without the car.** Every frame of this source holds the car, so a swap to another
  street needs a reconstructed plate, and every reconstruction (blur-fill, mirroring, stitching other moments) left
  seams the user saw at once. Check for car-free footage first; without it, change the world's light around the
  cut-out (pixel-perfect, nothing reconstructed), or ask for empty-street plates to be recorded.
- **A change of background exposes every matte gap.** While the cut-out sits over its own shot, gaps are invisible;
  the moment the world under it changes, a dark wing or trim the matte missed shows as a hole. Check mattes on every
  frame where the background differs, and prompt thin dark parts on every frame instead of trusting propagation.
- **Brand type must be licensed for video.** Apple's SF fonts are licensed only for Apple-platform UI mockups; Inter
  is the open-licence stand-in in the same style.
- **Stop reworking a rejected idea.** The world swap failed as a two-car swap (v8), with reconstructed plates (v10)
  and as a lighting swap (v11): with footage that never shows the scene without the car, it read as a bug every way.
  Drop a technique after two failures unless the footage changes (for example raw clips that include empty plates).
- **Match a reference by measuring it.** For a shot-for-shot copy, cut frames (scdet), text pixels, per-shot brightness and colour and frame rate can all be read off the file. A raw histogram match of bright footage onto a dark reference hits the numbers but bleaches highlights and can drain the colour, so limit the curve's slope and keep a saturation floor, then judge it by eye. Check for doubled frames per shot: slowing a clip needs enough interpolated frames for the speed.
- **A soft render is usually my own edit.** Measuring sharpness at each step of Whey Doctor v1 showed the grade was fine and my 132% zoom and tilt cut it by more than half. Measure along the chain before blaming the camera. Upscale once, no zoom, real frames unless a shot is slowed; a 2K test on the same shot came out 3.9x sharper.
- **Grade from the footage's own colours.** A grade matched to someone else's reel read as wrong even when the numbers matched. Start from what is in the room (here amber walls, blue shirt, charcoal wall), and balance takes first: the iPhone's auto white balance differed between clips.
- **A camera move needs the beat too.** Cuts on the beat are not enough: a steady pull-back drifts against the music, and the user called it out at once. Lock the move's surges to the kicks.
- **Judge a hue shift at full size.** A -22 degree blue shift looked fine in a small preview and turned the shirt green at full size. Small preview sheets also show false colour rings: confirm banding on a full frame.
- **Clips from a locked camera can swap without a matte.** The THRØNE light clips line up to within 8 px, so a light scan or divider between two real clips needs no cut-out and has no edge to fail. Measure the alignment first.
- **Captures freeze before the overlay opens.** NVIDIA captures hitch for up to a second near the end and the camera sits still at the start; the user saw both as 'stuck'. Scan every clip for frozen frames and use only the moving, clean range.
- **Let the user pick transitions from real examples.** After several reels of my own picks, a menu of 20 transitions
  with clips from the user's reference videos (and links for online ones) let them choose 12 in one go.
- **Check every source range against the baked-in edits.** The source has an opening letterbox (to 2.1 s), a white flash
  (8.3 s), an ink splash (21.0-21.4 s), a picture-in-picture border (29.0-30.1 s), a light streak (42 s), a wipe
  (50.6-51.1 s), an ink wipe (65.5 s) and an end card (72.7 s); v7's first pass touched three of them.
- **Keep the footage at 100% or larger.** The Geisha source has watermarks (green BM, orange X marks, bottom text) that only the 2.39 letterbox hides. Shrinking or rotating a clip shows them, so transitions zoom in, slide sideways, or tile a clean, cropped copy of the clip.
- **Change one thing per version.** v3 and v4 kept v2's edit and changed only the picture, which made the score change easy to read.

## Open for the next round

- Reel 2 notes: speed ramp and world swap liked; plate loop zoom loved but "not that perfect"; wheel portal "not perfect"; neon trace + car window "not good"; impact frames disliked. Reel 3 (`iteration-7/transition-reel-3.mp4`) fixes the wheel portal (round hole and rim, sparks, shockwave), replaces the window with a comet light trace that bursts white, replaces impact frames with a katana slash on the drop, makes the plate zoom seamless, and adds the NCS track "Samurai" (Jim Yosef) plus themed CC0 sound effects. Score each one; v7 = v5's cuts and v4's picture plus the winners.
- Reel 3 notes: wheel portal "not perfect" again; light trace + burst "seems like a bug". Seen at full size: the portal opened onto the dark night shot, so the hole read as a black tyre under clutter (flash, sparks, two rings); the trace followed the SAM matte, whose jagged steps, orange cast and white blob looked like glitches. Reel 4 (`iteration-7/transition-reel-4.mp4`): an iris opens in the hub with the next shot already playing inside the wheel, framed on the glowing car's geisha door, and the camera flies through it (no ring, sparks, flying rim or flash). The light surge uses no matte, rays or flares: the car's own light (its headlights switch on there) blooms into anamorphic streaks and burns to white on the music hit, and the next shot comes out of the overexposure. A first pass (portal light, god rays, light sweep) failed full-size QC and was not shown: the source's own orange glow aura plus the rays read as fire, and the sweep drew a grey bar across the background. Also fixed in the plate loop: its full-frame reveal sweep left a thin white line in the bottom-left corner for the whole shot (in reel 3 too) and then crossed car and ground like a scratch; it is removed (a glint matted to the plate ended in a hard edge on the plate holder), so the reveal is just BM CARS emerging from the previous shot, on the gong. Rendered on the GPU: EffectCraft effects with `--gpu`, H.264 by the GPU's video encoder through Vulkan (`film-v7/effectcraft/render-gpu.sh`).
- Reel 4 notes: the light surge is "like a fresher or a kid skill" (exposure + glow to white is a stock flash transition);
  dropped from v7. Wheel portal, katana and the plate glint removal were not commented on.
- v7 notes: too few transitions and none new; the picture did not follow the music's beats. v8 answers both.
- v8 notes: only the world swap on the beat failed; everything else approved. v9 fixes it, keeps the logos, adds the
  end screen and fits 60 s.
- v9 notes: the world swap must come back, pixel perfect (v10). v10 notes: the swap still had bugs; generic end screen;
  Apple-style type everywhere (v11).
- v11 notes: the lighting world swap at 0:16-0:19 "is like a bug, very bad"; the Geisha iteration is closed. v9
  (`iteration-9/film-v9.mp4`) is the version without that swap. For YouTube Studio: the end screen runs 0:52-1:00; its two video
  frames are 640 x 360 centred at (1460, 400) and (1460, 800) in the 1920 x 1080 frame.
- Disk cleanup, 2026-11-08: all renders stay. Deleted (git-ignored, rebuildable from `raw/`): the sharpened master used
  only by v3, and the v7-only clips `ramp-s1-wet*.mp4` and `rife120-wheel.mp4`. So v3 and v7 cannot re-render without
  remaking those; v8 to v11 still build.
- Next videos: the user provides raw clips; the work is the full edit plus the thumbnail and everything else.
  Transition references the user picked (2026-11-08), to study before the next edit:
  - 3D mask transition, no plugins: youtube.com/watch?v=aX3F59F4dyg (GTR Auto, After Effects)
  - Smooth mask transition: youtube.com/watch?v=PamULJ3nu0A (Kreatives, After Effects)
  - VN transition: youtube.com/watch?v=TCK629waPiw (Priyanshu Chaudhari Editing)
  - BMW M4 G82 edit, 12 s: youtube.com/watch?v=xyxBs_QDHV4 (Valour)
  - Speed ramping: youtube.com/watch?v=JNmT-wlki4c (Keanu Visuals, After Effects)
  - Rim-reveal mask transition with Mocha tracking: youtube.com/watch?v=raH_d5OBTc8 (Ramocrafts)
  - Zoom through an object (sunglasses): youtube.com/watch?v=LCwlJjTRDxk (Justin Odisho, Premiere Pro)
