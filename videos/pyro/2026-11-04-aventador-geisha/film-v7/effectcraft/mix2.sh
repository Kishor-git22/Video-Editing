#!/usr/bin/env bash
# Sound for transition reel 2: Nekozilla from 35.6893 s (bar 7 = the drop) plus Pixabay SFX trimmed around their
# loudest moment so each peak lands on its cut. Usage: bash mix2.sh <reel2-video.mp4> <out.mp4>
set -euo pipefail
DROP="$(cd "$(dirname "$0")/../.." && pwd)"
MUSIC="$DROP/raw/music/nekozilla.wav"
SFX="$DROP/film-v7/assets/sfx"

# Each cue: file|trim start|trim length|reel time (s) the peak lands on|peak offset inside the trim|volume
CUES=(
  "whoosh-cinematic|1.6|1.6|3.7667|0.9|0.45"   # 1 speed-ramp cut
  "impact-bass-2|1.7|0.9|7.0333|0.15|0.45"     # 2 rim flies off
  "whoosh|0|0.57|7.2|0.15|0.4"                 # 2 dive through the wheel
  "sparkle|0|1.8|8.4833|0.15|0.3"              # 3 neon trace starts
  "whoosh-short|0|0.57|10.8|0.15|0.35"         # 3 next shot appears in the car
  "whoosh|0|0.57|11.2333|0.15|0.4"             # 3 window opens to full frame
  "riser|0|10.032|13.1333|10.032|0.2"          # 4 build into the drop
  "impact-bass-1|0|2.1|13.1333|0.1|0.55"       # 4 drop
  "glitch-1|0.6|0.35|13.1333|0.2|0.35"         # 4 impact frames
  "glitch-2|1.0|0.3|15.0|0.15|0.3"             # 5 world swap 1
  "glitch-2|1.0|0.3|15.4667|0.15|0.3"          # 5 world swap 2
  "glitch-2|1.0|0.3|15.9333|0.15|0.3"          # 5 world swap 3
  "whoosh-short|0|0.57|16.3|0.15|0.35"         # 5 car drops out
  "whoosh-cinematic|1.6|1.6|18.7667|0.9|0.45"  # 6 zoom out of the plate
  "sparkle|0|1.8|20.15|0.15|0.3"               # 6 light sweep reveals BM CARS
)

inputs=(-i "$1" -ss 35.6893 -t 24.4 -i "$MUSIC")
filters="[1:a]volume=0.46,afade=t=out:st=23.4:d=1[m];"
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
# The stacked impacts push the peaks: trim 0.7 dB and limit at -2 dBFS so true peak stays under -1 dBTP.
filters+="${mixes}amix=inputs=$((n - 1)):normalize=0:duration=first,volume=0.92,alimiter=limit=0.79:attack=5:release=50:level=0[a]"

ffmpeg -hide_banner -loglevel error -y "${inputs[@]}" -filter_complex "$filters" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest "$2"
