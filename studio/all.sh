#!/bin/sh
# Renders every still, then every loop. Roughly twenty minutes on a laptop GPU.
set -e
cd "$(dirname "$0")/.."
node studio/render.mjs watch-suhail watch-thurayya watch-dabaran watch-ayyuq detail-suhail detail-thurayya detail-dabaran detail-ayyuq
for s in movement thurayya dabaran ayyuq suhail case; do node studio/render.mjs --film --samples=30 --scale=0.714 scene-$s; done
