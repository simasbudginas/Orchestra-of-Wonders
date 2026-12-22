"""Produce seekable Owl Library episodes in either language, caching the individual lines."""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess

from render_stories import lithuanian, english, ACCENTS, speak, ROOT, RATE, music, np

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('models', type=Path)
parser.add_argument('folder', type=Path)
parser.add_argument('lang', choices=('lt', 'en'))
parser.add_argument('--cache-only', action='store_true')
args = parser.parse_args()
folder, lang = args.folder, args.lang
dest = ROOT / 'public/chapters'
dest.mkdir(exist_ok=True)
folder.mkdir(exist_ok=True, parents=True)
i = int(lang == 'en')
rate, render = english(args.models) if i else lithuanian(args.models, accents=ACCENTS)


def voice(pair):
    line = pair[i]
    key = hashlib.sha256(line.encode()).hexdigest()[:16]
    cache = folder / f'{lang}-{key}.npy'
    if not cache.exists():
        np.save(cache, speak(line, rate, render))
    return np.load(cache)


def encode(name, samples):
    if not np.isfinite(samples).all() or np.max(abs(samples)) >= 1:
        raise ValueError(f'Invalid mix for {name}')
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE),
        '-ac', '1', '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-ar', '24000',
        '-b:a', '64k', str(dest / f'{name}-{lang}.mp3')
    ], input=samples.astype('<f4').tobytes(), check=True)


markers = {}
for item in json.loads((folder / 'episodes.json').read_text()):
    key = item['id']
    print(key, flush=True)
    lines = [voice(pair) for pair in item['lines']]
    if args.cache_only:
        continue
    excerpt = music(folder / (key + '.wav')).mean(axis=1)
    if key.startswith('find-'):
        encode('quiz-' + key, np.pad(lines[3], (4800, 9600)))
    lines.insert(3, excerpt)
    marks, chunks = [], []
    for n, clip in enumerate(lines):
        marks.append(round(sum(map(len, chunks))/RATE, 3))
        chunks.append(np.pad(clip, (5760 if not n else 0, round(RATE * (.45 if n in (2, 3) else .32)))))
    marks.append(round(sum(map(len, chunks))/RATE, 3))
    encode(key, np.concatenate(chunks))
    markers[key] = marks

if markers:
    (ROOT / f'src/places/markers-{lang}.json').write_text(json.dumps(markers, indent=2) + '\n')
