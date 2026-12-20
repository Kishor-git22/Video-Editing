#!/usr/bin/env bash
# Renders the compound-interest Short at 1080 x 1920, 60 fps, GPU only:
#   1. HyperFrames writes a PNG sequence (WebGL capture on the GPU) to E: (C: has little free space).
#   2. ffmpeg encodes it with h264_vulkan and muxes explainer/assets/audio/mix.wav (run tools/make-mix.js first).
#   3. Every encoded frame is compared with its PNG (PSNR-Y in psnr.log; worst must stay at or above 38 dB, G12).
# Usage (from the repo root): bash videos/whythoverse/2026-12-19-compound-interest/tools/render-gpu.sh
set -euo pipefail
drop="videos/whythoverse/2026-12-19-compound-interest"
frames="E:/video-tools/renders/wtv-ci-v1-frames"
out="renders/whythoverse/2026-12-19-compound-interest/short.mp4"
mkdir -p "$(dirname "$out")"

(cd "$drop/explainer" && rm -rf "$frames" && npx --yes hyperframes@0.9.12 render --format png-sequence --fps 60 --browser-gpu --quality delivery -o "$frames")

ffmpeg -hide_banner -loglevel error -y -init_hw_device vulkan=vk:0 -filter_hw_device vk \
  -framerate 60 -i "$frames/frame_%06d.png" -i "$drop/explainer/assets/audio/mix.wav" -map 0:v -map 1:a \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=nv12,hwupload" \
  -c:v h264_vulkan -rc_mode cqp -qp 17 -tune hq -usage record -content rendered -profile high \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 256k -shortest -movflags +faststart "$out"

ffmpeg -hide_banner -loglevel error -hwaccel cuda -i "$out" -framerate 60 -i "$frames/frame_%06d.png" \
  -lavfi "[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[ref];[0:v]format=yuv420p[d];[d][ref]psnr=stats_file=psnr.log" -f null -
echo "Encoded $out; per-frame PSNR in psnr.log"
