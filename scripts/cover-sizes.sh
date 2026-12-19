#!/bin/sh
# Generate the lightweight WebP variants served in the navigation shell.
set -eu
mkdir -p public/quick
for item in logo:384 english:384 fox:420 rabbit:360 carol:360 dancer:360 academy/cards:1050 village/valley:400 forest:900
do
  src=${item%:*}
  convert "public/$src.webp" -resize "${item#*:}x>" -quality 76 "public/quick/${src##*/}.webp"
done
