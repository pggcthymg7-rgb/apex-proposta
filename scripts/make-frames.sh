#!/usr/bin/env bash
# Uso: scripts/make-frames.sh <video> [fps]
# Gera public/frames/desktop (1280x720) e public/frames/mobile (360x720, recorte 1:2 que acompanha a isca).
set -euo pipefail
VIDEO="$1"; FPS="${2:-10}"
TMP="$(mktemp -d)"
# Foco horizontal (0–1) da isca/pescador ao longo do vídeo — chaves medidas a olho no vídeo do Flow.
FX="if(lt(t,1.5),0.30+t/1.5*0.06,if(lt(t,2.5),0.36+(t-1.5)*0.17,if(lt(t,7.5),0.53,if(lt(t,8.5),0.53-(t-7.5)*0.06,0.48))))"
rm -rf public/frames && mkdir -p public/frames/desktop public/frames/mobile "$TMP/d" "$TMP/m"
ffmpeg -v error -y -i "$VIDEO" -an -vf "fps=$FPS,scale=1280:720" "$TMP/d/%04d.png"
ffmpeg -v error -y -i "$VIDEO" -an -vf "fps=$FPS,scale=1280:720,crop=360:720:x='clip(($FX)*1280-180,0,920)':y=0" "$TMP/m/%04d.png"
for kind in d m; do
  out=$([ $kind = d ] && echo desktop || echo mobile)
  q=$([ $kind = d ] && echo 62 || echo 74)
  for f in "$TMP/$kind"/*.png; do cwebp -quiet -q $q "$f" -o "public/frames/$out/$(basename "${f%.png}").webp"; done
done
N=$(ls public/frames/desktop | wc -l | tr -d ' ')
echo "{\"count\": $N}" > public/frames/manifest.json
rm -rf "$TMP"
echo "frames: $N"; du -sh public/frames/desktop public/frames/mobile
