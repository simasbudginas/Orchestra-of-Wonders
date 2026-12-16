// YIN pitch detection for a single sustained voice or instrument.
// Estimate the fundamental independently of the answer the player needs.
const minHz = 60
const maxHz = 1500

export function createPitchDetector(sampleRate: number, frameSize: number) {
  // Average small groups to retain at least fourteen samples per cycle at
  // the top of our range, without correlating thousands of raw samples.
  const stride = Math.max(1, Math.floor(sampleRate / 22000))
  const rate = sampleRate / stride
  const samples = new Float32Array(Math.floor(frameSize / stride))
  const first = Math.max(2, Math.floor(rate / maxHz))
  const last = Math.ceil(rate / minHz)
  const difference = new Float32Array(last + 2)
  const windowSize = samples.length - last - 1

  return (input: Float32Array): number | null => {
    if (input.length !== frameSize || windowSize < last) return null
    let sum = 0,
      power = 0
    for (let i = 0; i < samples.length; i++) {
      let value = 0
      for (let j = 0; j < stride; j++) value += input[i * stride + j]
      value /= stride
      samples[i] = value
      sum += value
      power += value * value
    }
    const variance = power / samples.length - (sum / samples.length) ** 2
    if (variance < 0.003 ** 2) return null

    // Normalize the squared difference by its cumulative mean. Periodic
    // sounds have deep local minima one period apart, background noise doesn't.
    let cumulative = 0
    for (let lag = 1; lag <= last + 1; lag++) {
      let error = 0
      for (let i = 0; i < windowSize; i++) {
        const d = samples[i] - samples[i + lag]
        error += d * d
      }
      cumulative += error
      difference[lag] = cumulative > 0 ? (lag * error) / cumulative : 1
    }

    let best = 1,
      period = 0
    for (let i = first; i <= last; i++) {
      const a = difference[i - 1],
        b = difference[i],
        c = difference[i + 1]
      if (b > 0.19 || b >= a || b > c) continue
      // Refine to a fraction of a sample, especially important for high notes.
      const offset = (a - c) / (2 * (a + c - 2 * b))
      const residual = Math.max(0, b - 0.25 * offset * (a - c))
      // Prefer the first strong valley. A much stronger later valley can
      // recover a quiet fundamental masked by its second or third harmonic.
      if (!period || (best > 0.015 && residual < best * 0.32)) {
        period = i + offset
        best = residual
      }
    }
    const hz = rate / period
    return hz >= minHz && hz <= maxHz ? hz : null
  }
}

export const tolerance = (anyOctave: boolean) => (anyOctave ? 35 : 25)

export function pitchReading(hz: number, target: number, anyOctave: boolean) {
  const pitch = 69 + 12 * Math.log2(hz / 440)
  const distance = pitch - target
  const octaves = anyOctave ? Math.round(distance / 12) : 0
  const cents = Math.round((distance - 12 * octaves) * 100)
  return { note: Math.round(pitch), cents, inTune: Math.abs(cents) <= tolerance(anyOctave) }
}

// Ignore short attacks, isolated spikes and the first few frames of a
// changed note. A sustained exact input can produce only one answer.
export function createPitchJudge(target: number, anyOctave: boolean) {
  const recent: number[] = []
  let hits = 0
  return (hz: number | null) => {
    if (hz === null) {
      recent.length = 0
      hits = 0
      return null
    }
    recent.push(hz)
    if (recent.length > 3) recent.shift()
    const median = recent.slice().sort((a, b) => a - b)[Math.floor(recent.length / 2)]
    const reading = pitchReading(median, target, anyOctave)
    hits = reading.inTune ? hits + 1 : 0
    return { ...reading, matched: hits === 7 }
  }
}
