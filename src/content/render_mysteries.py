"""Render the owl's interactive story lines and listening questions."""

import argparse
import json
from pathlib import Path
import subprocess

import numpy as np

from render_stories import ACCENTS, DEST, RATE, ROOT, encode, english, lithuanian, speak


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models', type=Path)
    parser.add_argument('--episodes', nargs='+', type=int, help='Zero-based episode numbers')
    args = parser.parse_args()
    DEST.mkdir(exist_ok=True, parents=True)
    data = subprocess.check_output([
        'node', '--input-type=module', '-e',
        'import { episodes, puzzles } from "./src/places/mysteries.ts";'
        'console.log(JSON.stringify({ episodes, puzzles }))',
    ], cwd=ROOT)
    script = json.loads(data)
    episodes = script['episodes']
    selected = args.episodes or range(len(episodes))
    if any(i < 0 or i >= len(episodes) for i in selected):
        parser.error('Unknown episode')
    for n, lang in enumerate(['lt', 'en']):
        rate, render = english(args.models) if n else lithuanian(args.models, accents=ACCENTS)
        prompts = {}
        for i in selected:
            episode = episodes[i]
            for j, pair in enumerate(episode['lines']):
                chunks = [speak(pair[n], rate, render)]
                # Narrate the question after a pause. The final scene has no question.
                if j < len(episode['trials']):
                    mode = episode['trials'][j]
                    if mode not in prompts:
                        prompt = script['puzzles'][mode]['prompt'][n]
                        prompts[mode] = speak(prompt, rate, render)
                    chunks.extend([np.zeros(round(RATE * .38)), prompts[mode]])
                audio = np.pad(np.concatenate(chunks), (round(RATE * .10), round(RATE * .18)))
                encode(f'mystery-{i}-{j}-{lang}.mp3', audio)


if __name__ == '__main__':
    main()
