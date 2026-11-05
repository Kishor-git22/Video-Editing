# FiveM Video Studio

Video templates and render scripts for two YouTube channels:

| Brand id    | Channel                                              |
| ----------- | ---------------------------------------------------- |
| `pyro`      | [@Pyro.v2](https://www.youtube.com/@Pyro.v2)         |
| `kickstore` | [@KICK_STORE](https://www.youtube.com/@KICK_STORE)   |

Videos are built with [HyperFrames](https://hyperframes.heygen.com): each video is a small HTML project that renders to MP4.

## Requirements

- Node 22+ and FFmpeg on PATH (`winget install Gyan.FFmpeg`, then open a new terminal)

## Making a video

One product release (a car, map/MLO or prop pack) is a **drop**. A drop gets a showcase, a Short and a thumbnail. The full process, house rules and a Rockstar Editor capture guide are in [docs/PIPELINE.md](docs/PIPELINE.md).

```powershell
# 1. Start a drop (creates videos\pyro\<today>-lambo-sto\ with showcase, short, thumbnail, raw\ and brief.md)
.\scripts\new-video.ps1 -Brand pyro -Slug lambo-sto

# 2. Put Rockstar Editor clips and screenshots in raw\, licensed music in raw\music\, and fill in brief.md

# 3. Prepare the footage (60 fps, shot list, contact sheets, linked into each format)
.\scripts\ingest.ps1 -Path videos\pyro\<today>-lambo-sto

# 4. Ask Claude to edit it: it writes EDIT.md (the shot list) for your approval, then builds each format.
#    Preview and tweak in the browser:
cd videos\pyro\<today>-lambo-sto\showcase
npm run dev

# 5. Render everything to renders\pyro\<drop>\, then check it before uploading
.\scripts\render.ps1 -Path videos\pyro\<today>-lambo-sto -WithBumpers
.\scripts\qc.ps1 -Path renders\pyro\<today>-lambo-sto
```

`-Formats showcase,thumbnail` on `new-video.ps1` creates only some formats. `-Fps 30` on `ingest.ps1` conforms to 30 fps instead of 60.

### Intro and outro bumpers

Bumpers are rendered once per brand, then `-WithBumpers` joins them onto the showcase as `showcase-full.mp4`:

```powershell
.\scripts\render.ps1 -Bumpers -Brand pyro
```

Re-run this after changing a brand's logo or colours. To re-apply a brand to existing bumpers, delete `videos\<brand>\_bumpers\` first.

## Templates

| Template        | Size      | Length | Scenes                                              |
| --------------- | --------- | ------ | --------------------------------------------------- |
| `showcase-16x9` | 1920x1080 | 30 s   | hero → 3 feature callouts → specs panel → outro CTA |
| `short-9x16`    | 1080x1920 | 20 s   | hook → 3 beats → CTA (text kept out of Shorts UI)   |
| `thumbnail`     | 1280x720  | still  | badge + two-line title + logo                       |
| `intro-bumper`  | 1920x1080 | 3 s    | logo sting                                          |
| `outro-bumper`  | 1920x1080 | 10 s   | end screen with slots for YouTube's elements        |

To make a video longer, raise the scene host's `data-duration` (and the root's) in `index.html`.

## Brands

Each folder in `brands\` has:

- `brand.css` colours and fonts, used by every template through CSS variables
- `brand.json` name, wordmark, handle, store URL, and optionally `"logo"` to name the logo file
- `logo.png` or `logo.svg` channel logo (`logo.png` wins when both exist)
- `look.json` colour grade applied to every clip and screenshot (a `media-treatment` payload)

Pyro uses the BM logo and greens. KICK_STORE still has a placeholder logo: drop its `logo.png` into `brands\kickstore\`. Store URLs are placeholders. New drops pick up brand changes automatically.

## Music

Put licensed music in the drop's `raw\music\`; `ingest.ps1` links it into each format's `assets\audio\`. Only use music cleared for monetised YouTube, and never in-game radio.

## What is not in git

`renders\`, each drop's `raw\` and `media\`, linked media under `assets\footage\` and `assets\audio\`, and `.mkv`/`.mov` files are ignored. Back up raw recordings separately.
