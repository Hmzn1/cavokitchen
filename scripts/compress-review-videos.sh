#!/usr/bin/env bash
# Shrinks review videos for the web: 720x1280, H.264, and "faststart" so a browser
# can start playing without downloading the whole file.
# Usage: bash scripts/compress-review-videos.sh <folder with originals> <output folder>
# Then upload the output files to the R2 bucket behind media.cavokitchen.com/reviews/,
# keeping the same names (review-01.mp4 ...), so the site needs no change.
set -euo pipefail
in="${1:?folder with the original .mp4 files}"; out="${2:?output folder}"
mkdir -p "$out"
for f in "$in"/*.mp4; do
  name="$(basename "$f")"
  echo "== $name"
  ffmpeg -hide_banner -loglevel error -y -i "$f" \
    -vf "scale=-2:'min(1280,ih)'" \
    -c:v libx264 -preset slow -crf 26 -profile:v high -pix_fmt yuv420p \
    -c:a aac -b:a 96k -ac 2 \
    -movflags +faststart \
    "$out/$name"
  printf '   %s -> %s\n' "$(du -h "$f" | cut -f1)" "$(du -h "$out/$name" | cut -f1)"
done
