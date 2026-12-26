<!--
Title: conventional prefix + scope + short summary, e.g.
  feat(edit): beat-locked whip pans for the drop chorus
  fix(render): re-encode chunks that fail the PSNR check
Scopes: edit, render, pipeline, library, ci, docs.
Never include ticket ids, tracker links, Co-Authored-By lines, or a list of changed files.
Delete every section marked (if applicable) that does not apply.
-->

**Product:** AI Video Editor
**Implementation Type:** Feature | Bug | Improvement | Ad-hoc request | Security | Hotfix
**Branch:** `<branch>` → `master`

Closes #<issue>  <!-- or: Part of #<issue> -->

## <Feature | Bug | Improvement | Ad-hoc request | Security | Hotfix>

<!-- 2–3 lines. For a bug, the root cause. -->

## Before Implementation

<!-- How it worked or looked, and what was wrong. For a video: the notes being answered, with timestamps. -->

## Changes & Fixes

<!-- What changed: beats, transitions, grade, sound, scripts. -->

## After Implementation & Benefits

<!-- The new behaviour or look, and why it is better. -->

## Visual Documentation (if applicable)

<!-- Video PRs: before/after stills at 1920 × 1080 for each changed beat, and the share-copy render.
     Attach them to this PR (drag and drop); never commit renders or stills outside previews/. -->

| Beat / time | Before | After |
| --- | --- | --- |
|  |  |  |

## Flow Before / After (if applicable)

<!-- Mermaid diagrams when a pipeline or workflow changes. -->

## Configuration & Infrastructure (if applicable)

<!-- CI workflows, scripts' parameters, tool versions, .gitignore. -->

## Security Impact

<!-- Either only "Risk: none", or all five lines: -->
- **Risk:** none | low | medium | high
- **OWASP references applied:**
- **Attack surface change:**
- **Controls applied:**
- **Residual risk / follow-up:**

## Security Checklist

<!-- Tick only what is true; otherwise write "— N/A (reason)". -->
- [ ] Input and data: external input (files, URLs, downloads) validated; paths stay inside the repo
- [ ] Access control: no new permissions, tokens or workflow scopes
- [ ] Secrets: no keys, tokens or credentials in code, logs or commits (Gitleaks passed)
- [ ] No regressions: existing scripts and templates still pass their checks
- [ ] Dependencies: new tools or packages pinned and checked for known issues
- [ ] Testing: checks below were actually run
- [ ] Reporting: security findings outside this PR reported, not silently fixed

## Lessons Gate (every video PR, every iteration)

<!-- Required for any PR that shows a new version of a video, for every brand. Paste claude-lessons/GATE.md
     with each box ticked only when it was actually checked, or "N/A (reason)". A failed check is fixed before the PR. -->

- [ ] G1 full-size frames · [ ] G2 reference side by side · [ ] G3 library status · [ ] G4 clean ranges
- [ ] G5 sharpness per shot · [ ] G6 on the beat · [ ] G7 grade approved on stills · [ ] G8 transitions picked by the user
- [ ] G9 delivery spec · [ ] G10 GPU, timing, hand-over · [ ] G11 five-pillar review approved (new drops)

## Checks Run (if applicable)

<!-- Each check and its real result: CI jobs, qc.ps1, hyperframes check, full-size frame checks, PSNR, loudness. -->

## Manual Verification

<!-- The real steps and where they were verified (preview, rendered file, phone-size view). -->

## Release & Rollback

<!-- Release: tag <brand>/<slug>/vX.Y.Z on approval (1.0.0 first release, 1.0.1 fix, 1.1.0 re-edit, 2.0.0 new cut), attach the 1080p render, publish.
     Rollback: the previous iteration's release and project folder. -->

## Out of Scope / Known Limitations

## Reviewer Notes
