# Library

Shared building blocks for every brand and every video: transitions, effects, colour fixes, presets and sounds. Brand-specific things stay in `brands/<id>/` (for example each brand's `look.json`).

| Folder | What goes in it |
| --- | --- |
| `transitions/stock/` | Ready-made transitions (HyperFrames registry blocks and similar) |
| `transitions/custom/` | Transitions we built: HTML/GSAP snippets, EffectCraft zoom, whip and spin scripts |
| `vfx/stock/` | Ready-made overlays and effects: light leaks, flares, film grain, dust |
| `vfx/custom/` | Effects we built |
| `color/` | Shared LUTs (`.cube`) and grade fixes that work for any brand (night, interior, golden hour) |
| `presets/` | Reusable settings: GPU ffmpeg commands, `media-treatment` values, EffectCraft effect stacks, render settings |
| `sounds/` | Whooshes, risers, impacts, hits, ambience |

## Picking

Before writing a drop's beat table, check the catalog (`README.md`) in each folder. Choose from what is there when it fits the references; every pick still needs a reason from the style sheet (see `docs/PIPELINE.md`).

## Adding

When a video needs something new, build it in the drop, and once it is approved copy it into the matching folder and add a row to that folder's catalog. Name it `<kind>-<short-name>` in lowercase with dashes, for example `whip-left-blur` or `riser-short-01`.

Every catalog row records: name, what it looks or sounds like, how to use it, where it was first used, and its source and licence.

## Status

Each recipe carries a status, because a recipe the user called "not perfect" in one video was reused in the next and failed again (`claude-lessons/MISTAKES.md`, M3):

- **Approved:** the user accepted it as is. Use it.
- **Not perfect:** the user saw problems. Reuse only with a fix built from a named reference clip, never unchanged.
- **Rejected:** see the list below. Use only if the user asks for it again.

Update the status after every round of the user's notes.

## Rejected: don't offer again

Tried and turned down by the user, or failed in testing. Use one only if the user asks for it again.

| What | Why |
| --- | --- |
| World swap with a second car, reconstructed plates, or a lighting swap (Geisha 0:16-0:19) | Failed three times on Geisha (v6 was scored -100 for X-ray windows). It needs real empty plates in the captures. The cut-out `world-swap-hold` (car stays, worlds cut behind it, their own cars hidden) was kept; see `transitions/custom`. |
| Stock flashes and light leaks over cuts | They read as "kid skill". |
| Cut-out edges that show at full size | They read as "bugs". Check every frame at full size. |
| Whole-frame zoom, whip, spin and warp as the only idea | Reel 1 was called "very entry level". Build transitions from the subject and the real camera motion. |
| CC Light Rays, Lens Flare or CC Light Sweep over a whole shot | They looked like fire, a grey bar or a scratch. |
| A glint matted by the plate's SAM matte | The matte includes the plate holder, so the glint ends in a hard edge. |
| EffectCraft Timewarp for slow motion | It tears spinning rims. Use RIFE (rife-ncnn-vulkan, rife-v4.6) on the GPU. |
| Zooming the footage for clarity (132 % plus tilt) | Lost clarity on Whey Doctor. Keep footage at 100 % unless a comparison needs it. |
| Transform effect motion blur | It leaves ghost copies on fast moves. Use Directional, CC Radial or CC Radial Fast Blur. |

## What is in git

Code, scripts, presets and catalogs are in git. Audio, video, LUT and image files are not (`.gitignore`): sound packs are licensed and large. Small preview stills go in a `previews/` folder next to the catalog and are kept in git. For every ignored file, the catalog says where it came from so it can be fetched again on another machine.
