#!/usr/bin/env bash
# Sound for transition reel 4 (same timeline as reel 3, new wheel-portal and light-surge cues): Jim Yosef - Samurai [NCS Release] from 9.579 s (its drop at 22.712 s lands on the
# katana slash, reel 13.133 s) plus themed SFX, each trimmed so its loudest moment lands on its frame.
# SFX: CC0 Freesound sounds found through the Openverse API (CREDITS-openverse.md) and Pixabay library sounds.
# Usage: bash mix4.sh <reel4-video.mp4> <out.mp4>
set -euo pipefail
DROP="$(cd "$(dirname "$0")/../.." && pwd)"
MUSIC="$DROP/raw/music/samurai.wav"
SFX="$DROP/film-v7/assets/sfx"

# file|trim start|trim length|reel time (s) the peak lands on|peak offset inside the trim|volume
CUES=(
  "wipe-whoosh|0|1.0|3.9333|0.42|0.5"          # 1 speed-ramp cut
  "low-impact|0|2.5|3.9333|0.63|0.25"
  "sparkle|0|1.8|6.1333|0.09|0.35"             # 2 the iris opens in the hub
  "flashback-whoosh|0.6|2.2|6.4|1.017|2.5"     # 2 the next shot appears inside the wheel (a quiet file, hence 2.5)
  "whoosh-cinematic|1.6|1.6|7.0667|0.9|0.4"    # 2 the camera flies through the iris
  "low-impact|0|2.5|7.2|0.63|0.3"              # 2 lands in the glow shot
  "riser|6.4|3.632|11.3|3.632|0.32"            # 3 the car's light builds to the white-out
  "whoosh-cinematic|1.6|1.6|11.2|0.9|0.35"     # 3 white-out on the hit
  "low-impact|0|2.5|11.3|0.63|0.4"
  "taiko-hit|0|1.87|11.3|0.48|0.6"
  "sword-unsheathe|0|2.8|12.95|2.31|0.45"      # 4 the sword is drawn before the drop
  "katana-slash|0|0.65|13.1333|0.03|0.65"      # 4 katana slash on the drop
  "taiko-hit|0|1.87|13.1333|0.48|0.5"
  "metal-impact|0|1.8|13.1333|0.06|0.35"
  "zap|0|0.22|14.7|0.09|0.4"                   # 5 world swaps
  "zap|0|0.22|15.0333|0.09|0.4"
  "zap|0|0.22|15.3667|0.09|0.4"
  "sword-swing|0|0.38|15.5333|0.06|0.4"        # 5 car drops out
  "wipe-whoosh|0|1.0|19.4667|0.42|0.45"        # 6 zoom out of the plate
  "low-impact|0|2.5|19.4667|0.63|0.3"
  "rin-gong|0|0.5|21.9|0.0|0.55"               # 6 BM CARS revealed
)

inputs=(-i "$1" -ss 9.579 -t 25.2 -i "$MUSIC")
filters="[1:a]volume=0.5,afade=t=out:st=24.5:d=0.7[m];"
mixes="[m]"
n=2
for cue in "${CUES[@]}"; do
  IFS='|' read -r file start len at peak vol <<< "$cue"
  inputs+=(-ss "$start" -t "$len" -i "$SFX/$file.mp3")
  delay=$(node -e "console.log(Math.max(0, Math.round(($at - $peak) * 1000)))")
  filters+="[$n:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${delay}|${delay},volume=$vol[s$n];"
  mixes+="[s$n]"
  n=$((n + 1))
done
# Stacked hits push the peaks: trim and limit so the true peak stays under -1 dBTP.
filters+="${mixes}amix=inputs=$((n - 1)):normalize=0:duration=first,volume=1.03,alimiter=limit=0.79:attack=5:release=50:level=0[a]"

ffmpeg -hide_banner -loglevel error -y "${inputs[@]}" -filter_complex "$filters" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest "$2"
