# FiveM Video Studio

Video templates, edit scripts and a render pipeline for FiveM content (cars, maps/MLOs, props) and a supplement store:

| Brand id     | Channel                                              | Format |
| ------------ | ---------------------------------------------------- | ------ |
| `pyro`       | [@Pyro.v2](https://www.youtube.com/@Pyro.v2)         | YouTube films, Shorts, thumbnails |
| `kickstore`  | [@KICK_STORE](https://www.youtube.com/@KICK_STORE)   | YouTube films, Shorts, thumbnails |
| `wheydoctor` | Whey Doctor                                          | Instagram Reels |

One product release (a car, map/MLO or prop pack) is a **drop**. Work is planned on the **Video Studio** project board, every drop has an issue and a pull request, and approved videos are published as [releases](../../releases).

## Tech stack

| Layer | Tool | Used for |
| --- | --- | --- |
| Composition | [HyperFrames](https://hyperframes.heygen.com) (HTML, CSS, GSAP) | Templates, titles, overlays, footage edits, Shorts, thumbnails |
| Compositing | EffectCraft (After Effects-style compositor, scripted with `.jsx`) | Films: transitions, mattes (SAM 2), glows, speed ramps |
| Video processing | FFmpeg on the GPU: `-hwaccel cuda`, libplacebo, `h264_vulkan` | Conform, upscale, grade, encode. Never libx264/libx265 |
| Slow motion | RIFE (`rife-ncnn-vulkan`, model `rife-v4.6`) | Frame interpolation on the GPU |
| Scripts | PowerShell (`scripts/`), Node.js (edit, mix and render helpers) | Pipeline automation |
| Editing assistant | Claude Code | Planning, editing, review (see below) |

## Packages and versions

Pinned versions in use on the editing PC:

| Package | Version | Install |
| --- | --- | --- |
| HyperFrames | 0.9.12 (pinned in each project's `package.json`) | `npx --yes hyperframes@0.9.12 ...` |
| Node.js | 24 (22+ required) | `winget install OpenJS.NodeJS` |
| FFmpeg | 9.0.2 full build (gyan.dev) | `winget install Gyan.FFmpeg` |
| EffectCraft | 0.21.1 (Windows) | Installer |
| yt-dlp | 2026.10.26 (with Deno 2.9.8 for YouTube) | `winget install yt-dlp.yt-dlp --source winget` |
| LosslessCut | 3.70.2 | `winget install ch.LosslessCut --source winget` |
| GitHub CLI | 2.104.0 | `winget install GitHub.cli --source winget` |

The GPU path needs an NVIDIA card (CUDA decode, Vulkan encode).

## Workflow

The full process, house rules and a Rockstar Editor capture guide are in [docs/PIPELINE.md](docs/PIPELINE.md).

```
brief → ingest → study refs → beat table (EDIT.md, approved) → build → self-check
      → render → QC → your notes → next iteration … → approved → cleanup -Final → tag + release
```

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

# 6. After each iteration, free disk space (dry run first; add -Final once the video is approved)
.\scripts\cleanup.ps1 -Path videos\pyro\<today>-lambo-sto
.\scripts\cleanup.ps1 -Path videos\pyro\<today>-lambo-sto -Apply
```

`-Formats showcase,thumbnail` on `new-video.ps1` creates only some formats. `-Fps 30` on `ingest.ps1` conforms to 30 fps instead of 60.

### GitHub flow

| Step | What happens |
| --- | --- |
| Branch | One per job, from `master`: `video/<brand>-<slug>`, `tooling/<name>`, `fix/<name>` |
| Issue | One per job, labelled `brand:*` and `type:*`, on the Video Studio board (Backlog → Editing → Review → Done) |
| Commits | One per iteration or step, pushed to the branch |
| Pull request | A draft with the edit summary and iteration table, `Closes #<issue>`. CI must pass; you merge |
| Release | When a video is approved, a `<brand>/<slug>/v<N>` tag creates a draft release with notes; the 1080p render is attached and the release published |

### CI/CD

Every push and pull request runs [CI](.github/workflows/ci.yml): a guard against media, oversized files and secrets (Gitleaks), syntax checks for the JavaScript and PowerShell scripts (plus PSScriptAnalyzer), and `hyperframes check` on every template. Pushing a video tag runs [Release](.github/workflows/release.yml), which drafts the release. Rendering stays on the editing PC: it needs the GPU, EffectCraft and the footage, which is not in git.

## Tools

| Tool | Used for |
| --- | --- |
| `scripts/new-video.ps1` | Create a drop from the templates with the brand applied |
| `scripts/ingest.ps1` | Conform footage, shot list, contact sheets, link media into each format |
| `scripts/render.ps1` | Render every format, join bumpers |
| `scripts/qc.ps1` | Check size, codec, black or frozen stretches, silence and loudness before upload |
| `scripts/cleanup.ps1` | Delete preview stills and throwaway renders after each iteration |
| `library/` | Shared transitions, VFX, colour fixes, presets and sounds with catalogs; checked before planning a drop |
| yt-dlp | Download reference videos and licensed music |
| LosslessCut | Quick lossless trims of long captures |

## Claude Code setup

Claude edits the videos and runs the GitHub flow; the rules are in [CLAUDE.md](CLAUDE.md).

- **Models:** Opus 5.5 does the editing and coding. Fable is the advisor and runs the planning and review agents (planner, architect, security reviewer).
- **Skills in this repo** (`.claude/skills/`): `video-pipeline`, `video-edit`, `video-edit-longform`, `motion-design-edit`, `make-video`, `reel-script`.
- **Other skills used:** `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `remotion-to-hyperframes`, `figma`.
- **MCP servers:** EffectCraft (compositor control), Freesound and Pexels (sound and stock search; API keys come from environment variables, never from files), Inspo (design references), Obscura (browser checks).

## Repository layout

| Path | Contents |
| --- | --- |
| `brands/<id>/` | Colours and fonts (`brand.css`), `brand.json`, logo, colour grade (`look.json`) |
| `templates/<format>/` | Master HyperFrames projects; change these only to change every future video |
| `videos/<brand>/<date>-<slug>/` | One drop: `brief.md`, `EDIT.md`, a project per format, EffectCraft scripts |
| `videos/<brand>/_bumpers/` | Per-brand intro and outro |
| `library/` | Shared building blocks for every brand |
| `scripts/` | Pipeline scripts |
| `docs/` | `PIPELINE.md` (process and rules), `ITERATIONS.md` (every round's notes) |
| `.github/` | CI and release workflows |
| `renders/` | Output (not in git) |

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

`renders\`, each drop's `raw\` and `media\`, linked media under `assets\footage\` and `assets\audio\`, `.mkv`/`.mov` files, library audio, video and LUTs, and EffectCraft lock files are ignored. Back up raw recordings separately.
