"""Render shared Owl question prompts using the story voices. See docs/QUIZ-12.md."""

import argparse
import json
from pathlib import Path
import subprocess

import numpy as np

from render_stories import ACCENTS, DEST, RATE, ROOT, encode, english, lithuanian, speak


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models', type=Path)
    parser.add_argument('--ids', nargs='+', help='Regenerate just the named prompts')
    args = parser.parse_args()
    DEST.mkdir(exist_ok=True, parents=True)
    data = subprocess.check_output([
        'node', '--input-type=module', '-e', '''
        import { prompts } from "./src/places/owlPrompts.ts"
        import { orchestra } from "./src/places/owlOrchestra.ts"
        import { facts } from "./src/places/owlFacts.ts"
        import { storyFacts } from "./src/places/book.ts"
        console.log(JSON.stringify([
          ...Object.entries(prompts),
          ...orchestra.map(({ instrument, question }) => ['orchestra-' + instrument, question]),
          ...facts.map(([id, lt, en]) => ['fact-' + id, [lt[0], en[0]]]),
          ...storyFacts.map(({ tag, id, question }) => [tag + '-' + id, question]),
        ]))
        '''
    ], cwd=ROOT)
    items = json.loads(data)
    lines = dict(items)
    if len(lines) != len(items):
        parser.error('Non-unique narration key')
    if args.ids and set(args.ids) - lines.keys():
        parser.error('Unknown question key')
    for n, lang in enumerate(['lt', 'en']):
        rate, render = english(args.models) if n else lithuanian(args.models, accents=ACCENTS)
        for key in args.ids or lines:
            speech = speak(lines[key][n], rate, render)
            audio = np.pad(speech, (round(RATE * .10), round(RATE * .18)))
            encode(f'quiz-{key}-{lang}.mp3', audio)


if __name__ == '__main__':
    main()
