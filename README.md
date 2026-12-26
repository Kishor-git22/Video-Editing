<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/banner-light.svg">
  <img alt="AI Video Editor: plan, edit, grade and render for YouTube, Shorts and Reels" src=".github/assets/banner-dark.svg" width="100%">
</picture>

<br>

[![CI](https://github.com/Kishor-git22/Video-Editing/actions/workflows/ci.yml/badge.svg)](https://github.com/Kishor-git22/Video-Editing/actions/workflows/ci.yml) <img src=".github/assets/badge-hyperframes.svg" alt="HyperFrames 0.9.12"> <img src=".github/assets/badge-ffmpeg.svg" alt="FFmpeg 9, GPU only"> <img src=".github/assets/badge-effectcraft.svg" alt="EffectCraft 0.21"> <img src=".github/assets/badge-claude.svg" alt="Claude Code: Opus and Fable">

**An AI video editor that turns raw clips into finished YouTube videos, Shorts and Instagram Reels.**<br>
You bring the footage and the music. Claude plans the edit beat by beat, builds it, checks every frame and renders it.

[Features](#features) · [How it works](#how-it-works) · [Quick start](#quick-start) · [Tech stack](#tech-stack) · [Docs](docs/PIPELINE.md)

</div>

---

## Features

<table>
<tr>
<td width="50%" valign="top">

### 🎵 Cut to the beat
Every cut, hit and title lands on a beat of the music. The plan is a beat table you approve before anything is built.

</td>
<td width="50%" valign="top">

### 🎬 Real transitions
Speed ramps, whip pans, rotation matches, portals and pop-outs built from the footage's own motion, not stock wipes.

</td>
</tr>
<tr>
<td valign="top">

### 🎨 Grades that fit the footage
Each brand has its own look; each shot is measured and fixed, so colour stays true to life instead of over-filtered.

</td>
<td valign="top">

### ⚡ GPU first
Clips are prepared and joined on the GPU (CUDA, libplacebo, Vulkan), and a broken encode is caught and thrown away. HyperFrames renders still encode on the CPU for now.

</td>
</tr>
<tr>
<td valign="top">

### 📐 Every format at once
A 16:9 film, a 9:16 Short or Reel and a thumbnail from the same edit, with text kept clear of the platform's buttons.

</td>
<td valign="top">

### 🧠 Learns your taste
Every round of notes is logged. A shared library keeps the transitions, sounds and presets you liked, and remembers what you rejected.

</td>
</tr>
</table>

## How it works

```mermaid
flowchart LR
    A([🎞️ Raw clips<br/>+ music]) --> B[Ingest<br/>60 fps, shot list]
    B --> C[Review footage<br/>+ references]
    C --> P{{Preview page<br/>you approve}}
    P --> D{{Beat table<br/>you approve}}
    D --> E[Build<br/>HyperFrames + EffectCraft]
    E --> F[Self-check<br/>every beat]
    F --> G[Render<br/>1080p]
    G --> H[QC]
    H --> I{Your notes}
    I -- next round --> E
    I -- approved --> J([🚀 Release])
```

1. **Brief.** Start a project and describe the product, the platform and the feel.
2. **Ingest.** Clips are conformed to 60 fps, split into shots and laid out on contact sheets.
3. **Review.** Claude studies your footage and the reference videos across five pillars (workflow, cuts, audio, colour, polish), then builds a private preview page with a sample mix and colour stills. You approve it.
4. **Plan.** Claude writes a beat table. You approve it before anything is built.
5. **Build and check.** Each format is built, then every beat is checked against the references before you see it.
6. **Render and review.** A 1080p render, automated QC, then your notes in plain words with timestamps. Repeat until it's right; 4K is rendered only after you approve the final and ask for it.
7. **Release.** The approved video is tagged and published as a release; temporary files are cleaned up.

## Quick start

> **Needs:** Windows, an NVIDIA GPU, Node 22+, FFmpeg, and [Claude Code](https://claude.com/claude-code).

```powershell
# 1. Start a project from the templates, with your brand applied
.\scripts\new-video.ps1 -Brand <brand> -Slug my-video

# 2. Put clips in raw\, licensed music in raw\music\, fill in brief.md, then prepare the footage
.\scripts\ingest.ps1 -Path videos\<brand>\<date>-my-video

# 3. Ask Claude to edit it. Preview and tweak in the browser:
cd videos\<brand>\<date>-my-video\showcase; npm run dev

# 4. Render, check, and clean up
.\scripts\render.ps1  -Path videos\<brand>\<date>-my-video -WithBumpers
.\scripts\qc.ps1      -Path renders\<brand>\<date>-my-video
.\scripts\cleanup.ps1 -Path videos\<brand>\<date>-my-video -Apply
```

<details>
<summary><b>More options</b></summary>

<br>

- `-Formats showcase,thumbnail` on `new-video.ps1` creates only some formats; `-Fps 30` on `ingest.ps1` conforms to 30 fps.
- Intros and outros are rendered once per brand with `.\scripts\render.ps1 -Bumpers -Brand <brand>`; `-WithBumpers` joins them onto the film.
- `cleanup.ps1` is a dry run until you add `-Apply`; add `-Final` once a video is approved to remove older rounds' renders.

</details>

## Tech stack

<details open>
<summary><b>Stack and versions</b></summary>

<br>

| Layer | Tool | Version | Used for |
| --- | --- | --- | --- |
| Composition | [HyperFrames](https://hyperframes.heygen.com) (HTML, CSS, GSAP) | 0.9.12 | Templates, titles, overlays, Shorts, thumbnails |
| Compositing | EffectCraft (scripted `.jsx`) | 0.21.1 | Transitions, SAM 2 mattes, glows, speed ramps |
| Processing | FFmpeg: `-hwaccel cuda`, libplacebo, `h264_vulkan` | 9.0.2 | Conform, upscale, grade, encode |
| Slow motion | RIFE (`rife-ncnn-vulkan`, `rife-v4.6`) | 4.6 | Frame interpolation on the GPU |
| Scripts | PowerShell, Node.js | Node 24 | Pipeline automation |
| Downloads | yt-dlp (+ Deno) | 2026.10.26 | Reference videos and licensed music |
| Trims | LosslessCut | 3.70.2 | Quick lossless cuts of long captures |
| GitHub | GitHub CLI, Actions | 2.104.0 | Issues, PRs, CI, releases |

</details>

<details>
<summary><b>Claude Code setup</b></summary>

<br>

| | |
| --- | --- |
| **Models** | Opus 5.6 edits and codes; Fable advises and runs the planning and review agents |
| **Skills in this repo** | `video-pipeline`, `video-edit`, `video-edit-longform`, `motion-design-edit`, `make-video`, `reel-script`, `five-pillar-review` (before every new video), `thumbnail-image-edit`, `video-director`, `release` |
| **Other skills** | `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `remotion-to-hyperframes`, `figma` |
| **MCP servers** | EffectCraft (compositor control), Freesound and Pexels (sound and stock search; keys from environment variables), Inspo (design references), Obscura (browser checks) |

House rules for Claude are in [CLAUDE.md](CLAUDE.md).

</details>

<details>
<summary><b>GitHub flow and CI/CD</b></summary>

<br>

```mermaid
flowchart LR
    I[📋 Issue on the board] --> B[🌿 Branch from master]
    B --> C[💾 Commit per round]
    C --> P[🔀 Draft PR]
    P --> CI{✅ CI + Claude review}
    CI -- fix needed --> C
    CI -- approved --> M[You merge]
    M --> T[🏷️ Tag]
    T --> R([📦 Release + render])
```

| Step | What happens |
| --- | --- |
| **Branch** | One per job, from `master`: `video/<brand>-<slug>`, `tooling/<name>`, `fix/<name>` |
| **Issue** | One per job, labelled `brand:*`, `type:*` and `area:*`, with a milestone, on the project board (Backlog → In progress → In review → Done) |
| **Pull request** | Follows the PR template (`.github/pull_request_template.md`): what changed, before/after stills, security, checks run; CI must pass; you merge |
| **CI** | Media and size guard, Gitleaks secret scan, vulnerable-dependency block, workflow and shell lint, JavaScript and PowerShell checks, `hyperframes check` on templates. Script and template checks run only when a PR touches them |
| **Claude review** | Comments on the exact line (🔒 Security, 🏗️ Architecture), re-checks its findings on every push, closes the fixed ones, and approves when none is open. It skips Dependabot PRs, which need your approval, and PRs that change its own workflow, which need your bypass |
| **Merge rule** | CI gate and CodeQL passed, one approval on the latest commit, every thread resolved, branch up to date |
| **Security** | CodeQL, secret scanning with push protection, Dependabot updates, and a weekly secret scan of the full history. Only trusted actions pinned to a commit can run |
| **Assignee** | New issues and PRs are assigned to the owner automatically |
| **Release** | A `<brand>/<slug>/vX.Y.Z` tag (`1.0.0` first release, `1.0.1` fix, `1.1.0` re-edit, `2.0.0` new cut) drafts a release; the render is attached from the editing PC and published. Tooling releases use `studio/vX.Y.Z` |

Rendering stays on the editing PC: it needs the GPU, EffectCraft and footage, which is not in git.

</details>

<details>
<summary><b>Repository layout</b></summary>

<br>

```
brands/<id>/          colours, fonts, logo, colour grade (look.json)
templates/<format>/   master HyperFrames projects: film 16:9, Short 9:16, thumbnail, intro, outro
videos/<brand>/<date>-<slug>/
  brief.md            product facts
  EDIT.md             the approved beat table
  <format>/           one HyperFrames project per format
library/              shared transitions, VFX, colour fixes, presets, sounds (with catalogs)
claude-lessons/       Claude's past mistakes, and the checks every version must pass
scripts/              new-video, ingest, render, qc, cleanup, style-study (measures a reference video)
tools/higgsfield/     example script: makes one paid Higgsfield video per run
docs/                 PIPELINE.md (process and rules), ITERATIONS.md (every round's notes),
                      TRANSITION-PLAYBOOK.md, VOX-EXPLAINER-TOOLS.md
.claude/skills/       the skills Claude uses in this repo
.github/              CI, Claude review, security and release workflows
renders/              output, not in git
```

</details>

<details>
<summary><b>Templates and brands</b></summary>

<br>

| Template | Size | Length | Scenes |
| --- | --- | --- | --- |
| `showcase-16x9` | 1920×1080 | 30 s | hero → 3 feature callouts → specs panel → outro CTA |
| `short-9x16` | 1080×1920 | 20 s | hook → 3 beats → CTA (text kept out of the platform UI) |
| `thumbnail` | 1280×720 | still | badge + two-line title + logo |
| `intro-bumper` | 1920×1080 | 3 s | logo sting |
| `outro-bumper` | 1920×1080 | 10 s | end screen with slots for YouTube's elements |

Each folder in `brands/` holds `brand.css` (colours and fonts as CSS variables), `brand.json` (name, handle, store URL), a logo and `look.json` (the colour grade every clip gets). New projects pick up brand changes automatically. To make a video longer, raise the scene host's `data-duration` (and the root's) in `index.html`.

</details>

## Good to know

- 🎧 **Music:** only tracks cleared for monetised use, placed in the project's `raw\music\`.
- 🚫 **Never in git:** renders, raw footage, conformed media, library audio and video, EffectCraft lock files. Back up raw recordings separately.
- 📖 **Full process and house rules:** [docs/PIPELINE.md](docs/PIPELINE.md).

<div align="center">
<br>
<sub>Built with HyperFrames, EffectCraft, FFmpeg and Claude Code.</sub>
</div>
