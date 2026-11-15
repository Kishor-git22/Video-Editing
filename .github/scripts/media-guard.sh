#!/usr/bin/env bash
# Fails when a change adds footage, audio, LUTs or stray images to git, or any file over the size limit.
# Usage: media-guard.sh <base-commit>   (checks files added or modified between <base-commit> and HEAD)
set -euo pipefail

base="${1:?base commit required}"
max_bytes=$((25 * 1024 * 1024))

never='\.(wav|mp3|ogg|flac|m4a|aac|mp4|mov|webm|mkv|avi|cube|exr|tga)$'
image='\.(png|jpe?g|webp|gif)$'
# Images allowed only where the repo keeps small brand and preview stills.
image_ok='(^|/)(previews|assets/brand)/|^brands/|^templates/[^/]+/assets/footage/|^\.claude/skills/.+/public/'

fail=0
while IFS= read -r -d '' file; do
  [ -f "$file" ] || continue
  if [[ "$file" =~ $never ]]; then
    echo "::error file=$file::media file in git (footage, audio and LUTs stay out of git)"
    fail=1
  elif [[ "$file" =~ $image ]] && ! [[ "$file" =~ $image_ok ]]; then
    echo "::error file=$file::image outside previews/, assets/brand/ or brands/"
    fail=1
  fi
  size=$(stat -c %s "$file")
  if [ "$size" -gt "$max_bytes" ] && [[ "$file" != *.ecproj ]]; then
    echo "::error file=$file::file is $((size / 1048576)) MB (limit 25 MB)"
    fail=1
  fi
done < <(git diff -z --name-only --diff-filter=AM "$base" HEAD)

if [ "$fail" -eq 0 ]; then echo "No media or oversized files added."; fi
exit "$fail"
