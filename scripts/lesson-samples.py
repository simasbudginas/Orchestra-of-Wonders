"""Rebuild the three stereo lesson banks with Python 3, NumPy, SciPy and FFmpeg.
See public/music/CREDITS.txt for rights and the original source paths.
"""
import io
import subprocess
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

import numpy as np
from scipy.signal import butter, sosfilt

RATE = 48000
GUITAR = "nbrosowsky/tonejs-instruments/622c2f1c32c8cfce4158ddc3eb26e518ddef37e5/samples/guitar-nylon"
VOICE = "sfzinstruments/legato_vocal_tutorial/fac6461ee4c7f498b23246eced644616fa58d2ec/Samples/vowel_sustain/a"
BOW = "sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo Violin/Arco Vib"
CACHE = Path("node_modules/.cache/lesson-samples")


def sample(origin, filename, offset_ms):
    path = CACHE / filename
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        with urlopen("https://raw.githubusercontent.com/" + quote(origin + "/" + filename), timeout=40) as data:
            path.write_bytes(data.read())
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-ar", str(RATE),
        "-ac", "2", "-t", "4", "-f", "f32le", "-"
    ])
    signal = np.frombuffer(raw, dtype="<f4").reshape(-1, 2)
    offset = offset_ms * 48
    output = np.zeros((2880 * 48, 2))
    note = signal[offset:offset + 2840 * 48]
    cutoff = 110 if origin == BOW else 52
    result = sosfilt(butter(2, cutoff, btype="high", fs=RATE, output="sos"), note, axis=0)
    # Keep initial plucks intact. Preserve bow and vowel fluctuations.
    attack = {GUITAR: 36, BOW: 1400, VOICE: 520}[origin]
    result[:attack] *= np.sin(np.linspace(0, np.pi / 2, attack))[:, None] ** 2
    tail = min(9600, len(result) // 3)
    result[-tail:] *= np.cos(np.linspace(0, np.pi / 2, tail))[:, None] ** 2
    target = {GUITAR: 0.165, BOW: 0.158, VOICE: 0.132}[origin]
    gain = min(target / np.sqrt(np.mean(result[:30000] ** 2)), 0.85 / np.abs(result).max())
    output[:len(result)] = result * gain
    return output


def bank(index, origin, slots):
    # The existing decoder reads the marker, never the player.
    buffer = io.BytesIO()
    header = np.zeros((4800, 2), dtype="<f4")
    header[2400:2424] = 0.8
    buffer.write(header.tobytes())
    for name, offset in slots:
        buffer.write(sample(origin, name + ".wav", offset).astype("<f4").tobytes())
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-ar", str(RATE), "-ac", "2",
        "-f", "f32le", "-i", "-", "-codec:a", "libmp3lame",
        "-q:a", "2", f"public/music/{index}.mp3"
    ], input=buffer.getvalue(), check=True)


if __name__ == "__main__":
    bank(27, GUITAR, [(name, 0) for name in "E2 A2 D3 G3 B3 E4".split()])
    bank(28, VOICE, [("vowel_a_" + note, 0) for note in "c4 d4 e4 f4 g4".split()])
    violin = "G3 A3 C4 E4 G4 A4 C5 E5 G5 A5 C6".split()
    # Soft bows can take up to a second to speak. Trim their lead-in.
    starts = [260, 12, 585, 180, 680, 140, 180, 730, 860, 400, 780]
    bank(29, BOW, [("LLVln_ArcoVib_" + note + "_f", 0) for note in violin] +
         [("LLVln_ArcoVib_" + note + "_p", at) for note, at in zip(violin, starts, strict=True)])
