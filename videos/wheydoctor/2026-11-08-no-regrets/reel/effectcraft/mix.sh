#!/usr/bin/env bash
# Sound and delivery for the Whey Doctor reel. Writes two files: one with the reference reel's audio, copied untouched,
# and one silent, for adding the same sound with Instagram's "Use audio" (the safer way to post it).
# Usage: bash mix.sh <video.mp4> <output folder>
set -euo pipefail
video=$1 out=$2
ref="$(dirname "$0")/../../refs/ref.mp4"
mkdir -p "$out"
ffmpeg -hide_banner -loglevel error -y -i "$video" -i "$ref" -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart "$out/whey-doctor-reel.mp4"
ffmpeg -hide_banner -loglevel error -y -i "$video" -map 0:v:0 -c copy -movflags +faststart "$out/whey-doctor-reel-no-audio.mp4"
