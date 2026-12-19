#!/bin/sh
# Small song selectors must not download every full-stage landscape.
set -eu
mkdir -p public/quick/songs
for scene in bells wish halls joycarol silent tree fairy night
do
  convert "public/worlds/$scene.webp" -resize '196x>' -quality 76 "public/quick/songs/$scene.webp"
done
