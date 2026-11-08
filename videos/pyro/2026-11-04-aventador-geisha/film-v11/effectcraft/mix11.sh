#!/usr/bin/env bash
# Sound for the v11 film (film11.jsx), same as v10, 60.0 s: v9 mix plus a zap on each world swap. Jim Yosef - Samurai [NCS Release] from 10.713 s (2 bars later than v8),
# with bar 10 of the build cut out (track 49.379-52.045 s; bars 9, 10 and 11 correlate at 0.99, so bar 9 runs
# straight into bar 11 with a 20 ms crossfade on the bar line). Drop 1 lands on film frame 360, the build on 1000,
# drop 2's first hit on 1560 (52.0 s), where the end screen opens; drop 2 plays under it and fades out by 60.0 s.
# SFX peaks land on their frames. SFX: CC0 Freesound sounds found through the Openverse API (CREDITS-openverse.md)
# and Pixabay library sounds.
# Usage: bash mix11.sh <film-video.mp4> <out.mp4>
set -euo pipefail
DROP="$(cd "$(dirname "$0")/../.." && pwd)"
MUSIC="$DROP/raw/music/samurai.wav"
SFX="$DROP/film-v7/assets/sfx"
LEN=60.0
IN=10.71333        # track time at film 0
CUT_A=49.37867     # track bar 10 starts (film 1160)
CUT_B=52.04533     # track bar 11 starts; it follows bar 9 directly
XF=0.02            # crossfade on the bar line, centred on it

# file|trim start|trim length|film time (s) the peak lands on|peak offset inside the trim|volume
CUES=(
  "flashback-whoosh|0.6|2.2|1.0|1.017|1.2"     # title breathes in
  "whoosh-cinematic|1.6|1.6|4.0|0.9|0.5"       # 10 the fly-over dives into the dark roof (frame 120)
  "low-impact|0|2.5|4.0|0.63|0.22"
  "wipe-whoosh|0|1.0|8.6667|0.42|0.5"          # 1 speed-ramp cut (260)
  "low-impact|0|2.5|8.6667|0.63|0.25"
  "sparkle|0|1.8|10.8|0.09|0.35"               # 2 the iris opens in the hub (324)
  "flashback-whoosh|0.6|2.2|11.0667|1.017|2.5" # 2 the next shot appears inside the wheel
  "whoosh-cinematic|1.6|1.6|11.8667|0.9|0.42"  # 2 the camera flies through the iris
  "riser|6.4|3.632|12.0|3.632|0.3"             # 2 builds into the drop
  "low-impact|0|2.5|12.0|0.63|0.45"            # drop 1 (360)
  "taiko-hit|0|1.87|12.0|0.48|0.55"
  "wipe-whoosh|0|1.0|15.3333|0.42|0.4"         # 13 the geisha breaks out of the frame (460)
  "low-impact|0|2.5|15.3333|0.63|0.22"
  "zap|0|0.22|16.6667|0.09|0.35"               # 7 world swap 1: the night street behind the day car (500)
  "zap|0|0.22|19.3333|0.09|0.35"               # 7 world swap 2: the next street behind the night car (580)
  "sword-unsheathe|0|2.8|22.5|2.31|0.45"       # 3 the sword is drawn
  "katana-slash|0|0.65|22.6667|0.03|0.65"      # 3 katana slash (680)
  "taiko-hit|0|1.87|22.6667|0.48|0.5"
  "metal-impact|0|1.8|22.6667|0.06|0.35"
  "zap|0|0.22|23.3333|0.09|0.4"                # 4 world swaps (700, 720, 740)
  "zap|0|0.22|24.0|0.09|0.4"
  "zap|0|0.22|24.6667|0.09|0.4"
  "sword-swing|0|0.38|25.0667|0.06|0.4"        # 4 the car drops out (752)
  "wipe-whoosh|0|1.0|25.3333|0.42|0.4"         # 9 slide-in from the right (760)
  "wipe-whoosh|0|1.0|28.0|0.42|0.4"            # 9 slide-in from the left (840)
  "whoosh-cinematic|1.6|1.6|33.3333|0.9|0.45"  # 11 the orbit spins up through the gap into the wheel (1000)
  "low-impact|0|2.5|33.3333|0.63|0.3"
  "wipe-whoosh|0|1.0|49.3333|0.42|0.35"        # 6 zoom out of the plate as the pause begins (1480)
  "rin-gong|0|0.5|49.3333|0.0|0.5"
  "sparkle|0|1.8|51.3333|0.09|0.25"            # 6 the plate clears on the hit (1540)
  "katana-slash|0|0.65|52.0|0.03|0.5"          # end screen: the streak cuts it open on the drop-2 hit (1560)
  "taiko-hit|0|1.87|52.0|0.48|0.7"
  "low-impact|0|2.5|52.0|0.63|0.55"
  "metal-impact|0|1.8|52.0|0.06|0.3"
  "rin-gong|0|0.5|52.0|0.0|0.45"
)

lenA=$(node -e "console.log(($CUT_A - $IN + $XF / 2).toFixed(5))")
inputs=(-i "$1" -ss "$IN" -t "$lenA" -i "$MUSIC" -ss "$(node -e "console.log(($CUT_B - $XF / 2).toFixed(5))")" -t 25 -i "$MUSIC")
filters="[1:a][2:a]acrossfade=d=$XF:c1=tri:c2=tri,volume=0.5,afade=t=in:st=0:d=0.6,afade=t=out:st=58.6:d=1.4,apad=whole_dur=$LEN,atrim=0:$LEN[m];"
mixes="[m]"
n=3
for cue in "${CUES[@]}"; do
  IFS='|' read -r file start len at peak vol <<< "$cue"
  inputs+=(-ss "$start" -t "$len" -i "$SFX/$file.mp3")
  delay=$(node -e "console.log(Math.max(0, Math.round(($at - $peak) * 1000)))")
  filters+="[$n:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${delay}|${delay},volume=$vol[s$n];"
  mixes+="[s$n]"
  n=$((n + 1))
done
# Stacked hits push the peaks: trim and limit so the true peak stays under -1 dBTP. Drop 2 under the end screen is
# the loudest stretch, so the trim is 0.8 dB lower than v8's (1.17) to land on -14 LUFS.
filters+="${mixes}amix=inputs=$((n - 2)):normalize=0:duration=first,volume=1.07,alimiter=limit=0.79:attack=5:release=50:level=0[a]"

ffmpeg -hide_banner -loglevel error -y "${inputs[@]}" -filter_complex "$filters" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -ar 48000 -t "$LEN" "$2"
