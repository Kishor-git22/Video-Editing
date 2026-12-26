#!/usr/bin/env bash
# Fails unless a tag is <brand>/<slug>/vX.Y.Z or studio/vX.Y.Z (Semantic Versioning, no leading zeros).
# Usage: check-release-tag.sh <tag>
set -euo pipefail

tag="${1:?tag required}"
number='(0|[1-9][0-9]*)'
name='[a-z0-9]+(-[a-z0-9]+)*'

if [[ "$tag" =~ ^(studio|$name/$name)/v$number\.$number\.$number$ ]]; then
  echo "Release tag $tag is valid."
else
  echo "::error::Tag '$tag' is not <brand>/<slug>/vX.Y.Z or studio/vX.Y.Z, e.g. kickstore/igris/v1.0.0"
  exit 1
fi
