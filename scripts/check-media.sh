#!/usr/bin/env bash
set -euo pipefail

FILE="${1:-output/final/sunnysip-landscape.mp4}"
if [ ! -f "$FILE" ]; then
  echo "ERROR: Media file not found: $FILE" >&2
  exit 1
fi

echo "=== FFprobe Media Inspection: $FILE ==="
ls -lh "$FILE"
ffprobe -v error -show_entries format=filename,duration,size,bit_rate \
  -show_entries stream=index,codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,pix_fmt \
  -of default=noprint_wrappers=1 "$FILE"
