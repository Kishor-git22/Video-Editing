# Vox explainer tools

What was added for WhyThoVerse's Vox-style explainers, where it lives and how the pipeline uses it. Everything here is free: no account, subscription, API key or credits.

| Tool | Where | Licence | Pinned at |
| --- | --- | --- | --- |
| Paper-collage scene kit (ported `/vox`) | `templates/explainer-vox-9x16/` | MIT (claude-animation-skills); map data public domain | `artemnovitckii/claude-animation-skills@e225238a715e5533c0c8f1579eb159a2b849760a`, three.js 0.169.0 |
| video-director skill and QA scripts | `.claude/skills/video-director/` | MIT (win4r) | `win4r/video-director@4ea7a14f5ef164587c39447387d270cd56a5c88b` |
| earshot (sound effects made in code, CPU) | `E:\video-tools\venv` (outside the repo) | MIT; its output is free for any use | `Leonxlnx/earshot@7a7f7c5c70d4a763a1eca4b3666af7c77e313f97` |
| Style-study library | `library/style-study/vox/`, `scripts/style-study.ps1` | Our own; method credit to reanimate (MIT) | reanimate `3f7a55a2986a84ca2173e86ee9127eefe31d046d` (read, not installed) |
| Reference only | `library/style-study/vox/README.md` | MIT | `doorlessai/explainer-video@47369c4ae24036b039a5edf14ee260b03a516355` (style notes, not installed) |

No remote install script was run. `install.sh` and `setup.sh` from claude-animation-skills, and the explainer-video MCP server, are not used.

## Where each fits in the pipeline

1. **Before planning:** read `library/style-study/vox/lessons.md` with `claude-lessons/MISTAKES.md`.
2. **New drop:** `.\scripts\new-video.ps1 -Brand whythoverse -Slug <slug> -Formats explainer` copies the scene kit with WTV's brand tokens. One scene file per point; see `templates/explainer-vox-9x16/README.md`.
3. **Planning and review:** the `video-director` skill's principles and its two checks:
   - `check_timeline.py` validates the plan before any code.
   - `qa_video.py` measures the render: first frame, flashes, freezes, cuts, loudness, and hook, beats and phone sheets.
   - The repo `CLAUDE.md`, `docs/PIPELINE.md` and `GATE.md` win where they differ. Its decode is patched to `-hwaccel cuda`, and its libx264 encode advice is marked as overridden by the GPU-only rule.
4. **Sound:** `earshot make "<sound in words>" -o <file>.wav` makes paper rustles, tears, card slides, swipes and pops on the CPU, with no model and no network. Put the files in the drop's ignored `assets/sfx/` and credit "earshot (MIT)". The `listen` extra (torch and models, about 2 GB) is not installed.
5. **Studying references:** `.\scripts\style-study.ps1 -Url <link> -Id <id>` (see the library README).

## Commands

```powershell
# Python for earshot and the video-director scripts (uv-managed CPython 3.12, outside the repo)
$py = "E:\video-tools\venv\Scripts\python.exe"
& "E:\video-tools\venv\Scripts\earshot.exe" make "paper sheet rustle, short" -o rustle.wav
& $py -I .claude\skills\video-director\scripts\qa_video.py renders\whythoverse\<drop>\short.mp4 --out renders\whythoverse\<drop>\iteration-N\_temp\qa
& $py -I .claude\skills\video-director\scripts\check_timeline.py <timeline.json>
```

To rebuild the venv on another machine (AVG's HTTPS scanning needs `--system-certs`):

```powershell
uv venv E:\video-tools\venv --python 3.12
uv pip install --system-certs --python E:\video-tools\venv\Scripts\python.exe "earshot @ git+https://github.com/Leonxlnx/earshot@7a7f7c5c70d4a763a1eca4b3666af7c77e313f97" numpy Pillow
```

## Known issues

- **Broken Chrome cache (fixed 2026-12-19):** the Chrome cached for HyperFrames 0.9.12 had lost `icudtl.dat` and its DLLs, so `check` and `snapshot` failed with "Invalid file descriptor to ICU data". `npx hyperframes@0.9.12 browser ensure --force` downloaded it again (free, Chrome for Testing); `HYPERFRAMES_BROWSER_PATH` is no longer needed. If it happens again after a disk cleanup, run the same command. Plain `doctor` does not notice the missing files.
- **Known check warnings:** `hyperframes check` on the scene kit passes with two known warnings: the large style-kit file (535 lines) and D3D shader-compiler notes (X3595).

## Not added: FreeVideo

FreeVideo (Apache-2.0 code) would run MiniMax H3 video generation locally. It was not downloaded.

**This PC:**
- RTX 3060 Ti, 8 GB VRAM, compute 8.6, and 31.9 GB RAM. That meets FreeVideo's floor (compute 8.0+, 8 GB VRAM, 16 GB RAM) at its minimum, so expect slow, low-resolution clips.
- The model is about 22.9 GB, plus a separate text encoder and decoders. E: has 38 GB free and C: 22 GB.

**The weights' licence:** MiniMax H3 Community License, dated 2026-08-02. As read on Hugging Face (`OpenVDN/vdn-minimax-h3-edge`):
- **Territory:** worldwide except the EU, UK, South Korea and the USA. India is inside it. The licence does not say whether "use" is where the maker is or where viewers are, and YouTube viewers include excluded countries.
- **Commercial use:** outputs belong to the user, and commercial use is allowed. It needs written permission above US$20 million revenue a year, and "MiniMax H3" shown on the UI of a commercial product or service (unclear for a YouTube channel).
- **Disclosure:** public posting must clearly disclose that the content is machine-generated (acceptable-use item 12).
- **Training:** outputs may not be used to improve other AI models.
- **Other rules:** no unlicensed financial, legal or medical advice (item 20; WTV money videos already carry "Education, not investment advice"). Hong Kong law applies.
- **Access:** no Hugging Face account or token is needed.
