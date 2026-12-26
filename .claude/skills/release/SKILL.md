---
name: release
description: Use to version, tag and publish any GitHub release in this repo - an approved video, a fix to a released video, or a studio (tooling) release. Every tag is <brand>/<slug>/vX.Y.Z or studio/vX.Y.Z, e.g. kickstore/igris/v1.0.0.
argument-hint: "<videos/<brand>/<drop> path, or studio>"
user-invocable: true
metadata: { "tags": "release, version, tag, semver, github" }
---

# /release: version, tag and publish

Only after the user has approved the final version. A new tag is public and permanent: never move, reuse or delete one.

## 1. Pick the version

Tags are `<brand>/<slug>/vX.Y.Z` for a video and `studio/vX.Y.Z` for tooling, lower case, always three numbers.

| Change | Video | Studio | Example |
| --- | --- | --- | --- |
| First public release | | | `1.0.0` |
| Small fix | typo, audio level, thumbnail | bug or docs fix | `1.0.0` → `1.0.1` |
| Bigger update | re-edit of the same cut | new skill, script or check | `1.0.1` → `1.1.0` |
| New major | new cut or new footage | breaks existing commands or layout | `1.1.0` → `2.0.0` |

Iteration numbers (v1 to v9) are not versions. They stay in `docs/ITERATIONS.md` and in the release title.

See what exists: `git ls-remote --tags origin "refs/tags/<brand>/<slug>/*"`

## 2. Check and tag

Run from the approved commit, already pushed and with CI green:

```bash
bash .github/scripts/check-release-tag.sh "<tag>"
git tag -a "<tag>" -m "<title>" && git push origin "refs/tags/<tag>"
```

The Release workflow checks the tag again and drafts the release. If it fails, stop and read the log.

## 3. Fill in and publish

1. Notes from `docs/ITERATIONS.md`: YouTube link, what is attached, checks actually run, music credit.
2. Title: `<BRAND>: <product> <version> (iteration vN)`.
3. Attach the 1080p share copy, thumbnail and pictures: `gh release upload "<tag>" <files>`. 4K masters stay on disk.
4. `gh release edit "<tag>" --draft=false`, then open the release and check that every link and image works.
5. Record the tag and link in `docs/ITERATIONS.md`.
