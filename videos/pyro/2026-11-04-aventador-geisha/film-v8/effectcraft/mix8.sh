#!/usr/bin/env bash
# Sound for the v8 film (film8.jsx): Jim Yosef - Samurai [NCS Release] from 5.38 s, so its drop (22.712 s) lands on
# film frame 520 and drop 2's first hit on 60.0 s, where the picture cuts to black. The music stops 0.45 s into that
# hit and the impact and gong ring out under the end card to 62 s. SFX peaks land on their frames. The build
# (0:38.7-0:57.3) has no effects: its accelerating snare roll drives the cuts on its own.
# SFX: CC0 Freesound sounds found through the Openverse API (CREDITS-openverse.md) and Pixabay library sounds.
# Usage: bash mix8.sh <film-video.mp4> <out.mp4>
set -euo pipefail
DROP="$(cd "$(dirname "$0")/../.." && pwd)"
MUSIC="$DROP/raw/music/samurai.wav"
SFX="$DROP/film-v7/assets/sfx"
LEN=62.0

# file|trim start|trim length|film time (s) the peak lands on|peak offset inside the trim|volume
CUES=(
  "flashback-whoosh|0.6|2.2|1.6|1.017|1.6"     # title breathes in
  "whoosh-cinematic|1.6|1.6|9.3333|0.9|0.5"    # 10 the fly-over dives into the dark roof (frame 280)
  "low-impact|0|2.5|9.3333|0.63|0.22"
  "wipe-whoosh|0|1.0|14.0|0.42|0.5"            # 1 speed-ramp cut (420)
  "low-impact|0|2.5|14.0|0.63|0.25"
  "sparkle|0|1.8|16.1333|0.09|0.35"            # 2 the iris opens in the hub (484)
  "flashback-whoosh|0.6|2.2|16.4|1.017|2.5"    # 2 the next shot appears inside the wheel
  "whoosh-cinematic|1.6|1.6|17.2|0.9|0.42"     # 2 the camera flies through the iris
  "riser|6.4|3.632|17.3333|3.632|0.3"          # 2 builds into the drop
  "low-impact|0|2.5|17.3333|0.63|0.45"         # drop 1 (520)
  "taiko-hit|0|1.87|17.3333|0.48|0.55"
  "wipe-whoosh|0|1.0|20.6667|0.42|0.4"         # 13 the geisha breaks out of the frame (620)
  "low-impact|0|2.5|20.6667|0.63|0.22"
  "zap|0|0.22|22.0|0.09|0.3"                   # 7 world swaps on beats 2 and 4 (660, 700, 740)
  "zap|0|0.22|23.3333|0.09|0.3"
  "zap|0|0.22|24.6667|0.09|0.3"
  "sword-unsheathe|0|2.8|27.8333|2.31|0.45"    # 3 the sword is drawn
  "katana-slash|0|0.65|28.0|0.03|0.65"         # 3 katana slash (840)
  "taiko-hit|0|1.87|28.0|0.48|0.5"
  "metal-impact|0|1.8|28.0|0.06|0.35"
  "zap|0|0.22|28.6667|0.09|0.4"                # 4 world swaps (860, 880, 900)
  "zap|0|0.22|29.3333|0.09|0.4"
  "zap|0|0.22|30.0|0.09|0.4"
  "sword-swing|0|0.38|30.4|0.06|0.4"           # 4 the car drops out (912)
  "wipe-whoosh|0|1.0|30.6667|0.42|0.4"         # 9 slide-in from the right (920)
  "wipe-whoosh|0|1.0|33.3333|0.42|0.4"         # 9 slide-in from the left (1000)
  "whoosh-cinematic|1.6|1.6|38.6667|0.9|0.45"  # 11 the orbit spins up through the gap into the wheel (1160)
  "low-impact|0|2.5|38.6667|0.63|0.3"
  "wipe-whoosh|0|1.0|57.3333|0.42|0.35"        # 6 zoom out of the plate as the pause begins (1720)
  "rin-gong|0|0.5|57.3333|0.0|0.5"
  "sparkle|0|1.8|59.3333|0.09|0.25"            # 6 the plate clears on the hit (1780)
  "taiko-hit|0|1.87|60.0|0.48|0.7"             # drop-2 hit: cut to black (1800)
  "low-impact|0|2.5|60.0|0.63|0.55"
  "metal-impact|0|1.8|60.0|0.06|0.3"
  "rin-gong|0|0.5|60.0|0.0|0.45"
)

inputs=(-i "$1" -ss 5.38 -t 60.45 -i "$MUSIC")
filters="[1:a]volume=0.5,afade=t=in:st=0:d=0.6,afade=t=out:st=60.08:d=0.37,apad=whole_dur=$LEN[m];"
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
filters+="${mixes}amix=inputs=$((n - 1)):normalize=0:duration=first,volume=1.17,alimiter=limit=0.79:attack=5:release=50:level=0[a]"

ffmpeg -hide_banner -loglevel error -y "${inputs[@]}" -filter_complex "$filters" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -ar 48000 -t "$LEN" "$2"
