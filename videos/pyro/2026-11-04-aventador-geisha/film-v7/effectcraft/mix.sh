#!/usr/bin/env bash
# Adds the reel's sound: Nekozilla from 39.4422 s (so reel bar 5 is the drop) plus Pixabay SFX on each transition.
# Usage: bash mix.sh <reel-video.mp4> <out.mp4>
set -euo pipefail
DROP="$(cd "$(dirname "$0")/../.." && pwd)"
MUSIC="$DROP/raw/music/nekozilla.wav"
SFX="$DROP/film-v6/assets/sfx"

# Whooshes start ~0.25 s early so their peak lands on the cut; the riser is trimmed to end on the drop.
ffmpeg -hide_banner -loglevel error -y \
  -i "$1" \
  -ss 39.4422 -t 16.9 -i "$MUSIC" \
  -ss 0.6633 -i "$SFX/riser.mp3" \
  -i "$SFX/whoosh-short.mp3" \
  -i "$SFX/whoosh.mp3" \
  -i "$SFX/impact-bass-1.mp3" \
  -filter_complex "\
[1:a]volume=0.46,afade=t=out:st=15.9:d=1[m];\
[2:a]volume=0.22[r];\
[3:a]asplit=4[w1][w2][w4][w7];\
[w1]adelay=1617|1617,volume=0.35[a1];\
[w2]adelay=3517|3517,volume=0.35[a2];\
[w4]adelay=7250|7250,volume=0.35[a4];\
[w7]adelay=13033|13033,volume=0.35[a7];\
[4:a]asplit=2[s3][s6];\
[s3]adelay=5333|5333,volume=0.4[a3];\
[s6]adelay=10917|10917,volume=0.4[a6];\
[5:a]adelay=9367|9367,volume=0.45[a5];\
[m][r][a1][a2][a3][a4][a5][a6][a7]amix=inputs=9:normalize=0:duration=first[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest "$2"
