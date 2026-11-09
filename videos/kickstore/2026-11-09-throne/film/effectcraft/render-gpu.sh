#!/usr/bin/env bash
# Renders an EffectCraft comp with the GPU doing the heavy work:
#  - EffectCraft draws every layer and effect on the GPU (--gpu, Vulkan) and writes lossless TGA frames, because its
#    built-in H.264 encoder runs on the CPU (about a third of its CPU time in a test);
#  - the GPU's own video encoder makes the H.264 through Vulkan Video (h264_vulkan). This ffmpeg build's NVENC needs
#    NVIDIA driver 610 or newer (this PC has 581.57), so NVENC is reached through Vulkan instead.
# EffectCraft still decodes its source clips on the CPU: it has no hardware decoder.
# Measured on 150 frames: EffectCraft H.264 = 142.8 CPU-seconds and 44.7 dB PSNR; TGA + Vulkan = 93.3 CPU-seconds and 47.8 dB.
# Usage: bash render-gpu.sh <project.ecproj> <comp> <frames dir> <out.mp4> [fps]
set -euo pipefail
EC="/c/Program Files/ArtCraft/EffectCraft/effectcraft-cli.exe"
proj=$1 comp=$2 frames=$3 out=$4 fps=${5:-30}
mkdir -p "$frames" "$(dirname "$out")"
out="$(cd "$(dirname "$out")" && pwd)/$(basename "$out")" # verify() runs inside the frames folder, so the path must be absolute
if ! log=$("$EC" --gpu --project "$proj" render --comp "$comp" --out "$frames/f.tga" --format tga --quality best --audio off 2>&1); then
  echo "$log" >&2
  exit 1
fi
echo "$log" | tail -n 1
n=$(echo "$log" | grep -oE '[0-9]+ frames' | head -n 1 | grep -oE '[0-9]+' || true)
if [ -z "$n" ]; then
  echo "could not read the frame count from EffectCraft's output" >&2
  exit 1
fi
# Colour: BT.709 limited range, the same tags EffectCraft's own H.264 export writes.
encode() {
  ffmpeg -hide_banner -loglevel error -y -init_hw_device vulkan=vk:0 -filter_hw_device vk \
    -framerate "$fps" -start_number 0 -i "$frames/f_%05d.tga" -frames:v "$n" \
    -vf "scale=out_color_matrix=bt709:out_range=tv,format=nv12,hwupload" \
    -c:v h264_vulkan -rc_mode cqp -qp 17 -tune hq -usage record -content rendered -profile high \
    -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$out"
}
# Every encoded frame is compared with its rendered frame (decoded on the GPU). Once, with no error reported, the Vulkan
# encoder wrote a washed-out, blocky file (10 dB PSNR; good encodes measure 46+ dB), so nothing leaves unchecked.
# The stats file is written from inside the frames folder: a drive colon in a filter option breaks the filter.
verify() {
  rm -f "$frames/psnr.log"
  (cd "$frames" && ffmpeg -hide_banner -nostats -loglevel error -hwaccel cuda -i "$out" \
    -framerate "$fps" -start_number 0 -i "f_%05d.tga" -frames:v "$n" \
    -lavfi "[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[ref];[0:v]format=yuv420p[d];[d][ref]psnr=stats_file=psnr.log" \
    -f null -) || return 1
  awk -v want="$n" '{ for (i = 1; i <= NF; i++) if ($i ~ /^psnr_avg:/) { split($i, a, ":"); v = (a[2] == "inf") ? 99 : a[2] + 0;
      if (v < 38) bad++; if (min == "" || v < min) min = v; count++ } }
    END { printf "frame check: %d of %d frames, worst %.1f dB, %d under 38 dB\n", count, want, min, bad + 0; exit !(count == want && bad == 0) }' "$frames/psnr.log"
}
for attempt in 1 2 3; do
  encode
  if verify; then
    echo "encoded $n frames on the GPU and verified every frame -> $out"
    exit 0
  fi
  echo "GPU encode attempt $attempt failed the frame check; encoding again" >&2
done
echo "the GPU encode failed the frame check 3 times; $out is not usable" >&2
exit 1
